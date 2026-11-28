import { useId, type ComponentPropsWithRef } from "react";
import CharacterCount from "./CharacterCount";

type InputProps = Omit<ComponentPropsWithRef<"input">, "children" | "type"> & {
  showErrorBackground?: boolean;
  showCharacterCount?: boolean;
  type?: "text" | "email" | "password" | "search" | "tel" | "url" | "number";
  value?: string;
};

export default function Input({
  showErrorBackground = false,
  showCharacterCount = false,
  maxLength,
  type = "text",
  className = "",
  "aria-describedby": ariaDescribedBy,
  ...props
}: InputProps) {
  const countId = useId();
  const count = showCharacterCount && typeof props.value === "string"
    ? props.value.length
    : undefined;
  const hasCount = count !== undefined && maxLength !== undefined;
  const description = hasCount ? [ariaDescribedBy, countId].filter(Boolean).join(" ") : ariaDescribedBy;

  return (
    <div
      data-error={showErrorBackground ? "" : undefined}
      className={`flex h-(--measurement-52) w-full min-w-0 items-center gap-(--gap-small) rounded-(--radius-small) bg-bg-interactive-weak px-(--padding-medium) focus-within:bg-bg-interactive-weak-focused data-error:bg-bg-interactive-negative data-error:focus-within:bg-bg-interactive-negative-focused ${className}`}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.querySelector("input")?.focus();
      }}
    >
      <input
        {...props}
        type={type}
        aria-describedby={description}
        className="type-input-medium-soft h-full min-w-0 flex-1 truncate bg-transparent text-fg-neutral-primary placeholder:text-fg-neutral-placeholder placeholder:opacity-100 focus:outline-hidden"
      />
      {hasCount && <CharacterCount id={countId} count={count} maxLength={maxLength} />}
    </div>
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