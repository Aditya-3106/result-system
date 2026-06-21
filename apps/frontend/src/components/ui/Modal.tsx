import { X } from "lucide-react";
import { useEffect } from "react";
import { useUIStore } from "@/store/uiStore";

export function Modal({
  title,
  children,
  footer,
}: {
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const closeModal = useUIStore((s) => s.closeModal);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [closeModal]);

  return (
    <div className="flex flex-col max-h-[90vh]">
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <h2 className="text-lg font-semibold text-ink-900">{title}</h2>
        <button
          onClick={closeModal}
          className="p-2 -mr-2 text-ink-400 hover:text-ink-600 rounded-full hover:bg-canvas transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      <div className="p-6 overflow-y-auto">{children}</div>
      {footer && <div className="px-6 py-4 border-t bg-canvas/30 rounded-b-lg flex justify-end gap-3">{footer}</div>}
    </div>
  );
}
