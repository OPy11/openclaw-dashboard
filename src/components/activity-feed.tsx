"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { CheckCircle, Info, AlertTriangle, XCircle, Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { cn, formatRelativeTime } from "@/lib/utils";

/* ---------- Types ---------- */

interface ActivityItem {
  type: string;
  title: string;
  description: string;
  timestamp: number;
  source: string;
  severity: string;
  metadata?: Record<string, unknown>;
}

/* ---------- Sample data ---------- */

const sampleActivities: ActivityItem[] = [
  { type: "agent", title: "Agent completed content review", description: "Reviewed 3 draft posts for Twitter", timestamp: Date.now() - 300000, source: "agent", severity: "success" },
  { type: "cron", title: "Daily report generated", description: "Morning briefing compiled successfully", timestamp: Date.now() - 1800000, source: "cron", severity: "info" },
  { type: "system", title: "Memory sync completed", description: "Synced 24 knowledge files", timestamp: Date.now() - 3600000, source: "system", severity: "info" },
  { type: "user", title: "Manual task approved", description: "Approved: Update landing page copy", timestamp: Date.now() - 7200000, source: "user", severity: "success" },
  { type: "agent", title: "Sub-agent spawned", description: "Research agent started for market analysis", timestamp: Date.now() - 10800000, source: "agent", severity: "info" },
  { type: "system", title: "High memory usage detected", description: "Node process at 89% memory", timestamp: Date.now() - 14400000, source: "system", severity: "warning" },
  { type: "cron", title: "Backup failed", description: "Database backup timed out after 30s", timestamp: Date.now() - 18000000, source: "cron", severity: "error" },
];

/* ---------- Helpers ---------- */

const severityIcon: Record<string, React.ElementType> = {
  success: CheckCircle,
  info: Info,
  warning: AlertTriangle,
  error: XCircle,
};

const severityColor: Record<string, string> = {
  success: "text-success",
  info: "text-primary",
  warning: "text-warning",
  error: "text-destructive",
};

const severityBorder: Record<string, string> = {
  success: "border-s-success/30",
  info: "border-s-primary/30",
  warning: "border-s-warning/30",
  error: "border-s-destructive/30",
};

const sourceBadgeVariant = (s: string): "default" | "accent" | "muted" | "warning" => {
  if (s === "agent") return "accent";
  if (s === "cron") return "warning";
  if (s === "user") return "default";
  return "muted";
};

/* ---------- Stagger ---------- */

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const fadeIn = {
  hidden: { opacity: 0, x: -8 },
  show: { opacity: 1, x: 0, transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] as const } },
};

/* ---------- Component ---------- */

interface ActivityFeedProps {
  limit?: number;
  showHeader?: boolean;
  className?: string;
}

export function ActivityFeed({ limit, showHeader = true, className }: ActivityFeedProps) {
  const activities: ActivityItem[] = useMemo(() => {
    const sorted = [...sampleActivities].sort((a, b) => b.timestamp - a.timestamp);
    return limit ? sorted.slice(0, limit) : sorted;
  }, [limit]);

  if (!activities.length) {
    return (
      <EmptyState
        icon={<Activity className="w-4 h-4" />}
        title="لا يوجد نشاط حديث"
        description="ستظهر أحداث النشاط هنا عند حدوثها."
      />
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      {showHeader && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-white/40" />
            <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider">
              سجل النشاط
            </h2>
          </div>
          <span className="text-[10px] text-white/25">
            {activities.length} حدث
          </span>
        </div>
      )}

      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="space-y-0"
      >
        {activities.map((activity, i) => {
          const Icon = severityIcon[activity.severity] || Info;
          const iconColor = severityColor[activity.severity] || "text-white/40";
          const borderColor = severityBorder[activity.severity] || "border-s-white/10";

          return (
            <motion.div key={`${activity.title}-${activity.timestamp}-${i}`} variants={fadeIn}>
              <div
                className={cn(
                  "flex items-start gap-3 py-2.5 px-3 border-s-2 border-b border-b-white/[0.03]",
                  "hover:bg-white/[0.015] transition-colors duration-150",
                  borderColor,
                  i === 0 && "rounded-t-lg",
                  i === activities.length - 1 && "rounded-b-lg border-b-0"
                )}
              >
                {/* Icon */}
                <Icon className={cn("w-3.5 h-3.5 shrink-0 mt-0.5", iconColor)} />

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[12px] font-medium text-white/75 leading-snug">
                      {activity.title}
                    </p>
                    <span className="text-[10px] text-white/20 shrink-0 tabular-nums">
                      {formatRelativeTime(activity.timestamp)}
                    </span>
                  </div>
                  <p className="text-[11px] text-white/35 leading-relaxed mt-0.5">
                    {activity.description}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <Badge variant={sourceBadgeVariant(activity.source)} size="sm">
                      {activity.source}
                    </Badge>
                    <Badge variant="muted" size="sm">
                      {activity.type}
                    </Badge>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}

/* ---------- Skeleton ---------- */

export function ActivityFeedSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-1">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-start gap-3 py-2.5 px-3 border-s-2 border-s-white/[0.04] border-b border-b-white/[0.03]">
          <Skeleton className="h-3.5 w-3.5 rounded-full shrink-0" />
          <div className="flex-1 space-y-1.5">
            <Skeleton className="h-3 w-3/4" />
            <Skeleton className="h-2.5 w-1/2" />
            <div className="flex gap-1.5">
              <Skeleton className="h-4 w-12 rounded-full" />
              <Skeleton className="h-4 w-10 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
