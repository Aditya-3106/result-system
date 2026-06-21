import { cn } from "@/lib/cn";
import { AlertTriangle, XCircle } from "lucide-react";

export interface PreviewRow {
  _originalIndex: number;
  _errors: { column?: string; message: string; severity: "WARNING" | "ERROR" }[];
  [key: string]: any;
}

export function SheetPreviewTable({
  columns,
  rows,
}: {
  columns: string[];
  rows: PreviewRow[];
}) {
  if (rows.length === 0) return null;

  return (
    <div className="bg-surface rounded-lg border flex flex-col max-h-96 overflow-hidden">
      <div className="overflow-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead className="sticky top-0 bg-canvas z-10 shadow-sm">
            <tr>
              <th className="px-4 py-3 border-b text-xs font-semibold text-ink-600 uppercase tracking-wide w-12 text-center">
                #
              </th>
              {columns.map((col) => (
                <th key={col} className="px-4 py-3 border-b text-xs font-semibold text-ink-600 uppercase tracking-wide whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row, i) => {
              const hasErrors = row._errors.some(e => e.severity === "ERROR");
              const hasWarnings = row._errors.some(e => e.severity === "WARNING") && !hasErrors;
              
              return (
                <tr
                  key={i}
                  className={cn(
                    "transition-colors group",
                    hasErrors ? "bg-danger-50/50" : hasWarnings ? "bg-warning-50/50" : "hover:bg-canvas/50"
                  )}
                >
                  <td className="px-4 py-3 text-sm text-ink-400 text-center font-mono border-r bg-canvas/20">
                    {row._originalIndex}
                  </td>
                  {columns.map((col) => {
                    const cellError = row._errors.find(e => e.column === col);
                    return (
                      <td key={col} className="px-4 py-3 text-sm text-ink-900 font-mono whitespace-nowrap relative">
                        <span className={cn(
                          "relative z-10",
                          cellError?.severity === "ERROR" ? "text-danger-700 font-bold" : "",
                          cellError?.severity === "WARNING" ? "text-warning-700 font-bold" : ""
                        )}>
                          {row[col] !== undefined && row[col] !== null ? String(row[col]) : <span className="text-ink-300 italic">Empty</span>}
                        </span>
                        
                        {cellError && (
                          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center group-hover:opacity-100 opacity-0 transition-opacity z-20">
                            <div className="bg-surface text-xs shadow-md border rounded px-2 py-1 absolute right-full mr-2 whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                              {cellError.message}
                            </div>
                            {cellError.severity === "ERROR" ? (
                              <XCircle className="w-4 h-4 text-danger-500 bg-surface rounded-full" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-warning-500 bg-surface rounded-full" />
                            )}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
