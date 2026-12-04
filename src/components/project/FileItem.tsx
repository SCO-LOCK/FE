import { useId } from "react";
import SuccessBadge from "../../assets/icons/SuccessBadge";
import CloseIcon from "../../assets/icons/x-icon.svg?react";

interface FileItemProps {
  file: Pick<File, "name" | "size">;
  onRemove: () => void;
}

function formatFileSize(bytes: number) {
  const bytesPerKilobyte = 1024;
  const bytesPerMegabyte = bytesPerKilobyte ** 2;
  if (bytes < bytesPerKilobyte) return `${bytes}B`;

  const isMegabyte = bytes >= bytesPerMegabyte;
  const size = bytes / (isMegabyte ? bytesPerMegabyte : bytesPerKilobyte);
  return `${size.toLocaleString("ko-KR", { maximumFractionDigits: 1 })}${isMegabyte ? "MB" : "KB"}`;
}

export default function FileItem({ file, onRemove }: FileItemProps) {
  const nameId = useId();
  const removeLabelId = `${nameId}-remove`;

  return (
    <li className="flex w-full min-w-0 items-center gap-(--gap-small) overflow-hidden rounded-(--radius-small) bg-bg-accent-positive px-(--padding-large) py-(--padding-medium)">
      <SuccessBadge className="shrink-0 [&_path[stroke]]:stroke-fg-neutral-inverse" />
      <div className="flex min-w-0 flex-1 items-center gap-(--gap-small)">
        <span
          id={nameId}
          className="truncate type-body-medium text-fg-neutral-primary"
          title={file.name}
        >
          {file.name}
        </span>
        <span className="shrink-0 whitespace-nowrap type-body-medium-soft text-fg-neutral-secondary">
          {formatFileSize(file.size)}
        </span>
      </div>
      <button
        type="button"
        aria-labelledby={`${nameId} ${removeLabelId}`}
        className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-(--radius-small) text-fg-neutral-secondary focus-visible:outline-2 focus-visible:outline-offset-2"
        onClick={onRemove}
      >
        <CloseIcon aria-hidden="true" />
        <span id={removeLabelId} className="sr-only">삭제</span>
      </button>
    </li>
  );
}
