import React, { useState } from 'react';
import { Text, View } from 'react-native';
import {
  GlassButton,
  GlassCard,
  GlassDropdownMenu,
  GlassDropdownMenuItem,
  GlassIcon,
  GlassIconButton,
  GlassTooltip,
} from '@itsomkar30/react-native-liquidglass';
import { ui } from './ui';

interface Props {
  onDialog: () => void;
  onSheet: () => void;
  onSnack: () => void;
}

export function OverlaysScreen({ onDialog, onSheet, onSnack }: Props) {
  const [menu, setMenu] = useState(false);
  return (
    <View style={ui.screen}>
      <GlassCard style={ui.gap}>
        <Text style={ui.heading}>Overlays</Text>
        <Text style={ui.body}>Dialog, bottom sheet and snackbar float above the whole screen.</Text>
        <View style={ui.row}>
          <GlassButton title="Dialog" onPress={onDialog} />
          <GlassButton title="Sheet" onPress={onSheet} />
          <GlassButton title="Snackbar" onPress={onSnack} />
        </View>
      </GlassCard>

      <GlassCard style={ui.gap}>
        <Text style={ui.heading}>Menu & tooltip</Text>
        <View style={[ui.row, { justifyContent: 'space-around' }]}>
          <View style={{ zIndex: 5 }}>
            <GlassButton title={menu ? 'Close menu' : 'Open menu'} onPress={() => setMenu((m) => !m)} />
            <GlassDropdownMenu expanded={menu} style={{ position: 'absolute', top: '100%', marginTop: 8, left: 0 }}>
              {['Share', 'Duplicate', 'Archive'].map((t) => (
                <GlassDropdownMenuItem key={t} text={t} onPress={() => setMenu(false)} />
              ))}
              <GlassDropdownMenuItem text="Delete" disabled onPress={() => undefined} />
            </GlassDropdownMenu>
          </View>
          <GlassTooltip tooltip="Hold to see tips">
            <GlassIconButton accessibilityLabel="Info">
              <GlassIcon name="more" size={22} strokeWidth={2.6} />
            </GlassIconButton>
          </GlassTooltip>
        </View>
        <View style={{ height: 150 }} />
      </GlassCard>
    </View>
  );
}
