import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';

export function Fold({
  title,
  summary,
  children,
}: {
  title: string;
  summary: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const sync = () => {
      const details = ref.current;
      if (!details) return;
      const id = window.location.hash.replace(/^#/, '');
      if (!id) return;
      const target = document.getElementById(id);
      if (target && (target === details || details.contains(target))) details.open = true;
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  return (
    <details ref={ref} className="section-fold">
      <summary>
        <span className="fold-title">{title}</span>
        <span className="fold-line">{summary}</span>
      </summary>
      <div className="fold-body">{children}</div>
    </details>
  );
}
