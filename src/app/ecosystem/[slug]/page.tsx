"use client";

import { Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useParams, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  LayoutDashboard,
  Palette,
  Users,
  FileText,
  Scale,
  Box,
  Globe,
  Zap,
} from "lucide-react";
import { TabBar } from "@/components/tab-bar";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { Skeleton, SkeletonCard } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useApi } from "@/hooks/use-api";
import { cn, statusColor } from "@/lib/utils";

/* ---------- Types ---------- */

interface EcosystemDetail {
  name: string;
  slug: string;
  status: string;
  description: string;
  sections: Record<string, string>;
  metrics?: Record<string, unknown>;
  health?: number;
  category?: string;
}

/* ---------- Tabs ---------- */

const detailTabs = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-3 h-3" /> },
  { id: "brand", label: "Brand", icon: <Palette className="w-3 h-3" /> },
  { id: "community", label: "Community", icon: <Users className="w-3 h-3" /> },
  { id: "content", label: "Content", icon: <FileText className="w-3 h-3" /> },
  { id: "legal", label: "Legal", icon: <Scale className="w-3 h-3" /> },
  { id: "product", label: "Product", icon: <Box className="w-3 h-3" /> },
  { id: "website", label: "Website", icon: <Globe className="w-3 h-3" /> },
  { id: "actions", label: "Actions", icon: <Zap className="w-3 h-3" /> },
];

/* ---------- Markdown renderer ---------- */

