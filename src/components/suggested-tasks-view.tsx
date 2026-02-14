"use client";

import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, Filter } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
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

const CATEGORIES = [
  { id: "revenue", label: "الإيرادات", emoji: "\ud83d\udcb0" },
  { id: "product", label: "المنتج", emoji: "\ud83d\udee0\ufe0f" },
  { id: "community", label: "المجتمع", emoji: "\ud83d\udc65" },
  { id: "content", label: "المحتوى", emoji: "\u270d\ufe0f" },
  { id: "operations", label: "العمليات", emoji: "\u2699\ufe0f" },
  { id: "clients", label: "العملاء", emoji: "\ud83e\udd1d" },
  { id: "trading", label: "التداول", emoji: "\ud83d\udcca" },
  { id: "brand", label: "العلامة التجارية", emoji: "\ud83c\udfa8" },
] as const;

const STATUS_FILTERS = ["all", "pending", "approved", "rejected"] as const;

const STATUS_LABELS: Record<string, string> = {
  all: "الكل",
  pending: "معلّق",
  approved: "معتمد",
  rejected: "مرفوض",
};

type StatusFilter = (typeof STATUS_FILTERS)[number];

interface SuggestedTask {
  id: string;
  title: string;
  reasoning: string;
  nextAction: string;
  category: string;
  priority: "critical" | "high" | "medium" | "low";
  effort: string;
  status: "pending" | "approved" | "rejected";
}

interface SuggestedTasksData {
  tasks: SuggestedTask[];
}

const priorityVariant = (priority: string) => {
  switch (priority) {
    case "critical":
      return "destructive" as const;
    case "high":
      return "warning" as const;
    case "medium":
      return "default" as const;
    case "low":
      return "muted" as const;
    default:
      return "muted" as const;
  }
};

