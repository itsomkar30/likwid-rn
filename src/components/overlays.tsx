import React, { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ColorValue,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { GlassSurface } from '../GlassSurface';
import type { LiquidGlassStyle } from '../style';
import { useGlassTheme } from '../theme';
import { DISABLED_CONTENT_ALPHA, clamp, springTo } from './shared';

interface CommonProps {
  glassStyle?: LiquidGlassStyle;
  style?: StyleProp<ViewStyle>;
}

/** Mount while `visible`, and keep mounted until the exit animation has finished. */
function useExitMount(visible: boolean, value: Animated.Value, damping: number, stiffness: number) {
  const [mounted, setMounted] = useState(visible);
  useEffect(() => {
    if (visible) {
      setMounted(true);
      springTo(value, 1, damping, stiffness, true);
    } else {
      springTo(value, 0, damping, stiffness, true, (finished) => finished && setMounted(false));
    }
  }, [visible, value, damping, stiffness]);
  return mounted;
}

// ---------------------------------------------------------------------------
// GlassDialog / GlassAlertDialog
// ---------------------------------------------------------------------------

export interface GlassDialogProps extends CommonProps {
  visible: boolean;
  onDismissRequest: () => void;
  cornerRadius?: number;
  scrimColor?: ColorValue;
  /** Dialog width: dp or a percentage like '88%'. Default: as wide as its content (max 92%). */
  width?: number | `${number}%`;
  /** Extra style for the animated wrapper (e.g. min/max width). */
  containerStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/**
 * A centred glass dialog over a dimming scrim; tap the scrim to dismiss.
 * Render it inside a `LiquidGlassHost`, after your content.
 */
export function GlassDialog({
  visible, onDismissRequest, cornerRadius = 28, scrimColor, width, containerStyle, children, glassStyle, style,
}: GlassDialogProps) {
  const { colors } = useGlassTheme();
  const a = useRef(new Animated.Value(visible ? 1 : 0)).current;
  const mounted = useExitMount(visible, a, 0.9, 300);
  if (!mounted) return null;
  const scale = a.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });
  return (
    <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]} accessibilityViewIsModal>
      <Pressable style={StyleSheet.absoluteFill} onPress={onDismissRequest} accessibilityLabel="Dismiss">
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: scrimColor ?? colors.scrim, opacity: a }]} />
      </Pressable>
      <Animated.View style={[{ opacity: a, transform: [{ scale }], maxWidth: '92%', width }, containerStyle]}>
        <View onStartShouldSetResponder={() => true}>
          <GlassSurface cornerRadius={cornerRadius} glassStyle={glassStyle} style={[{ padding: 24, width: width != null ? '100%' : undefined }, style]}>
            <View>{children}</View>
          </GlassSurface>
        </View>
      </Animated.View>
    </View>
  );
}

export interface GlassAlertDialogProps extends CommonProps {
  visible: boolean;
  onDismissRequest: () => void;
  title: ReactNode;
  text: ReactNode;
  confirmButton: ReactNode;
  dismissButton?: ReactNode;
  cornerRadius?: number;
  contentColor?: ColorValue;
}

/** Title, text and one or two buttons (280-360dp wide). */
export function GlassAlertDialog({
  visible, onDismissRequest, title, text, confirmButton, dismissButton, cornerRadius, contentColor, glassStyle, style,
}: GlassAlertDialogProps) {
  const { colors } = useGlassTheme();
  const color = contentColor ?? colors.onSurface;
  return (
    <GlassDialog
      visible={visible}
      onDismissRequest={onDismissRequest}
      cornerRadius={cornerRadius}
      glassStyle={glassStyle}
      width="88%"
      containerStyle={{ minWidth: 280, maxWidth: 360 }}
      style={style}>
      {typeof title === 'string' ? <Text style={{ color, fontSize: 22, fontWeight: '600', width: '100%' }}>{title}</Text> : title}
      <View style={{ height: 16 }} />
      {typeof text === 'string' ? (
        <View style={{ opacity: 0.85, width: '100%' }}>
          <Text style={{ color, fontSize: 14, lineHeight: 20, width: '100%' }}>{text}</Text>
        </View>
      ) : (
        text
      )}
      <View style={{ height: 24 }} />
      <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
        {dismissButton}
        {confirmButton}
      </View>
    </GlassDialog>
  );
}

