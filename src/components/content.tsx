import React, { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Pressable,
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

interface CommonProps {
  glassStyle?: LiquidGlassStyle;
  style?: StyleProp<ViewStyle>;
}

// ---------------------------------------------------------------------------
// GlassListItem (plain row, no glass of its own - put it on a GlassCard)
// ---------------------------------------------------------------------------

export interface GlassListItemProps {
  /** Strings get a default style; pass a node for full control. */
  headlineContent: ReactNode;
  overlineContent?: ReactNode;
  supportingContent?: ReactNode;
  leadingContent?: ReactNode;
  trailingContent?: ReactNode;
  onPress?: () => void;
  contentColor?: ColorValue;
  style?: StyleProp<ViewStyle>;
}

/** A list row: leading slot, overline / headline / supporting text, trailing slot (16dp / 12dp padding). */
export function GlassListItem({
  headlineContent, overlineContent, supportingContent, leadingContent, trailingContent, onPress, contentColor, style,
}: GlassListItemProps) {
  const { colors } = useGlassTheme();
  const color = contentColor ?? colors.onSurface;
  const text = (n: ReactNode, s: object) => (typeof n === 'string' ? <Text style={[{ color }, s]}>{n}</Text> : n);
  const body = (
    <View style={[{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 }, style]}>
      {leadingContent != null && (
        <View style={{ minWidth: 24, alignItems: 'center', justifyContent: 'center', marginRight: 16 }}>{leadingContent}</View>
      )}
      <View style={{ flex: 1 }}>
        {overlineContent != null && text(overlineContent, { fontSize: 11, fontWeight: '500', letterSpacing: 0.5, opacity: 0.75 })}
        {text(headlineContent, { fontSize: 16, lineHeight: 24, letterSpacing: 0.5 })}
        {supportingContent != null && text(supportingContent, { fontSize: 14, lineHeight: 20, letterSpacing: 0.25, opacity: 0.75 })}
      </View>
      {trailingContent != null && <View style={{ marginLeft: 16 }}>{trailingContent}</View>}
    </View>
  );
  return onPress ? <Pressable onPress={onPress} accessibilityRole="button">{body}</Pressable> : body;
}

// ---------------------------------------------------------------------------
// GlassAvatar
// ---------------------------------------------------------------------------

export interface GlassAvatarProps extends CommonProps {
  /** Diameter in dp. Default 48. */
  size?: number;
  /** Inset of the content from the glass edge, dp. Default 3. */
  ringWidth?: number;
  children?: ReactNode;
}

/** A circular glass avatar: content (image, initials) is clipped to a circle inside a glass ring. */
export function GlassAvatar({ size = 48, ringWidth = 3, children, glassStyle, style }: GlassAvatarProps) {
  const inner = size - ringWidth * 2;
  return (
    <GlassSurface glassStyle={glassStyle} style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
      <View style={{ width: inner, height: inner, borderRadius: inner / 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </View>
    </GlassSurface>
  );
}

export const GlassSmallAvatar = (p: Omit<GlassAvatarProps, 'size'>) => <GlassAvatar size={36} {...p} />;
export const GlassLargeAvatar = (p: Omit<GlassAvatarProps, 'size'>) => <GlassAvatar size={80} {...p} />;

// ---------------------------------------------------------------------------
// GlassCarousel
// ---------------------------------------------------------------------------

interface CarouselCtx {
  scrollX: Animated.Value;
  viewport: number;
}
const CarouselContext = createContext<CarouselCtx | null>(null);

export interface GlassCarouselProps {
  /** Gap between items, dp. Default 16. */
  itemSpacing?: number;
  /** Horizontal padding of the scrolling content, dp. Default 24. */
  contentPadding?: number;
  /** `GlassCarouselItem`s. */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** A horizontally scrolling row; items nearer the centre are bigger and brighter. */
export function GlassCarousel({ itemSpacing = 16, contentPadding = 24, children, style }: GlassCarouselProps) {
  const scrollX = useRef(new Animated.Value(0)).current;
  const [viewport, setViewport] = useState(0);
  const value = useMemo(() => ({ scrollX, viewport }), [scrollX, viewport]);
  return (
    <CarouselContext.Provider value={value}>
      <Animated.ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onLayout={(e: LayoutChangeEvent) => setViewport(e.nativeEvent.layout.width)}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], { useNativeDriver: true })}
        contentContainerStyle={{ paddingHorizontal: contentPadding, gap: itemSpacing, alignItems: 'center' }}
        style={[{ overflow: 'visible' }, style]}>
        {children}
      </Animated.ScrollView>
    </CarouselContext.Provider>
  );
}

export interface GlassCarouselItemProps extends CommonProps {
  cornerRadius?: number;
  children?: ReactNode;
}

const MIN_SCALE = 0.92;
const MIN_ALPHA = 0.7;

/** One glass card of a carousel. Give it a size through `style` (width and height). */
export function GlassCarouselItem({ cornerRadius = 24, children, glassStyle, style }: GlassCarouselItemProps) {
  const ctx = useContext(CarouselContext);
  const [x, setX] = useState<{ left: number; width: number } | null>(null);
  const onLayout = useCallback((e: LayoutChangeEvent) => setX({ left: e.nativeEvent.layout.x, width: e.nativeEvent.layout.width }), []);

  let motion: object = {};
  if (ctx && x && ctx.viewport > 0) {
    const c = x.left + x.width / 2;
    const v = ctx.viewport;
    const input = [c - v, c - v / 2, c];
    motion = {
      opacity: ctx.scrollX.interpolate({ inputRange: input, outputRange: [MIN_ALPHA, 1, MIN_ALPHA], extrapolate: 'clamp' }),
      transform: [{ scale: ctx.scrollX.interpolate({ inputRange: input, outputRange: [MIN_SCALE, 1, MIN_SCALE], extrapolate: 'clamp' }) }],
    };
  }
  return (
    <Animated.View onLayout={onLayout} style={motion}>
      <GlassSurface cornerRadius={cornerRadius} glassStyle={glassStyle} style={style}>
        {children}
      </GlassSurface>
    </Animated.View>
  );
}

// ---------------------------------------------------------------------------
// Floating action buttons
// ---------------------------------------------------------------------------

export interface GlassFabProps extends CommonProps {
  onPress?: () => void;
  /** Corner radius in dp; defaults depend on the size. */
  cornerRadius?: number;
  /** Side length in dp; defaults depend on the variant. */
  size?: number;
  accessibilityLabel?: string;
  children?: ReactNode;
}

function Fab({ onPress, cornerRadius, size, accessibilityLabel, children, glassStyle, style }: GlassFabProps & { size: number; cornerRadius: number }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel}>
      <GlassSurface
        pressScale
        cornerRadius={cornerRadius}
        glassStyle={glassStyle}
        style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
        {children}
      </GlassSurface>
    </Pressable>
  );
}

