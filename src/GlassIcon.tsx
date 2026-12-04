import React from 'react';
import { Platform, Text, View, type ColorValue, type StyleProp, type ViewStyle } from 'react-native';
import { NativeGlassIcon } from './native';
import { VectorIcon } from './platform/VectorIcon';
import { toColorInt } from './style';

/**
 * Icons on a 24 x 24 grid (SVG path data). The four nav icons are copied from the
 * native library (DefaultIcons.kt); the rest are common helpers in the same style.
 */
export const glassIconPaths = {
  home: ['M3.5 11 L12 4 L20.5 11 M6 9.5 L6 19.5 L10 19.5 L10 14 L14 14 L14 19.5 L18 19.5 L18 9.5'],
  search: ['M4 10.5 a6.5 6.5 0 1 0 13 0 a6.5 6.5 0 1 0 -13 0', 'M15.4 15.4 L20 20'],
  favorite: [
    'M12 20.5 C4 15 3 11.5 3 8.5 C3 5.8 5 4 7.3 4 C9.3 4 11 5.2 12 7.2 C13 5.2 14.7 4 16.7 4 C19 4 21 5.8 21 8.5 C21 11.5 20 15 12 20.5 Z',
  ],
  profile: ['M8.3 8 a3.7 3.7 0 1 0 7.4 0 a3.7 3.7 0 1 0 -7.4 0', 'M4.8 20 C5.5 15.5 8.5 14 12 14 C15.5 14 18.5 15.5 19.2 20'],
  check: ['M6 12 L10.08 16.08 L18 8'],
  close: ['M6 6 L18 18 M18 6 L6 18'],
  back: ['M15 5 L8 12 L15 19'],
  forward: ['M9 5 L16 12 L9 19'],
  menu: ['M4 7 L20 7 M4 12 L20 12 M4 17 L20 17'],
  add: ['M12 5 L12 19 M5 12 L19 12'],
  more: ['M5 12 L5.01 12 M12 12 L12.01 12 M19 12 L19.01 12'],
} as const;

export type GlassIconName = keyof typeof glassIconPaths;

export interface GlassIconProps {
  /** A built-in icon... */
  name?: GlassIconName;
  /** ...or your own SVG path data(s) on a `viewBox` grid. */
  paths?: readonly string[];
  /** Size in dp (the icon is square). Default 24. */
  size?: number;
  color?: ColorValue;
  /** Stroke width in grid units (the native library uses 1.9). */
  strokeWidth?: number;
  viewBox?: number;
  filled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Crisp vector icon. Android: drawn natively. iOS: drawn with react-native-svg. Web: a dot. */
export function GlassIcon({
  name,
  paths,
  size = 24,
  color = 'white',
  strokeWidth = 1.9,
  viewBox = 24,
  filled = false,
  style,
}: GlassIconProps) {
  const data = paths ?? (name ? glassIconPaths[name] : []);
  if (Platform.OS === 'ios') {
    return (
      <VectorIcon paths={data} size={size} color={color} strokeWidth={strokeWidth} viewBox={viewBox} filled={filled} style={style} />
    );
  }
  if (Platform.OS !== 'android') {
    return (
      <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        <Text style={{ color: color as string, fontSize: size * 0.6 }}>•</Text>
      </View>
    );
  }
  return (
    <NativeGlassIcon
      pointerEvents="none"
      paths={[...data]}
      color={toColorInt(color)}
      viewBox={viewBox}
      strokeWidth={strokeWidth}
      filled={filled}
      style={[{ width: size, height: size }, style]}
    />
  );
}
