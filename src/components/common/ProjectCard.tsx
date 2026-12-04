import type { ComponentPropsWithoutRef } from "react";

interface ProjectCardProps extends Omit<
  ComponentPropsWithoutRef<"button">,
  "children"
> {
  name: string;
  company?: string;
  date: string;
}

export default function ProjectCard({
  name,
  company,
  date,
  type = "button",
  className = "",
  ...rest
}: ProjectCardProps) {
  return (
    <button
      type={type}
      className={`group flex h-40 w-full cursor-pointer flex-col justify-between rounded-(--radius-small)
        bg-bg-interactive-weak px-(--padding-xlarge) pt-(--padding-xlarge) pb-(--padding-large)
        text-left transition-colors duration-100 hover:bg-bg-brand-subtle ${className}`}
      {...rest}
    >
      <span className="flex w-full min-w-0 flex-col gap-(--gap-xsmall)">
        <span className="type-heading-tertiary line-clamp-2 wrap-break-word text-fg-neutral-primary group-hover:text-fg-brand-primary">
          {name}
        </span>
        {company && (
          <span
            data-clarity-unmask="true"
            className="type-body-small truncate text-fg-neutral-secondary group-hover:text-fg-brand-secondary"
          >
            {company}
          </span>
        )}
      </span>
      <span
        data-clarity-unmask="true"
        className="type-body-xsmall text-fg-neutral-secondary group-hover:text-fg-brand-secondary"
      >
        {date}
      </span>
    </button>
  );
}
