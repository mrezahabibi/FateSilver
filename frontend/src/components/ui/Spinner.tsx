export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-silver-400">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-silver-300/30 border-t-silver-100" />
      {label && <p className="text-sm">{label}</p>}
    </div>
  );
}
