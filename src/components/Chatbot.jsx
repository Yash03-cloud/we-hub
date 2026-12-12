import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSafety } from "../context/SafetyContext";
import {
  MessageSquareHeart,
  X,
  Send,
  ShieldCheck,
  Trash2,
  Sparkles,
} from "lucide-react";

const QUICK_PROMPTS = [
  "How does SOS work?",
  "Emergency helplines",
  "Share my location",
  "Self-defense tips",
  "My legal rights (IPC 354)",
  "I feel unsafe right now",
];

const INITIAL_MESSAGES = [
  {
    id: 1,
    sender: "bot",
    text: "Hello 👋 I am your active Women Safety Assistant. I'm online 24/7!",
    actions: [],
  },
  {
    id: 2,
    sender: "bot",
    text: "Ask me about SOS alerts, helplines (112/1091), live GPS sharing, self-defense, or tap a quick topic below.",
    actions: ["helplines", "sos"],
  },
];

export default function Chatbot() {
  const {
    chatbotOpen,
    setChatbotOpen,
    triggerSOS,
    startLocationTracking,
    setResourcesModalOpen,
    setReportModalOpen,
    setSosModalOpen,
    toggleSiren,
  } = useSafety();

  const navigate = useNavigate();
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const bodyRef = useRef(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, isTyping, chatbotOpen]);

  const handleAction = (action) => {
    switch (action) {
      case "sos":
        triggerSOS();
        break;
      case "helplines":
      case "resources":
        setResourcesModalOpen(true);
        break;
      case "location":
        startLocationTracking();
        break;
      case "contacts":
        setSosModalOpen(true);
        break;
      case "report":
        setReportModalOpen(true);
        break;
      case "siren":
        toggleSiren();
        break;
      case "self-defence":
        setChatbotOpen(false);
        navigate("/self-defence");
        break;
      case "map": {
        setChatbotOpen(false);
        const el = document.getElementById("resources");
        if (el) el.scrollIntoView({ behavior: "smooth" });
        break;
      }
      default:
        break;
    }
  };

  const actionLabel = (action) => {
    const labels = {
      sos: "🆘 Trigger SOS",
      helplines: "📞 Helplines",
      resources: "📚 Resources",
      location: "📍 Share GPS",
      contacts: "👥 SOS Contacts",
      report: "🚨 Report Incident",
      siren: "🔊 Safety Siren",
      "self-defence": "🥋 Self-Defence",
      map: "🗺️ Safe Zones",
    };
    return labels[action] || action;
  };

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || isTyping) return;

    const userMsg = { id: Date.now(), sender: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: messages.slice(-6),
        }),
      });

      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "bot",
          text:
            data.text ||
            "I'm here to help! For immediate emergencies, call 112 or 1091.",
          actions: data.actions || [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "bot",
          text: "Offline safety reminder: Call 112 (Emergency) or 1091 (Women Helpline) anytime, or tap SOS above.",
          actions: ["sos", "helplines"],
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Open Button */}
      {!chatbotOpen && (
        <button
          onClick={() => setChatbotOpen(true)}
          className="fixed bottom-5 right-5 z-[80] flex items-center gap-2.5 px-4 py-3 rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-semibold text-sm shadow-2xl hover:scale-105 transition-transform cursor-pointer border border-white/20"
          aria-label="Open Women Safety Assistant"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
          </span>
          <MessageSquareHeart className="w-5 h-5" />
          <span>Safety AI</span>
        </button>
      )}

      {/* Chatbot Window */}
      {chatbotOpen && (
        <div className="fixed bottom-5 right-5 z-[85] w-[350px] sm:w-[380px] max-w-[calc(100vw-2rem)] h-[520px] max-h-[82vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight">
                  Women Safety Assistant
                </h3>
                <p className="text-[11px] text-emerald-200 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
                  Active • 24/7 AI Support
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setMessages(INITIAL_MESSAGES)}
                className="p-1.5 rounded-lg hover:bg-white/15 text-white/80 hover:text-white cursor-pointer"
                title="Clear chat"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setChatbotOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white/15 text-white cursor-pointer"
                aria-label="Close chatbot"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div
            ref={bodyRef}
            className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-sm ${
                    msg.sender === "user"
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-sm"
                      : "bg-white text-slate-800 border border-slate-100 rounded-bl-sm"
                  }`}
                >
                  {msg.text}
                </div>

                {msg.actions && msg.actions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {msg.actions.map((act) => (
                      <button
                        key={act}
                        onClick={() => handleAction(act)}
                        className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-pink-50 text-pink-700 border border-pink-200 hover:bg-pink-100 transition cursor-pointer"
                      >
                        {actionLabel(act)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-start">
                <div className="bg-white border border-slate-100 px-3.5 py-2.5 rounded-2xl rounded-bl-sm shadow-sm flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-pink-500 animate-spin" />
                  <span className="text-xs text-slate-500">Thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[11px] font-medium transition cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about SOS, helplines, laws..."
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-100 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="p-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-pink-600 text-white hover:opacity-95 disabled:opacity-40 transition cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
