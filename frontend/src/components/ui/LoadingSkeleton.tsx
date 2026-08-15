interface LoadingSkeletonProps {
  className?: string;
}

export function LoadingSkeleton({ className = "h-6 w-full rounded-lg bg-muted" }: LoadingSkeletonProps) {
  return <div className={className} />;
}
