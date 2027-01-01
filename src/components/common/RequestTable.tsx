import { Fragment } from "react";
import Divider from "./Divider";
import Skeleton from "./Skeleton";

const MAX_TITLE_LENGTH = 30;
const SKELETON_ROW_COUNT = 3;

const GRID =
  "grid grid-cols-12 items-center gap-x-(--gap-xlarge) px-(--padding-large)";

const COLUMN = {
  title: "col-span-6 min-w-0",
  date: "col-span-1 whitespace-nowrap",
  time: "col-span-3",
  status: "col-span-2 whitespace-nowrap",
};

const STATUS_LABEL = {
  before: { text: "분석 전", color: "text-fg-accent-positive" },
  done: { text: "분석 완료", color: "text-fg-neutral-secondary" },
};

export interface RequestTableRow {
  requestId: number;
  title: string;
  date: string;
  time: string;
  status: keyof typeof STATUS_LABEL;
}

interface RequestTableProps {
  rows: RequestTableRow[];
  isPending?: boolean;
  onRowClick?: (requestId: number) => void;
  className?: string;
}

function truncate(text: string) {
  const characters = [...text];
  return characters.length > MAX_TITLE_LENGTH
    ? `${characters.slice(0, MAX_TITLE_LENGTH).join("")}…`
    : text;
}

export default function RequestTable({
  rows,
  isPending = false,
  onRowClick,
  className = "",
}: RequestTableProps) {
  return (
    <div data-clarity-mask="true" className={`flex flex-col ${className}`}>
      <div
        data-clarity-unmask="true"
        className={`${GRID} type-body-medium rounded-(--radius-small) bg-(--palette-sco-lime-100) py-(--padding-small) text-fg-brand-secondary`}
      >
        <span className={COLUMN.title}>요청 내역</span>
        <span className={COLUMN.date}>날짜</span>
        <span className={COLUMN.time}>시간</span>
        <span className={COLUMN.status}>상태</span>
      </div>

      {isPending ? (
        <div role="status">
          <span className="sr-only">요청 내역을 불러오고 있어요.</span>
          {Array.from({ length: SKELETON_ROW_COUNT }, (_, index) => (
            <Fragment key={index}>
              {index > 0 && <Divider />}
              <div className={`${GRID} type-body-medium py-(--padding-xlarge)`}>
                <div className={COLUMN.title}>
                  <Skeleton className="h-[1lh] w-3/4" />
                </div>
                <div className={COLUMN.date}>
                  <Skeleton className="h-[1lh] w-full" />
                </div>
                <div className={COLUMN.time}>
                  <Skeleton className="h-[1lh] w-12" />
                </div>
                <div className={COLUMN.status}>
                  <Skeleton className="h-[1lh] w-16" />
                </div>
              </div>
            </Fragment>
          ))}
        </div>
      ) : rows.length === 0 ? (
        <p data-clarity-unmask="true" className="flex h-36 items-center justify-center text-center type-body-medium text-fg-neutral-tertiary">
          아직 등록된 요청사항이 없어요.
        </p>
      ) : (
        rows.map((row, index) => {
          const label = STATUS_LABEL[row.status];

          return (
            <Fragment key={row.requestId}>
              {index > 0 && <Divider />}
              <button
                type="button"
                className={`${GRID} w-full cursor-pointer bg-bg-interactive-transparent py-(--padding-xlarge)
                  text-left transition-colors duration-100 hover:bg-bg-brand-transparent-hover`}
                onClick={() => onRowClick?.(row.requestId)}
              >
                <span
                  className={`${COLUMN.title} type-body-medium text-fg-neutral-primary`}
                >
                  {truncate(row.title)}
                </span>
                <span
                  data-clarity-unmask="true"
                  className={`${COLUMN.date} type-body-medium-soft text-fg-neutral-secondary`}
                >
                  {row.date}
                </span>
                <span
                  data-clarity-unmask="true"
                  className={`${COLUMN.time} type-body-medium-soft text-fg-neutral-secondary`}
                >
                  {row.time}
                </span>
                <span
                  data-clarity-unmask="true"
                  className={`${COLUMN.status} type-body-medium-strong ${label.color}`}
                >
                  {label.text}
                </span>
              </button>
            </Fragment>
          );
        })
      )}
    </div>
  );
}
