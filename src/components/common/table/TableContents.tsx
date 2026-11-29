import type { ComponentPropsWithoutRef } from "react";
import { TABLE_COLUMN, TABLE_GRID } from "./tableGrid";

interface TableContentsProps
  extends Omit<ComponentPropsWithoutRef<"button">, "children"> {
  title: string;
  date: string;
  time: string;
  status: "before" | "done";
}

const STATUS_LABEL = {
  before: { text: "분석 전", color: "text-fg-accent-positive" },
  done: { text: "분석 완료", color: "text-fg-neutral-secondary" },
};

export default function TableContents({
  title,
  date,
  time,
  status,
  type = "button",
  className = "",
  ...rest
}: TableContentsProps) {
  const label = STATUS_LABEL[status];

  return (
    <button
      type={type}
      className={`${TABLE_GRID} w-full cursor-pointer bg-bg-interactive-transparent py-(--padding-xlarge)
        text-left transition-colors duration-100 hover:bg-bg-brand-transparent-hover ${className}`}
      {...rest}
    >
      <span className={`${TABLE_COLUMN.title} type-body-medium wrap-break-word text-fg-neutral-primary`}>
        {title}
      </span>
      <span className={`${TABLE_COLUMN.date} type-body-medium-soft text-fg-neutral-secondary`}>
        {date}
      </span>
      <span className={`${TABLE_COLUMN.time} type-body-medium-soft text-fg-neutral-secondary`}>
        {time}
      </span>
      <span className={`${TABLE_COLUMN.status} type-body-medium-strong whitespace-nowrap ${label.color}`}>
        {label.text}
      </span>
    </button>
  );
}