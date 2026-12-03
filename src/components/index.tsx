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
import { GlassIcon } from '../GlassIcon';
import { GlassSurface } from '../GlassSurface';
import type { LiquidGlassStyle } from '../style';
import { useGlassTheme } from '../theme';

import { DISABLED_CONTENT_ALPHA } from './shared';
export { DISABLED_CONTENT_ALPHA };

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
  /** Optional emphasis (not in the native library): tints the glass with the theme's primary colour. */
  selected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  contentColor?: ColorValue;
}

/** A 32dp glass chip (12dp side padding, 6dp gap). */
export function GlassChip({ label, selected, onPress, disabled, leadingIcon, trailingIcon, contentColor, glassStyle, style }: GlassChipProps) {
  const { colors } = useGlassTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityState={{ selected: !!selected, disabled: !!disabled }}>
      <GlassSurface
        pressScale
        glassStyle={selected ? { tint: colors.primary, ...glassStyle } : glassStyle}
        style={[styles.chip, style]}>
        <View style={[styles.chipRow, { opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }]}>
          {leadingIcon}
          <Text style={[styles.chipText, { color: contentColor ?? colors.onSurface }]}>{label}</Text>
          {trailingIcon}
        </View>
      </GlassSurface>
    </Pressable>
  );
}

export interface GlassFilterChipProps extends CommonProps {
  selected: boolean;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  leadingIcon?: ReactNode;
  contentColor?: ColorValue;
  /** Colour of the tick shown when selected (default: theme primary). */
  selectedContentColor?: ColorValue;
}

/** A chip that shows a tick when selected (the glass itself does not change, like the native one). */
export function GlassFilterChip({
  selected, label, onPress, disabled, leadingIcon, contentColor, selectedContentColor, glassStyle, style,
}: GlassFilterChipProps) {
  const { colors } = useGlassTheme();
  const tick = selected ? <GlassIcon name="check" size={16} strokeWidth={2.2} color={selectedContentColor ?? colors.primary} /> : null;
  return (
    <GlassChip
      label={label}
      onPress={onPress}
      disabled={disabled}
      leadingIcon={leadingIcon ?? tick}
      contentColor={contentColor}
      glassStyle={glassStyle}
      style={style}
    />
  );
}

export interface GlassInputChipProps extends CommonProps {
  label: string;
  onPress?: () => void;
  /** Shows a small ✕ and calls this when it is tapped. */
  onDismiss?: () => void;
  disabled?: boolean;
  leadingIcon?: ReactNode;
  /** Shown instead of `leadingIcon` (e.g. a small `GlassAvatar`). */
  avatar?: ReactNode;
  contentColor?: ColorValue;
}

/** A 32dp chip with an optional avatar / icon on the left and a dismiss ✕ on the right. */
export function GlassInputChip({
  label, onPress, onDismiss, disabled, leadingIcon, avatar, contentColor, glassStyle, style,
}: GlassInputChipProps) {
  const { colors } = useGlassTheme();
  const lead = avatar ?? leadingIcon;
  const color = contentColor ?? colors.onSurface;
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button">
      <GlassSurface pressScale glassStyle={glassStyle} style={[styles.chip, { paddingLeft: lead != null ? 4 : 12, paddingRight: onDismiss ? 8 : 12 }, style]}>
        <View style={[styles.chipRow, { opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }]}>
          {lead != null && <View style={{ width: 18, height: 18, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: 9 }}>{lead}</View>}
          <Text style={[styles.chipText, { color }]}>{label}</Text>
          {onDismiss && (
            <Pressable onPress={onDismiss} hitSlop={8} accessibilityLabel="Remove" style={{ width: 16, height: 16, alignItems: 'center', justifyContent: 'center' }}>
              <GlassIcon name="close" size={12} strokeWidth={2.6} color={color} />
            </Pressable>
          )}
        </View>
      </GlassSurface>
    </Pressable>
  );
}

export interface GlassBadgeProps extends CommonProps {
  /** Number or text; omit for a plain 8dp dot. Numbers above 999 show as "999+". */
  value?: string | number;
  contentColor?: ColorValue;
}

