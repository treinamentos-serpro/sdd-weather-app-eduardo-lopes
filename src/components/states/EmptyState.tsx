import { useEffect, useRef } from 'react';

interface EmptyStateProps {
  title: string;
  hint?: string;
  /** Foca a mensagem ao montar (usar quando resulta de uma busca sem resultados). */
  autoFocus?: boolean;
}

/** Estado vazio (nenhuma busca feita ou nenhum resultado). */
export default function EmptyState({ title, hint, autoFocus }: EmptyStateProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  return (
    <div
      ref={ref}
      role="status"
      tabIndex={-1}
      className="flex flex-col items-center gap-2 rounded-xl py-16 text-center focus:outline-2 focus:outline-offset-4 focus:outline-accent-400"
    >
      <span aria-hidden="true" className="text-4xl">
        🌍
      </span>
      <p className="text-white/80">{title}</p>
      {hint && <p className="text-sm text-white/50">{hint}</p>}
    </div>
  );
}
