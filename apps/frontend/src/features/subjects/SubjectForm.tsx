import { useState } from "react";
import { useSubjectStore } from "./subject.store";
import { useUIStore } from "@/store/uiStore";
import { Input } from "@/components/ui/Input";
import type { Subject } from "@school-result/types";

export function SubjectForm({ subject }: { subject?: Subject | null }) {
  const [name, setName] = useState(subject?.name || "");
  const [code, setCode] = useState(subject?.code || "");
  const [credits, setCredits] = useState(subject?.credits || 1);

  const { create, update } = useSubjectStore();
  const closeDrawer = useUIStore((s) => s.closeDrawer);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { name, code, credits };
    
    let success = false;
    if (subject) {
      success = await update(subject.id, payload);
    } else {
      success = await create(payload);
    }

    if (success) {
      closeDrawer();
    }
  };

  return (
    <form id="subject-form" onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Subject Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <Input
        label="Subject Code"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        required
      />
      <Input
        type="number"
        label="Credits / Weight"
        value={credits}
        onChange={(e) => setCredits(Number(e.target.value))}
        min={1}
        max={10}
        required
      />
      
      {/* Hidden submit so Enter key works */}
      <button type="submit" className="hidden" />
    </form>
  );
}