function RenderMarkdown({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-2" />;

        // H1
        if (trimmed.startsWith("# ")) {
          return (
            <h2 key={i} className="text-[14px] font-semibold text-white/90 mt-3 mb-1">
              {trimmed.slice(2)}
            </h2>
          );
        }
        // H2
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={i} className="text-[13px] font-semibold text-white/80 mt-2.5 mb-0.5">
              {trimmed.slice(3)}
            </h3>
          );
        }
        // H3
        if (trimmed.startsWith("### ")) {
          return (
            <h4 key={i} className="text-[12px] font-medium text-white/70 mt-2 mb-0.5">
              {trimmed.slice(4)}
            </h4>
          );
        }
        // Unordered list
        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return (
            <div key={i} className="flex items-start gap-2 pl-2">
              <span className="text-white/20 mt-1.5 shrink-0 text-[8px]">&#9679;</span>
              <span className="text-[12px] text-white/60 leading-relaxed">{trimmed.slice(2)}</span>
            </div>
          );
        }
        // Ordered list
        const orderedMatch = trimmed.match(/^(\d+)\.\s(.+)/);
        if (orderedMatch) {
          return (
            <div key={i} className="flex items-start gap-2 pl-2">
              <span className="text-[10px] text-white/30 shrink-0 mt-0.5 tabular-nums w-4 text-right">
                {orderedMatch[1]}.
              </span>
              <span className="text-[12px] text-white/60 leading-relaxed">{orderedMatch[2]}</span>
            </div>
          );
        }
        // Paragraph
        return (
          <p key={i} className="text-[12px] text-white/55 leading-relaxed">
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

/* ---------- Status helpers ---------- */

function statusBadgeVariant(s: string): "success" | "warning" | "muted" | "destructive" {
  if (s === "active") return "success";
  if (s === "development") return "warning";
  if (s === "concept") return "muted";
  return "destructive";
}

function healthColor(h: number): string {
  if (h > 80) return "bg-success";
  if (h > 50) return "bg-warning";
  return "bg-destructive";
}

/* ---------- Tab Content Components ---------- */

function OverviewTab({ data }: { data: EcosystemDetail }) {
  const sectionContent = data.sections?.overview;
  return (
    <div className="space-y-4">
      {/* Description */}
      <GlassCard index={0} padding="md">
        <h3 className="text-[11px] font-medium text-white/50 uppercase tracking-wider mb-2">
          Description
        </h3>
        <p className="text-[12px] text-white/60 leading-relaxed">{data.description}</p>
      </GlassCard>

      {/* Health */}
      {data.health !== undefined && (
        <GlassCard index={1} padding="md">
          <h3 className="text-[11px] font-medium text-white/50 uppercase tracking-wider mb-3">
            Health
          </h3>
          <div className="flex items-center gap-3 mb-2">
            <div className="text-2xl font-semibold text-white tabular-nums">{data.health}%</div>
            <Badge variant={data.health > 80 ? "success" : data.health > 50 ? "warning" : "destructive"} size="sm">
              {data.health > 80 ? "Healthy" : data.health > 50 ? "Degraded" : "Critical"}
            </Badge>
          </div>
          <div className="h-2 w-full rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className={cn("h-full rounded-full transition-all duration-700", healthColor(data.health))}
              style={{ width: `${data.health}%` }}
            />
          </div>
        </GlassCard>
      )}

      {/* Key Metrics */}
      {data.metrics && Object.keys(data.metrics).length > 0 && (
        <GlassCard index={2} padding="md">
          <h3 className="text-[11px] font-medium text-white/50 uppercase tracking-wider mb-3">
            Key Metrics
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {Object.entries(data.metrics).map(([key, val]) => (
              <div key={key} className="py-2.5 px-3 rounded-xl bg-white/[0.02]">
                <div className="text-[10px] text-white/30 mb-0.5 capitalize">{key}</div>
                <div className="text-[14px] font-semibold text-white tabular-nums">{String(val)}</div>
              </div>
            ))}
          </div>
        </GlassCard>
      )}

      {/* Section markdown content */}
      {sectionContent && (
        <GlassCard index={3} padding="md">
          <RenderMarkdown content={sectionContent} />
        </GlassCard>
      )}
    </div>
  );
}

function BrandTab({ data }: { data: EcosystemDetail }) {
  const sectionContent = data.sections?.brand;
  if (!sectionContent) {
    return (
      <EmptyState
        icon={<Palette className="w-4 h-4" />}
        title="No brand data available"
        description={`No brand data available for ${data.name}.`}
      />
    );
  }

  // Try to extract color hex values from content
  const colorMatches = sectionContent.match(/#[0-9a-fA-F]{3,8}/g) || [];

  return (
    <div className="space-y-4">
      <GlassCard index={0} padding="md">
        <RenderMarkdown content={sectionContent} />
      </GlassCard>

      {/* Color swatches */}
      {colorMatches.length > 0 && (
        <GlassCard index={1} padding="md">
          <h3 className="text-[11px] font-medium text-white/50 uppercase tracking-wider mb-3">
            Brand Colors
          </h3>
          <div className="flex items-center gap-2 flex-wrap">
            {colorMatches.map((color, i) => (
              <div key={i} className="flex flex-col items-center gap-1">
                <div
                  className="w-10 h-10 rounded-xl border border-white/[0.08]"
                  style={{ backgroundColor: color }}
                />
                <span className="text-[10px] font-mono text-white/30">{color}</span>
              </div>
            ))}
          </div>
        </GlassCard>
      )}
    </div>
  );
}

function GenericSectionTab({
  data,
  tabId,
  icon,
}: {
  data: EcosystemDetail;
  tabId: string;
  icon: React.ReactNode;
}) {
  const sectionContent = data.sections?.[tabId];

  if (!sectionContent) {
    return (
      <EmptyState
        icon={icon}
        title={`No ${tabId} data available`}
        description={`No ${tabId} data available for ${data.name}.`}
      />
    );
  }

  return (
    <GlassCard index={0} padding="md">
      <RenderMarkdown content={sectionContent} />
    </GlassCard>
  );
}

function ActionsTab({ data }: { data: EcosystemDetail }) {
  const sectionContent = data.sections?.actions;

  const actions = [
    { label: "Refresh Data", description: "Refresh all metrics and health checks" },
    { label: "Run Diagnostics", description: "Execute comprehensive system diagnostics" },
    { label: "Generate Report", description: "Create a detailed product status report" },
    { label: "Sync Knowledge", description: "Sync knowledge base entries for this product" },
    { label: "Archive Product", description: "Move this product to archived status" },
  ];

  return (
    <div className="space-y-4">
      {sectionContent && (
        <GlassCard index={0} padding="md">
          <RenderMarkdown content={sectionContent} />
        </GlassCard>
      )}

      <GlassCard index={1} padding="md">
        <h3 className="text-[11px] font-medium text-white/50 uppercase tracking-wider mb-3">
          Quick Actions
        </h3>
        <div className="space-y-2">
          {actions.map((action, i) => (
            <button
              key={action.label}
              className={cn(
                "w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl",
                "bg-white/[0.02] border border-white/[0.04] hover:bg-white/[0.04] hover:border-white/[0.08]",
                "transition-all duration-200 text-left group"
              )}
            >
              <div>
                <div className="text-[12px] font-medium text-white/70 group-hover:text-white/90 transition-colors">
                  {action.label}
                </div>
                <div className="text-[10px] text-white/30">{action.description}</div>
              </div>
              <Zap className="w-3 h-3 text-white/20 group-hover:text-white/40 transition-colors shrink-0" />
            </button>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}

/* ---------- Main Component ---------- */

function EcosystemDetailContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const slug = params.slug as string;
  const activeTab = searchParams.get("tab") || "overview";

  const { data, loading, error } = useApi<EcosystemDetail>(`/api/ecosystem/${slug}`, {
    refreshInterval: 30000,
  });

  if (loading) {
    return (
      <div className="px-3 sm:px-4 lg:px-6 py-4 sm:py-6 max-w-[1920px] mx-auto space-y-4">
        <div className="flex items-center gap-3">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-5 w-48" />
        </div>
        <Skeleton className="h-10 w-full max-w-xl rounded-[14px]" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="px-3 sm:px-4 lg:px-6 py-4 sm:py-6 max-w-[1920px] mx-auto">
        <Link
          href="/knowledge?tab=ecosystem"
          className="inline-flex items-center gap-1.5 text-[12px] text-white/40 hover:text-white/60 transition-colors mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Ecosystem
        </Link>
        <EmptyState
          icon={<Box className="w-4 h-4" />}
          title="Product not found"
          description={`Could not load data for "${slug}". The product may not exist or the API is unavailable.`}
        />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="px-3 sm:px-4 lg:px-6 py-4 sm:py-6 max-w-[1920px] mx-auto"
    >
      <div className="space-y-4 sm:space-y-6">
        {/* Header */}
        <div>
          <Link
            href="/knowledge?tab=ecosystem"
            className="inline-flex items-center gap-1.5 text-[12px] text-white/40 hover:text-white/60 transition-colors mb-3"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Ecosystem
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="flex items-center gap-3">
              <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
                {data.name}
              </h1>
              <Badge variant={statusBadgeVariant(data.status)} size="md">
                {data.status}
              </Badge>
              {data.category && (
                <Badge variant="muted" size="sm">
                  {data.category}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="overflow-x-auto -mx-3 sm:-mx-4 lg:-mx-6 px-3 sm:px-4 lg:px-6">
          <TabBar tabs={detailTabs} layoutId="ecosystem-detail-tabs" defaultTab="overview" />
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === "overview" && <OverviewTab data={data} />}
            {activeTab === "brand" && <BrandTab data={data} />}
            {activeTab === "community" && (
              <GenericSectionTab data={data} tabId="community" icon={<Users className="w-4 h-4" />} />
            )}
            {activeTab === "content" && (
              <GenericSectionTab data={data} tabId="content" icon={<FileText className="w-4 h-4" />} />
            )}
            {activeTab === "legal" && (
              <GenericSectionTab data={data} tabId="legal" icon={<Scale className="w-4 h-4" />} />
            )}
            {activeTab === "product" && (
              <GenericSectionTab data={data} tabId="product" icon={<Box className="w-4 h-4" />} />
            )}
            {activeTab === "website" && (
              <GenericSectionTab data={data} tabId="website" icon={<Globe className="w-4 h-4" />} />
            )}
            {activeTab === "actions" && <ActionsTab data={data} />}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default function EcosystemDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="px-3 sm:px-4 lg:px-6 py-4 sm:py-6 max-w-[1920px] mx-auto space-y-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-8 w-64" />
          <SkeletonCard />
        </div>
      }
    >
      <EcosystemDetailContent />
    </Suspense>
  );
}
