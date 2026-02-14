"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { TabBar } from "@/components/tab-bar";
import { AgentsView } from "@/components/agents-view";
import { ModelsView } from "@/components/models-view";
import { Skeleton } from "@/components/ui/skeleton";

const tabs = [
  { id: "agents", label: "الوكلاء" },
  { id: "models", label: "النماذج" },
];

function AgentsContent() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") ?? "agents";

  return (
    <div className="space-y-4 sm:space-y-6">
      <TabBar tabs={tabs} layoutId="agents-tabs" defaultTab="agents" />

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {activeTab === "agents" && <AgentsView />}
        {activeTab === "models" && <ModelsView />}
      </motion.div>
    </div>
  );
}

export default function AgentsPage() {
  return (
    <div className="px-3 sm:px-4 lg:px-6 py-4 sm:py-6 max-w-[1920px] mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <Suspense
          fallback={
            <div className="space-y-4">
              <Skeleton className="h-10 w-full max-w-sm" />
              <Skeleton className="h-64 w-full" />
            </div>
          }
        >
          <AgentsContent />
        </Suspense>
      </motion.div>
    </div>
  );
}
