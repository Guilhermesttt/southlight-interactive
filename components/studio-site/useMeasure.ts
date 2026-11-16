"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Height of an element (including its padding), kept current with ResizeObserver. */
export function useMeasure<T extends HTMLElement>() {
  const node = useRef<T | null>(null);
  const [height, setHeight] = useState(0);
  const ro = useRef<ResizeObserver | null>(null);

  const ref = useCallback((el: T | null) => {
    ro.current?.disconnect();
    node.current = el;
    if (!el) return;
    setHeight(el.offsetHeight);
    ro.current = new ResizeObserver(() => setHeight(el.offsetHeight));
    ro.current.observe(el);
  }, []);

  useEffect(() => () => ro.current?.disconnect(), []);
  return [ref, height] as const;
}
