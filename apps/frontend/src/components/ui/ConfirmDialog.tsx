import { Modal } from "./Modal";
import { Button } from "./Button";
import { useUIStore } from "@/store/uiStore";
import { useState } from "react";

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  tone = "default",
  onConfirm,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  tone?: "danger" | "default";
  onConfirm: () => Promise<void> | void;
}) {
  const closeModal = useUIStore((s) => s.closeModal);
  const [isConfirming, setIsConfirming] = useState(false);

  const handleConfirm = async () => {
    try {
      setIsConfirming(true);
      await onConfirm();
      closeModal();
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <Modal
      title={title}
      footer={
        <>
          <Button variant="ghost" onClick={closeModal} disabled={isConfirming}>
            Cancel
          </Button>
          <Button
            variant={tone === "danger" ? "danger" : "primary"}
            onClick={handleConfirm}
            isLoading={isConfirming}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-ink-600">{description}</p>
    </Modal>
  );
}
