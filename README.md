# Silent Co-Driver · Race radio analysis

**4th place · AI Race Month GrandPrix Finals · Team EDTA**

[Open demo](https://silent-co-driver-icey.ai.studio/) · [Case study](https://icey-portfolio.vercel.app/projects/silent-co-driver) · [Installation](#installation) · [API](#api-endpoints)

A pit-wall prototype for exploring what a radio message might tell a race engineer. It combines speech, acoustic features and simulated race telemetry in one React dashboard.

## Try a radio clip

Choose **Launch Live Demo Terminal**, then **Load Lap 1 Radio**. Compare the transcript and suggested response with the audio. The baseline control lets you explore how the interface represents different driver profiles. Export the session log to review the results.

## What the dashboard shows

| Input | Processing | Interpretation |
| --- | --- | --- |
| WAV or MP3 clip | Python extracts mean energy and pitch variation | Acoustic cues can also reflect background noise or microphone gain. |
| Speech | Gemini transcribes the message and suggests intent, keywords and a reply | Review the transcript before relying on the suggestion. |
| Race context | Express serves mock telemetry | Dashboard values illustrate a scenario rather than a live race feed. |

The stress score is an experimental estimate. It has not been validated as a measurement of a driver's condition.

## Failure handling

If Gemini times out, the app can return available audio features. If Python dependencies are missing, fallback values can appear in place of measured features. Check the server logs before interpreting a result.

The server uses Helmet, compression, request rate limits and Pino logging. It handles SIGTERM for shutdown. Firebase configuration and Vercel deployment support are included.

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

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Icey067/Silent-Co-Driver-Prototype.git
   cd Silent-Co-Driver-Prototype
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
