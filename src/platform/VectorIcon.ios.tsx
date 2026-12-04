import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { VectorIconProps } from './VectorIcon';

export type { VectorIconProps } from './VectorIcon';

export const hasVectorIcon = true;

/** Same drawing as the Android GlassIcon: round-capped strokes (or fills) on a square viewBox grid. */
export function VectorIcon({ paths, size, color, strokeWidth, viewBox, filled, style }: VectorIconProps) {
  return (
    <View pointerEvents="none" style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox={`0 0 ${viewBox} ${viewBox}`}>
        {paths.map((d, i) => (
          <Path
            key={i}
            d={d}
            fill={filled ? color : 'none'}
            stroke={filled ? 'none' : color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ))}
      </Svg>
    </View>
  );
}
