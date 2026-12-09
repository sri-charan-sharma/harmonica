/**
 * Harmonica Global Motion System
 *
 * Design principles:
 * 1. Consistent timings & easing across every page and module.
 * 2. Never animate instantaneous musical controls (piano keys, DAW note
 *    dragging/resizing, playhead scrubbing, or audio triggers).
 * 3. Use `once: true` for scroll/mount reveals; save repeated animations for
 *    meaningful state transitions (answer feedback, badge inspection, step/tab switches).
 * 4. Respects OS `prefers-reduced-motion` via <MotionConfig reducedMotion="user"> at root.
 */

export const MOTION_EASE = [0.22, 1, 0.36, 1];

export const MOTION_DURATION = {
  fast: 0.16,
  base: 0.26,
  reveal: 0.42,
  hero: 0.58,
};

export const MOTION_SPRING = {
  type: 'spring',
  stiffness: 420,
  damping: 34,
  mass: 0.8,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.18,
};

export const REVEAL_VARIANTS = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATION.reveal,
      ease: MOTION_EASE,
    },
  },
};

export const STAGGER_FAST = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.055,
    },
  },
};

export const STAGGER_BASE = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
    },
  },
};

export const PANEL_TRANSITION = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: MOTION_DURATION.base, ease: MOTION_EASE },
};

export const FEEDBACK_TRANSITION = {
  initial: { opacity: 0, y: 6, scale: 0.99 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -4 },
  transition: { duration: MOTION_DURATION.fast, ease: MOTION_EASE },
};

