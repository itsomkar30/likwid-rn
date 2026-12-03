import { StyleSheet } from 'react-native';

/** Small shared styles for the demo screens. */
export const ui = StyleSheet.create({
  screen: { paddingHorizontal: 20, gap: 16 },
  gap: { gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14, flexWrap: 'wrap' },
  heading: { color: 'white', fontSize: 18, fontWeight: '700' },
  caption: { color: 'rgba(255,255,255,0.75)', fontSize: 13 },
  body: { color: 'rgba(255,255,255,0.85)', fontSize: 14, lineHeight: 20 },
});
