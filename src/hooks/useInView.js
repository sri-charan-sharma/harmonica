import { useEffect, useRef, useState } from 'react';

/**
 * Observes when a DOM element approaches or enters the viewport.
 * Uses the native browser IntersectionObserver API.
 */
export function useInView({ rootMargin = '220px', threshold = 0.01 } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(
    () => typeof window === 'undefined' || !('IntersectionObserver' in window)
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [inView, rootMargin, threshold]);

  return [ref, inView];
}

