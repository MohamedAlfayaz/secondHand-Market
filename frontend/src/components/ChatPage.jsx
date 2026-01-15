import { useParams } from "react-router-dom";
import { Send, Check, CheckCheck } from "lucide-react";
import { useChat } from "../hooks/useChat";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect, useRef } from "react";

const ChatPage = () => {
  const { id: chatId } = useParams();
  const { currentUser } = useAuth();
  const { messages, sendMessage, typingUser, typing } = useChat(chatId);
  const [text, setText] = useState("");
  const endRef = useRef(null);

  const send = () => {
    sendMessage(text);
    setText("");
  };

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="h-screen flex flex-col">
      <div className="flex-1 overflow-y-auto p-4">
        {messages.map((m) => (
          <div key={m._id} className="mb-2">
            <div className="inline-block bg-blue-500 text-white px-3 py-2 rounded-xl">
              {m.text}
            </div>

            {m.senderId === currentUser.uid && (
              <div className="flex gap-1 text-xs mt-1">
                {m.seenBy.length > 1 ? (
                  <CheckCheck className="text-blue-500" size={14} />
                ) : m.deliveredTo.length > 1 ? (
                  <CheckCheck size={14} />
                ) : (
                  <Check size={14} />
                )}
              </div>
            )}
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {typingUser && (
        <p className="px-4 text-xs text-gray-500">{typingUser} typing…</p>
      )}

      <div className="p-3 flex gap-2">
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            typing(e.target.value);
          }}
          className="flex-1 border rounded-full px-4"
          placeholder="Message…"
        />
        <button onClick={send}>
          <Send />
        </button>
      </div>
    </div>
  );
};

export default ChatPage;
