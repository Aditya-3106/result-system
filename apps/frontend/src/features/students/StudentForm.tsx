import { useEffect, useState } from "react";
import { useStudentStore } from "./student.store";
import { useUIStore } from "@/store/uiStore";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { Student } from "@school-result/types";

export function StudentForm({ student }: { student?: Student | null }) {
  const [rollNumber, setRollNumber] = useState(student?.rollNumber || "");
  const [fullName, setFullName] = useState(student?.fullName || "");
  const [status, setStatus] = useState<"ACTIVE" | "INACTIVE">(student?.status || "ACTIVE");

  const { create, update, isMutating } = useStudentStore();
  const closeDrawer = useUIStore((s) => s.closeDrawer);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { rollNumber, fullName, status };
    
    let success = false;
    if (student) {
      success = await update(student.id, payload);
    } else {
      success = await create(payload);
    }

    if (success) {
      closeDrawer();
    }
  };

  return (
    <form id="student-form" onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Roll Number"
        value={rollNumber}
        onChange={(e) => setRollNumber(e.target.value)}
        required
      />
      <Input
        label="Full Name"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        required
      />
      {student && (
        <Select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as any)}
          options={[
            { label: "Active", value: "ACTIVE" },
            { label: "Inactive", value: "INACTIVE" },
          ]}
        />
      )}
      
      {/* Hidden submit so Enter key works */}
      <button type="submit" className="hidden" />
    </form>
  );
}
