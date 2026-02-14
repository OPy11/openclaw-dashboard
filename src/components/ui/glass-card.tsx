"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { forwardRef } from "react";

interface GlassCardProps extends HTMLMotionProps<"div"> {
  index?: number;
  hoverable?: boolean;
  padding?: "sm" | "md" | "lg";
}

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, children, index = 0, hoverable = false, padding = "md", ...props }, ref) => {
    const paddingClass = {
      sm: "p-3",
      md: "p-4 sm:p-5",
      lg: "p-5 sm:p-6",
    }[padding];

    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.35,
          delay: index * 0.05,
          ease: [0.25, 0.46, 0.45, 0.94] as const,
        }}
        whileHover={hoverable ? { scale: 1.01, transition: { duration: 0.2 } } : undefined}
        className={cn(
          "rounded-[18px] bg-white/[0.03] backdrop-blur-xl border border-white/[0.06]",
          hoverable && "cursor-pointer hover:bg-white/[0.05] transition-colors duration-200",
          paddingClass,
          className
        )}
        {...props}
      >
        {children}
      </motion.div>
    );
  }
);

GlassCard.displayName = "GlassCard";
