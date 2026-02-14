"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, X, FileText, Shield, Users, Activity } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { StatusDot } from "@/components/ui/status-dot";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useApi } from "@/hooks/use-api";
import { cn } from "@/lib/utils";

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

interface Agent {
  id: string;
  name: string;
  role: string;
  status: string;
  level: string;
  model: string;
}

interface AgentsData {
  agents: Agent[];
}

interface AgentDetail {
  id: string;
  name: string;
  role: string;
  soul: string;
  rules: string;
  subAgents: { id: string; name: string; role: string }[];
  recentOutputs: { id: string; content: string; timestamp: string }[];
}

const levelVariant = (level: string) => {
  switch (level) {
    case "L1":
      return "muted" as const;
    case "L2":
      return "default" as const;
    case "L3":
      return "accent" as const;
    case "L4":
      return "warning" as const;
    default:
      return "muted" as const;
  }
};

export function AgentsView() {
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  const { data, loading, error } = useApi<AgentsData>("/api/agents", {
    refreshInterval: 15000,
  });

  const agentList = data?.agents ?? [];
  const totalAgents = agentList.length;
  const activeAgents = agentList.filter((a) => a.status === "active").length;
  const inactiveAgents = totalAgents - activeAgents;

  const agentDetail = useApi<AgentDetail>(
    selectedAgentId ? `/api/agents/${selectedAgentId}` : "",
    { refreshInterval: 0 }
  );

  const handleSelect = useCallback(
    (id: string) => {
      setSelectedAgentId((prev) => (prev === id ? null : id));
    },
    []
  );

  return (
    <div className="space-y-4">
      {/* Agent Stats */}
      {data && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div className="flex items-center gap-1.5">
            <Bot className="w-3.5 h-3.5 text-white/30" />
            <span className="text-[12px] font-medium text-white/60">
              {totalAgents} وكيل
            </span>
          </div>
          <div className="w-px h-3 bg-white/[0.06]" />
          <div className="flex items-center gap-1">
            <StatusDot status="up" size="sm" />
            <span className="text-[11px] text-white/40">{activeAgents} نشط</span>
          </div>
          <div className="flex items-center gap-1">
            <StatusDot status="down" size="sm" />
            <span className="text-[11px] text-white/40">{inactiveAgents} غير نشط</span>
          </div>
        </motion.div>
      )}

      {/* Agent Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : error ? (
        <EmptyState title="فشل تحميل الوكلاء" />
      ) : !data?.agents?.length ? (
        <EmptyState title="لا يوجد وكلاء مُعدّون" />
      ) : (
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4"
        >
          {data.agents.map((agent, i) => (
            <motion.div key={agent.id} variants={fadeUp}>
              <div
                onClick={() => handleSelect(agent.id)}
                className="cursor-pointer"
              >
                <GlassCard index={i} hoverable padding="md">
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between">
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-white/85 truncate">
                          {agent.name}
                        </h3>
                        <p className="text-xs text-white/40 truncate mt-0.5">
                          {agent.role}
                        </p>
                      </div>
                      <StatusDot status={agent.status} pulse size="md" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="muted" size="sm">
                        {agent.model}
                      </Badge>
                      <Badge variant={levelVariant(agent.level)} size="sm">
                        {agent.level}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <StatusDot status={agent.status} size="sm" />
                      <span className="text-[10px] text-white/35 capitalize">
                        {agent.status}
                      </span>
                    </div>
                  </div>
                </GlassCard>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Agent Detail Panel */}
      <AnimatePresence>
        {selectedAgentId && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const }}
            className="overflow-hidden"
          >
            <GlassCard index={0} padding="lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-white/80">
                  تفاصيل الوكيل
                  {agentDetail.data?.name && (
                    <span className="text-white/40 ms-2">
                      / {agentDetail.data.name}
                    </span>
                  )}
                </h3>
                <button
                  onClick={() => setSelectedAgentId(null)}
                  className="p-1 rounded-md hover:bg-white/[0.04] transition-colors"
                >
                  <X className="w-3.5 h-3.5 text-white/30" />
                </button>
              </div>

              {agentDetail.loading ? (
                <div className="space-y-4">
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-24 w-full" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ) : agentDetail.error ? (
                <EmptyState title="فشل تحميل تفاصيل الوكيل" />
              ) : !agentDetail.data ? (
                <EmptyState title="لا توجد بيانات تفصيلية" />
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {/* SOUL */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <FileText className="w-3 h-3 text-white/30" />
                      <h4 className="text-[11px] font-medium text-white/50 uppercase tracking-wider">
                        الروح
                      </h4>
                    </div>
                    <div className="bg-white/[0.02] rounded-xl border border-white/[0.04] p-3 max-h-[200px] overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
                      <pre className="text-[11px] font-mono text-white/50 whitespace-pre-wrap leading-relaxed break-words">
                        {agentDetail.data.soul || "لم يتم تعريف الروح"}
                      </pre>
                    </div>
                  </div>

                  {/* RULES */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <Shield className="w-3 h-3 text-white/30" />
                      <h4 className="text-[11px] font-medium text-white/50 uppercase tracking-wider">
                        القواعد
                      </h4>
                    </div>
                    <div className="bg-white/[0.02] rounded-xl border border-white/[0.04] p-3 max-h-[200px] overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
                      <pre className="text-[11px] font-mono text-white/50 whitespace-pre-wrap leading-relaxed break-words">
                        {agentDetail.data.rules || "لم يتم تعريف قواعد"}
                      </pre>
                    </div>
                  </div>

                  {/* Sub-Agents */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <Users className="w-3 h-3 text-white/30" />
                      <h4 className="text-[11px] font-medium text-white/50 uppercase tracking-wider">
                        الوكلاء الفرعيون
                      </h4>
                      {agentDetail.data.subAgents?.length > 0 && (
                        <Badge variant="muted" size="sm">
                          {agentDetail.data.subAgents.length}
                        </Badge>
                      )}
                    </div>
                    {!agentDetail.data.subAgents?.length ? (
                      <p className="text-[11px] text-white/25">لا يوجد وكلاء فرعيون</p>
                    ) : (
                      <div className="space-y-1">
                        {agentDetail.data.subAgents.map((sub) => (
                          <div
                            key={sub.id}
                            className="flex items-center gap-2 py-1.5 px-2 rounded-lg bg-white/[0.015]"
                          >
                            <Bot className="w-2.5 h-2.5 text-white/20" />
                            <span className="text-[11px] text-white/60 font-medium">
                              {sub.name}
                            </span>
                            <span className="text-[10px] text-white/25">{sub.role}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Recent Outputs */}
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <Activity className="w-3 h-3 text-white/30" />
                      <h4 className="text-[11px] font-medium text-white/50 uppercase tracking-wider">
                        المخرجات الأخيرة
                      </h4>
                    </div>
                    {!agentDetail.data.recentOutputs?.length ? (
                      <p className="text-[11px] text-white/25">لا توجد مخرجات حديثة</p>
                    ) : (
                      <div className="space-y-1.5 max-h-[200px] overflow-y-auto scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10">
                        {agentDetail.data.recentOutputs.map((output) => (
                          <div
                            key={output.id}
                            className="py-1.5 px-2 rounded-lg bg-white/[0.015] border border-white/[0.03]"
                          >
                            <span className="text-[9px] text-white/20 font-mono block mb-0.5">
                              {output.timestamp}
                            </span>
                            <p className="text-[11px] text-white/50 line-clamp-2">
                              {output.content}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
