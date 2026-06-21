import { useUIStore } from "@/store/uiStore";
import { cn } from "@/lib/cn";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";

const icons = {
  success: <CheckCircle2 className="w-5 h-5 text-success-600" />,
  error: <XCircle className="w-5 h-5 text-danger-600" />,
  warning: <AlertTriangle className="w-5 h-5 text-warning-600" />,
  info: <Info className="w-5 h-5 text-info-600" />,
};

const bgs = {
  success: "bg-success-100 border-success-500",
  error: "bg-danger-100 border-danger-500",
  warning: "bg-warning-100 border-warning-500",
  info: "bg-info-100 border-info-500",
};

const textColors = {
  success: "text-success-600",
  error: "text-danger-600",
  warning: "text-warning-600",
  info: "text-info-600",
};

export function ToastStack() {
  const { toasts, removeToast } = useUIStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "pointer-events-auto flex items-start gap-3 p-4 rounded-lg border shadow-lg",
            bgs[toast.type]
          )}
        >
          <div className="flex-shrink-0 mt-0.5">{icons[toast.type]}</div>
          <div className="flex-1">
            {toast.title && <h4 className={cn("text-sm font-bold", textColors[toast.type])}>{toast.title}</h4>}
            <p className={cn("text-sm", textColors[toast.type])}>{toast.message}</p>
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className={cn("flex-shrink-0 p-1 rounded hover:bg-black/5 transition-colors", textColors[toast.type])}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
