function Pulse({  className  }) {
  return <div className={`animate-pulse bg-neutral-200 rounded ${className}`} />;
}

export function ExportHistorySkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <tr key={index}>
          <td className="table-cell"><Pulse className="h-4 w-48" /></td>
          <td className="table-cell"><Pulse className="h-5 w-16" /></td>
          <td className="table-cell"><Pulse className="h-4 w-16" /></td>
          <td className="table-cell"><Pulse className="h-4 w-24" /></td>
          <td className="table-cell"><Pulse className="h-4 w-20" /></td>
          <td className="table-cell"><Pulse className="h-5 w-20" /></td>
          <td className="table-cell"><Pulse className="h-8 w-20" /></td>
        </tr>
      ))}
    </>
  );
}
