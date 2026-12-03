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

The full widget set of the native library, same sizes and spring animations.

| Group | Widgets |
|---|---|
| Base | `GlassSurface` (build your own), `GlassCard`, `GlassDivider`, `GlassVerticalDivider` |
| Buttons | `GlassButton`, `GlassIconButton`, `GlassIconToggleButton`, `GlassFloatingActionButton` (+ `Small`, `Large`, `Extended`) |
| Inputs | `GlassSlider`, `GlassRangeSlider`, `GlassCheckbox`, `GlassRadioButton`, `GlassSwitch`, `GlassTextField`, `GlassSearchBar` |
| Progress | `GlassLinearProgressIndicator`, `GlassCircularProgressIndicator` (both determinate or indeterminate) |
| Chips & badges | `GlassChip`, `GlassFilterChip`, `GlassInputChip`, `GlassBadge`, `GlassAvatar` (+ `Small`, `Large`) |
| Navigation | `GlassNavBar`, `GlassTabRow` / `GlassTab`, `GlassSegmentedButtonRow` / `GlassSegmentedButton`, `GlassNavigationRail`, `GlassNavigationDrawer`, `GlassBottomAppBar`, `GlassTopBar`, `GlassCollapsibleTopBar`, `GlassAdaptiveNavigation`, `GlassScaffold` |
| Overlays | `GlassDialog`, `GlassAlertDialog`, `GlassBottomSheet`, `GlassSnackbar`, `GlassTooltip`, `GlassDropdownMenu` |
| Content | `GlassListItem`, `GlassCarousel` / `GlassCarouselItem` |
| Icons | `GlassIcon` |

Overlays (dialog, sheet, drawer) fill their parent, so render them inside the `LiquidGlassHost`, after your content.

### Nav bar

```tsx
<GlassNavBar
  items={[
    { label: 'Home', iconName: 'home' },
    { label: 'Search', iconName: 'search' },
    { label: 'Saved', icon: (c) => <MyIcon color={c} /> },   // or bring your own icon
  ]}
  selectedIndex={tab}
  onSelect={setTab}
  barStyle="floating"   // or "docked"
/>
```

Render it inside `LiquidGlassHost`, after your content. Tap a tab, or press and drag the glass lens across the bar. It only takes touches inside the bar.

### Icons

`GlassIcon` draws crisp vector icons natively, with no extra library. Built in: `home`, `search`, `favorite`, `profile` (the exact icons of the native library) plus `check`, `close`, `back`, `forward`, `menu`, `add`, `more`. Or pass your own SVG path data:

```tsx
<GlassIcon name="home" size={26} color="white" />
<GlassIcon paths={['M12 4 L20 20 L4 20 Z']} viewBox={24} strokeWidth={2} />
```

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

## Known limits

- Shadows draw outside the widget's bounds. An ancestor with `overflow: 'hidden'` will clip them.
- Glass refracts only what is inside `background`. Other siblings are not captured.
- Scale/rotate transforms on ancestors of a glass surface are not accounted for when aligning the refraction.
- Give long `<Text>` inside a glass surface a definite width (`width: '100%'`) when the surface itself is sized by its content. Otherwise React Native can paint a stale text layout.

### Small differences from the native library

- `GlassSlider` / `GlassRangeSlider`: the coloured active track is drawn on top of the glass so it is visible. The native one draws it underneath.
- `GlassTooltip` floats above its anchor. The native one overlaps the anchor's top edge.
- `GlassChip` has an optional `selected` tint that the native chip does not have. `GlassFilterChip` behaves exactly like the native one (tick only).
- `GlassDropdownMenu` is an in-layout view (position it with `style`), like the native one. It does not close on an outside tap by itself.

## Verified

Run on an Android 17 (API 37) emulator and compared side by side with the native sample app on the same backdrop: edge refraction, rim light, body sheen, shadows, nav bar droplet and icons look the same. The tilt rim light was checked by tilting the virtual device on all four sides. Not yet tested: API 31-32 and older tiers, release builds, a physical device.

## Example app

```sh
cd example
npm install
npx expo prebuild -p android
npx expo run:android
```

## License

Apache-2.0
