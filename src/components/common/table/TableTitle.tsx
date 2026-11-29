import type { ComponentPropsWithoutRef } from "react";
import { TABLE_COLUMN, TABLE_GRID } from "./tableGrid";

type TableTitleProps = Omit<ComponentPropsWithoutRef<"div">, "children">;

export default function TableTitle({ className = "", ...rest }: TableTitleProps) {
  return (
    <div
      className={`${TABLE_GRID} type-body-medium rounded-(--radius-small) bg-(--palette-sco-lime-100) py-(--padding-small) text-fg-brand-secondary ${className}`}
      {...rest}
    >
      <span className={TABLE_COLUMN.title}>요청 내역</span>
      <span className={TABLE_COLUMN.date}>날짜</span>
      <span className={TABLE_COLUMN.time}>시간</span>
      <span className={TABLE_COLUMN.status}>상태</span>
    </div>
  );
}