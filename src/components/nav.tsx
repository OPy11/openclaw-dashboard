"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Settings2,
  Bot,
  MessageSquare,
  FileText,
  Radio,
  BookOpen,
  Code2,
} from "lucide-react";

const navItems = [
  { href: "/", label: "الرئيسية", icon: LayoutDashboard },
  { href: "/ops", label: "العمليات", icon: Settings2 },
  { href: "/agents", label: "الوكلاء", icon: Bot },
  { href: "/chat", label: "المحادثة", icon: MessageSquare },
  { href: "/content", label: "المحتوى", icon: FileText },
  { href: "/comms", label: "التواصل", icon: Radio },
  { href: "/knowledge", label: "المعرفة", icon: BookOpen },
  { href: "/code", label: "الكود", icon: Code2 },
] as const;

export function Nav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-12 bg-background/80 backdrop-blur-xl border-b border-white/[0.06]">
      <div className="flex items-center h-full px-2 max-w-[1920px] mx-auto">
        <Link
          href="/"
          className="hidden md:flex items-center gap-2 px-3 me-1 shrink-0"
        >
          <div className="w-5 h-5 rounded-md bg-primary/20 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-primary" />
          </div>
          <span className="text-[11px] font-semibold tracking-wider uppercase text-foreground/70">
            OpenClaw
          </span>
        </Link>

        <div className="flex flex-1 items-center gap-0.5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex-1 flex items-center justify-center gap-1.5 h-8 rounded-lg transition-colors duration-150",
                  "text-[clamp(0.45rem,0.75vw,0.6875rem)] font-medium",
                  active
                    ? "text-primary bg-primary/[0.06]"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/[0.03]"
                )}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline truncate">{label}</span>
              </Link>
            );
          })}
        </div>

        <div className="hidden md:flex items-center gap-2 px-3 ms-1 shrink-0">
          <div className="flex items-center gap-1.5 text-[10px] text-muted font-mono">
            <div className="w-1.5 h-1.5 rounded-full bg-success pulse-dot" />
            مباشر
          </div>
        </div>
      </div>
    </nav>
  );
}
