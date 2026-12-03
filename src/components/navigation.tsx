import React, {
  Children,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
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

const SELECTION_13 = 'rgba(255,255,255,0.13)';
const SELECTION_12 = 'rgba(255,255,255,0.12)';
const SELECTION_10 = 'rgba(255,255,255,0.10)';

// ---------------------------------------------------------------------------
// GlassTabRow / GlassTab
// ---------------------------------------------------------------------------

export interface GlassTabRowProps extends CommonProps {
  selectedTabIndex: number;
  cornerRadius?: number;
  /** `GlassTab` elements. */
  children?: ReactNode;
}

/** A 48dp glass strip of equal-width tabs; a soft light pill slides under the selected one. */
export function GlassTabRow({ selectedTabIndex, cornerRadius = Infinity, children, glassStyle, style }: GlassTabRowProps) {
  const count = Math.max(Children.count(children), 1);
  const [width, setWidth] = useState(0);
  const index = useRef(new Animated.Value(selectedTabIndex)).current;
  useEffect(() => springTo(index, selectedTabIndex, 0.8, 350), [selectedTabIndex, index]);

  const tabW = width / count;
  const left = index.interpolate({ inputRange: [0, count], outputRange: [0.08 * tabW, tabW * count + 0.08 * tabW] });

  return (
    <GlassSurface cornerRadius={cornerRadius} glassStyle={glassStyle} style={[{ height: 48 }, style]}>
      <View style={{ height: 48, flexDirection: 'row' }} onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute', top: 4, height: 40, width: tabW * 0.84, left,
              borderRadius: 20, backgroundColor: SELECTION_13,
            }}
          />
        )}
        {children}
      </View>
    </GlassSurface>
  );
}

export interface GlassTabProps {
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  /** Pass a string, or any node. */
  text?: ReactNode;
  icon?: ReactNode;
  contentColor?: ColorValue;
}

/** One tab: optional icon above the label. Dimmed when not selected. */
export function GlassTab({ selected, onPress, disabled, text, icon, contentColor }: GlassTabProps) {
  const { colors } = useGlassTheme();
  const opacity = disabled ? DISABLED_CONTENT_ALPHA : selected ? 1 : 0.72;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="tab"
      accessibilityState={{ selected, disabled: !!disabled }}
      style={{ flex: 1, height: 48, alignItems: 'center', justifyContent: 'center', gap: 2, opacity }}>
      {icon}
      {typeof text === 'string' ? (
        <Text style={{ color: contentColor ?? colors.onSurface, fontSize: 14, fontWeight: selected ? '600' : '500' }}>{text}</Text>
      ) : (
        text
      )}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// GlassSegmentedButton
// ---------------------------------------------------------------------------

export interface GlassSegmentedButtonRowProps extends CommonProps {
  selectedIndex: number;
  cornerRadius?: number;
  /** `GlassSegmentedButton` elements. */
  children?: ReactNode;
}

/** A 40dp glass segmented control with a sliding highlight. */
export function GlassSegmentedButtonRow({ selectedIndex, cornerRadius = Infinity, children, glassStyle, style }: GlassSegmentedButtonRowProps) {
  const count = Math.max(Children.count(children), 1);
  const [width, setWidth] = useState(0);
  const index = useRef(new Animated.Value(selectedIndex)).current;
  useEffect(() => springTo(index, selectedIndex, 0.8, 350), [selectedIndex, index]);
  const segW = width / count;
  const left = index.interpolate({ inputRange: [0, count], outputRange: [3, segW * count + 3] });

  return (
    <GlassSurface cornerRadius={cornerRadius} glassStyle={glassStyle} style={[{ height: 40 }, style]}>
      <View style={{ height: 40, flexDirection: 'row' }} onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}>
        {width > 0 && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute', top: 3, height: 34, width: segW - 6, left,
              borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.15)',
            }}
          />
        )}
        {children}
      </View>
    </GlassSurface>
  );
}

export interface GlassSegmentedButtonProps {
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  icon?: ReactNode;
  label: ReactNode;
  contentColor?: ColorValue;
}

