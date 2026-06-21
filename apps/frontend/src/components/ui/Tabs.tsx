import { cn } from "@/lib/cn";

export interface TabItem {
  id: string;
  label: string;
  disabled?: boolean;
  indicator?: boolean;
}

export function Tabs({
  items,
  activeId,
  onChange,
  className,
}: {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex border-b border-border overflow-x-auto no-scrollbar", className)}>
      {items.map((item) => {
        const isActive = activeId === item.id;
        return (
          <button
            key={item.id}
            disabled={item.disabled}
            onClick={() => onChange(item.id)}
            className={cn(
              "px-4 py-3 text-sm font-medium transition-colors relative whitespace-nowrap",
              isActive ? "text-brand-600" : "text-ink-600 hover:text-ink-900",
              item.disabled ? "opacity-50 pointer-events-none" : ""
            )}
          >
            <div className="flex items-center gap-2">
              {item.label}
              {item.indicator && (
                <div className="w-2 h-2 rounded-full bg-gold-500" />
              )}
            </div>
            {isActive && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-500 rounded-t-full" />
            )}
          </button>
        );
      })}
    </div>
  );
}
