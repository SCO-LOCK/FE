import type { ReactNode } from "react";
import CommonModal from "./CommonModal";

interface AnalysisModalProps {
  isPending: boolean;
  currentStep?: string | null;
  title?: string;
  description?: string;
  cancelLabel?: string;
  animation?: ReactNode;
  onCancel?: () => void;
}

export default function AnalysisModal({
  isPending,
  title = "클라이언트 요청 사항을 분석하고 있어요",
  description = "현재 제작 기준과 비교해 제작 전 다시 확인해야 할 내용을 찾고 있어요.",
  cancelLabel = "분석 취소",
  animation,
  onCancel,
}: AnalysisModalProps) {
  return (
    <CommonModal
      isOpen={isPending}
      title={title}
      description={description}
      closeLabel={cancelLabel}
      onDismiss={onCancel}
    >
      <div aria-hidden="true" className="h-25 w-full max-w-70 shrink-0">
        {animation}
      </div>
    </CommonModal>
  );
}
