# Silent Co-Driver

Silent Co-Driver is an elite F1 race engineer AI application designed to analyze a racing driver's radio audio and determine their state, needs, and tactical intent. The system evaluates the driver's stress level and provides actionable insights and recommended responses to assist the race engineer in managing the driver effectively.

## Features

- **Audio Analysis:** Upload driver radio audio (`.wav` or `.mp3`) for analysis.
- **Acoustic Biomarkers:** Uses a Python DSP script to extract audio features such as mean energy and pitch variance (with built-in fallback/mocking if Python is unavailable).
- **Gemini AI Integration:** Leverages the Google Gemini 3.7 Flash API to process audio and transcribe it, determining:
  - Stress levels and driver status (e.g., Calm, Stressed, Panicking).
  - Tactical intent and actionable insights.
  - Recommended responses for the race engineer.
  - Flagged keywords related to mechanical issues or stress.
- **Telemetry Integration:** Reads mock telemetry data from the server.
- **Modern Tech Stack:** React, Three.js, GSAP, and Framer Motion on the frontend, powered by an Express.js and Vite server.

### 🚀 New Features

- **Security & Data Validation (Phase 1):** Integrated `helmet` for secure HTTP headers, `compression` for payload optimization, and `express-rate-limit` to prevent API abuse (e.g., 429s from aggressive telemetry polling).
- **Bulletproof Python Bridge (Phase 2):** Fallbacks and mocking for the Python DSP script execution to ensure the application remains stable even if Python dependencies fail.
- **Graceful AI Degradation (Phase 2):** When the AI analysis fails or times out, the system gracefully degrades by returning available DSP estimations (mean energy and pitch variance) instead of crashing.
- **Observability & Logging (Phase 3):** Structured logging using `pino` for comprehensive tracking of API performance, AI failures, and server events.
- **Graceful Shutdown (Phase 3):** Properly handles `SIGTERM` signals to safely close the HTTP server and connections without data loss.
- **Cloud & Deployment Integration:** Added support for Firebase (Firestore rules, configuration) and Vercel deployments.
- **Session Export:** Export comprehensive session logs including driver status, stress scores, transcripts, and insights as a downloadable text file for post-session analysis.
- **Baseline Stress Calibrator UI:** Live visual indicators dynamically mapping the driver's current stress profile (Resting, Stressed, Aggressive) against their baseline level.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Three.js (React Three Fiber), GSAP, Framer Motion, Recharts, Wavesurfer.js
- **Backend:** Node.js, Express.js
- **AI / ML:** Google Gemini GenAI SDK, Python
- **Infrastructure:** Firebase, Vercel

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [Python 3](https://www.python.org/)
- Google Gemini API Key

## Installation

1. **Clone the repository (if applicable) and navigate to the project directory:**
   ```bash
   cd Silent-Co-Driver
   ```

2. **Install Node dependencies:**
   ```bash
   npm install
   # or
   bun install
   ```

3. **Set up Environment Variables:**
   Copy the example environment file and add your Gemini API Key.
   ```bash
   cp .env.example .env
   ```
   Edit the `.env` file and set your key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

## Running the Application

### Development Mode

To start the server with Vite middleware (for frontend Hot Module Replacement):

```bash
npm run dev
# or
bun run dev
```

The application will be available at `http://localhost:3000`.

### Production Build

To build the frontend and run the production server:

```bash
npm run build
npm start
```

## API Endpoints

- `GET /api/telemetry`: Retrieves mock telemetry data.
- `POST /api/analyze-radio`: Accepts a `multipart/form-data` upload with an audio `file`. Returns a JSON object containing the Gemini AI analysis and extracted audio metrics.

## License

MIT
