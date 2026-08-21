# Silent Co-Driver

Silent Co-Driver is an elite F1 race engineer AI application designed to analyze a racing driver's radio audio and determine their state, needs, and tactical intent. The system evaluates the driver's stress level and provides actionable insights and recommended responses to assist the race engineer in managing the driver effectively.

## Features

- **Audio Analysis:** Upload driver radio audio (`.wav` or `.mp3`) for analysis.
- **Acoustic Biomarkers:** Uses a Python DSP script to extract audio features such as mean energy and pitch variance (currently mocked).
- **Gemini AI Integration:** Leverages the Google Gemini 3.7 Flash API to process audio and transcribe it, determining:
  - Stress levels and driver status (e.g., Calm, Stressed, Panicking).
  - Tactical intent and actionable insights.
  - Recommended responses for the race engineer.
  - Flagged keywords related to mechanical issues or stress.
- **Telemetry Integration:** Reads mock telemetry data from the server.
- **Modern Tech Stack:** React, Three.js, GSAP, and Framer Motion on the frontend, powered by an Express.js and Vite server.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Three.js (React Three Fiber), GSAP, Framer Motion
- **Backend:** Node.js, Express.js
- **AI / ML:** Google Gemini GenAI SDK, Python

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
