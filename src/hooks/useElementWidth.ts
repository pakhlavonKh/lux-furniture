// src/hooks/useElementWidth.ts — the width of an element in pixels, kept up to date. Scenes need it to
// choose their scale. The element may appear later than the component (after the data has loaded).
import { useLayoutEffect, useState } from "react";

export function useElementWidth<T extends HTMLElement>(initial: number) {
  const [node, ref] = useState<T | null>(null);
  const [width, setWidth] = useState(initial);

  useLayoutEffect(() => {
    if (!node) return;
    const measure = () => node.clientWidth && setWidth(node.clientWidth);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  return [ref, width] as const;
}
