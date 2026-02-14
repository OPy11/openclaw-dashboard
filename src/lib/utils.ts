import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (seconds < 60) return "الآن";
  if (minutes < 60) return `منذ ${minutes}د`;
  if (hours < 24) return `منذ ${hours}س`;
  if (days < 7) return `منذ ${days}ي`;
  return new Date(timestamp).toLocaleDateString("ar-SA", { month: "short", day: "numeric" });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("ar-SA", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + "...";
}

export function statusColor(status: string): string {
  const map: Record<string, string> = {
    up: "text-success",
    down: "text-destructive",
    healthy: "text-success",
    unhealthy: "text-destructive",
    active: "text-success",
    inactive: "text-muted",
    success: "text-success",
    error: "text-destructive",
    warning: "text-warning",
    pending: "text-warning",
    running: "text-accent",
    draft: "text-muted-foreground",
    review: "text-warning",
    approved: "text-success",
    published: "text-primary",
    completed: "text-success",
    cancelled: "text-muted",
    critical: "text-destructive",
    high: "text-warning",
    medium: "text-primary",
    low: "text-muted-foreground",
  };
  return map[status.toLowerCase()] || "text-foreground";
}

export function statusDot(status: string): string {
  const map: Record<string, string> = {
    up: "bg-success",
    down: "bg-destructive",
    healthy: "bg-success",
    unhealthy: "bg-destructive",
    active: "bg-success",
    inactive: "bg-muted",
    success: "bg-success",
    error: "bg-destructive",
    warning: "bg-warning",
    pending: "bg-warning",
    running: "bg-accent",
  };
  return map[status.toLowerCase()] || "bg-muted";
}
