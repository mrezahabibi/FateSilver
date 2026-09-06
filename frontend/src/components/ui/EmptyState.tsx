export function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center rounded-2xl border border-dashed border-white/10 py-14 text-center text-sm text-silver-500">
      {message}
    </div>
  );
}
