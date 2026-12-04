import type { ComponentType, ReactNode } from 'react';
import { Platform, type NativeSyntheticEvent, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { requireNativeViewManager, requireNativeModule } from 'expo-modules-core';

/** Props the native GlassSurface understands (all sizes in dp, colors as signed ARGB ints). */
export interface NativeGlassSurfaceProps extends ViewProps {
  glassType: number;
  blur: number;
  refraction: number;
  tint: number;
  enableShader: boolean;
  bevelWidth: number;
  dispersion: number;
  cornerRadius: number;
  shadow: boolean;
  touchFeedback: boolean;
  pressScale: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export interface NativeHostProps extends ViewProps {
  enableSensor: boolean;
  continuous: boolean;
}

export interface BarRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface NativeNavBarProps extends ViewProps {
  itemCount: number;
  selectedIndex: number;
  frosted: boolean;
  docked: boolean;
  blur: number;
  refraction: number;
  tint: number;
  barHeight: number;
  maxBarWidth: number;
  enableShader: boolean;
  bottomInset: number;
  onTabSelect?: (e: NativeSyntheticEvent<{ index: number }>) => void;
  onActiveChange?: (e: NativeSyntheticEvent<{ index: number }>) => void;
  onBarLayout?: (e: NativeSyntheticEvent<BarRect>) => void;
}

const MODULE = 'LiquidGlass';

/**
 * The native views exist only on Android. Elsewhere (iOS, web) every component takes its
 * own non-native path, so these are never rendered; a stub avoids touching missing views.
 */
function nativeView<P extends object>(name: string): ComponentType<P> {
  if (Platform.OS !== 'android') return (() => null) as ComponentType<P>;
  return requireNativeViewManager<P>(MODULE, name);
}

export const NativeLiquidGlassHost: ComponentType<NativeHostProps> =
  nativeView<NativeHostProps>('LiquidGlassHost');
export const NativeGlassSource: ComponentType<ViewProps> =
  nativeView<ViewProps>('GlassSource');
export const NativeGlassSurface: ComponentType<NativeGlassSurfaceProps> =
  nativeView<NativeGlassSurfaceProps>('GlassSurface');
export const NativeGlassNavBar: ComponentType<NativeNavBarProps> =
  nativeView<NativeNavBarProps>('GlassNavBar');

export interface NativeGlassIconProps extends ViewProps {
  paths: string[];
  color: number;
  viewBox: number;
  strokeWidth: number;
  filled: boolean;
}
export const NativeGlassIcon: ComponentType<NativeGlassIconProps> =
  nativeView<NativeGlassIconProps>('GlassIcon');

export interface LiquidGlassNativeModule {
  apiLevel: number;
  getAccessibilityState(): { highContrast: boolean; reduceMotion: boolean; powerSave: boolean };
}

export function getNativeModule(): LiquidGlassNativeModule | null {
  try {
    return requireNativeModule<LiquidGlassNativeModule>(MODULE);
  } catch {
    return null;
  }
}
