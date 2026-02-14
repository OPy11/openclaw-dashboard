"use client";

import { useState, useCallback } from "react";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  RefreshCw,
  BarChart3,
  Trash2,
  ClipboardCheck,
  HeartPulse,
  Package,
  Database,
  PauseCircle,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { TabBar } from "@/components/tab-bar";
import { ChatCenterView } from "@/components/chat-center-view";
import { GlassCard } from "@/components/ui/glass-card";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "chat", label: "المحادثة" },
  { id: "commands", label: "الأوامر" },
];

const quickActions = [
  {
    id: "restart",
    label: "إعادة تشغيل الوكيل",
    description: "إعادة تشغيل عملية الوكيل الرئيسي بسلاسة",
    icon: RefreshCw,
    command: "/restart",
  },
  {
    id: "report",
    label: "تشغيل التقرير",
    description: "إنشاء تقرير كامل عن حالة النظام",
    icon: BarChart3,
    command: "/report",
  },
  {
    id: "clear-cache",
    label: "مسح الذاكرة المؤقتة",
    description: "حذف جميع البيانات المؤقتة وإعادة بناء الفهارس",
    icon: Trash2,
    command: "/clear-cache",
  },
  {
    id: "audit",
    label: "تشغيل التدقيق",
    description: "تنفيذ تدقيق شامل لجميع العمليات",
    icon: ClipboardCheck,
    command: "/audit",
  },
  {
    id: "health",
    label: "فحص الصحة",
    description: "تشغيل تشخيصات صحة متعمقة لجميع الخدمات",
    icon: HeartPulse,
    command: "/health-check",
  },
  {
    id: "deploy",
    label: "نشر التحديث",
    description: "سحب آخر التغييرات والنشر في بيئة الإنتاج",
    icon: Package,
    command: "/deploy",
  },
  {
    id: "sync-memory",
    label: "مزامنة الذاكرة",
    description: "مزامنة ذاكرة الوكيل عبر جميع المخازن",
    icon: Database,
    command: "/sync-memory",
  },
  {
    id: "pause-crons",
    label: "إيقاف المهام المجدولة",
    description: "إيقاف مؤقت لجميع المهام المجدولة",
    icon: PauseCircle,
    command: "/pause-crons",
  },
];

function CommandButton({
  action,
  index,
}: {
  action: (typeof quickActions)[number];
  index: number;
}) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const handleClick = useCallback(async () => {
    if (status === "sending") return;
    setStatus("sending");

    try {
      await fetch("/api/chat-send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: action.command, channel: "webchat" }),
      });
      setStatus("sent");
      setTimeout(() => setStatus("idle"), 2500);
    } catch {
      setStatus("idle");
    }
  }, [action.command, status]);

  const Icon = action.icon;

  return (
    <GlassCard
      index={index}
      hoverable
      padding="sm"
      onClick={handleClick}
      className={cn(
        "group select-none",
        status === "sent" && "border-success/20 bg-success/[0.04]"
      )}
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 transition-colors",
            status === "sending"
              ? "bg-primary/10"
              : status === "sent"
              ? "bg-success/10"
              : "bg-white/[0.04] group-hover:bg-white/[0.06]"
          )}
        >
          {status === "sending" ? (
            <Loader2 className="w-3.5 h-3.5 text-primary animate-spin" />
          ) : status === "sent" ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-success" />
          ) : (
            <Icon className="w-3.5 h-3.5 text-white/40 group-hover:text-white/60 transition-colors" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-medium text-foreground/80 leading-tight">
            {action.label}
          </p>
          <p className="text-[10px] text-white/25 mt-0.5 leading-relaxed line-clamp-2">
            {action.description}
          </p>
        </div>
      </div>
    </GlassCard>
  );
}

function CommandsPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="px-3 sm:px-5 py-4"
    >
      <div className="mb-4">
        <h2 className="text-sm font-medium text-foreground/80">
          أوامر سريعة
        </h2>
        <p className="text-[11px] text-white/30 mt-0.5">
          تنفيذ أوامر تشغيلية مباشرة من لوحة التحكم
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {quickActions.map((action, i) => (
          <CommandButton key={action.id} action={action} index={i} />
        ))}
      </div>
    </motion.div>
  );
}

function ChatPageContent() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "chat";

  return (
    <div className="flex flex-col h-[calc(100vh-48px)]">
      <div className="shrink-0 px-3 sm:px-5 pt-3 pb-2">
        <TabBar tabs={tabs} layoutId="chat-tabs" defaultTab="chat" />
      </div>

      <div className="flex-1 min-h-0">
        {activeTab === "commands" ? <CommandsPanel /> : <ChatCenterView />}
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-[calc(100vh-48px)]">
          <Loader2 className="w-5 h-5 text-white/20 animate-spin" />
        </div>
      }
    >
      <ChatPageContent />
    </Suspense>
  );
}
