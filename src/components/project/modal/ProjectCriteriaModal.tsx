import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useId, useRef, useState } from "react";
import { ApiError } from "../../../apis/apiClient";
import { confirmProjectCriteria } from "../../../apis/project";
import QuestionIcon from "../../../assets/icons/question-icon.svg?react";
import { projectKeys } from "../../../queries/project";
import { trackEvent } from "../../../utils/trackEvent";
import ActionButton from "../../common/ActionButton";
import HowToCard from "../../common/HowToCard";
import IconTextButton from "../../common/IconTextButton";
import ConfirmModal from "../../common/modal/ConfirmModal";
import Snackbar from "../../common/Snackbar";
import EditableList from "../editables/EditableList";
import ProjectModal from "./ProjectModal";

interface ProjectCriteriaModalProps {
  projectId: number;
  initialItems: readonly { id: string; label: string; value: string }[];
  onClose: () => void;
  onConfirmed: () => void;
}

export default function ProjectCriteriaModal({
  projectId,
  initialItems,
  onClose,
  onConfirmed,
}: ProjectCriteriaModalProps) {
  const [items, setItems] = useState(initialItems);
  const [isHowToOpen, setIsHowToOpen] = useState(true);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const queryClient = useQueryClient();
  const confirmControllerRef = useRef<AbortController | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const howToId = useId();

  useEffect(() => () => confirmControllerRef.current?.abort(), []);

  const { mutate, isPending: isConfirming, error: confirmError, reset } = useMutation({
    mutationFn: (signal: AbortSignal) =>
      confirmProjectCriteria(
        projectId,
        {
          items: items.map((item) => ({
            id: Number(item.id),
            title: item.label,
            content: item.value,
          })),
        },
        signal,
      ),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: projectKeys.criteria(projectId),
        exact: true,
        refetchType: "none",
      });
      void queryClient.invalidateQueries({ queryKey: projectKeys.list() });
      trackEvent("project_criteria_confirmed");
    },
    onSettled: () => {
      confirmControllerRef.current = null;
    },
  });

  function handleConfirmCriteria() {
    if (confirmControllerRef.current) return;
    const controller = new AbortController();
    confirmControllerRef.current = controller;
    mutate(controller.signal, { onSuccess: onConfirmed });
  }

  return (
    <ProjectModal label="제작 기준 확인" isClosable={!isConfirming} onClose={onClose}>
      <div inert={isConfirming} className="modal-grid-content flex flex-col gap-(--gap-3xlarge)">
        <div className="flex min-h-0 flex-1 flex-col gap-(--gap-large)">
          <div data-clarity-unmask="true" className="flex shrink-0 items-end gap-(--gap-small)">
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="type-heading-primary text-fg-neutral-primary"
            >
              제작 기준 확인
            </h2>
            <IconTextButton
              variant="icon"
              aria-label="How to"
              aria-expanded={isHowToOpen}
              aria-controls={howToId}
              className="shrink-0"
              icon={
                <QuestionIcon
                  aria-hidden="true"
                  className={
                    isHowToOpen
                      ? "text-fg-accent-informative"
                      : "text-fg-neutral-deactive"
                  }
                />
              }
              onClick={() => setIsHowToOpen((isOpen) => !isOpen)}
            />
          </div>
          <div data-clarity-unmask="true" id={howToId} hidden={!isHowToOpen} className="shrink-0">
            <HowToCard
              onClose={() => {
                setIsHowToOpen(false);
                headingRef.current?.focus();
              }}
            >
              입력해주신 프로젝트 정보를 분석해 AI가 제작 기준을 정리했어요.
              <br />
              확정한 제작 기준을 바탕으로 이후 클라이언트의 요청사항을 관리해요.
            </HowToCard>
          </div>
          {items.length > 0 ? (
            <EditableList
              items={items}
              onChange={(id, value) =>
                setItems((previous) =>
                  previous.map((item) =>
                    item.id === id ? { ...item, value } : item,
                  ),
                )
              }
            />
          ) : (
            <p data-clarity-unmask="true" className="type-body-medium-soft text-fg-neutral-secondary">
              아직 검토할 제작 기준이 없어요.
            </p>
          )}
        </div>
        <div data-clarity-unmask="true" className="mt-auto flex shrink-0 justify-end gap-(--gap-large)">
          <ActionButton
            size="large"
            className="h-12"
            aria-haspopup="dialog"
            onClick={() => setIsConfirmOpen(true)}
          >
            나가기
          </ActionButton>
          <ActionButton
            size="large"
            variant="brandInverse"
            className="h-12 disabled:opacity-100!"
            disabled={items.length === 0 || isConfirming}
            onClick={handleConfirmCriteria}
          >
            제작 기준 확정
          </ActionButton>
        </div>
      </div>
      <ConfirmModal
        isOpen={isConfirmOpen}
        title="제작 기준을 확정하지 않고 나갈까요?"
        description="분석된 프로젝트 정보는 저장되고, 내 프로젝트 화면에서 제작 기준을 다시 확정할 수 있어요."
        buttonText="내 프로젝트로"
        onCancel={() => setIsConfirmOpen(false)}
        onConfirm={onClose}
      />
      {confirmError && (
        <div className="pointer-events-none absolute inset-x-(--measurement-36) top-(--measurement-36) z-10 flex justify-end">
          <Snackbar
            message={confirmError instanceof ApiError ? confirmError.message : "제작 기준을 확정하지 못했어요."}
            maskMessageInClarity
            onRetry={handleConfirmCriteria}
            onClose={reset}
            className="pointer-events-auto"
          />
        </div>
      )}
    </ProjectModal>
  );
}
