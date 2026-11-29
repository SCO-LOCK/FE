import type { ReactNode } from "react";
import QuestionIcon from "../../assets/icons/question-icon.svg?react";
import CloseIcon from "../../assets/icons/x-icon.svg?react";
import IconTextButton from "./IconTextButton";

interface HowToCardProps {
  children: ReactNode;
  onClose: () => void;
}

export default function HowToCard({ children, onClose }: HowToCardProps) {
  return (
    <aside aria-label="How to" className="relative flex flex-col gap-(--gap-small) rounded-(--radius-small) bg-bg-accent-informative p-(--padding-large)">
      <div className="flex items-center gap-(--gap-xsmall) type-body-small text-fg-accent-informative">
        <span className="flex size-5 items-center justify-center">
          <QuestionIcon aria-hidden="true" className="size-3.5" />
        </span>
        How to
      </div>
      <p className="type-body-medium-soft text-fg-neutral-primary">{children}</p>
      <IconTextButton
        variant="icon"
        aria-label="How to 닫기"
        icon={<CloseIcon aria-hidden="true" className="text-fg-accent-informative" />}
        className="absolute top-1 right-1"
        onClick={onClose}
      />
    </aside>
  );
}
