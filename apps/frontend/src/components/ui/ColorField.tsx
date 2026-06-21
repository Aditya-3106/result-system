import { cn } from "@/lib/cn";
import { forwardRef } from "react";

export interface ColorFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
}

export const ColorField = forwardRef<HTMLInputElement, ColorFieldProps>(
  ({ label, value, onChange, className, id, ...props }, ref) => {
    return (
      <div className={cn("w-full", className)}>
        <label htmlFor={id} className="block text-sm font-medium text-ink-900 mb-1">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={value}
            onChange={onChange}
            className="w-10 h-10 p-1 border rounded cursor-pointer shrink-0"
          />
          <input
            ref={ref}
            id={id}
            type="text"
            value={value}
            onChange={onChange}
            placeholder="#000000"
            className="flex-1 px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono text-sm uppercase"
            {...props}
          />
        </div>
      </div>
    );
  }
);
ColorField.displayName = "ColorField";
