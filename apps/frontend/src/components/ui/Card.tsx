import { cn } from "@/lib/cn";

export function Card({ className, children, title, actions }: { className?: string; children: React.ReactNode; title?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className={cn("bg-surface border rounded-lg shadow-sm overflow-hidden", className)}>
      {(title || actions) && (
        <div className="px-6 py-4 border-b flex items-center justify-between bg-canvas/30">
          {title && <h3 className="font-semibold text-ink-900">{title}</h3>}
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="p-6">
        {children}
      </div>
    </div>
  );
}
