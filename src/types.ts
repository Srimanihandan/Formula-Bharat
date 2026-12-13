export interface TelemetryState {
  lap: number;
  totalLaps: number;
  speed: number;
  rpm: number;
  throttle: number;
  brakePressure: number;
  batteryVoltage: number;
  batterySoC: number; // State of Charge (%)
  motorTemp: number;
  sector: number;
  s1Time: string;
  s2Time: string;
  s3Time: string;
  bestLapTime: string;
  lastLapTime: string;
  pos: number;
  totalCompetitors: number;
  
  // Tire details
  tireFLTemp: number;
  tireFRTemp: number;
  tireRLTemp: number;
  tireRRTemp: number;
  tireFLPressure: number;
  tireFRPressure: number;
  tireRLPressure: number;
  tireRRPressure: number;
  tireWear: number;
  estimatedLaps: number;
  gripLevel: "Low" | "Medium" | "High";

  // Driver details
  heartRate: number;
  spo2: number;
  stressLevel: "Low" | "Medium" | "High";
  gForceX: number; // Lateral Gs
  gForceY: number; // Longitudinal Gs

  // Status
  vehicleHealth: number;
  isLive: boolean;
  alerts: string[];
  trackPercentage: number; // 0 to 100 representing position along track
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  isPending?: boolean;
}

export interface RadioMessage {
  id: string;
  sender: "Driver" | "Engineer" | "Team Lead";
  avatar: string;
  text: string;
  timestamp: string;
  audioDuration?: string;
  isPlaying?: boolean;
}

export type ActiveTab =
  | "Dashboard"
  | "Live Telemetry"
  | "Track Map"
  | "Driver Performance"
  | "Vehicle Health"
  | "Tire Analytics"
  | "Driver Health"
  | "Radio Communication"
  | "AI Race Engineer"
  | "Learning Portal"
  | "Rulebook Assistant"
  | "Reports"
  | "Digital Garage"
  | "Team Management"
  | "Admin Dashboard"
  | "Virtual Tuning"
  | "Settings";
