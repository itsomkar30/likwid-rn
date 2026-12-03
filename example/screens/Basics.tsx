import React, { useState } from 'react';
import { Text, View } from 'react-native';
import {
  GlassButton,
  GlassCard,
  GlassChip,
  GlassIcon,
  GlassIconButton,
  GlassSearchBar,
  GlassSwitch,
  type LiquidGlassType,
} from '@itsomkar30/react-native-liquidglass';
import { BACKDROP_NAMES, type BackdropName } from '../Backdrops';
import { ui } from './ui';

interface Props {
  type: LiquidGlassType;
  onType: (t: LiquidGlassType) => void;
  bg: BackdropName;
  onBg: (b: BackdropName) => void;
  onTap: () => void;
  onReset: () => void;
}

export function BasicsScreen({ type, onType, bg, onBg, onTap, onReset }: Props) {
  const [on, setOn] = useState(true);
  const [query, setQuery] = useState('');
  return (
    <View style={ui.screen}>
      <GlassCard style={ui.gap}>
        <Text style={ui.heading}>React Native port</Text>
        <Text style={ui.body}>Tilt the phone: the highlight follows. Same shaders as the native library.</Text>
        <View style={ui.row}>
          <GlassButton title="Tap me" onPress={onTap} />
          <GlassIconButton onPress={onReset} accessibilityLabel="Reset">
            <GlassIcon name="back" size={24} />
          </GlassIconButton>
          <GlassSwitch value={on} onValueChange={setOn} />
        </View>
      </GlassCard>

      <View style={ui.row}>
        {(['liquid', 'frosted', 'clear'] as const).map((t) => (
          <GlassChip key={t} label={t} selected={type === t} onPress={() => onType(t)} />
        ))}
      </View>
      <View style={ui.row}>
        {BACKDROP_NAMES.map((n) => (
          <GlassChip key={n} label={n} selected={bg === n} onPress={() => onBg(n)} />
        ))}
      </View>

      <GlassSearchBar value={query} onChangeText={setQuery} placeholder="Search glass…" />
    </View>
  );
}
