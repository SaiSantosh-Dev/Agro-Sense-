import { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import api from "../services/api";

const Chatbot = () => {
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  // 📌 Get data from Dashboard
  const location = useLocation();
  const contextData = location.state || {};

  // Auto scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMsg = { sender: "user", text: message };
    setChat(prev => [...prev, userMsg]);
    setMessage("");
    setLoading(true);

    try {
      const res = await api.post("/chat", {
        message: message,
        context: contextData   // ✅ REAL DATA COMES HERE
      });

      const botMsg = {
        sender: "bot",
        text: res.data.reply
      };

      setChat(prev => [...prev, botMsg]);
    } catch (error) {
      console.error("Chat error:", error);
      setChat(prev => [
        ...prev,
        { sender: "bot", text: "⚠️ Error getting response" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[85vh] flex flex-col p-4">
      
      {/* Header */}
      <div className="bg-green-600 text-white p-4 rounded-t-xl shadow">
        <h1 className="text-xl font-bold">🌾 AgroSense AI</h1>
        <p className="text-sm opacity-80">Smart farming assistant</p>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-3 shadow">
        
        {chat.length === 0 && (
          <div className="text-center text-gray-400 mt-10">
            💬 Ask questions based on your farm conditions
          </div>
        )}

        {chat.map((msg, index) => (
          <div
            key={index}
            className={`flex ${
              msg.sender === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`px-4 py-2 rounded-xl max-w-[70%] ${
                msg.sender === "user"
                  ? "bg-green-600 text-white"
                  : "bg-white border"
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}

        {loading && (
          <div className="text-left text-gray-500">
            🤖 Thinking...
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div className="flex gap-2 p-3 bg-white border rounded-b-xl">
        <input
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          placeholder="Ask about crops, profit, soil..."
          className="flex-1 border rounded-lg px-4 py-2 focus:outline-none"
        />
        <button
          onClick={sendMessage}
          className="bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default Chatbot;