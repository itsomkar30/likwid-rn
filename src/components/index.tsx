import React, { useEffect, useRef, type ReactNode } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ColorValue,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { GlassSurface } from '../GlassSurface';
import type { LiquidGlassStyle } from '../style';
import { useGlassTheme } from '../theme';

/** How much a disabled widget's content is faded. Applied to the content, never the glass. */
export const DISABLED_CONTENT_ALPHA = 0.45;

interface CommonProps {
  glassStyle?: LiquidGlassStyle;
  style?: StyleProp<ViewStyle>;
}

// ---------------------------------------------------------------------------
// GlassButton
// ---------------------------------------------------------------------------

export interface GlassButtonProps extends CommonProps {
  /** Text label. Or pass `children` for any content (icon, text + icon...). */
  title?: string;
  onPress?: () => void;
  disabled?: boolean;
  contentColor?: ColorValue;
  children?: ReactNode;
}

/** A pill-shaped glass button. Grows while pressed and bulges under the finger. */
export function GlassButton({ title, onPress, disabled, contentColor, children, glassStyle, style }: GlassButtonProps) {
  const { colors } = useGlassTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled: !!disabled }}>
      <GlassSurface
        pressScale
        glassStyle={glassStyle}
        style={[styles.buttonBox, style]}>
        <View style={[styles.row, { opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }]}>
          {title != null && (
            <Text style={[styles.buttonText, { color: contentColor ?? colors.onSurface }]}>{title}</Text>
          )}
          {children}
        </View>
      </GlassSurface>
    </Pressable>
  );
}

export interface GlassIconButtonProps extends CommonProps {
  onPress?: () => void;
  disabled?: boolean;
  /** Diameter in dp. */
  size?: number;
  children?: ReactNode;
  accessibilityLabel?: string;
}

/** A round glass button for a single icon (or any centred content). */
export function GlassIconButton({
  onPress, disabled, size = 48, children, glassStyle, style, accessibilityLabel,
}: GlassIconButtonProps) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={accessibilityLabel}>
      <GlassSurface
        pressScale
        glassStyle={glassStyle}
        style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        <View style={{ opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }}>{children}</View>
      </GlassSurface>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// GlassCard
// ---------------------------------------------------------------------------

export interface GlassCardProps extends CommonProps {
  /** Makes the card tappable with a press animation. */
  onPress?: () => void;
  disabled?: boolean;
  cornerRadius?: number;
  shadow?: boolean;
  children?: ReactNode;
}

/** A glass card container (24dp corners, 16dp padding). Pass `onPress` for a tappable card. */
export function GlassCard({ onPress, disabled, cornerRadius = 24, shadow = true, children, glassStyle, style }: GlassCardProps) {
  const surface = (
    <GlassSurface
      cornerRadius={cornerRadius}
      shadow={shadow}
      glassStyle={glassStyle}
      pressScale={!!onPress}
      style={[styles.card, style]}>
      <View style={{ opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }}>{children}</View>
    </GlassSurface>
  );
  if (!onPress) return surface;
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button">
      {surface}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// GlassChip / GlassBadge / GlassDivider
// ---------------------------------------------------------------------------

export interface GlassChipProps extends CommonProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
}

/** A compact glass chip; `selected` brightens the glass. */
export function GlassChip({ label, selected, onPress, disabled, glassStyle, style }: GlassChipProps) {
  const { colors } = useGlassTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ selected: !!selected, disabled: !!disabled }}>
      <GlassSurface
        pressScale
        shadow={false}
        glassStyle={{ tint: selected ? colors.primary : colors.surface, ...glassStyle }}
        style={[styles.chip, style]}>
        <Text style={[styles.chipText, { color: colors.onSurface, opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }]}>
          {label}
        </Text>
      </GlassSurface>
    </Pressable>
  );
}

export interface GlassBadgeProps extends CommonProps {
  /** Number or text; omit for a plain dot. */
  value?: string | number;
}

/** A small glass badge (count or dot). */
export function GlassBadge({ value, glassStyle, style }: GlassBadgeProps) {
  const { colors } = useGlassTheme();
  const dot = value == null;
  return (
    <GlassSurface
      shadow={false}
      glassStyle={{ tint: colors.error, ...glassStyle }}
      style={[dot ? styles.dot : styles.badge, style]}>
      {!dot && <Text style={[styles.badgeText, { color: colors.onError }]}>{value}</Text>}
    </GlassSurface>
  );
}

/** A thin, light-catching divider line. */
export function GlassDivider({ style }: { style?: StyleProp<ViewStyle> }) {
  const { colors } = useGlassTheme();
  return <View style={[{ height: StyleSheet.hairlineWidth * 2, backgroundColor: colors.outlineVariant }, style]} />;
}

