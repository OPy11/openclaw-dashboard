"use client";

import { motion } from "framer-motion";
import { DashboardOverview } from "@/components/dashboard-overview";

export default function HomePage() {
  return (
    <div className="px-3 sm:px-4 lg:px-6 py-4 sm:py-6 max-w-[1920px] mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <DashboardOverview />
      </motion.div>
    </div>
  );
}
