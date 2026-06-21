import { useEffect } from "react";
import { Link, useNavigate } from "react-router";
import { useExamStore } from "@/features/exams/exam.store";
import { useAuthStore } from "@/features/auth/auth.store";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Drawer } from "@/components/ui/Drawer";
import { ExamForm } from "@/features/exams/ExamForm";
import { useUIStore } from "@/store/uiStore";
import { Plus, ClipboardList, Pencil, Trash2, ArrowRight } from "lucide-react";
import type { Exam } from "@school-result/types";

export function ExamsListPage() {
  const { items, meta, isLoading, fetchList, filters, setFilters, remove, updateStatus, isMutating } = useExamStore();
  const { openDrawer, openModal, closeDrawer } = useUIStore();
  const { user } = useAuthStore();
  const isAdmin = user?.role === "SCHOOL_ADMIN";
  const navigate = useNavigate();

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const handleEdit = (exam: Exam) => {
    openDrawer(
      <Drawer
        title="Edit Exam"
        footer={
          <>
            <Button variant="ghost" onClick={closeDrawer}>Cancel</Button>
            <Button form="exam-form" type="submit" isLoading={isMutating}>Save Changes</Button>
          </>
        }
      >
        <ExamForm exam={exam} />
      </Drawer>
    );
  };

  const openCreateDrawer = () => {
    openDrawer(
      <Drawer
        title="Create Exam"
        footer={
          <>
            <Button variant="ghost" onClick={closeDrawer}>Cancel</Button>
            <Button form="exam-form" type="submit" isLoading={isMutating}>Create Exam</Button>
          </>
        }
      >
        <ExamForm />
      </Drawer>
    );
  };

  const handleDelete = (exam: Exam) => {
    openModal(
      <ConfirmDialog
        title="Delete Exam"
        description="This will permanently delete the exam and all associated marks. It cannot be recovered."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={() => remove(exam.id)}
      />
    );
  };

  const handlePublish = (exam: Exam) => {
    openModal(
      <ConfirmDialog
        title="Publish Exam"
        description="This will mark the exam as PUBLISHED, allowing teachers to start entering marks."
        confirmLabel="Publish"
        onConfirm={() => updateStatus(exam.id, "PUBLISHED")}
      />
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-bold text-display-lg text-ink-900">Exams</h1>
        {isAdmin && (
          <Button onClick={openCreateDrawer}>
            <Plus className="w-4 h-4 mr-2" />
            Create Exam
          </Button>
        )}
      </div>

      <div className="flex items-center gap-4 bg-surface p-4 rounded-lg border shadow-sm">
        <Input
          placeholder="Search exams..."
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
          className="max-w-xs"
        />
        <Select
          options={[
            { label: "All Statuses", value: "" },
            { label: "Draft", value: "DRAFT" },
            { label: "Published", value: "PUBLISHED" },
            { label: "Completed", value: "COMPLETED" },
          ]}
          value={filters.status}
          onChange={(e) => setFilters({ status: e.target.value })}
          className="max-w-[200px]"
        />
      </div>

      <DataTable
        isLoading={isLoading}
        rows={items}
        pagination={{
          meta,
          onPageChange: (page) => fetchList(page),
        }}
        emptyState={
          <EmptyState
            icon={ClipboardList}
            title="No exams found"
            description="Create an exam to start recording marks."
            action={
              isAdmin ? (
                <Button onClick={openCreateDrawer} className="mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  Create Exam
                </Button>
              ) : null
            }
          />
        }
        columns={[
          { 
            key: "name", 
            header: "Exam Name", 
            render: (s) => (
              <div>
                <div className="font-medium text-ink-900">{s.name}</div>
                <div className="text-xs text-ink-400 mt-0.5">{new Date(s.date).toLocaleDateString()}</div>
              </div>
            )
          },
          { key: "academicYear", header: "Academic Year", render: (s) => s.academicYear },
          { key: "term", header: "Term", render: (s) => s.term },
          {
            key: "status",
            header: "Status",
            render: (s) => (
              <Badge tone={
                s.status === "PUBLISHED" ? "success" : 
                s.status === "COMPLETED" ? "ink" : "warning"
              }>
                {s.status}
              </Badge>
            ),
          },
          {
            key: "actions",
            header: "",
            className: "text-right",
            render: (s: Exam) => (
              <div className="flex items-center justify-end gap-2">
                <Button variant="secondary" size="sm" onClick={() => navigate(`/exams/${s.id}`)}>
                  Manage Marks
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
                
                {isAdmin && s.status === "DRAFT" && (
                  <Button variant="ghost" size="sm" onClick={() => handlePublish(s)}>
                    Publish
                  </Button>
                )}

                {isAdmin && (
                  <>
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(s)}>
                      <Pencil className="w-4 h-4 text-ink-600" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(s)}>
                      <Trash2 className="w-4 h-4 text-danger-600" />
                    </Button>
                  </>
                )}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
