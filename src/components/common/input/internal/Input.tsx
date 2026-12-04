import { useId, type ComponentPropsWithRef } from "react";
import Count from "./Count";

type InputProps = Omit<ComponentPropsWithRef<"input">, "children" | "type"> & {
  showErrorBackground?: boolean;
  showCharacterCount?: boolean;
  maskInClarity?: boolean;
  type?: "text" | "email" | "password" | "search" | "tel" | "url" | "number";
};

export default function Input({
  showErrorBackground = false,
  showCharacterCount = false,
  maskInClarity = false,
  maxLength,
  type = "text",
  className = "",
  "aria-describedby": ariaDescribedBy,
  ...props
}: InputProps) {
  const countId = useId();
  const count =
    showCharacterCount && typeof props.value === "string"
      ? props.value.length
      : undefined;
  const hasCount = count !== undefined && maxLength !== undefined;
  const description = hasCount
    ? [ariaDescribedBy, countId].filter(Boolean).join(" ")
    : ariaDescribedBy;

  return (
    <div
      data-error={showErrorBackground ? "" : undefined}
      className={`flex h-(--measurement-52) w-full min-w-0 items-center gap-(--gap-small) rounded-(--radius-small) bg-bg-interactive-weak px-(--padding-medium) focus-within:bg-bg-interactive-weak-focused data-error:bg-bg-interactive-negative data-error:focus-within:bg-bg-interactive-negative-focused ${className}`}
      onClick={(event) => {
        if (event.target === event.currentTarget)
          event.currentTarget.querySelector("input")?.focus();
      }}
    >
      <input
        {...props}
        type={type}
        aria-describedby={description}
        className="type-input-medium-soft h-full min-w-0 flex-1 truncate bg-transparent text-fg-neutral-primary placeholder:text-fg-neutral-placeholder placeholder:opacity-100 focus:outline-hidden"
      />
      {hasCount && (
        <Count
          id={countId}
          current={count}
          max={maxLength}
          data-clarity-unmask={maskInClarity ? "true" : undefined}
        />
      )}
    </div>
  );
}
