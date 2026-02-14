"use client";

import { Suspense } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { TabBar } from "@/components/tab-bar";
import { KnowledgeBase } from "@/components/knowledge-base";
import { EcosystemView } from "@/components/ecosystem-view";

const tabs = [
  { id: "knowledge", label: "المعرفة" },
  { id: "ecosystem", label: "المنظومة" },
];

function KnowledgePageContent() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "knowledge";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="px-3 sm:px-4 lg:px-6 py-4 sm:py-6 max-w-[1920px] mx-auto"
    >
      <div className="space-y-4 sm:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
              المعرفة والمنظومة
            </h1>
            <p className="text-[11px] sm:text-xs text-white/40 mt-0.5">
              البحث في ملفات مساحة العمل واستكشاف المنتجات
            </p>
          </div>
          <TabBar tabs={tabs} layoutId="knowledge-tabs" defaultTab="knowledge" />
        </div>

        {/* Tab content */}
        {activeTab === "knowledge" && <KnowledgeBase />}
        {activeTab === "ecosystem" && <EcosystemView />}
      </div>
    </motion.div>
  );
}

export default function KnowledgePage() {
  return (
    <Suspense
      fallback={
        <div className="px-3 sm:px-4 lg:px-6 py-4 sm:py-6 max-w-[1920px] mx-auto">
          <div className="h-8 w-48 rounded-lg bg-white/[0.03] animate-pulse" />
        </div>
      }
    >
      <KnowledgePageContent />
    </Suspense>
  );
}