/** 56dp, 16dp corners. */
export const GlassFloatingActionButton = ({ size = 56, cornerRadius = 16, ...p }: GlassFabProps) => (
  <Fab size={size} cornerRadius={cornerRadius} {...p} />
);
/** 40dp, 12dp corners. */
export const GlassSmallFloatingActionButton = ({ size = 40, cornerRadius = 12, ...p }: GlassFabProps) => (
  <Fab size={size} cornerRadius={cornerRadius} {...p} />
);
/** 96dp, 28dp corners. */
export const GlassLargeFloatingActionButton = ({ size = 96, cornerRadius = 28, ...p }: GlassFabProps) => (
  <Fab size={size} cornerRadius={cornerRadius} {...p} />
);

export interface GlassExtendedFabProps extends CommonProps {
  onPress?: () => void;
  text: string;
  icon?: ReactNode;
  contentColor?: ColorValue;
}

/** A 56dp pill with an icon and a label. */
export function GlassExtendedFloatingActionButton({ onPress, text, icon, contentColor, glassStyle, style }: GlassExtendedFabProps) {
  const { colors } = useGlassTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={text}>
      <GlassSurface pressScale glassStyle={glassStyle} style={[{ height: 56 }, style]}>
        <View style={{ height: 56, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16 }}>
          {icon}
          <Text style={{ color: contentColor ?? colors.onSurface, fontSize: 14, fontWeight: '500', letterSpacing: 0.1 }}>{text}</Text>
        </View>
      </GlassSurface>
    </Pressable>
  );
}
