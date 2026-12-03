# react-native-liquidglass

iOS-style **liquid glass** for **React Native and Expo on Android**. Real-time AGSL shaders: refraction, blur, chromatic dispersion, rim light, a touch bulge, and a specular highlight that follows the phone's tilt. No image assets.

This is the React Native port of the native Jetpack Compose library [`io.github.itsomkar30:liquidglass`](https://central.sonatype.com/artifact/io.github.itsomkar30/liquidglass). **The shaders are the same AGSL source**, so the look is the same.

- Android only. On iOS and web the components render a plain translucent fallback so your app still runs.
- Works in **Expo (development builds / prebuild)** and **bare React Native** (via Expo Modules).
- Does **not** work in Expo Go (it contains custom native code).

## Quality tiers (automatic)

| Android | What you get |
|---|---|
| 13+ (API 33) | Full AGSL shader: refraction, dispersion, rim light, tilt highlight, touch bulge |
| 12 (API 31-32) | Real GPU blur clipped to the shape, tint, lit border |
| 7-11 (API 24-30) | Translucent tinted surface, soft shadow, lit border |

Same props, same layout on every tier. Nothing crashes on old devices.

## Install

```sh
npm install @itsomkar30/react-native-liquidglass
```

**Expo:** `npx expo prebuild` then `npx expo run:android` (or an EAS development build).
**Bare React Native:** install Expo Modules once with `npx install-expo-modules@latest`, then rebuild.

## Quick start

Wrap your screen in `LiquidGlassHost`. Whatever you pass as `background` is what the glass bends and blurs. Everything else goes on top.

```tsx
import { LiquidGlassHost, GlassButton, GlassCard } from '@itsomkar30/react-native-liquidglass';

export default function Screen() {
  return (
    <LiquidGlassHost
      background={<Image source={require('./bg.jpg')} style={StyleSheet.absoluteFill} />}>
      <GlassCard style={{ margin: 24 }}>
        <Text style={{ color: 'white' }}>Hello, glass</Text>
        <GlassButton title="Get started" onPress={() => {}} />
      </GlassCard>
    </LiquidGlassHost>
  );
}
```

The `background` can be any React Native content, including a `ScrollView`. Scrolling it under the glass is tracked automatically.

## Glass style

```tsx
<LiquidGlassHost glassStyle={{ type: 'frosted', blur: 14, tint: 'rgba(255,255,255,0.12)' }} ... />
<GlassButton glassStyle={{ type: 'clear' }} ... />   // per-widget override
```

| Option | Meaning |
|---|---|
| `type` | `'liquid'` (refraction + rim light, default), `'frosted'` (wide blur, milky), `'clear'` (vibrant, minimal blur) |
| `blur` | Blur radius in dp (max 24). Default depends on `type` |
| `refraction` | Lens strength 0..2 (ignored by frosted) |
| `tint` | Glass colour; its alpha scales the tint |
| `enableShader` | `false` forces the simple fallback |
| `bevelWidth`, `dispersion` | Fine tuning |

## Components

`GlassSurface` (build your own), `GlassButton`, `GlassIconButton`, `GlassCard`, `GlassChip`, `GlassBadge`, `GlassDivider`, `GlassTopBar`, `GlassSwitch`, `GlassSearchBar`, `GlassNavBar`.

### Nav bar

```tsx
<GlassNavBar
  items={[
    { label: 'Home', icon: (c) => <HomeIcon color={c} /> },
    { label: 'Search', icon: (c) => <SearchIcon color={c} /> },
  ]}
  selectedIndex={tab}
  onSelect={setTab}
  barStyle="floating"   // or "docked"
/>
```

Render it inside `LiquidGlassHost`, after your content. Tap a tab, or press and drag the glass lens across the bar. It only takes touches inside the bar.

## Theme

```tsx
<GlassTheme darkTheme colors={{ primary: '#6EC6FF' }}>...</GlassTheme>
```

## Tilt (gyro) highlight

On by default; the gravity sensor moves the specular highlight and rim light. Turn it off with `<LiquidGlassHost enableSensor={false} />`. The sensor stops automatically when the app is in the background.

## Animated backgrounds

Scrolling, normal re-renders and view animations are detected automatically. If your background moves **without React Native invalidating views** (for example some native-driver animations) and the glass looks stale, add `continuous`:

```tsx
<LiquidGlassHost continuous ... />
```

## Accessibility

```tsx
const a = useGlassAccessibility();      // { highContrast, reduceMotion, powerSave, ... }
<GlassButton glassStyle={{ enableShader: !a.shouldDisableShader && !a.shouldReduceEffects }} />
```

## Known limits (v0.1)

- Shadows draw outside the widget's bounds. An ancestor with `overflow: 'hidden'` will clip them.
- Glass refracts only what is inside `background`. Other siblings are not captured.
- Scale/rotate transforms on ancestors of a glass surface are not accounted for when aligning the refraction.
- Not yet ported from the native library: slider, text field, dialog, bottom sheet, drawer, rail, tab row, segmented button, carousel, snackbar, tooltip, dropdown menu. Use `GlassSurface` to build them in the meantime.

## Example app

```sh
cd example
npm install
npx expo prebuild -p android
npx expo run:android
```

## License

Apache-2.0
