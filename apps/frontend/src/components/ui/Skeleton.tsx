import { cn } from "@/lib/cn";

export function Skeleton({
  className,
  lines = 1,
}: {
  className?: string;
  lines?: number;
}) {
  if (lines > 1) {
    return (
      <div className="space-y-2 w-full">
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn("h-4 bg-ink-400/20 rounded animate-pulse w-full", className)}
          />
        ))}
      </div>
    );
  }

  return <div className={cn("bg-ink-400/20 rounded animate-pulse", className)} />;
}
