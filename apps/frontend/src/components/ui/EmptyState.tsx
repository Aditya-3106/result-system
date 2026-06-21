import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center p-8 text-center", className)}>
      <div className="w-12 h-12 rounded-full bg-brand-50 flex items-center justify-center mb-4">
        <Icon className="w-6 h-6 text-brand-500" />
      </div>
      <h3 className="text-lg font-semibold text-ink-900 mb-1">{title}</h3>
      <p className="text-ink-600 mb-6 max-w-sm">{description}</p>
      {action}
    </div>
  );
}
