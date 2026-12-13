import type { TelemetryState } from "../types";

// SVG Coordinates of Kari Motor Speedway layout scaled to fit a 500x300 viewBox
export const TRACK_PATH = [
  { x: 50, y: 180, label: "Start/Finish" }, // 0: Start/Finish
  { x: 120, y: 180, label: "Main Straight" }, // 1
  { x: 220, y: 180, label: "Main Straight 2" }, // 2
  { x: 300, y: 180, label: "Main Straight 3" }, // 3
  { x: 380, y: 170, label: "Turn 1" }, // 4: Turn 1
  { x: 420, y: 130, label: "Turn 2 (Sweeper)" }, // 5: Turn 2
  { x: 390, y: 80, label: "Turn 3 (Hairpin)" }, // 6: Sector 1 End (around 33%)
  { x: 320, y: 70, label: "Turn 4" }, // 7
  { x: 240, y: 80, label: "Turn 5" }, // 8
  { x: 180, y: 100, label: "Turn 6" }, // 9
  { x: 150, y: 140, label: "Turn 7 (S-Curve)" }, // 10
  { x: 200, y: 150, label: "Infield Sweep" }, // 11
  { x: 260, y: 130, label: "Turn 8" }, // 12
  { x: 290, y: 110, label: "Turn 9 (Berm)" }, // 13: Sector 2 End (around 66%)
  { x: 250, y: 165, label: "Turn 10" }, // 14
  { x: 170, y: 170, label: "Back Straight" }, // 15
  { x: 100, y: 150, label: "Turn 11" }, // 16
  { x: 60, y: 110, label: "Turn 12" }, // 17
  { x: 40, y: 60, label: "Turn 13 (Hairpin)" }, // 18
  { x: 30, y: 120, label: "Turn 14" }, // 19
  { x: 40, y: 160, label: "Final Turn" }, // 20
];

