# Silent Co-Driver Prototype 🏎️💨

Silent Co-Driver is an advanced, AI-driven Formula 1 telemetry and race strategy dashboard prototype. Designed to provide real-time insights, 3D visualization, and tactical directives, it acts as a virtual race engineer for seamless strategic decision-making.

## 🌟 Features

*   **Interactive 3D F1 Car Showcase:** Explore a highly detailed 3D Formula 1 car model right in the browser using React Three Fiber.
*   **Live Telemetry Dashboard:** Real-time data visualization of speed, throttle, brake, and gear telemetry utilizing Recharts and WebSockets.
*   **Unified Driver Panel:** Comprehensive overview of driver performance, lap times, and critical race metrics.
*   **Tactical Directives & Strategy:** AI-generated race strategy insights and tactical directives to optimize performance on the track.
*   **Radio Incident Log:** Interactive audio logs of team radio communications with AI transcription and analysis powered by Google GenAI.

## 🛠️ Tech Stack

*   **Frontend:** React 19, TypeScript, Vite
*   **Styling & Animation:** Tailwind CSS, Framer Motion, GSAP
*   **3D Rendering:** Three.js, React Three Fiber, Drei
*   **Charts & Visualization:** Recharts
*   **Audio Processing:** wavesurfer.js
*   **Backend:** Express, Node.js, WebSockets
*   **AI Integration:** Google GenAI SDK

## 🚀 Getting Started

### Prerequisites

Ensure you have Node.js (v18+) and your preferred package manager (npm, yarn, or bun) installed.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Icey067/Silent-Co-Driver-Prototype.git
    cd Silent-Co-Driver-Prototype
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or bun install
    ```

3.  **Environment Variables:**
    Copy the sample environment file and add your Google GenAI API key and other configurations.
    ```bash
    cp .env.example .env
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```
    The application should now be running at `http://localhost:5173`.

## 📂 Project Structure

*   `src/components/`: Contains all the React components, including `LiveDashboard`, `InteractiveCanvas`, `TelemetryChart`, and more.
*   `server.js`: The Express backend handling API requests and WebSocket telemetry streaming.
*   `public/`: Static assets like 3D models and images.

## 📜 License

This project is licensed under the MIT License.
