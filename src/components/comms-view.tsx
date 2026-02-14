"use client";

import { motion } from "framer-motion";
import {
  Hash,
  Send,
  Bell,
  AlertTriangle,
  CheckCircle,
  Info,
  ExternalLink,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { StatusDot } from "@/components/ui/status-dot";
import { cn, formatRelativeTime } from "@/lib/utils";

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};

// Placeholder data structured to easily swap with real API calls later
const now = Date.now();

const discordMessages = [
  {
    id: "d1",
    channel: "#general",
    server: "OpenClaw HQ",
    preview: "Agent deployment completed successfully. All systems nominal.",
    author: "DeployBot",
    timestamp: now - 12 * 60 * 1000,
  },
  {
    id: "d2",
    channel: "#dev",
    server: "OpenClaw HQ",
    preview: "New PR merged: feat/voice-input - adds voice transcription to chat interface.",
    author: "GitHubBot",
    timestamp: now - 34 * 60 * 1000,
  },
  {
    id: "d3",
    channel: "#alerts",
    server: "OpenClaw HQ",
    preview: "Cron health check passed. 0 errors in the last 24 hours.",
    author: "CronMonitor",
    timestamp: now - 1.2 * 60 * 60 * 1000,
  },
  {
    id: "d4",
    channel: "#content",
    server: "OpenClaw HQ",
    preview: "3 new content items moved to review queue.",
    author: "ContentBot",
    timestamp: now - 2.5 * 60 * 60 * 1000,
  },
  {
    id: "d5",
    channel: "#general",
    server: "OpenClaw HQ",
    preview: "Weekly standup scheduled for tomorrow at 10:00 UTC.",
    author: "Scheduler",
    timestamp: now - 4 * 60 * 60 * 1000,
  },
  {
    id: "d6",
    channel: "#dev",
    server: "OpenClaw HQ",
    preview: "Database migration completed. Schema v2.4 is now live.",
    author: "MigrationBot",
    timestamp: now - 8 * 60 * 60 * 1000,
  },
];

const telegramMessages = [
  {
    id: "t1",
    sender: "Alex",
    preview: "Revenue report looks great. MRR up 12% this month.",
    timestamp: now - 18 * 60 * 1000,
  },
  {
    id: "t2",
    sender: "Agent Alpha",
    preview: "Completed daily knowledge sync. 47 new entries processed.",
    timestamp: now - 45 * 60 * 1000,
  },
  {
    id: "t3",
    sender: "Sarah",
    preview: "Client meeting rescheduled to Thursday. Updated CRM.",
    timestamp: now - 1.8 * 60 * 60 * 1000,
  },
  {
    id: "t4",
    sender: "Agent Beta",
    preview: "Content pipeline: 2 articles approved, 1 needs revision.",
    timestamp: now - 3 * 60 * 60 * 1000,
  },
  {
    id: "t5",
    sender: "DevOps",
    preview: "SSL certificates renewed. Valid for 90 days.",
    timestamp: now - 5 * 60 * 60 * 1000,
  },
  {
    id: "t6",
    sender: "Alex",
    preview: "New client onboarding started for Acme Corp.",
    timestamp: now - 12 * 60 * 60 * 1000,
  },
  {
    id: "t7",
    sender: "Agent Alpha",
    preview: "Nightly backup complete. 2.4GB compressed.",
    timestamp: now - 18 * 60 * 60 * 1000,
  },
];

const notificationTypeIcon: Record<string, typeof Bell> = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  alert: Bell,
};

const notificationTypeVariant: Record<string, "default" | "success" | "warning" | "destructive" | "muted"> = {
  info: "default",
  success: "success",
  warning: "warning",
  alert: "destructive",
};

const notifications = [
  {
    id: "n1",
    type: "success",
    title: "Deployment Complete",
    description: "v2.4.1 deployed to production successfully.",
    timestamp: now - 8 * 60 * 1000,
    read: false,
  },
  {
    id: "n2",
    type: "info",
    title: "Scheduled Maintenance",
    description: "Database maintenance window: Feb 15, 02:00-04:00 UTC.",
    timestamp: now - 25 * 60 * 1000,
    read: false,
  },
  {
    id: "n3",
    type: "warning",
    title: "Rate Limit Approaching",
    description: "OpenAI API at 82% of daily limit. Consider throttling.",
    timestamp: now - 1.5 * 60 * 60 * 1000,
    read: true,
  },
  {
    id: "n4",
    type: "success",
    title: "Memory Sync Complete",
    description: "All agent memory stores synchronized.",
    timestamp: now - 3 * 60 * 60 * 1000,
    read: true,
  },
  {
    id: "n5",
    type: "alert",
    title: "Failed Health Check",
    description: "Webhook endpoint returned 503 twice. Monitoring.",
    timestamp: now - 6 * 60 * 60 * 1000,
    read: true,
  },
  {
    id: "n6",
    type: "info",
    title: "New Client Lead",
    description: "Inbound from website contact form. Auto-routed to CRM.",
    timestamp: now - 10 * 60 * 60 * 1000,
    read: true,
  },
  {
    id: "n7",
    type: "success",
    title: "Content Published",
    description: "Blog post 'AI Agent Orchestration' is now live.",
    timestamp: now - 16 * 60 * 60 * 1000,
    read: true,
  },
  {
    id: "n8",
    type: "warning",
    title: "Disk Usage High",
    description: "Primary volume at 78% capacity. Consider cleanup.",
    timestamp: now - 22 * 60 * 60 * 1000,
    read: true,
  },
];

