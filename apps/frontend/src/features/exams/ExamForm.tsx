import { useState } from "react";
import { useExamStore } from "./exam.store";
import { useUIStore } from "@/store/uiStore";
import { Input } from "@/components/ui/Input";
import type { Exam } from "@school-result/types";

export function ExamForm({ exam }: { exam?: Exam | null }) {
  const [name, setName] = useState(exam?.name || "");
  const [academicYear, setAcademicYear] = useState(exam?.academicYear || new Date().getFullYear().toString() + "-" + (new Date().getFullYear() + 1).toString());
  const [term, setTerm] = useState(exam?.term || "");
  const [date, setDate] = useState(exam?.date ? new Date(exam.date).toISOString().split('T')[0] : "");

  const { create, update } = useExamStore();
  const closeDrawer = useUIStore((s) => s.closeDrawer);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { name, academicYear, term, date: new Date(date) };
    
    let success = false;
    if (exam) {
      success = await update(exam.id, payload);
    } else {
      success = await create(payload);
    }

    if (success) {
      closeDrawer();
    }
  };

  return (
    <form id="exam-form" onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Exam Name"
        placeholder="e.g. Mid Term Examination"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Academic Year"
          placeholder="e.g. 2023-2024"
          value={academicYear}
          onChange={(e) => setAcademicYear(e.target.value)}
          required
        />
        <Input
          label="Term"
          placeholder="e.g. Term 1"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          required
        />
      </div>
      <Input
        type="date"
        label="Date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
      />
      
      {/* Hidden submit so Enter key works */}
      <button type="submit" className="hidden" />
    </form>
  );
}
