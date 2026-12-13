import React, { useState, useEffect } from "react";
import { 
  Wrench, 
  Cpu, 
  Activity, 
  Gauge, 
  Zap, 
  Wind, 
  Sliders, 
  Thermometer, 
  Bot, 
  Save, 
  Upload, 
  Download, 
  RotateCcw, 
  Sparkles, 
  Copy, 
  Trash2, 
  Star, 
  FileSpreadsheet, 
  Flag, 
  RefreshCw, 
  ChevronRight, 
  Layers, 
  History, 
  Info, 
  User 
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from "recharts";
import { TelemetryState } from "../types";

// Types for Virtual Tuning Setup
interface SetupConfig {
  id: string;
  name: string;
  isFavorite: boolean;
  version: string;
  // Suspension
  frontRideHeight: number; // mm
  rearRideHeight: number;  // mm
  frontSpringRate: number; // N/mm
  rearSpringRate: number;  // N/mm
  frontCamber: number;     // deg
  rearCamber: number;      // deg
  frontToe: number;        // deg
  rearToe: number;         // deg
  steeringAngle: number;   // deg
  suspensionStiffness: number; // %
  // Aerodynamics
  frontWingAngle: number;  // deg
  rearWingAngle: number;   // deg
  diffuserHeight: number;  // mm
  dragReduction: boolean;
  // Brakes
  brakeBias: number;       // %
  brakePressure: number;   // bar
  absLevel: number;        // 0-5
  // Powertrain
  motorPowerLimit: number; // kW (max 80)
  torqueMap: number;       // %
  regenBraking: number;    // %
  tractionControl: number; // 0-8
  // Tires
  compound: "Soft" | "Medium" | "Hard" | "Wet" | "Intermediate";
  coldPressure: number;    // psi
  // Mass
  batteryPos: number;      // % from front
  ballast: number;         // kg
  // Track & Environment
  trackState: "Dry" | "Wet" | "Damp" | "Dusty" | "Cold" | "Hot";
  ambientTemp: number;     // °C
  trackTemp: number;       // °C
  // Driver
  drivingStyle: "Aggressive" | "Balanced" | "Smooth" | "Energy Saving";
  brakeAggression: number; // %
}

const DEFAULT_SETUP: SetupConfig = {
  id: "setup-baseline",
  name: "Baseline Setup E07-V1",
  isFavorite: true,
  version: "1.0.0",
  frontRideHeight: 45,
  rearRideHeight: 48,
  frontSpringRate: 65,
  rearSpringRate: 75,
  frontCamber: -1.5,
  rearCamber: -1.0,
  frontToe: 0.15,
  rearToe: -0.05,
  steeringAngle: 0,
  suspensionStiffness: 60,
  frontWingAngle: 8,
  rearWingAngle: 12,
  diffuserHeight: 35,
  dragReduction: false,
  brakeBias: 62,
  brakePressure: 45,
  absLevel: 2,
  motorPowerLimit: 80,
  torqueMap: 90,
  regenBraking: 30,
  tractionControl: 3,
  compound: "Medium",
  coldPressure: 14.5,
  batteryPos: 45,
  ballast: 10,
  trackState: "Dry",
  ambientTemp: 28,
  trackTemp: 38,
  drivingStyle: "Balanced",
  brakeAggression: 70
};

const TRACK_DATABASE = [
  { id: "kari", name: "Kari Motor Speedway (FSAE)", length: "2.1 km", corners: 14, elevation: "8m", gripLevel: "Medium", baseLapTime: 64.5 },
  { id: "buddh", name: "Buddh International Circuit", length: "5.14 km", corners: 16, elevation: "14m", gripLevel: "High", baseLapTime: 112.3 },
  { id: "mmrt", name: "Madras Motor Race Track", length: "3.71 km", corners: 12, elevation: "5m", gripLevel: "Medium-Low", baseLapTime: 98.4 }
];

interface VirtualTuningDashboardProps {
  telemetry: TelemetryState;
}

export default function VirtualTuningDashboard({ telemetry }: VirtualTuningDashboardProps) {
  // Setup States
  const [setup, setSetup] = useState<SetupConfig>({ ...DEFAULT_SETUP });
  const [activeTab, setActiveTab] = useState<"Suspension" | "Aero" | "Brakes" | "Powertrain" | "Tires" | "Mass" | "Track" | "Driver">("Suspension");
  const [selectedTrack, setSelectedTrack] = useState(TRACK_DATABASE[0]);
  const [carSystemView, setCarSystemView] = useState<"AERO" | "SUSPENSION" | "POWERTRAIN" | "THERMAL">("AERO");
  const [projectionView, setProjectionView] = useState<"ISO 3D WIREFRAME" | "SIDE CHASSIS" | "TOP DOWN AERO" | "FRONT SUSPENSION">("ISO 3D WIREFRAME");

  // Simulation states
  const [isSimulating, setIsSimulating] = useState(false);
  const [simProgress, setSimProgress] = useState(0);
  const [simResults, setSimResults] = useState<any | null>(null);
  const [simTelemetry, setSimTelemetry] = useState<any[]>([]);

  // Setup Library
  const [setupLibrary, setSetupLibrary] = useState<SetupConfig[]>([
    { ...DEFAULT_SETUP },
    {
      ...DEFAULT_SETUP,
      id: "setup-wet",
      name: "Wet Rain Setup E07-Wet",
      compound: "Wet",
      frontWingAngle: 12,
      rearWingAngle: 16,
      coldPressure: 12.0,
      frontRideHeight: 52,
      rearRideHeight: 55,
      motorPowerLimit: 70,
      regenBraking: 15,
      tractionControl: 6,
      trackState: "Wet",
      ambientTemp: 20,
      trackTemp: 22,
      isFavorite: false,
      version: "1.1.0"
    },
    {
      ...DEFAULT_SETUP,
      id: "setup-qualifying",
      name: "Qualifying Run Slick Soft",
      compound: "Soft",
      motorPowerLimit: 80,
      ballast: 0,
      coldPressure: 15.5,
      isFavorite: false,
      version: "2.0.1"
    }
  ]);
  const [libraryMessage, setLibraryMessage] = useState<string | null>(null);

  // ----------------------------------------------------
  // 3D MATHEMATICAL PROJECTION ENGINE FOR HOLOGRAPHIC VIEW
  // ----------------------------------------------------
  // Coordinate limits: x (front-back, -100 to 100), y (left-right, -50 to 50), z (bottom-top, -30 to 60)
  const getIsoProjected = (x: number, y: number, z: number) => {
    // Shifting chassis nodes according to ride height state based on front/rear location
    const rideHeightOffset = x > 0 
      ? (setup.frontRideHeight - 50) * 0.4 
      : (setup.rearRideHeight - 50) * 0.4;
    
    const adjustedZ = z + rideHeightOffset;

    // Isometric transform equations (screen center ~ 200, 130)
    const x_screen = 200 + (x - y) * 1.35;
    const y_screen = 135 + (x + y) * 0.65 - adjustedZ;
    return { x: x_screen, y: y_screen };
  };

  const rotate3D = (
    px: number, py: number, pz: number,
    angleDeg: number,
    axis: "X" | "Y" | "Z",
    cx = 0, cy = 0, cz = 0
  ) => {
    const rad = (angleDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const dx = px - cx;
    const dy = py - cy;
    const dz = pz - cz;

    if (axis === "Z") {
      return {
        x: cx + dx * cos - dy * sin,
        y: cy + dx * sin + dy * cos,
        z: pz
      };
    } else if (axis === "Y") {
      return {
        x: cx + dx * cos - dz * sin,
        y: py,
        z: cz + dx * sin + dz * cos
      };
    } else { // Axis X
      return {
        x: px,
        y: cy + dy * cos - dz * sin,
        z: cz + dy * sin + dz * cos
      };
    }
  };

  const get3DWheelPoints = (cx: number, cy: number, cz: number, isFront: boolean, isLeft: boolean) => {
    const camber = isFront ? setup.frontCamber : setup.rearCamber;
    const toe = isFront ? setup.frontToe : setup.rearToe;
    const steer = isFront ? setup.steeringAngle : 0;
    const rotZ = steer + (isLeft ? toe : -toe);
    const rotX = isLeft ? camber : -camber;

    // Base dimensions
    const radius = 17;
    const halfWidth = 8;

    const outerFace: { x: number; y: number }[] = [];
    const innerFace: { x: number; y: number }[] = [];
    
    for (let i = 0; i < 8; i++) {
      const theta = (i * 2 * Math.PI) / 8;
      const dx = radius * Math.cos(theta);
      const dz = radius * Math.sin(theta);
      
      // Outer face point (Y coordinate shifted out)
      const dyOuter = isLeft ? -halfWidth : halfWidth;
      const ptO = rotate3D(dx, dyOuter, dz, rotX, "X");
      const ptO_steered = rotate3D(ptO.x, ptO.y, ptO.z, rotZ, "Z");
      const ptO_proj = getIsoProjected(cx + ptO_steered.x, cy + ptO_steered.y, cz + ptO_steered.z);
      outerFace.push(ptO_proj);

      // Inner face point
      const dyInner = isLeft ? halfWidth : -halfWidth;
      const ptI = rotate3D(dx, dyInner, dz, rotX, "X");
      const ptI_steered = rotate3D(ptI.x, ptI.y, ptI.z, rotZ, "Z");
      const ptI_proj = getIsoProjected(cx + ptI_steered.x, cy + ptI_steered.y, cz + ptI_steered.z);
      innerFace.push(ptI_proj);
    }

    return { outerFace, innerFace };
  };

  // ----------------------------------------------------
  // REAL-TIME CALCULATIONS & PERFORMANCE SCORES ENGINE
  // ----------------------------------------------------
  const calculateMetrics = (config: SetupConfig) => {
    // 1. Calculate Base variables affected by inputs
    const gripCoef = config.compound === "Soft" ? 1.05 : 
                     config.compound === "Medium" ? 1.00 : 
                     config.compound === "Hard" ? 0.94 : 
                     config.compound === "Wet" ? (config.trackState === "Wet" ? 0.90 : 0.70) : 0.85;

    const trackGripFactor = config.trackState === "Dry" ? 1.0 :
                            config.trackState === "Wet" ? 0.55 :
                            config.trackState === "Damp" ? 0.78 :
                            config.trackState === "Dusty" ? 0.88 :
                            config.trackState === "Hot" ? 0.94 : 0.90;

    // Optimal tire pressure is around 14.0 - 15.5 psi
    const pressurePenalty = Math.abs(config.coldPressure - 14.8) * 0.03;

    // Aerodynamic effects (Wing Angles)
    const downforceCoefficient = (config.frontWingAngle * 0.45 + config.rearWingAngle * 0.65 + (60 - config.diffuserHeight) * 0.1) / 15;
    const dragCoefficient = (config.frontWingAngle * 0.28 + config.rearWingAngle * 0.48 + (config.diffuserHeight) * 0.04) / 15;

    // Weight Penalty
    const weightTotal = 230 + config.ballast; // 230 kg base
    const weightPowerRatio = (config.motorPowerLimit) / (weightTotal / 100);

    // Mechanical Balance
    const frontWeightDistribution = 48 + (config.batteryPos - 45) * 0.8;
    const rearWeightDistribution = 100 - frontWeightDistribution;
    
    // Camber sweet spot is around -2.0 Front, -1.5 Rear
    const suspensionPenalty = Math.abs(config.frontCamber + 2.0) * 0.05 + Math.abs(config.rearCamber + 1.5) * 0.05;
    const stiffnessPenalty = Math.abs(config.suspensionStiffness - 70) * 0.002;

    // Calculate Overall Grip Score
    const mechanicalGrip = Math.max(10, Math.min(100, Math.round((gripCoef * trackGripFactor - pressurePenalty - suspensionPenalty) * 85)));
    const aerodynamicGrip = Math.max(10, Math.min(100, Math.round(downforceCoefficient * 90)));
    const overallGrip = Math.round((mechanicalGrip * 0.6 + aerodynamicGrip * 0.4));

    // Dynamic Scores (0-100)
    const handlingScore = Math.max(20, Math.min(100, Math.round(
      90 - (Math.abs(frontWeightDistribution - 49) * 2.5) - suspensionPenalty * 100 - stiffnessPenalty * 100
    )));
    
    const aerodynamicScore = Math.max(10, Math.min(100, Math.round(downforceCoefficient * 65 + (1 - dragCoefficient) * 35)));
    const brakingScore = Math.max(10, Math.min(100, Math.round(
      (config.brakePressure / 80) * 45 + (10 - Math.abs(config.brakeBias - 60)) * 5.5 + (config.absLevel * 4)
    )));

    const energyEfficiency = Math.round(
      100 - (config.motorPowerLimit - 40) * 0.6 - (dragCoefficient * 20) + (config.regenBraking * 0.5)
    );

    const coolingScore = Math.round(
      85 - (config.motorPowerLimit - 60) * 0.5 + (config.trackTemp > 40 ? -10 : 5)
    );

    const reliabilityScore = Math.round(
      98 - (config.motorPowerLimit > 75 ? 12 : 0) - (config.brakePressure > 70 ? 5 : 0) - (config.suspensionStiffness > 85 ? 4 : 0)
    );

    const overallSetupScore = Math.round(
      (overallGrip * 0.25 + handlingScore * 0.2 + aerodynamicScore * 0.15 + brakingScore * 0.15 + energyEfficiency * 0.15 + reliabilityScore * 0.1)
    );

    // PERFORMANCE PREDICTIONS
    // Base expected lap time
    const compoundSpeedBonus = config.compound === "Soft" ? -0.8 : config.compound === "Hard" ? 0.6 : 0;
    const rainSlickPenalty = (config.trackState === "Wet" && config.compound !== "Wet") ? 12.5 : 0;
    const rainWetSlickBonus = (config.trackState === "Wet" && config.compound === "Wet") ? -9.5 : 0;
    const windPenalty = config.trackState === "Wet" ? 0.8 : 0.1;
    
    const powerBonus = (80 - config.motorPowerLimit) * 0.08;
    const weightDelta = (config.ballast) * 0.035;
    
    const lapTimeDiff = compoundSpeedBonus + rainSlickPenalty + rainWetSlickBonus + powerBonus + weightDelta + (suspensionPenalty * 1.5) + (pressurePenalty * 3.0) - (downforceCoefficient * 0.7);
    const predictedLapTime = Math.round((selectedTrack.baseLapTime + lapTimeDiff) * 1000) / 1000;

    const maxSpeed = Math.round(145 + (config.motorPowerLimit * 0.5) - (dragCoefficient * 18) - (config.ballast * 0.15));
    const zeroToSixty = Math.round((2.2 + (config.ballast * 0.015) + (80 - config.motorPowerLimit) * 0.02) * 100) / 100;
    const zeroToHundred = Math.round((3.6 + (config.ballast * 0.03) + (80 - config.motorPowerLimit) * 0.04) * 100) / 100;
    const brakingDistance = Math.round((34 + (config.ballast * 0.2) - (config.brakePressure * 0.08) - (downforceCoefficient * 3)) * 10) / 10;

    return {
      overallGrip,
      mechanicalGrip,
      aerodynamicGrip,
      handlingScore,
      aerodynamicScore,
      brakingScore,
      energyEfficiency,
      reliabilityScore,
      coolingScore,
      overallSetupScore,
      predictedLapTime,
      maxSpeed,
      zeroToSixty,
      zeroToHundred,
      brakingDistance,
      frontWeightDistribution: Math.round(frontWeightDistribution * 10) / 10,
      rearWeightDistribution: Math.round(rearWeightDistribution * 10) / 10,
      downforce: Math.round(downforceCoefficient * 120),
      drag: Math.round(dragCoefficient * 45),
      centerOfGravityHeight: Math.round((240 + (config.frontRideHeight + config.rearRideHeight) * 0.4) * 10) / 10 // mm
    };
  };

  const metrics = calculateMetrics(setup);

  // ----------------------------------------------------
  // AI RACE ENGINEER ADVISORY GENERATOR
  // ----------------------------------------------------
  const generateAiAdvisory = () => {
    const list: Array<{ text: string; confidence: number; impact: string; why: string }> = [];

    // Rule 1: High Track Temp / Slick Compound mismatch
    if (setup.trackTemp > 40 && setup.compound === "Soft") {
      list.push({
        text: "Elevated track temperature warning. Switch to Medium or Hard tyre compound.",
        confidence: 94,
        impact: "-0.32s & saved tyre decay",
        why: "Slick Soft compound will overheat within 2 laps on a 38°C+ surface, causing thermal blistering and excessive graining."
      });
    }

    // Rule 2: Wet track & Slicks
    if (setup.trackState === "Wet" && setup.compound !== "Wet") {
      list.push({
        text: "CRITICAL: Torrential wet conditions require Full Wet tread compound immediately.",
        confidence: 99,
        impact: "-8.45s (massive slide risk reduction)",
        why: "Slick tyres will aquaplane at speeds above 45 km/h. Wet compound channels 2.5L of water per second from under the contact patch."
      });
    }

    // Rule 3: Rear ride height lower than front (reverse rake)
    if (setup.rearRideHeight < setup.frontRideHeight) {
      list.push({
        text: "Reverse aerodynamic rake angle detected. Raise rear ride height by 4-6 mm.",
        confidence: 88,
        impact: "-0.18s & better front turn-in",
        why: "A positive rake (rear higher than front) optimizes floor diffuser expansion, multiplying total floor downforce by 12%."
      });
    }

    // Rule 4: Power Limit vs Battery Position
    if (setup.motorPowerLimit > 75 && setup.batteryPos < 43) {
      list.push({
        text: "Rear axle traction deficit under power. Move battery position rearward (47%).",
        confidence: 85,
        impact: "-0.15s (improved corner exit drive)",
        why: "Full 80kW motor output requires high vertical load on the rear axle to prevent torque-induced wheelspin on corner exits."
      });
    }

    // Rule 5: Camber optimization
    if (setup.frontCamber > -1.0) {
      list.push({
        text: "Increase front negative camber to -2.2° to assist lateral cornering grip.",
        confidence: 90,
        impact: "-0.24s in mid-corner lateral speed",
        why: "Formula Student tight tracks demand robust contact patches when the suspension rolls during tight steering maneuvers."
      });
    }

    // Rule 6: Regen versus brake balance
    if (setup.regenBraking > 45 && setup.brakeBias < 60) {
      list.push({
        text: "Brake bias too far forward for high motor energy regeneration.",
        confidence: 82,
        impact: "+5% energy harvest efficiency",
        why: "Strong regenerative rear braking creates a heavy drag torque on the rear axle. Migrate mechanical brake bias to 63% forward to avoid rear lockups."
      });
    }

    // Fallback standard tip
    if (list.length === 0) {
      list.push({
        text: "Vehicle balance optimized. Fine-tune damper compression rebound arrays.",
        confidence: 78,
        impact: "-0.05s",
        why: "All major indicators are within the target engineering zone for the current ambient parameters."
      });
    }

    return list;
  };

  const aiAdvisories = generateAiAdvisory();

  // ----------------------------------------------------
  // RUN SIMULATION (ANIMATED TELEMETRY GENERATOR)
  // ----------------------------------------------------
  const triggerSimulation = () => {
    setIsSimulating(true);
    setSimProgress(0);
    setSimTelemetry([]);
    setSimResults(null);

    // Dynamic generation of 40 telemetry data points representing a full lap
    let progress = 0;
    const interval = setInterval(() => {
      progress += 2.5;
      setSimProgress(progress);

      // Generate realistic telemetry coordinates
      const t = progress / 100;
      // High-resolution lap variables
      const calculatedSpeed = Math.round(
        (metrics.maxSpeed * 0.7) * (1 - Math.sin(t * Math.PI * 4) * 0.35 * (setup.trackState === "Wet" ? 1.4 : 1.0))
      );
      const rpm = Math.round(calculatedSpeed * 85);
      const throttle = Math.max(0, Math.min(100, Math.round(100 * Math.sin(t * Math.PI * 3 + 0.2))));
      const brake = throttle > 30 ? 0 : Math.round(50 * Math.cos(t * Math.PI * 4));
      const motorTemp = Math.round(62 + Math.sin(t * Math.PI) * 12 + (setup.motorPowerLimit - 60) * 0.15);
      const brakeTemp = Math.round(180 + Math.sin(t * Math.PI * 5) * 80 + brake * 4);
      const tireTemp = Math.round(65 + Math.sin(t * Math.PI * 3) * 15 + (setup.coldPressure - 10) * 0.5);
      const downforceVal = Math.round(metrics.downforce * (calculatedSpeed / metrics.maxSpeed) ** 2);
      const dragVal = Math.round(metrics.drag * (calculatedSpeed / metrics.maxSpeed) ** 2);
      const gForceLat = Math.round(Math.sin(t * Math.PI * 6) * 1.8 * (setup.trackState === "Wet" ? 0.6 : 1.0) * 10) / 10;
      const gForceLong = Math.round((throttle > 50 ? 1.2 : brake > 20 ? -1.5 : 0.1) * 10) / 10;

      const newPoint = {
        point: Math.round(t * 100),
        Speed: calculatedSpeed,
        Throttle: throttle,
        Brake: brake,
        RPM: rpm,
        MotorTemp: motorTemp,
        BrakeTemp: brakeTemp,
        TireTemp: tireTemp,
        Downforce: downforceVal,
        Drag: dragVal,
        GForceLat: gForceLat,
        GForceLong: gForceLong,
        BatterySoC: Math.max(0, Math.round(92 - t * 1.4 * (setup.motorPowerLimit / 70)))
      };

      setSimTelemetry((prev) => [...prev, newPoint]);

      if (progress >= 100) {
        clearInterval(interval);
        setIsSimulating(false);
        // Complete metrics summary
        const calculatedLap = metrics.predictedLapTime;
        const s1 = Math.round((calculatedLap * 0.31) * 1000) / 1000;
        const s2 = Math.round((calculatedLap * 0.42) * 1000) / 1000;
        const s3 = Math.round((calculatedLap * 0.27) * 1000) / 1000;

        setSimResults({
          lapTime: `${Math.floor(calculatedLap / 60)}:${(calculatedLap % 60).toFixed(3)}`,
          s1Time: `${s1.toFixed(3)}s`,
          s2Time: `${s2.toFixed(3)}s`,
          s3Time: `${s3.toFixed(3)}s`,
          maxSpeedReached: `${metrics.maxSpeed} km/h`,
          avgSpeed: `${Math.round(metrics.maxSpeed * 0.64)} km/h`,
          energyUsed: `${(0.42 * (setup.motorPowerLimit / 80)).toFixed(2)} kWh`,
          tireWear: `${(0.18 * (setup.compound === "Soft" ? 2.5 : 1.0)).toFixed(3)}%`,
          peakMotorTemp: `${62 + Math.round((setup.motorPowerLimit - 60) * 0.2)}°C`,
          peakBrakeTemp: `${290}°C`
        });
      }
    }, 100);
  };

  // ----------------------------------------------------
  // SETUP LIBRARY ACTIONS (SAVE, LOAD, DELETE, FAV, ETC)
  // ----------------------------------------------------
  const handleSaveSetup = () => {
    const isNew = !setupLibrary.find(s => s.id === setup.id);
    if (isNew) {
      const fresh = { ...setup, id: `setup-${Date.now()}` };
      setSetupLibrary(prev => [...prev, fresh]);
      setSetup(fresh);
      triggerNotification(`Successfully saved setup as: "${fresh.name}"`);
    } else {
      setSetupLibrary(prev => prev.map(s => s.id === setup.id ? { ...setup } : s));
      triggerNotification(`Updated setup: "${setup.name}" (v${setup.version})`);
    }
  };

  const handleDuplicateSetup = () => {
    const copy = {
      ...setup,
      id: `setup-copy-${Date.now()}`,
      name: `${setup.name} (Copy)`,
      isFavorite: false,
      version: `${parseFloat(setup.version) + 0.1}.0`
    };
    setSetupLibrary(prev => [...prev, copy]);
    setSetup(copy);
    triggerNotification(`Duplicated current setup profile!`);
  };

  const handleLoadSetup = (id: string) => {
    const loaded = setupLibrary.find(s => s.id === id);
    if (loaded) {
      setSetup({ ...loaded });
      triggerNotification(`Loaded Setup Config: ${loaded.name}`);
    }
  };

  const handleDeleteSetup = (id: string) => {
    if (id === "setup-baseline") {
      triggerNotification("Cannot delete the Baseline system configuration.");
      return;
    }
    setSetupLibrary(prev => prev.filter(s => s.id !== id));
    if (setup.id === id) {
      setSetup({ ...DEFAULT_SETUP });
    }
    triggerNotification("Setup config deleted from library.");
  };

  const toggleFavorite = (id: string) => {
    setSetupLibrary(prev => prev.map(s => s.id === id ? { ...s, isFavorite: !s.isFavorite } : s));
    if (setup.id === id) {
      setSetup(prev => ({ ...prev, isFavorite: !prev.isFavorite }));
    }
  };

  const handleApplyOptimizer = () => {
    // Generates a track-tuned optimal config instantly!
    let optimizedCompound: any = "Soft";
    let optimizedWingFront = 9;
    let optimizedWingRear = 14;
    let optimizedPower = 80;
    let optimizedCamberFront = -2.2;
    let optimizedCamberRear = -1.6;
    let optimizedPressure = 14.8;
    
    if (setup.trackState === "Wet") {
      optimizedCompound = "Wet";
      optimizedWingFront = 13;
      optimizedWingRear = 18;
      optimizedPower = 68;
      optimizedCamberFront = -1.2;
      optimizedCamberRear = -0.8;
      optimizedPressure = 12.0;
    } else if (setup.trackState === "Hot" || setup.trackTemp > 42) {
      optimizedCompound = "Hard";
      optimizedWingFront = 8;
      optimizedWingRear = 11;
      optimizedPower = 80;
    } else {
      optimizedCompound = "Soft";
    }

    const opt: SetupConfig = {
      ...setup,
      name: `Optimized Setup [${selectedTrack.name.substring(0, 5)}]`,
      compound: optimizedCompound,
      frontWingAngle: optimizedWingFront,
      rearWingAngle: optimizedWingRear,
      motorPowerLimit: optimizedPower,
      frontCamber: optimizedCamberFront,
      rearCamber: optimizedCamberRear,
      coldPressure: optimizedPressure,
      version: "3.0.0"
    };
    
    setSetup(opt);
    triggerNotification("AI Setup Optimizer Applied! Calculations recalculating...");
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(setup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${setup.name.replace(/\s+/g, "_")}_Setup.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    triggerNotification("Setup configuration exported as JSON.");
  };

  const triggerNotification = (msg: string) => {
    setLibraryMessage(msg);
    setTimeout(() => {
      setLibraryMessage(null);
    }, 5000);
  };

  return (
    <div id="virtual-tuning-dashboard" className="bg-slate-950 text-slate-100 min-h-screen p-5 space-y-6 select-none font-sans text-left relative overflow-hidden">
      {/* Absolute futuristic wireframe matrix background */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900/40 via-slate-950 to-slate-950 pointer-events-none z-0" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b12_1px,transparent_1px),linear-gradient(to_bottom,#1e293b12_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none z-0" />

      {/* Title Header with telemetry telemetry style */}
      <div className="relative z-10 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono text-[9px] font-black tracking-widest uppercase">
              WORKSTATION // ENGINE-E07
            </div>
            {libraryMessage && (
              <div className="text-cyan-400 font-mono text-[10px] animate-pulse">
                {`[MESSAGE: ${libraryMessage}]`}
              </div>
            )}
          </div>
          <h1 className="text-3xl font-black tracking-tight text-white mt-1 uppercase flex items-center gap-3">
            <Wrench className="w-8 h-8 text-cyan-400 stroke-[2.5]" /> Virtual Vehicle Tuning Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            High-fidelity physics simulator & real-time setup editor for Formula Bharat and Formula Student Electric race cars.
          </p>
        </div>

        {/* Global actions: export, import, optimizer, reset */}
        <div className="flex flex-wrap gap-2 relative z-20">
          <button 
            onClick={handleApplyOptimizer}
            className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-extrabold text-[11px] tracking-wide flex items-center gap-1.5 shadow-lg shadow-purple-950/40 cursor-pointer transition-all border border-purple-500/25"
          >
            <Sparkles className="w-3.5 h-3.5" /> AI Setup Optimizer
          </button>
          <button 
            onClick={handleExportJson}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-[11px] flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Download className="w-3.5 h-3.5" /> Export JSON
          </button>
          <button 
            onClick={() => {
              setSetup({ ...DEFAULT_SETUP });
              triggerNotification("Setup reverted to pristine baseline standards.");
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white font-bold text-[11px] flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Baseline
          </button>
        </div>
      </div>

      {/* QUICK STATUS TICKER BAR */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: "Predict Lap Time", value: `${Math.floor(metrics.predictedLapTime / 60)}:${(metrics.predictedLapTime % 60).toFixed(3)}s`, desc: "Kari Circuit Expected", color: "text-cyan-400" },
          { label: "Power Output Limit", value: `${setup.motorPowerLimit} kW`, desc: "FSAE Rule limit 80kW", color: "text-indigo-400" },
          { label: "Braking Distance", value: `${metrics.brakingDistance} m`, desc: "From 100 to 0 km/h", color: "text-rose-400" },
          { label: "Zero To Hundred", value: `${metrics.zeroToHundred}s`, desc: "Launch simulation time", color: "text-amber-400" },
          { label: "Overall Grip Score", value: `${metrics.overallGrip}%`, desc: "Mechanical + Aerodynamic", color: "text-emerald-400" },
          { label: "Estimated Drag Force", value: `${metrics.drag} N`, desc: "@ 100 km/h reference", color: "text-purple-400" },
        ].map((k, idx) => (
          <div key={idx} className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3.5 shadow-md flex flex-col justify-between relative group hover:border-slate-700/80 transition-all">
            <div className="absolute top-0 left-0 w-8 h-px bg-cyan-500/30 group-hover:w-full transition-all duration-300" />
            <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">{k.label}</span>
            <div className={`text-xl font-black font-mono tracking-tight my-1.5 ${k.color}`}>{k.value}</div>
            <span className="text-[9px] text-slate-400 font-bold">{k.desc}</span>
          </div>
        ))}
      </div>

      {/* MAIN 3-COLUMN WORKSPACE GRID */}
      <div className="relative z-10 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* COLUMN 1: INTERACTIVE VEHICLE TUNING CONTROLS (5/12 width) */}
        <div className="xl:col-span-5 space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3.5 mb-4">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-cyan-400" />
                <h2 className="text-sm font-black tracking-wider text-white uppercase">Tuning Matrix Configuration</h2>
              </div>
              <div className="flex gap-1">
                {(["Suspension", "Aero", "Brakes", "Powertrain", "Tires", "Mass", "Track", "Driver"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setActiveTab(t)}
                    className={`px-2 py-1 rounded text-[10px] font-extrabold tracking-tight cursor-pointer transition-all ${
                      activeTab === t 
                        ? "bg-cyan-500/10 border border-cyan-500/30 text-cyan-400" 
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* TUNING TAB CONTENT: SUSPENSION */}
            {activeTab === "Suspension" && (
              <div className="space-y-4 text-xs">
                {/* Sliders Container */}
                <div className="space-y-3">
                  {[
                    { label: "Front Ride Height", key: "frontRideHeight", min: 35, max: 65, step: 1, unit: "mm" },
                    { label: "Rear Ride Height", key: "rearRideHeight", min: 35, max: 65, step: 1, unit: "mm" },
                    { label: "Front Spring Rate", key: "frontSpringRate", min: 40, max: 100, step: 5, unit: "N/mm" },
                    { label: "Rear Spring Rate", key: "rearSpringRate", min: 40, max: 100, step: 5, unit: "N/mm" },
                    { label: "Front Camber Angle", key: "frontCamber", min: -4.0, max: 0.0, step: 0.1, unit: "°" },
                    { label: "Rear Camber Angle", key: "rearCamber", min: -4.0, max: 0.0, step: 0.1, unit: "°" },
                    { label: "Front Toe Alignment", key: "frontToe", min: -1.0, max: 1.0, step: 0.05, unit: "°" },
                    { label: "Rear Toe Alignment", key: "rearToe", min: -1.0, max: 1.0, step: 0.05, unit: "°" },
                    { label: "Steering Angle Wheel Output", key: "steeringAngle", min: -30, max: 30, step: 1, unit: "°" },
                    { label: "Suspension Roll Stiffness", key: "suspensionStiffness", min: 30, max: 100, step: 5, unit: "%" },
                  ].map((slider) => (
                    <div key={slider.key} className="space-y-1">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="font-extrabold text-slate-300">{slider.label}</span>
                        <div className="flex items-center gap-1.5">
                          <input 
                            type="number" 
                            value={setup[slider.key as keyof SetupConfig] as number}
                            onChange={(e) => setSetup({ ...setup, [slider.key]: parseFloat(e.target.value) || 0 })}
                            className="bg-slate-950/80 border border-slate-800 text-[10px] rounded px-1.5 py-0.5 w-12 font-mono text-cyan-400 font-bold text-right outline-none focus:border-cyan-500"
                          />
                          <span className="text-slate-500 font-bold text-[9px] uppercase">{slider.unit}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="range"
                          min={slider.min}
                          max={slider.max}
                          step={slider.step}
                          value={setup[slider.key as keyof SetupConfig] as number}
                          onChange={(e) => setSetup({ ...setup, [slider.key]: parseFloat(e.target.value) })}
                          className="w-full accent-cyan-400 cursor-pointer h-1 bg-slate-950 rounded-lg appearance-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    <strong>Suspension Dynamics Note:</strong> Negative camber stabilizes lateral tyre force. Soft anti-roll bars provide greater mechanical compliance but suffer high chassis rolling yaw under load.
                  </p>
                </div>
              </div>
            )}

            {/* TUNING TAB CONTENT: AERODYNAMICS */}
            {activeTab === "Aero" && (
              <div className="space-y-4 text-xs">
                <div className="space-y-4">
                  {[
                    { label: "Front Wing High-Downforce Angle", key: "frontWingAngle", min: 0, max: 15, step: 1, unit: "°" },
                    { label: "Rear Wing Dual-Element Angle", key: "rearWingAngle", min: 0, max: 20, step: 1, unit: "°" },
                    { label: "Undertray Diffuser Exit Height", key: "diffuserHeight", min: 20, max: 60, step: 1, unit: "mm" },
                  ].map((slider) => (
                    <div key={slider.key} className="space-y-1">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="font-extrabold text-slate-300">{slider.label}</span>
                        <div className="flex items-center gap-1.5">
                          <input 
                            type="number" 
                            value={setup[slider.key as keyof SetupConfig] as number}
                            onChange={(e) => setSetup({ ...setup, [slider.key]: parseFloat(e.target.value) || 0 })}
                            className="bg-slate-950/80 border border-slate-800 text-[10px] rounded px-1.5 py-0.5 w-12 font-mono text-indigo-400 font-bold text-right outline-none"
                          />
                          <span className="text-slate-500 font-bold text-[9px] uppercase">{slider.unit}</span>
                        </div>
                      </div>
                      <input
                        type="range"
                        min={slider.min}
                        max={slider.max}
                        step={slider.step}
                        value={setup[slider.key as keyof SetupConfig] as number}
                        onChange={(e) => setSetup({ ...setup, [slider.key]: parseFloat(e.target.value) })}
                        className="w-full accent-indigo-400 cursor-pointer h-1 bg-slate-950 rounded-lg appearance-none"
                      />
                    </div>
                  ))}

                  {/* DRS toggle */}
                  <div className="flex items-center justify-between bg-slate-950/40 p-3 rounded-lg border border-slate-800/80">
                    <div>
                      <span className="font-extrabold text-slate-200 text-[11px] block">Drag Reduction System (DRS) Active</span>
                      <span className="text-[9px] text-slate-500">Enable rear wing flap activation on straights.</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={setup.dragReduction}
                        onChange={(e) => setSetup({ ...setup, dragReduction: e.target.checked })}
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-500"></div>
                    </label>
                  </div>
                </div>

                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-extrabold text-indigo-400 uppercase">
                    <Wind className="w-3.5 h-3.5 animate-pulse" /> Virtual Wind Tunnel Metrics
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400">
                    <div>Estimated Downforce: <span className="font-mono text-slate-200 font-black">{metrics.downforce} N</span></div>
                    <div>Drag Force Penalty: <span className="font-mono text-slate-200 font-black">{metrics.drag} N</span></div>
                    <div>Lift Vector Coefficient: <span className="font-mono text-emerald-400 font-bold">-{(metrics.downforce/600).toFixed(2)} Cl</span></div>
                    <div>L/D Aerodynamic Efficiency: <span className="font-mono text-cyan-400 font-bold">{(metrics.downforce / Math.max(1, metrics.drag)).toFixed(2)}</span></div>
                  </div>
                </div>
              </div>
            )}

            {/* TUNING TAB CONTENT: BRAKES */}
            {activeTab === "Brakes" && (
              <div className="space-y-4 text-xs">
                <div className="space-y-4">
                  {[
                    { label: "Mechanical Brake Bias (Front)", key: "brakeBias", min: 50, max: 75, step: 1, unit: "%" },
                    { label: "Nominal System Line Pressure", key: "brakePressure", min: 30, max: 80, step: 2, unit: "bar" },
                    { label: "Brake ABS System Intervention Level", key: "absLevel", min: 0, max: 5, step: 1, unit: "lvl" },
                  ].map((slider) => (
                    <div key={slider.key} className="space-y-1">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="font-extrabold text-slate-300">{slider.label}</span>
                        <span className="font-mono text-rose-400 font-bold">{setup[slider.key as keyof SetupConfig] as number} {slider.unit}</span>
                      </div>
                      <input
                        type="range"
                        min={slider.min}
                        max={slider.max}
                        step={slider.step}
                        value={setup[slider.key as keyof SetupConfig] as number}
                        onChange={(e) => setSetup({ ...setup, [slider.key]: parseFloat(e.target.value) })}
                        className="w-full accent-rose-400 cursor-pointer h-1 bg-slate-950 rounded-lg appearance-none"
                      />
                    </div>
                  ))}
                </div>

                <div className="bg-rose-950/10 border border-rose-900/30 p-3 rounded-xl flex items-start gap-2.5">
                  <Thermometer className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-extrabold text-[10px] text-rose-400 uppercase tracking-wider block">Brake Glow & Deceleration Thermal Output</span>
                    <p className="text-[9px] text-slate-400 mt-0.5 leading-relaxed">
                      Rear regen braking will take some stress off mechanical calipers. Hard carbon-metallic brake discs operating temperature window is 200°C - 550°C.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* TUNING TAB CONTENT: POWERTRAIN */}
            {activeTab === "Powertrain" && (
              <div className="space-y-4 text-xs">
                <div className="space-y-4">
                  {[
                    { label: "Motor Power Limit Output Cap", key: "motorPowerLimit", min: 40, max: 80, step: 2, unit: "kW" },
                    { label: "Torque Mapping Map Sensitivity", key: "torqueMap", min: 50, max: 100, step: 5, unit: "%" },
                    { label: "Rear Regen Braking Retardation Force", key: "regenBraking", min: 0, max: 60, step: 5, unit: "%" },
                    { label: "Launch & Traction Control Level", key: "tractionControl", min: 0, max: 8, step: 1, unit: "lvl" },
                  ].map((slider) => (
                    <div key={slider.key} className="space-y-1">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="font-extrabold text-slate-300">{slider.label}</span>
                        <span className="font-mono text-purple-400 font-bold">{setup[slider.key as keyof SetupConfig] as number} {slider.unit}</span>
                      </div>
                      <input
                        type="range"
                        min={slider.min}
                        max={slider.max}
                        step={slider.step}
                        value={setup[slider.key as keyof SetupConfig] as number}
                        onChange={(e) => setSetup({ ...setup, [slider.key]: parseFloat(e.target.value) })}
                        className="w-full accent-purple-400 cursor-pointer h-1 bg-slate-950 rounded-lg appearance-none"
                      />
                    </div>
                  ))}
                </div>

                <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 flex justify-between text-[10px]">
                  <div>Tractive system: <span className="text-cyan-400 font-mono font-bold">580V Max DC</span></div>
                  <div>Efficiency Map: <span className="text-emerald-400 font-mono font-bold">96.8% Optimized</span></div>
                </div>
              </div>
            )}

            {/* TUNING TAB CONTENT: TIRES */}
            {activeTab === "Tires" && (
              <div className="space-y-4 text-xs">
                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <span className="font-extrabold text-slate-300 text-[11px] block">Racing Compound Selection</span>
                    <div className="grid grid-cols-5 gap-1">
                      {(["Soft", "Medium", "Hard", "Wet", "Intermediate"] as const).map((cmp) => (
                        <button
                          key={cmp}
                          onClick={() => setSetup({ ...setup, compound: cmp })}
                          className={`py-1.5 rounded text-[9px] font-black uppercase border cursor-pointer transition-all ${
                            setup.compound === cmp
                              ? "bg-cyan-500 border-cyan-500 text-slate-950 shadow-md"
                              : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                          }`}
                        >
                          {cmp}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="font-extrabold text-slate-300">Cold Inflation Pressure</span>
                      <span className="font-mono text-cyan-400 font-bold">{setup.coldPressure} psi</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="22"
                      step="0.5"
                      value={setup.coldPressure}
                      onChange={(e) => setSetup({ ...setup, coldPressure: parseFloat(e.target.value) })}
                      className="w-full accent-cyan-400 cursor-pointer h-1 bg-slate-950 rounded-lg appearance-none"
                    />
                  </div>
                </div>

                <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 space-y-1 text-[10px] text-slate-400">
                  <p className="font-extrabold text-white uppercase text-[9px]">Tyre Prediction Analytics:</p>
                  <div>Optimal Heat-up Speed: <span className="text-cyan-400 font-bold">{setup.compound === "Soft" ? "Rapid (1 lap)" : "Steady (2.5 laps)"}</span></div>
                  <div>Predictive Lifespan: <span className="text-emerald-400 font-bold font-mono">{setup.compound === "Hard" ? "55 Laps" : setup.compound === "Soft" ? "18 Laps" : "32 Laps"}</span></div>
                  <div>Hot Stabilization Target: <span className="text-amber-400 font-mono">{(setup.coldPressure + 2.4).toFixed(1)} psi @ 85°C</span></div>
                </div>
              </div>
            )}

            {/* TUNING TAB CONTENT: MASS */}
            {activeTab === "Mass" && (
              <div className="space-y-4 text-xs">
                <div className="space-y-4">
                  {[
                    { label: "HV Accumulator Battery Location", key: "batteryPos", min: 35, max: 55, step: 1, unit: "% from Front" },
                    { label: "Added Physical Ballast / Driver Weight Equivalent", key: "ballast", min: 0, max: 25, step: 1, unit: "kg" },
                  ].map((slider) => (
                    <div key={slider.key} className="space-y-1">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="font-extrabold text-slate-300">{slider.label}</span>
                        <span className="font-mono text-cyan-400 font-bold">{setup[slider.key as keyof SetupConfig] as number} {slider.unit}</span>
                      </div>
                      <input
                        type="range"
                        min={slider.min}
                        max={slider.max}
                        step={slider.step}
                        value={setup[slider.key as keyof SetupConfig] as number}
                        onChange={(e) => setSetup({ ...setup, [slider.key]: parseFloat(e.target.value) })}
                        className="w-full accent-cyan-400 cursor-pointer h-1 bg-slate-950 rounded-lg appearance-none"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <div>Front Weight: <span className="text-cyan-400 font-mono font-bold">{metrics.frontWeightDistribution}%</span></div>
                  <div>Rear Weight: <span className="text-cyan-400 font-mono font-bold">{metrics.rearWeightDistribution}%</span></div>
                  <div>CoG Height: <span className="text-indigo-400 font-mono font-bold">{metrics.centerOfGravityHeight} mm</span></div>
                  <div>Polar Moment: <span className="text-purple-400 font-mono font-bold">115 kg·m²</span></div>
                </div>
              </div>
            )}

            {/* TUNING TAB CONTENT: TRACK */}
            {activeTab === "Track" && (
              <div className="space-y-4 text-xs">
                <div className="space-y-3">
                  <div className="space-y-1">
                    <span className="font-extrabold text-slate-300 text-[11px] block">Track Friction Profile State</span>
                    <div className="grid grid-cols-3 gap-1">
                      {(["Dry", "Wet", "Damp", "Dusty", "Cold", "Hot"] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() => {
                            let itemTemp = 38;
                            let amb = 28;
                            if (st === "Wet" || st === "Cold") {
                              itemTemp = 20; amb = 16;
                            } else if (st === "Hot") {
                              itemTemp = 52; amb = 36;
                            }
                            setSetup({ ...setup, trackState: st, trackTemp: itemTemp, ambientTemp: amb });
                          }}
                          className={`py-1 rounded text-[10px] font-extrabold border cursor-pointer transition-all ${
                            setup.trackState === st
                              ? "bg-indigo-500 border-indigo-500 text-white font-extrabold"
                              : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="font-extrabold text-slate-300">Ambient Temperature</span>
                      <span className="font-mono text-indigo-400 font-bold">{setup.ambientTemp} °C</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="45"
                      value={setup.ambientTemp}
                      onChange={(e) => setSetup({ ...setup, ambientTemp: parseInt(e.target.value) })}
                      className="w-full accent-indigo-400 cursor-pointer h-1 bg-slate-950 rounded-lg appearance-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="font-extrabold text-slate-300">Track Surface Temperature</span>
                      <span className="font-mono text-rose-400 font-bold">{setup.trackTemp} °C</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="60"
                      value={setup.trackTemp}
                      onChange={(e) => setSetup({ ...setup, trackTemp: parseInt(e.target.value) })}
                      className="w-full accent-rose-400 cursor-pointer h-1 bg-slate-950 rounded-lg appearance-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TUNING TAB CONTENT: DRIVER */}
            {activeTab === "Driver" && (
              <div className="space-y-4 text-xs">
                <div className="space-y-3">
                  <div className="space-y-1">
                    <span className="font-extrabold text-slate-300 text-[11px] block">Primary Driving Profile Style</span>
                    <div className="grid grid-cols-2 gap-1">
                      {(["Aggressive", "Balanced", "Smooth", "Energy Saving"] as const).map((style) => (
                        <button
                          key={style}
                          onClick={() => {
                            let aggression = 70;
                            if (style === "Aggressive") aggression = 95;
                            else if (style === "Smooth") aggression = 55;
                            else if (style === "Energy Saving") aggression = 40;
                            setSetup({ ...setup, drivingStyle: style, brakeAggression: aggression });
                          }}
                          className={`py-1 px-1.5 rounded text-[10px] font-extrabold border cursor-pointer transition-all ${
                            setup.drivingStyle === style
                              ? "bg-purple-600 border-purple-600 text-white font-extrabold"
                              : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                          }`}
                        >
                          {style}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="font-extrabold text-slate-300">Driver Brake Aggression Profile</span>
                      <span className="font-mono text-purple-400 font-bold">{setup.brakeAggression}%</span>
                    </div>
                    <input
                      type="range"
                      min="30"
                      max="100"
                      value={setup.brakeAggression}
                      onChange={(e) => setSetup({ ...setup, brakeAggression: parseInt(e.target.value) })}
                      className="w-full accent-purple-400 cursor-pointer h-1 bg-slate-950 rounded-lg appearance-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* SETUP LIBRARY STORAGE & EXPORTS */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-black uppercase text-white tracking-wider">Garage Setup Library</h3>
              </div>
              <button 
                onClick={handleSaveSetup}
                className="px-2 py-0.5 rounded bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 font-black text-[9px] uppercase cursor-pointer"
              >
                Save New Profile
              </button>
            </div>

            <div className="space-y-1.5 max-h-[140px] overflow-y-auto scrollbar-thin">
              {setupLibrary.map((item) => (
                <div 
                  key={item.id} 
                  className={`flex items-center justify-between p-2 rounded-lg border text-xs transition-all ${
                    setup.id === item.id 
                      ? "bg-slate-950 border-cyan-500/50" 
                      : "bg-slate-950/40 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div 
                    onClick={() => handleLoadSetup(item.id)}
                    className="flex-1 cursor-pointer font-bold text-slate-300 hover:text-white"
                  >
                    <div className="flex items-center gap-1.5">
                      <span>{item.name}</span>
                      <span className="text-[9px] font-mono text-slate-500 font-medium">v{item.version}</span>
                    </div>
                    <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                      {item.compound} compound · {item.motorPowerLimit}kW output cap
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    <button 
                      onClick={() => toggleFavorite(item.id)}
                      className="p-1 text-slate-500 hover:text-amber-400 cursor-pointer"
                    >
                      <Star className={`w-3.5 h-3.5 ${item.isFavorite ? "fill-amber-400 text-amber-400" : ""}`} />
                    </button>
                    <button 
                      onClick={() => {
                        const renamed = prompt("Enter new setup profile name:", item.name);
                        if (renamed) {
                          setSetupLibrary(prev => prev.map(s => s.id === item.id ? { ...s, name: renamed } : s));
                          if (setup.id === item.id) setSetup(prev => ({ ...prev, name: renamed }));
                        }
                      }}
                      className="p-1 text-slate-500 hover:text-cyan-400 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => handleDeleteSetup(item.id)}
                      className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2 text-[10px]">
              <input 
                type="text" 
                value={setup.name}
                onChange={(e) => setSetup({ ...setup, name: e.target.value })}
                className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-slate-200 font-bold flex-1"
                placeholder="Active Setup Name"
              />
              <button 
                onClick={handleDuplicateSetup}
                className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold px-3 py-1 rounded cursor-pointer"
              >
                Clone
              </button>
            </div>
          </div>
        </div>

        {/* COLUMN 2: THE INTERACTIVE FORMULA BHARAT VECTOR CHASSIS (4/12 width) */}
        <div className="xl:col-span-4 space-y-4">
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col justify-between min-h-[500px]">
            <div>
              {/* Header with Sub-System View overlays */}
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-xs font-black uppercase text-white tracking-wider">Physics & Vector Twin Model</h3>
                </div>
                <div className="flex gap-1">
                  {(["AERO", "SUSPENSION", "POWERTRAIN", "THERMAL"] as const).map((view) => (
                    <button
                      key={view}
                      onClick={() => setCarSystemView(view)}
                      className={`px-1.5 py-0.5 rounded text-[8px] font-black cursor-pointer transition-all ${
                        carSystemView === view 
                          ? "bg-cyan-500 text-slate-950" 
                          : "bg-slate-950 border border-slate-800 text-slate-400"
                      }`}
                    >
                      {view}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3D Projection Camera switcher bar */}
              <div className="flex gap-1 border-b border-slate-800/60 pb-2 mt-2 overflow-x-auto no-scrollbar">
                {(["ISO 3D WIREFRAME", "SIDE CHASSIS", "TOP DOWN AERO", "FRONT SUSPENSION"] as const).map((proj) => (
                  <button
                    key={proj}
                    onClick={() => setProjectionView(proj)}
                    className={`px-2 py-1 rounded text-[9px] font-black tracking-tight whitespace-nowrap cursor-pointer transition-all ${
                      projectionView === proj
                        ? "bg-cyan-500/10 border border-cyan-500/30 text-cyan-400"
                        : "bg-slate-950/40 border border-slate-900/60 text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {proj}
                  </button>
                ))}
              </div>

              {/* Interactive Vector Chassis Schematic representing Formula Bharat EV E07 */}
              <div className="h-[290px] w-full relative flex items-center justify-center bg-slate-950/40 rounded-xl border border-slate-900 mt-4 p-2 overflow-hidden">
                <svg viewBox="0 0 400 240" className="w-full h-full text-slate-600">
                  {/* Glowing definitions */}
                  <defs>
                    <linearGradient id="cyan-glow" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.2" />
                    </linearGradient>
                    <linearGradient id="purple-glow" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#a855f7" stopOpacity="0.8" />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity="0.2" />
                    </linearGradient>
                    <linearGradient id="red-hot" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ef4444" stopOpacity="0.9" />
                      <stop offset="100%" stopColor="#f97316" stopOpacity="0.3" />
                    </linearGradient>
                    <linearGradient id="pressure-high" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ef4444" stopOpacity="0.75" />
                      <stop offset="100%" stopColor="#ef4444" stopOpacity="0.1" />
                    </linearGradient>
                    <linearGradient id="pressure-low" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.6" />
                      <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.05" />
                    </linearGradient>
                  </defs>

                  {/* ========================================================
                      VIEW 1: ISO 3D WIREFRAME SYSTEM (PROJECTION MATHEMATICS)
                      ======================================================== */}
                  {projectionView === "ISO 3D WIREFRAME" && (
                    <g>
                      {/* Grid Floor */}
                      <g opacity="0.15" stroke="#38bdf8" strokeWidth="1">
                        {[-120, -80, -40, 0, 40, 80, 120].map((gridX, idx) => {
                          const p1 = getIsoProjected(gridX, -60, -15);
                          const p2 = getIsoProjected(gridX, 60, -15);
                          return <line key={`gx-${idx}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} />;
                        })}
                        {[-60, -30, 0, 30, 60].map((gridY, idx) => {
                          const p1 = getIsoProjected(-120, gridY, -15);
                          const p2 = getIsoProjected(120, gridY, -15);
                          return <line key={`gy-${idx}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} />;
                        })}
                      </g>

                      {/* Carbon Monocoque Wireframe Polygons */}
                      {(() => {
                        const pt_nose1 = getIsoProjected(80, -10, -13);
                        const pt_nose2 = getIsoProjected(80, 10, -13);
                        const pt_nose3 = getIsoProjected(75, 10, 8);
                        const pt_nose4 = getIsoProjected(75, -10, 8);

                        const pt_bulk1 = getIsoProjected(35, -15, -15);
                        const pt_bulk2 = getIsoProjected(35, 15, -15);
                        const pt_bulk3 = getIsoProjected(30, 15, 20);
                        const pt_bulk4 = getIsoProjected(30, -15, 20);

                        const pt_hoop1 = getIsoProjected(-35, -18, -15);
                        const pt_hoop2 = getIsoProjected(-35, 18, -15);
                        const pt_hoop3 = getIsoProjected(-40, 18, 48);
                        const pt_hoop4 = getIsoProjected(-40, -18, 48);

                        const pt_rear1 = getIsoProjected(-80, -14, -15);
                        const pt_rear2 = getIsoProjected(-80, 14, -15);
                        const pt_rear3 = getIsoProjected(-80, 12, 12);
                        const pt_rear4 = getIsoProjected(-80, -12, 12);

                        const fl_pts = get3DWheelPoints(55, -42, -10, true, true);
                        const fr_pts = get3DWheelPoints(55, 42, -10, true, false);
                        const rl_pts = get3DWheelPoints(-65, -44, -10, false, true);
                        const rr_pts = get3DWheelPoints(-65, 44, -10, false, false);

                        return (
                          <g>
                            {/* Monocoque Structure panels */}
                            <g stroke="#475569" strokeWidth="1" opacity="0.7" fill="none">
                              {/* Nose Box front face */}
                              <polygon points={`${pt_nose1.x},${pt_nose1.y} ${pt_nose2.x},${pt_nose2.y} ${pt_nose3.x},${pt_nose3.y} ${pt_nose4.x},${pt_nose4.y}`} fill="#0f172a" fillOpacity="0.4" stroke="#06b6d4" strokeWidth="1.5" />
                              {/* Cockpit Front panel */}
                              <polygon points={`${pt_bulk1.x},${pt_bulk1.y} ${pt_bulk2.x},${pt_bulk2.y} ${pt_bulk3.x},${pt_bulk3.y} ${pt_bulk4.x},${pt_bulk4.y}`} fill="#0f172a" fillOpacity="0.25" />
                              {/* Main Roll hoop panel */}
                              <polygon points={`${pt_hoop1.x},${pt_hoop1.y} ${pt_hoop2.x},${pt_hoop2.y} ${pt_hoop3.x},${pt_hoop3.y} ${pt_hoop4.x},${pt_hoop4.y}`} fill="#1e293b" fillOpacity="0.3" stroke="#475569" strokeWidth="2" />
                              {/* Rear engine bay Bulkhead */}
                              <polygon points={`${pt_rear1.x},${pt_rear1.y} ${pt_rear2.x},${pt_rear2.y} ${pt_rear3.x},${pt_rear3.y} ${pt_rear4.x},${pt_rear4.y}`} fill="#0f172a" fillOpacity="0.4" />

                              {/* Core longitudinal chassis rails and frame wires */}
                              <line x1={pt_nose1.x} y1={pt_nose1.y} x2={pt_bulk1.x} y2={pt_bulk1.y} />
                              <line x1={pt_nose2.x} y1={pt_nose2.y} x2={pt_bulk2.x} y2={pt_bulk2.y} stroke="#06b6d4" />
                              <line x1={pt_nose3.x} y1={pt_nose3.y} x2={pt_bulk3.x} y2={pt_bulk3.y} stroke="#06b6d4" />
                              <line x1={pt_nose4.x} y1={pt_nose4.y} x2={pt_bulk4.x} y2={pt_bulk4.y} />

                              <line x1={pt_bulk1.x} y1={pt_bulk1.y} x2={pt_hoop1.x} y2={pt_hoop1.y} />
                              <line x1={pt_bulk2.x} y1={pt_bulk2.y} x2={pt_hoop2.x} y2={pt_hoop2.y} />
                              <line x1={pt_bulk3.x} y1={pt_bulk3.y} x2={pt_hoop3.x} y2={pt_hoop3.y} stroke="#38bdf8" />
                              <line x1={pt_bulk4.x} y1={pt_bulk4.y} x2={pt_hoop4.x} y2={pt_hoop4.y} stroke="#38bdf8" />

                              <line x1={pt_hoop1.x} y1={pt_hoop1.y} x2={pt_rear1.x} y2={pt_rear1.y} />
                              <line x1={pt_hoop2.x} y1={pt_hoop2.y} x2={pt_rear2.x} y2={pt_rear2.y} />
                              <line x1={pt_hoop3.x} y1={pt_hoop3.y} x2={pt_rear3.x} y2={pt_rear3.y} />
                              <line x1={pt_hoop4.x} y1={pt_hoop4.y} x2={pt_rear4.x} y2={pt_rear4.y} />
                            </g>

                            {/* Front Aero Wing Plane */}
                            {(() => {
                              const r = setup.frontWingAngle;
                              const wL = rotate3D(85, -45, -12, r, "Y", 85, 0, -12);
                              const wR = rotate3D(85, 45, -12, r, "Y", 85, 0, -12);
                              const wLt = rotate3D(100, -45, -12, r, "Y", 85, 0, -12);
                              const wRt = rotate3D(100, 45, -12, r, "Y", 85, 0, -12);
                              
                              const pwL = getIsoProjected(wL.x, wL.y, wL.z);
                              const pwR = getIsoProjected(wR.x, wR.y, wR.z);
                              const pwLt = getIsoProjected(wLt.x, wLt.y, wLt.z);
                              const pwRt = getIsoProjected(wRt.x, wRt.y, wRt.z);

                              return (
                                <g stroke="#06b6d4" strokeWidth="1.5" fill="#0e1e2d" fillOpacity="0.4">
                                  <polygon points={`${pwL.x},${pwL.y} ${pwR.x},${pwR.y} ${pwRt.x},${pwRt.y} ${pwLt.x},${pwLt.y}`} />
                                  <line x1={pwL.x} y1={pwL.y} x2={pwR.x} y2={pwR.y} stroke="#22d3ee" strokeWidth="2.5" />
                                </g>
                              );
                            })()}

                            {/* Rear Dual-Element Wing Plane */}
                            {(() => {
                              const r = setup.rearWingAngle * (setup.dragReduction ? 0.15 : 1.0);
                              const wL = rotate3D(-90, -40, 45, r, "Y", -90, 0, 45);
                              const wR = rotate3D(-90, 40, 45, r, "Y", -90, 0, 45);
                              const wLt = rotate3D(-105, -40, 45, r, "Y", -90, 0, 45);
                              const wRt = rotate3D(-105, 40, 45, r, "Y", -90, 0, 45);

                              const pwL = getIsoProjected(wL.x, wL.y, wL.z);
                              const pwR = getIsoProjected(wR.x, wR.y, wR.z);
                              const pwLt = getIsoProjected(wLt.x, wLt.y, wLt.z);
                              const pwRt = getIsoProjected(wRt.x, wRt.y, wRt.z);

                              return (
                                <g stroke="#a855f7" strokeWidth="1.5" fill="#1b122c" fillOpacity="0.4">
                                  <polygon points={`${pwL.x},${pwL.y} ${pwR.x},${pwR.y} ${pwRt.x},${pwRt.y} ${pwLt.x},${pwLt.y}`} />
                                  <line x1={pwL.x} y1={pwL.y} x2={pwR.x} y2={pwR.y} stroke="#c084fc" strokeWidth="3" />
                                </g>
                              );
                            })()}

                            {/* Rendering 3D Cylindrical Tires */}
                            {(() => {
                              const renderTire3D = (points: { outerFace: { x: number; y: number }[]; innerFace: { x: number; y: number }[] }, isLeft: boolean) => {
                                const outerStr = points.outerFace.map(p => `${p.x},${p.y}`).join(" ");
                                const innerStr = points.innerFace.map(p => `${p.x},${p.y}`).join(" ");
                                const treadLines: React.ReactNode[] = [];
                                for (let i = 0; i < 8; i += 2) {
                                  treadLines.push(
                                    <line key={i} x1={points.outerFace[i].x} y1={points.outerFace[i].y} x2={points.innerFace[i].x} y2={points.innerFace[i].y} stroke="#475569" strokeWidth="1" />
                                  );
                                }
                                return (
                                  <g key={isLeft ? "left-tire" : "right-tire"}>
                                    <polygon points={innerStr} fill="#020617" stroke="#1e293b" strokeWidth="1" />
                                    {treadLines}
                                    <polygon points={outerStr} fill="#0f172a" stroke={setup.compound === "Wet" ? "#a855f7" : "#0284c7"} strokeWidth="1.5" />
                                    {/* Spin rim hub */}
                                    <circle cx={(points.outerFace[0].x + points.outerFace[4].x)/2} cy={(points.outerFace[0].y + points.outerFace[4].y)/2} r="5" fill="#1e293b" stroke="#475569" strokeWidth="1.5" />
                                    {/* Simulated heat brake glow under simulation */}
                                    {isSimulating && (
                                      <circle cx={(points.outerFace[0].x + points.outerFace[4].x)/2} cy={(points.outerFace[0].y + points.outerFace[4].y)/2} r="4.2" fill="none" stroke="url(#red-hot)" strokeWidth="2.5" opacity="0.8" />
                                    )}
                                  </g>
                                );
                              };
                              return (
                                <g>
                                  {renderTire3D(fl_pts, true)}
                                  {renderTire3D(fr_pts, false)}
                                  {renderTire3D(rl_pts, true)}
                                  {renderTire3D(rr_pts, false)}
                                </g>
                              );
                            })()}

                            {/* Active sub-system wireframes for ISO 3D WIREFRAME */}
                            {carSystemView === "POWERTRAIN" && (
                              <g>
                                {/* Glowing HV Accumulator battery box */}
                                {(() => {
                                  const bx = -15 + (setup.batteryPos - 45) * 1.0;
                                  const b1 = getIsoProjected(bx - 18, -11, -12);
                                  const b2 = getIsoProjected(bx + 18, -11, -12);
                                  const b3 = getIsoProjected(bx + 18, 11, -12);
                                  const b4 = getIsoProjected(bx - 18, 11, -12);
                                  const b5 = getIsoProjected(bx - 18, -11, 2);
                                  const b6 = getIsoProjected(bx + 18, -11, 2);
                                  const b7 = getIsoProjected(bx + 18, 11, 2);
                                  const b8 = getIsoProjected(bx - 18, 11, 2);
                                  return (
                                    <g stroke="#a855f7" strokeWidth="1.5" fill="#c084fc" fillOpacity="0.1" className="animate-pulse">
                                      <polygon points={`${b1.x},${b1.y} ${b2.x},${b2.y} ${b3.x},${b3.y} ${b4.x},${b4.y}`} />
                                      <polygon points={`${b5.x},${b5.y} ${b6.x},${b6.y} ${b7.x},${b7.y} ${b8.x},${b8.y}`} />
                                      <line x1={b1.x} y1={b1.y} x2={b5.x} y2={b5.y} />
                                      <line x1={b2.x} y1={b2.y} x2={b6.x} y2={b6.y} />
                                      <line x1={b3.x} y1={b3.y} x2={b7.x} y2={b7.y} />
                                      <line x1={b4.x} y1={b4.y} x2={b8.x} y2={b8.y} />
                                    </g>
                                  );
                                })()}
                                {/* Motor Cylinder Unit */}
                                {(() => {
                                  const m1 = getIsoProjected(-72, -9, -10);
                                  const m2 = getIsoProjected(-52, -9, -10);
                                  const m3 = getIsoProjected(-52, 9, -10);
                                  const m4 = getIsoProjected(-72, 9, -10);
                                  const m5 = getIsoProjected(-72, -9, 8);
                                  const m6 = getIsoProjected(-52, -9, 8);
                                  const m7 = getIsoProjected(-52, 9, 8);
                                  const m8 = getIsoProjected(-72, 9, 8);
                                  return (
                                    <g stroke="#22d3ee" strokeWidth="1.2" fill="#22d3ee" fillOpacity="0.15">
                                      <polygon points={`${m1.x},${m1.y} ${m2.x},${m2.y} ${m3.x},${m3.y} ${m4.x},${m4.y}`} />
                                      <polygon points={`${m5.x},${m5.y} ${m6.x},${m6.y} ${m7.x},${m7.y} ${m8.x},${m8.y}`} />
                                      <line x1={m1.x} y1={m1.y} x2={m5.x} y2={m5.y} />
                                      <line x1={m2.x} y1={m2.y} x2={m6.x} y2={m6.y} />
                                      <line x1={m3.x} y1={m3.y} x2={m7.x} y2={m7.y} />
                                      <line x1={m4.x} y1={m4.y} x2={m8.x} y2={m8.y} />
                                    </g>
                                  );
                                })()}
                              </g>
                            )}

                            {carSystemView === "SUSPENSION" && (
                              <g stroke="#22d3ee" strokeWidth="1.5" fill="none">
                                {/* FL Susp wishbones */}
                                <line x1={fl_pts.innerFace[0].x} y1={fl_pts.innerFace[0].y} x2={pt_bulk1.x} y2={pt_bulk1.y} />
                                <line x1={fl_pts.innerFace[4].x} y1={fl_pts.innerFace[4].y} x2={pt_bulk4.x} y2={pt_bulk4.y} />
                                {/* FR Susp wishbones */}
                                <line x1={fr_pts.innerFace[0].x} y1={fr_pts.innerFace[0].y} x2={pt_bulk2.x} y2={pt_bulk2.y} />
                                <line x1={fr_pts.innerFace[4].x} y1={fr_pts.innerFace[4].y} x2={pt_bulk3.x} y2={pt_bulk3.y} />
                                {/* Pushrods to damper in chassis */}
                                <line x1={(fl_pts.innerFace[0].x+fl_pts.innerFace[4].x)/2} y1={(fl_pts.innerFace[0].y+fl_pts.innerFace[4].y)/2} x2={pt_bulk3.x} y2={pt_bulk3.y} stroke="#a855f7" strokeWidth="2.2" />
                                <line x1={(fr_pts.innerFace[0].x+fr_pts.innerFace[4].x)/2} y1={(fr_pts.innerFace[0].y+fr_pts.innerFace[4].y)/2} x2={pt_bulk4.x} y2={pt_bulk4.y} stroke="#a855f7" strokeWidth="2.2" />
                              </g>
                            )}

                            {carSystemView === "THERMAL" && (
                              <g stroke="#3b82f6" strokeWidth="1.5" fill="none">
                                {/* Side radiator meshes */}
                                {(() => {
                                  const radL1 = getIsoProjected(15, -24, -10);
                                  const radL2 = getIsoProjected(30, -24, 10);
                                  const radR1 = getIsoProjected(15, 24, -10);
                                  const radR2 = getIsoProjected(30, 24, 10);
                                  return (
                                    <g strokeWidth="2">
                                      <line x1={radL1.x} y1={radL1.y} x2={radL2.x} y2={radL2.y} stroke="#3b82f6" />
                                      <line x1={radR1.x} y1={radR1.y} x2={radR2.x} y2={radR2.y} stroke="#3b82f6" />
                                      {/* Radiator flow pipelines */}
                                      <path d={`M ${radL1.x},${radL1.y} Q 200,160 ${pt_rear1.x},${pt_rear1.y}`} stroke="#06b6d4" strokeWidth="1" strokeDasharray="4 2" />
                                      <path d={`M ${radR1.x},${radR1.y} Q 200,140 ${pt_rear2.x},${pt_rear2.y}`} stroke="#f43f5e" strokeWidth="1" strokeDasharray="4 2" />
                                    </g>
                                  );
                                })()}
                              </g>
                            )}

                            {carSystemView === "AERO" && (
                              <g stroke="#22d3ee" strokeWidth="1.2" opacity="0.5" strokeDasharray="8 6" fill="none">
                                {/* 3D airflow stream curves flowing around the isometric monocoque */}
                                <path d={`M 50,110 Q 150,85 ${pt_nose3.x},${pt_nose3.y} T 350,110`} className="animate-[dash_3s_linear_infinite]" />
                                <path d={`M 40,140 Q 130,120 ${pt_bulk4.x},${pt_bulk4.y} T 330,170`} className="animate-[dash_4s_linear_infinite]" />
                              </g>
                            )}

                            {/* Center of Gravity (CoG) Projection Target */}
                            {(() => {
                              const batX = -15 + (setup.batteryPos - 45) * 1.0;
                              const cog_pt = getIsoProjected(batX, 0, -4 + (setup.frontRideHeight + setup.rearRideHeight - 100) * 0.1);
                              return (
                                <g transform={`translate(${cog_pt.x}, ${cog_pt.y})`}>
                                  <circle r="7" fill="none" stroke="#f97316" strokeWidth="1.5" className="animate-ping" style={{ animationDuration: "3.5s" }} />
                                  <circle r="4" fill="#f97316" />
                                  <line x1="-9" y1="0" x2="9" y2="0" stroke="#f97316" strokeWidth="1" />
                                  <line x1="0" y1="-9" x2="0" y2="9" stroke="#f97316" strokeWidth="1" />
                                  <text x="7" y="-7" fill="#f97316" fontSize="6.5" fontWeight="black" className="font-mono">CoG</text>
                                </g>
                              );
                            })()}

                            {/* Center of Pressure (CoP) Indicator */}
                            {(() => {
                              const copX = -10 + setup.rearWingAngle * 0.8 - setup.frontWingAngle * 0.6;
                              const cop_pt = getIsoProjected(copX, 0, 16);
                              return (
                                <g transform={`translate(${cop_pt.x}, ${cop_pt.y})`}>
                                  <circle r="6" fill="none" stroke="#06b6d4" strokeWidth="1.5" />
                                  <circle r="2" fill="#06b6d4" />
                                  <path d="M 0,0 L 0,12" stroke="#06b6d4" strokeWidth="1.2" strokeDasharray="3 1" />
                                  <path d="M -3,9 L 0,12 L 3,9" stroke="#06b6d4" strokeWidth="1.2" fill="none" />
                                  <text x="8" y="-4" fill="#06b6d4" fontSize="6.5" fontWeight="black" className="font-mono">CoP</text>
                                </g>
                              );
                            })()}
                          </g>
                        );
                      })()}
                    </g>
                  )}

                  {/* ========================================================
                      VIEW 2: SIDE CHASSIS PROJECTION SYSTEM (DETAILED PROFILE)
                      ======================================================== */}
                  {projectionView === "SIDE CHASSIS" && (
                    <g transform={`translate(0, ${(setup.frontRideHeight + setup.rearRideHeight - 100) * 0.12})`}>
                      {/* Wind tunnel stream lines */}
                      {carSystemView === "AERO" && (
                        <g stroke="#22d3ee" strokeWidth="1.5" opacity="0.6" strokeDasharray="10 6" fill="none">
                          <path d="M 10,135 Q 80,125 140,142" className="animate-[dash_4s_linear_infinite]" />
                          <path d="M 10,105 Q 150,75 300,92" className="animate-[dash_6s_linear_infinite]" />
                          <path d="M 140,142 Q 240,152 380,192" className="animate-[dash_5s_linear_infinite]" />
                          <path d="M 280,78 Q 330,52 380,102" className="animate-[dash_3s_linear_infinite]" />
                        </g>
                      )}

                      {/* Main Carbon Monocoque Base Side Profile */}
                      <path d="M 105,115 L 225,108 L 315,114 L 315,168 L 105,168 Z" fill="#0b0f19" stroke="#475569" strokeWidth="2.2" />
                      <path d="M 165,118 L 205,118 L 215,158 L 155,163 Z" fill="#1e293b" stroke="#334155" strokeWidth="1.5" />
                      <circle cx="180" cy="130" r="8" fill="#a855f7" opacity="0.8" /> {/* helmet */}

                      {/* Nose Cone */}
                      <path d="M 105,115 L 45,158 L 45,168 L 105,168 Z" fill="#0f172a" stroke="#475569" strokeWidth="2" />

                      {/* Front Wing with tilting angle */}
                      <g transform={`translate(40, 162) rotate(${setup.frontWingAngle * 0.95}, 5, 5)`}>
                        <rect x="-10" y="-3" width="26" height="10" rx="2" fill="#111827" stroke="#06b6d4" strokeWidth="1.5" />
                        <line x1="-12" y1="2" x2="20" y2="2" stroke="#22d3ee" strokeWidth="2.2" />
                      </g>

                      {/* Rear Wing Double Flap with tilting and DRS activation */}
                      <g transform={`translate(325, 92) rotate(${setup.rearWingAngle * (setup.dragReduction ? 0.12 : 0.85)}, 5, 5)`}>
                        <rect x="-12" y="-18" width="32" height="26" rx="3" fill="#111827" stroke="#a855f7" strokeWidth="1.5" />
                        <line x1="-15" y1="-12" x2="25" y2="-12" stroke="#d8b4fe" strokeWidth="2.5" />
                        <line x1="-15" y1="-2" x2="25" y2="-2" stroke="#22d3ee" strokeWidth="1.5" />
                      </g>

                      {/* Diffuser Exit */}
                      <path d="M 280,168 L 325,148 L 325,168 Z" fill="#1e293b" stroke="#22d3ee" strokeWidth="1.5" />

                      {/* Sub-system Side Overlays */}
                      {carSystemView === "POWERTRAIN" && (
                        <g>
                          <rect x="200" y="128" width="75" height="34" rx="4" fill="#a855f7" fillOpacity="0.1" stroke="#a855f7" strokeWidth="2" className="animate-pulse" />
                          <text x="237" y="148" fill="#d8b4fe" fontSize="7" fontWeight="black" textAnchor="middle">HV ACCUMULATOR</text>
                          <rect x="285" y="130" width="28" height="28" rx="3" fill="#06b6d4" fillOpacity="0.1" stroke="#06b6d4" strokeWidth="2" />
                          <text x="299" y="146" fill="#22d3ee" fontSize="7" fontWeight="black" textAnchor="middle">MOTOR</text>
                        </g>
                      )}

                      {carSystemView === "THERMAL" && (
                        <g>
                          <rect x="145" y="128" width="22" height="30" fill="none" stroke="#2563eb" strokeWidth="2.2" />
                          <path d="M 167,138 Q 185,133 200,138 L 200,152 Q 185,157 167,152" fill="none" stroke="#06b6d4" strokeWidth="1.5" />
                          <circle cx="295" cy="144" r="9" fill="url(#red-hot)" opacity="0.75" />
                        </g>
                      )}

                      {carSystemView === "SUSPENSION" && (
                        <g stroke="#22d3ee" strokeWidth="1.8" fill="none">
                          <path d="M 105,148 L 75,158 M 105,162 L 75,167" />
                          <path d="M 315,148 L 345,155 M 315,162 L 345,166" />
                        </g>
                      )}

                      {/* Static Side Wheels (positioned at contact depth) */}
                      {/* Wheel FL */}
                      <g transform="translate(75, 162)">
                        <rect x="-16" y="-32" width="32" height="58" rx="4" fill="#020617" stroke={setup.compound === "Wet" ? "#a855f7" : "#0284c7"} strokeWidth="1.5" />
                        <circle cx="0" cy="-3" r="12" fill="#1e293b" stroke="#475569" strokeWidth="2" />
                        <circle cx="0" cy="-3" r="10" fill="none" stroke={isSimulating ? "url(#red-hot)" : "#334155"} strokeWidth="2.5" opacity={isSimulating ? "0.9" : "0.3"} />
                      </g>
                      {/* Wheel RL */}
                      <g transform="translate(345, 164)">
                        <rect x="-18" y="-34" width="36" height="62" rx="4" fill="#020617" stroke={setup.compound === "Wet" ? "#a855f7" : "#0284c7"} strokeWidth="1.5" />
                        <circle cx="0" cy="-2" r="13" fill="#1e293b" stroke="#475569" strokeWidth="2" />
                      </g>

                      {/* Ground line */}
                      <line x1="10" y1="190" x2="390" y2="190" stroke="#475569" strokeWidth="2" strokeDasharray="6 4" />

                      {/* CoG dot side profile */}
                      <circle cx={170 + (setup.batteryPos - 45) * 1.5} cy="145" r="4.5" fill="#f97316" />
                      <line x1={170 + (setup.batteryPos - 45) * 1.5 - 8} y1="145" x2={170 + (setup.batteryPos - 45) * 1.5 + 8} y2="145" stroke="#f97316" strokeWidth="1.2" />
                      <text x={170 + (setup.batteryPos - 45) * 1.5 + 7} y="141" fill="#f97316" fontSize="6.5" fontWeight="bold">CoG</text>
                    </g>
                  )}

                  {/* ========================================================
                      VIEW 3: TOP DOWN AERO SYSTEM (AERODYNAMIC VECTOR HEATMAP)
                      ======================================================== */}
                  {projectionView === "TOP DOWN AERO" && (
                    <g>
                      {/* Pressure Heatmap overlays on wings and undertrays */}
                      {carSystemView === "AERO" && (
                        <g>
                          {/* Front Wing Pressure zone (Blue is high downforce, Red is drag) */}
                          <rect x="55" y="30" width="22" height="180" rx="3" fill="url(#pressure-low)" opacity="0.65" />
                          {/* Side radiator intake pods */}
                          <rect x="140" y="42" width="55" height="34" rx="2" fill="url(#pressure-high)" opacity="0.4" />
                          <rect x="140" y="164" width="55" height="34" rx="2" fill="url(#pressure-high)" opacity="0.4" />
                          {/* Rear Wing Area */}
                          <rect x="305" y="45" width="25" height="150" rx="3" fill="url(#pressure-low)" opacity="0.75" />
                        </g>
                      )}

                      {/* Main Monocoque frame outline */}
                      <path d="M 75,90 L 140,80 L 250,75 L 310,95 L 310,145 L 250,165 L 140,160 L 75,150 Z" fill="#0f172a" stroke="#475569" strokeWidth="1.8" />
                      <rect x="135" y="100" width="45" height="40" rx="5" fill="#1e293b" stroke="#334155" /> {/* Cockpit seat */}

                      {/* Front and Rear Wings layout */}
                      <rect x="65" y="35" width="10" height="170" fill="#111827" stroke="#06b6d4" strokeWidth="1.5" />
                      <rect x="310" y="50" width="12" height="140" fill="#111827" stroke="#a855f7" strokeWidth="1.5" />

                      {/* Wheels with interactive Steering Angle and Toe Alignments */}
                      {/* Front Left Tire (steers with steeringAngle + frontToe) */}
                      <g transform={`translate(100, 50) rotate(${setup.steeringAngle + setup.frontToe * 5}, 0, 0)`}>
                        <rect x="-14" y="-28" width="28" height="56" rx="4" fill="#020617" stroke="#0284c7" strokeWidth="1.5" />
                        <line x1="0" y1="-28" x2="0" y2="28" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 2" />
                      </g>
                      {/* Front Right Tire */}
                      <g transform={`translate(100, 190) rotate(${setup.steeringAngle - setup.frontToe * 5}, 0, 0)`}>
                        <rect x="-14" y="-28" width="28" height="56" rx="4" fill="#020617" stroke="#0284c7" strokeWidth="1.5" />
                        <line x1="0" y1="-28" x2="0" y2="28" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="3 2" />
                      </g>
                      {/* Rear Left Tire */}
                      <g transform={`translate(285, 48) rotate(${setup.rearToe * 5}, 0, 0)`}>
                        <rect x="-16" y="-30" width="32" height="60" rx="4" fill="#020617" stroke="#475569" strokeWidth="1" />
                      </g>
                      {/* Rear Right Tire */}
                      <g transform={`translate(285, 192) rotate(${-setup.rearToe * 5}, 0, 0)`}>
                        <rect x="-16" y="-30" width="32" height="60" rx="4" fill="#020617" stroke="#475569" strokeWidth="1" />
                      </g>

                      {/* Dynamic Weight Transfer Visual indicators */}
                      {Math.abs(setup.steeringAngle) > 2 && (
                        <g stroke="#ffffff" strokeWidth="2.5" fill="none" opacity="0.8">
                          {/* Left weight shift arrow or Right based on steer */}
                          {setup.steeringAngle > 2 ? (
                            <path d="M 180,120 L 180,50 L 175,55 M 180,50 L 185,55" stroke="#f43f5e" />
                          ) : (
                            <path d="M 180,120 L 180,190 L 175,185 M 180,190 L 185,185" stroke="#f43f5e" />
                          )}
                          <text x="190" y="115" fill="#f43f5e" fontSize="7.5" fontWeight="black" className="font-mono">LATERAL LOAD SHIFT</text>
                        </g>
                      )}

                      {/* Center of Gravity (CoG) position indicator */}
                      <g transform={`translate(${110 + (setup.batteryPos - 35) * 4.2}, 120)`}>
                        <circle r="5" fill="#f97316" className="animate-pulse" />
                        <line x1="-10" y1="0" x2="10" y2="0" stroke="#f97316" strokeWidth="1.2" />
                        <text x="8" y="-4" fill="#f97316" fontSize="7" fontWeight="bold">CoG</text>
                      </g>
                    </g>
                  )}

                  {/* ========================================================
                      VIEW 4: FRONT SUSPENSION SYSTEM (DOUBLE WISHBONE GEOMETRY)
                      ======================================================== */}
                  {projectionView === "FRONT SUSPENSION" && (
                    <g>
                      {/* Grid background */}
                      <g opacity="0.1" stroke="#38bdf8" strokeWidth="1">
                        {[-60, -30, 0, 30, 60].map((step, idx) => (
                          <line key={idx} x1="20" y1={120 + step} x2="380" y2={120 + step} />
                        ))}
                      </g>

                      {/* Chassis Front Bulkhead Block (Ride Height shifts this up/down) */}
                      {(() => {
                        const bulkheadY = 132 - (setup.frontRideHeight - 50) * 1.5;
                        const wheelLY = 120;
                        const wheelRY = 120;

                        return (
                          <g>
                            {/* Main bulkhead core */}
                            <path d={`M 170,${bulkheadY} L 230,${bulkheadY} L 215,${bulkheadY + 52} L 185,${bulkheadY + 52} Z`} fill="#0f172a" stroke="#06b6d4" strokeWidth="2" />
                            <text x="200" y={bulkheadY + 30} fill="#64748b" fontSize="7" fontWeight="black" textAnchor="middle">E07 FR-BH</text>

                            {/* Front wing span */}
                            <rect x="40" y={bulkheadY + 44} width="320" height="8" rx="2" fill="#111827" stroke="#06b6d4" strokeWidth="1.2" />

                            {/* Suspension Double Wishbones connected to wheels */}
                            <g stroke="#38bdf8" strokeWidth="1.8" fill="none">
                              {/* Left Wishbone struts */}
                              <line x1="170" y1={bulkheadY + 10} x2="110" y2={wheelLY - 10} />
                              <line x1="170" y1={bulkheadY + 40} x2="110" y2={wheelLY + 20} />
                              {/* Left Pushrod and Spring damper coil representation */}
                              <line x1="185" y1={bulkheadY + 15} x2="110" y2={wheelLY + 18} stroke="#a855f7" strokeWidth="2.5" />
                              {/* Coil icon */}
                              <circle cx="147" cy={(bulkheadY + 15 + wheelLY + 18)/2} r="4.5" fill="#a855f7" stroke="#d8b4fe" strokeWidth="1" className="animate-pulse" />

                              {/* Right Wishbone struts */}
                              <line x1="230" y1={bulkheadY + 10} x2="290" y2={wheelRY - 10} />
                              <line x1="230" y1={bulkheadY + 40} x2="290" y2={wheelRY + 20} />
                              {/* Right Pushrod */}
                              <line x1="215" y1={bulkheadY + 15} x2="290" y2={wheelRY + 18} stroke="#a855f7" strokeWidth="2.5" />
                              <circle cx="253" cy={(bulkheadY + 15 + wheelRY + 18)/2} r="4.5" fill="#a855f7" stroke="#d8b4fe" strokeWidth="1" className="animate-pulse" />
                            </g>

                            {/* Front Left Tire (camber angle leans wheel top inward) */}
                            <g transform={`translate(100, ${wheelLY}) rotate(${setup.frontCamber * 3.5}, 0, 15)`}>
                              <rect x="-15" y="-35" width="30" height="70" rx="5" fill="#020617" stroke="#0284c7" strokeWidth="1.5" />
                              <rect x="-2" y="-12" width="4" height="24" fill="#334155" />
                              {/* Tire deformation contact patch bulge under low pressure */}
                              {setup.coldPressure < 13.5 && (
                                <ellipse cx="0" cy="35" rx="19" ry="5.5" fill="#020617" stroke="#38bdf8" strokeWidth="1" />
                              )}
                            </g>

                            {/* Front Right Tire (mirror camber rotate direction) */}
                            <g transform={`translate(300, ${wheelRY}) rotate(${-setup.frontCamber * 3.5}, 0, 15)`}>
                              <rect x="-15" y="-35" width="30" height="70" rx="5" fill="#020617" stroke="#0284c7" strokeWidth="1.5" />
                              <rect x="-2" y="-12" width="4" height="24" fill="#334155" />
                              {setup.coldPressure < 13.5 && (
                                <ellipse cx="0" cy="35" rx="19" ry="5.5" fill="#020617" stroke="#38bdf8" strokeWidth="1" />
                              )}
                            </g>

                            {/* Road surface ground line */}
                            <line x1="10" y1="156" x2="390" y2="156" stroke="#475569" strokeWidth="2" />
                          </g>
                        );
                      })()}
                    </g>
                  )}
                </svg>

                {/* Left/Right visual guides & metadata overlay */}
                <div className="absolute bottom-2 left-2 text-[8px] font-mono text-slate-500 bg-slate-900/90 px-2 py-0.5 rounded border border-slate-800">
                  COLD TEMP: {setup.ambientTemp}°C | T_SURF: {setup.trackTemp}°C
                </div>
                <div className="absolute bottom-2 right-2 text-[8px] font-mono text-slate-500 bg-slate-900/90 px-2 py-0.5 rounded border border-slate-800">
                  CAMBER F: {setup.frontCamber}° | R: {setup.rearCamber}°
                </div>
              </div>
            </div>

            {/* PERFORMANCE RADAR SCORES & INSTANT CALCULATIONS */}
            <div className="mt-4 space-y-3">
              <div className="text-xs font-extrabold uppercase text-slate-400 tracking-wider">Dynamic Setup Evaluation Scores</div>
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { name: "Handling Profile", score: metrics.handlingScore, color: "bg-cyan-500" },
                  { name: "Braking Efficiency", score: metrics.brakingScore, color: "bg-rose-500" },
                  { name: "Aerodynamics Lift/Drag", score: metrics.aerodynamicScore, color: "bg-indigo-500" },
                  { name: "Power Grid Reliability", score: metrics.reliabilityScore, color: "bg-emerald-500" },
                  { name: "Cooling Circuit Margin", score: metrics.coolingScore, color: "bg-amber-500" },
                  { name: "Overall Track Rating", score: metrics.overallSetupScore, color: "bg-gradient-to-r from-cyan-400 to-indigo-500" },
                ].map((s, idx) => (
                  <div key={idx} className="bg-slate-950/60 border border-slate-900 p-2 rounded-lg text-left">
                    <span className="text-[8px] text-slate-500 font-black uppercase tracking-wider block truncate">{s.name}</span>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className="text-lg font-black font-mono leading-none">{s.score}</span>
                      <span className="text-[8px] text-slate-500">/100</span>
                    </div>
                    {/* Micro bar */}
                    <div className="w-full h-1 bg-slate-900 rounded-full mt-1 overflow-hidden">
                      <div className={`h-full ${s.color}`} style={{ width: `${s.score}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* COLUMN 3: AI RACE ENGINEER ADVISORY & SIMULATOR CONTROL (3/12 width) */}
        <div className="xl:col-span-3 space-y-4">
          
          {/* AI Race Engineer advisory */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Bot className="w-5 h-5 text-purple-400" />
              <h3 className="text-xs font-black uppercase text-white tracking-wider">AI Engineer Real-Time Audit</h3>
            </div>

            <div className="space-y-3 max-h-[220px] overflow-y-auto scrollbar-thin pr-1">
              {aiAdvisories.map((adv, idx) => (
                <div key={idx} className="bg-slate-950/70 border border-purple-500/15 p-3 rounded-xl space-y-1.5 text-left text-[11px] hover:border-purple-500/30 transition-all">
                  <div className="flex justify-between items-center text-[9px] font-black tracking-widest text-purple-400 uppercase">
                    <span>SUGGESTION #{idx + 1}</span>
                    <span>CONFIDENCE: {adv.confidence}%</span>
                  </div>
                  <p className="font-extrabold text-slate-200 leading-tight">{adv.text}</p>
                  <p className="text-[10px] text-slate-400 leading-relaxed italic">{adv.why}</p>
                  <div className="text-[9px] font-bold text-emerald-400 font-mono">
                    Estimated Delta Improvement: <span className="underline">{adv.impact}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ACTIVE SIMULATION CONTROL HUB */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Gauge className="w-4 h-4 text-rose-500" />
                <h3 className="text-xs font-black uppercase text-white tracking-wider">Tuning Simulation</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-500 font-extrabold">READY</span>
            </div>

            <div className="space-y-3 text-left">
              <div className="space-y-1">
                <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Race Circuit Track Database</label>
                <select 
                  className="w-full bg-slate-950 border border-slate-800 text-xs rounded-lg py-1.5 px-2.5 text-slate-200 font-bold outline-none"
                  value={selectedTrack.id}
                  onChange={(e) => {
                    const match = TRACK_DATABASE.find(t => t.id === e.target.value);
                    if (match) setSelectedTrack(match);
                  }}
                >
                  {TRACK_DATABASE.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.length})</option>
                  ))}
                </select>
              </div>

              {/* Run button */}
              <button
                disabled={isSimulating}
                onClick={triggerSimulation}
                className={`w-full py-2.5 rounded-xl text-white font-extrabold tracking-wider text-xs uppercase cursor-pointer flex items-center justify-center gap-2 transition-all shadow-md ${
                  isSimulating 
                    ? "bg-slate-800 text-slate-500 border border-slate-700" 
                    : "bg-gradient-to-r from-rose-600 to-orange-600 hover:from-rose-500 hover:to-orange-500 text-white shadow-rose-950/20"
                }`}
              >
                {isSimulating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin text-rose-400" /> SIMULATING LAP... {Math.round(simProgress)}%
                  </>
                ) : (
                  <>
                    <Flag className="w-4 h-4 text-white" /> RUN TELEMETRY SIMULATION
                  </>
                )}
              </button>
            </div>

            {/* Simulated Live status readout */}
            {isSimulating && (
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-[10px] text-cyan-400 space-y-1">
                <div className="flex justify-between">
                  <span>VELOCITY:</span>
                  <span>{simTelemetry[simTelemetry.length - 1]?.Speed || 0} km/h</span>
                </div>
                <div className="flex justify-between">
                  <span>THROTTLE:</span>
                  <span>{simTelemetry[simTelemetry.length - 1]?.Throttle || 0}%</span>
                </div>
                <div className="flex justify-between">
                  <span>MOTOR TEMP:</span>
                  <span>{simTelemetry[simTelemetry.length - 1]?.MotorTemp || 0}°C</span>
                </div>
                <div className="flex justify-between">
                  <span>BRAKE GLOW:</span>
                  <span className={simTelemetry[simTelemetry.length - 1]?.BrakeTemp > 240 ? "text-rose-500 animate-pulse font-black" : "text-cyan-400"}>
                    {simTelemetry[simTelemetry.length - 1]?.BrakeTemp || 0}°C
                  </span>
                </div>
              </div>
            )}

            {/* Results summaries */}
            {simResults && (
              <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-xl space-y-2 text-left">
                <div className="text-[9px] font-black text-rose-500 tracking-wider uppercase border-b border-slate-900 pb-1">Simulation Results Output</div>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 font-mono text-[10px] text-slate-400">
                  <div>Estimated Lap: <span className="text-white font-bold">{simResults.lapTime}</span></div>
                  <div>S1 Time: <span className="text-cyan-400 font-bold">{simResults.s1Time}</span></div>
                  <div>S2 Time: <span className="text-cyan-400 font-bold">{simResults.s2Time}</span></div>
                  <div>S3 Time: <span className="text-cyan-400 font-bold">{simResults.s3Time}</span></div>
                  <div>Max Speed: <span className="text-white font-bold">{simResults.maxSpeedReached}</span></div>
                  <div>Energy Used: <span className="text-amber-400 font-bold">{simResults.energyUsed}</span></div>
                  <div>Tire Wear: <span className="text-rose-400 font-bold">{simResults.tireWear}</span></div>
                  <div>Peak Motor: <span className="text-orange-400 font-bold">{simResults.peakMotorTemp}</span></div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* GRAPH SECTION: HIGH-FIDELITY TELEMETRY CHARTS */}
      {simTelemetry.length > 0 && (
        <div className="relative z-10 bg-slate-900/60 border border-slate-800 rounded-2xl p-5 shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              <h3 className="text-xs font-black uppercase text-white tracking-wider">Dynamic Multi-Variable Telemetry Output</h3>
            </div>
            <span className="text-[10px] font-mono text-slate-500 font-extrabold uppercase">SIMULATED LAP GRAPHS</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart 1: Speed & Driver Controls */}
            <div className="bg-slate-950/60 border border-slate-900 rounded-xl p-4 h-[240px]">
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2 text-left">Chassis Speed & Throttle/Brake Mapping</p>
              <ResponsiveContainer width="100%" height="90%">
                <LineChart data={simTelemetry} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                  <XAxis dataKey="point" stroke="#475569" fontSize={8} />
                  <YAxis stroke="#475569" fontSize={8} />
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155" }} />
                  <Legend wrapperStyle={{ fontSize: "10px" }} />
                  <Line type="monotone" dataKey="Speed" stroke="#06b6d4" strokeWidth={2} dot={false} activeDot={{ r: 4 }} name="Speed (km/h)" />
                  <Line type="monotone" dataKey="Throttle" stroke="#10b981" strokeWidth={1} strokeDasharray="3 3" dot={false} name="Throttle (%)" />
                  <Line type="monotone" dataKey="Brake" stroke="#ef4444" strokeWidth={1} strokeDasharray="3 3" dot={false} name="Brake (%)" />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Chart 2: Thermal Management Systems */}
            <div className="bg-slate-950/60 border border-slate-900 rounded-xl p-4 h-[240px]">
              <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider mb-2 text-left">Systems Thermal (Cores & Brake Rotors)</p>
              <ResponsiveContainer width="100%" height="90%">
                <LineChart data={simTelemetry} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                  <XAxis dataKey="point" stroke="#475569" fontSize={8} />
                  <YAxis stroke="#475569" fontSize={8} />
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155" }} />
                  <Legend wrapperStyle={{ fontSize: "10px" }} />
                  <Line type="monotone" dataKey="MotorTemp" stroke="#a855f7" strokeWidth={1.5} dot={false} name="Motor Temp (°C)" />
                  <Line type="monotone" dataKey="BrakeTemp" stroke="#f97316" strokeWidth={1.5} dot={false} name="Brake Temp (°C)" />
                  <Line type="monotone" dataKey="TireTemp" stroke="#06b6d4" strokeWidth={1.5} dot={false} name="Tire Temp (°C)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