export function getTrackPoint(percentage: number) {
  const pointsCount = TRACK_PATH.length;
  // Map 0-100 percentage to path index
  const exactIndex = (percentage / 100) * pointsCount;
  const index1 = Math.floor(exactIndex) % pointsCount;
  const index2 = (index1 + 1) % pointsCount;
  const fraction = exactIndex - Math.floor(exactIndex);

  const pt1 = TRACK_PATH[index1];
  const pt2 = TRACK_PATH[index2];

  // Interpolate x and y
  const x = pt1.x + (pt2.x - pt1.x) * fraction;
  const y = pt1.y + (pt2.y - pt1.y) * fraction;

  // Determine sector based on percentage
  let sector = 1;
  if (percentage >= 33 && percentage < 66) {
    sector = 2;
  } else if (percentage >= 66) {
    sector = 3;
  }

  // Determine physics based on layout:
  // Main straight is roughly percentages 0% to 20%
  // Sweep/Hairpin is 20% to 35%
  // S-curves & Infield is 35% to 65%
  // Back straight is 65% to 75%
  // Big hairpin is 75% to 90%
  // Final corners are 90% to 100%

  let isBraking = false;
  let targetSpeed = 152; // default
  let throttle = 100;
  let brakePressure = 0;
  let rpm = 7500;
  let gForceX = 0;
  let gForceY = 0;

  if (percentage < 20) {
    // Accelerating on main straight
    targetSpeed = 130 + (percentage / 20) * 30; // 130 -> 160 km/h
    throttle = 100;
    brakePressure = 0;
    rpm = 6500 + (percentage / 20) * 2300; // 6500 -> 8800 RPM
    gForceX = 0.1 * (Math.random() - 0.5);
    gForceY = 0.8; // Acceleration push
  } else if (percentage >= 20 && percentage < 35) {
    // Braking hard for Turn 1 & Hairpin
    isBraking = true;
    targetSpeed = 160 - ((percentage - 20) / 15) * 115; // 160 -> 45 km/h
    throttle = 0;
    brakePressure = 50 + Math.random() * 20; // High brake pressure
    rpm = 8800 - ((percentage - 20) / 15) * 4500; // Drop RPM
    gForceX = 1.6 + Math.random() * 0.4; // High lateral G in Turn 1
    gForceY = -1.8; // Braking deceleration force
  } else if (percentage >= 35 && percentage < 65) {
    // S-curves & Infield is 35% to 65%
    // Intermediate corners
    targetSpeed = 55 + ((percentage - 35) / 30) * 45; // 55 -> 100 km/h
    throttle = 40 + ((percentage - 35) / 30) * 45; // gradual throttle application
    brakePressure = 0;
    rpm = 4500 + Math.random() * 1500;
    gForceX = 1.1; // Side-force
    gForceY = 0.3;
  } else if (percentage >= 65 && percentage < 75) {
    // Back Straight
    targetSpeed = 90 + ((percentage - 65) / 10) * 55; // 90 -> 145 km/h
    throttle = 100;
    brakePressure = 0;
    rpm = 6000 + ((percentage - 65) / 10) * 2400;
    gForceX = 0.1 * (Math.random() - 0.5);
    gForceY = 0.7;
  } else if (percentage >= 75 && percentage < 90) {
    // Hard braking for hairpin at Turn 13
    isBraking = true;
    targetSpeed = 145 - ((percentage - 75) / 15) * 100; // 145 -> 45 km/h
    throttle = 0;
    brakePressure = 45 + Math.random() * 25;
    rpm = 8400 - ((percentage - 75) / 15) * 4400;
    gForceX = 1.8; // Deep hairpin side-force
    gForceY = -2.1;
  } else {
    targetSpeed = 45 + ((percentage - 90) / 10) * 85; // 45 -> 130 km/h
    throttle = 80;
    brakePressure = 0;
    rpm = 4000 + ((percentage - 90) / 10) * 2500;
    gForceX = 0.8;
    gForceY = 0.5;
  }

  return {
    x,
    y,
    isBraking,
    targetSpeed: Math.round(targetSpeed),
    throttle: Math.round(throttle),
    brakePressure: parseFloat(brakePressure.toFixed(1)),
    rpm: Math.round(rpm),
    gForceX: parseFloat(gForceX.toFixed(2)),
    gForceY: parseFloat(gForceY.toFixed(2)),
    sector,
  };
}

// Initial Telemetry state
export const INITIAL_TELEMETRY: TelemetryState = {
  lap: 12,
  totalLaps: 20,
  speed: 152,
  rpm: 7580,
  throttle: 78,
  brakePressure: 23.5,
  batteryVoltage: 375,
  batterySoC: 78.4,
  motorTemp: 68,
  sector: 1,
  s1Time: "22.134",
  s2Time: "24.521",
  s3Time: "16.590",
  bestLapTime: "1:03.245",
  lastLapTime: "1:04.321",
  pos: 3,
  totalCompetitors: 12,
  tireFLTemp: 85,
  tireFRTemp: 87,
  tireRLTemp: 81,
  tireRRTemp: 83,
  tireFLPressure: 32,
  tireFRPressure: 32,
  tireRLPressure: 31,
  tireRRPressure: 31,
  tireWear: 22.0,
  estimatedLaps: 18,
  gripLevel: "High",
  heartRate: 112,
  spo2: 98,
  stressLevel: "Low",
  gForceX: 0.8,
  gForceY: 0.5,
  vehicleHealth: 92,
  isLive: true,
  alerts: [],
  trackPercentage: 0,
};

