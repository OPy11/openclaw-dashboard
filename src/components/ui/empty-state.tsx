import { cn } from "@/lib/utils";
import { Inbox } from "lucide-react";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  className?: string;
  children?: React.ReactNode;
}

export function EmptyState({ icon, title, description, className, children }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-12 px-4 text-center", className)}>
      <div className="w-10 h-10 rounded-2xl bg-white/[0.04] border border-white/[0.06] flex items-center justify-center mb-3 text-muted">
        {icon || <Inbox className="w-4 h-4" />}
      </div>
      <h3 className="text-sm font-medium text-foreground/80 mb-1">{title}</h3>
      {description && (
        <p className="text-xs text-muted-foreground max-w-[280px]">{description}</p>
      )}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
