import { Animated } from 'react-native';

/** How much a disabled widget's content is faded. Applied to the content, never the glass. */
export const DISABLED_CONTENT_ALPHA = 0.45;

/**
 * Compose's `spring(dampingRatio, stiffness)` as an Animated.spring config
 * (mass 1, so damping = 2 * ratio * sqrt(stiffness)).
 */
export function springConfig(dampingRatio: number, stiffness: number) {
  return { stiffness, damping: 2 * dampingRatio * Math.sqrt(stiffness), mass: 1 };
}

/** Spring `value` to `toValue` with Compose-style parameters. */
export function springTo(
  value: Animated.Value,
  toValue: number,
  dampingRatio: number,
  stiffness: number,
  useNativeDriver = false,
  onDone?: (finished: boolean) => void,
) {
  Animated.spring(value, { toValue, useNativeDriver, ...springConfig(dampingRatio, stiffness) }).start(
    onDone ? (r) => onDone(r.finished) : undefined,
  );
}

export const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

/** Snap a 0..1 fraction to `steps + 1` equal intervals (steps = 0 means continuous). */
export function snapFraction(f: number, steps: number): number {
  const c = clamp(f, 0, 1);
  if (steps <= 0) return c;
  const n = steps + 1;
  return Math.round(c * n) / n;
}
