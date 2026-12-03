import React, { createContext, useContext, useMemo, type ReactNode } from 'react';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { NativeGlassSource, NativeLiquidGlassHost } from './native';
import type { LiquidGlassStyle } from './style';

interface HostContextValue {
  /** true when rendered inside a LiquidGlassHost. */
  inHost: boolean;
  /** Default glass look set by the enclosing host. */
  style: LiquidGlassStyle;
}

const HostContext = createContext<HostContextValue>({ inHost: false, style: {} });

/** The default glass style set by the enclosing LiquidGlassHost. */
export function useLiquidGlassStyle(): LiquidGlassStyle {
  return useContext(HostContext).style;
}

/** True when the component is inside a LiquidGlassHost. */
export function useInLiquidGlassHost(): boolean {
  return useContext(HostContext).inHost;
}

export interface LiquidGlassHostProps {
  /** What the glass refracts and blurs: your screen content, an image, a gradient... */
  background: ReactNode;
  /** Default look for every glass widget inside; a widget can override it. */
  glassStyle?: LiquidGlassStyle;
  /**
   * The gravity sensor drives the specular highlight so the glass responds to
   * device tilt. Set false to save battery or when the effect is not wanted.
   */
  enableSensor?: boolean;
  /**
   * Redraw the glass every frame. Only needed when the background animates
   * WITHOUT React Native invalidating views (e.g. some native-driver
   * animations). Scrolling and normal updates are detected automatically.
   */
  continuous?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/**
 * The easiest way to use glass. Draws `background` (the content the glass sees),
 * then `children` on top of it. Glass widgets in `children` find the glass
 * source and the default style on their own.
 *
 * ```tsx
 * <LiquidGlassHost background={<Image source={bg} style={StyleSheet.absoluteFill} />}>
 *   <GlassButton title="Play" onPress={play} />
 * </LiquidGlassHost>
 * ```
 */
export function LiquidGlassHost({
  background,
  glassStyle,
  enableSensor = true,
  continuous = false,
  style,
  children,
}: LiquidGlassHostProps) {
  const value = useMemo<HostContextValue>(
    () => ({ inHost: true, style: glassStyle ?? {} }),
    [glassStyle],
  );

  if (Platform.OS !== 'android') {
    // Liquid glass is Android-only: elsewhere render background + content, no glass.
    return (
      <HostContext.Provider value={value}>
        <View style={[styles.fill, style]}>
          <View style={StyleSheet.absoluteFill}>{background}</View>
          {children}
        </View>
      </HostContext.Provider>
    );
  }

  return (
    <HostContext.Provider value={value}>
      <NativeLiquidGlassHost enableSensor={enableSensor} continuous={continuous} style={[styles.fill, style]}>
        {/* Must come first: glass surfaces draw after (above) the source. */}
        <NativeGlassSource style={StyleSheet.absoluteFill}>{background}</NativeGlassSource>
        {children}
      </NativeLiquidGlassHost>
    </HostContext.Provider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});
