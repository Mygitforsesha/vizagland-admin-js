function Pulse({  className  }) {
  return <div className={`animate-pulse bg-neutral-200 rounded ${className}`} />;
}

export function NotificationListSkeleton() {
  return (
    <div className="card divide-y divide-neutral-100">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="flex items-start gap-4 p-4">
          <Pulse className="w-10 h-10 rounded-lg flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Pulse className="h-4 w-48" />
            <Pulse className="h-3 w-full" />
            <Pulse className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}
