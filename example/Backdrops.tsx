import React, { useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

/**
 * The backdrops of the native sample app (ShowcaseScreens.kt), reproduced with plain
 * views so the React Native demo gives the glass the same scene to refract:
 * a dark vertical gradient, big soft circles, a few rounded rectangles, and bright
 * shapes near the bottom for the nav bar to bend.
 */
type Circle = { c: string; a: number; r: number | `w${number}`; x: number; y: number };
type RRect = { c: string; a: number; x: number; y: number; w: number; h: number; radius: number };
type Spec = { stops: string[]; circles: Circle[]; rects: RRect[] };

// radius: a number is dp; 'w0.35' means 35% of the screen width. x/y are fractions of width/height.
const SPECS = {
  aurora: {
    stops: ['#050510', '#0A1A3F', '#1A0A3E', '#061225'],
    circles: [
      { c: '#E040FB', a: 0.5, r: 'w0.35', x: 0.2, y: 0.15 },
      { c: '#00BCD4', a: 0.4, r: 'w0.3', x: 0.8, y: 0.3 },
      { c: '#FF6D00', a: 0.35, r: 'w0.25', x: 0.5, y: 0.7 },
      { c: '#FF4081', a: 1, r: 36, x: 0.15, y: 0.52 },
      { c: '#FFEA00', a: 0.8, r: 44, x: 0.5, y: 0.93 },
      { c: '#E040FB', a: 0.6, r: 32, x: 0.15, y: 0.95 },
      { c: '#69F0AE', a: 0.7, r: 36, x: 0.82, y: 0.94 },
    ],
    rects: [
      { c: '#E91E63', a: 0.6, x: 0.58, y: 0.05, w: 0.35, h: 0.22, radius: 24 },
      { c: '#2979FF', a: 0.5, x: 0.04, y: 0.3, w: 0.38, h: 0.16, radius: 18 },
      { c: '#FF6D00', a: 0.7, x: 0.08, y: 0.88, w: 0.35, h: 0.14, radius: 20 },
      { c: '#00E5FF', a: 0.6, x: 0.55, y: 0.86, w: 0.38, h: 0.12, radius: 16 },
    ],
  },
  ocean: {
    stops: ['#0A0E2A', '#0D47A1', '#00695C', '#0A0E2A'],
    circles: [
      { c: '#FF6D00', a: 0.4, r: 'w0.28', x: 0.15, y: 0.18 },
      { c: '#00E5FF', a: 0.35, r: 'w0.32', x: 0.75, y: 0.35 },
      { c: '#FF4081', a: 0.3, r: 'w0.22', x: 0.4, y: 0.75 },
      { c: '#00E5FF', a: 0.8, r: 40, x: 0.3, y: 0.94 },
      { c: '#E040FB', a: 0.7, r: 34, x: 0.72, y: 0.95 },
    ],
    rects: [
      { c: '#00BFA5', a: 0.5, x: 0.52, y: 0.5, w: 0.42, h: 0.18, radius: 16 },
      { c: '#FF4081', a: 0.7, x: 0.05, y: 0.87, w: 0.4, h: 0.13, radius: 18 },
      { c: '#FFEA00', a: 0.6, x: 0.52, y: 0.85, w: 0.42, h: 0.11, radius: 14 },
    ],
  },
  forest: {
    stops: ['#0A1A0A', '#1B5E20', '#004D40', '#0A1A0A'],
    circles: [
      { c: '#69F0AE', a: 0.4, r: 'w0.3', x: 0.2, y: 0.2 },
      { c: '#FFD600', a: 0.35, r: 'w0.25', x: 0.8, y: 0.4 },
      { c: '#00BCD4', a: 0.3, r: 'w0.28', x: 0.5, y: 0.75 },
      { c: '#18FFFF', a: 0.8, r: 42, x: 0.5, y: 0.94 },
      { c: '#FFD600', a: 0.7, r: 30, x: 0.2, y: 0.96 },
    ],
    rects: [
      { c: '#76FF03', a: 0.4, x: 0.06, y: 0.38, w: 0.35, h: 0.14, radius: 14 },
      { c: '#B2FF59', a: 0.7, x: 0.1, y: 0.87, w: 0.35, h: 0.12, radius: 16 },
      { c: '#FF6D00', a: 0.65, x: 0.55, y: 0.86, w: 0.38, h: 0.13, radius: 18 },
    ],
  },
  sunset: {
    stops: ['#1A0505', '#BF360C', '#4A148C', '#0D0D2B'],
    circles: [
      { c: '#FF6D00', a: 0.45, r: 'w0.32', x: 0.25, y: 0.15 },
      { c: '#E040FB', a: 0.35, r: 'w0.28', x: 0.78, y: 0.3 },
      { c: '#FFD600', a: 0.3, r: 'w0.24', x: 0.5, y: 0.65 },
      { c: '#FF6D00', a: 0.8, r: 38, x: 0.35, y: 0.94 },
      { c: '#00E5FF', a: 0.7, r: 32, x: 0.75, y: 0.95 },
    ],
    rects: [
      { c: '#FF5252', a: 0.5, x: 0.55, y: 0.42, w: 0.38, h: 0.16, radius: 16 },
      { c: '#FFEA00', a: 0.7, x: 0.08, y: 0.86, w: 0.38, h: 0.14, radius: 20 },
      { c: '#7C4DFF', a: 0.65, x: 0.52, y: 0.88, w: 0.4, h: 0.12, radius: 16 },
    ],
  },
  overlay: {
    stops: ['#0D0D1A', '#1A1A2E', '#0D0D1A'],
    circles: [
      { c: '#7C4DFF', a: 0.3, r: 'w0.3', x: 0.3, y: 0.3 },
      { c: '#00BCD4', a: 0.25, r: 'w0.25', x: 0.7, y: 0.6 },
    ],
    rects: [],
  },
} satisfies Record<string, Spec>;

export type BackdropName = keyof typeof SPECS;
export const BACKDROP_NAMES = Object.keys(SPECS) as BackdropName[];

const hex = (s: string): [number, number, number] => [
  parseInt(s.slice(1, 3), 16),
  parseInt(s.slice(3, 5), 16),
  parseInt(s.slice(5, 7), 16),
];

function gradientBands(stops: string[], bands: number): string[] {
  const rgb = stops.map(hex);
  return Array.from({ length: bands }, (_, i) => {
    const t = (i / (bands - 1)) * (rgb.length - 1);
    const k = Math.min(Math.floor(t), rgb.length - 2);
    const f = t - k;
    const [a, b] = [rgb[k], rgb[k + 1]];
    return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * f)).join(',')})`;
  });
}

const BANDS = 160;

export function Backdrop({ name = 'aurora' }: { name?: BackdropName }) {
  const { width, height } = useWindowDimensions();
  const spec: Spec = SPECS[name];
  const bands = useMemo(() => gradientBands(spec.stops, BANDS), [spec]);
  const bandH = Math.ceil(height / BANDS) + 1;

  return (
    <View style={StyleSheet.absoluteFill}>
      {bands.map((c, i) => (
        <View key={i} style={{ position: 'absolute', left: 0, right: 0, top: (i * height) / BANDS, height: bandH, backgroundColor: c }} />
      ))}
      {spec.circles.map((s, i) => {
        const r = typeof s.r === 'number' ? s.r : width * parseFloat(s.r.slice(1));
        return (
          <View
            key={`c${i}`}
            style={{
              position: 'absolute',
              left: s.x * width - r,
              top: s.y * height - r,
              width: r * 2,
              height: r * 2,
              borderRadius: r,
              backgroundColor: s.c,
              opacity: s.a,
            }}
          />
        );
      })}
      {spec.rects.map((s, i) => (
        <View
          key={`r${i}`}
          style={{
            position: 'absolute',
            left: s.x * width,
            top: s.y * height,
            width: s.w * width,
            height: s.h * width,
            borderRadius: s.radius,
            backgroundColor: s.c,
            opacity: s.a,
          }}
        />
      ))}
    </View>
  );
}
