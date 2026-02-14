"use client";

import { motion } from "framer-motion";
import { Server, GitBranch, Eye, Flag, ArrowUp, ArrowDown } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { StatusDot } from "@/components/ui/status-dot";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useApi } from "@/hooks/use-api";
import { cn, formatRelativeTime, truncate } from "@/lib/utils";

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

interface ServerInfo {
  name: string;
  status: string;
  host: string;
  port: number;
  lastCheck: number;
}

interface BranchInfo {
  repo: string;
  branch: string;
  ahead: number;
  behind: number;
}

interface SystemState {
  servers: ServerInfo[];
  branches: BranchInfo[];
}

interface Observation {
  id: string;
  timestamp: string;
  content: string;
  category?: string;
}

interface ObservationsData {
  observations: Observation[];
}

interface PrioritiesData {
  content: string;
  priorities: string[];
}

export function OpsView() {
  const systemState = useApi<SystemState>("/api/system-state", { refreshInterval: 15000 });
  const observations = useApi<ObservationsData>("/api/observations", { refreshInterval: 30000 });
  const priorities = useApi<PrioritiesData>("/api/priorities", { refreshInterval: 60000 });

  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4"
    >
      {/* Left Column */}
      <div className="space-y-3 sm:space-y-4">
        {/* صحة الخوادم Table */}
        <motion.div variants={fadeUp}>
          <GlassCard index={0} padding="md">
            <div className="flex items-center gap-2 mb-4">
              <Server className="w-3.5 h-3.5 text-white/40" />
              <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider">
                صحة الخوادم
              </h2>
              {systemState.data?.servers && (
                <Badge variant="muted" size="sm">
                  {systemState.data.servers.length}
                </Badge>
              )}
            </div>
            {systemState.loading ? (
              <div className="space-y-2">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-7 w-full" />
                ))}
              </div>
            ) : systemState.error ? (
              <EmptyState title="فشل تحميل صحة الخوادم" />
            ) : !systemState.data?.servers?.length ? (
              <EmptyState title="لا توجد خوادم" />
            ) : (
              <div className="overflow-x-auto -mx-1">
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className="text-white/30 text-[10px] uppercase tracking-wider">
                      <th className="text-start py-1.5 px-2 font-medium">الحالة</th>
                      <th className="text-start py-1.5 px-2 font-medium">الخدمة</th>
                      <th className="text-start py-1.5 px-2 font-medium">المضيف</th>
                      <th className="text-start py-1.5 px-2 font-medium">المنفذ</th>
                      <th className="text-end py-1.5 px-2 font-medium">آخر فحص</th>
                    </tr>
                  </thead>
                  <tbody>
                    {systemState.data.servers.map((server, i) => (
                      <tr
                        key={server.name}
                        className={cn(
                          "border-t border-white/[0.03] hover:bg-white/[0.02] transition-colors",
                          i % 2 === 0 ? "bg-white/[0.01]" : ""
                        )}
                      >
                        <td className="py-2 px-2">
                          <StatusDot status={server.status} pulse size="sm" />
                        </td>
                        <td className="py-2 px-2 text-white/80 font-medium">
                          {server.name}
                        </td>
                        <td className="py-2 px-2 text-white/40 font-mono text-[10px]">
                          {server.host}
                        </td>
                        <td className="py-2 px-2 text-white/40 font-mono text-[10px]">
                          {server.port}
                        </td>
                        <td className="py-2 px-2 text-white/25 text-end">
                          {formatRelativeTime(server.lastCheck)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </motion.div>

        {/* حالة الفروع */}
        <motion.div variants={fadeUp}>
          <GlassCard index={1} padding="md">
            <div className="flex items-center gap-2 mb-4">
              <GitBranch className="w-3.5 h-3.5 text-white/40" />
              <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider">
                حالة الفروع
              </h2>
            </div>
            {systemState.loading ? (
              <div className="space-y-2">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : !systemState.data?.branches?.length ? (
              <EmptyState title="لا توجد بيانات فروع" />
            ) : (
              <div className="space-y-1.5">
                {systemState.data.branches.map((branch) => (
                  <div
                    key={`${branch.repo}-${branch.branch}`}
                    className="flex items-center gap-2.5 py-2 px-2.5 rounded-lg hover:bg-white/[0.02] transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="text-[11px] text-white/70 font-medium truncate">
                        {branch.repo}
                      </div>
                      <div className="text-[10px] font-mono text-white/30 truncate">
                        {branch.branch}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {branch.ahead > 0 && (
                        <div className="flex items-center gap-0.5 text-[10px] text-emerald-400/70">
                          <ArrowUp className="w-2.5 h-2.5" />
                          {branch.ahead}
                        </div>
                      )}
                      {branch.behind > 0 && (
                        <div className="flex items-center gap-0.5 text-[10px] text-amber-400/70">
                          <ArrowDown className="w-2.5 h-2.5" />
                          {branch.behind}
                        </div>
                      )}
                      {branch.ahead === 0 && branch.behind === 0 && (
                        <span className="text-[10px] text-white/20">متزامن</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </motion.div>
      </div>

      {/* Right Column */}
      <div className="space-y-3 sm:space-y-4">
        {/* سجل الملاحظات */}
        <motion.div variants={fadeUp}>
          <GlassCard index={2} padding="md">
            <div className="flex items-center gap-2 mb-4">
              <Eye className="w-3.5 h-3.5 text-white/40" />
              <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider">
                سجل الملاحظات
              </h2>
            </div>
            {observations.loading ? (
              <div className="space-y-3">
                {[0, 1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : observations.error ? (
              <EmptyState title="فشل تحميل الملاحظات" />
            ) : !observations.data?.observations?.length ? (
              <EmptyState title="لا توجد ملاحظات بعد" />
            ) : (
              <div className="max-h-[400px] overflow-y-auto space-y-2 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
                {observations.data.observations.map((obs) => (
                  <div
                    key={obs.id}
                    className="py-2 px-2.5 rounded-lg bg-white/[0.015] border border-white/[0.03]"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] text-white/25 font-mono">
                        {formatRelativeTime(new Date(obs.timestamp).getTime())}
                      </span>
                      {obs.category && (
                        <Badge variant="muted" size="sm">
                          {obs.category}
                        </Badge>
                      )}
                    </div>
                    <p className="text-[11px] text-white/60 leading-relaxed">
                      {obs.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </motion.div>

        {/* أولويات النظام */}
        <motion.div variants={fadeUp}>
          <GlassCard index={3} padding="md">
            <div className="flex items-center gap-2 mb-4">
              <Flag className="w-3.5 h-3.5 text-white/40" />
              <h2 className="text-xs font-medium text-white/60 uppercase tracking-wider">
                أولويات النظام
              </h2>
            </div>
            {priorities.loading ? (
              <div className="space-y-2">
                {[0, 1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-4 w-full" />
                ))}
              </div>
            ) : priorities.error ? (
              <EmptyState title="فشل تحميل الأولويات" />
            ) : !priorities.data?.content ? (
              <EmptyState title="لم يتم تعيين أولويات" />
            ) : (
              <div className="max-h-[350px] overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
                <pre className="text-[11px] font-mono text-white/50 leading-relaxed whitespace-pre-wrap break-words">
                  {priorities.data.content}
                </pre>
              </div>
            )}
          </GlassCard>
        </motion.div>
      </div>
    </motion.div>
  );
}
