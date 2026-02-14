"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, FileText, Database } from "lucide-react";
import { GlassCard } from "@/components/ui/glass-card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { useApi } from "@/hooks/use-api";
import { cn } from "@/lib/utils";

interface KnowledgeResult {
  filePath: string;
  matches: { line: number; text: string; match: string }[];
  relevance: number;
}

interface KnowledgeData {
  results: KnowledgeResult[];
  total: number;
}

function highlightMatch(text: string, match: string): React.ReactNode {
  if (!match) return text;
  const idx = text.toLowerCase().indexOf(match.toLowerCase());
  if (idx === -1) return text;
  const before = text.slice(0, idx);
  const matched = text.slice(idx, idx + match.length);
  const after = text.slice(idx + match.length);
  return (
    <>
      {before}
      <mark className="bg-primary/20 text-primary px-0.5 rounded">{matched}</mark>
      {after}
    </>
  );
}

function SkeletonResults() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="rounded-[18px] bg-white/[0.03] border border-white/[0.06] p-4 space-y-2.5"
        >
          <div className="flex items-center gap-2">
            <Skeleton className="h-3 w-3 rounded" />
            <Skeleton className="h-3 w-48" />
          </div>
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-3/4" />
          <Skeleton className="h-1.5 w-12 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function KnowledgeBase() {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedTerm, setDebouncedTerm] = useState("");

  useEffect(() => {
    if (!searchTerm) {
      setDebouncedTerm("");
      return;
    }
    const timeout = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timeout);
  }, [searchTerm]);

  const { data, loading, error } = useApi<KnowledgeData>(
    `/api/knowledge?q=${encodeURIComponent(debouncedTerm)}`,
    { enabled: !!debouncedTerm } as { refreshInterval?: number }
  );

  const isSearching = !!debouncedTerm && loading;
  const hasResults = data && data.results && data.results.length > 0;
  const noResults = !!debouncedTerm && !loading && data && data.results?.length === 0;

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30 pointer-events-none" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="البحث في جميع ملفات مساحة العمل..."
          className={cn(
            "w-full rounded-[14px] bg-white/[0.03] border border-white/[0.06]",
            "pl-10 pr-4 py-3 text-[13px] text-white/90 placeholder:text-white/25",
            "outline-none focus:border-white/[0.12] focus:bg-white/[0.04]",
            "transition-all duration-200 backdrop-blur-xl"
          )}
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-white/30 hover:text-white/50 transition-colors px-1.5 py-0.5 rounded bg-white/[0.04]"
          >
            مسح
          </button>
        )}
      </div>

      {/* Result count header */}
      <AnimatePresence mode="wait">
        {debouncedTerm && !loading && data && (
          <motion.p
            key="count"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-[11px] text-white/40"
          >
            {data.total ?? data.results?.length ?? 0} نتيجة لـ{" "}
            <span className="text-white/60 font-medium">&apos;{debouncedTerm}&apos;</span>
          </motion.p>
        )}
      </AnimatePresence>

      {/* States */}
      {isSearching && <SkeletonResults />}

      {!debouncedTerm && !searchTerm && (
        <EmptyState
          icon={<Database className="w-4 h-4" />}
          title="ابحث في قاعدة المعرفة"
          description="ابدأ بالكتابة للبحث في قاعدة معرفة مساحة العمل"
        />
      )}

      {searchTerm && !debouncedTerm && (
        <div className="flex justify-center py-8">
          <div className="w-4 h-4 border-2 border-white/10 border-t-white/40 rounded-full animate-spin" />
        </div>
      )}

      {noResults && (
        <EmptyState
          icon={<Search className="w-4 h-4" />}
          title="لا توجد نتائج"
          description={`لا توجد نتائج لـ '${debouncedTerm}'`}
        />
      )}

      {error && !loading && (
        <EmptyState
          icon={<Search className="w-4 h-4" />}
          title="خطأ في البحث"
          description="فشل البحث في قاعدة المعرفة. يرجى المحاولة مرة أخرى."
        />
      )}

      {/* Results List */}
      {hasResults && !loading && (
        <motion.div
          initial="hidden"
          animate="show"
          variants={{
            hidden: { opacity: 0 },
            show: { opacity: 1, transition: { staggerChildren: 0.05 } },
          }}
          className="space-y-3"
        >
          {data.results.map((result, i) => (
            <motion.div
              key={result.filePath + i}
              variants={{
                hidden: { opacity: 0, y: 12 },
                show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] as const } },
              }}
            >
              <GlassCard index={i} hoverable padding="sm">
                {/* File path header */}
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-3 h-3 text-white/30 shrink-0" />
                  <span className="text-[11px] font-mono text-white/40 truncate">
                    {result.filePath}
                  </span>
                  {/* Relevance score */}
                  <div className="ml-auto flex items-center gap-1.5 shrink-0">
                    <div className="h-1 w-10 rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary/50"
                        style={{ width: `${Math.min(result.relevance * 100, 100)}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-white/25 tabular-nums">
                      {Math.round(result.relevance * 100)}%
                    </span>
                  </div>
                </div>

                {/* Matching lines */}
                <div className="space-y-1">
                  {result.matches.map((m, j) => (
                    <div
                      key={j}
                      className="flex items-start gap-2 py-1 px-2 rounded-md bg-white/[0.015]"
                    >
                      <span className="text-[10px] font-mono text-white/20 shrink-0 pt-0.5 w-6 text-right tabular-nums">
                        {m.line}
                      </span>
                      <span className="text-[12px] text-white/60 break-all leading-relaxed">
                        {highlightMatch(m.text, m.match || debouncedTerm)}
                      </span>
                    </div>
                  ))}
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
