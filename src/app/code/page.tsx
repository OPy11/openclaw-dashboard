"use client";

import { motion } from "framer-motion";
import { CodePipeline } from "@/components/code-pipeline";

export default function CodePage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="px-3 sm:px-4 lg:px-6 py-4 sm:py-6 max-w-[1920px] mx-auto"
    >
      <CodePipeline />
    </motion.div>
  );
}
