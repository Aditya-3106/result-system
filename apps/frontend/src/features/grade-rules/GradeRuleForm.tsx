import { useState } from "react";
import { useGradeRuleStore } from "./grade-rule.store";
import { useUIStore } from "@/store/uiStore";
import { Input } from "@/components/ui/Input";
import { ColorField } from "@/components/ui/ColorField";
import { Textarea } from "@/components/ui/Textarea";
import type { GradeRule } from "@school-result/types";

export function GradeRuleForm({ gradeRule }: { gradeRule?: GradeRule | null }) {
  const [name, setName] = useState(gradeRule?.name || "");
  const [minMarks, setMinMarks] = useState(gradeRule?.minMarks || 0);
  const [maxMarks, setMaxMarks] = useState(gradeRule?.maxMarks || 100);
  const [gradePoint, setGradePoint] = useState(gradeRule?.gradePoint || 0);
  const [colorCode, setColorCode] = useState(gradeRule?.colorCode || "#1f7a4d");
  const [remarks, setRemarks] = useState(gradeRule?.remarks || "");

  const { create, update } = useGradeRuleStore();
  const closeDrawer = useUIStore((s) => s.closeDrawer);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { name, minMarks, maxMarks, gradePoint, colorCode, remarks };
    
    let success = false;
    if (gradeRule) {
      success = await update(gradeRule.id, payload);
    } else {
      success = await create(payload);
    }

    if (success) {
      closeDrawer();
    }
  };

  return (
    <form id="grade-rule-form" onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Grade Name (e.g. A+, Pass, Fail)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <div className="grid grid-cols-2 gap-4">
        <Input
          type="number"
          label="Min Marks"
          value={minMarks}
          onChange={(e) => setMinMarks(Number(e.target.value))}
          min={0}
          max={100}
          required
        />
        <Input
          type="number"
          label="Max Marks"
          value={maxMarks}
          onChange={(e) => setMaxMarks(Number(e.target.value))}
          min={0}
          max={100}
          required
        />
      </div>
      <Input
        type="number"
        step="0.1"
        label="Grade Point (e.g. 10.0, 4.0)"
        value={gradePoint}
        onChange={(e) => setGradePoint(Number(e.target.value))}
        min={0}
        required
      />
      <ColorField
        label="Color Code (Used in charts & badges)"
        value={colorCode}
        onChange={(e) => setColorCode(e.target.value)}
        required
      />
      <Textarea
        label="Remarks (Optional, e.g. 'Excellent', 'Needs Improvement')"
        value={remarks}
        onChange={(e) => setRemarks(e.target.value)}
        rows={2}
      />
      
      {/* Hidden submit so Enter key works */}
      <button type="submit" className="hidden" />
    </form>
  );
}