export function SuggestedTasksView() {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [actioning, setActioning] = useState<Set<string>>(new Set());

  const { data, loading, error, refresh } = useApi<SuggestedTasksData>("/api/suggested-tasks", {
    refreshInterval: 30000,
  });

  const handleAction = useCallback(
    async (id: string, action: "approve" | "reject") => {
      setActioning((prev) => new Set(prev).add(id));
      try {
        await fetch("/api/suggested-tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id, action }),
        });
        refresh();
      } catch {
        // Silently handle - UI will refresh
      } finally {
        setActioning((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      }
    },
    [refresh]
  );

  const filteredTasks = data?.tasks?.filter((task) => {
    if (statusFilter !== "all" && task.status !== statusFilter) return false;
    if (categoryFilter && task.category !== categoryFilter) return false;
    return true;
  });

  const groupedTasks = CATEGORIES.reduce(
    (acc, cat) => {
      const tasks = filteredTasks?.filter((t) => t.category === cat.id) ?? [];
      if (tasks.length > 0) {
        acc.push({ ...cat, tasks });
      }
      return acc;
    },
    [] as ((typeof CATEGORIES)[number] & { tasks: SuggestedTask[] })[]
  );

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center">
        <div className="flex items-center gap-1.5">
          <Filter className="w-3 h-3 text-white/30" />
          <span className="text-[10px] text-white/30 uppercase tracking-wider font-medium">
            الحالة
          </span>
        </div>
        <div className="flex items-center gap-1 flex-wrap">
          {STATUS_FILTERS.map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={cn(
                "px-2.5 py-1 rounded-full text-[10px] font-medium transition-all capitalize",
                statusFilter === status
                  ? "bg-white/[0.08] text-white/80 border border-white/[0.1]"
                  : "bg-white/[0.02] text-white/35 border border-transparent hover:bg-white/[0.04] hover:text-white/50"
              )}
            >
              {STATUS_LABELS[status] ?? status}
            </button>
          ))}
        </div>

        <div className="w-px h-4 bg-white/[0.06] hidden sm:block mx-1" />

        <div className="flex items-center gap-1 flex-wrap">
          <button
            onClick={() => setCategoryFilter(null)}
            className={cn(
              "px-2.5 py-1 rounded-full text-[10px] font-medium transition-all",
              categoryFilter === null
                ? "bg-white/[0.08] text-white/80 border border-white/[0.1]"
                : "bg-white/[0.02] text-white/35 border border-transparent hover:bg-white/[0.04] hover:text-white/50"
            )}
          >
            الكل
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id === categoryFilter ? null : cat.id)}
              className={cn(
                "px-2.5 py-1 rounded-full text-[10px] font-medium transition-all",
                categoryFilter === cat.id
                  ? "bg-white/[0.08] text-white/80 border border-white/[0.1]"
                  : "bg-white/[0.02] text-white/35 border border-transparent hover:bg-white/[0.04] hover:text-white/50"
              )}
            >
              {cat.emoji} {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tasks */}
      {loading ? (
        <div className="space-y-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-5 w-32" />
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {[0, 1, 2].map((j) => (
                  <Skeleton key={j} className="h-32 w-full" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <EmptyState title="فشل تحميل المهام المقترحة" />
      ) : !groupedTasks.length ? (
        <EmptyState title="لا توجد مهام تطابق الفلاتر" />
      ) : (
        <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-6">
          {groupedTasks.map((group) => (
            <motion.div key={group.id} variants={fadeUp}>
              <h3 className="text-[12px] font-medium text-white/50 mb-2.5 flex items-center gap-1.5">
                <span>{group.emoji}</span>
                <span className="uppercase tracking-wider">{group.label}</span>
                <span className="text-[10px] text-white/20 ms-1">
                  {group.tasks.length}
                </span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                <AnimatePresence mode="popLayout">
                  {group.tasks.map((task, i) => (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.25 }}
                    >
                      <GlassCard index={i} hoverable padding="md">
                        <div className="space-y-2.5">
                          <h4 className="text-sm font-medium text-white/85 leading-snug">
                            {task.title}
                          </h4>
                          <p className="text-xs text-white/40 leading-relaxed line-clamp-2">
                            {task.reasoning}
                          </p>
                          <p className="text-xs text-cyan-400/70 leading-relaxed">
                            {task.nextAction}
                          </p>
                          <div className="flex items-center justify-between pt-1">
                            <div className="flex items-center gap-1.5">
                              <Badge variant={priorityVariant(task.priority)} size="sm">
                                {task.priority}
                              </Badge>
                              <Badge variant="muted" size="sm">
                                {task.effort}
                              </Badge>
                            </div>
                            {task.status === "pending" && (
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleAction(task.id, "approve")}
                                  disabled={actioning.has(task.id)}
                                  className={cn(
                                    "flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium transition-all",
                                    "bg-emerald-500/10 text-emerald-400/80 hover:bg-emerald-500/20 hover:text-emerald-400",
                                    "border border-emerald-500/10 hover:border-emerald-500/20",
                                    "disabled:opacity-40 disabled:pointer-events-none"
                                  )}
                                >
                                  <CheckCircle2 className="w-2.5 h-2.5" />
                                  موافقة
                                </button>
                                <button
                                  onClick={() => handleAction(task.id, "reject")}
                                  disabled={actioning.has(task.id)}
                                  className={cn(
                                    "flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium transition-all",
                                    "bg-red-500/10 text-red-400/80 hover:bg-red-500/20 hover:text-red-400",
                                    "border border-red-500/10 hover:border-red-500/20",
                                    "disabled:opacity-40 disabled:pointer-events-none"
                                  )}
                                >
                                  <XCircle className="w-2.5 h-2.5" />
                                  رفض
                                </button>
                              </div>
                            )}
                            {task.status === "approved" && (
                              <Badge variant="success" size="sm">معتمد</Badge>
                            )}
                            {task.status === "rejected" && (
                              <Badge variant="destructive" size="sm">مرفوض</Badge>
                            )}
                          </div>
                        </div>
                      </GlassCard>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
