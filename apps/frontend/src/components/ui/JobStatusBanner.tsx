import { JobStatus } from "@school-result/types";
import { cn } from "@/lib/cn";
import { CheckCircle2, Loader2, XCircle, Clock } from "lucide-react";

export function JobStatusBanner({
  status,
  errorMessage,
  title = "Processing...",
  description = "This might take a moment.",
}: {
  status: JobStatus;
  errorMessage?: string | null;
  title?: string;
  description?: string;
}) {
  const isRunning = status === "RUNNING";
  const isPending = status === "PENDING";
  const isSuccess = status === "SUCCESS";
  const isFailed = status === "FAILED";

  return (
    <div
      className={cn("p-4 rounded-lg border flex items-start gap-4", {
        "bg-info-50 border-info-200": isRunning,
        "bg-canvas border-border": isPending,
        "bg-success-50 border-success-200": isSuccess,
        "bg-danger-50 border-danger-200": isFailed,
      })}
    >
      <div className="flex-shrink-0 mt-0.5">
        {isRunning && <Loader2 className="w-5 h-5 text-info-500 animate-spin" />}
        {isPending && <Clock className="w-5 h-5 text-ink-400" />}
        {isSuccess && <CheckCircle2 className="w-5 h-5 text-success-600" />}
        {isFailed && <XCircle className="w-5 h-5 text-danger-600" />}
      </div>
      <div className="flex-1">
        <h4
          className={cn("text-sm font-semibold mb-1", {
            "text-info-900": isRunning,
            "text-ink-900": isPending,
            "text-success-900": isSuccess,
            "text-danger-900": isFailed,
          })}
        >
          {isSuccess ? "Completed successfully" : isFailed ? "Failed" : title}
        </h4>
        <p
          className={cn("text-sm", {
            "text-info-700": isRunning,
            "text-ink-600": isPending,
            "text-success-700": isSuccess,
            "text-danger-700": isFailed,
          })}
        >
          {isFailed && errorMessage ? errorMessage : isSuccess ? "The job has finished." : description}
        </p>
      </div>
    </div>
  );
}
