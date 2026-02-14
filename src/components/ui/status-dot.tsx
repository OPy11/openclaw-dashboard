import { cn } from "@/lib/utils";
import { statusDot } from "@/lib/utils";

interface StatusDotProps {
  status: string;
  pulse?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function StatusDot({ status, pulse = false, size = "sm", className }: StatusDotProps) {
  const sizeClass = {
    sm: "w-1.5 h-1.5",
    md: "w-2 h-2",
    lg: "w-2.5 h-2.5",
  }[size];

  return (
    <span
      className={cn(
        "inline-block rounded-full shrink-0",
        sizeClass,
        statusDot(status),
        pulse && "pulse-dot",
        className
      )}
    />
  );
}
