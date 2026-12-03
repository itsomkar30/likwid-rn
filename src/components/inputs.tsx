import React, { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type ColorValue,
  type LayoutChangeEvent,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { GlassIcon } from '../GlassIcon';
import { GlassSurface } from '../GlassSurface';
import type { LiquidGlassStyle } from '../style';
import { useGlassTheme } from '../theme';
import { DISABLED_CONTENT_ALPHA, clamp, snapFraction, springTo } from './shared';

interface CommonProps {
  glassStyle?: LiquidGlassStyle;
  style?: StyleProp<ViewStyle>;
}

const TRACK_H = 4;
const THUMB = 20;

/** Active-track colour: the theme's primary at 60% (like the native slider). */
function withAlpha(hex: string, a: number): string {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return hex;
  return `${hex}${Math.round(a * 255).toString(16).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------------
// GlassSlider
// ---------------------------------------------------------------------------

export interface GlassSliderProps extends CommonProps {
  value: number;
  onValueChange: (value: number) => void;
  /** [min, max]; default [0, 1]. */
  valueRange?: [number, number];
  /** Number of stops between the ends; 0 = continuous. */
  steps?: number;
  onValueChangeFinished?: () => void;
  disabled?: boolean;
  activeColor?: ColorValue;
}

/** A glass track with a draggable glass thumb. The active part of the track is tinted. */
export function GlassSlider({
  value, onValueChange, valueRange = [0, 1], steps = 0, onValueChangeFinished,
  disabled, activeColor, glassStyle, style,
}: GlassSliderProps) {
  const { colors } = useGlassTheme();
  const [min, max] = valueRange;
  const span = max - min || 1;
  const [width, setWidth] = useState(0);
  const frac = useRef(new Animated.Value(clamp((value - min) / span, 0, 1))).current;
  const dragging = useRef(false);
  const startFrac = useRef(0);
  const current = useRef(0);
  const live = useRef({ onValueChange, onValueChangeFinished, min, span, steps, width, disabled });
  live.current = { onValueChange, onValueChangeFinished, min, span, steps, width, disabled };

  useEffect(() => {
    const f = clamp((value - min) / span, 0, 1);
    current.current = f;
    if (!dragging.current) springTo(frac, f, 0.9, 600);
  }, [value, min, span, frac]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !live.current.disabled,
        onMoveShouldSetPanResponder: () => !live.current.disabled,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          dragging.current = true;
          startFrac.current = current.current;
        },
        onPanResponderMove: (_, g) => {
          const l = live.current;
          const usable = Math.max(l.width - THUMB, 1);
          const f = snapFraction(startFrac.current + g.dx / usable, l.steps);
          current.current = f;
          frac.setValue(f);
          l.onValueChange(l.min + f * l.span);
        },
        onPanResponderRelease: () => {
          dragging.current = false;
          live.current.onValueChangeFinished?.();
        },
        onPanResponderTerminate: () => {
          dragging.current = false;
        },
      }),
    [frac],
  );

  const usable = Math.max(width - THUMB, 0);
  const thumbX = frac.interpolate({ inputRange: [0, 1], outputRange: [0, usable] });
  const fillW = frac.interpolate({ inputRange: [0, 1], outputRange: [THUMB / 2, THUMB / 2 + usable] });

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityValue={{ min, max, now: value }}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      style={[{ height: THUMB, justifyContent: 'center', opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }, style]}>
      <GlassSurface shadow={false} glassStyle={glassStyle} style={{ height: TRACK_H, width: '100%' }}>
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute', left: 0, top: 0, height: TRACK_H, width: fillW,
            borderRadius: TRACK_H / 2, backgroundColor: withAlpha(String(activeColor ?? colors.primary), 0.6),
          }}
        />
      </GlassSurface>
      <Animated.View
        {...pan.panHandlers}
        hitSlop={14}
        style={{ position: 'absolute', left: 0, width: THUMB, height: THUMB, transform: [{ translateX: thumbX }] }}>
        <GlassSurface glassStyle={glassStyle} style={{ width: THUMB, height: THUMB }} />
      </Animated.View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// GlassRangeSlider
// ---------------------------------------------------------------------------

export interface GlassRangeSliderProps extends CommonProps {
  /** [start, end] */
  value: [number, number];
  onValueChange: (value: [number, number]) => void;
  valueRange?: [number, number];
  steps?: number;
  onValueChangeFinished?: () => void;
  disabled?: boolean;
  activeColor?: ColorValue;
}

/** Two glass thumbs on one track; the nearest thumb follows the finger and they cannot cross. */
export function GlassRangeSlider({
  value, onValueChange, valueRange = [0, 1], steps = 0, onValueChangeFinished,
  disabled, activeColor, glassStyle, style,
}: GlassRangeSliderProps) {
  const { colors } = useGlassTheme();
  const [min, max] = valueRange;
  const span = max - min || 1;
  const [width, setWidth] = useState(0);
  const toF = (v: number) => clamp((v - min) / span, 0, 1);
  const a = useRef(new Animated.Value(toF(value[0]))).current;
  const b = useRef(new Animated.Value(toF(value[1]))).current;
  const dragging = useRef(false);
  const fr = useRef<[number, number]>([toF(value[0]), toF(value[1])]);
  const which = useRef<0 | 1>(0);
  const startF = useRef(0);
  const live = useRef({ onValueChange, onValueChangeFinished, min, span, steps, width, disabled });
  live.current = { onValueChange, onValueChangeFinished, min, span, steps, width, disabled };

  useEffect(() => {
    fr.current = [toF(value[0]), toF(value[1])];
    if (!dragging.current) {
      springTo(a, fr.current[0], 0.9, 600);
      springTo(b, fr.current[1], 0.9, 600);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value[0], value[1], min, span]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !live.current.disabled,
        onMoveShouldSetPanResponder: () => !live.current.disabled,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          dragging.current = true;
          const usable = Math.max(live.current.width - THUMB, 1);
          const x = e.nativeEvent.locationX;
          const ca = fr.current[0] * usable + THUMB / 2;
          const cb = fr.current[1] * usable + THUMB / 2;
          which.current = Math.abs(x - ca) <= Math.abs(x - cb) ? 0 : 1;
          startF.current = fr.current[which.current];
        },
        onPanResponderMove: (_, g) => {
          const l = live.current;
          const usable = Math.max(l.width - THUMB, 1);
          const raw = snapFraction(startF.current + g.dx / usable, l.steps);
          const [s, en] = fr.current;
          const next: [number, number] = which.current === 0 ? [clamp(raw, 0, en), en] : [s, clamp(raw, s, 1)];
          fr.current = next;
          a.setValue(next[0]);
          b.setValue(next[1]);
          l.onValueChange([l.min + next[0] * l.span, l.min + next[1] * l.span]);
        },
        onPanResponderRelease: () => {
          dragging.current = false;
          live.current.onValueChangeFinished?.();
        },
        onPanResponderTerminate: () => {
          dragging.current = false;
        },
      }),
    [a, b],
  );

  const usable = Math.max(width - THUMB, 0);
  const ax = a.interpolate({ inputRange: [0, 1], outputRange: [0, usable] });
  const bx = b.interpolate({ inputRange: [0, 1], outputRange: [0, usable] });
  const fillW = Animated.subtract(bx, ax);

  return (
    <View
      {...pan.panHandlers}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      accessibilityRole="adjustable"
      style={[{ height: THUMB, justifyContent: 'center', opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }, style]}>
      <View pointerEvents="none" style={{ height: THUMB, justifyContent: 'center' }}>
        <GlassSurface shadow={false} glassStyle={glassStyle} style={{ height: TRACK_H, width: '100%' }}>
          <Animated.View
            style={{
              position: 'absolute', top: 0, height: TRACK_H, left: Animated.add(ax, THUMB / 2), width: fillW,
              borderRadius: TRACK_H / 2, backgroundColor: withAlpha(String(activeColor ?? colors.primary), 0.6),
            }}
          />
        </GlassSurface>
        <Animated.View style={{ position: 'absolute', left: 0, transform: [{ translateX: ax }] }}>
          <GlassSurface glassStyle={glassStyle} style={{ width: THUMB, height: THUMB }} />
        </Animated.View>
        <Animated.View style={{ position: 'absolute', left: 0, transform: [{ translateX: bx }] }}>
          <GlassSurface glassStyle={glassStyle} style={{ width: THUMB, height: THUMB }} />
        </Animated.View>
      </View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// GlassCheckbox / GlassRadioButton
// ---------------------------------------------------------------------------

export interface GlassCheckboxProps extends CommonProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  contentColor?: ColorValue;
}

/** A 24dp glass square (4dp corners) with a tick that fades in. */
export function GlassCheckbox({ checked, onCheckedChange, disabled, contentColor, glassStyle, style }: GlassCheckboxProps) {
  const { colors } = useGlassTheme();
  const a = useRef(new Animated.Value(checked ? 1 : 0)).current;
  useEffect(() => springTo(a, checked ? 1 : 0, 0.8, 500, true), [checked, a]);
  return (
    <Pressable
      disabled={disabled}
      onPress={() => onCheckedChange(!checked)}
      hitSlop={10}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled: !!disabled }}
      style={[{ width: 24, height: 24, opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }, style]}>
      <GlassSurface cornerRadius={4} glassStyle={glassStyle} style={{ width: 24, height: 24 }}>
        <Animated.View style={{ position: 'absolute', opacity: a }}>
          <GlassIcon name="check" size={24} strokeWidth={2} color={contentColor ?? colors.onSurface} />
        </Animated.View>
      </GlassSurface>
    </Pressable>
  );
}

export interface GlassRadioButtonProps extends CommonProps {
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  contentColor?: ColorValue;
}

/** A 24dp glass circle with a 10dp dot that springs in when selected. */
export function GlassRadioButton({ selected, onPress, disabled, contentColor, glassStyle, style }: GlassRadioButtonProps) {
  const { colors } = useGlassTheme();
  const s = useRef(new Animated.Value(selected ? 1 : 0)).current;
  useEffect(() => springTo(s, selected ? 1 : 0, 0.7, 500, true), [selected, s]);
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      hitSlop={10}
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled: !!disabled }}
      style={[{ width: 24, height: 24, opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }, style]}>
      <GlassSurface glassStyle={glassStyle} style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View
          style={{
            width: 10, height: 10, borderRadius: 5,
            backgroundColor: contentColor ?? colors.onSurface, transform: [{ scale: s }],
          }}
        />
      </GlassSurface>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// GlassTextField
// ---------------------------------------------------------------------------

export interface GlassTextFieldProps extends CommonProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  disabled?: boolean;
  readOnly?: boolean;
  /** Default true. */
  singleLine?: boolean;
  /** Corner radius in dp; default pill. */
  cornerRadius?: number;
  contentColor?: ColorValue;
  placeholderColor?: ColorValue;
  cursorColor?: ColorValue;
  inputProps?: Omit<TextInputProps, 'value' | 'onChangeText' | 'placeholder' | 'editable' | 'multiline'>;
}

/** A glass text field: optional 24dp icons, 16/12dp padding, body-large text. */
export function GlassTextField({
  value, onChangeText, placeholder = '', leadingIcon, trailingIcon, disabled, readOnly,
  singleLine = true, cornerRadius = Infinity, contentColor, placeholderColor, cursorColor,
  inputProps, glassStyle, style,
}: GlassTextFieldProps) {
  const { colors } = useGlassTheme();
  return (
    <GlassSurface cornerRadius={cornerRadius} glassStyle={glassStyle} style={style}>
      <View style={[styles.field, { opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }]}>
        {leadingIcon != null && <View style={styles.fieldIcon}>{leadingIcon}</View>}
        <TextInput
          {...inputProps}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={placeholderColor ?? colors.onSurfaceVariant}
          selectionColor={cursorColor ?? colors.primary}
          cursorColor={cursorColor ?? colors.primary}
          editable={!disabled && !readOnly}
          multiline={!singleLine}
          style={[styles.fieldInput, { color: contentColor ?? colors.onSurface }]}
        />
        {trailingIcon != null && <View style={styles.fieldIcon}>{trailingIcon}</View>}
      </View>
    </GlassSurface>
  );
}

// ---------------------------------------------------------------------------
// Progress indicators
// ---------------------------------------------------------------------------

export interface GlassLinearProgressProps extends CommonProps {
  /** 0..1. Omit for the indeterminate animation. */
  progress?: number;
  indicatorColor?: ColorValue;
  cornerRadius?: number;
}

/** A 4dp glass track with a coloured bar (determinate or looping). */
export function GlassLinearProgressIndicator({
  progress, indicatorColor, cornerRadius = Infinity, glassStyle, style,
}: GlassLinearProgressProps) {
  const { colors } = useGlassTheme();
  const [width, setWidth] = useState(0);
  const p = useRef(new Animated.Value(clamp(progress ?? 0, 0, 1))).current;
  const loop = useRef(new Animated.Value(0)).current;
  const determinate = progress != null;

  useEffect(() => {
    if (determinate) springTo(p, clamp(progress!, 0, 1), 0.9, 600);
  }, [progress, determinate, p]);

  useEffect(() => {
    if (determinate) return;
    loop.setValue(0);
    const anim = Animated.loop(Animated.timing(loop, { toValue: 1, duration: 1500, easing: Easing.linear, useNativeDriver: false }));
    anim.start();
    return () => anim.stop();
  }, [determinate, loop]);

  const color = indicatorColor ?? colors.primary;
  const radius = Number.isFinite(cornerRadius) ? cornerRadius : TRACK_H / 2;
  const barStyle = determinate
    ? { left: 0, width: p.interpolate({ inputRange: [0, 1], outputRange: [0, width] }) }
    : { width: width * 0.3, left: loop.interpolate({ inputRange: [0, 1], outputRange: [-0.3 * width, width] }) };

  return (
    <View onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)} style={[{ height: TRACK_H }, style]}>
      <GlassSurface shadow={false} cornerRadius={cornerRadius} glassStyle={glassStyle} style={{ height: TRACK_H, width: '100%' }}>
        <View style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]} pointerEvents="none">
          <Animated.View style={[{ position: 'absolute', top: 0, height: TRACK_H, borderRadius: TRACK_H / 2, backgroundColor: color }, barStyle]} />
        </View>
      </GlassSurface>
    </View>
  );
}

export interface GlassCircularProgressProps {
  /** 0..1. Omit for the indeterminate spinner. */
  progress?: number;
  color?: ColorValue;
  trackColor?: ColorValue;
  /** dp, default 4 */
  strokeWidth?: number;
  /** dp, default 40 */
  size?: number;
  style?: StyleProp<ViewStyle>;
}

const SIZE = 40;

/** Arc as SVG path data: start angle and sweep in degrees (0 = 3 o'clock, clockwise). */
function arcPath(c: number, r: number, startDeg: number, sweepDeg: number): string {
  const sweep = clamp(sweepDeg, 0, 359.9);
  if (sweep <= 0.01) return '';
  const rad = (d: number) => (d * Math.PI) / 180;
  const x0 = c + r * Math.cos(rad(startDeg));
  const y0 = c + r * Math.sin(rad(startDeg));
  const x1 = c + r * Math.cos(rad(startDeg + sweep));
  const y1 = c + r * Math.sin(rad(startDeg + sweep));
  return `M ${x0} ${y0} A ${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${x1} ${y1}`;
}

/** Ring progress (no glass, like the native one): determinate arc or spinning arc. */
export function GlassCircularProgressIndicator({
  progress, color, trackColor, strokeWidth = 4, size = SIZE, style,
}: GlassCircularProgressProps) {
  const { colors } = useGlassTheme();
  const determinate = progress != null;
  const p = useRef(new Animated.Value(clamp(progress ?? 0, 0, 1))).current;
  const spin = useRef(new Animated.Value(0)).current;
  const sweepV = useRef(new Animated.Value(0)).current;
  const [sweep, setSweep] = useState(determinate ? clamp(progress!, 0, 1) * 360 : 30);

  useEffect(() => {
    if (!determinate) return;
    springTo(p, clamp(progress!, 0, 1), 0.9, 600);
  }, [progress, determinate, p]);

  useEffect(() => {
    const id = determinate ? p.addListener(({ value }) => setSweep(value * 360)) : sweepV.addListener(({ value }) => setSweep(30 + value * 270));
    return () => (determinate ? p.removeListener(id) : sweepV.removeListener(id));
  }, [determinate, p, sweepV]);

  useEffect(() => {
    if (determinate) return;
    const rot = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 1200, easing: Easing.linear, useNativeDriver: false }));
    const sw = Animated.loop(
      Animated.sequence([
        Animated.timing(sweepV, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
        Animated.timing(sweepV, { toValue: 0, duration: 800, easing: Easing.inOut(Easing.cubic), useNativeDriver: false }),
      ]),
    );
    rot.start();
    sw.start();
    return () => { rot.stop(); sw.stop(); };
  }, [determinate, spin, sweepV]);

  const grid = size; // 1 grid unit = 1dp
  const r = (grid - strokeWidth) / 2;
  const c = grid / 2;
  const ringColor = color ?? colors.primary;
  const track = trackColor ?? 'rgba(255,255,255,0.2)';
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <View style={[{ width: size, height: size }, style]} accessibilityRole="progressbar">
      {determinate && (
        <GlassIcon
          paths={[`M ${c - r} ${c} A ${r} ${r} 0 1 1 ${c + r} ${c} A ${r} ${r} 0 1 1 ${c - r} ${c}`]}
          viewBox={grid} strokeWidth={strokeWidth} size={size} color={track}
          style={StyleSheet.absoluteFill}
        />
      )}
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: determinate ? '0deg' : rotate }] }]}>
        <GlassIcon
          paths={[arcPath(c, r, determinate ? -90 : -90, sweep)]}
          viewBox={grid} strokeWidth={strokeWidth} size={size} color={ringColor}
        />
      </Animated.View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// GlassIconToggleButton
// ---------------------------------------------------------------------------

export interface GlassIconToggleButtonProps extends CommonProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  /** Diameter in dp; default 48. */
  size?: number;
  children?: ReactNode;
  accessibilityLabel?: string;
}

/** A round glass toggle that pulses (8%) every time it changes. */
export function GlassIconToggleButton({
  checked, onCheckedChange, disabled, size = 48, children, glassStyle, style, accessibilityLabel,
}: GlassIconToggleButtonProps) {
  const pulse = useRef(new Animated.Value(0)).current;
  const first = useRef(true);
  const trigger = useCallback(() => {
    pulse.setValue(0);
    Animated.sequence([
      Animated.spring(pulse, { toValue: 1, useNativeDriver: true, stiffness: 600, damping: 2 * 0.45 * Math.sqrt(600), mass: 1 }),
      Animated.spring(pulse, { toValue: 0, useNativeDriver: true, stiffness: 600, damping: 2 * 0.45 * Math.sqrt(600), mass: 1 }),
    ]).start();
  }, [pulse]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    trigger();
  }, [checked, trigger]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  return (
    <Pressable
      disabled={disabled}
      onPress={() => onCheckedChange(!checked)}
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked, disabled: !!disabled }}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <GlassSurface glassStyle={glassStyle} style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
          <View style={{ opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }}>{children}</View>
        </GlassSurface>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  fieldIcon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  fieldInput: { flex: 1, fontSize: 16, lineHeight: 24, letterSpacing: 0.5, padding: 0 },
});
