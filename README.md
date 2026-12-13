# Formula Bharat telemetry simulator

A motorsport dashboard for exploring a simulated lap. Pause the car at a corner and compare its position with throttle, brake pressure, engine speed and sector times.

**React · TypeScript · Express · Vite**

## Follow one lap through the code

1. [The simulator](src/utils/telemetrySimulator.ts) generates the next telemetry sample and maps lap progress to track coordinates.
2. [The React app](src/App.tsx) drives the simulation clock, keeps the latest sample and handles pause, reset and speed changes.
3. [The track map](src/components/TrackMap.tsx) and [telemetry panel](src/components/LiveTelemetry.tsx) display the same sample. The driver, tire and vehicle panels provide additional views of the lap.

## Run locally

Use Node.js 22.12 or later and npm. Run these commands from the repository root.

```sh
npm install
npm run dev
```

Open [the dashboard](http://localhost:3000). The Express server also serves [a health check](http://localhost:3000/api/health). A good first check is to pause the simulation, change the speed and resume. Watch the marker and the telemetry readings advance together.

The simulation runs without an API key. To try the optional chat feature, set `GEMINI_API_KEY` in a local `.env` file and restart the server. [The server](server.ts) handles the model request. [Local storage code](db.ts) creates `mongodb_store.json` when needed.

## Scope

The car data is generated in software. Use the dashboard to study the interface and how the signals change together. On-track performance and driver health have not been validated against sensor measurements.
