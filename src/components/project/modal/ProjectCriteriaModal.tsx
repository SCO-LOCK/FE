import { useId, useRef, useState } from "react";
import QuestionIcon from "../../../assets/icons/question-icon.svg?react";
import ActionButton from "../../common/ActionButton";
import HowToCard from "../../common/HowToCard";
import IconTextButton from "../../common/IconTextButton";
import EditableList from "../editables/EditableList";
import ProjectModal from "./ProjectModal";

interface ProjectCriteriaModalProps {
  initialItems: readonly { id: string; label: string; value: string }[];
  onClose: () => void;
}

export default function ProjectCriteriaModal({
  initialItems,
  onClose,
}: ProjectCriteriaModalProps) {
  const [items, setItems] = useState(initialItems);
  const [isHowToOpen, setIsHowToOpen] = useState(true);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const howToId = useId();

  return (
    <ProjectModal label="제작 기준 확인" onClose={onClose}>
      <div className="modal-grid-content flex flex-col gap-(--gap-3xlarge)">
        <div className="flex min-h-0 flex-1 flex-col gap-(--gap-large)">
          <div className="flex shrink-0 items-end gap-(--gap-small)">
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
          <div id={howToId} hidden={!isHowToOpen} className="shrink-0">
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
          <EditableList
            items={items}
            onChange={(id, value) =>
              setItems((previous) =>
                previous.map((item) => (item.id === id ? { ...item, value } : item)),
              )
            }
          />
        </div>
        <div className="mt-auto flex shrink-0 justify-end gap-(--gap-large)">
          <ActionButton size="large" className="h-12" onClick={onClose}>
            나가기
          </ActionButton>
          <ActionButton
            size="large"
            variant="brandInverse"
            className="h-12 disabled:opacity-100!"
            disabled
          >
            제작 기준 확정
          </ActionButton>
        </div>
      </div>
    </ProjectModal>
  );
}