// ---------------------------------------------------------------------------
// GlassBottomSheet
// ---------------------------------------------------------------------------

export interface GlassBottomSheetProps extends CommonProps {
  visible: boolean;
  onDismissRequest: () => void;
  cornerRadius?: number;
  scrimColor?: ColorValue;
  /** Navigation-bar inset in dp, so content clears the gesture area. */
  bottomInset?: number;
  children?: ReactNode;
}

/** A glass sheet that slides up from the bottom; drag it down more than 100dp or tap the scrim to close. */
export function GlassBottomSheet({
  visible, onDismissRequest, cornerRadius = 32, scrimColor = 'rgba(0,0,0,0.6)', bottomInset = 0, children, glassStyle, style,
}: GlassBottomSheetProps) {
  const { colors } = useGlassTheme();
  const a = useRef(new Animated.Value(visible ? 1 : 0)).current; // 1 = shown
  const drag = useRef(new Animated.Value(0)).current;
  const [height, setHeight] = useState(0);
  const live = useRef({ onDismissRequest, height });
  live.current = { onDismissRequest, height };
  const mounted = useExitMount(visible, a, 0.9, 300);

  useEffect(() => {
    if (!mounted) drag.setValue(0);
  }, [mounted, drag]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => g.dy > 8 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderMove: (_, g) => drag.setValue(Math.max(g.dy, 0)),
        onPanResponderRelease: (_, g) => {
          if (g.dy > 100) {
            // hand the drag over to the open fraction so closing continues smoothly from here
            const h = Math.max(live.current.height, 1);
            a.setValue(1 - clamp(g.dy / h, 0, 1));
            drag.setValue(0);
            live.current.onDismissRequest();
          } else {
            springTo(drag, 0, 0.9, 300, true);
          }
        },
        onPanResponderTerminate: () => springTo(drag, 0, 0.9, 300, true),
      }),
    [a, drag],
  );

  if (!mounted) return null;
  const hidden = a.interpolate({ inputRange: [0, 1], outputRange: [Math.max(height, 600), 0] });
  return (
    <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
      <Pressable style={StyleSheet.absoluteFill} onPress={onDismissRequest} accessibilityLabel="Dismiss">
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: scrimColor, opacity: a }]} />
      </Pressable>
      <Animated.View
        {...pan.panHandlers}
        onLayout={(e: LayoutChangeEvent) => setHeight(e.nativeEvent.layout.height)}
        style={{ position: 'absolute', left: 0, right: 0, bottom: 0, transform: [{ translateY: Animated.add(hidden, drag) }] }}>
        <GlassSurface cornerRadius={cornerRadius} glassStyle={glassStyle} style={[{ width: '100%' }, style]}>
          <View style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 8 }}>
            <View style={{ width: 32, height: 4, borderRadius: 2, backgroundColor: 'rgba(202,202,202,0.4)' }} />
          </View>
          <View style={{ paddingHorizontal: 16, paddingBottom: 16 + bottomInset }}>{children}</View>
        </GlassSurface>
      </Animated.View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// GlassSnackbar
// ---------------------------------------------------------------------------

export interface GlassSnackbarProps extends CommonProps {
  message: string;
  /** e.g. a `GlassButton` or text button. */
  action?: ReactNode;
  dismissAction?: ReactNode;
  cornerRadius?: number;
  contentColor?: ColorValue;
}

