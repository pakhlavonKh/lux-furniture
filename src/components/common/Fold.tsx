// src/components/common/Fold.tsx — a line that opens: everything that is not needed at once. A link to
// its id ("/delivery#warranty") opens it.
import { useEffect, useRef, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { useLocation } from "react-router-dom";

interface FoldProps {
  id?: string;
  title: string;
  children: ReactNode;
}

export function Fold({ id, title, children }: FoldProps) {
  const ref = useRef<HTMLDetailsElement>(null);
  const { hash } = useLocation();
  useEffect(() => {
    if (id && hash === `#${id}` && ref.current) ref.current.open = true;
  }, [id, hash]);

  return (
    <details ref={ref} id={id} className="mk-fold">
      <summary>
        {title}
        <Plus size={24} aria-hidden="true" />
      </summary>
      <div className="mk-fold__body">{children}</div>
    </details>
  );
}
