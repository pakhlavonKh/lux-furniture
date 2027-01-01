// src/components/common/ScrollArea.tsx — a block that is scrolled sideways when it does not fit. Only
// then it is a stop for the Tab key, so that it can be scrolled with the arrows too.
import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";

interface ScrollAreaProps {
  /** What is inside, for a screen reader. */
  label: string;
  className?: string;
  style?: CSSProperties;
  areaRef?: (node: HTMLDivElement | null) => void;
  children: ReactNode;
}

export function ScrollArea({ label, className, style, areaRef, children }: ScrollAreaProps) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [scrolls, setScrolls] = useState(false);

  const ref = useCallback(
    (element: HTMLDivElement | null) => {
      setNode(element);
      areaRef?.(element);
    },
    [areaRef]
  );

  useEffect(() => {
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setScrolls(node.scrollWidth > node.clientWidth + 1));
    observer.observe(node);
    if (node.firstElementChild) observer.observe(node.firstElementChild);
    return () => observer.disconnect();
  }, [node]);

  return (
    <div ref={ref} className={className} style={style} {...(scrolls && { tabIndex: 0, role: "region", "aria-label": label })}>
      {children}
    </div>
  );
}
