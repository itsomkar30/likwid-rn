import React, { useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import {
  GlassBadge,
  GlassIcon,
  GlassNavBar,
  GlassNavigationDrawer,
  GlassNavigationDrawerItem,
  GlassTheme,
  GlassTopBar,
  LiquidGlassHost,
  type GlassNavItem,
  type GlassIconName,
  type LiquidGlassType,
} from '@itsomkar30/react-native-liquidglass';
import { Backdrop, type BackdropName } from './Backdrops';
import { BasicsScreen } from './screens/Basics';
import { InputsScreen } from './screens/Inputs';
import { NavigationScreen } from './screens/Navigation';

const TABS: (GlassNavItem & { title: string; iconName: GlassIconName })[] = [
  { label: 'Basics', title: 'Basics', iconName: 'home' },
  { label: 'Inputs', title: 'Inputs', iconName: 'search' },
  { label: 'Navigate', title: 'Navigation', iconName: 'menu' },
];

export default function App() {
  const [tab, setTab] = useState(0);
  const [type, setType] = useState<LiquidGlassType>('liquid');
  const [taps, setTaps] = useState(0);
  const [bg, setBg] = useState<BackdropName>('aurora');
  const [drawer, setDrawer] = useState(false);
  const statusBar = StatusBar.currentHeight ?? 0;

  const pick = (i: number) => {
    setTab(i);
    setDrawer(false);
  };

  return (
    <GlassTheme darkTheme>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <LiquidGlassHost background={<Backdrop name={bg} />} glassStyle={{ type }}>
        <GlassNavigationDrawer
          drawerOpen={drawer}
          onClose={() => setDrawer(false)}
          topInset={statusBar}
          drawerContent={
            <>
              <Text style={styles.drawerTitle}>Liquid Glass</Text>
              {TABS.map((t, i) => (
                <GlassNavigationDrawerItem
                  key={t.label}
                  label={t.title}
                  selected={tab === i}
                  onPress={() => pick(i)}
                  icon={<GlassIcon name={t.iconName} size={22} />}
                />
              ))}
            </>
          }>
          <ScrollView
            contentContainerStyle={{ paddingTop: statusBar + 56 + 28, paddingBottom: 140 }}
            showsVerticalScrollIndicator={false}>
            {tab === 0 && (
              <BasicsScreen
                type={type}
                onType={setType}
                bg={bg}
                onBg={setBg}
                onTap={() => setTaps((n) => n + 1)}
                onReset={() => setTaps(0)}
              />
            )}
            {tab === 1 && <InputsScreen />}
            {tab === 2 && <NavigationScreen />}
          </ScrollView>

          <View style={styles.top} pointerEvents="box-none">
            <GlassTopBar
              title={`${TABS[tab].title} · ${type}`}
              topInset={statusBar}
              navigationIcon={
                <Pressable onPress={() => setDrawer(true)} hitSlop={8} accessibilityLabel="Open menu">
                  <GlassIcon name="menu" size={24} />
                </Pressable>
              }
              actions={<GlassBadge value={taps} />}
            />
          </View>

          <GlassNavBar items={TABS} selectedIndex={tab} onSelect={setTab} glassType={type === 'frosted' ? 'frosted' : 'liquid'} />
        </GlassNavigationDrawer>
      </LiquidGlassHost>
    </GlassTheme>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', top: 0, left: 0, right: 0 },
  drawerTitle: { color: 'white', fontSize: 22, fontWeight: '700', paddingHorizontal: 32, paddingVertical: 16 },
});
