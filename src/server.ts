import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { createServer } from "http";
import rateLimit from "express-rate-limit";
import path from "path";

import { config } from "./config";
import prisma from "./config/database";
import routes from "./routes";
import { errorHandler } from "./middleware/errorHandler";
import { initializeWebSocket } from "./websocket";

const app = express();
const httpServer = createServer(app);

// ─── MIDDLEWARE ──────────────────────────────────────

app.use(helmet({ contentSecurityPolicy: false }));

app.use(
  cors({
    origin: config.corsOrigin,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

if (config.isDev) {
  app.use(morgan("dev"));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: config.isDev ? 1000 : 100,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api/", limiter);

// Auth rate limit (stricter)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: config.isDev ? 100 : 10,
});
app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

// Serve uploaded files
app.use("/uploads", express.static(path.resolve(config.upload.dir)));

// ─── ROUTES ─────────────────────────────────────────

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

app.use("/api", routes);

// ─── ERROR HANDLING ─────────────────────────────────

app.use(errorHandler);

// ─── WEBSOCKET ──────────────────────────────────────

initializeWebSocket(httpServer);

// ─── START ──────────────────────────────────────────

async function start() {
  try {
    await prisma.$connect();
    console.log("Database connected");

    httpServer.listen(config.port, () => {
      console.log(`Server running on http://localhost:${config.port}`);
      console.log(`WebSocket ready on ws://localhost:${config.port}`);
      console.log(`Environment: ${config.nodeEnv}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("SIGTERM received. Shutting down gracefully...");
  await prisma.$disconnect();
  httpServer.close(() => process.exit(0));
});

process.on("SIGINT", async () => {
  console.log("SIGINT received. Shutting down...");
  await prisma.$disconnect();
  httpServer.close(() => process.exit(0));
});

start();

export default app;
