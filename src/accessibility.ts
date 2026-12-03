import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import { getNativeModule } from './native';

export interface GlassAccessibilityState {
  highContrast: boolean;
  reduceMotion: boolean;
  powerSave: boolean;
  /** Use as `enableShader: !a.shouldDisableShader` to honour high-contrast text. */
  shouldDisableShader: boolean;
  shouldDisableAnimations: boolean;
  shouldReduceEffects: boolean;
}

const OFF = { highContrast: false, reduceMotion: false, powerSave: false };

function build(s: { highContrast: boolean; reduceMotion: boolean; powerSave: boolean }): GlassAccessibilityState {
  return {
    ...s,
    shouldDisableShader: s.highContrast,
    shouldDisableAnimations: s.reduceMotion,
    shouldReduceEffects: s.powerSave,
  };
}

/** Reads high-contrast text, reduce-motion and battery-saver settings. */
export function useGlassAccessibility(): GlassAccessibilityState {
  const [state, setState] = useState<GlassAccessibilityState>(() => {
    if (Platform.OS !== 'android') return build(OFF);
    try {
      return build(getNativeModule()?.getAccessibilityState() ?? OFF);
    } catch {
      return build(OFF);
    }
  });

  useEffect(() => {
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (reduceMotion) =>
      setState((prev) => build({ ...prev, reduceMotion })),
    );
    return () => sub.remove();
  }, []);

  return state;
}
