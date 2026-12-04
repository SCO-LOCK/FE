import { useLayoutEffect, useRef, type ReactNode } from "react";

interface ProjectModalProps {
  label: string;
  isClosable?: boolean;
  onClose: () => void;
  children: ReactNode;
}

export default function ProjectModal({
  label,
  isClosable = true,
  onClose,
  children,
}: ProjectModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="modal-grid"
      aria-label={label}
      closedby={isClosable ? "any" : "none"}
      onCancel={(event) => {
        if (!isClosable) event.preventDefault();
      }}
      onClose={(event) => {
        if (event.target === event.currentTarget && !event.currentTarget.open) {
          onClose();
        }
      }}
    >
      {children}
    </dialog>
  );
}
