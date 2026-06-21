import { useEffect } from "react";
import { Link } from "react-router";
import { useStudentStore } from "@/features/students/student.store";
import { DataTable } from "@/components/ui/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Drawer } from "@/components/ui/Drawer";
import { StudentForm } from "@/features/students/StudentForm";
import { useUIStore } from "@/store/uiStore";
import { Plus, Inbox, FileSpreadsheet, Pencil, Trash2 } from "lucide-react";
import type { Student } from "@school-result/types";

export function StudentsListPage() {
  const { items, meta, isLoading, fetchList, filters, setFilters, remove, isMutating } = useStudentStore();
  const { openDrawer, openModal, closeDrawer } = useUIStore();

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const handleEdit = (student: Student) => {
    openDrawer(
      <Drawer
        title="Edit Student"
        footer={
          <>
            <Button variant="ghost" onClick={closeDrawer}>Cancel</Button>
            <Button form="student-form" type="submit" isLoading={isMutating}>Save Changes</Button>
          </>
        }
      >
        <StudentForm student={student} />
      </Drawer>
    );
  };

  const openCreateDrawer = () => {
    openDrawer(
      <Drawer
        title="Add Student"
        footer={
          <>
            <Button variant="ghost" onClick={closeDrawer}>Cancel</Button>
            <Button form="student-form" type="submit" isLoading={isMutating}>Create Student</Button>
          </>
        }
      >
        <StudentForm />
      </Drawer>
    );
  };

  const handleDelete = (student: Student) => {
    openModal(
      <ConfirmDialog
        title="Delete Student"
        description="This soft-deletes the student — their past results are unaffected."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={() => remove(student.id)}
      />
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-bold text-display-lg text-ink-900">Students</h1>
        <div className="flex items-center gap-3">
          <Link to="/students/import">
            <Button variant="secondary">
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              Import Excel
            </Button>
          </Link>
          <Button onClick={openCreateDrawer}>
            <Plus className="w-4 h-4 mr-2" />
            Add Student
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4 bg-surface p-4 rounded-lg border shadow-sm">
        <Input
          placeholder="Search by name or roll..."
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
          className="max-w-xs"
        />
        <Select
          options={[
            { label: "All Statuses", value: "" },
            { label: "Active", value: "ACTIVE" },
            { label: "Inactive", value: "INACTIVE" },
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
            icon={Inbox}
            title="No students found"
            description="Add your first student or import a spreadsheet to get started."
            action={
              <Button onClick={openCreateDrawer} className="mt-4">
                <Plus className="w-4 h-4 mr-2" />
                Add Student
              </Button>
            }
          />
        }
        columns={[
          {
            key: "roll",
            header: "Roll Number",
            render: (s) => <span className="font-mono font-medium">{s.rollNumber}</span>,
          },
          { key: "name", header: "Full Name", render: (s) => s.fullName },
          {
            key: "status",
            header: "Status",
            render: (s) => (
              <Badge tone={s.status === "ACTIVE" ? "success" : "neutral"}>
                {s.status}
              </Badge>
            ),
          },
          {
            key: "actions",
            header: "",
            className: "text-right",
            render: (s) => (
              <div className="flex items-center justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => handleEdit(s)}>
                  <Pencil className="w-4 h-4 text-ink-600" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(s)}>
                  <Trash2 className="w-4 h-4 text-danger-600" />
                </Button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
