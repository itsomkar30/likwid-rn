import React, { useRef, useState } from 'react';
import { Animated, Text, View } from 'react-native';
import {
  GlassBottomAppBar,
  GlassCard,
  GlassCollapsibleTopBar,
  GlassIcon,
  GlassIconButton,
  GlassNavigationRail,
  GlassNavigationRailItem,
  GlassSegmentedButton,
  GlassSegmentedButtonRow,
  GlassSlider,
  GlassTab,
  GlassTabRow,
} from '@itsomkar30/react-native-liquidglass';
import { ui } from './ui';

export function NavigationScreen() {
  const [tab, setTab] = useState(0);
  const [seg, setSeg] = useState(1);
  const [rail, setRail] = useState(0);
  const [fraction, setFraction] = useState(0);
  const scrollY = useRef(new Animated.Value(0)).current;

  return (
    <View style={ui.screen}>
      <GlassTabRow selectedTabIndex={tab}>
        {['Photos', 'Albums', 'Shared'].map((t, i) => (
          <GlassTab key={t} text={t} selected={tab === i} onPress={() => setTab(i)} />
        ))}
      </GlassTabRow>

      <GlassSegmentedButtonRow selectedIndex={seg}>
        {['Day', 'Week', 'Month', 'Year'].map((t, i) => (
          <GlassSegmentedButton key={t} label={t} selected={seg === i} onPress={() => setSeg(i)} />
        ))}
      </GlassSegmentedButtonRow>

      <View style={{ flexDirection: 'row', gap: 16 }}>
        <GlassNavigationRail>
          {(['home', 'search', 'favorite'] as const).map((n, i) => (
            <GlassNavigationRailItem
              key={n}
              selected={rail === i}
              onPress={() => setRail(i)}
              icon={<GlassIcon name={n} size={24} />}
              label={n === 'favorite' ? 'Saved' : n[0].toUpperCase() + n.slice(1)}
            />
          ))}
        </GlassNavigationRail>
        <GlassCard style={{ flex: 1, gap: 8 }}>
          <Text style={ui.heading}>Collapsing bar</Text>
          <Text style={ui.body}>Drag to collapse the title bar below.</Text>
          <GlassSlider
            value={fraction}
            onValueChange={(v) => {
              setFraction(v);
              scrollY.setValue(v * 124);
            }}
          />
        </GlassCard>
      </View>

      <GlassCollapsibleTopBar
        title="Library"
        scrollY={scrollY}
        navigationIcon={<GlassIcon name="back" size={22} />}
        actions={<GlassIcon name="more" size={22} strokeWidth={2.6} />}
      />

      <GlassBottomAppBar
        floatingActionButton={
          <GlassIconButton accessibilityLabel="Add">
            <GlassIcon name="add" size={24} />
          </GlassIconButton>
        }>
        <GlassIcon name="menu" size={24} />
        <View style={{ width: 20 }} />
        <GlassIcon name="search" size={24} />
        <View style={{ width: 20 }} />
        <GlassIcon name="favorite" size={24} />
      </GlassBottomAppBar>
    </View>
  );
}
