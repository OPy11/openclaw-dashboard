"use client";

import { motion } from "framer-motion";
import { Activity, Server, Bot, Clock, DollarSign, FileText, Zap, Users, Timer, ArrowUpRight } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { StatusDot } from "@/components/ui/status-dot";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useApi } from "@/hooks/use-api";
import { cn, formatRelativeTime, formatCurrency, truncate } from "@/lib/utils";

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const } },
};

/* ---- Types matching actual API responses ---- */

interface ServerInfo {
  name: string;
  host: string;
  status: string;
  port: number;
  lastCheck: number;
}

interface SystemStateData {
  servers: ServerInfo[];
  branches: { repo: string; branch: string; ahead: number; behind: number }[];
}

interface AgentInfo {
  id: string;
  name: string;
  role: string;
  status: string;
  level: string;
  model: string;
}

interface AgentsData {
  agents: AgentInfo[];
}

interface CronJob {
  name: string;
  schedule: string;
  lastStatus: string;
  consecutiveErrors: number;
  lastRun: number;
  enabled: boolean;
}

interface CronHealthData {
  crons: CronJob[];
}

interface RevenueData {
  currentMRR: number;
  monthlyBurn: number;
  net: number;
  runway: number;
  lastUpdated: number;
  sources: { name: string; amount: number; type: string }[];
}

interface ContentPipelineData {
  stages: {
    draft: { title: string }[];
    review: { title: string }[];
    approved: { title: string }[];
    published: { title: string }[];
  };
  counts: {
    draft: number;
    review: number;
    approved: number;
    published: number;
  };
}

