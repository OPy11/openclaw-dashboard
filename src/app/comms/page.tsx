"use client";

import { Suspense } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { TabBar } from "@/components/tab-bar";
import { CommsView } from "@/components/comms-view";
import { CrmView } from "@/components/crm-view";
import { useSearchParams } from "next/navigation";

const tabs = [
  { id: "comms", label: "التواصل" },
  { id: "crm", label: "إدارة العملاء" },
];

function CommsPageContent() {
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "comms";

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="px-3 sm:px-5 py-4 sm:py-5 max-w-[1920px] mx-auto"
    >
      <div className="mb-4">
        <TabBar tabs={tabs} layoutId="comms-tabs" defaultTab="comms" />
      </div>

      {activeTab === "crm" ? <CrmView /> : <CommsView />}
    </motion.div>
  );
}

export default function CommsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-[calc(100vh-48px)]">
          <Loader2 className="w-5 h-5 text-white/20 animate-spin" />
        </div>
      }
    >
      <CommsPageContent />
    </Suspense>
  );
}
