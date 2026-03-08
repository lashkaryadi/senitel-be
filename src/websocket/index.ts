import { Server as HttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { AuthPayload } from "../types";
import { AuditorService } from "../services/auditor.service";
import prisma from "../config/database";

let io: SocketIOServer;

export function initializeWebSocket(httpServer: HttpServer) {
  io = new SocketIOServer(httpServer, {
    cors: {
      origin: config.corsOrigin,
      methods: ["GET", "POST"],
      credentials: true,
    },
    pingTimeout: 60000,
  });

  // Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error("Authentication required"));
    }
    try {
      const payload = jwt.verify(token, config.jwt.secret) as AuthPayload;
      (socket as any).user = payload;
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const user = (socket as any).user as AuthPayload;
    const orgRoom = `org:${user.organizationId}`;

    // Join organization room
    socket.join(orgRoom);
    console.log(`User ${user.userId} connected to ${orgRoom}`);

    // ─── REAL-TIME CHAT ─────────────────────────────
    socket.on("chat:send", async (data: { content: string; channel?: string }) => {
      try {
        const message = await AuditorService.sendMessage({
          content: data.content,
          channel: data.channel || "general",
          organizationId: user.organizationId,
          senderId: user.userId,
        });
        io.to(orgRoom).emit("chat:message", message);
      } catch (error) {
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    socket.on("chat:typing", (data: { channel?: string }) => {
      socket.to(orgRoom).emit("chat:typing", {
        userId: user.userId,
        channel: data.channel || "general",
      });
    });

    // ─── ACTIVITY UPDATES ───────────────────────────
    socket.on("activity:subscribe", () => {
      socket.join(`${orgRoom}:activity`);
    });

    // ─── CONTROL UPDATES ────────────────────────────
    socket.on("control:update", async (data: { controlId: string; status: string }) => {
      io.to(orgRoom).emit("control:updated", {
        controlId: data.controlId,
        status: data.status,
        updatedBy: user.userId,
      });
    });

    // ─── EVIDENCE UPDATES ───────────────────────────
    socket.on("evidence:uploaded", (data: { evidenceId: string; title: string }) => {
      io.to(orgRoom).emit("evidence:new", {
        evidenceId: data.evidenceId,
        title: data.title,
        uploadedBy: user.userId,
      });
    });

    // ─── NOTIFICATIONS ──────────────────────────────
    socket.on("notification:subscribe", () => {
      socket.join(`user:${user.userId}:notifications`);
    });

    // ─── DISCONNECT ─────────────────────────────────
    socket.on("disconnect", () => {
      console.log(`User ${user.userId} disconnected`);
    });
  });

  return io;
}

// Helper to emit events from services
export function emitToOrg(organizationId: string, event: string, data: any) {
  if (io) {
    io.to(`org:${organizationId}`).emit(event, data);
  }
}

export function emitToUser(userId: string, event: string, data: any) {
  if (io) {
    io.to(`user:${userId}:notifications`).emit(event, data);
  }
}

export function getIO() {
  return io;
}