// Generates the next telemetry tick state
export function simulateNextTick(
  prev: TelemetryState,
  speedFactor: number = 0.2 // control how fast the car moves
): TelemetryState {
  if (!prev.isLive || speedFactor === 0) {
    return prev;
  }

  // 1. Advance track position
  // Car speed determines how fast percentage advances
  const deltaPercentage = (prev.speed / 160) * speedFactor;
  // Resolve the lap and sector using the same precision the UI receives.
  let nextPercentage = Number((prev.trackPercentage + deltaPercentage).toFixed(2));
  let nextLap = prev.lap;
  const crossedFinish = nextPercentage >= 100;

  if (crossedFinish) {
    nextPercentage = Number((nextPercentage - 100).toFixed(2));
    nextLap = prev.lap + 1;
    if (nextLap > prev.totalLaps) {
      nextLap = 1; // loop sessions
    }
  }

  // 2. Fetch track physics details at this point
  const physics = getTrackPoint(nextPercentage);

  // 3. Dynamic Sector Updates
  let nextS1Time = prev.s1Time;
  let nextS2Time = prev.s2Time;
  let nextS3Time = prev.s3Time;
  let nextLastLapTime = prev.lastLapTime;
  let nextBestLapTime = prev.bestLapTime;

  // Detect crossing sector bounds
  // Sector 1: 0 to 33%, Sector 2: 33 to 66%, Sector 3: 66 to 100%
  const prevSector = prev.sector;
  const currentSector = physics.sector;

  if (prevSector !== currentSector) {
    if (prevSector === 1 && currentSector === 2) {
      // Crossed S1. Generate a realistic sector time near best
      const s1Base = 22.1;
      nextS1Time = (s1Base + (Math.random() - 0.5) * 0.8).toFixed(3);
    } else if (prevSector === 2 && currentSector === 3) {
      // Crossed S2.
      const s2Base = 24.4;
      nextS2Time = (s2Base + (Math.random() - 0.5) * 0.9).toFixed(3);
    }
  }

  // Crossing S3 / Lap boundary
  if (crossedFinish) {
    const s3Base = 16.5;
    nextS3Time = (s3Base + (Math.random() - 0.5) * 0.5).toFixed(3);

    // Sum sector times for last lap
    const totalS = parseFloat(nextS1Time) + parseFloat(nextS2Time) + parseFloat(nextS3Time);
    const minStr = Math.floor(totalS / 60);
    const secStr = (totalS % 60).toFixed(3).padStart(6, "0");
    nextLastLapTime = `${minStr}:${secStr}`;

    // Update best lap if it's faster
    const lastLapVal = totalS;
    const bestLapVal = parseFloat(prev.bestLapTime.split(":")[0]) * 60 + parseFloat(prev.bestLapTime.split(":")[1]);
    if (lastLapVal < bestLapVal) {
      nextBestLapTime = nextLastLapTime;
    }
  }

  // 4. Update Battery SoC & Voltage
  // State of charge drains slowly, recovers slightly during braking (regenerative braking)
  let nextSoC = prev.batterySoC;
  if (physics.isBraking) {
    nextSoC += 0.005; // regenerative boost!
  } else {
    nextSoC -= 0.008 * (physics.throttle / 100); // consumption
  }
  nextSoC = Math.max(0, Math.min(100, nextSoC));
  const nextVoltage = Math.round(340 + (nextSoC / 100) * 45 + (physics.isBraking ? 10 : -8 * (physics.throttle / 100)));

  // 5. Update Motor Temperature
  let nextMotorTemp = prev.motorTemp;
  if (physics.throttle > 80) {
    nextMotorTemp += 0.08; // heats up under full load
  } else if (physics.throttle < 20) {
    nextMotorTemp -= 0.05; // cools down slightly
  }
  // limit temp
  nextMotorTemp = Math.max(50, Math.min(88, nextMotorTemp));

  // 6. Update Tire Temps & Pressures (based on cornering load / braking)
  const loadF = Math.abs(physics.gForceX) * 1.5 + (physics.gForceY < 0 ? Math.abs(physics.gForceY) * 1.2 : 0);
  const loadR = Math.abs(physics.gForceX) * 1.2 + (physics.gForceY > 0 ? physics.gForceY * 1.5 : 0);

  let nextTireFLTemp = Math.min(115, Math.max(60, prev.tireFLTemp + loadF * 0.15 - 0.05));
  let nextTireFRTemp = Math.min(115, Math.max(60, prev.tireFRTemp + loadF * 0.18 - 0.05));
  let nextTireRLTemp = Math.min(115, Math.max(60, prev.tireRLTemp + loadR * 0.12 - 0.05));
  let nextTireRRTemp = Math.min(115, Math.max(60, prev.tireRRTemp + loadR * 0.14 - 0.05));

  // Tire Wear increases slowly
  const nextTireWear = parseFloat(Math.min(100, prev.tireWear + 0.001 * (physics.targetSpeed / 100)).toFixed(3));
  const nextEstLaps = Math.max(0, Math.round(18 - (nextTireWear - 22) * 0.5));
  const grip: "High" | "Medium" | "Low" = nextTireWear > 60 ? "Low" : nextTireWear > 40 ? "Medium" : "High";

  // FL Pressure correlates with FL Temp
  const nextFLPressure = parseFloat((30 + (nextTireFLTemp - 60) * 0.08).toFixed(1));
  const nextFRPressure = parseFloat((30 + (nextTireFRTemp - 60) * 0.08).toFixed(1));
  const nextRLPressure = parseFloat((29 + (nextTireRLTemp - 60) * 0.07).toFixed(1));
  const nextRRPressure = parseFloat((29 + (nextTireRRTemp - 60) * 0.07).toFixed(1));

  // 7. Update Driver Vitals
  // Heart rate correlates with speed and lateral G-force (stress!)
  const hrTarget = 100 + Math.abs(physics.gForceX) * 18 + (physics.targetSpeed / 160) * 12;
  const nextHR = Math.round(prev.heartRate + (hrTarget - prev.heartRate) * 0.1);
  const nextSpO2 = Math.min(100, Math.max(96, Math.round(98 + (Math.random() - 0.5) * 1)));
  const stress: "High" | "Medium" | "Low" = nextHR > 128 ? "High" : nextHR > 115 ? "Medium" : "Low";

  // 8. Alerts check
  const nextAlerts: string[] = [];
  if (nextMotorTemp > 82) {
    nextAlerts.push("MOTOR THERMAL WARNING");
  }
  if (nextTireFLTemp > 102 || nextTireFRTemp > 102) {
    nextAlerts.push("FRONT TIRE OVERHEATING");
  }
  if (prev.batterySoC < 15) {
    nextAlerts.push("LOW BATTERY VOLTAGE");
  }

  // Calculate overall vehicle health
  let baseHealth = 95;
  if (nextMotorTemp > 80) baseHealth -= 10;
  if (nextTireWear > 40) baseHealth -= 5;
  if (nextAlerts.length > 0) baseHealth -= nextAlerts.length * 4;
  const finalHealth = Math.max(50, baseHealth);

  return {
    ...prev,
    lap: nextLap,
    speed: physics.targetSpeed,
    rpm: physics.rpm,
    throttle: physics.throttle,
    brakePressure: physics.brakePressure,
    batteryVoltage: nextVoltage,
    batterySoC: parseFloat(nextSoC.toFixed(2)),
    motorTemp: Math.round(nextMotorTemp),
    sector: physics.sector,
    s1Time: nextS1Time,
    s2Time: nextS2Time,
    s3Time: nextS3Time,
    bestLapTime: nextBestLapTime,
    lastLapTime: nextLastLapTime,
    gForceX: physics.gForceX,
    gForceY: physics.gForceY,
    tireFLTemp: Math.round(nextTireFLTemp),
    tireFRTemp: Math.round(nextTireFRTemp),
    tireRLTemp: Math.round(nextTireRLTemp),
    tireRRTemp: Math.round(nextTireRRTemp),
    tireFLPressure: nextFLPressure,
    tireFRPressure: nextFRPressure,
    tireRLPressure: nextRLPressure,
    tireRRPressure: nextRRPressure,
    tireWear: nextTireWear,
    estimatedLaps: nextEstLaps,
    gripLevel: grip,
    heartRate: nextHR,
    spo2: nextSpO2,
    stressLevel: stress,
    vehicleHealth: finalHealth,
    alerts: nextAlerts,
    trackPercentage: parseFloat(nextPercentage.toFixed(2)),
  };
}
