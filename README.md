# Silent Co-Driver Prototype

Silent Co-Driver is an elite AI-powered F1 Race Engineer dashboard and backend system. It analyzes driver radio communications in real-time to assess driver state (stress levels, status), extract tactical intent, and provide automated recommended responses for the race engineer.

## Features

- **Audio Biomarker Analysis**: Uses local DSP processing (`biomarkers.py` using Librosa) to extract physical vocal metrics like Mean Energy (Loudness) and Pitch Variance.
- **AI Radio Interpretation**: Integrates with Google GenAI (Gemini 3.7 Flash) to analyze the audio transcript alongside physical biomarkers to output accurate stress scores, driver status (CALM, TIRED, STRESSED), and provide actionable insights.
- **Graceful AI Degradation**: Built for high-performance delivery. If the AI model fails or times out, the backend gracefully falls back to returning the physical acoustic metrics with an `ESTIMATING` status to ensure the dashboard continues to display vital driver telemetry.
- **Live Engineer Dashboard**: A modern React frontend built with Vite and Tailwind CSS, featuring:
  - Unified Driver Panel (telemetry and vital stats)
  - Radio Incident Log (real-time breakdown of radio transcripts)
  - Tactical Directive Card (AI-recommended responses and strategies)
- **Robust Backend**: Node.js/Express server handling multipart audio uploads (`.wav` and `.mpeg` only via `multer`), with rate limiting, compression, stringent security headers (Helmet), and graceful HTTP server shutdown.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, GSAP/Framer Motion, Recharts
- **Backend**: Node.js, Express, Multer, Pino (Logging)
- **AI/ML & DSP**: Google GenAI SDK (`@google/genai`), Python (Librosa for DSP Biomarkers)

## Prerequisites

- Node.js (v18+ recommended)
- Python (with necessary DSP libraries like `librosa` installed)
- A Google Gemini API Key

## Setup & Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Icey067/Silent-Co-Driver-Prototype.git
   cd Silent-Co-Driver-Prototype
   ```

2. **Install Node dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Create a `.env` file in the root directory and add your Gemini API Key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

4. **Run the Application:**
   Start the development server (which spins up both the Express backend and the Vite frontend middleware):
   ```bash
   npm run dev
   ```

5. **Access the Application:**
   Open your browser and navigate to `http://localhost:3000`.

## Architecture Overview

- `server.js`: The main Express server entry point. Handles the `/api/analyze-radio` endpoint, invokes the Python DSP script, calls the Gemini API, and serves the Vite application.
- `biomarkers.py`: Python script invoked by the backend to calculate acoustic properties (Mean Energy, Pitch Variance) from uploaded audio files.
- `src/`: Contains all the React frontend code, including components for the dashboard interface.
- `telemetry.json`: Mock telemetry data source.
