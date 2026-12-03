import React, { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ColorValue,
  type NativeSyntheticEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { GlassIcon, type GlassIconName } from './GlassIcon';
import { useLiquidGlassStyle } from './LiquidGlassHost';
import { NativeGlassNavBar, type BarRect } from './native';
import { toColorInt } from './style';

/** A tab. `icon` receives the colour to use, so any component (SVG, font icon, image) works. */
export interface GlassNavItem {
  label: string;
  /** Built-in vector icon (home, search, favorite, profile...). Used when `icon` is not given. */
  iconName?: GlassIconName;
  icon?: (color: ColorValue) => ReactNode;
}

const renderIcon = (it: GlassNavItem, color: ColorValue) =>
  it.icon ? it.icon(color) : it.iconName ? <GlassIcon name={it.iconName} size={26} color={color} /> : null;

export interface GlassNavBarProps {
  items: GlassNavItem[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  /** 'liquid' (clear, refractive) or 'frosted'. Defaults to the host's glass type. */
  glassType?: 'liquid' | 'frosted';
  /** 'floating' inset pill, or 'docked' full-width bar attached to the bottom edge. */
  barStyle?: 'floating' | 'docked';
  /** Backdrop blur in dp; undefined = the glass type's default. */
  blur?: number;
  /** Lens bending strength 0..2. Ignored by frosted glass. */
  refraction?: number;
  tint?: ColorValue;
  /** Colour of icons and labels. */
  contentColor?: ColorValue;
  showLabels?: boolean;
  barHeight?: number;
  maxBarWidth?: number;
  enableShader?: boolean;
  /** Override the detected bottom system inset (dp). Normally automatic. */
  bottomInset?: number;
}

/**
 * Liquid glass tab bar. Tap a tab, or press and drag the lens across the bar.
 *
 * Render it inside a `LiquidGlassHost`, after your content, filling the screen:
 * it only draws and takes touches inside the bar itself.
 */
export function GlassNavBar({
  items,
  selectedIndex,
  onSelect,
  glassType,
  barStyle = 'floating',
  blur,
  refraction = 1,
  tint = 'white',
  contentColor = 'white',
  showLabels = true,
  barHeight = 64,
  maxBarWidth = 380,
  enableShader = true,
  bottomInset = -1,
}: GlassNavBarProps) {
  const hostStyle = useLiquidGlassStyle();
  const type = glassType ?? (hostStyle.type === 'frosted' ? 'frosted' : 'liquid');
  const [rect, setRect] = useState<BarRect | null>(null);
  const [active, setActive] = useState(selectedIndex);

  // Per-tab emphasis: the tab under the lens is full strength, the rest dimmed.
  const fades = useRef(items.map((_, i) => new Animated.Value(i === selectedIndex ? 1 : 0.72))).current;
  while (fades.length < items.length) fades.push(new Animated.Value(0.72));

  useEffect(() => setActive(selectedIndex), [selectedIndex]);
  useEffect(() => {
    items.forEach((_, i) => {
      Animated.timing(fades[i], { toValue: i === active ? 1 : 0.72, duration: 160, useNativeDriver: true }).start();
    });
  }, [active, items.length, fades]);

  const onBarLayout = useCallback((e: NativeSyntheticEvent<BarRect>) => setRect(e.nativeEvent), []);

  if (Platform.OS !== 'android') {
    return (
      <View style={styles.fallbackBar} pointerEvents="box-none">
        {items.map((it, i) => (
          <Pressable key={it.label} style={styles.item} onPress={() => onSelect(i)}>
            {renderIcon(it, contentColor)}
            {showLabels && <Text style={[styles.label, { color: contentColor }]}>{it.label}</Text>}
          </Pressable>
        ))}
      </View>
    );
  }

  return (
    <NativeGlassNavBar
      style={StyleSheet.absoluteFill}
      pointerEvents="box-none"
      itemCount={items.length}
      selectedIndex={selectedIndex}
      frosted={type === 'frosted'}
      docked={barStyle === 'docked'}
      blur={blur ?? -1}
      refraction={refraction}
      tint={toColorInt(tint)}
      barHeight={barHeight}
      maxBarWidth={maxBarWidth}
      enableShader={enableShader && (hostStyle.enableShader ?? true)}
      bottomInset={bottomInset}
      onTabSelect={(e) => onSelect(e.nativeEvent.index)}
      onActiveChange={(e) => setActive(e.nativeEvent.index)}
      onBarLayout={onBarLayout}>
      {rect && (
        <View
          pointerEvents="none"
          style={[
            styles.row,
            { left: rect.x, top: rect.y, width: rect.width, height: rect.height } as StyleProp<ViewStyle>,
          ]}>
          {items.map((it, i) => (
            <Animated.View key={it.label} style={[styles.item, { opacity: fades[i] }]}>
              {renderIcon(it, contentColor)}
              {showLabels && (
                <Text style={[styles.label, { color: contentColor, fontWeight: i === active ? '700' : '500' }]}>
                  {it.label}
                </Text>
              )}
            </Animated.View>
          ))}
        </View>
      )}
    </NativeGlassNavBar>
  );
}

const styles = StyleSheet.create({
  row: { position: 'absolute', flexDirection: 'row' },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 11, fontWeight: '500', marginTop: 2 },
  fallbackBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 18,
    height: 64,
    flexDirection: 'row',
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
});
