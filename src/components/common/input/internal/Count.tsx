import type { ComponentPropsWithoutRef } from "react";

type CountProps = Omit<ComponentPropsWithoutRef<"span">, "children"> & {
  current: number;
  max: number;
};

export default function Count({
  current,
  max,
  className = "",
  ...props
}: CountProps) {
  const isOverLimit = current > max;

  return (
    <span
      {...props}
      className={`pointer-events-none type-body-xsmall shrink-0 text-right whitespace-nowrap ${
        isOverLimit ? "text-fg-accent-negative" : "text-fg-neutral-tertiary"
      } ${className}`}
    >
      {current.toLocaleString("ko-KR")}/{max.toLocaleString("ko-KR")}
    </span>
  );
}
