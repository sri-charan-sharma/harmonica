import { useRef, useState } from 'react';
import { useMotionValueEvent, useScroll } from 'motion/react';

/**
 * Tracks scroll direction without flickering on minor movements or overscroll bounce.
 * Keeps navbar visible at the top of the page, hides on downward scroll, reveals on upward scroll.
 */
export function useScrollDirection({ threshold = 12, topOffset = 64 } = {}) {
  const { scrollY } = useScroll();
  const [isHidden, setIsHidden] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const anchorYRef = useRef(0);

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const currentY = Math.max(0, latest);
    setIsScrolled(currentY > 12);

    if (currentY <= topOffset) {
      setIsHidden(false);
      anchorYRef.current = currentY;
      return;
    }

    const delta = currentY - anchorYRef.current;
    if (Math.abs(delta) < threshold) {
      return;
    }

    if (delta > 0) {
      setIsHidden(true);
    } else {
      setIsHidden(false);
    }
    anchorYRef.current = currentY;
  });

  return { isHidden, isScrolled };
}
