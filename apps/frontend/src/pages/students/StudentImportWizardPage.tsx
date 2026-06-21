import { useState } from "react";
import { useNavigate } from "react-router";
import { FileDropzone } from "@/components/ui/FileDropzone";
import { SheetPreviewTable, PreviewRow } from "@/components/ui/SheetPreviewTable";
import { Stepper } from "@/components/ui/Stepper";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useStudentStore } from "@/features/students/student.store";
import { studentApi } from "@/features/students/student.api";
import { useUIStore } from "@/store/uiStore";
import { parseExcelToJSON } from "@/lib/excel";

export function StudentImportWizardPage() {
  const [step, setStep] = useState(0);
  const [rows, setRows] = useState<PreviewRow[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<{ created: number; skippedDuplicates: number } | null>(null);
  
  const navigate = useNavigate();
  const pushToast = useUIStore((s) => s.pushToast);
  const fetchList = useStudentStore((s) => s.fetchList);

  const handleFile = async (file: File) => {
    try {
      const data = await parseExcelToJSON(file, ["Roll Number", "Student Name"]);
      
      const previewRows: PreviewRow[] = data.map((row, i) => {
        const _errors: PreviewRow["_errors"] = [];
        const roll = String(row["Roll Number"] || "").trim();
        const name = String(row["Student Name"] || "").trim();
        
        if (!roll) _errors.push({ column: "Roll Number", message: "Roll Number is required", severity: "ERROR" });
        if (!name) _errors.push({ column: "Student Name", message: "Student Name is required", severity: "ERROR" });
        
        return {
          _originalIndex: i + 2, // Excel rows start at 1, +1 for header
          _errors,
          "Roll Number": roll,
          "Student Name": name,
        };
      });

      // Find internal duplicates
      const seen = new Set<string>();
      for (const row of previewRows) {
        const roll = String(row["Roll Number"]);
        if (roll && seen.has(roll)) {
          row._errors.push({ column: "Roll Number", message: "Duplicate Roll Number in file", severity: "ERROR" });
        }
        seen.add(roll);
      }

      setRows(previewRows);
      setStep(1);
    } catch (e: any) {
      pushToast({ type: "error", message: e.message || "Failed to parse Excel file" });
    }
  };

  const handleConfirm = async () => {
    const hasErrors = rows.some((r) => r._errors.some(e => e.severity === "ERROR"));
    if (hasErrors) {
      pushToast({ type: "error", message: "Please fix the errors before importing" });
      return;
    }

    const payload = rows.map((r) => ({
      rollNumber: r["Roll Number"],
      fullName: r["Student Name"],
    }));

    setIsUploading(true);
    const res = await studentApi.import(payload);
    setIsUploading(false);

    if (res.success) {
      setResult(res.data);
      setStep(2);
      fetchList(); // Refresh store in background
    } else {
      pushToast({ type: "error", message: res.error.message });
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="font-display font-bold text-display-lg text-ink-900 mb-2">Import Students</h1>
        <p className="text-ink-600">Upload a spreadsheet to bulk import students into your roster.</p>
      </div>

      <Card className="p-8 pb-10 mb-8">
        <Stepper steps={["Upload", "Review", "Confirm"]} activeStep={step} />
      </Card>

      {step === 0 && (
        <Card className="p-8">
          <h3 className="font-semibold text-ink-900 mb-4">Select your file</h3>
          <FileDropzone onFile={handleFile} accept=".xlsx" maxSizeMb={5} />
          
          <div className="mt-8 bg-info-50 p-4 rounded border border-info-200">
            <h4 className="font-semibold text-info-900 text-sm mb-2">File Requirements</h4>
            <ul className="text-sm text-info-700 list-disc list-inside space-y-1">
              <li>Must be an .xlsx file</li>
              <li>First row must contain exact column headers: <strong>Roll Number</strong> and <strong>Student Name</strong></li>
              <li>Roll Numbers must be unique</li>
            </ul>
          </div>
        </Card>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-ink-900">Review Data</h3>
            <div className="flex items-center gap-3">
              <Button variant="ghost" onClick={() => setStep(0)}>Cancel & Re-upload</Button>
              <Button onClick={handleConfirm} isLoading={isUploading}>Import {rows.length} Students</Button>
            </div>
          </div>
          
          <SheetPreviewTable
            columns={["Roll Number", "Student Name"]}
            rows={rows}
          />
        </div>
      )}

      {step === 2 && result && (
        <Card className="p-12 text-center flex flex-col items-center">
          <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mb-6">
            <div className="w-10 h-10 bg-success-500 rounded-full flex items-center justify-center text-white">
              ✓
            </div>
          </div>
          <h2 className="text-2xl font-bold text-ink-900 mb-2">Import Successful!</h2>
          <p className="text-ink-600 mb-8 max-w-md">
            Successfully imported <strong>{result.created}</strong> new students.
            {result.skippedDuplicates > 0 && ` Skipped ${result.skippedDuplicates} duplicates.`}
          </p>
          <Button onClick={() => navigate("/students")}>Go to Students List</Button>
        </Card>
      )}
    </div>
  );
}
