"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useCallback } from "react";

interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

interface TabBarProps {
  tabs: Tab[];
  layoutId: string;
  defaultTab?: string;
}

export function TabBar({ tabs, layoutId, defaultTab }: TabBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || defaultTab || tabs[0]?.id;

  const setTab = useCallback(
    (tabId: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (tabId === (defaultTab || tabs[0]?.id)) {
        params.delete("tab");
      } else {
        params.set("tab", tabId);
      }
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams, defaultTab, tabs]
  );

  return (
    <div className="flex items-center gap-1 p-1 rounded-[14px] bg-white/[0.03] border border-white/[0.06]">
      {tabs.map((tab) => {
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setTab(tab.id)}
            className={cn(
              "relative flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-medium transition-colors duration-150",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground/70"
            )}
          >
            {active && (
              <motion.div
                layoutId={layoutId}
                className="absolute inset-0 bg-white/[0.06] border border-white/[0.08] rounded-[10px]"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {tab.icon}
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
