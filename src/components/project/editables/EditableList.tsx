import { useEffect, useId, useRef, useState } from "react";
import EditableItem from "./EditableItem";

interface EditableListProps<Id extends string> {
  items: readonly { id: Id; label: string; value: string }[];
  onChange: (id: Id, value: string) => void;
}

export default function EditableList<Id extends string>({
  items,
  onChange,
}: EditableListProps<Id>) {
  const listId = useId();
  const scrollRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [hasMoreAbove, setHasMoreAbove] = useState(false);
  const [hasMoreBelow, setHasMoreBelow] = useState(false);

  useEffect(() => {
    const scrollArea = scrollRef.current;
    const list = listRef.current;
    if (!scrollArea || !list) return;

    const updateFade = () => {
      const { scrollHeight, scrollTop, clientHeight } = scrollArea;
      setHasMoreAbove(scrollTop > 0);
      setHasMoreBelow(scrollHeight - scrollTop > clientHeight + 1);
    };
    const observer = new ResizeObserver(updateFade);
    observer.observe(scrollArea);
    observer.observe(list);
    scrollArea.addEventListener("scroll", updateFade, { passive: true });

    return () => {
      observer.disconnect();
      scrollArea.removeEventListener("scroll", updateFade);
    };
  }, []);

  return (
    <div data-clarity-mask="true" className="relative min-h-16 flex-1">
      <div
        ref={scrollRef}
        className="h-full overflow-y-auto overscroll-contain"
      >
        <ul
          ref={listRef}
          aria-label="제작 기준"
          className="divide-y-2 divide-border-neutral-subtle"
        >
          {items.map(({ id, label, value }) => (
            <li
              key={id}
              className="grid min-w-0 gap-x-(--gap-xlarge) gap-y-(--gap-xsmall) py-(--padding-medium) md:grid-cols-6"
            >
              <span
                id={`${listId}-${id}`}
                className="self-start type-body-medium text-fg-neutral-secondary"
              >
                {label}
              </span>
              <div className="min-w-0 md:col-span-5">
                <EditableItem
                  labelId={`${listId}-${id}`}
                  value={value}
                  onChange={(nextValue) => onChange(id, nextValue)}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>
      {hasMoreAbove && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[77px] bg-linear-to-t from-transparent to-bg-neutral-default"
        />
      )}
      {hasMoreBelow && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[77px] bg-linear-to-b from-transparent to-bg-neutral-default"
        />
      )}
    </div>
  );
}
