import React, { useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import {
  GlassBadge,
  GlassButton,
  GlassCard,
  GlassChip,
  GlassIconButton,
  GlassNavBar,
  GlassSearchBar,
  GlassSwitch,
  GlassTheme,
  GlassTopBar,
  LiquidGlassHost,
  type GlassNavItem,
  type LiquidGlassType,
} from '@itsomkar30/react-native-liquidglass';

const COLORS = ['#FF5E62', '#FF9966', '#F9D423', '#56CCF2', '#2F80ED', '#9B51E0', '#EB5757', '#27AE60'];

/** A busy, colourful background so refraction, blur and dispersion are easy to see. */
function Background() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#0F1226' }} contentContainerStyle={{ paddingTop: 120, paddingBottom: 240 }}>
      {Array.from({ length: 24 }).map((_, i) => (
        <View key={i} style={[styles.stripe, { backgroundColor: COLORS[i % COLORS.length] }]}>
          <Text style={styles.stripeText}>LIQUID GLASS {i + 1}</Text>
          <View style={[styles.dot, { backgroundColor: COLORS[(i + 3) % COLORS.length] }]} />
        </View>
      ))}
    </ScrollView>
  );
}

const ITEMS: GlassNavItem[] = [
  { label: 'Home', icon: (c) => <Text style={[styles.icon, { color: c as string }]}>⌂</Text> },
  { label: 'Search', icon: (c) => <Text style={[styles.icon, { color: c as string }]}>⌕</Text> },
  { label: 'Favorites', icon: (c) => <Text style={[styles.icon, { color: c as string }]}>♥</Text> },
  { label: 'Profile', icon: (c) => <Text style={[styles.icon, { color: c as string }]}>☺</Text> },
];

export default function App() {
  const [tab, setTab] = useState(0);
  const [on, setOn] = useState(true);
  const [query, setQuery] = useState('');
  const [type, setType] = useState<LiquidGlassType>('liquid');
  const [taps, setTaps] = useState(0);

  return (
    <GlassTheme darkTheme>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <LiquidGlassHost background={<Background />} glassStyle={{ type }}>
        <View style={styles.top}>
          <GlassTopBar
            title={`Liquid Glass · ${type}`}
            topInset={StatusBar.currentHeight ?? 0}
            actions={<GlassBadge value={taps} />}
          />
        </View>

        <View style={styles.content} pointerEvents="box-none">
          <GlassCard style={{ gap: 12 }}>
            <Text style={styles.title}>React Native port</Text>
            <Text style={styles.body}>Tilt the phone: the highlight follows. Scroll the background: the glass keeps up.</Text>
            <View style={styles.row}>
              <GlassButton title="Tap me" onPress={() => setTaps((n) => n + 1)} />
              <GlassIconButton onPress={() => setTaps(0)} accessibilityLabel="Reset">
                <Text style={styles.icon}>↺</Text>
              </GlassIconButton>
              <GlassSwitch value={on} onValueChange={setOn} />
            </View>
          </GlassCard>

          <View style={styles.row}>
            {(['liquid', 'frosted', 'clear'] as const).map((t) => (
              <GlassChip key={t} label={t} selected={type === t} onPress={() => setType(t)} />
            ))}
          </View>

          <GlassSearchBar value={query} onChangeText={setQuery} placeholder="Search glass…" />
        </View>

        <GlassNavBar items={ITEMS} selectedIndex={tab} onSelect={setTab} glassType={type === 'frosted' ? 'frosted' : 'liquid'} />
      </LiquidGlassHost>
    </GlassTheme>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', top: 0, left: 0, right: 0 },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 20, gap: 18 },
  stripe: { height: 96, marginVertical: 6, marginHorizontal: 12, borderRadius: 20, justifyContent: 'center', paddingHorizontal: 20 },
  stripeText: { color: 'white', fontSize: 26, fontWeight: '800', letterSpacing: 2 },
  dot: { position: 'absolute', right: 24, width: 56, height: 56, borderRadius: 28 },
  title: { color: 'white', fontSize: 20, fontWeight: '700' },
  body: { color: 'rgba(255,255,255,0.85)', fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 },
  icon: { color: 'white', fontSize: 24 },
});