/** A small glass badge (count or dot). Pure glass, like the native one; pass `glassStyle={{ tint }}` to colour it. */
export function GlassBadge({ value, contentColor, glassStyle, style }: GlassBadgeProps) {
  const { colors } = useGlassTheme();
  const dot = value == null;
  const text = typeof value === 'number' && value > 999 ? '999+' : value;
  return (
    <GlassSurface shadow={false} glassStyle={glassStyle} style={[dot ? styles.dot : styles.badge, style]}>
      {!dot && <Text style={[styles.badgeText, { color: contentColor ?? colors.onSurface }]}>{text}</Text>}
    </GlassSurface>
  );
}

/** A thin divider line (1dp, theme outlineVariant). */
export function GlassDivider({ color, thickness = 1, style }: { color?: ColorValue; thickness?: number; style?: StyleProp<ViewStyle> }) {
  const { colors } = useGlassTheme();
  return <View style={[{ height: thickness, alignSelf: 'stretch', backgroundColor: color ?? colors.outlineVariant }, style]} />;
}

/** Vertical divider; give its parent a height. */
export function GlassVerticalDivider({ color, thickness = 1, style }: { color?: ColorValue; thickness?: number; style?: StyleProp<ViewStyle> }) {
  const { colors } = useGlassTheme();
  return <View style={[{ width: thickness, alignSelf: 'stretch', backgroundColor: color ?? colors.outlineVariant }, style]} />;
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
  /** 24dp slot on the left (usually a search icon). `leading` is the older name. */
  leadingIcon?: ReactNode;
  leading?: ReactNode;
  trailingIcon?: ReactNode;
  /** Called when the keyboard's search key is pressed. */
  onSearch?: (query: string) => void;
  disabled?: boolean;
  /** Corner radius in dp; default pill. */
  cornerRadius?: number;
  contentColor?: ColorValue;
  placeholderColor?: ColorValue;
  inputProps?: Omit<TextInputProps, 'value' | 'onChangeText' | 'placeholder'>;
  textStyle?: StyleProp<TextStyle>;
}

/** A 56dp glass search field: optional icons, search key, body-large text. */
export function GlassSearchBar({
  value, onChangeText, placeholder = '', leadingIcon, leading, trailingIcon, onSearch, disabled,
  cornerRadius = Infinity, contentColor, placeholderColor, inputProps, textStyle, glassStyle, style,
}: GlassSearchBarProps) {
  const { colors } = useGlassTheme();
  const lead = leadingIcon ?? leading;
  return (
    <GlassSurface cornerRadius={cornerRadius} glassStyle={glassStyle} style={[styles.search, style]}>
      <View style={[styles.searchRow, { opacity: disabled ? DISABLED_CONTENT_ALPHA : 1 }]}>
        {lead != null && <View style={styles.searchIcon}>{lead}</View>}
        <TextInput
          returnKeyType="search"
          {...inputProps}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={() => onSearch?.(value)}
          placeholder={placeholder}
          placeholderTextColor={placeholderColor ?? colors.onSurfaceVariant}
          selectionColor={colors.primary}
          editable={!disabled}
          style={[styles.searchInput, { color: contentColor ?? colors.onSurface }, textStyle]}
        />
        {trailingIcon != null && <View style={styles.searchIcon}>{trailingIcon}</View>}
      </View>
    </GlassSurface>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  buttonBox: { paddingHorizontal: 24, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  buttonText: { fontSize: 16, fontWeight: '500' },
  card: { padding: 16 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, height: 32, alignItems: 'center', justifyContent: 'center' },
  chipRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipText: { fontSize: 14, fontWeight: '500', letterSpacing: 0.1 },
  dot: { width: 8, height: 8 },
  badge: { minWidth: 16, minHeight: 16, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 10, lineHeight: 12, fontWeight: '500', letterSpacing: 0.5 },
  topBar: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8 },
  topBarSlot: { minWidth: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  topBarActions: { flexDirection: 'row', justifyContent: 'flex-end' },
  topBarTitle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBarText: { fontSize: 17, fontWeight: '600' },
  search: { height: 56 },
  searchRow: { height: 56, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 12 },
  searchIcon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  searchInput: { flex: 1, fontSize: 16, lineHeight: 24, letterSpacing: 0.5, padding: 0 },
});
