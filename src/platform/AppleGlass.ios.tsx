import React, { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { BlurView, type BlurTint } from 'expo-blur';
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import type { AppleGlassProps } from './AppleGlass';

export type { AppleGlassProps } from './AppleGlass';

export const hasAppleGlass = true;

/** iOS 26+ with a working Liquid Glass API (some iOS 26 betas lack it and would crash). */
const LIQUID_GLASS = (() => {
  try {
    return isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
  } catch {
    return false;
  }
})();

/** Pre-iOS 26 (and 'frosted') material: Apple's system blur, matched to the theme. */
function blurTint(type: AppleGlassProps['type'], dark: boolean): BlurTint {
  if (type === 'frosted') return dark ? 'systemThinMaterialDark' : 'systemThinMaterialLight';
  return dark ? 'systemUltraThinMaterialDark' : 'systemUltraThinMaterialLight';
}

/**
 * iOS glass:
 * - `liquid` -> Apple Liquid Glass, regular (iOS 26+)
 * - `clear`  -> Apple Liquid Glass, clear (iOS 26+)
 * - `frosted`, or any type before iOS 26 -> Apple system blur material
 * - `enableShader: false` -> plain translucent surface (same as the Android fallback)
 */
export function AppleGlass({
  type,
  cornerRadius,
  tint,
  enableShader,
  interactive,
  darkTheme,
  style,
  children,
  testID,
  accessibilityLabel,
}: AppleGlassProps) {
  const pill = !Number.isFinite(cornerRadius);
  const flat = StyleSheet.flatten(style) ?? {};
  const knownHeight = typeof flat.height === 'number' ? flat.height : 0;
  const [measured, setMeasured] = useState(0);
  // Pills need a real radius (half the short side); measure it once laid out.
  const radius = pill ? (measured || knownHeight) / 2 : cornerRadius;
  const onLayout = pill
    ? (e: LayoutChangeEvent) => {
        const { width, height } = e.nativeEvent.layout;
        setMeasured(Math.min(width, height));
      }
    : undefined;
  const shape = { borderRadius: radius };

  if (!enableShader) {
    return (
      <View
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        onLayout={onLayout}
        style={[styles.plain, shape, style]}>
        {children}
      </View>
    );
  }

  if (LIQUID_GLASS && type !== 'frosted') {
    return (
      <GlassView
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        onLayout={onLayout}
        glassEffectStyle={type === 'clear' ? 'clear' : 'regular'}
        tintColor={tint}
        isInteractive={interactive}
        colorScheme={darkTheme ? 'dark' : 'light'}
        style={[style, shape]}>
        {children}
      </GlassView>
    );
  }

  return (
    <BlurView
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      onLayout={onLayout}
      tint={blurTint(type, darkTheme)}
      intensity={type === 'frosted' ? 90 : type === 'clear' ? 40 : 70}
      style={[styles.blur, style, shape]}>
      {tint != null && (
        // Like the Android tint: colours the glass without hiding it (the colour's own alpha stacks on top).
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: tint, opacity: 0.35 }]} />
      )}
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  plain: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.35)',
  },
  blur: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.3)',
  },
});
