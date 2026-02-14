"use client";

import { motion } from "framer-motion";
import {
  FileText,
  CheckCircle,
  XCircle,
  Pencil,
  ExternalLink,
} from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useApi } from "@/hooks/use-api";
import { cn, formatRelativeTime } from "@/lib/utils";

interface ContentItem {
  title: string;
  platform?: string;
  description?: string;
  url?: string | null;
}

interface ContentPipelineData {
  stages: {
    draft: ContentItem[];
    review: ContentItem[];
    approved: ContentItem[];
    published: ContentItem[];
  };
  counts: {
    draft: number;
    review: number;
    approved: number;
    published: number;
  };
}

type StageKey = "draft" | "review" | "approved" | "published";

const stageConfig: {
  key: StageKey;
  label: string;
  variant: "muted" | "warning" | "success" | "default";
  accentColor: string;
}[] = [
  {
    key: "draft",
    label: "مسودة",
    variant: "muted",
    accentColor: "bg-white/20",
  },
  {
    key: "review",
    label: "مراجعة",
    variant: "warning",
    accentColor: "bg-warning",
  },
  {
    key: "approved",
    label: "معتمد",
    variant: "success",
    accentColor: "bg-success",
  },
  {
    key: "published",
    label: "منشور",
    variant: "default",
    accentColor: "bg-primary",
  },
];

const platformVariant: Record<string, "default" | "accent" | "warning" | "muted" | "success"> = {
  twitter: "accent",
  linkedin: "default",
  blog: "success",
  youtube: "warning",
  medium: "muted",
  newsletter: "default",
};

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

function ColumnSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 3 }).map((_, i) => (
        <div
          key={i}
          className="rounded-[18px] bg-white/[0.03] border border-white/[0.06] p-3 space-y-2"
        >
          <Skeleton className="h-3.5 w-3/4" />
          <Skeleton className="h-5 w-14 rounded-full" />
          <Skeleton className="h-2.5 w-full" />
          <Skeleton className="h-2.5 w-2/3" />
        </div>
      ))}
    </div>
  );
}

function ContentCard({
  item,
  stage,
  index,
}: {
  item: ContentItem;
  stage: StageKey;
  index: number;
}) {
  const showActions = stage === "draft" || stage === "review";

  return (
    <GlassCard index={index} padding="sm" hoverable className="group">
      <div className="space-y-2">
        {/* Title row */}
        <div className="flex items-start gap-2">
          <h4 className="text-sm font-medium text-foreground/85 flex-1 min-w-0 leading-snug">
            {item.title}
          </h4>
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 w-5 h-5 rounded-md flex items-center justify-center text-white/15 hover:text-white/40 hover:bg-white/[0.04] transition-colors opacity-0 group-hover:opacity-100"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>

        {/* Platform badge */}
        {item.platform && item.platform !== "unknown" && (
          <Badge
            variant={platformVariant[item.platform.toLowerCase()] || "muted"}
            size="sm"
          >
            {item.platform}
          </Badge>
        )}

        {/* Description */}
        {item.description && (
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
            {item.description}
          </p>
        )}

        {/* Footer with actions */}
        {showActions && (
          <div className="flex items-center gap-1 pt-1 opacity-0 group-hover:opacity-100 transition-opacity">
            {stage === "review" && (
              <>
                <button className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium text-success/70 hover:text-success hover:bg-success/10 transition-colors">
                  <CheckCircle className="w-3 h-3" />
                  موافقة
                </button>
                <button className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium text-destructive/70 hover:text-destructive hover:bg-destructive/10 transition-colors">
                  <XCircle className="w-3 h-3" />
                  رفض
                </button>
              </>
            )}
            <button className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium text-white/30 hover:text-white/60 hover:bg-white/[0.04] transition-colors">
              <Pencil className="w-3 h-3" />
              تعديل
            </button>
          </div>
        )}
      </div>
    </GlassCard>
  );
}

export function ContentView() {
  const { data, loading, error } = useApi<ContentPipelineData>(
    "/api/content-pipeline",
    { refreshInterval: 15000 }
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div>
        <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
          خط إنتاج المحتوى
        </h1>
        <p className="text-[11px] sm:text-xs text-white/40 mt-0.5">
          إدارة المحتوى عبر جميع مراحل الإنتاج
        </p>
      </div>

      {/* Pipeline summary */}
      {!loading && data && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center gap-2"
        >
          {stageConfig.map((stage) => (
            <div
              key={stage.key}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/[0.03] border border-white/[0.05]"
            >
              <div className={cn("w-1.5 h-1.5 rounded-full", stage.accentColor)} />
              <span className="text-[10px] font-medium text-white/50">
                {data.counts[stage.key]}
              </span>
            </div>
          ))}
        </motion.div>
      )}

      {/* Kanban columns */}
      {error ? (
        <EmptyState
          icon={<FileText className="w-4 h-4" />}
          title="خط الإنتاج غير متاح"
          description="تعذّر تحميل خط إنتاج المحتوى. ستتم إعادة المحاولة تلقائياً."
        />
      ) : (
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4"
        >
          {stageConfig.map((stage) => (
            <motion.div key={stage.key} variants={fadeUp} className="min-w-0">
              {/* Column header */}
              <div className="flex items-center gap-2 mb-3">
                <div
                  className={cn(
                    "w-1 h-4 rounded-full",
                    stage.accentColor
                  )}
                />
                <h3 className="text-xs font-medium text-white/60 uppercase tracking-wider flex-1">
                  {stage.label}
                </h3>
                <Badge variant={stage.variant} size="sm">
                  {loading ? "-" : data?.counts[stage.key] ?? 0}
                </Badge>
              </div>

              {/* Column body */}
              {loading ? (
                <ColumnSkeleton />
              ) : !data?.stages[stage.key]?.length ? (
                <div className="rounded-[18px] border border-dashed border-white/[0.06] p-6">
                  <p className="text-[11px] text-white/15 text-center">
                    لا توجد عناصر {stage.label}
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {data.stages[stage.key].map((item, i) => (
                    <ContentCard
                      key={`${stage.key}-${i}`}
                      item={item}
                      stage={stage.key}
                      index={i}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
