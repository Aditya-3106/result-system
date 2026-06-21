import { PaginationMeta } from "@/lib/api/client";
import { Button } from "./Button";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Pagination({
  meta,
  onPageChange,
}: {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}) {
  if (meta.totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between py-3 border-t">
      <div className="text-sm text-ink-600">
        Showing {(meta.page - 1) * meta.pageSize + 1} to{" "}
        {Math.min(meta.page * meta.pageSize, meta.total)} of {meta.total} results
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={meta.page <= 1}
          onClick={() => onPageChange(meta.page - 1)}
        >
          <ChevronLeft className="w-4 h-4 mr-1" />
          Previous
        </Button>
        <span className="text-sm text-ink-900 font-medium px-2">
          Page {meta.page} of {meta.totalPages}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={meta.page >= meta.totalPages}
          onClick={() => onPageChange(meta.page + 1)}
        >
          Next
          <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>
  );
}
