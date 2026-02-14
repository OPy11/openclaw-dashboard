"use client";

import { motion } from "framer-motion";
import { GitBranch, FolderGit2 } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Badge } from "@/components/ui/badge";
import { SkeletonCard } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useApi } from "@/hooks/use-api";
import { cn, formatRelativeTime, truncate } from "@/lib/utils";

/* ---------- Types ---------- */

interface Repo {
  name: string;
  path: string;
  branch: string;
  lastCommit?: { hash: string; message: string; author: string; date: number };
  dirtyFiles: number;
  languages?: Record<string, number>;
}

interface ReposData {
  repos: Repo[];
}

/* ---------- Language colors ---------- */

const langColors: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f7df1e",
  Python: "#3572A5",
  Rust: "#dea584",
  Go: "#00ADD8",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Shell: "#89e051",
  Markdown: "#083fa1",
};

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

/* ---------- Language Bar ---------- */

function LanguageBar({ languages }: { languages: Record<string, number> }) {
  const entries = Object.entries(languages)
    .sort(([, a], [, b]) => b - a);
  const total = entries.reduce((sum, [, v]) => sum + v, 0);

  if (total === 0) return null;

  const top3 = entries.slice(0, 3);

  return (
    <div className="space-y-1.5">
      {/* Bar */}
      <div className="h-1.5 w-full rounded-full bg-white/[0.04] overflow-hidden flex">
        {entries.map(([lang, pct]) => (
          <div
            key={lang}
            className="h-full first:rounded-l-full last:rounded-r-full"
            style={{
              width: `${(pct / total) * 100}%`,
              backgroundColor: langColors[lang] || "#6b7280",
              minWidth: pct > 0 ? "2px" : "0px",
            }}
          />
        ))}
      </div>

      {/* Labels */}
      <div className="flex items-center gap-2 flex-wrap">
        {top3.map(([lang, pct]) => (
          <div key={lang} className="flex items-center gap-1">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0"
              style={{ backgroundColor: langColors[lang] || "#6b7280" }}
            />
            <span className="text-[10px] text-white/30">
              {lang}
            </span>
            <span className="text-[10px] text-white/20 tabular-nums">
              {Math.round((pct / total) * 100)}%
            </span>
          </div>
        ))}
        {entries.length > 3 && (
          <span className="text-[10px] text-white/15">
            +{entries.length - 3} أخرى
          </span>
        )}
      </div>
    </div>
  );
}

/* ---------- Component ---------- */

export function CodePipeline() {
  const { data, loading, error } = useApi<ReposData>("/api/repos", {
    refreshInterval: 30000,
  });

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
            خط أنابيب الكود
          </h1>
          <p className="text-[11px] sm:text-xs text-white/40 mt-0.5">
            نظرة عامة على المستودعات وحالتها
          </p>
        </div>
        {data?.repos && (
          <div className="flex items-center gap-2">
            <Badge variant="muted" size="sm">
              {data.repos.length} مستودع
            </Badge>
            {(() => {
              const dirty = data.repos.filter((r) => r.dirtyFiles > 0).length;
              return dirty > 0 ? (
                <Badge variant="warning" size="sm">
                  {dirty} بتغييرات
                </Badge>
              ) : null;
            })()}
          </div>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <EmptyState
          icon={<FolderGit2 className="w-4 h-4" />}
          title="فشل تحميل المستودعات"
          description="تعذّر جلب بيانات المستودعات. يرجى التحقق من اتصال API."
        />
      )}

      {/* Empty */}
      {!loading && !error && data && data.repos.length === 0 && (
        <EmptyState
          icon={<FolderGit2 className="w-4 h-4" />}
          title="لا توجد مستودعات"
          description="لا يتم تتبع أي مستودعات. أضف مستودعات لمراقبة حالتها."
        />
      )}

      {/* Repo Grid */}
      {!loading && !error && data && data.repos.length > 0 && (
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4"
        >
          {data.repos.map((repo, i) => (
            <motion.div key={repo.name} variants={fadeUp}>
              <GlassCard index={i} hoverable padding="sm">
                <div className="space-y-2.5">
                  {/* Repo name + branch */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <GitBranch className="w-3.5 h-3.5 text-white/30 shrink-0" />
                      <span className="text-[13px] font-medium text-white/90 truncate">
                        {repo.name}
                      </span>
                    </div>
                    <Badge variant="muted" size="sm" className="font-mono shrink-0">
                      {repo.branch}
                    </Badge>
                  </div>

                  {/* Last commit */}
                  {repo.lastCommit && (
                    <div className="space-y-1">
                      <p className="text-[11px] text-white/50 leading-relaxed">
                        {truncate(repo.lastCommit.message, 80)}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-white/25">
                        <span className="font-mono">{repo.lastCommit.hash.slice(0, 7)}</span>
                        <span>&middot;</span>
                        <span>{repo.lastCommit.author}</span>
                        <span>&middot;</span>
                        <span>{formatRelativeTime(repo.lastCommit.date)}</span>
                      </div>
                    </div>
                  )}

                  {/* Dirty files */}
                  {repo.dirtyFiles > 0 && (
                    <div>
                      <Badge variant="destructive" size="sm">
                        {repo.dirtyFiles} تغيير
                      </Badge>
                    </div>
                  )}

                  {/* Languages */}
                  {repo.languages && Object.keys(repo.languages).length > 0 && (
                    <LanguageBar languages={repo.languages} />
                  )}

                  {/* Path (subtle) */}
                  <div className="text-[10px] font-mono text-white/15 truncate">
                    {repo.path}
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
