import { NoticeIcon } from "../../assets/icons/StatusIcon";

interface ErrorMessageProps {
  message: string;
  id?: string;
  className?: string;
}

export default function ErrorMessage({
  message,
  id,
  className = "",
}: ErrorMessageProps) {
  return (
    <p
      id={id}
      className={`type-body-small flex min-w-0 items-center text-fg-accent-negative ${className}`}
    >
      <NoticeIcon
        aria-hidden="true"
        className="shrink-0 [&_[stroke]]:stroke-current [&_[fill]]:fill-current"
      />
      <span className="wrap-anywhere">{message}</span>
    </p>
  );
}
