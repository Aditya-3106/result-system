import { cn } from "@/lib/cn";
import { Check } from "lucide-react";

export function Stepper({
  steps,
  activeStep,
}: {
  steps: string[];
  activeStep: number;
}) {
  return (
    <div className="flex items-center w-full">
      {steps.map((step, idx) => {
        const isCompleted = idx < activeStep;
        const isActive = idx === activeStep;
        
        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center relative">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-colors z-10 bg-surface",
                  isCompleted
                    ? "bg-brand-500 border-brand-500 text-white"
                    : isActive
                    ? "border-brand-500 text-brand-600"
                    : "border-border text-ink-400"
                )}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : idx + 1}
              </div>
              <span
                className={cn(
                  "absolute top-10 text-xs font-medium whitespace-nowrap",
                  isActive || isCompleted ? "text-ink-900" : "text-ink-400"
                )}
              >
                {step}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div
                className={cn(
                  "flex-1 h-0.5 mx-4 transition-colors",
                  isCompleted ? "bg-brand-500" : "bg-border"
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
