import { io } from "socket.io-client";

const API_BASE = "http://localhost:5000";

export const socket = io(API_BASE, {
  autoConnect: true,          // manual control
  transports: ["websocket"],   // avoid polling issues
  reconnection: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000,
});

/* ================= AUTH CONNECT ================= */
export const connectSocket = (user) => {
  if (!user?._id) return;

  socket.auth = {
    userId: user._id,
    name: user.name,
  };

  if (!socket.connected) {
    socket.connect();
  }
};

/* ================= DISCONNECT ================= */
export const disconnectSocket = () => {
  if (socket.connected) {
    socket.disconnect();
  }
};
