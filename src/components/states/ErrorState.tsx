import { useEffect, useRef } from 'react';

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

/** Estado de erro com ação de "tentar novamente". Recebe foco ao aparecer. */
export default function ErrorState({ message, onRetry }: ErrorStateProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <div
      ref={ref}
      role="alert"
      tabIndex={-1}
      className="flex flex-col items-center gap-4 rounded-xl py-16 text-center focus:outline-2 focus:outline-offset-4 focus:outline-accent-400"
    >
      <span aria-hidden="true" className="text-4xl">
        ⚠️
      </span>
      <p className="text-white/80">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg bg-accent-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-600"
      >
        Tentar novamente
      </button>
    </div>
  );
}
