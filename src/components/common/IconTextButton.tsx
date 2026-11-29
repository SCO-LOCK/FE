import type { ComponentPropsWithoutRef, ReactNode } from "react";

type ButtonProps = Omit<ComponentPropsWithoutRef<"button">, "children">;

interface TextButtonProps extends ButtonProps {
  variant?: "text";
  size?: "medium" | "large";
  icon?: ReactNode;
  label: string;
}

interface IconButtonProps extends ButtonProps {
  variant: "icon";
  icon: ReactNode;
  "aria-label": string;
  size?: never;
  label?: never;
}

type IconTextButtonProps = TextButtonProps | IconButtonProps;

const SIZE_STYLE = {
  medium: "h-10 min-w-10 px-[var(--padding-small)] type-action-medium-strong",
  large: "h-11 min-w-11 px-[var(--padding-small)] type-action-xlarge-strong",
};

export default function IconTextButton({
  variant = "text",
  size = "large",
  icon,
  label,
  type = "button",
  className = "",
  ...rest
}: IconTextButtonProps) {
  const sizeStyle = variant === "icon" ? SIZE_STYLE.large : SIZE_STYLE[size];

  return (
    <button
      type={type}
      className={`cursor-pointer inline-flex items-center justify-center gap-[var(--gap-xsmall)] whitespace-nowrap
        rounded-[var(--radius-small)] transition text-fg-neutral-primary
        bg-bg-interactive-transparent hover:bg-bg-interactive-transparent-hover
        active:scale-95 active:bg-bg-interactive-transparent-pressed
        ${sizeStyle} ${className}`}
      {...rest}
    >
      {icon && (
        <span className="flex size-6 items-center justify-center">{icon}</span>
      )}
      {label}
    </button>
  );
}
