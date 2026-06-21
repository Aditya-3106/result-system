import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useAuthStore } from "@/features/auth/auth.store";
import { studentApi } from "@/features/students/student.api";
import { subjectApi } from "@/features/subjects/subject.api";
import { examApi } from "@/features/exams/exam.api";
import { auditApi } from "@/features/audit/audit.api";
import { StatCard } from "@/components/ui/StatCard";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { GraduationCap, BookOpen, ClipboardList, Activity } from "lucide-react";
import type { Exam, AuditLog } from "@school-result/types";

export function DashboardPage() {
  const { user } = useAuthStore();
  const isAdmin = user?.role === "SCHOOL_ADMIN";

  const [stats, setStats] = useState({
    students: 0,
    subjects: 0,
    exams: 0,
  });
  const [recentExams, setRecentExams] = useState<Exam[]>([]);
  const [recentLogs, setRecentLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      setIsLoading(true);
      try {
        const [studentRes, subjectRes, examRes] = await Promise.all([
          studentApi.list({ limit: 1 }),
          subjectApi.list({ limit: 1 }),
          examApi.list({ limit: 5 }),
        ]);

        let logsRes;
        if (isAdmin) {
          logsRes = await auditApi.list({ limit: 5 });
        }

        setStats({
          students: studentRes.success && studentRes.meta ? studentRes.meta.total : 0,
          subjects: subjectRes.success && subjectRes.meta ? subjectRes.meta.total : 0,
          exams: examRes.success && examRes.meta ? examRes.meta.total : 0,
        });

        if (examRes.success) {
          setRecentExams(examRes.data);
        }

        if (logsRes && logsRes.success) {
          setRecentLogs(logsRes.data);
        }
      } finally {
        setIsLoading(false);
      }
    }

    fetchDashboard();
  }, [isAdmin]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <h1 className="font-display font-bold text-display-lg text-ink-900">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display font-bold text-display-lg text-ink-900">
        Welcome back, {user?.name.split(" ")[0]}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard
          icon={GraduationCap}
          label="Total Students"
          value={stats.students}
          tone="brand"
        />
        <StatCard
          icon={BookOpen}
          label="Subjects"
          value={stats.subjects}
          tone="warning"
        />
        <StatCard
          icon={ClipboardList}
          label="Exams"
          value={stats.exams}
          tone="success"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Card title="Recent Exams">
          {recentExams.length === 0 ? (
            <div className="py-8 text-center text-ink-600">No exams created yet.</div>
          ) : (
            <div className="space-y-4">
              {recentExams.map((exam) => (
                <div key={exam.id} className="flex items-center justify-between pb-4 border-b last:border-0 last:pb-0">
                  <div>
                    <h4 className="font-medium text-ink-900">{exam.name}</h4>
                    <p className="text-sm text-ink-600">{exam.academicYear} • {exam.term}</p>
                  </div>
                  <Badge tone={
                    exam.status === "PUBLISHED" ? "success" : 
                    exam.status === "COMPLETED" ? "ink" : "warning"
                  }>
                    {exam.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4 pt-4 border-t">
            <Link to="/exams" className="text-sm font-medium text-brand-500 hover:text-brand-600">
              View all exams →
            </Link>
          </div>
        </Card>

        {isAdmin && (
          <Card title="Recent Activity">
            {recentLogs.length === 0 ? (
              <div className="py-8 text-center text-ink-600">No activity yet.</div>
            ) : (
              <div className="space-y-4">
                {recentLogs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 pb-4 border-b last:border-0 last:pb-0">
                    <div className="w-8 h-8 rounded-full bg-canvas flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Activity className="w-4 h-4 text-ink-600" />
                    </div>
                    <div>
                      <p className="text-sm text-ink-900">
                        <span className="font-medium">{log.user?.name || "System"}</span>{" "}
                        {log.action.replace(/_/g, " ").toLowerCase()}{" "}
                        <span className="font-medium text-ink-600">{log.entityType.toLowerCase()}</span>
                      </p>
                      <p className="text-xs text-ink-400 mt-1">
                        {new Date(log.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 pt-4 border-t">
              <Link to="/audit-log" className="text-sm font-medium text-brand-500 hover:text-brand-600">
                View full audit log →
              </Link>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
