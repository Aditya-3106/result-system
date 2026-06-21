import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { Card } from "./Card";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "brand",
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "brand" | "success" | "warning" | "danger";
}) {
  return (
    <Card className="p-0">
      <div className="flex items-center p-6 gap-4">
        <div
          className={cn("w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0", {
            "bg-brand-50 text-brand-500": tone === "brand",
            "bg-success-100 text-success-600": tone === "success",
            "bg-warning-100 text-warning-600": tone === "warning",
            "bg-danger-100 text-danger-600": tone === "danger",
          })}
        >
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-sm font-medium text-ink-600">{label}</p>
          <p className="text-2xl font-bold text-ink-900 mt-0.5">{value}</p>
        </div>
      </div>
    </Card>
  );
}
