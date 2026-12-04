import type { ReactNode } from 'react';
import type { ColorValue, StyleProp, ViewStyle } from 'react-native';

/**
 * Draws SVG path data on iOS. The real implementation is `VectorIcon.ios.tsx`
 * (react-native-svg), picked by Metro only for iOS bundles. This is the stub elsewhere.
 */
export interface VectorIconProps {
  paths: readonly string[];
  size: number;
  color: ColorValue;
  strokeWidth: number;
  viewBox: number;
  filled: boolean;
  style?: StyleProp<ViewStyle>;
}

export const hasVectorIcon = false;

export function VectorIcon(_props: VectorIconProps): ReactNode {
  return null;
}
