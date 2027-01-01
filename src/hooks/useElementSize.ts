// src/hooks/useElementSize.ts — width and height of an element in pixels, kept up to date: a picture of
// furniture has to know the room it stands in.
import { useLayoutEffect, useState } from "react";

export interface ElementSize {
  width: number;
  height: number;
}

export function useElementSize<T extends HTMLElement>(initial: ElementSize) {
  const [node, ref] = useState<T | null>(null);
  const [size, setSize] = useState(initial);

  useLayoutEffect(() => {
    if (!node) return;
    const measure = () => {
      const { offsetWidth: width, offsetHeight: height } = node;
      if (width && height) setSize((s) => (s.width === width && s.height === height ? s : { width, height }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [node]);

  return [ref, size] as const;
}
