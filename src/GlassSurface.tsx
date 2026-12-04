import React, { type ReactNode } from 'react';
import { Platform, View, type StyleProp, type ViewStyle } from 'react-native';
import { useLiquidGlassStyle } from './LiquidGlassHost';
import { NativeGlassSurface } from './native';
import { AppleGlass } from './platform/AppleGlass';
import { toNativeStyle, toColorInt, type LiquidGlassStyle } from './style';
import { useGlassTheme } from './theme';

export interface GlassSurfaceProps {
  /** Corner radius in dp. Infinity (default) makes a pill / circle. */
  cornerRadius?: number;
  /** Look of the glass; falls back to the host's style. */
  glassStyle?: LiquidGlassStyle;
  /** Draw a soft drop shadow around the surface. Needs the parent not to clip (no overflow: 'hidden'). */
  shadow?: boolean;
  /** Bulge the glass under the finger and glow while pressed (interactive widgets). */
  touchFeedback?: boolean;
  /** Grow slightly (6%) while pressed. Implies touchFeedback. */
  pressScale?: boolean;
  /** Layout style, like any View (size, padding, position...). */
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  testID?: string;
  accessibilityLabel?: string;
}

/**
 * Turns any content into a glass surface: it blurs and refracts whatever the
 * enclosing `LiquidGlassHost` background shows behind it, then draws its
 * children sharp on top.
 *
 * Android 13+: full AGSL shader. Android 12: GPU blur. Older: translucent tint.
 * iOS 26+: Apple Liquid Glass. Older iOS: Apple system blur. Web: translucent tint.
 */
export function GlassSurface({
  cornerRadius = Infinity,
  glassStyle,
  shadow = true,
  touchFeedback = false,
  pressScale = false,
  style,
  children,
  testID,
  accessibilityLabel,
}: GlassSurfaceProps) {
  const hostStyle = useLiquidGlassStyle();
  const merged: LiquidGlassStyle = { ...hostStyle, ...glassStyle };

  const { darkTheme } = useGlassTheme();

  if (Platform.OS === 'ios') {
    return (
      <AppleGlass
        type={merged.type ?? 'liquid'}
        cornerRadius={cornerRadius}
        tint={merged.tint}
        enableShader={merged.enableShader ?? true}
        interactive={touchFeedback || pressScale}
        darkTheme={darkTheme}
        style={style}
        testID={testID}
        accessibilityLabel={accessibilityLabel}>
        {children}
      </AppleGlass>
    );
  }

  if (Platform.OS !== 'android') {
    const radius = Number.isFinite(cornerRadius) ? cornerRadius : 9999;
    return (
      <View
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        style={[{ backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: radius }, style]}>
        {children}
      </View>
    );
  }

  return (
    <NativeGlassSurface
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      {...toNativeStyle(merged)}
      tint={toColorInt(merged.tint)}
      cornerRadius={Number.isFinite(cornerRadius) ? cornerRadius : -1}
      shadow={shadow}
      touchFeedback={touchFeedback || pressScale}
      pressScale={pressScale}
      style={style}>
      {children}
    </NativeGlassSurface>
  );
}