export function DashboardOverview() {
  const systemState = useApi<SystemStateData>("/api/system-state", { refreshInterval: 15000 });
  const agents = useApi<AgentsData>("/api/agents", { refreshInterval: 15000 });
  const cronHealth = useApi<CronHealthData>("/api/cron-health", { refreshInterval: 15000 });
  const revenue = useApi<RevenueData>("/api/revenue", { refreshInterval: 15000 });
  const content = useApi<ContentPipelineData>("/api/content-pipeline", { refreshInterval: 15000 });

  const agentList = agents.data?.agents ?? [];
  const activeAgents = agentList.filter((a) => a.status === "active").length;
  const inactiveAgents = agentList.length - activeAgents;
  const cronList = cronHealth.data?.crons ?? [];
  const counts = content.data?.counts;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
            مركز القيادة
          </h1>
          <p className="text-[11px] sm:text-xs text-white/40 mt-0.5">
            نظرة عامة على النظام
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.06]">
            <StatusDot status="up" pulse size="sm" />
            <span className="text-[10px] font-medium tracking-wider text-white/50 uppercase">
              تحديث تلقائي ١٥ث
            </span>
          </div>
        </div>
      </div>

      {/* Grid */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4"
      >
        {/* System Health */}
        <motion.div variants={fadeUp}>
          <GlassCard index={0} padding="md">
            <div className="flex items-center gap-2 mb-3">
              <Server className="w-3.5 h-3.5 text-white/40" />
              <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider">
                صحة النظام
              </h2>
            </div>
            {systemState.loading ? (
              <div className="space-y-2.5">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-6 w-full" />
                ))}
              </div>
            ) : systemState.error ? (
              <EmptyState title="فشل تحميل صحة النظام" />
            ) : !systemState.data?.servers?.length ? (
              <EmptyState title="لا توجد خوادم" />
            ) : (
              <div className="space-y-1.5">
                {systemState.data.servers.map((server) => (
                  <div
                    key={server.name}
                    className="flex items-center gap-2.5 py-1.5 px-2 rounded-lg hover:bg-white/[0.02] transition-colors"
                  >
                    <StatusDot status={server.status} pulse size="sm" />
                    <span className="text-[12px] font-medium text-white/80 flex-1 truncate">
                      {server.name}
                    </span>
                    <span className="text-[10px] font-mono text-white/30">
                      :{server.port}
                    </span>
                    <span className="text-[10px] text-white/25">
                      {formatRelativeTime(server.lastCheck)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </motion.div>

        {/* Agent Status */}
        <motion.div variants={fadeUp}>
          <GlassCard index={1} padding="md">
            <div className="flex items-center gap-2 mb-3">
              <Bot className="w-3.5 h-3.5 text-white/40" />
              <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider">
                حالة الوكلاء
              </h2>
            </div>
            {agents.loading ? (
              <div className="space-y-2">
                <Skeleton className="h-10 w-24" />
                <Skeleton className="h-5 w-full" />
              </div>
            ) : agents.error ? (
              <EmptyState title="فشل تحميل الوكلاء" />
            ) : (
              <>
                <div className="text-3xl font-semibold tracking-tight text-white mb-3">
                  {agentList.length}
                </div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex items-center gap-1.5">
                    <StatusDot status="up" size="sm" />
                    <span className="text-[11px] text-white/50">
                      {activeAgents} نشط
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <StatusDot status="down" size="sm" />
                    <span className="text-[11px] text-white/50">
                      {inactiveAgents} غير نشط
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {["L1", "L2", "L3", "L4"].map((level) => {
                    const count = agentList.filter((a) => a.level === level).length;
                    if (count === 0) return null;
                    return (
                      <Badge
                        key={level}
                        variant={level === "L1" ? "muted" : level === "L2" ? "default" : level === "L3" ? "accent" : "warning"}
                        size="sm"
                      >
                        {level}: {count}
                      </Badge>
                    );
                  })}
                </div>
              </>
            )}
          </GlassCard>
        </motion.div>

        {/* Cron Health */}
        <motion.div variants={fadeUp}>
          <GlassCard index={2} padding="md">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-3.5 h-3.5 text-white/40" />
              <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider">
                صحة المهام المجدولة
              </h2>
            </div>
            {cronHealth.loading ? (
              <div className="space-y-2">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-5 w-full" />
                ))}
              </div>
            ) : cronHealth.error ? (
              <EmptyState title="فشل تحميل صحة المهام" />
            ) : !cronList.length ? (
              <EmptyState title="لا توجد مهام مجدولة" />
            ) : (
              <div className="space-y-0.5">
                {cronList.map((job, i) => (
                  <div
                    key={job.name}
                    className={cn(
                      "flex items-center gap-2 py-1.5 px-1.5 rounded-md text-[11px]",
                      i % 2 === 0 ? "bg-white/[0.015]" : ""
                    )}
                  >
                    <StatusDot status={job.lastStatus} size="sm" />
                    <span className="text-white/70 flex-1 truncate min-w-0">
                      {truncate(job.name, 18)}
                    </span>
                    <span className="font-mono text-[10px] text-white/25 shrink-0">
                      {job.schedule}
                    </span>
                    <span
                      className={cn(
                        "text-[10px] font-medium tabular-nums shrink-0 w-6 text-end",
                        job.consecutiveErrors > 0 ? "text-red-400/80" : "text-white/20"
                      )}
                    >
                      {job.consecutiveErrors}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </motion.div>

        {/* Revenue Tracker */}
        <motion.div variants={fadeUp}>
          <GlassCard index={3} padding="md">
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="w-3.5 h-3.5 text-white/40" />
              <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider">
                متابعة الإيرادات
              </h2>
            </div>
            {revenue.loading ? (
              <div className="space-y-2">
                <Skeleton className="h-10 w-32" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : revenue.error ? (
              <EmptyState title="فشل تحميل الإيرادات" />
            ) : (
              <>
                <div className="text-3xl font-semibold tracking-tight text-white mb-4">
                  {formatCurrency(revenue.data?.currentMRR ?? 0)}
                  <span className="text-[10px] font-normal text-white/30 ms-1.5">الإيراد الشهري</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <p className="text-[10px] text-white/35 mb-0.5">معدل الإنفاق</p>
                    <p className="text-[13px] font-medium text-red-400/80">
                      {formatCurrency(revenue.data?.monthlyBurn ?? 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-white/35 mb-0.5">الصافي</p>
                    <p
                      className={cn(
                        "text-[13px] font-medium",
                        (revenue.data?.net ?? 0) >= 0 ? "text-emerald-400/80" : "text-red-400/80"
                      )}
                    >
                      {(revenue.data?.net ?? 0) >= 0 ? "+" : ""}
                      {formatCurrency(revenue.data?.net ?? 0)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-white/35 mb-0.5">المدرج</p>
                    <p className="text-[13px] font-medium text-white/70">
                      {revenue.data?.runway ?? 0}
                      <span className="text-[10px] text-white/30 ms-0.5">شهر</span>
                    </p>
                  </div>
                </div>
              </>
            )}
          </GlassCard>
        </motion.div>

        {/* Content Pipeline */}
        <motion.div variants={fadeUp}>
          <GlassCard index={4} padding="md">
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-3.5 h-3.5 text-white/40" />
              <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider">
                خط إنتاج المحتوى
              </h2>
            </div>
            {content.loading ? (
              <div className="flex gap-3">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-14 flex-1" />
                ))}
              </div>
            ) : content.error ? (
              <EmptyState title="فشل تحميل خط الإنتاج" />
            ) : (
              <div className="flex items-stretch gap-2">
                {[
                  { label: "مسودة", value: counts?.draft ?? 0, color: "text-white/50" },
                  { label: "مراجعة", value: counts?.review ?? 0, color: "text-amber-400/70" },
                  { label: "معتمد", value: counts?.approved ?? 0, color: "text-cyan-400/70" },
                  { label: "منشور", value: counts?.published ?? 0, color: "text-emerald-400/70" },
                ].map((stage) => (
                  <div
                    key={stage.label}
                    className="flex-1 text-center py-2.5 px-1 rounded-xl bg-white/[0.02]"
                  >
                    <div className={cn("text-xl font-semibold tabular-nums", stage.color)}>
                      {stage.value}
                    </div>
                    <div className="text-[10px] text-white/30 mt-0.5">{stage.label}</div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </motion.div>

        {/* Quick Stats */}
        <motion.div variants={fadeUp}>
          <GlassCard index={5} padding="md">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-3.5 h-3.5 text-white/40" />
              <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider">
                إحصائيات سريعة
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                {
                  label: "إجمالي المهام",
                  value: cronList.length || "--",
                  icon: Activity,
                },
                {
                  label: "بانتظار الموافقة",
                  value: counts?.review ?? "--",
                  icon: Timer,
                },
                {
                  label: "جلسات نشطة",
                  value: activeAgents || "--",
                  icon: Users,
                },
                {
                  label: "وقت التشغيل",
                  value: "99.9%",
                  icon: ArrowUpRight,
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="flex flex-col items-start py-2.5 px-3 rounded-xl bg-white/[0.02]"
                >
                  <stat.icon className="w-3 h-3 text-white/25 mb-1.5" />
                  <div className="text-lg font-semibold text-white tabular-nums">
                    {stat.value}
                  </div>
                  <div className="text-[10px] text-white/30">{stat.label}</div>
                </div>
              ))}
            </div>
          </GlassCard>
        </motion.div>
      </motion.div>
    </div>
  );
}
