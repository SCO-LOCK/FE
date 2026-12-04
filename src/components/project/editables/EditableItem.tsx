import { useRef, useState } from 'react';
import EditIcon from '../../../assets/icons/edit-icon.svg?react';

interface EditableItemProps {
  labelId: string;
  value: string;
  onChange: (value: string) => void;
}

export default function EditableItem({ labelId, value, onChange }: EditableItemProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  if (draft !== null) {
    return (
      <div className="flex min-w-0 items-start gap-(--gap-small) border-b-[1.5px] border-border-neutral-default pb-(--padding-xsmall)">
        <textarea
          autoFocus
          aria-label="제작 기준 편집"
          aria-describedby={labelId}
          placeholder="내용 입력"
          value={draft}
          onChange={(event) => setDraft(event.currentTarget.value)}
          onBlur={(event) => {
            onChange(event.currentTarget.value);
            setDraft(null);
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;

            event.preventDefault();
            event.stopPropagation();
            setDraft(null);
            requestAnimationFrame(() => buttonRef.current?.focus());
          }}
          className="field-sizing-content min-h-10 min-w-0 flex-1 resize-none bg-transparent px-(--padding-small) py-(--padding-xsmall) type-input-medium-soft text-fg-neutral-primary focus:outline-hidden"
        />
        <span aria-hidden="true" className="w-10 shrink-0" />
      </div>
    );
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label="제작 기준 편집"
      aria-describedby={labelId}
      onClick={() => setDraft(value)}
      className="flex w-full min-w-0 cursor-pointer items-start gap-(--gap-small) rounded-(--radius-small) bg-bg-interactive-transparent pb-(--padding-xsmall) text-left hover:bg-bg-interactive-transparent-hover active:bg-bg-interactive-transparent-pressed focus-visible:outline-2 focus-visible:outline-border-neutral-default"
    >
      <span className="min-w-0 flex-1 whitespace-pre-wrap wrap-anywhere px-(--padding-small) py-(--padding-xsmall) type-input-medium-soft text-fg-neutral-primary">
        {value || '내용 입력'}
      </span>
      <span className="flex size-10 shrink-0 items-center justify-center text-fg-neutral-tertiary">
        <EditIcon aria-hidden="true" className="[&_path[fill]]:fill-current [&_path[stroke]]:stroke-current" />
      </span>
    </button>
  );
}
