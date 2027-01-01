import Skeleton from "./Skeleton";

export default function ProjectCardSkeleton() {
  return (
    <div
      className="flex h-40 w-full flex-col justify-between rounded-(--radius-small) bg-bg-interactive-weak
        px-(--padding-xlarge) pt-(--padding-xlarge) pb-(--padding-large)"
    >
      <div className="flex flex-col gap-(--gap-xsmall)">
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
      </div>
      <Skeleton className="h-4 w-1/2" />
    </div>
  );
}
