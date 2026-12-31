interface SkeletonProps {
  className?: string;
}

export default function Skeleton({ className = "" }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={`block max-w-full animate-pulse rounded-(--radius-small) bg-bg-neutral-muted motion-reduce:animate-none ${className}`}
    />
  );
}
