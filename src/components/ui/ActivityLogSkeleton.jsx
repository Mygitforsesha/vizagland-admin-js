function Pulse({  className  }) {
  return <div className={`animate-pulse bg-neutral-200 rounded ${className}`} />;
}

export function ActivityLogTableSkeleton() {
  return (
    <>
      {Array.from({ length: 8 }).map((_, index) => (
        <tr key={index}>
          <td className="table-cell"><Pulse className="h-4 w-8" /></td>
          <td className="table-cell">
            <div className="flex items-center gap-2">
              <Pulse className="w-7 h-7 rounded-full" />
              <Pulse className="h-4 w-24" />
            </div>
          </td>
          <td className="table-cell"><Pulse className="h-4 w-48" /></td>
          <td className="table-cell"><Pulse className="h-5 w-20" /></td>
          <td className="table-cell"><Pulse className="h-4 w-32" /></td>
          <td className="table-cell"><Pulse className="h-4 w-28" /></td>
          <td className="table-cell"><Pulse className="h-4 w-24" /></td>
        </tr>
      ))}
    </>
  );
}
