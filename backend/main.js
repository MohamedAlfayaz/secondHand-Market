import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from "url";

import productRoutes from "./src/routes/product.routes.js";
import chatRoutes from "./src/routes/chat.routes.js";
import uploadRoutes from "./src/routes/upload.routes.js";
import authRoutes from "./src/routes/auth.routes.js";

dotenv.config();

/* ================= BASIC SETUP ================= */
const app = express();
const server = http.createServer(app);

/* ================= PATH FIX (ESM) ================= */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ================= MIDDLEWARE ================= */
app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

/* ================= DATABASE ================= */
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message);
    process.exit(1);
  });

/* ================= ROUTES ================= */
app.get("/health", (_, res) => res.send("OK"));

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/upload", uploadRoutes);

/* ================= SOCKET.IO ================= */
const onlineUsers = new Map();

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

/* ===== SOCKET AUTH ===== */
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error("Missing auth token"));

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    socket.user = {
      id: decoded.id,
      email: decoded.email,
    };

    next();
  } catch (err) {
    console.error("Socket auth failed:", err.message);
    next(new Error("Unauthorized"));
  }
});

/* ===== SOCKET EVENTS ===== */
io.on("connection", (socket) => {
  const userId = socket.user.id;

  onlineUsers.set(userId, socket.id);
  io.emit("online_users", [...onlineUsers.keys()]);

  console.log("🟢 Socket connected:", userId);

  socket.on("join_room", (chatId) => {
    if (!chatId) return;
    socket.join(chatId);
  });

  socket.on("typing", ({ chatId }) => {
    if (!chatId) return;
    socket.to(chatId).emit("typing", userId);
  });

  socket.on("stop_typing", ({ chatId }) => {
    if (!chatId) return;
    socket.to(chatId).emit("stop_typing", userId);
  });

  socket.on("send_message", ({ chatId, message }) => {
    if (!chatId || !message) return;

    socket.to(chatId).emit("receive_message", message);

    socket.to(chatId).emit("message_delivered", {
      messageId: message._id,
      userId,
    });
  });

  socket.on("message_seen", ({ chatId, messageId }) => {
    if (!chatId || !messageId) return;

    socket.to(chatId).emit("message_seen", {
      messageId,
      userId,
    });
  });

  socket.on("disconnect", () => {
    onlineUsers.delete(userId);
    io.emit("online_users", [...onlineUsers.keys()]);
    console.log("🔴 Socket disconnected:", userId);
  });
});

/* ================= START SERVER ================= */
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

/* ================= GRACEFUL SHUTDOWN ================= */
process.on("SIGINT", async () => {
  console.log("\n🛑 Shutting down server...");
  await mongoose.disconnect();
  process.exit(0);
});
