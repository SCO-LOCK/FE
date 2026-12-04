import { useId } from "react";
import type { ComponentProps } from "react";
import ErrorMessage from "../ErrorMessage";
import Input from "./internal/Input";
import InputArea from "./internal/InputArea";

type SharedInputProp = "id" | "required" | "showErrorBackground" | "maskInClarity";

type InputFieldProps = {
  id?: string;
  label?: string;
  required?: boolean;
  hasError?: boolean;
  errorMessage?: string;
  errorStyle?: "field" | "message";
  className?: string;
  labelClassName?: string;
  maskInClarity?: boolean;
} & (
  | {
      variant?: "input";
      inputProps?: Omit<ComponentProps<typeof Input>, SharedInputProp>;
    }
  | {
      variant: "textarea";
      inputProps?: Omit<ComponentProps<typeof InputArea>, SharedInputProp>;
    }
);

const DEFAULT_ARIA_LABELS = {
  input: "한 줄 입력",
  textarea: "여러 줄 입력",
};

export default function InputField(props: InputFieldProps) {
  const generatedId = useId();
  const {
    id = generatedId,
    label,
    required = false,
    hasError = false,
    errorMessage,
    errorStyle = props.variant === "textarea" ? "message" : "field",
    className = "",
    labelClassName = "type-body-small-strong",
    maskInClarity = false,
  } = props;
  const errorId = `${id}-error`;
  const descriptionId = props.inputProps?.["aria-describedby"];
  const describedBy = errorMessage
    ? [descriptionId, errorId].filter(Boolean).join(" ")
    : descriptionId;
  const ariaInvalid =
    hasError || Boolean(errorMessage) || props.inputProps?.["aria-invalid"];
  const hasVisibleLabel = Boolean(label?.trim());
  const hasAccessibleName =
    hasVisibleLabel ||
    Boolean(
      props.inputProps?.["aria-label"]?.trim() ||
      props.inputProps?.["aria-labelledby"]?.trim(),
    );
  const sharedInputProps = {
    ...(!hasAccessibleName && {
      "aria-label": DEFAULT_ARIA_LABELS[props.variant ?? "input"],
    }),
    id,
    required,
    showErrorBackground:
      errorStyle === "field" &&
      (ariaInvalid === true || ariaInvalid === "true"),
    "aria-invalid": ariaInvalid,
    "aria-describedby": describedBy,
    maskInClarity,
  };

  return (
    <div
      data-clarity-mask={maskInClarity ? "true" : undefined}
      className={`flex min-w-0 flex-col gap-(--gap-small) ${className}`}
    >
      {hasVisibleLabel && (
        <label
          data-clarity-unmask={maskInClarity ? "true" : undefined}
          htmlFor={id}
          className={`flex items-baseline gap-(--gap-xsmall) text-fg-neutral-primary ${labelClassName}`}
        >
          {label}
          {required && (
            <span aria-hidden="true" className="text-fg-accent-notice">
              *
            </span>
          )}
        </label>
      )}
      {props.variant === "textarea" ? (
        <InputArea {...props.inputProps} {...sharedInputProps} />
      ) : (
        <Input {...props.inputProps} {...sharedInputProps} />
      )}
      {errorMessage && <ErrorMessage id={errorId} message={errorMessage} />}
    </div>
  );
}
