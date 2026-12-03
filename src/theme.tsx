import React, { createContext, useContext, useMemo, type ReactNode } from 'react';

export interface GlassColorScheme {
  primary: string; onPrimary: string;
  secondary: string; onSecondary: string;
  tertiary: string; onTertiary: string;
  /** Doubles as the glass tint colour. */
  surface: string;
  /** Default content colour for text and icons drawn on glass. */
  onSurface: string;
  surfaceVariant: string; onSurfaceVariant: string;
  error: string; onError: string;
  outline: string; outlineVariant: string;
  background: string; onBackground: string;
  scrim: string;
  inverseSurface: string; inverseOnSurface: string;
}

/** Dark palette optimised for glass over dark, vibrant backgrounds. */
export function darkGlassColors(o: Partial<GlassColorScheme> = {}): GlassColorScheme {
  return {
    primary: '#90CAF9', onPrimary: '#FFFFFF',
    secondary: '#A5D6A7', onSecondary: '#FFFFFF',
    tertiary: '#CE93D8', onTertiary: '#FFFFFF',
    surface: '#FFFFFF', onSurface: '#FFFFFF',
    surfaceVariant: '#E0E0E0', onSurfaceVariant: '#CACACA',
    error: '#EF9A9A', onError: '#FFFFFF',
    outline: 'rgba(255,255,255,0.3)', outlineVariant: 'rgba(255,255,255,0.15)',
    background: '#121212', onBackground: '#FFFFFF',
    scrim: 'rgba(0,0,0,0.6)',
    inverseSurface: '#E0E0E0', inverseOnSurface: '#303030',
    ...o,
  };
}

/** Light palette for glass over bright backgrounds. */
export function lightGlassColors(o: Partial<GlassColorScheme> = {}): GlassColorScheme {
  return {
    primary: '#1565C0', onPrimary: '#FFFFFF',
    secondary: '#2E7D32', onSecondary: '#FFFFFF',
    tertiary: '#7B1FA2', onTertiary: '#FFFFFF',
    surface: '#000000', onSurface: '#1C1B1F',
    surfaceVariant: '#303030', onSurfaceVariant: '#49454F',
    error: '#B00020', onError: '#FFFFFF',
    outline: 'rgba(0,0,0,0.2)', outlineVariant: 'rgba(0,0,0,0.1)',
    background: '#FFFBFE', onBackground: '#1C1B1F',
    scrim: 'rgba(0,0,0,0.4)',
    inverseSurface: '#313033', inverseOnSurface: '#F4EFF4',
    ...o,
  };
}

/** Corner-radius scale (dp). `full` makes a pill / circle. */
export interface GlassShapes {
  extraSmall: number;
  small: number;
  medium: number;
  large: number;
  extraLarge: number;
  full: number;
}

export const defaultGlassShapes: GlassShapes = {
  extraSmall: 4,
  small: 8,
  medium: 16,
  large: 24,
  extraLarge: 32,
  full: Infinity,
};

export interface GlassThemeValue {
  darkTheme: boolean;
  colors: GlassColorScheme;
  shapes: GlassShapes;
}

const ThemeContext = createContext<GlassThemeValue>({
  darkTheme: true,
  colors: darkGlassColors(),
  shapes: defaultGlassShapes,
});

export interface GlassThemeProps {
  darkTheme?: boolean;
  colors?: Partial<GlassColorScheme>;
  shapes?: Partial<GlassShapes>;
  children: ReactNode;
}

/** Like MaterialTheme: wrap your app once and every glass component inherits colours and shapes. */
export function GlassTheme({ darkTheme = true, colors, shapes, children }: GlassThemeProps) {
  const value = useMemo<GlassThemeValue>(
    () => ({
      darkTheme,
      colors: darkTheme ? darkGlassColors(colors) : lightGlassColors(colors),
      shapes: { ...defaultGlassShapes, ...shapes },
    }),
    [darkTheme, colors, shapes],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useGlassTheme(): GlassThemeValue {
  return useContext(ThemeContext);
}
