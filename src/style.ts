import { processColor, type ColorValue } from 'react-native';

/** Material the glass is made of. */
export type LiquidGlassType = 'liquid' | 'frosted' | 'clear';

/**
 * Look of one glass surface. Every glass widget takes one, so a whole app can
 * share a single look (set it on `LiquidGlassHost`, override per widget).
 */
export interface LiquidGlassStyle {
  /** 'liquid' = refraction + rim light (default), 'frosted' = wide blur + milky tint, 'clear' = vibrant, minimal blur. */
  type?: LiquidGlassType;
  /** Blur radius under the glass in dp; undefined = the type's default. Clamped to 24. */
  blur?: number;
  /** Lens bending strength, 0 (flat) .. 2. Ignored by frosted glass. */
  refraction?: number;
  /** Colour of the glass; its alpha scales the tint amount. */
  tint?: ColorValue;
  /** false forces the simple translucent fallback even on Android 13+. */
  enableShader?: boolean;
  /** Custom bevel width in dp; undefined = computed from the glass type. */
  bevelWidth?: number;
  /** Custom chromatic dispersion; undefined = computed from refraction. */
  dispersion?: number;
}

export const LiquidGlassDefaults = {
  LiquidBlur: 2,
  FrostedBlur: 14,
  ClearBlur: 1,
  MaxBlur: 24,
  blurFor(type: LiquidGlassType): number {
    return type === 'frosted' ? 14 : type === 'clear' ? 1 : 2;
  },
} as const;

/** Signed 32-bit ARGB int, which is what the native side expects. */
export function toColorInt(color: ColorValue | undefined, fallback = 0xffffffff): number {
  const c = color === undefined ? fallback : processColor(color);
  return typeof c === 'number' ? c | 0 : fallback | 0;
}

const TYPE_INDEX: Record<LiquidGlassType, number> = { liquid: 0, frosted: 1, clear: 2 };

/** Converts a LiquidGlassStyle into the flat props the native views take. */
export function toNativeStyle(s: LiquidGlassStyle) {
  return {
    glassType: TYPE_INDEX[s.type ?? 'liquid'],
    blur: s.blur ?? -1,
    refraction: s.refraction ?? 1,
    tint: toColorInt(s.tint),
    enableShader: s.enableShader ?? true,
    bevelWidth: s.bevelWidth ?? -1,
    dispersion: s.dispersion ?? -1,
  };
}
