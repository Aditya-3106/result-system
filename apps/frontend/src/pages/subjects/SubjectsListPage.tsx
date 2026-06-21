import { useEffect } from "react";
import { useSubjectStore } from "@/features/subjects/subject.store";
import { useAuthStore } from "@/features/auth/auth.store";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Drawer } from "@/components/ui/Drawer";
import { SubjectForm } from "@/features/subjects/SubjectForm";
import { useUIStore } from "@/store/uiStore";
import { Plus, Inbox, Pencil, Trash2, BookOpen } from "lucide-react";
import type { Subject } from "@school-result/types";

export function SubjectsListPage() {
  const { items, meta, isLoading, fetchList, filters, setFilters, remove, isMutating } = useSubjectStore();
  const { openDrawer, openModal, closeDrawer } = useUIStore();
  const { user } = useAuthStore();
  const isAdmin = user?.role === "SCHOOL_ADMIN";

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const handleEdit = (subject: Subject) => {
    openDrawer(
      <Drawer
        title="Edit Subject"
        footer={
          <>
            <Button variant="ghost" onClick={closeDrawer}>Cancel</Button>
            <Button form="subject-form" type="submit" isLoading={isMutating}>Save Changes</Button>
          </>
        }
      >
        <SubjectForm subject={subject} />
      </Drawer>
    );
  };

  const openCreateDrawer = () => {
    openDrawer(
      <Drawer
        title="Add Subject"
        footer={
          <>
            <Button variant="ghost" onClick={closeDrawer}>Cancel</Button>
            <Button form="subject-form" type="submit" isLoading={isMutating}>Create Subject</Button>
          </>
        }
      >
        <SubjectForm />
      </Drawer>
    );
  };

  const handleDelete = (subject: Subject) => {
    openModal(
      <ConfirmDialog
        title="Delete Subject"
        description="This will permanently delete the subject. It cannot be recovered."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={() => remove(subject.id)}
      />
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display font-bold text-display-lg text-ink-900">Subjects</h1>
        {isAdmin && (
          <Button onClick={openCreateDrawer}>
            <Plus className="w-4 h-4 mr-2" />
            Add Subject
          </Button>
        )}
      </div>

      <div className="flex items-center gap-4 bg-surface p-4 rounded-lg border shadow-sm">
        <Input
          placeholder="Search by name or code..."
          value={filters.search}
          onChange={(e) => setFilters({ search: e.target.value })}
          className="max-w-md"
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
            title="No subjects found"
            description="Add your first subject to start building the curriculum."
            action={
              isAdmin ? (
                <Button onClick={openCreateDrawer} className="mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Subject
                </Button>
              ) : null
            }
          />
        }
        columns={[
          {
            key: "code",
            header: "Code",
            render: (s) => <span className="font-mono font-medium">{s.code}</span>,
          },
          { 
            key: "name", 
            header: "Subject Name", 
            render: (s) => (
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-ink-400" />
                {s.name}
              </div>
            )
          },
          { key: "credits", header: "Credits", render: (s) => s.credits },
          ...(isAdmin ? [{
            key: "actions",
            header: "",
            className: "text-right",
            render: (s: Subject) => (
              <div className="flex items-center justify-end gap-2">
                <Button variant="ghost" size="sm" onClick={() => handleEdit(s)}>
                  <Pencil className="w-4 h-4 text-ink-600" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(s)}>
                  <Trash2 className="w-4 h-4 text-danger-600" />
                </Button>
              </div>
            ),
          }] : []),
        ]}
      />
    </div>
  );
}
