import { forwardRef } from "react";
import { cn } from "@/lib/cn";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, id, ...props }, ref) => {
    return (
      <div className={cn("w-full", className)}>
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-ink-900 mb-1">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            "w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 disabled:bg-canvas disabled:text-ink-400 transition-colors",
            error
              ? "border-danger-500 focus:ring-danger-500"
              : "border-border focus:ring-brand-500"
          )}
          {...props}
        />
        {error && <p className="mt-1 text-sm text-danger-600">{error}</p>}
        {hint && !error && <p className="mt-1 text-sm text-ink-400">{hint}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";
