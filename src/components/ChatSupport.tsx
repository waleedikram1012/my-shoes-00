"use client";

import React, { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, User, Sparkles, Headphones, CheckCircle2, Clock } from "lucide-react";
import toast from "react-hot-toast";

interface Message {
  id: string;
  senderType: "CUSTOMER" | "AGENT" | "BOT";
  senderName?: string;
  text: string;
  createdAt: string;
}

export default function ChatSupport() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("BOT"); // BOT, WAITING_AGENT, ACTIVE, RESOLVED
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      senderType: "BOT",
      senderName: "Support Bot",
      text: "👋 Welcome to SOLE ARCHIVE Support! You can browse common topics below, or click 'Talk to an Agent' at any time to connect with our team.",
      createdAt: new Date().toISOString(),
    },
  ]);
  const [isRequestingAgent, setIsRequestingAgent] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load existing conversation on open
  const loadConversation = async () => {
    try {
      const res = await fetch("/api/support/conversation");
      const data = await res.json();
      if (data.conversation) {
        setConversationId(data.conversation.id);
        setStatus(data.conversation.status);
        if (data.conversation.messages && data.conversation.messages.length > 0) {
          setMessages(data.conversation.messages);
        }
      }
    } catch (err) {
      console.error("Failed to load support conversation:", err);
    }
  };

  // Poll for agent messages when chat is open and conversation exists
  const pollMessages = async () => {
    if (!conversationId || !isOpen) return;
    try {
      const res = await fetch(`/api/support/messages?conversationId=${conversationId}`);
      const data = await res.json();
      if (data.messages && data.messages.length > 0) {
        setMessages(data.messages);
      }
      if (data.status) {
        setStatus(data.status);
      }
    } catch (err) {
      console.error("Support polling error:", err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadConversation();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !conversationId) return;
    const interval = setInterval(pollMessages, 2500);
    return () => clearInterval(interval);
  }, [isOpen, conversationId]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  const handleRequestAgent = async () => {
    setIsRequestingAgent(true);
    try {
      const res = await fetch("/api/support/request-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId }),
      });
      const data = await res.json();
      if (data.success) {
        setConversationId(data.conversationId);
        setStatus("WAITING_AGENT");
        setMessages((prev) => [...prev, data.message]);
        toast.success("Agent requested! Our support team has been notified.");
      }
    } catch (err) {
      toast.error("Failed to request agent");
    } finally {
      setIsRequestingAgent(false);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isSending) return;

    if (!textToSend) setInputText("");

    // Optimistic local add
    const tempMsg: Message = {
      id: "temp_" + Date.now(),
      senderType: "CUSTOMER",
      senderName: "You",
      text,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempMsg]);

    setIsSending(true);

    try {
      // Ensure conversation exists
      let convId = conversationId;
      if (!convId) {
        const cRes = await fetch("/api/support/conversation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initialMessage: text }),
        });
        const cData = await cRes.json();
        if (cData.conversation) {
          convId = cData.conversation.id;
          setConversationId(convId);
          setStatus(cData.conversation.status);
          loadConversation();
          return;
        }
      }

      const res = await fetch("/api/support/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: convId, text }),
      });

      const data = await res.json();
      if (data.success && data.message) {
        setMessages((prev) =>
          prev.map((m) => (m.id === tempMsg.id ? data.message : m))
        );
      }
    } catch (err) {
      console.error("Error sending message:", err);
    } finally {
      setIsSending(false);
    }
  };

  const quickTopics = [
    {
      label: "📦 Order Status",
      query: "How can I track my order?",
    },
    {
      label: "📏 Size Guide",
      query: "What is your shoe sizing advice?",
    },
    {
      label: "🚚 Shipping Times",
      query: "How long does delivery take?",
    },
    {
      label: "🔄 Return Policy",
      query: "What is your 7-day return policy?",
    },
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-brand-500 hover:bg-brand-600 text-black p-4 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 flex items-center gap-2 group relative border border-brand-500/20 acid-glow"
          aria-label="Open Customer Chat"
        >
          <MessageCircle size={24} className="fill-black group-hover:rotate-12 transition-transform" />
          <span className="max-w-0 overflow-hidden whitespace-nowrap group-hover:max-w-xs transition-all duration-300 ease-in-out font-bold text-xs uppercase tracking-wider pl-1">
            Need Help?
          </span>
          {status === "ACTIVE" && (
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-brand-dark animate-ping" />
          )}
        </button>
      )}

      {/* Expanded Chat Window */}
      {isOpen && (
        <div className="bg-brand-card border border-brand-border rounded-3xl shadow-2xl w-[90vw] sm:w-[380px] h-[540px] flex flex-col overflow-hidden animate-slide-up">
          {/* Header */}
          <div className="bg-brand-dark p-4 border-b border-brand-border flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-center text-brand-500">
                <Headphones size={20} />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-sm text-brand-text uppercase tracking-wide flex items-center gap-1.5">
                  SOLE ARCHIVE CARE
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                </h3>
                <span className="text-[10px] text-brand-muted font-medium">
                  {status === "WAITING_AGENT"
                    ? "Connecting you with an agent..."
                    : status === "ACTIVE"
                    ? "Live with Support Agent"
                    : "Automated Support & Live Agents"}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-brand-muted hover:text-brand-text p-1.5 rounded-lg hover:bg-brand-card transition-colors"
              aria-label="Close customer support chat"
            >
              <X size={18} />
            </button>
          </div>

          {/* Talk to an Agent Banner */}
          <div className="bg-brand-dark/80 px-4 py-2 border-b border-brand-border/60 flex items-center justify-between">
            <div className="text-[11px] font-bold text-brand-text flex items-center gap-1.5">
              {status === "WAITING_AGENT" ? (
                <>
                  <Clock size={13} className="text-amber-400 animate-spin" />
                  <span className="text-amber-400">Agent Requested</span>
                </>
              ) : status === "ACTIVE" ? (
                <>
                  <CheckCircle2 size={13} className="text-emerald-400" />
                  <span className="text-emerald-400">Agent Active in Chat</span>
                </>
              ) : (
                <>
                  <Headphones size={13} className="text-brand-500" />
                  <span>Need human assistance?</span>
                </>
              )}
            </div>

            {status !== "WAITING_AGENT" && status !== "ACTIVE" && (
              <button
                type="button"
                onClick={handleRequestAgent}
                disabled={isRequestingAgent}
                className="bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-black text-[10px] font-black uppercase px-2.5 py-1 rounded-lg transition-all shadow-xs"
              >
                {isRequestingAgent ? "Calling..." : "Talk to an Agent"}
              </button>
            )}
          </div>

          {/* Message Stream */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 custom-scrollbar bg-brand-dark/30">
            {messages.map((msg) => {
              const isCustomer = msg.senderType === "CUSTOMER";
              const isBot = msg.senderType === "BOT";
              const isAgent = msg.senderType === "AGENT";

              if (isBot) {
                return (
                  <div key={msg.id} className="flex gap-2 text-xs">
                    <div className="w-6 h-6 rounded-full bg-brand-500/10 text-brand-500 flex items-center justify-center shrink-0 mt-1">
                      <Bot size={12} />
                    </div>
                    <div className="bg-brand-card border border-brand-border text-brand-text rounded-2xl rounded-tl-none p-3 shadow-xs max-w-[85%] text-xs leading-relaxed">
                      {msg.text}
                    </div>
                  </div>
                );
              }

              if (isAgent) {
                return (
                  <div key={msg.id} className="flex gap-2 text-xs">
                    <div className="w-6 h-6 rounded-full bg-brand-500 text-black font-bold flex items-center justify-center shrink-0 mt-1 shadow-sm">
                      <Headphones size={12} />
                    </div>
                    <div className="bg-brand-500/15 border border-brand-500/40 text-brand-text rounded-2xl rounded-tl-none p-3 shadow-xs max-w-[85%] text-xs leading-relaxed">
                      <div className="text-[10px] text-brand-500 font-extrabold uppercase mb-0.5">
                        {msg.senderName || "Support Agent"}
                      </div>
                      {msg.text}
                    </div>
                  </div>
                );
              }

              // Customer message
              return (
                <div key={msg.id} className="flex justify-end text-xs">
                  <div className="bg-brand-500 text-black font-medium rounded-2xl rounded-tr-none px-3.5 py-2 shadow-md max-w-[80%] leading-relaxed">
                    {msg.text}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick FAQ Chips */}
          <div className="px-3 py-2 bg-brand-dark/40 border-t border-brand-border/60 flex items-center gap-1.5 overflow-x-auto text-[11px] custom-scrollbar">
            {quickTopics.map((topic, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(topic.query)}
                className="bg-brand-card hover:bg-brand-border text-brand-muted hover:text-brand-text px-2.5 py-1 rounded-full border border-brand-border shrink-0 transition-colors whitespace-nowrap text-[10px] font-semibold"
              >
                {topic.label}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-brand-card border-t border-brand-border flex items-center gap-2"
          >
            <label htmlFor="support-chat-input" className="sr-only">
              Type support message
            </label>
            <input
              id="support-chat-input"
              type="text"
              placeholder={
                status === "WAITING_AGENT"
                  ? "Type your message for the agent..."
                  : "Ask a question or type a message..."
              }
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              aria-label="Support chat message"
              className="flex-1 bg-brand-dark border border-brand-border text-brand-text text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-brand-500"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isSending}
              className="bg-brand-500 hover:bg-brand-600 disabled:opacity-40 text-black p-2.5 rounded-xl transition-all shadow-sm"
              aria-label="Send message"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
