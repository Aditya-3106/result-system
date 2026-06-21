import { ReactNode } from "react";
import { Skeleton } from "./Skeleton";
import { Pagination } from "./Pagination";
import { PaginationMeta } from "@/lib/api/client";
import { cn } from "@/lib/cn";

export interface Column<T> {
  key: string;
  header: string;
  render: (item: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  isLoading: boolean;
  emptyState: ReactNode;
  onRowClick?: (item: T) => void;
  pagination?: {
    meta: PaginationMeta | null;
    onPageChange: (page: number) => void;
  };
}

export function DataTable<T extends { id: string | number }>({
  columns,
  rows,
  isLoading,
  emptyState,
  onRowClick,
  pagination,
}: DataTableProps<T>) {
  if (isLoading && rows.length === 0) {
    return (
      <div className="bg-surface rounded-lg border overflow-hidden">
        <div className="flex border-b bg-canvas/30 px-6 py-3">
          {columns.map((col) => (
            <div key={col.key} className={cn("flex-1 text-xs font-semibold text-ink-600 uppercase tracking-wide", col.className)}>
              {col.header}
            </div>
          ))}
        </div>
        <div className="p-6">
          <Skeleton lines={5} className="h-10 mb-4" />
        </div>
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="bg-surface rounded-lg border">
        {emptyState}
      </div>
    );
  }

  return (
    <div className="bg-surface rounded-lg border flex flex-col">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-canvas/30 border-b">
              {columns.map((col) => (
                <th key={col.key} className={cn("px-6 py-3 text-xs font-semibold text-ink-600 uppercase tracking-wide whitespace-nowrap", col.className)}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr
                key={row.id}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  "transition-colors",
                  onRowClick ? "cursor-pointer hover:bg-canvas/50" : ""
                )}
              >
                {columns.map((col) => (
                  <td key={col.key} className={cn("px-6 py-4 text-sm text-ink-900", col.className)}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pagination?.meta && (
        <div className="px-6">
          <Pagination meta={pagination.meta} onPageChange={pagination.onPageChange} />
        </div>
      )}
    </div>
  );
}
