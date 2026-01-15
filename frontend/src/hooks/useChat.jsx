import { useEffect, useState } from "react";
import { socket } from "../socket.io";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const API_BASE = "http://localhost:5000";

export const useChat = (chatId) => {
  const { currentUser } = useAuth();
  const [messages, setMessages] = useState([]);
  const [typingUser, setTypingUser] = useState("");

  /* ===== LOAD HISTORY ===== */
  useEffect(() => {
    if (!chatId) return;

    axios.get(`${API_BASE}/api/chat/${chatId}`).then((res) => {
      setMessages(res.data);
    });
  }, [chatId]);

  /* ===== JOIN CHAT ===== */
  useEffect(() => {
    if (!socket.connected || !chatId) return;

    socket.emit("join_chat", { chatId });

    socket.on("chat_history", (history) => {
      setMessages(history);
    });

    socket.on("receive_message", (msg) => {
      setMessages((p) => [...p, msg]);

      socket.emit("delivered", { messageId: msg._id });
    });

    socket.on("delivered_update", ({ messageId, uid }) => {
      setMessages((p) =>
        p.map((m) =>
          m._id === messageId && !m.deliveredTo.includes(uid)
            ? { ...m, deliveredTo: [...m.deliveredTo, uid] }
            : m
        )
      );
    });

    socket.on("seen_update", ({ uid }) => {
      setMessages((p) =>
        p.map((m) =>
          !m.seenBy.includes(uid)
            ? { ...m, seenBy: [...m.seenBy, uid] }
            : m
        )
      );
    });

    socket.on("typing", (user) => setTypingUser(user));
    socket.on("stop_typing", () => setTypingUser(""));

    return () => {
      socket.off("chat_history");
      socket.off("receive_message");
      socket.off("delivered_update");
      socket.off("seen_update");
      socket.off("typing");
      socket.off("stop_typing");
    };
  }, [chatId]);

  /* ===== MARK SEEN ===== */
  useEffect(() => {
    if (!messages.length || !socket.connected) return;

    socket.emit("seen", { chatId });
  }, [messages]);

  /* ===== SEND ===== */
  const sendMessage = (text) => {
    if (!text.trim()) return;

    socket.emit("send_message", {
      chatId,
      text,
    });
  };

  /* ===== TYPING ===== */
  const typing = (text) => {
    socket.emit("typing", {
      chatId,
      user: currentUser.name,
    });
  };

  return {
    messages,
    sendMessage,
    typingUser,
    typing,
  };
};
