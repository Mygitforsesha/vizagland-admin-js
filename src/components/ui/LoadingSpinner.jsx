import clsx from 'clsx';

export default function LoadingSpinner({ className, label = 'Loading...' }) {
  return (
    <div className={clsx('flex flex-col items-center justify-center gap-3 py-12', className)}>
      <div className="w-8 h-8 border-2 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      <p className="text-sm text-neutral-500">{label}</p>
    </div>
  );
}
