import { View } from 'react-native';
import type { ColorValue } from 'react-native';

type GlyphKind = 'plus' | 'close' | 'check' | 'chevron';
const lines: Record<GlyphKind, [number, number, number, number][]> = {
  plus: [[0, 0, 12, 0], [0, 0, 12, 90]],
  close: [[0, 0, 14, 45], [0, 0, 14, -45]],
  check: [[-3, 2, 6, 45], [2, 0, 10, -45]],
  chevron: [[-2, 0, 7, 45], [2, 0, 7, -45]],
};

/** 기본 기호는 별도 SVG 모듈을 요구하지 않는 네이티브 도형이에요. */
export function Glyph({ kind, size = 20, color }: { kind: GlyphKind; size?: number; color: ColorValue }) {
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }}>
      {lines[kind].map(([x, y, width, rotation], index) => (
        <View key={index} style={{
          position: 'absolute', width, height: 2, backgroundColor: color,
          left: (size - width) / 2 + x, top: (size - 2) / 2 + y,
          transform: [{ rotate: `${rotation}deg` }],
        }} />
      ))}
    </View>
  );
}
