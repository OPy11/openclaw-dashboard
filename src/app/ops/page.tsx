"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { TabBar } from "@/components/tab-bar";
import { OpsView } from "@/components/ops-view";
import { SuggestedTasksView } from "@/components/suggested-tasks-view";
import { CalendarView } from "@/components/calendar-view";
import { Skeleton } from "@/components/ui/skeleton";

const tabs = [
  { id: "operations", label: "العمليات" },
  { id: "tasks", label: "المهام" },
  { id: "calendar", label: "التقويم" },
];

function OpsContent() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") ?? "operations";

  return (
    <div className="space-y-4 sm:space-y-6">
      <TabBar tabs={tabs} layoutId="ops-tabs" defaultTab="operations" />

      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        {activeTab === "operations" && <OpsView />}
        {activeTab === "tasks" && <SuggestedTasksView />}
        {activeTab === "calendar" && <CalendarView />}
      </motion.div>
    </div>
  );
}

export default function OpsPage() {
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
              <Skeleton className="h-10 w-full max-w-md" />
              <Skeleton className="h-64 w-full" />
            </div>
          }
        >
          <OpsContent />
        </Suspense>
      </motion.div>
    </div>
  );
}
