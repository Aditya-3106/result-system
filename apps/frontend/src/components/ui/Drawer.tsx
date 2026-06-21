import { X } from "lucide-react";
import { useEffect } from "react";
import { useUIStore } from "@/store/uiStore";

export function Drawer({
  title,
  children,
  footer,
}: {
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const closeDrawer = useUIStore((s) => s.closeDrawer);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [closeDrawer]);

  return (
    <>
      <div className="flex items-center justify-between px-6 py-4 border-b flex-shrink-0 bg-surface">
        <h2 className="text-lg font-semibold text-ink-900">{title}</h2>
        <button
          onClick={closeDrawer}
          className="p-2 -mr-2 text-ink-400 hover:text-ink-600 rounded-full hover:bg-canvas transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-6 overflow-y-auto flex-1">{children}</div>
      {footer && <div className="px-6 py-4 border-t bg-canvas/30 flex-shrink-0 flex justify-end gap-3">{footer}</div>}
    </>
  );
}
