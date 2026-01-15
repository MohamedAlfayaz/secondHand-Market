import React, { useState, useEffect } from "react";
import {
  MessageCircle,
  ShoppingBag,
  DollarSign,
  Image as ImageIcon,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API_BASE = "http://localhost:5000";

const ChatsAll = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState("all");
  const [chatList, setChatList] = useState([]);
  const navigate = useNavigate();

  /* ================= LOAD ALL CHATS ================= */
  useEffect(() => {
    const chats = [];

    for (const key in localStorage) {
      if (!key.startsWith("chat_")) continue;

      try {
        const chatId = key.replace("chat_", "");
        const messages = JSON.parse(localStorage.getItem(key));

        if (!Array.isArray(messages) || messages.length === 0) continue;

        const [buyerId, productId] = chatId.split("_");

        const isBuyer = buyerId === currentUser._id;
        const type = isBuyer ? "buying" : "selling";

        const lastMessage = messages[messages.length - 1];

        chats.push({
          chatId,
          productId,
          type,
          lastMessage,
          unread: lastMessage.sender !== currentUser._id,
        });
      } catch (err) {
        console.error("Invalid chat data:", err);
      }
    }

    setChatList(chats);
  }, [currentUser]);

  /* ================= FILTER ================= */
  const filteredChats = chatList.filter((chat) => {
    if (activeTab === "all") return true;
    return chat.type === activeTab;
  });

  /* ================= UI ================= */
  return (
    <div className="h-screen bg-white p-2">
      {/* ===== HEADER ===== */}
      <div className="sticky top-0 z-20 bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg rounded-4xl mb-1">
        <div className="flex items-center justify-center py-4">
          <h1 className="text-xl font-bold tracking-wide">Messages</h1>
        </div>

        {/* Tabs */}
        <div className="flex justify-around border-t border-white/20 p-2">
          {[
            { key: "all", label: "All" },
            { key: "buying", label: "Buying" },
            { key: "selling", label: "Selling" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-1.5 mx-1 text-md font-medium rounded-full transition ${
                activeTab === tab.key
                  ? "bg-white text-indigo-600 shadow-md"
                  : "text-white/80 hover:bg-white/10"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ===== CHAT LIST ===== */}
      {filteredChats.length === 0 ? (
        <div className="text-center text-gray-400 py-24 text-sm">
          No chats yet
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {filteredChats.map((chat) => (
            <div
              key={chat.chatId}
              onClick={() => navigate(`/chat/${chat.chatId}`)}
              className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer"
            >
              <div className="flex items-center gap-4">
                {/* Placeholder avatar */}
                <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600">
                  <MessageCircle size={18} />
                </div>

                {/* Info */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-800">
                    {chat.type === "buying" ? "Buying chat" : "Selling chat"}
                  </h3>

                  <p className="text-xs text-gray-500 truncate max-w-[14rem]">
                    {chat.lastMessage.text || "No messages"}
                  </p>
                </div>
              </div>

              {/* Unread */}
              {chat.unread && (
                <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ChatsAll;
