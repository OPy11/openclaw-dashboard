"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageSquare,
  Send,
  Hash,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  Loader2,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { VoiceInput } from "@/components/voice-input";
import { useApi } from "@/hooks/use-api";
import { cn, formatRelativeTime, truncate } from "@/lib/utils";

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
  timestamp: string;
  channel: string;
}

interface ChatSession {
  id: string;
  title: string;
  channel: string;
  messageCount: number;
  lastMessage: number;
}

interface ChatHistoryData {
  messages: ChatMessage[];
  total: number;
  sessions?: ChatSession[];
}

const channelIcon: Record<string, typeof MessageSquare> = {
  webchat: MessageSquare,
  telegram: Send,
  discord: Hash,
};

const channelVariant: Record<string, "default" | "accent" | "muted" | "success" | "warning"> = {
  webchat: "default",
  telegram: "accent",
  discord: "muted",
};

function formatDateSeparator(ts: string): string {
  const date = new Date(ts);
  const now = new Date();
  const diffDays = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays === 0) return "اليوم";
  if (diffDays === 1) return "أمس";
  return date.toLocaleDateString("ar-SA", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

function formatMessageTime(ts: string): string {
  return new Date(ts).toLocaleTimeString("ar-SA", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function isSameDay(a: string, b: string): boolean {
  const dateA = new Date(a);
  const dateB = new Date(b);
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

function MessageSkeleton() {
  return (
    <div className="space-y-4 p-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className={cn("flex", i % 3 === 0 ? "justify-end" : "justify-start")}
        >
          <div className="space-y-1.5 max-w-[70%]">
            <Skeleton
              className={cn(
                "rounded-[14px]",
                i % 3 === 0 ? "h-10 w-48" : "h-16 w-56"
              )}
            />
            <Skeleton className="h-2 w-12" />
          </div>
        </div>
      ))}
    </div>
  );
}

function SessionSkeleton() {
  return (
    <div className="space-y-1.5 p-2">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="flex items-center gap-2.5 p-2">
          <Skeleton className="w-4 h-4 rounded shrink-0" />
          <div className="flex-1 space-y-1">
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-2 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ChatCenterView() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [inputValue, setInputValue] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data, loading, error, refresh } = useApi<ChatHistoryData>(
    "/api/chat-history?limit=100",
    { refreshInterval: 8000 }
  );

  // Derive sessions from messages grouped by date/channel
  const sessions = useMemo<ChatSession[]>(() => {
    if (data?.sessions?.length) return data.sessions;
    if (!data?.messages?.length) return [];

    const grouped = new Map<string, ChatMessage[]>();
    for (const msg of data.messages) {
      const dayKey = new Date(msg.timestamp).toISOString().split("T")[0];
      const key = `${msg.channel || "webchat"}-${dayKey}`;
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key)!.push(msg);
    }

    return Array.from(grouped.entries()).map(([key, msgs]) => {
      const sorted = [...msgs].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      const channel = sorted[0].channel || "webchat";
      return {
        id: key,
        title: `جلسة ${channel === "webchat" ? "محادثة الويب" : channel === "telegram" ? "تيليجرام" : channel === "discord" ? "ديسكورد" : channel}`,
        channel,
        messageCount: msgs.length,
        lastMessage: new Date(sorted[0].timestamp).getTime(),
      };
    }).sort((a, b) => b.lastMessage - a.lastMessage);
  }, [data]);

  // Messages in chronological order for display
  const messages = useMemo(() => {
    if (!data?.messages) return [];
    return [...data.messages].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  }, [data]);

  const filteredSessions = useMemo(() => {
    if (!searchQuery.trim()) return sessions;
    const q = searchQuery.toLowerCase();
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.channel.toLowerCase().includes(q)
    );
  }, [sessions, searchQuery]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = useCallback(async () => {
    const trimmed = inputValue.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setInputValue("");

    try {
      await fetch("/api/chat-send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, channel: "webchat" }),
      });
      await refresh();
    } catch {
      // silently fail, input already cleared
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }, [inputValue, sending, refresh]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  const handleVoiceTranscript = useCallback((text: string) => {
    setInputValue((prev) => (prev ? `${prev} ${text}` : text));
    inputRef.current?.focus();
  }, []);

  return (
    <div className="flex h-[calc(100vh-48px-3rem)] sm:h-[calc(100vh-48px-2rem)] gap-0">
      {/* Mobile sidebar toggle */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-14 left-2 z-40 w-8 h-8 rounded-[10px] bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
        aria-label="تبديل الشريط الجانبي"
      >
        {sidebarOpen ? (
          <PanelLeftClose className="w-3.5 h-3.5" />
        ) : (
          <PanelLeftOpen className="w-3.5 h-3.5" />
        )}
      </button>

      {/* Sidebar */}
      <AnimatePresence>
        {(sidebarOpen || typeof window !== "undefined") && (
          <motion.aside
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -20, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] as const }}
            className={cn(
              "w-64 shrink-0 flex flex-col border-e border-white/[0.06] bg-background/60 backdrop-blur-xl",
              "fixed lg:relative inset-y-0 start-0 top-12 z-30",
              sidebarOpen ? "translate-x-0" : "ltr:-translate-x-full rtl:translate-x-full lg:translate-x-0"
            )}
          >
            {/* Search */}
            <div className="p-2.5 border-b border-white/[0.04]">
              <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-[10px] bg-white/[0.03] border border-white/[0.06]">
                <Search className="w-3 h-3 text-white/25 shrink-0" />
                <input
                  type="text"
                  placeholder="البحث في الجلسات..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 bg-transparent text-[11px] text-foreground placeholder:text-white/20 outline-none"
                />
              </div>
            </div>

            {/* Sessions list */}
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <SessionSkeleton />
              ) : filteredSessions.length === 0 ? (
                <div className="py-10 px-4 text-center">
                  <p className="text-[11px] text-white/25">لا توجد جلسات</p>
                </div>
              ) : (
                <div className="p-1.5 space-y-0.5">
                  {filteredSessions.map((session) => {
                    const ChannelIcon =
                      channelIcon[session.channel] || MessageSquare;
                    const isActive = activeSession === session.id;

                    return (
                      <button
                        key={session.id}
                        onClick={() => {
                          setActiveSession(session.id);
                          setSidebarOpen(false);
                        }}
                        className={cn(
                          "w-full flex items-start gap-2.5 p-2.5 rounded-[12px] text-left transition-colors duration-150",
                          isActive
                            ? "bg-white/[0.06] border border-white/[0.08]"
                            : "hover:bg-white/[0.03] border border-transparent"
                        )}
                      >
                        <ChannelIcon className="w-3.5 h-3.5 text-white/30 mt-0.5 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-medium text-foreground/80 truncate">
                            {session.title}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] text-white/25">
                              {formatRelativeTime(session.lastMessage)}
                            </span>
                            <span className="text-[10px] text-white/15">
                              {session.messageCount} رسالة
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main chat area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <MessageSkeleton />
          ) : error ? (
            <div className="flex items-center justify-center h-full">
              <EmptyState
                title="مشكلة في الاتصال"
                description="تعذّر تحميل سجل المحادثات. ستتم إعادة المحاولة تلقائياً."
              />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <EmptyState
                icon={<MessageSquare className="w-4 h-4" />}
                title="لا توجد رسائل بعد"
                description="أرسل رسالة لبدء محادثة مع وكيلك."
              />
            </div>
          ) : (
            <div className="px-3 sm:px-5 py-4 space-y-1">
              {messages.map((msg, i) => {
                const showDateSep =
                  i === 0 ||
                  !isSameDay(messages[i - 1].timestamp, msg.timestamp);
                const isUser = msg.role === "user";
                const isSystem = msg.role === "system";
                const channel = msg.channel || "webchat";

                return (
                  <div key={`${msg.timestamp}-${i}`}>
                    {showDateSep && (
                      <div className="flex items-center gap-3 py-3">
                        <div className="flex-1 h-px bg-white/[0.04]" />
                        <span className="text-[10px] font-medium text-white/20 uppercase tracking-wider">
                          {formatDateSeparator(msg.timestamp)}
                        </span>
                        <div className="flex-1 h-px bg-white/[0.04]" />
                      </div>
                    )}

                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: i * 0.02 }}
                      className={cn(
                        "flex mb-2",
                        isUser ? "justify-end" : "justify-start",
                        isSystem && "justify-center"
                      )}
                    >
                      {isSystem ? (
                        <div className="px-3 py-1.5 rounded-[10px] bg-white/[0.02] border border-white/[0.04] max-w-[85%]">
                          <p className="text-[11px] text-white/40 italic">
                            {msg.content}
                          </p>
                        </div>
                      ) : (
                        <div
                          className={cn(
                            "max-w-[80%] sm:max-w-[70%] group"
                          )}
                        >
                          <div
                            className={cn(
                              "px-3.5 py-2.5 rounded-[14px] border",
                              isUser
                                ? "bg-primary/10 border-primary/20 rounded-ee-[4px]"
                                : "bg-white/[0.04] border-white/[0.06] rounded-es-[4px]"
                            )}
                          >
                            <p className="text-[12px] sm:text-[13px] leading-relaxed text-foreground/90 whitespace-pre-wrap break-words">
                              {msg.content}
                            </p>
                          </div>
                          <div
                            className={cn(
                              "flex items-center gap-1.5 mt-1 px-1",
                              isUser ? "justify-end" : "justify-start"
                            )}
                          >
                            <Badge
                              variant={channelVariant[channel] || "muted"}
                              size="sm"
                            >
                              {channel}
                            </Badge>
                            <span className="text-[10px] text-white/20">
                              {formatMessageTime(msg.timestamp)}
                            </span>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input bar */}
        <div className="shrink-0 p-2.5 sm:p-3 border-t border-white/[0.04]">
          <div className="flex items-center gap-2 px-3 py-2 rounded-[14px] bg-white/[0.03] border border-white/[0.06] focus-within:border-white/[0.12] transition-colors">
            <input
              ref={inputRef}
              type="text"
              placeholder="أرسل رسالة لوكيلك..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={sending}
              className="flex-1 bg-transparent text-[12px] sm:text-[13px] text-foreground placeholder:text-white/20 outline-none disabled:opacity-50"
            />
            <VoiceInput onTranscript={handleVoiceTranscript} />
            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || sending}
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 shrink-0",
                inputValue.trim() && !sending
                  ? "bg-primary/20 text-primary hover:bg-primary/30"
                  : "bg-white/[0.03] text-white/15 cursor-not-allowed"
              )}
              aria-label="إرسال رسالة"
            >
              {sending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