export function GlassSegmentedButton({ selected, onPress, disabled, icon, label, contentColor }: GlassSegmentedButtonProps) {
  const { colors } = useGlassTheme();
  const opacity = disabled ? DISABLED_CONTENT_ALPHA : selected ? 1 : 0.65;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: !!disabled }}
      style={{ flex: 1, height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, opacity }}>
      {icon}
      {typeof label === 'string' ? (
        <Text style={{ color: contentColor ?? colors.onSurface, fontSize: 14, fontWeight: '500' }}>{label}</Text>
      ) : (
        label
      )}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// GlassNavigationRail
// ---------------------------------------------------------------------------

export interface GlassNavigationRailProps extends CommonProps {
  cornerRadius?: number;
  header?: ReactNode;
  children?: ReactNode;
}

/** An 80dp vertical glass rail. Give it a height (e.g. `height: '100%'`) via `style`. */
export function GlassNavigationRail({ cornerRadius = 24, header, children, glassStyle, style }: GlassNavigationRailProps) {
  return (
    <GlassSurface cornerRadius={cornerRadius} glassStyle={glassStyle} style={[{ width: 80 }, style]}>
      <View style={{ paddingVertical: 8, alignItems: 'stretch' }}>
        {header != null && <View style={{ alignItems: 'center', marginBottom: 8 }}>{header}</View>}
        <View style={{ gap: 4 }}>{children}</View>
      </View>
    </GlassSurface>
  );
}

export interface GlassNavigationRailItemProps {
  selected: boolean;
  onPress: () => void;
  icon: ReactNode;
  label?: string;
  disabled?: boolean;
  contentColor?: ColorValue;
  /** Label size, default 12 (the adaptive layout uses 12 Medium). */
  labelSize?: number;
}

export function GlassNavigationRailItem({ selected, onPress, icon, label, disabled, contentColor, labelSize = 12 }: GlassNavigationRailItemProps) {
  const { colors } = useGlassTheme();
  const opacity = disabled ? DISABLED_CONTENT_ALPHA : selected ? 1 : 0.72;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="tab"
      accessibilityState={{ selected, disabled: !!disabled }}
      style={{ height: 56, marginHorizontal: 12, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 16, opacity, backgroundColor: selected ? SELECTION_12 : 'transparent' }}>
      {icon}
      {label != null && <Text style={{ color: contentColor ?? colors.onSurface, fontSize: labelSize, fontWeight: '500' }}>{label}</Text>}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// GlassNavigationDrawer
// ---------------------------------------------------------------------------

export interface GlassNavigationDrawerProps extends CommonProps {
  drawerContent: ReactNode;
  drawerOpen?: boolean;
  onClose?: () => void;
  gesturesEnabled?: boolean;
  drawerWidth?: number;
  cornerRadius?: number;
  scrimColor?: ColorValue;
  /** Status bar height so the drawer content starts below it. */
  topInset?: number;
  /** The screen content. */
  children?: ReactNode;
}

/**
 * A modal glass drawer that slides in from the left over a dimming scrim. Tap the
 * scrim to close, or drag the drawer left past 40% of its width.
 * Render it inside a `LiquidGlassHost`.
 */
export function GlassNavigationDrawer({
  drawerContent, drawerOpen = false, onClose, gesturesEnabled = true, drawerWidth = 300,
  cornerRadius = 24, scrimColor, topInset = 0, children, glassStyle, style,
}: GlassNavigationDrawerProps) {
  const { colors } = useGlassTheme();
  const open = useRef(new Animated.Value(drawerOpen ? 1 : 0)).current;
  const [mounted, setMounted] = useState(drawerOpen);
  const dragging = useRef(false);
  const live = useRef({ onClose, drawerWidth, gesturesEnabled });
  live.current = { onClose, drawerWidth, gesturesEnabled };
  const openValue = useRef(drawerOpen ? 1 : 0);

  useEffect(() => {
    const id = open.addListener(({ value }) => { openValue.current = value; });
    return () => open.removeListener(id);
  }, [open]);

  useEffect(() => {
    if (dragging.current) return;
    if (drawerOpen) {
      setMounted(true);
      springTo(open, 1, 0.9, 300, true);
    } else {
      springTo(open, 0, 0.9, 300, true, (finished) => finished && setMounted(false));
    }
  }, [drawerOpen, open]);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) =>
          live.current.gesturesEnabled && g.dx < -8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
        onPanResponderGrant: () => { dragging.current = true; },
        onPanResponderMove: (_, g) => {
          open.setValue(clamp(1 + Math.min(g.dx, 0) / live.current.drawerWidth, 0, 1));
        },
        onPanResponderRelease: (_, g) => {
          dragging.current = false;
          if (-g.dx > 0.4 * live.current.drawerWidth) live.current.onClose?.();
          else springTo(open, 1, 0.9, 300, true);
        },
        onPanResponderTerminate: () => {
          dragging.current = false;
          springTo(open, 1, 0.9, 300, true);
        },
      }),
    [open],
  );

  const translateX = open.interpolate({ inputRange: [0, 1], outputRange: [-drawerWidth, 0] });

  return (
    <View style={[{ flex: 1 }, style]}>
      {children}
      {mounted && (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close drawer">
            <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: scrimColor ?? colors.scrim, opacity: open }]} />
          </Pressable>
          <Animated.View
            {...pan.panHandlers}
            style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: drawerWidth, transform: [{ translateX }] }}>
            <GlassSurface cornerRadius={cornerRadius} glassStyle={glassStyle} style={{ flex: 1 }}>
              <View style={{ flex: 1, paddingTop: topInset + 8, paddingBottom: 8 }}>{drawerContent}</View>
            </GlassSurface>
          </Animated.View>
        </View>
      )}
    </View>
  );
}

