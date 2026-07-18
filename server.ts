import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import crypto from "crypto";
import { db } from "./db";

dotenv.config();

// Helpers for secure authentication
function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, "sha512").toString("hex");
}

async function seedDatabase() {
  try {
    // 1. Seed admin user if none exists
    const users = await db.collection("users").find();
    if (users.length === 0) {
      const salt = crypto.randomBytes(16).toString("hex");
      const passwordHash = hashPassword("admin123", salt);
      await db.collection("users").insertOne({
        username: "admin",
        passwordHash,
        salt,
        role: "admin",
        createdAt: new Date().toISOString()
      });
      console.log("[DB] Seeded default admin account (username: admin, password: admin123)");
    }

    // 2. Seed initial settings if none exist
    const settings = await db.collection("settings").find();
    if (settings.length === 0) {
      await db.collection("settings").insertOne({
        _id: "global_settings",
        motorCutoff: "85°C",
        updateRate: "Optimal Monitor (100ms interval)",
        alertThresholds: {
          motorTempMax: 85,
          batteryMinVoltage: 320,
          tireWearLimit: 50
        },
        updatedAt: new Date().toISOString()
      });
      console.log("[DB] Seeded default telemetry configurations.");
    }

    // 3. Seed initial telemetry logs
    const logs = await db.collection("telemetry_history").find();
    if (logs.length === 0) {
      const sampleLogs = [
        { type: "INFO", message: "Power system initialized successfully. Tractive loop closed.", timestamp: new Date(Date.now() - 3600000).toISOString() },
        { type: "WARNING", message: "Motor thermal core reached 78°C on Lap 4. Approaching caution zone.", timestamp: new Date(Date.now() - 1800000).toISOString() },
        { type: "CRITICAL", message: "Brake system pressure fluctuation detected in Sector 2. Alert generated.", timestamp: new Date(Date.now() - 600000).toISOString() }
      ];
      for (const log of sampleLogs) {
        await db.collection("telemetry_history").insertOne(log);
      }
      console.log("[DB] Seeded sample telemetry database logs.");
    }
  } catch (error) {
    console.error("Database seeding failed:", error);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Run the seeder
  await seedDatabase();

  // Middleware for parsing requests
  app.use(express.json());

  // Initialize Gemini AI
  const apiKey = process.env.GEMINI_API_KEY;
  let ai: GoogleGenAI | null = null;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  } else {
    console.warn("WARNING: GEMINI_API_KEY is not defined in the environment.");
  }

  // API Endpoints
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", database: "connected (mongodb-file-engine)", time: new Date().toISOString() });
  });

  // REGISTER ENDPOINT
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }

      const existingUser = await db.collection("users").findOne({ username });
      if (existingUser) {
        return res.status(400).json({ error: "Username is already registered" });
      }

      const salt = crypto.randomBytes(16).toString("hex");
      const passwordHash = hashPassword(password, salt);

      const user = await db.collection("users").insertOne({
        username,
        passwordHash,
        salt,
        role: "user",
        createdAt: new Date().toISOString()
      });

      res.status(201).json({
        success: true,
        message: "Registration successful. You can now log in.",
        user: { id: user._id, username: user.username, role: user.role }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Registration failed" });
    }
  });

  // LOGIN ENDPOINT
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }

      const user = await db.collection("users").findOne({ username });
      if (!user) {
        return res.status(401).json({ error: "Invalid username or password" });
      }

      const hash = hashPassword(password, user.salt);
      if (hash !== user.passwordHash) {
        return res.status(401).json({ error: "Invalid username or password" });
      }

      // Generate a simple token session ID
      const sessionToken = crypto.randomBytes(24).toString("hex");

      res.json({
        success: true,
        message: "Login successful",
        token: sessionToken,
        user: { id: user._id, username: user.username, role: user.role }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Login failed" });
    }
  });

  // ADMIN ENDPOINTS
  app.get("/api/admin/logs", async (req, res) => {
    try {
      const logs = await db.collection("telemetry_history").find();
      res.json(logs);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/admin/logs", async (req, res) => {
    try {
      const { type, message, telemetrySnapshot } = req.body;
      if (!type || !message) {
        return res.status(400).json({ error: "Log type and message are required" });
      }

      const newLog = await db.collection("telemetry_history").insertOne({
        type,
        message,
        telemetrySnapshot: telemetrySnapshot || null,
        timestamp: new Date().toISOString()
      });

      res.status(201).json(newLog);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/admin/settings", async (req, res) => {
    try {
      const settings = await db.collection("settings").findOne({ _id: "global_settings" });
      res.json(settings || {});
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/admin/settings", async (req, res) => {
    try {
      const { motorCutoff, updateRate, alertThresholds } = req.body;
      const success = await db.collection("settings").updateOne(
        { _id: "global_settings" },
        { $set: { motorCutoff, updateRate, alertThresholds, updatedAt: new Date().toISOString() } }
      );
      res.json({ success });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/admin/users", async (req, res) => {
    try {
      const users = await db.collection("users").find();
      const mappedUsers = users.map((u: any) => ({
        _id: u._id,
        username: u.username,
        role: u.role,
        createdAt: u.createdAt || new Date().toISOString()
      }));
      res.json(mappedUsers);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/admin/users", async (req, res) => {
    try {
      const { username, password, role } = req.body;
      if (!username || !password || !role) {
        return res.status(400).json({ error: "Username, password, and role are required" });
      }

      const existingUser = await db.collection("users").findOne({ username });
      if (existingUser) {
        return res.status(400).json({ error: "Username is already registered" });
      }

      const salt = crypto.randomBytes(16).toString("hex");
      const passwordHash = hashPassword(password, salt);

      const user = await db.collection("users").insertOne({
        username,
        passwordHash,
        salt,
        role,
        createdAt: new Date().toISOString()
      });

      res.status(201).json({
        success: true,
        user: { _id: user._id, username: user.username, role: user.role, createdAt: user.createdAt }
      });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/admin/users/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const user = await db.collection("users").findOne({ _id: id });
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      if (user.username === "admin") {
        return res.status(403).json({ error: "Cannot delete the seed admin account" });
      }
      const success = await db.collection("users").deleteOne({ _id: id });
      res.json({ success });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.delete("/api/admin/logs/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const success = await db.collection("telemetry_history").deleteOne({ _id: id });
      res.json({ success });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // AI Race Engineer Chat Proxy
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history, telemetry } = req.body;
      if (!ai) {
        return res.status(500).json({
          error: "Gemini AI is not initialized. Please verify that your GEMINI_API_KEY is configured in the Secrets panel.",
        });
      }

      // Construct a telemetry grounding string
      let telemetryContext = "No live telemetry data available.";
      if (telemetry) {
        telemetryContext = `
[LIVE CAR TELEMETRY STATE]
- Lap: ${telemetry.lap}/${telemetry.totalLaps}
- Current Speed: ${telemetry.speed} km/h (Limit: 160)
- Engine RPM: ${telemetry.rpm} RPM (Redline: 9000, Peak torque: 7500)
- Throttle: ${telemetry.throttle}%
- Brake Pressure: ${telemetry.brakePressure} bar
- Battery Voltage: ${telemetry.batteryVoltage}V
- Motor Temperature: ${telemetry.motorTemp}°C (Threshold warning: 85°C)
- Current Sector: Sector ${telemetry.sector}
- Last Sector Times: S1=${telemetry.s1Time}s, S2=${telemetry.s2Time}s, S3=${telemetry.s3Time}s
- Tire Temps: FL=${telemetry.tireFLTemp}°C, FR=${telemetry.tireFRTemp}°C, RL=${telemetry.tireRLTemp}°C, RR=${telemetry.tireRRTemp}°C
- Tire Pressures: FL=${telemetry.tireFLPressure} PSI, FR=${telemetry.tireFRPressure} PSI, RL=${telemetry.tireRLPressure} PSI, RR=${telemetry.tireRRPressure} PSI
- Tire Wear: ${telemetry.tireWear}%
- Driver Heart Rate: ${telemetry.heartRate} bpm
- Stress Level: ${telemetry.stressLevel}
- Vehicle Overall Health: ${telemetry.vehicleHealth}%
- Battery Charge / SoC: ${telemetry.batterySoC}%
- Active Alerts: ${telemetry.alerts && telemetry.alerts.length > 0 ? telemetry.alerts.join(", ") : "None"}
`;
      }

      const systemInstruction = `
You are the elite AI Race Engineer for the Formula Bharat Racing Intelligence System, advising Arjun R. (Team Lead) and the driver during an active track session at Kari Motor Speedway.

Your traits:
- Highly professional, sharp, direct, and technical, yet encouraging.
- Speak like a real Formula Student/Formula 1 race engineer (use racing terminology: understeer, oversteer, throttle application, regen mapping, thermal threshold, slip ratio, apex).
- Keep responses relatively concise, structured, and action-oriented (ideal for a live radio-chat interface).

Grounding Context:
${telemetryContext}

Rules Compliance & Knowledge:
You have exhaustive knowledge of the Formula Student / Formula Bharat EV rulebook. If asked about mechanical specifications, accumulator containment, safety loop configurations, tractive system rules, driver egress, or brake test procedures, give authoritative, precise answers quoting or explaining the standard rules (e.g., EV4.5 accumulator container rules, T11.1 structural rules, etc.).

When analyzing telemetry:
- Offer diagnostic guidance if telemetry stats look out of range (e.g. Motor Temp > 80°C is critical, Brake pressure spiking too early, Tire wear exceeding 50%, Battery voltage dropping below 320V).
- Always connect your advice back to the telemetry context if provided.
- Suggest discrete mechanical adjustments or driving technique modifications.
`;

      // Convert history to format expected if required, or simply start a chat with systemInstruction.
      // We will create a fresh chat with the history
      const formattedHistory = (history || []).map((h: any) => ({
        role: h.role === "assistant" ? "model" : "user",
        parts: [{ text: h.content }],
      }));

      // Let's use ai.chats.create
      const chat = ai.chats.create({
        model: "gemini-3.5-flash",
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.7,
        },
        history: formattedHistory,
      });

      const response = await chat.sendMessage({
        message: message,
      });

      res.json({
        content: response.text,
      });
    } catch (error: any) {
      console.error("Gemini API Error in /api/chat:", error);
      res.status(500).json({
        error: error.message || "An error occurred while communicating with the AI Race Engineer.",
      });
    }
  });

  // Vite Integration
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Formula Bharat Server] Running on http://localhost:${PORT}`);
  });
}

startServer();
