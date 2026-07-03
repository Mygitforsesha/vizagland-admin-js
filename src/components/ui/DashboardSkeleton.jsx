function Pulse({  className  }) {
  return <div className={`animate-pulse bg-neutral-200 rounded ${className}`} />;
}

export function StatCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="card p-4">
          <div className="flex items-center justify-between mb-3">
            <Pulse className="w-10 h-10 rounded-lg" />
            <Pulse className="w-12 h-4" />
          </div>
          <Pulse className="h-8 w-20 mb-2" />
          <Pulse className="h-3 w-24" />
        </div>
      ))}
    </div>
  );
}

export function ChartSkeleton({  height = 280  }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-4">
        <Pulse className="h-5 w-48" />
        <Pulse className="h-3 w-24" />
      </div>
      <div className="animate-pulse bg-neutral-200 rounded-lg w-full" style={{ height }} />
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b border-neutral-100">
        <Pulse className="h-5 w-36" />
        <Pulse className="h-4 w-20" />
      </div>
      <div className="p-5 space-y-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <Pulse key={index} className="h-10 w-full" />
        ))}
      </div>
    </div>
  );
}
