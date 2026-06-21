import { cn } from "@/lib/cn";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: "neutral" | "info" | "success" | "danger" | "warning" | "ink";
  stamp?: boolean;
}

export function Badge({ tone = "neutral", stamp = false, className, children, ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wide",
        {
          "bg-canvas text-ink-600": tone === "neutral",
          "bg-info-100 text-info-600": tone === "info",
          "bg-success-100 text-success-600": tone === "success",
          "bg-danger-100 text-danger-600": tone === "danger",
          "bg-warning-100 text-warning-600": tone === "warning",
          "bg-brand-700 text-white": tone === "ink",
          
          // Stamp treatment: -1.5deg rotation, bordered pill, inset shadow
          "rounded-full border-2 transform -rotate-1 shadow-inner": stamp,
          "border-success-500 text-success-600 bg-transparent": stamp && tone === "success",
          "border-danger-500 text-danger-600 bg-transparent": stamp && tone === "danger",
          "border-brand-700 text-brand-700 bg-transparent": stamp && tone === "ink",
        },
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
