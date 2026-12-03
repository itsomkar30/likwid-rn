import React, { useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, View } from 'react-native';
import {
  GlassBadge,
  GlassNavBar,
  GlassTheme,
  GlassTopBar,
  LiquidGlassHost,
  type GlassNavItem,
  type LiquidGlassType,
} from '@itsomkar30/react-native-liquidglass';
import { Backdrop, type BackdropName } from './Backdrops';
import { BasicsScreen } from './screens/Basics';
import { InputsScreen } from './screens/Inputs';

const TABS: (GlassNavItem & { title: string })[] = [
  { label: 'Basics', title: 'Basics', iconName: 'home' },
  { label: 'Inputs', title: 'Inputs', iconName: 'search' },
];

export default function App() {
  const [tab, setTab] = useState(0);
  const [type, setType] = useState<LiquidGlassType>('liquid');
  const [taps, setTaps] = useState(0);
  const [bg, setBg] = useState<BackdropName>('aurora');
  const statusBar = StatusBar.currentHeight ?? 0;

  return (
    <GlassTheme darkTheme>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <LiquidGlassHost background={<Backdrop name={bg} />} glassStyle={{ type }}>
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
        </ScrollView>

        <View style={styles.top} pointerEvents="box-none">
          <GlassTopBar title={`${TABS[tab].title} · ${type}`} topInset={statusBar} actions={<GlassBadge value={taps} />} />
        </View>

        <GlassNavBar items={TABS} selectedIndex={tab} onSelect={setTab} glassType={type === 'frosted' ? 'frosted' : 'liquid'} />
      </LiquidGlassHost>
    </GlassTheme>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', top: 0, left: 0, right: 0 },
});
