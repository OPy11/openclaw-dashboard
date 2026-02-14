"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { SkeletonCard } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils";
import { Boxes } from "lucide-react";

/* ---------- Types ---------- */

interface Product {
  name: string;
  slug: string;
  status: string;
  description: string;
  category: string;
  health?: number;
  metrics?: Record<string, unknown>;
}

/* ---------- Convex integration available when `npx convex dev` is running ---------- */

/* ---------- Fallback sample data ---------- */

const sampleProducts: Product[] = [
  { name: "OpenClaw Core", slug: "openclaw-core", status: "active", description: "Autonomous AI agent runtime engine", category: "Platform", health: 98, metrics: { users: 1, uptime: "99.9%", version: "2.4.1" } },
  { name: "Mission Control", slug: "mission-control", status: "active", description: "Real-time dashboard and command center", category: "Platform", health: 95, metrics: { pages: 8, apiRoutes: 16 } },
  { name: "Telegram Bot", slug: "telegram-bot", status: "active", description: "Telegram integration for agent communication", category: "Integration", health: 92, metrics: { messages: "2.4k/day", channels: 3 } },
  { name: "Discord Bot", slug: "discord-bot", status: "active", description: "Discord community management bot", category: "Integration", health: 88, metrics: { servers: 2, members: 450 } },
  { name: "Knowledge Engine", slug: "knowledge-engine", status: "development", description: "Semantic search and memory retrieval system", category: "AI", health: 65, metrics: { documents: 1200, embeddings: "45k" } },
  { name: "Content Studio", slug: "content-studio", status: "concept", description: "AI-powered content creation and scheduling", category: "Tools", health: 20, metrics: {} },
  { name: "Trading Signals", slug: "trading-signals", status: "development", description: "Market analysis and signal generation", category: "Finance", health: 40, metrics: { signals: 12, accuracy: "67%" } },
  { name: "Client Portal", slug: "client-portal", status: "concept", description: "Client-facing project and communication hub", category: "Business", health: 10, metrics: {} },
];

/* ---------- Helpers ---------- */

const statusBarColor: Record<string, string> = {
  active: "bg-success",
  development: "bg-warning",
  concept: "bg-white/20",
  archived: "bg-destructive",
};

const statusBadgeVariant = (s: string) => {
  if (s === "active") return "success" as const;
  if (s === "development") return "warning" as const;
  if (s === "concept") return "muted" as const;
  return "destructive" as const;
};

function healthColor(h: number): string {
  if (h > 80) return "bg-success";
  if (h > 50) return "bg-warning";
  return "bg-destructive";
}

/* ---------- Stagger variants ---------- */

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

/* ---------- Component ---------- */

export function EcosystemView() {
  const products: Product[] = useMemo(() => sampleProducts, []);

  if (!products.length) {
    return (
      <EmptyState
        icon={<Boxes className="w-4 h-4" />}
        title="لا توجد منتجات"
        description="المنظومة فارغة. ستظهر المنتجات هنا بمجرد إضافتها."
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header stats */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-[11px] text-white/40">
          {products.length} منتج
        </span>
        <div className="flex items-center gap-1.5">
          {(["active", "development", "concept", "archived"] as const).map((s) => {
            const count = products.filter((p) => p.status === s).length;
            if (count === 0) return null;
            return (
              <Badge key={s} variant={statusBadgeVariant(s)} size="sm">
                {count} {s}
              </Badge>
            );
          })}
        </div>
      </div>

      {/* Grid */}
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4"
      >
        {products.map((product, i) => (
          <motion.div key={product.slug} variants={fadeUp}>
            <Link href={`/ecosystem/${product.slug}`} className="block">
              <GlassCard index={i} hoverable padding="sm" className="relative overflow-hidden">
                {/* Status color bar */}
                <div
                  className={cn(
                    "absolute top-0 left-0 right-0 h-[2px]",
                    statusBarColor[product.status] || "bg-white/10"
                  )}
                />

                <div className="pt-1.5 space-y-2.5">
                  {/* Name + status */}
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[13px] font-medium text-white/90 leading-snug">
                      {product.name}
                    </h3>
                    <Badge variant={statusBadgeVariant(product.status)} size="sm">
                      {product.status}
                    </Badge>
                  </div>

                  {/* Description */}
                  <p className="text-[11px] text-white/40 leading-relaxed line-clamp-2">
                    {product.description}
                  </p>

                  {/* Category badge */}
                  <div>
                    <Badge variant="muted" size="sm">
                      {product.category}
                    </Badge>
                  </div>

                  {/* Health bar */}
                  {product.health !== undefined && (
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-white/25">الصحة</span>
                        <span className="text-[10px] text-white/40 tabular-nums font-medium">
                          {product.health}%
                        </span>
                      </div>
                      <div className="h-1 w-full rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className={cn("h-full rounded-full transition-all duration-500", healthColor(product.health))}
                          style={{ width: `${product.health}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Key metrics */}
                  {product.metrics && Object.keys(product.metrics).length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                      {Object.entries(product.metrics).slice(0, 4).map(([key, val]) => (
                        <span
                          key={key}
                          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/[0.03] border border-white/[0.05] text-[10px] text-white/35"
                        >
                          <span className="text-white/20">{key}:</span>
                          <span className="text-white/50 font-medium">{String(val)}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </GlassCard>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

/* ---------- Skeleton for loading state ---------- */

export function EcosystemSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3 sm:gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