export interface GlassNavigationDrawerItemProps {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: ReactNode;
  badge?: ReactNode;
  contentColor?: ColorValue;
}

export function GlassNavigationDrawerItem({ label, selected, onPress, icon, badge, contentColor }: GlassNavigationDrawerItemProps) {
  const { colors } = useGlassTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      style={{ height: 56, marginHorizontal: 16, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 24, opacity: selected ? 1 : 0.72, backgroundColor: selected ? SELECTION_10 : 'transparent' }}>
      {icon != null && <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>{icon}</View>}
      <Text style={{ flex: 1, color: contentColor ?? colors.onSurface, fontSize: 15, fontWeight: selected ? '600' : '500' }}>{label}</Text>
      {badge}
    </Pressable>
  );
}

// ---------------------------------------------------------------------------
// GlassBottomAppBar
// ---------------------------------------------------------------------------

export interface GlassBottomAppBarProps extends CommonProps {
  /** e.g. a `GlassFloatingActionButton`. */
  floatingActionButton?: ReactNode;
  cornerRadius?: number;
  /** Navigation-bar inset in dp, so the bar sits above the system gesture area. */
  bottomInset?: number;
  /** Action icons on the leading side. */
  children?: ReactNode;
}

/** An 80dp floating glass bar: actions on the left, an optional FAB on the right. */
export function GlassBottomAppBar({ floatingActionButton, cornerRadius = Infinity, bottomInset = 0, children, glassStyle, style }: GlassBottomAppBarProps) {
  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 8, paddingBottom: 8 + bottomInset }}>
      <GlassSurface cornerRadius={cornerRadius} glassStyle={glassStyle} style={[{ height: 80, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 }, style]}>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: 4 }}>{children}</View>
        {floatingActionButton != null && <View style={{ minWidth: 56, alignItems: 'center', justifyContent: 'center' }}>{floatingActionButton}</View>}
      </GlassSurface>
    </View>
  );
}

// ---------------------------------------------------------------------------
// GlassCollapsibleTopBar
// ---------------------------------------------------------------------------

export interface GlassCollapsibleTopBarProps extends CommonProps {
  title: string;
  /** The scroll offset of your list, e.g. from `Animated.event` on `onScroll` (contentOffset.y). */
  scrollY: Animated.Value;
  navigationIcon?: ReactNode;
  actions?: ReactNode;
  expandedHeight?: number;
  collapsedHeight?: number;
  contentColor?: ColorValue;
  topInset?: number;
}

