import { useState, useRef } from "react";
import { cn } from "@/lib/cn";
import { UploadCloud } from "lucide-react";
import { useUIStore } from "@/store/uiStore";

export function FileDropzone({
  onFile,
  accept = ".xlsx",
  maxSizeMb = 10,
}: {
  onFile: (file: File) => void;
  accept?: string;
  maxSizeMb?: number;
}) {
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const pushToast = useUIStore((s) => s.pushToast);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcess(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndProcess(e.target.files[0]);
    }
  };

  const validateAndProcess = (file: File) => {
    const ext = "." + file.name.split(".").pop();
    if (accept && !accept.includes(ext.toLowerCase())) {
      pushToast({ type: "error", message: `File must be of type ${accept}` });
      return;
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      pushToast({ type: "error", message: `File exceeds maximum size of ${maxSizeMb}MB` });
      return;
    }
    onFile(file);
  };

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={cn(
        "border-2 border-dashed rounded-lg p-10 flex flex-col items-center justify-center cursor-pointer transition-colors text-center",
        isDragActive ? "border-brand-500 bg-brand-50" : "border-border hover:bg-canvas bg-surface"
      )}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={handleChange}
        accept={accept}
        className="hidden"
      />
      <div className="w-12 h-12 rounded-full bg-brand-50 flex items-center justify-center mb-4">
        <UploadCloud className="w-6 h-6 text-brand-500" />
      </div>
      <p className="text-base font-medium text-ink-900 mb-1">
        Click to upload or drag and drop
      </p>
      <p className="text-sm text-ink-600">
        Excel files only ({accept}) up to {maxSizeMb}MB
      </p>
    </div>
  );
}
