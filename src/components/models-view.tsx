"use client";

import { motion } from "framer-motion";
import { Cpu, ArrowRight } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const } },
};

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

interface ModelInfo {
  name: string;
  id: string;
  routing: string;
  cost: string;
  failover: string;
}

const models: ModelInfo[] = [
  {
    name: "Claude Opus 4",
    id: "claude-opus-4-6",
    routing: "الاستدلال المعقد، التخطيط",
    cost: "$15/$75",
    failover: "Claude Sonnet 4.5",
  },
  {
    name: "Claude Sonnet 4.5",
    id: "claude-sonnet-4-5-20250929",
    routing: "مهام عامة، برمجة",
    cost: "$3/$15",
    failover: "Claude Haiku 4.5",
  },
  {
    name: "Claude Haiku 4.5",
    id: "claude-haiku-4-5-20251001",
    routing: "مهام سريعة، تصنيف",
    cost: "$0.80/$4",
    failover: "GPT-4o Mini",
  },
  {
    name: "GPT-4o",
    id: "gpt-4o",
    routing: "احتياطي، مقارنة",
    cost: "$2.50/$10",
    failover: "Claude Sonnet 4.5",
  },
  {
    name: "GPT-4o Mini",
    id: "gpt-4o-mini",
    routing: "بديل خفيف",
    cost: "$0.15/$0.60",
    failover: "\u2014",
  },
];

export function ModelsView() {
  return (
    <motion.div variants={stagger} initial="hidden" animate="show" className="space-y-4">
      <motion.div variants={fadeUp} className="flex items-center gap-2">
        <Cpu className="w-3.5 h-3.5 text-white/30" />
        <h2 className="text-xs font-medium text-white/50 uppercase tracking-wider">
          قائمة النماذج
        </h2>
        <Badge variant="muted" size="sm">
          {models.length} نموذج
        </Badge>
      </motion.div>

      {/* Desktop Table */}
      <motion.div variants={fadeUp} className="hidden lg:block">
        <GlassCard index={0} padding="md">
          <div className="overflow-x-auto -mx-1">
            <table className="w-full text-[11px]">
              <thead>
                <tr className="text-white/30 text-[10px] uppercase tracking-wider">
                  <th className="text-start py-2 px-3 font-medium">النموذج</th>
                  <th className="text-start py-2 px-3 font-medium">المعرّف</th>
                  <th className="text-start py-2 px-3 font-medium">التوجيه</th>
                  <th className="text-start py-2 px-3 font-medium">
                    التكلفة
                    <span className="normal-case text-[9px] text-white/15 ms-1">
                      إدخال/إخراج لكل 1M
                    </span>
                  </th>
                  <th className="text-start py-2 px-3 font-medium">البديل</th>
                </tr>
              </thead>
              <tbody>
                {models.map((model, i) => (
                  <motion.tr
                    key={model.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                    className={cn(
                      "border-t border-white/[0.03] hover:bg-white/[0.02] transition-colors",
                      i % 2 === 0 ? "bg-white/[0.01]" : ""
                    )}
                  >
                    <td className="py-2.5 px-3">
                      <span className="text-white/80 font-medium text-[12px]">
                        {model.name}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <code className="font-mono text-[10px] text-white/35 bg-white/[0.03] px-1.5 py-0.5 rounded">
                        {model.id}
                      </code>
                    </td>
                    <td className="py-2.5 px-3 text-white/45">
                      {model.routing}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="font-mono text-[11px] text-cyan-400/60">
                        {model.cost}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      {model.failover === "\u2014" ? (
                        <span className="text-white/15">{model.failover}</span>
                      ) : (
                        <div className="flex items-center gap-1 text-white/40">
                          <ArrowRight className="w-2.5 h-2.5 text-white/15" />
                          <span>{model.failover}</span>
                        </div>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Routing Info Footer */}
          <div className="mt-4 pt-3 border-t border-white/[0.04]">
            <p className="text-[10px] text-white/20 leading-relaxed">
              يتم توجيه النماذج بناءً على تعقيد المهمة وتحسين التكلفة.
              تُفعَّل سلاسل البدائل تلقائياً عند عدم توفر النماذج الأساسية
              أو تجاوز حد الاستخدام. التكلفة معروضة كإدخال/إخراج لكل مليون رمز.
            </p>
          </div>
        </GlassCard>
      </motion.div>

      {/* Mobile Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:hidden">
        {models.map((model, i) => (
          <motion.div
            key={`card-${model.id}`}
            variants={fadeUp}
          >
            <GlassCard index={i + 1} hoverable padding="md">
              <div className="space-y-2">
                <div>
                  <h3 className="text-[13px] font-medium text-white/80">
                    {model.name}
                  </h3>
                  <code className="font-mono text-[9px] text-white/25">
                    {model.id}
                  </code>
                </div>
                <p className="text-[11px] text-white/40">{model.routing}</p>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-cyan-400/60">
                    {model.cost}
                  </span>
                  {model.failover !== "\u2014" && (
                    <div className="flex items-center gap-1 text-[10px] text-white/30">
                      <ArrowRight className="w-2.5 h-2.5" />
                      {model.failover}
                    </div>
                  )}
                </div>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
