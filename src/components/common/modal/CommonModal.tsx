import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import CloseIcon from "../../../assets/icons/x-icon.svg?react";
import IconTextButton from "../IconTextButton";

interface CommonModalProps {
  isOpen: boolean;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  closeLabel?: string;
  onDismiss?: () => void;
}

export default function CommonModal({
  isOpen,
  title,
  description,
  children,
  closeLabel = "닫기",
  onDismiss,
}: CommonModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    dialog.showModal();
    return () => dialog.close();
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <dialog
      ref={dialogRef}
      data-clarity-unmask="true"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onDismiss?.();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-140
        overflow-y-auto overscroll-contain rounded-(--radius-medium) bg-bg-neutral-default
        px-(--padding-2xlarge) py-8 text-center focus:outline-none backdrop:bg-bg-neutral-scrim md:px-13"
    >
      <div className="flex min-h-64 flex-col items-center justify-between gap-(--gap-large) pt-10 pb-4">
        <div className="flex w-full flex-col gap-(--gap-small) wrap-break-word">
          <h2 id={titleId} className="type-heading-secondary text-fg-neutral-primary">
            {title}
          </h2>
          {description && (
            <p id={descriptionId} className="type-body-medium-soft text-fg-neutral-secondary">
              {description}
            </p>
          )}
        </div>
        {children}
      </div>
      {onDismiss && (
        <IconTextButton
          variant="icon"
          aria-label={closeLabel}
          className="absolute top-3 right-3"
          icon={<CloseIcon aria-hidden="true" className="text-fg-neutral-secondary" />}
          onClick={onDismiss}
        />
      )}
    </dialog>
  );
}
