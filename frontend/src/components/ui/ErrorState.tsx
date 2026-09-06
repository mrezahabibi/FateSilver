interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-white/10 bg-ink-900/60 py-14 text-center">
      <p className="max-w-md text-sm text-silver-400">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn-secondary text-xs">
          تلاش دوباره
        </button>
      )}
    </div>
  );
}
