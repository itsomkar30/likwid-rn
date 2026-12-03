import type { ComponentType, ReactNode } from 'react';
import type { NativeSyntheticEvent, StyleProp, ViewProps, ViewStyle } from 'react-native';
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

export const NativeLiquidGlassHost: ComponentType<NativeHostProps> =
  requireNativeViewManager<NativeHostProps>(MODULE, 'LiquidGlassHost');
export const NativeGlassSource: ComponentType<ViewProps> =
  requireNativeViewManager<ViewProps>(MODULE, 'GlassSource');
export const NativeGlassSurface: ComponentType<NativeGlassSurfaceProps> =
  requireNativeViewManager<NativeGlassSurfaceProps>(MODULE, 'GlassSurface');
export const NativeGlassNavBar: ComponentType<NativeNavBarProps> =
  requireNativeViewManager<NativeNavBarProps>(MODULE, 'GlassNavBar');

export interface NativeGlassIconProps extends ViewProps {
  paths: string[];
  color: number;
  viewBox: number;
  strokeWidth: number;
  filled: boolean;
}
export const NativeGlassIcon: ComponentType<NativeGlassIconProps> =
  requireNativeViewManager<NativeGlassIconProps>(MODULE, 'GlassIcon');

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
