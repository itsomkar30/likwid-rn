import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import {
  GlassCard,
  GlassCheckbox,
  GlassCircularProgressIndicator,
  GlassIcon,
  GlassIconToggleButton,
  GlassLinearProgressIndicator,
  GlassRadioButton,
  GlassRangeSlider,
  GlassSlider,
  GlassSwitch,
  GlassTextField,
} from '@itsomkar30/react-native-liquidglass';
import { ui } from './ui';

export function InputsScreen() {
  const [vol, setVol] = useState(0.4);
  const [range, setRange] = useState<[number, number]>([0.25, 0.7]);
  const [stepped, setStepped] = useState(0.5);
  const [checked, setChecked] = useState(true);
  const [radio, setRadio] = useState(1);
  const [on, setOn] = useState(true);
  const [fav, setFav] = useState(false);
  const [text, setText] = useState('');
  const [progress, setProgress] = useState(0.1);

  useEffect(() => {
    const id = setInterval(() => setProgress((p) => (p >= 1 ? 0 : p + 0.1)), 900);
    return () => clearInterval(id);
  }, []);

  return (
    <View style={ui.screen}>
      <GlassCard style={ui.gap}>
        <Text style={ui.heading}>Sliders</Text>
        <GlassSlider value={vol} onValueChange={setVol} />
        <GlassSlider value={stepped} onValueChange={setStepped} steps={4} />
        <GlassRangeSlider value={range} onValueChange={setRange} />
        <Text style={ui.caption}>
          {Math.round(vol * 100)}% · {Math.round(stepped * 100)}% · {Math.round(range[0] * 100)}–{Math.round(range[1] * 100)}
        </Text>
      </GlassCard>

      <GlassCard style={ui.gap}>
        <Text style={ui.heading}>Selection</Text>
        <View style={ui.row}>
          <GlassCheckbox checked={checked} onCheckedChange={setChecked} />
          {[0, 1, 2].map((i) => (
            <GlassRadioButton key={i} selected={radio === i} onPress={() => setRadio(i)} />
          ))}
          <GlassSwitch value={on} onValueChange={setOn} />
          <GlassIconToggleButton checked={fav} onCheckedChange={setFav} accessibilityLabel="Favourite" size={44}>
            <GlassIcon name="favorite" size={24} color={fav ? '#FF6B8B' : 'white'} filled={fav} />
          </GlassIconToggleButton>
        </View>
      </GlassCard>

      <GlassCard style={ui.gap}>
        <Text style={ui.heading}>Progress</Text>
        <GlassLinearProgressIndicator progress={progress} />
        <GlassLinearProgressIndicator />
        <View style={ui.row}>
          <GlassCircularProgressIndicator progress={progress} />
          <GlassCircularProgressIndicator />
        </View>
      </GlassCard>

      <GlassTextField
        value={text}
        onChangeText={setText}
        placeholder="Type something…"
        leadingIcon={<GlassIcon name="search" size={22} />}
        trailingIcon={text ? <GlassIcon name="close" size={20} /> : undefined}
      />
    </View>
  );
}
