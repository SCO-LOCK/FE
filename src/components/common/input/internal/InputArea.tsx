import { useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import type { ChangeEvent, ComponentPropsWithRef } from "react";
import Count from "./Count";

type InputAreaProps = Omit<
  ComponentPropsWithRef<"textarea">,
  "children" | "defaultValue" | "value"
> & {
  defaultValue?: string;
  showErrorBackground?: boolean;
  maskInClarity?: boolean;
  value?: string;
};

const DEFAULT_MAX_LENGTH = 2000;

function getCharacterCount(value: string) {
  return value.replace(/\r\n?/g, "\n").length;
}

export default function InputArea({
  className = "",
  defaultValue,
  form,
  showErrorBackground = false,
  maskInClarity = false,
  maxLength = DEFAULT_MAX_LENGTH,
  onChange,
  ref,
  value,
  "aria-describedby": ariaDescribedBy,
  ...props
}: InputAreaProps) {
  const countId = useId();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [inputLength, setInputLength] = useState(() =>
    getCharacterCount(defaultValue ?? ""),
  );
  const isControlled = value !== undefined;
  const characterCount = isControlled ? getCharacterCount(value) : inputLength;

  useImperativeHandle(ref, () => textareaRef.current!, []);

  useEffect(() => {
    const textarea = textareaRef.current;
    const ownerForm = textarea?.form;
    if (!textarea || !ownerForm || isControlled) return;

    let frameId = 0;

    const handleReset = () => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        setInputLength(textarea.value.length);
      });
    };

    ownerForm.addEventListener("reset", handleReset);
    return () => {
      ownerForm.removeEventListener("reset", handleReset);
      cancelAnimationFrame(frameId);
    };
  }, [form, isControlled]);

  function handleChange(event: ChangeEvent<HTMLTextAreaElement>) {
    if (!isControlled) setInputLength(event.currentTarget.value.length);
    onChange?.(event);
  }

  return (
    <div
      data-error={showErrorBackground ? "" : undefined}
      className={`flex h-27 w-full min-w-0 flex-col gap-(--gap-small) rounded-(--radius-small) bg-bg-interactive-weak px-(--padding-xlarge) pt-(--padding-xlarge) pb-(--padding-large) focus-within:bg-bg-interactive-weak-focused data-error:bg-bg-interactive-negative data-error:focus-within:bg-bg-interactive-negative-focused ${className}`}
    >
      <textarea
        {...props}
        ref={textareaRef}
        form={form}
        value={value}
        defaultValue={defaultValue}
        onChange={handleChange}
        aria-describedby={
          ariaDescribedBy ? `${ariaDescribedBy} ${countId}` : countId
        }
        className="type-input-medium-soft min-h-0 w-full flex-1 resize-none bg-transparent text-fg-neutral-primary placeholder:text-fg-neutral-placeholder placeholder:opacity-100 focus:outline-hidden"
      />
      <Count
        id={countId}
        current={characterCount}
        max={maxLength}
        data-clarity-unmask={maskInClarity ? "true" : undefined}
      />
    </div>
  );
}