/** A glass pill with a message and optional actions. Place it with `GlassScaffold`'s `snackbarHost`. */
export function GlassSnackbar({ message, action, dismissAction, cornerRadius = Infinity, contentColor, glassStyle, style }: GlassSnackbarProps) {
  const { colors } = useGlassTheme();
  return (
    <GlassSurface cornerRadius={cornerRadius} glassStyle={glassStyle} style={style}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 12 }}>
        <Text style={{ flexShrink: 1, color: contentColor ?? colors.onSurface, fontSize: 14, lineHeight: 20, letterSpacing: 0.25 }}>
          {message}
        </Text>
        {action}
        {dismissAction}
      </View>
    </GlassSurface>
  );
}

// ---------------------------------------------------------------------------
// GlassTooltip
// ---------------------------------------------------------------------------

export interface GlassTooltipProps extends CommonProps {
  tooltip: ReactNode;
  cornerRadius?: number;
  /** How long the bubble stays, ms. Default 2000. */
  duration?: number;
  /** The element the tooltip belongs to; long-press it to show the tip. */
  children?: ReactNode;
}

/** Long-press the content to show a small glass bubble above it. */
export function GlassTooltip({ tooltip, cornerRadius = 8, duration = 2000, children, glassStyle, style }: GlassTooltipProps) {
  const { colors } = useGlassTheme();
  const a = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hide = () => springTo(a, 0, 0.9, 400, true, (f) => f && setMounted(false));
  const show = () => {
    if (timer.current) clearTimeout(timer.current);
    setMounted(true);
    springTo(a, 1, 0.9, 400, true);
    timer.current = setTimeout(hide, duration);
  };
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  return (
    <View style={{ alignItems: 'center' }}>
      <Pressable onLongPress={show} delayLongPress={350} accessibilityHint="Long press for help">
        {children}
      </Pressable>
      {mounted && (
        <Animated.View
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          style={{ position: 'absolute', bottom: '100%', marginBottom: 6, opacity: a, alignItems: 'center' }}>
          <GlassSurface cornerRadius={cornerRadius} glassStyle={glassStyle} style={[{ paddingHorizontal: 8, paddingVertical: 4 }, style]}>
            {typeof tooltip === 'string' ? <Text style={{ color: colors.onSurface, fontSize: 12 }}>{tooltip}</Text> : tooltip}
          </GlassSurface>
        </Animated.View>
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// GlassDropdownMenu
// ---------------------------------------------------------------------------

export interface GlassDropdownMenuProps extends CommonProps {
  expanded: boolean;
  cornerRadius?: number;
  /** `GlassDropdownMenuItem`s. */
  children?: ReactNode;
}

/**
 * A glass menu that fades and scales in from its top-left corner. It is an in-layout view:
 * position it with `style` (e.g. `position: 'absolute'`) next to the button that opens it.
 */
export function GlassDropdownMenu({ expanded, cornerRadius = 16, children, glassStyle, style }: GlassDropdownMenuProps) {
  const a = useRef(new Animated.Value(expanded ? 1 : 0)).current;
  const mounted = useExitMount(expanded, a, 0.9, 300);
  if (!mounted) return null;
  const scale = a.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });
  return (
    <Animated.View style={[{ transformOrigin: 'top left' }, { opacity: a, transform: [{ scale }] }, style]}>
      <GlassSurface cornerRadius={cornerRadius} glassStyle={glassStyle} style={{ minWidth: 112, maxWidth: 280 }}>
        <View style={{ paddingVertical: 8 }}>{children}</View>
      </GlassSurface>
    </Animated.View>
  );
}

export interface GlassDropdownMenuItemProps {
  text: string;
  onPress: () => void;
  disabled?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  contentColor?: ColorValue;
}

export function GlassDropdownMenuItem({ text, onPress, disabled, leadingIcon, trailingIcon, contentColor }: GlassDropdownMenuItemProps) {
  const { colors } = useGlassTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="menuitem"
      style={{ height: 48, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 12, opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }}>
      {leadingIcon != null && <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>{leadingIcon}</View>}
      <Text style={{ flex: 1, color: contentColor ?? colors.onSurface, fontSize: 16, letterSpacing: 0.5 }}>{text}</Text>
      {trailingIcon != null && <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>{trailingIcon}</View>}
    </Pressable>
  );
}