export function CommsView() {
  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
          مركز التواصل
        </h1>
        <p className="text-[11px] sm:text-xs text-white/40 mt-0.5">
          تدفقات الرسائل والإشعارات عبر المنصات
        </p>
      </div>

      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4"
      >
        {/* Discord Digest */}
        <motion.div variants={fadeUp}>
          <GlassCard index={0} padding="md">
            <div className="flex items-center gap-2 mb-4">
              <Hash className="w-3.5 h-3.5 text-white/40" />
              <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider flex-1">
                ملخص ديسكورد
              </h2>
              <Badge variant="muted" size="sm">
                {discordMessages.length}
              </Badge>
            </div>

            <div className="space-y-0.5">
              {discordMessages.map((msg, i) => (
                <div
                  key={msg.id}
                  className={cn(
                    "flex items-start gap-2.5 py-2 px-2 rounded-[10px] transition-colors",
                    "hover:bg-white/[0.02] cursor-default group"
                  )}
                >
                  <div className="w-5 h-5 rounded-md bg-white/[0.04] flex items-center justify-center shrink-0 mt-0.5">
                    <Hash className="w-2.5 h-2.5 text-white/25" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-medium text-accent/60">
                        {msg.channel}
                      </span>
                      <span className="text-[10px] text-white/15">
                        {msg.author}
                      </span>
                    </div>
                    <p className="text-[11px] text-foreground/60 leading-relaxed mt-0.5 line-clamp-2">
                      {msg.preview}
                    </p>
                    <span className="text-[10px] text-white/15 mt-0.5 block">
                      {formatRelativeTime(msg.timestamp)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* Telegram Messages */}
        <motion.div variants={fadeUp}>
          <GlassCard index={1} padding="md">
            <div className="flex items-center gap-2 mb-4">
              <Send className="w-3.5 h-3.5 text-white/40" />
              <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider flex-1">
                تيليجرام
              </h2>
              <Badge variant="accent" size="sm">
                {telegramMessages.length}
              </Badge>
            </div>

            <div className="space-y-0.5">
              {telegramMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="flex items-start gap-2.5 py-2 px-2 rounded-[10px] hover:bg-white/[0.02] transition-colors cursor-default"
                >
                  <div className="w-5 h-5 rounded-full bg-accent/10 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-[9px] font-semibold text-accent/70">
                      {msg.sender.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-medium text-foreground/70">
                        {msg.sender}
                      </span>
                      <span className="text-[10px] text-white/15">
                        {formatRelativeTime(msg.timestamp)}
                      </span>
                    </div>
                    <p className="text-[11px] text-foreground/50 leading-relaxed mt-0.5 line-clamp-2">
                      {msg.preview}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>

        {/* Notification History */}
        <motion.div variants={fadeUp}>
          <GlassCard index={2} padding="md">
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-3.5 h-3.5 text-white/40" />
              <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider flex-1">
                الإشعارات
              </h2>
              <Badge variant="warning" size="sm">
                {notifications.filter((n) => !n.read).length} جديد
              </Badge>
            </div>

            <div className="space-y-0.5">
              {notifications.map((notif) => {
                const TypeIcon = notificationTypeIcon[notif.type] || Bell;
                const variant = notificationTypeVariant[notif.type] || "muted";

                return (
                  <div
                    key={notif.id}
                    className={cn(
                      "flex items-start gap-2.5 py-2 px-2 rounded-[10px] transition-colors",
                      "hover:bg-white/[0.02] cursor-default"
                    )}
                  >
                    <div
                      className={cn(
                        "w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5",
                        variant === "success" && "bg-success/10",
                        variant === "warning" && "bg-warning/10",
                        variant === "destructive" && "bg-destructive/10",
                        variant === "default" && "bg-primary/10"
                      )}
                    >
                      <TypeIcon
                        className={cn(
                          "w-2.5 h-2.5",
                          variant === "success" && "text-success/70",
                          variant === "warning" && "text-warning/70",
                          variant === "destructive" && "text-destructive/70",
                          variant === "default" && "text-primary/70"
                        )}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-medium text-foreground/70 flex-1 truncate">
                          {notif.title}
                        </span>
                        {!notif.read && (
                          <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                        )}
                      </div>
                      <p className="text-[11px] text-foreground/40 leading-relaxed mt-0.5 line-clamp-2">
                        {notif.description}
                      </p>
                      <span className="text-[10px] text-white/15 mt-0.5 block">
                        {formatRelativeTime(notif.timestamp)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </motion.div>
      </motion.div>
    </div>
  );
}
