# LiquidGlass for React Native

[![npm](https://img.shields.io/npm/v/@itsomkar30/liquidglass)](https://www.npmjs.com/package/@itsomkar30/liquidglass)
[![API](https://img.shields.io/badge/API-24%2B-brightgreen)](https://android-arsenal.com/api?level=24)
[![Liquid Glass](https://img.shields.io/badge/Liquid%20Glass-API%2033%2B-blueviolet)](https://developer.android.com/about/versions/13)
[![License](https://img.shields.io/badge/License-Apache%202.0-blue)](http://www.apache.org/licenses/LICENSE-2.0)

A React Native and Expo library that brings iOS-style liquid glass effects to Android and iOS. On Android it is powered by real-time AGSL shaders (refraction, blur, dispersion and rim lighting, with zero image assets). On iOS it uses Apple's own Liquid Glass.

The React Native version of [`io.github.itsomkar30:liquidglass`](https://central.sonatype.com/artifact/io.github.itsomkar30/liquidglass). Same shaders, same widgets, same look.

**35+ components** · **Android API 24+ and iOS** · **Expo and bare React Native**

> **True liquid glass effect on Android needs API 33+ (Android 13 or newer).** That is where the AGSL shader runs: refraction, rim light, dispersion and the tilt highlight. On API 24-32 the app still works and looks consistent, but uses a simpler fallback (see [Fallback Behavior](#fallback-behavior)).

---

## Installation

### Expo

```sh
npx expo install @itsomkar30/liquidglass

# iOS support (Apple Liquid Glass + icons). Skip if your app is Android only.
npx expo install expo-glass-effect expo-blur react-native-svg

npx expo prebuild
npx expo run:android      # or: npx expo run:ios  (needs a Mac)
```

The library contains native code, so it does **not** run in Expo Go. `npx expo run:android` / `run:ios` (or `eas build --profile development`) makes a development build. Use that instead of Expo Go. Without a Mac, build for iOS in the cloud with `eas build -p ios`.

### Bare React Native

```sh
npx install-expo-modules@latest      # one time only
npm install @itsomkar30/liquidglass
npm install expo-glass-effect expo-blur react-native-svg   # for iOS
cd ios && pod install && cd ..                              # for iOS
npx react-native run-android         # or: npx react-native run-ios
```

Linking is automatic. Rebuild the app after installing or upgrading. A JS reload alone does not pick up native code.

### Import

Everything, including types, comes from one place:

```tsx
import { LiquidGlassHost, GlassTheme, GlassButton, GlassCard } from '@itsomkar30/liquidglass';
import type { LiquidGlassStyle, GlassNavItem } from '@itsomkar30/liquidglass';
```

| Put this | Where |
|---|---|
| `GlassTheme` | Once, at the root of the app (`App.tsx`, or `app/_layout.tsx` with Expo Router) |
| `LiquidGlassHost` | At the top of each screen that uses glass |
| Glass components | Inside a `LiquidGlassHost` |
| Overlays (`GlassDialog`, `GlassBottomSheet`, `GlassNavigationDrawer`, `GlassNavBar`) | Inside the `LiquidGlassHost`, after your screen content |

---

## Quick Start

Wrap your screen in `LiquidGlassHost`. It records the `background` so glass components can refract it in real time.

```tsx
import { Image, StyleSheet } from 'react-native';
import { LiquidGlassHost, GlassButton, GlassTopBar } from '@itsomkar30/liquidglass';

export default function HomeScreen() {
  return (
    <LiquidGlassHost
      background={
        // Any React Native content: image, gradient, even a ScrollView
        <Image source={require('./assets/background.jpg')} style={StyleSheet.absoluteFill} resizeMode="cover" />
      }>
      <GlassTopBar title="Home" />

      <GlassButton title="Get Started" onPress={() => {}} style={{ margin: 24 }} />
    </LiquidGlassHost>
  );
}
```

Only what is inside `background` is refracted. The children are drawn on top of the glass.

---

## Theming

`GlassTheme` works like `MaterialTheme`. Wrap your app once and all components inherit its colours and shapes.

```tsx
<GlassTheme darkTheme>          {/* or darkTheme={false} for light */}
  <LiquidGlassHost background={...}>
    {/* All glass components read from GlassTheme */}
  </LiquidGlassHost>
</GlassTheme>
```

Custom colors:

```tsx
<GlassTheme darkTheme colors={{ primary: '#6EC6FF' }}>...</GlassTheme>
```

---

## Glass Style

Control the look of every surface with `glassStyle`. Set it on `LiquidGlassHost` for a screen-wide default, or override it on any component.

```tsx
// Three built-in materials
<LiquidGlassHost glassStyle={{ type: 'liquid' }} ... />    // Refraction + rim light (default)
<LiquidGlassHost glassStyle={{ type: 'frosted' }} ... />   // Wide blur + milky tint
<LiquidGlassHost glassStyle={{ type: 'clear' }} ... />     // Vibrant, minimal blur

// Fine-tune any parameter
<LiquidGlassHost
  glassStyle={{
    type: 'frosted',
    blur: 14,                         // dp, max 24
    tint: 'rgba(255,255,255,0.12)',
    refraction: 0.6,                  // 0..2
  }}
  ... />

// Per component
<GlassButton title="Clear" glassStyle={{ type: 'clear' }} onPress={() => {}} />
```

---

## Full Screen Example

```tsx
import React, { useState } from 'react';
import { Image, ScrollView, StatusBar, StyleSheet, Text } from 'react-native';
import {
  GlassBottomAppBar,
  GlassButton,
  GlassCard,
  GlassFloatingActionButton,
  GlassIcon,
  GlassIconButton,
  GlassScaffold,
  GlassSearchBar,
  GlassTheme,
  GlassTopBar,
  LiquidGlassHost,
} from '@itsomkar30/liquidglass';

export default function HomeScreen() {
  const [query, setQuery] = useState('');
  const statusBar = StatusBar.currentHeight ?? 0;

  return (
    <GlassTheme darkTheme>
      <StatusBar barStyle="light-content" />
      <LiquidGlassHost
        background={
          <Image source={require('./assets/background.jpg')} style={StyleSheet.absoluteFill} resizeMode="cover" />
        }
        glassStyle={{ type: 'liquid' }}>
        <GlassScaffold
          topBar={<GlassTopBar title="Discover" topInset={statusBar} />}
          bottomBar={
            <GlassBottomAppBar
              bottomInset={24}
              floatingActionButton={
                <GlassFloatingActionButton onPress={() => {}} accessibilityLabel="Add">
                  <GlassIcon name="add" />
                </GlassFloatingActionButton>
              }>
              <GlassIconButton onPress={() => {}} accessibilityLabel="Home">
                <GlassIcon name="home" />
              </GlassIconButton>
              <GlassIconButton onPress={() => {}} accessibilityLabel="Search">
                <GlassIcon name="search" />
              </GlassIconButton>
            </GlassBottomAppBar>
          }>
          {(padding) => (
            <ScrollView
              contentContainerStyle={{
                paddingTop: padding.top + 8,
                paddingBottom: padding.bottom + 16,
                paddingHorizontal: 16,
                gap: 12,
              }}>
              <GlassSearchBar
                value={query}
                onChangeText={setQuery}
                placeholder="Search..."
                leadingIcon={<GlassIcon name="search" size={22} />}
              />

              <GlassCard>
                <Text style={styles.title}>Featured content</Text>
                <Text style={styles.body}>Card content goes here.</Text>
              </GlassCard>

              <GlassButton title="Get Started" onPress={() => {}} />
            </ScrollView>
          )}
        </GlassScaffold>
      </LiquidGlassHost>
    </GlassTheme>
  );
}

const styles = StyleSheet.create({
  title: { color: 'white', fontSize: 20, fontWeight: '700' },
  body: { color: 'rgba(255,255,255,0.85)', fontSize: 14, marginTop: 4, width: '100%' },
});
```

React Native draws edge to edge, so pass `topInset={StatusBar.currentHeight ?? 0}` to top bars. `GlassScaffold` hands the bar heights to your content as `padding`.

### Bottom Navigation Bar

```tsx
import { GlassNavBar, type GlassNavItem } from '@itsomkar30/liquidglass';

const TABS: GlassNavItem[] = [
  { label: 'Home', iconName: 'home' },
  { label: 'Search', iconName: 'search' },
  { label: 'Saved', iconName: 'favorite' },
  { label: 'Profile', iconName: 'profile' },
];

<LiquidGlassHost background={...}>
  {/* screen content */}
  <GlassNavBar items={TABS} selectedIndex={tab} onSelect={setTab} barStyle="floating" />  {/* or "docked" */}
</LiquidGlassHost>
```

Tap a tab, or press and drag the glass lens across the bar.

---

## Custom Glass Surface

Apply glass to any layout with `GlassSurface`.

```tsx
<GlassSurface
  cornerRadius={24}
  glassStyle={{ type: 'frosted' }}
  style={{ width: 160, height: 160, alignItems: 'center', justifyContent: 'center' }}>
  <Text style={{ color: 'white' }}>Custom surface</Text>
</GlassSurface>
```

Icons: `<GlassIcon name="home" />` with `home`, `search`, `favorite`, `profile`, `check`, `close`, `back`, `forward`, `menu`, `add`, `more`, or your own SVG path data via `paths={[...]}`.

---

## Components

| Category | Components |
|---|---|
| Layout | `GlassScaffold` `GlassTopBar` `GlassCollapsibleTopBar` `GlassBottomAppBar` |
| Navigation | `GlassNavBar` `GlassNavigationDrawer` `GlassNavigationRail` `GlassTabRow` `GlassAdaptiveNavigation` |
| Surfaces | `GlassSurface` `GlassCard` `GlassCarousel` `GlassAvatar` |
| Buttons | `GlassButton` `GlassIconButton` `GlassIconToggleButton` `GlassFloatingActionButton` `GlassSmallFloatingActionButton` `GlassLargeFloatingActionButton` `GlassExtendedFloatingActionButton` |
| Input | `GlassTextField` `GlassSearchBar` `GlassSlider` `GlassRangeSlider` `GlassSwitch` `GlassCheckbox` `GlassRadioButton` |
| Selection | `GlassChip` `GlassFilterChip` `GlassInputChip` `GlassSegmentedButton` |
| Overlays | `GlassDialog` `GlassAlertDialog` `GlassBottomSheet` `GlassDropdownMenu` `GlassSnackbar` `GlassTooltip` |
| Feedback | `GlassLinearProgressIndicator` `GlassCircularProgressIndicator` `GlassBadge` |
| Utility | `GlassDivider` `GlassVerticalDivider` `GlassListItem` `GlassIcon` |

---

## Fallback Behavior

On devices below API 33 (no AGSL), every component automatically falls back with the same shape, shadow and layout. No code changes needed. Android 12 gets a real GPU blur; Android 7 to 11 get a translucent tinted surface.

On iOS the same components use Apple's materials:

| | iOS 26+ | iOS 16.4-18 |
|---|---|---|
| `liquid` (default) | Apple Liquid Glass (regular) | Apple system blur |
| `clear` | Apple Liquid Glass (clear) | Apple system blur, lighter |
| `frosted` | Apple frosted material | Apple frosted material |

Icons are the same vector shapes on both platforms. The nav bar on iOS is a glass bar with a sliding highlight (tap to switch; the drag-the-lens gesture is Android only). On web, components render a plain translucent fallback.

Force fallback for testing on any device:

```tsx
<LiquidGlassHost glassStyle={{ enableShader: false }} ... />
```

---

## Requirements

- **Android:** API 24+ (full shader on API 33+)
- **iOS:** 16.4+ (Apple Liquid Glass on iOS 26+), with `expo-glass-effect`, `expo-blur` and `react-native-svg` installed
- **Tested with:** React Native 0.88, Expo SDK 58
- **Expo Modules:** included in Expo apps; one command for bare React Native
- **Not supported:** Expo Go

---

## License

```
Copyright 2026 Omkar P

Licensed under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License.
You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software
distributed under the License is distributed on an "AS IS" BASIS,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the License for the specific language governing permissions and
limitations under the License.
```
