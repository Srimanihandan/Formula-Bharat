import { performance } from 'node:perf_hooks';
import { INITIAL_TELEMETRY, simulateNextTick } from '../src/utils/telemetrySimulator.ts';

function replay(ticks) {
  let sample = INITIAL_TELEMETRY;
  let laps = 0;
  const start = performance.now();
  for (let i = 0; i < ticks; i++) {
    const next = simulateNextTick(sample);
    if (next.lap !== sample.lap) laps++;
    sample = next;
  }
  return { laps, ms: performance.now() - start };
}

replay(5_000);
const ticks = 25_000;
const runs = Array.from({ length: 7 }, () => replay(ticks));
const sorted = runs.map(r => r.ms).sort((a, b) => a - b);
console.log({
  node: process.version, platform: process.platform, arch: process.arch,
  ticksPerRun: ticks, completedLapsPerRun: runs.map(r => r.laps),
  medianMs: Number(sorted[3].toFixed(2)), runsMs: runs.map(r => Number(r.ms.toFixed(2)))
});
