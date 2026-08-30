"use client";

import React, { useEffect, useState, useRef } from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import {
  MessageSquare,
  Search,
  Send,
  User,
  Clock,
  CheckCircle2,
  AlertCircle,
  Headphones,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";

export default function AdminSupportPage() {
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [replyText, setReplyText] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "WAITING_AGENT" | "ACTIVE" | "RESOLVED">("ALL");
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Poll conversations every 4 seconds
  const fetchConversations = async () => {
    try {
      const res = await fetch(`/api/admin/support/conversations?status=${statusFilter}`);
      const data = await res.json();
      const list = data.conversations || [];
      setConversations(list);

      // Auto-select first if none selected
      if (!activeConversationId && list.length > 0) {
        setActiveConversationId(list[0].id);
      }
    } catch (err) {
      console.error("Error fetching conversations:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Poll active conversation messages every 2.5 seconds
  const fetchMessages = async (convId: string) => {
    try {
      const res = await fetch(`/api/admin/support/messages?conversationId=${convId}`);
      const data = await res.json();
      if (data.messages) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  useEffect(() => {
    fetchConversations();
    const interval = setInterval(fetchConversations, 4000);
    return () => clearInterval(interval);
  }, [statusFilter]);

  useEffect(() => {
    if (!activeConversationId) return;
    fetchMessages(activeConversationId);
    const interval = setInterval(() => fetchMessages(activeConversationId), 2500);
    return () => clearInterval(interval);
  }, [activeConversationId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeConversationId || isSending) return;

    const textToSend = replyText.trim();
    setReplyText("");
    setIsSending(true);

    try {
      const res = await fetch("/api/admin/support/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          conversationId: activeConversationId,
          text: textToSend,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setMessages((prev) => [...prev, data.message]);
        fetchConversations(); // update status
      } else {
        toast.error("Failed to send reply");
      }
    } catch (err) {
      toast.error("Network error sending reply");
    } finally {
      setIsSending(false);
    }
  };

  const handleResolve = async () => {
    if (!activeConversationId) return;
    try {
      const res = await fetch("/api/admin/support/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: activeConversationId }),
      });
      if (res.ok) {
        toast.success("Conversation marked as resolved");
        fetchConversations();
        fetchMessages(activeConversationId);
      }
    } catch (err) {
      toast.error("Failed to resolve");
    }
  };

  const activeConv = conversations.find((c) => c.id === activeConversationId);

  const filteredConversations = conversations.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (c.customerName && c.customerName.toLowerCase().includes(q)) ||
      (c.customerEmail && c.customerEmail.toLowerCase().includes(q)) ||
      (c.lastMessage && c.lastMessage.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-brand-dark flex">
      <AdminSidebar />

      <main className="flex-1 p-6 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-brand-border pb-4 mb-4">
          <div>
            <span className="text-brand-500 font-bold text-xs uppercase tracking-widest flex items-center gap-1.5">
              <Headphones size={15} /> LIVE CUSTOMER CARE
            </span>
            <h1 className="font-display font-extrabold text-2xl text-brand-text uppercase tracking-wider mt-0.5">
              CUSTOMER SUPPORT CHAT CONSOLE
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                fetchConversations();
                if (activeConversationId) fetchMessages(activeConversationId);
                toast.success("Chat updated");
              }}
              className="bg-brand-card hover:bg-brand-border text-brand-muted hover:text-brand-text p-2 rounded-xl border border-brand-border transition-colors text-xs flex items-center gap-1.5"
            >
              <RefreshCw size={14} /> Refresh
            </button>
          </div>
        </div>

        {/* Chat Console Layout */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-6 min-h-0">
          {/* Left Column: Conversations List */}
          <div className="md:col-span-4 lg:col-span-4 flex flex-col bg-brand-card border border-brand-border rounded-2xl overflow-hidden shadow-sm">
            {/* Search and Filters */}
            <div className="p-3 border-b border-brand-border space-y-2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search customer or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border text-brand-text text-xs rounded-xl py-2 pl-3 pr-8 focus:outline-none focus:border-brand-500"
                />
                <Search size={14} className="absolute right-2.5 top-2.5 text-brand-muted" />
              </div>

              {/* Status Filter Buttons */}
              <div className="grid grid-cols-4 gap-1 text-[10px] font-bold">
                {(["ALL", "WAITING_AGENT", "ACTIVE", "RESOLVED"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setStatusFilter(s)}
                    className={`py-1 rounded-lg text-center transition-all ${
                      statusFilter === s
                        ? "bg-brand-500 text-black shadow-xs font-black"
                        : "bg-brand-dark text-brand-muted hover:text-brand-text"
                    }`}
                  >
                    {s === "WAITING_AGENT"
                      ? "Waiting"
                      : s === "ACTIVE"
                      ? "Active"
                      : s === "RESOLVED"
                      ? "Resolved"
                      : "All"}
                  </button>
                ))}
              </div>
            </div>

            {/* Conversation Items */}
            <div className="flex-1 overflow-y-auto divide-y divide-brand-border/60 custom-scrollbar">
              {isLoading ? (
                <div className="p-6 text-center text-xs text-brand-muted">Loading chats...</div>
              ) : filteredConversations.length === 0 ? (
                <div className="p-8 text-center text-xs text-brand-muted space-y-1">
                  <MessageSquare size={24} className="mx-auto text-brand-muted/40 mb-2" />
                  <p className="font-bold text-brand-text">No conversations</p>
                  <p>No active customer tickets match this filter.</p>
                </div>
              ) : (
                filteredConversations.map((conv) => {
                  const isSelected = conv.id === activeConversationId;
                  return (
                    <div
                      key={conv.id}
                      onClick={() => setActiveConversationId(conv.id)}
                      className={`p-3.5 cursor-pointer transition-colors relative ${
                        isSelected
                          ? "bg-brand-500/10 border-l-4 border-brand-500"
                          : "hover:bg-brand-dark/40"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-xs text-brand-text line-clamp-1">
                            {conv.customerName || "Customer"}
                          </span>
                          {conv.unreadByAdmin && (
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                          )}
                        </div>
                        <span className="text-[10px] text-brand-muted">
                          {new Date(conv.lastMessageAt || conv.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      <p className="text-[11px] text-brand-muted line-clamp-1 mb-1.5">
                        {conv.lastMessage || "Started conversation"}
                      </p>

                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-brand-muted font-mono truncate max-w-[140px]">
                          {conv.customerEmail}
                        </span>

                        {conv.status === "WAITING_AGENT" && (
                          <span className="bg-amber-500/10 text-amber-400 border border-amber-500/30 px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider">
                            Needs Agent
                          </span>
                        )}
                        {conv.status === "ACTIVE" && (
                          <span className="bg-emerald-500/10 text-emerald-500 border border-emerald-500/30 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase">
                            In Progress
                          </span>
                        )}
                        {conv.status === "RESOLVED" && (
                          <span className="bg-brand-dark text-brand-muted px-1.5 py-0.5 rounded text-[9px]">
                            Resolved
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Chat Window */}
          <div className="md:col-span-8 lg:col-span-8 flex flex-col bg-brand-card border border-brand-border rounded-2xl overflow-hidden shadow-sm">
            {activeConv ? (
              <>
                {/* Chat Header */}
                <div className="p-4 border-b border-brand-border flex items-center justify-between bg-brand-dark/40">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-500 font-bold text-sm">
                      {activeConv.customerName ? activeConv.customerName[0].toUpperCase() : "C"}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="font-bold text-sm text-brand-text">
                          {activeConv.customerName || "Customer"}
                        </h2>
                        {activeConv.status === "WAITING_AGENT" && (
                          <span className="bg-amber-500/20 text-amber-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase">
                            Agent Requested
                          </span>
                        )}
                        {activeConv.status === "ACTIVE" && (
                          <span className="bg-emerald-500/20 text-emerald-500 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                            Active Ticket
                          </span>
                        )}
                        {activeConv.status === "RESOLVED" && (
                          <span className="bg-brand-dark text-brand-muted text-[10px] px-2 py-0.5 rounded-full uppercase">
                            Resolved
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-brand-muted font-mono">{activeConv.customerEmail}</p>
                    </div>
                  </div>

                  {activeConv.status !== "RESOLVED" && (
                    <button
                      onClick={handleResolve}
                      className="bg-brand-dark hover:bg-emerald-500/10 hover:text-emerald-400 text-brand-muted border border-brand-border px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
                    >
                      <CheckCircle2 size={14} /> Mark as Resolved
                    </button>
                  )}
                </div>

                {/* Messages Stream */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar bg-brand-dark/20">
                  {messages.map((m) => {
                    const isAgent = m.senderType === "AGENT";
                    const isBot = m.senderType === "BOT";
                    const isCustomer = m.senderType === "CUSTOMER";

                    if (isBot) {
                      return (
                        <div key={m.id} className="flex justify-center my-2">
                          <span className="bg-brand-dark border border-brand-border text-brand-muted text-[11px] px-3 py-1 rounded-full text-center max-w-md shadow-xs">
                            {m.text}
                          </span>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isAgent ? "items-end" : "items-start"}`}
                      >
                        <span className="text-[10px] text-brand-muted mb-1 px-1">
                          {isAgent ? "You (Agent)" : m.senderName || "Customer"} •{" "}
                          {new Date(m.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                        <div
                          className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs font-medium leading-relaxed ${
                            isAgent
                              ? "bg-brand-500 text-black rounded-tr-none shadow-md font-semibold"
                              : "bg-brand-dark border border-brand-border text-brand-text rounded-tl-none"
                          }`}
                        >
                          {m.text}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick canned replies */}
                <div className="px-4 py-2 bg-brand-dark/50 border-t border-brand-border flex items-center gap-2 overflow-x-auto text-[11px]">
                  <span className="text-brand-muted font-bold text-[10px] uppercase shrink-0">Quick:</span>
                  <button
                    type="button"
                    onClick={() => setReplyText("Hello! How can I assist you with your shoe order today?")}
                    className="bg-brand-card hover:bg-brand-border text-brand-text px-2.5 py-1 rounded-lg border border-brand-border shrink-0 text-xs"
                  >
                    Greeting
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyText("Could you please provide your Order ID so I can track your package?")}
                    className="bg-brand-card hover:bg-brand-border text-brand-text px-2.5 py-1 rounded-lg border border-brand-border shrink-0 text-xs"
                  >
                    Ask for Order ID
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyText("All our sneakers are 100% authentic with factory verification certificates.")}
                    className="bg-brand-card hover:bg-brand-border text-brand-text px-2.5 py-1 rounded-lg border border-brand-border shrink-0 text-xs"
                  >
                    Authenticity Guarantee
                  </button>
                </div>

                {/* Reply Form */}
                <form onSubmit={handleSendReply} className="p-3 border-t border-brand-border flex gap-2">
                  <input
                    type="text"
                    placeholder="Type your response to the customer..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="flex-1 bg-brand-dark border border-brand-border text-brand-text text-xs rounded-xl px-4 py-3 focus:outline-none focus:border-brand-500"
                  />
                  <button
                    type="submit"
                    disabled={!replyText.trim() || isSending}
                    className="bg-brand-500 hover:bg-brand-600 disabled:opacity-40 text-black px-5 py-3 rounded-xl font-bold text-xs uppercase flex items-center gap-1.5 transition-all shadow-sm shrink-0"
                  >
                    <Send size={14} /> Send
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-brand-muted p-8 space-y-2">
                <Headphones size={36} className="text-brand-muted/30" />
                <p className="font-bold text-brand-text">Select a support ticket</p>
                <p className="text-xs">Choose a conversation from the left to start live chatting with the customer.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
