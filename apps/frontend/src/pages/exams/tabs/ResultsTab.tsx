import { useState, useEffect } from "react";
import { resultApi } from "@/features/results/result.api";
import { useUIStore } from "@/store/uiStore";
import { Button } from "@/components/ui/Button";
import { JobStatusBanner } from "@/components/ui/JobStatusBanner";
import { Calculator, DownloadCloud, FileText } from "lucide-react";
import type { Exam, JobStatus } from "@school-result/types";

export function ResultsTab({ exam }: { exam: Exam }) {
  const [calcStatus, setCalcStatus] = useState<JobStatus | null>(null);
  const [calcError, setCalcError] = useState<string | null>(null);
  const [batchId, setBatchId] = useState<string | null>(null);
  const [isTriggering, setIsTriggering] = useState(false);
  const pushToast = useUIStore((s) => s.pushToast);

  // Simple polling if we have a running batch
  useEffect(() => {
    if (!batchId || calcStatus === "SUCCESS" || calcStatus === "FAILED") return;
    
    const interval = setInterval(async () => {
      try {
        const res = await resultApi.getCalculationStatus(exam.id, batchId);
        if (res.success) {
          setCalcStatus(res.data.status);
          setCalcError(res.data.error);
        }
      } catch (e) {}
    }, 2000);
    
    return () => clearInterval(interval);
  }, [batchId, calcStatus, exam.id]);

  const handleCalculate = async () => {
    setIsTriggering(true);
    try {
      const res = await resultApi.calculate(exam.id);
      if (res.success) {
        setBatchId(res.data.batchId);
        setCalcStatus("PENDING");
        pushToast({ type: "success", message: "Calculation job started" });
      } else {
        pushToast({ type: "error", message: res.error.message });
      }
    } finally {
      setIsTriggering(false);
    }
  };

  const handleDownloadZip = () => {
    window.open(`/api/exams/${exam.id}/results/pdf/zip`, "_blank");
  };

  const isCompleted = exam.status === "COMPLETED";

  return (
    <div className="p-6 space-y-8">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-ink-900">1. Generate Results</h3>
            <p className="text-sm text-ink-600">Calculate grades, GPA, and rank for all students based on uploaded marks.</p>
          </div>
          <Button onClick={handleCalculate} isLoading={isTriggering}>
            <Calculator className="w-4 h-4 mr-2" />
            Start Calculation
          </Button>
        </div>

        {calcStatus && (
          <JobStatusBanner
            status={calcStatus}
            errorMessage={calcError}
            title="Result Calculation"
            description="Calculating total marks, grades, and applying rules..."
          />
        )}
      </div>

      <div className="space-y-4 border-t pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-ink-900">2. Review & Publish</h3>
            <p className="text-sm text-ink-600">Publishing locks the exam and allows PDF generation.</p>
          </div>
          <Button variant="secondary" disabled={exam.status !== "PUBLISHED"}>
            <FileText className="w-4 h-4 mr-2" />
            Publish Exam
          </Button>
        </div>
      </div>

      <div className="space-y-4 border-t pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-ink-900">3. Download PDFs</h3>
            <p className="text-sm text-ink-600">Generate a ZIP file containing individual PDF report cards for all students.</p>
          </div>
          <Button variant="secondary" onClick={handleDownloadZip}>
            <DownloadCloud className="w-4 h-4 mr-2" />
            Download ZIP
          </Button>
        </div>
      </div>
    </div>
  );
}
