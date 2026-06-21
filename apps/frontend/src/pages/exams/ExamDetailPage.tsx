import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router";
import { examApi } from "@/features/exams/exam.api";
import { Tabs } from "@/components/ui/Tabs";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { Badge } from "@/components/ui/Badge";
import { ArrowLeft } from "lucide-react";
import type { Exam } from "@school-result/types";

import { OverviewTab } from "./tabs/OverviewTab";
import { ManageMarksTab } from "./tabs/ManageMarksTab";
import { ResultsTab } from "./tabs/ResultsTab";

export function ExamDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [exam, setExam] = useState<Exam | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    async function fetchExam() {
      if (!id) return;
      setIsLoading(true);
      const res = await examApi.get(id);
      if (res.success) {
        setExam(res.data);
      }
      setIsLoading(false);
    }
    fetchExam();
  }, [id]);

  if (isLoading) return <Skeleton lines={8} className="h-8 mb-4 max-w-2xl" />;
  if (!exam) return <div>Exam not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate("/exams")} className="px-2">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="font-display font-bold text-display-lg text-ink-900">{exam.name}</h1>
            <Badge tone={
              exam.status === "PUBLISHED" ? "success" : 
              exam.status === "COMPLETED" ? "ink" : "warning"
            }>
              {exam.status}
            </Badge>
          </div>
          <p className="text-ink-600">{exam.academicYear} • {exam.term} • {new Date(exam.date).toLocaleDateString()}</p>
        </div>
      </div>

      <div className="bg-surface border rounded-lg overflow-hidden shadow-sm">
        <Tabs
          activeId={activeTab}
          onChange={setActiveTab}
          items={[
            { id: "overview", label: "Overview" },
            { id: "subjects", label: "Manage Marks" },
            { id: "results", label: "Results & PDF" },
          ]}
        />
        <div className="bg-canvas/10">
          {activeTab === "overview" && <OverviewTab exam={exam} />}
          {activeTab === "subjects" && <ManageMarksTab exam={exam} />}
          {activeTab === "results" && <ResultsTab exam={exam} />}
        </div>
      </div>
    </div>
  );
}
