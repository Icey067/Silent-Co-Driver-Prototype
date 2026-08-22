import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import pino from 'pino';
import compression from 'compression';
import { exec } from 'child_process';
import util from 'util';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';

ffmpeg.setFfmpegPath(ffmpegInstaller.path);

const execPromise = util.promisify(exec);
const logger = pino();

async function startServer() {
  const app = express();
  
  // Phase 1: Security & Data Validation
  app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: false,
    crossOriginOpenerPolicy: false,
    frameguard: false, // Ensure iframe preview works
  }));
  app.use(compression());
  
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 3000, // Limit each IP to 3000 requests per window to prevent 429s from Telemetry polling
  });
  app.use(limiter);

  const upload = multer({
    dest: 'uploads/',
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit
  });

  app.get('/api/telemetry', (req, res) => {
    try {
      const data = JSON.parse(fs.readFileSync('telemetry.json', 'utf8'));
      res.json(data);
    } catch (err) {
      logger.error({ err }, 'telemetry.json not found');
      res.status(404).json({ error: 'telemetry.json not found' });
    }
  });

  app.post('/api/analyze-radio', upload.single('file'), async (req, res) => {
    let edgeMetrics = { whisper_transcript: '', mean_energy: 0, pitch_variance: 0, local_inference_time_ms: 0 };
    
    let convertedAudioPath = null;
    let audioPath = null;
    
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }
      
      audioPath = req.file.path;
      convertedAudioPath = `${audioPath}.wav`;

      // Convert any incoming audio format to a standard WAV file for Gemini
      await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => reject(new Error('Audio conversion timeout')), 10000);
        ffmpeg(audioPath)
          .outputOptions('-y')
          .toFormat('wav')
          .on('error', (err) => { clearTimeout(timeout); reject(new Error('Audio conversion failed: ' + err.message)); })
          .on('end', () => { clearTimeout(timeout); resolve(); })
          .save(convertedAudioPath);
      });

      // Phase 2: Bulletproofing the Python Bridge
      try {
        const { stdout } = await execPromise(`python3 edge_engine.py "${convertedAudioPath}"`, { timeout: 3000 });
        edgeMetrics = JSON.parse(stdout.trim());
      } catch (execErr) {
        logger.warn({ err: execErr }, 'Python DSP script failed or timed out');
      }

      const apiKeys = [
        process.env.GEMINI_API_KEY,
        process.env.GEMINI_API_KEY_2,
        process.env.GEMINI_API_KEY_3,
        process.env.GEMINI_API_KEY_4
      ].filter(Boolean);

      if (apiKeys.length === 0) { 
         throw new Error('No GEMINI_API_KEY environment variables found');
      }

      // Read the converted WAV file instead of the raw original upload
      const fileBytes = fs.readFileSync(convertedAudioPath);
      
      const prompt = `You are an elite F1 race engineer AI.
Analyze the driver's radio audio to determine their state and needs.
You must return a JSON object with the following fields:
- transcript: string (transcription of the audio)
- stress_score: integer between 1 and 10 based on negative stress, anger, and panic (1 is calm/happy, 10 is extreme negative stress)
- status: string (e.g., CALM, TIRED, STRESSED)
- confidence_score: integer between 0 and 100 based on the audio transcription cues
- driver_feedback_category: string (e.g., Setup, Tires, Traffic, Information)
- actionable_insight: string (short instruction to the race engineer)
- tactical_intent: string (what the driver is trying to achieve)
- recommended_response: string (what the engineer should say back to the driver to calm them down or acknowledge)
- mechanical_keywords: array of strings (flagged words related to mechanical issues like tires, grip, brakes)
- stress_keywords: array of strings (flagged words related to stress like swearing, can't, terrible)

We have also run a local edge model on this audio. The local edge metrics are:
- Local Whisper Transcript: ${edgeMetrics.whisper_transcript}
- Librosa RMS Energy (mean): ${edgeMetrics.mean_energy}
- Librosa Pitch Variance (F0): ${edgeMetrics.pitch_variance}

Incorporate these edge metrics into your multi-modal reasoning.`;

      const audioData = {
        inlineData: {
          mimeType: 'audio/wav',
          data: fileBytes.toString('base64')
        }
      };

      const geminiStart = Date.now();
      let response;
      let lastError;
      let success = false;

      const fallbackModels = ['gemini-3.7-flash', 'gemini-3.5-flash'];

      for (const apiKey of apiKeys) {
        if (success) break;
        const ai = new GoogleGenAI({ apiKey });
        
        for (const modelName of fallbackModels) {
          try {
            response = await Promise.race([
              ai.models.generateContent({
                model: modelName,
                contents: [prompt, audioData],
                config: {
                  responseMimeType: "application/json",
                  responseSchema: {
                    type: "OBJECT",
                    properties: {
                      transcript: { type: "STRING" },
                      status: { type: "STRING", enum: ["CALM", "TIRED", "STRESSED"] },
                      stress_score: { type: "INTEGER", description: "integer 1-10" },
                      recommended_response: { type: "STRING" },
                      tactical_intent: { type: "STRING" },
                      confidence_score: { type: "INTEGER", description: "integer 0-100" },
                      driver_feedback_category: { type: "STRING" },
                      actionable_insight: { type: "STRING" },
                      mechanical_keywords: { type: "ARRAY", items: { type: "STRING" } },
                      stress_keywords: { type: "ARRAY", items: { type: "STRING" } }
                    },
                    required: ["transcript", "status", "stress_score", "recommended_response", "tactical_intent", "confidence_score", "driver_feedback_category", "actionable_insight"]
                  }
                }
              }),
              new Promise((_, reject) => setTimeout(() => reject(new Error('Gemini API timeout')), 15000))
            ]);
            success = true;
            break; // Successfully got a response, exit the model fallback loop
          } catch (err) {
            lastError = err;
            if (err.message && (err.message.includes('503') || err.message.includes('UNAVAILABLE') || err.status === 503)) {
              logger.warn({ err: err.message }, `Model ${modelName} is experiencing high demand. Falling back to next model...`);
              continue; // Try next model in the list
            } else if (err.message && (err.message.includes('429') || err.message.includes('Quota') || err.message.includes('RESOURCE_EXHAUSTED'))) {
              logger.warn({ err: err.message }, `API key exhausted or rate limited on ${modelName}. Switching to next API key...`);
              break; // Break the model loop, try the next API key
            } else if (err.message && err.message.includes('timeout')) {
              logger.warn({ err: err.message }, `Timeout on ${modelName}. Falling back to next model...`);
              continue; // Try next model
            } else {
              throw err; // For other errors, throw immediately
            }
          }
        }
      }

      if (!response) {
        throw lastError || new Error('All Gemini API keys failed');
      }
      const geminiDuration = Date.now() - geminiStart;

      const result = JSON.parse(response.text);
      
      const finalResponse = {
        ...result,
        _benchmark: {
          local_whisper: edgeMetrics.whisper_transcript,
          librosa_pitch_var: edgeMetrics.pitch_variance,
          librosa_rms: edgeMetrics.mean_energy,
          edge_latency_ms: edgeMetrics.local_inference_time_ms,
          gemini_latency_ms: geminiDuration
        }
      };

      logger.info({ benchmark: finalResponse._benchmark }, 'Benchmark Fusion Completed');

      res.json(finalResponse);
    } catch (err) {
      // Phase 3: Observability & High-Performance Delivery
      logger.error({ err }, 'AI analysis failed');
      
      // Phase 2: Graceful AI Degradation
      if (err.message !== 'Invalid file type' && err.message !== 'No file uploaded') {
        return res.status(200).json({
          status: "ESTIMATING",
          mean_energy: edgeMetrics.mean_energy || 0,
          pitch_variance: edgeMetrics.pitch_variance || 0,
          error_details: err.message,
          _benchmark: {
            local_whisper: edgeMetrics.whisper_transcript || "",
            librosa_pitch_var: edgeMetrics.pitch_variance || 0,
            librosa_rms: edgeMetrics.mean_energy || 0,
            edge_latency_ms: edgeMetrics.local_inference_time_ms || 0,
            gemini_latency_ms: 0
          }
        });
      }
      
      res.status(500).json({ error: err.message });
    } finally {
      if (audioPath && fs.existsSync(audioPath)) {
        fs.unlinkSync(audioPath);
      }
      if (convertedAudioPath && fs.existsSync(convertedAudioPath)) {
        fs.unlinkSync(convertedAudioPath);
      }
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const server = app.listen(3000, '0.0.0.0', () => {
    logger.info('Server listening on port 3000');
  });

  // Phase 3: Graceful Shutdown
  process.on('SIGTERM', () => {
    logger.info('SIGTERM signal received: closing HTTP server');
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  });
}

startServer();
