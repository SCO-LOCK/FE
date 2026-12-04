import type { ReactNode } from "react";
import ActionButton from "../ActionButton";
import CommonModal from "./CommonModal";

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: ReactNode;
  buttonText: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmModal({
  isOpen,
  title,
  description,
  buttonText,
  onCancel,
  onConfirm,
}: ConfirmModalProps) {
  return (
    <CommonModal isOpen={isOpen} title={title} description={description} onDismiss={onCancel}>
      <div className="flex flex-wrap justify-center gap-(--gap-large)">
        <ActionButton size="large" className="h-12" onClick={onCancel}>
          취소
        </ActionButton>
        <ActionButton size="large" variant="brandInverse" className="h-12" onClick={onConfirm}>
          {buttonText}
        </ActionButton>
      </div>
    </CommonModal>
  );
}
