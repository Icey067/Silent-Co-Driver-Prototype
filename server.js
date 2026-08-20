import express from 'express';
import multer from 'multer';
import fs from 'fs';
import { exec } from 'child_process';
import util from 'util';
import { GoogleGenAI, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import pino from 'pino';
import compression from 'compression';

const execPromise = util.promisify(exec);
const logger = pino();

async function startServer() {
  const app = express();
  
  // Phase 1: Security & Data Validation
  app.use(helmet({ contentSecurityPolicy: false })); // Disable CSP to avoid blocking Vite/React inline scripts
  app.use(compression());

  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per window
  });
  app.use(limiter);

  // Configure multer to handle multipart/form-data audio file uploads with strict limits
  const upload = multer({ 
    dest: 'uploads/',
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'audio/wav' || file.mimetype === 'audio/mpeg' || file.mimetype === 'audio/webm' || file.mimetype === 'audio/ogg' || file.mimetype === 'audio/mp4') {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type'));
        }
    }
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

  // Endpoint: POST /api/analyze-radio route
  app.post('/api/analyze-radio', upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      if (!process.env.GEMINI_API_KEY) {
         throw new Error('GEMINI_API_KEY environment variable is missing');
      }

      const filePath = req.file.path;
      let dspMetrics = { mean_energy: 0, pitch_variance: 0 };

      // Use Node's child_process.exec (promisified) to execute biomarkers.py
      try {
        const { stdout } = await execPromise(`python3 biomarkers.py ${filePath}`, { timeout: 2000 });
        dspMetrics = JSON.parse(stdout);
      } catch (dspError) {
        logger.warn({ err: dspError }, 'DSP processing failed, using fallback metrics');
      }

      // Read the audio file from the disk into a base64 string
      const fileBytes = fs.readFileSync(filePath);
      const audioData = {
        inlineData: {
          mimeType: req.file.mimetype || 'audio/wav',
          data: fileBytes.toString('base64')
        }
      };

      // Call the gemini-3.7-flash model using the @google/genai SDK
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      // Prompt Injection
      const prompt = `You are an elite F1 race engineer AI.
Analyze the driver's radio audio to determine their state and needs.
We have run local DSP on this audio file. The physical biomarkers are:
- Mean Energy (Loudness): ${dspMetrics.mean_energy}
- Pitch Variance: ${dspMetrics.pitch_variance}

Factor in these physical DSP biomarkers along with the audio transcript to determine a final stress score.`;

      // Enforce a strict JSON response
      let result;
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.7-flash',
          contents: [prompt, audioData],
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                transcript: { type: Type.STRING },
                stress_score: { type: Type.INTEGER, description: "Score between 0 and 100" },
                status: { type: Type.STRING, enum: ["CALM", "TIRED", "STRESSED"] },
                biomarker_context: { type: Type.STRING, description: "Brief explanation of how the math influenced the score" },
                recommended_response: { type: Type.STRING, description: "What the engineer should say back to the driver" }
              },
              required: ["transcript", "stress_score", "status", "biomarker_context", "recommended_response"]
            }
          }
        });
        result = JSON.parse(response.text);
      } catch (aiError) {
         logger.error({ err: aiError }, 'Gemini API failed');
         // Graceful AI Degradation
         result = {
            transcript: "[Audio transcription unavailable due to processing delay]",
            stress_score: Math.min(100, Math.max(0, Math.round(dspMetrics.mean_energy * 100))), // fallback estimate
            status: "ESTIMATING",
            biomarker_context: `Fallback activated. Estimated purely from DSP (Mean Energy: ${dspMetrics.mean_energy}, Pitch Variance: ${dspMetrics.pitch_variance}).`,
            recommended_response: "Copy that, we are checking."
         };
      }

      // Clean up temporary audio file
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      res.json(result);
    } catch (err) {
      logger.error({ err }, 'Error in analyze-radio route');
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      res.status(500).json({ error: err.message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static('dist'));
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

  // Phase 3: Implement Graceful Shutdown
  process.on('SIGTERM', () => {
    logger.info('SIGTERM signal received: closing HTTP server');
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  });
}

startServer();
