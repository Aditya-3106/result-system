import { useEffect } from "react";
import { useGradeRuleStore } from "@/features/grade-rules/grade-rule.store";
import { useAuthStore } from "@/features/auth/auth.store";
import { DataTable } from "@/components/ui/DataTable";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Drawer } from "@/components/ui/Drawer";
import { GradeRuleForm } from "@/features/grade-rules/GradeRuleForm";
import { useUIStore } from "@/store/uiStore";
import { Plus, Award, Pencil, Trash2 } from "lucide-react";
import type { GradeRule } from "@school-result/types";

export function GradeRulesListPage() {
  const { items, isLoading, fetchList, remove, isMutating } = useGradeRuleStore();
  const { openDrawer, openModal, closeDrawer } = useUIStore();
  const { user } = useAuthStore();
  const isAdmin = user?.role === "SCHOOL_ADMIN";

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const handleEdit = (rule: GradeRule) => {
    openDrawer(
      <Drawer
        title="Edit Grade Rule"
        footer={
          <>
            <Button variant="ghost" onClick={closeDrawer}>Cancel</Button>
            <Button form="grade-rule-form" type="submit" isLoading={isMutating}>Save Changes</Button>
          </>
        }
      >
        <GradeRuleForm gradeRule={rule} />
      </Drawer>
    );
  };

  const openCreateDrawer = () => {
    openDrawer(
      <Drawer
        title="Add Grade Rule"
        footer={
          <>
            <Button variant="ghost" onClick={closeDrawer}>Cancel</Button>
            <Button form="grade-rule-form" type="submit" isLoading={isMutating}>Create Rule</Button>
          </>
        }
      >
        <GradeRuleForm />
      </Drawer>
    );
  };

  const handleDelete = (rule: GradeRule) => {
    openModal(
      <ConfirmDialog
        title="Delete Grade Rule"
        description="This will permanently delete the grade rule. It cannot be recovered."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={() => remove(rule.id)}
      />
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-display-lg text-ink-900">Grade Rules</h1>
          <p className="text-ink-600">Configure how marks are translated into grades, GPA, and colors.</p>
        </div>
        {isAdmin && (
          <Button onClick={openCreateDrawer}>
            <Plus className="w-4 h-4 mr-2" />
            Add Rule
          </Button>
        )}
      </div>

      <DataTable
        isLoading={isLoading}
        rows={items.sort((a, b) => b.minMarks - a.minMarks)} // Highest first
        emptyState={
          <EmptyState
            icon={Award}
            title="No grade rules found"
            description="Add your first grade rule to define your grading scale."
            action={
              isAdmin ? (
                <Button onClick={openCreateDrawer} className="mt-4">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Rule
                </Button>
              ) : null
            }
          />
        }
        columns={[
          {
            key: "name",
            header: "Grade",
            render: (s) => (
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: s.colorCode }} />
                <span className="font-bold text-ink-900">{s.name}</span>
              </div>
            ),
          },
          { 
            key: "range", 
            header: "Mark Range", 
            render: (s) => `${s.minMarks} - ${s.maxMarks}`
          },
          { 
            key: "points", 
            header: "Grade Points", 
            render: (s) => <span className="font-mono">{s.gradePoint.toFixed(1)}</span>
          },
          { key: "remarks", header: "Remarks", render: (s) => s.remarks || <span className="text-ink-400">—</span> },
          ...(isAdmin ? [{
            key: "actions",
            header: "",
            className: "text-right",
            render: (s: GradeRule) => (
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