// ---------------------------------------------------------------------------
// GlassTopBar
// ---------------------------------------------------------------------------

export interface GlassTopBarProps extends CommonProps {
  title: string;
  /** e.g. a back button; shown in a 40dp slot. */
  navigationIcon?: ReactNode;
  /** Icons on the right. Keep to one or two so the title stays centred. */
  actions?: ReactNode;
  contentColor?: ColorValue;
  /** Top inset (status bar) in dp; pass safe-area top so the bar sits below it. */
  topInset?: number;
}

/** A floating glass title bar: optional leading icon, centred title, trailing actions. */
export function GlassTopBar({
  title, navigationIcon, actions, contentColor, topInset = 0, glassStyle, style,
}: GlassTopBarProps) {
  const { colors } = useGlassTheme();
  return (
    <View style={{ paddingTop: topInset, paddingHorizontal: 16, paddingVertical: 8 }}>
      <GlassSurface glassStyle={glassStyle} style={[styles.topBar, style]}>
        <View style={styles.topBarSlot}>{navigationIcon}</View>
        <View style={styles.topBarTitle}>
          <Text numberOfLines={1} style={[styles.topBarText, { color: contentColor ?? colors.onSurface }]}>
            {title}
          </Text>
        </View>
        <View style={[styles.topBarSlot, styles.topBarActions]}>{actions}</View>
      </GlassSurface>
    </View>
  );
}

// ---------------------------------------------------------------------------
// GlassSwitch
// ---------------------------------------------------------------------------

export interface GlassSwitchProps extends CommonProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
}

const TRACK_W = 52;
const TRACK_H = 32;
const THUMB = 24;

/** A toggle built from two glass surfaces: a pill track and a thumb that springs between positions. */
export function GlassSwitch({ value, onValueChange, disabled, glassStyle, style }: GlassSwitchProps) {
  const x = useRef(new Animated.Value(value ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(x, { toValue: value ? 1 : 0, useNativeDriver: true, damping: 11, stiffness: 400, mass: 1 }).start();
  }, [value, x]);

  const translateX = x.interpolate({ inputRange: [0, 1], outputRange: [4, TRACK_W - THUMB - 4] });
  const scale = x.interpolate({ inputRange: [0, 1], outputRange: [1, 26 / 24] });

  return (
    <Pressable
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value, disabled: !!disabled }}
      style={[{ width: TRACK_W, height: TRACK_H, opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }, style]}>
      <GlassSurface glassStyle={glassStyle} style={{ width: TRACK_W, height: TRACK_H }} />
      <Animated.View
        pointerEvents="none"
        style={{ position: 'absolute', top: (TRACK_H - THUMB) / 2, left: 0, transform: [{ translateX }, { scale }] }}>
        <GlassSurface glassStyle={glassStyle} style={{ width: THUMB, height: THUMB }} />
      </Animated.View>
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// GlassSearchBar
// ---------------------------------------------------------------------------

export interface GlassSearchBarProps extends CommonProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  leading?: ReactNode;
  inputProps?: Omit<TextInputProps, 'value' | 'onChangeText' | 'placeholder'>;
  textStyle?: StyleProp<TextStyle>;
}

/** A glass search field (16dp corners). */
export function GlassSearchBar({
  value, onChangeText, placeholder = 'Search', leading, inputProps, textStyle, glassStyle, style,
}: GlassSearchBarProps) {
  const { colors } = useGlassTheme();
  return (
    <GlassSurface cornerRadius={16} glassStyle={glassStyle} style={[styles.search, style]}>
      {leading}
      <TextInput
        {...inputProps}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.onSurfaceVariant}
        style={[styles.searchInput, { color: colors.onSurface }, textStyle]}
      />
    </GlassSurface>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  buttonBox: { paddingHorizontal: 24, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '500' },
  card: { padding: 16 },
  chip: { paddingHorizontal: 14, height: 32, alignItems: 'center', justifyContent: 'center' },
  chipText: { fontSize: 14, fontWeight: '500' },
  dot: { width: 10, height: 10 },
  badge: { minWidth: 20, height: 20, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 11, fontWeight: '600' },
  topBar: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  topBarSlot: { minWidth: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  topBarActions: { flexDirection: 'row', justifyContent: 'flex-end' },
  topBarTitle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBarText: { fontSize: 17, fontWeight: '600' },
  search: { height: 52, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 8 },
  searchInput: { flex: 1, fontSize: 16, padding: 0 },
});
