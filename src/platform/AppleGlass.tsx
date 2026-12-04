import type { ReactNode } from 'react';
import type { ColorValue, StyleProp, ViewStyle } from 'react-native';
import type { LiquidGlassType } from '../style';

/**
 * iOS glass surface. The real implementation is `AppleGlass.ios.tsx` (Apple's Liquid Glass via
 * `expo-glass-effect`, with an `expo-blur` fallback). Metro picks it only for iOS bundles, so
 * Android and web never load those packages. This file is the stub for every other platform.
 */
export interface AppleGlassProps {
  type: LiquidGlassType;
  /** Finite radius in dp, or `Infinity` for a pill. */
  cornerRadius: number;
  tint?: ColorValue;
  /** `false` forces the plain translucent fallback. */
  enableShader: boolean;
  /** Apple's interactive glass (press reaction). */
  interactive: boolean;
  darkTheme: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  testID?: string;
  accessibilityLabel?: string;
}

export const hasAppleGlass = false;

export function AppleGlass(_props: AppleGlassProps): ReactNode {
  return null;
}
