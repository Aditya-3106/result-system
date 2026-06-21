import { Card } from "@/components/ui/Card";
import type { Exam } from "@school-result/types";
import { format } from "date-fns";

export function OverviewTab({ exam }: { exam: Exam }) {
  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <p className="text-sm text-ink-600 mb-1">Academic Year</p>
          <p className="text-lg font-semibold text-ink-900">{exam.academicYear}</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-ink-600 mb-1">Term</p>
          <p className="text-lg font-semibold text-ink-900">{exam.term}</p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-ink-600 mb-1">Exam Date</p>
          <p className="text-lg font-semibold text-ink-900">{format(new Date(exam.date), "MMMM d, yyyy")}</p>
        </Card>
      </div>

      <Card title="Exam Details" className="mt-6">
        <div className="space-y-4 text-sm text-ink-900">
          <div className="flex items-center justify-between py-2 border-b">
            <span className="text-ink-600">Created At</span>
            <span>{new Date(exam.createdAt).toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b">
            <span className="text-ink-600">Last Updated</span>
            <span>{new Date(exam.updatedAt).toLocaleString()}</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-ink-600">Current Status</span>
            <span className="font-medium">{exam.status}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
