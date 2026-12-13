import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_TELEMETRY as initial, getTrackPoint, simulateNextTick as tick }
  from '../src/utils/telemetrySimulator.ts';

test('paused or zero-rate simulation leaves the entire sample unchanged', () => {
  const paused = Object.freeze({ ...initial, isLive: false });
  assert.strictEqual(tick(paused), paused);
  assert.strictEqual(tick(initial, 0), initial);
});

test('one lap returns to the start coordinates', () => {
  const a = getTrackPoint(0);
  const b = getTrackPoint(100);
  assert.deepEqual([a.x, a.y], [b.x, b.y]);
});

test('sector boundaries change at 33 and 66 percent', () => {
  const points = [0, 32.99, 33, 65.99, 66, 99.99];
  assert.deepEqual(points.map(p => getTrackPoint(p).sector), [1, 1, 2, 2, 3, 3]);
});

test('a rounded track position and its sector always agree', () => {
  const next = tick({ ...initial, trackPercentage: 32.99, speed: 6 }, 0.2);
  assert.equal(next.trackPercentage, 33);
  assert.equal(next.sector, 2);
});

test('the car carries excess distance into a new lap without mutating the prior sample', () => {
  const current = Object.freeze({ ...initial, trackPercentage: 99.95, sector: 3, speed: 160 });
  const next = tick(current, 0.2);
  assert.equal(next.lap, current.lap + 1);
  assert.equal(next.trackPercentage, 0.15);
  assert.equal(next.sector, 1);
  const [minutes, seconds] = next.lastLapTime.split(':').map(Number);
  const sum = [next.s1Time, next.s2Time, next.s3Time].reduce((s,t) => s + Number(t), 0);
  assert.ok(Math.abs(60 * minutes + seconds - sum) < 0.001);
});

test('the final lap restarts at lap one and preserves a faster personal best', () => {
  const next = tick({ ...initial, lap: initial.totalLaps, bestLapTime: '0:59.000',
                      sector: 3, trackPercentage: 99.99, speed: 160 });
  assert.equal(next.lap, 1);
  assert.equal(next.bestLapTime, '0:59.000');
});

test('braking and full throttle have opposite effects on battery charge', () => {
  const straight = tick({ ...initial, batterySoC: 50, trackPercentage: 1 });
  const braking = tick({ ...initial, batterySoC: 50, trackPercentage: 24 });
  assert.ok(straight.batterySoC < 50);
  assert.ok(braking.batterySoC >= 50 && braking.brakePressure > 0);
  assert.equal(braking.throttle, 0);
});

test('25,000 consecutive updates stay within the simulator limits', () => {
  let sample = initial;
  let laps = 0;
  for (let i = 0; i < 25_000; i++) {
    const previous = sample;
    sample = tick(previous);
    if (sample.lap !== previous.lap) laps++;
    assert.ok(sample.lap >= 1 && sample.lap <= sample.totalLaps);
    assert.ok(sample.trackPercentage >= 0 && sample.trackPercentage < 100);
    assert.equal(sample.sector, sample.trackPercentage < 33 ? 1 : sample.trackPercentage < 66 ? 2 : 3);
    for (const value of [sample.throttle, sample.tireWear, sample.batterySoC]) {
      assert.ok(value >= 0 && value <= 100);
    }
    assert.ok(Number.isFinite(sample.speed) && Number.isFinite(sample.rpm));
    assert.ok(sample.tireWear >= previous.tireWear);
  }
  assert.ok(laps >= initial.totalLaps);
});
