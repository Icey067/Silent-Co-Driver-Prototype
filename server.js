import express from 'express';
import multer from 'multer';
import fs from 'fs';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const upload = multer({ dest: 'uploads/' });

  app.get('/api/telemetry', (req, res) => {
    try {
      const data = JSON.parse(fs.readFileSync('telemetry.json', 'utf8'));
      res.json(data);
    } catch (err) {
      console.error(err);
      res.status(404).json({ error: 'telemetry.json not found' });
    }
  });

  app.post('/api/analyze-radio', upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      if (!process.env.GEMINI_API_KEY) {
         throw new Error('GEMINI_API_KEY environment variable is missing');
      }

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const fileBytes = fs.readFileSync(req.file.path);
      
      const prompt = `You are an elite F1 race engineer AI.
Analyze the driver's radio audio to determine their state and needs.
You must return a JSON object that exactly matches the following schema:
{
  "transcript": "string (transcription of the audio)",
  "stress_score": "integer between 0 and 10 based on loudness and tone",
  "status": "string (e.g., Calm, Stressed, Frustrated, Panicking, Tired)",
  "confidence_score": "integer between 0 and 100 based on the audio transcription cues",
  "driver_feedback_category": "string (e.g., Setup, Tires, Traffic, Information)",
  "actionable_insight": "string (short instruction to the race engineer)",
  "tactical_intent": "string (what the driver is trying to achieve)",
  "recommended_response": "string (what the engineer should say back to the driver to calm them down or acknowledge)",
  "mechanical_keywords": ["array of strings", "flagged words related to mechanical issues like tires, grip, brakes"],
  "stress_keywords": ["array of strings", "flagged words related to stress like swearing, can't, terrible"]
}
Output strictly the JSON object.`;

      const audioData = {
        inlineData: {
          mimeType: req.file.mimetype || 'audio/wav',
          data: fileBytes.toString('base64')
        }
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: [prompt, audioData],
      });

      fs.unlinkSync(req.file.path);

      let text = response.text;
      text = text.replace(/```json/g, '').replace(/```/g, '').trim();
      const result = JSON.parse(text);

      res.json(result);
    } catch (err) {
      console.error(err);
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

  app.listen(3000, '0.0.0.0', () => {
    console.log('Server listening on port 3000');
  });
}

startServer();
