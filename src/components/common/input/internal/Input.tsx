import { useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import type { ChangeEvent, ComponentPropsWithRef } from "react";
import Count from "./Count";

type InputProps = Omit<
  ComponentPropsWithRef<"input">,
  "children" | "type" | "defaultValue" | "value"
> & {
  defaultValue?: string;
  hasError?: boolean;
  type?: "text" | "email" | "password" | "search" | "tel" | "url" | "number";
  value?: string;
};

export default function Input({
  className = "",
  defaultValue,
  form,
  hasError = false,
  maxLength,
  onChange,
  ref,
  type = "text",
  value,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: InputProps) {
  const countId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputLength, setInputLength] = useState(
    () => (defaultValue ?? "").length,
  );
  const isControlled = value !== undefined;
  const characterCount = isControlled ? value.length : inputLength;
  const hasCount = maxLength !== undefined;
  const isInvalid = hasError || ariaInvalid === true || ariaInvalid === "true";

  useImperativeHandle(ref, () => inputRef.current!, []);

  useEffect(() => {
    const input = inputRef.current;
    const ownerForm = input?.form;
    if (!input || !ownerForm || isControlled) return;

    let frameId = 0;

    const handleReset = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        setInputLength(input.value.length);
      });
    };

    ownerForm.addEventListener("reset", handleReset);
    return () => {
      ownerForm.removeEventListener("reset", handleReset);
      cancelAnimationFrame(frameId);
    };
  }, [form, isControlled]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (!isControlled) setInputLength(event.currentTarget.value.length);
    onChange?.(event);
  }

  return (
    <div
      className={`flex h-(--measurement-52) w-full min-w-0 items-center gap-(--gap-small) rounded-(--radius-small) p-(--padding-medium) ${
        isInvalid
          ? "bg-bg-interactive-negative focus-within:bg-bg-interactive-negative-focused"
          : "bg-bg-interactive-weak focus-within:bg-bg-interactive-weak-focused"
      } ${className}`}
    >
      <input
        {...props}
        ref={inputRef}
        type={type}
        form={form}
        value={value}
        defaultValue={defaultValue}
        maxLength={maxLength}
        onChange={handleChange}
        aria-describedby={
          hasCount
            ? ariaDescribedBy
              ? `${ariaDescribedBy} ${countId}`
              : countId
            : ariaDescribedBy
        }
        aria-invalid={isInvalid}
        className="type-input-medium-soft min-w-0 flex-1 truncate bg-transparent text-fg-neutral-primary placeholder:text-fg-neutral-placeholder placeholder:opacity-100 focus:outline-hidden"
      />
      {hasCount && (
        <Count id={countId} current={characterCount} max={maxLength} />
      )}
    </div>
  );
}