/** A glass title bar that shrinks from a big left-aligned title to a compact centred one as you scroll. */
export function GlassCollapsibleTopBar({
  title, scrollY, navigationIcon, actions, expandedHeight = 180, collapsedHeight = 56,
  contentColor, topInset = 0, glassStyle, style,
}: GlassCollapsibleTopBarProps) {
  const { colors } = useGlassTheme();
  const [box, setBox] = useState({ w: 0, tw: 0, th: 0 });
  const range = Math.max(expandedHeight - collapsedHeight, 1);
  const f = (out: [number, number]) => scrollY.interpolate({ inputRange: [0, range], outputRange: out, extrapolate: 'clamp' });

  const height = f([expandedHeight, collapsedHeight]);
  const fontSize = f([28, 17]);
  const x = f([24, Math.max((box.w - box.tw) / 2, 0)]);
  const y = f([expandedHeight - 16 - box.th, (collapsedHeight - box.th) / 2]);
  const navAlpha = f([0, 1]);

  return (
    <View style={{ paddingTop: topInset, paddingHorizontal: 16, paddingVertical: 8 }}>
      <Animated.View style={{ height }}>
        <GlassSurface glassStyle={glassStyle} style={[{ flex: 1 }, style]}>
          <View style={{ flex: 1 }} onLayout={(e: LayoutChangeEvent) => setBox((b) => ({ ...b, w: e.nativeEvent.layout.width }))}>
            <Animated.Text
              numberOfLines={1}
              onLayout={(e: LayoutChangeEvent) => setBox((b) => ({ ...b, tw: e.nativeEvent.layout.width, th: e.nativeEvent.layout.height }))}
              style={{ position: 'absolute', left: x, top: y, fontSize, fontWeight: '700', color: contentColor ?? colors.onSurface }}>
              {title}
            </Animated.Text>
            {navigationIcon != null && (
              <Animated.View style={{ position: 'absolute', left: 8, top: (collapsedHeight - 40) / 2, width: 40, height: 40, alignItems: 'center', justifyContent: 'center', opacity: navAlpha }}>
                {navigationIcon}
              </Animated.View>
            )}
            <View style={{ position: 'absolute', right: 8, top: (collapsedHeight - 40) / 2, minWidth: 40, height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' }}>
              {actions}
            </View>
          </View>
        </GlassSurface>
      </Animated.View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// GlassAdaptiveNavigation
// ---------------------------------------------------------------------------

export interface GlassAdaptiveNavItem {
  label: string;
  icon: (color: ColorValue) => ReactNode;
}

export interface GlassAdaptiveNavigationProps extends CommonProps {
  items: GlassAdaptiveNavItem[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  /** Shown above the items in the expanded (>= 1200dp) layout. */
  drawerContent?: ReactNode;
  /** Render your screen; `padding` tells you how much the navigation covers. */
  children: (padding: { top: number; bottom: number }) => ReactNode;
  /** Navigation-bar inset in dp (compact layout). */
  bottomInset?: number;
  contentColor?: ColorValue;
}

/**
 * One API, three layouts: below 600dp a bottom pill, 600-1200dp a navigation rail,
 * 1200dp and up a wide drawer panel.
 */
export function GlassAdaptiveNavigation({
  items, selectedIndex, onSelect, drawerContent, children, bottomInset = 0, contentColor, glassStyle, style,
}: GlassAdaptiveNavigationProps) {
  const { colors } = useGlassTheme();
  const { width } = useWindowDimensions();
  const color = contentColor ?? colors.onSurface;

  if (width < 600) {
    return (
      <View style={[{ flex: 1 }, style]}>
        {children({ top: 0, bottom: 64 + 24 + bottomInset })}
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, paddingBottom: 12 + bottomInset }} pointerEvents="box-none">
          <GlassSurface glassStyle={glassStyle} style={{ height: 64, width: '100%', maxWidth: 420, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly', paddingHorizontal: 8 }}>
            {items.map((it, i) => (
              <Pressable key={it.label} onPress={() => onSelect(i)} accessibilityRole="tab" accessibilityState={{ selected: i === selectedIndex }}
                style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, opacity: i === selectedIndex ? 1 : 0.65 }}>
                <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>{it.icon(color)}</View>
                <Text style={{ color, fontSize: 11, fontWeight: i === selectedIndex ? '600' : '400' }}>{it.label}</Text>
              </Pressable>
            ))}
          </GlassSurface>
        </View>
      </View>
    );
  }

  if (width < 1200) {
    return (
      <View style={[{ flex: 1, flexDirection: 'row' }, style]}>
        <GlassNavigationRail glassStyle={glassStyle} style={{ height: '100%' }}>
          {items.map((it, i) => (
            <GlassNavigationRailItem key={it.label} selected={i === selectedIndex} onPress={() => onSelect(i)} icon={it.icon(color)} label={it.label} contentColor={color} />
          ))}
        </GlassNavigationRail>
        <View style={{ flex: 1 }}>{children({ top: 0, bottom: 0 })}</View>
      </View>
    );
  }

  return (
    <View style={[{ flex: 1, flexDirection: 'row' }, style]}>
      <GlassSurface cornerRadius={24} glassStyle={glassStyle} style={{ width: 300, height: '100%' }}>
        <View style={{ paddingVertical: 16, gap: 4 }}>
          {drawerContent}
          {drawerContent != null && <View style={{ height: 8 }} />}
          {items.map((it, i) => (
            <Pressable key={it.label} onPress={() => onSelect(i)} accessibilityRole="tab" accessibilityState={{ selected: i === selectedIndex }}
              style={{ height: 56, marginHorizontal: 16, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16, opacity: i === selectedIndex ? 1 : 0.72, backgroundColor: i === selectedIndex ? SELECTION_10 : 'transparent' }}>
              <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>{it.icon(color)}</View>
              <Text style={{ color, fontSize: 14, fontWeight: i === selectedIndex ? '600' : '400' }}>{it.label}</Text>
            </Pressable>
          ))}
        </View>
      </GlassSurface>
      <View style={{ flex: 1 }}>{children({ top: 0, bottom: 0 })}</View>
    </View>
  );
}

// ---------------------------------------------------------------------------
// GlassScaffold
// ---------------------------------------------------------------------------

export interface GlassScaffoldProps {
  topBar?: ReactNode;
  bottomBar?: ReactNode;
  floatingActionButton?: ReactNode;
  floatingActionButtonPosition?: 'start' | 'center' | 'end';
  snackbarHost?: ReactNode;
  /** Your screen. Bars float over it, so use `padding` to keep content clear of them. */
  children: (padding: { top: number; bottom: number }) => ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Lays out top bar, bottom bar, FAB and snackbar over your content (which draws behind the bars). */
export function GlassScaffold({
  topBar, bottomBar, floatingActionButton, floatingActionButtonPosition = 'end', snackbarHost, children, style,
}: GlassScaffoldProps) {
  const [top, setTop] = useState(0);
  const [bottom, setBottom] = useState(0);
  const fabAlign = floatingActionButtonPosition === 'start' ? 'flex-start' : floatingActionButtonPosition === 'center' ? 'center' : 'flex-end';
  return (
    <View style={[{ flex: 1 }, style]}>
      {children({ top, bottom })}
      {topBar != null && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0 }} onLayout={(e) => setTop(e.nativeEvent.layout.height)} pointerEvents="box-none">
          {topBar}
        </View>
      )}
      {bottomBar != null && (
        <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0 }} onLayout={(e) => setBottom(e.nativeEvent.layout.height)} pointerEvents="box-none">
          {bottomBar}
        </View>
      )}
      {floatingActionButton != null && (
        <View style={{ position: 'absolute', left: 0, right: 0, bottom: bottom, padding: 16, alignItems: fabAlign }} pointerEvents="box-none">
          {floatingActionButton}
        </View>
      )}
      {snackbarHost != null && (
        <View style={{ position: 'absolute', left: 16, right: 16, bottom: bottom + 16, alignItems: 'center' }} pointerEvents="box-none">
          {snackbarHost}
        </View>
      )}
    </View>
  );
}
