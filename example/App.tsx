import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import {
  GlassAlertDialog,
  GlassBadge,
  GlassBottomSheet,
  GlassButton,
  GlassSnackbar,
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
import { OverlaysScreen } from './screens/Overlays';
import { ContentScreen } from './screens/Content';

const TABS: (GlassNavItem & { title: string; iconName: GlassIconName })[] = [
  { label: 'Basics', title: 'Basics', iconName: 'home' },
  { label: 'Inputs', title: 'Inputs', iconName: 'search' },
  { label: 'Navigate', title: 'Navigation', iconName: 'menu' },
  { label: 'Overlays', title: 'Overlays', iconName: 'add' },
  { label: 'Content', title: 'Content', iconName: 'profile' },
];

export default function App() {
  const [tab, setTab] = useState(0);
  const [type, setType] = useState<LiquidGlassType>('liquid');
  const [taps, setTaps] = useState(0);
  const [bg, setBg] = useState<BackdropName>('aurora');
  const [drawer, setDrawer] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [snack, setSnack] = useState(false);
  const statusBar = StatusBar.currentHeight ?? 0;

  useEffect(() => {
    if (!snack) return;
    const id = setTimeout(() => setSnack(false), 2800);
    return () => clearTimeout(id);
  }, [snack]);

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
            {tab === 4 && <ContentScreen />}
            {tab === 3 && <OverlaysScreen onDialog={() => setDialog(true)} onSheet={() => setSheet(true)} onSnack={() => setSnack(true)} />}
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

          {snack && (
            <View style={styles.snack} pointerEvents="box-none">
              <GlassSnackbar message="Saved to your library" action={<Text style={styles.snackAction} onPress={() => setSnack(false)}>UNDO</Text>} />
            </View>
          )}

          <GlassBottomSheet visible={sheet} onDismissRequest={() => setSheet(false)} bottomInset={24}>
            <Text style={styles.sheetTitle}>Share</Text>
            <Text style={styles.sheetBody}>Drag the handle down, or tap outside, to close this sheet.</Text>
            <View style={{ height: 12 }} />
            <GlassButton title="Copy link" onPress={() => setSheet(false)} />
          </GlassBottomSheet>

          <GlassAlertDialog
            visible={dialog}
            onDismissRequest={() => setDialog(false)}
            title="Delete photo?"
            text="This glass dialog bends the screen behind it. You can't undo this."
            dismissButton={<GlassButton title="Cancel" onPress={() => setDialog(false)} />}
            confirmButton={<GlassButton title="Delete" contentColor="#FF5252" onPress={() => setDialog(false)} />}
          />
        </GlassNavigationDrawer>
      </LiquidGlassHost>
    </GlassTheme>
  );
}

const styles = StyleSheet.create({
  top: { position: 'absolute', top: 0, left: 0, right: 0 },
  snack: { position: 'absolute', left: 16, right: 16, bottom: 150, alignItems: 'center' },
  snackAction: { color: '#90CAF9', fontWeight: '700', paddingLeft: 8 },
  sheetTitle: { color: 'white', fontSize: 20, fontWeight: '700', marginBottom: 4 },
  sheetBody: { color: 'rgba(255,255,255,0.85)', fontSize: 14, lineHeight: 20 },
  drawerTitle: { color: 'white', fontSize: 22, fontWeight: '700', paddingHorizontal: 32, paddingVertical: 16 },
});
