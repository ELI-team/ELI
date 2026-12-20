import { Animated, StyleSheet, View } from 'react-native';
import { tokens as t } from '../tokens/generated';

const size = 40;
const half = size / 2;
const stroke = 6;

type ProgressArcProps = {
  progress: Animated.Value;
  visible: boolean;
};

/** 두 개의 반원 영역을 잘라 회전시키고 원형 끝점을 그려 네이티브 도형만으로 진행률을 표현해요. */
export function ProgressArc({ progress, visible }: ProgressArcProps) {
  if (!visible) return null;
  const right = progress.interpolate({ inputRange: [0, 50], outputRange: ['-180deg', '0deg'], extrapolate: 'clamp' });
  const left = progress.interpolate({ inputRange: [50, 100], outputRange: ['0deg', '180deg'], extrapolate: 'clamp' });
  const end = progress.interpolate({ inputRange: [0, 100], outputRange: ['0deg', '360deg'] });

  return (
    <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
      <View style={[styles.clip, { left: half }]}>
        <Animated.View style={[styles.full, { left: -half, transform: [{ rotate: right }] }]}>
          <View style={[styles.clip, { left: half }]}><View style={[styles.full, styles.ring, { left: -half }]} /></View>
        </Animated.View>
      </View>
      <View style={[styles.clip, { left: 0 }]}>
        <Animated.View style={[styles.full, { transform: [{ rotate: left }] }]}>
          <View style={[styles.clip, { left: half }]}><View style={[styles.full, styles.ring, { left: -half }]} /></View>
        </Animated.View>
      </View>
      <View style={styles.cap} />
      <Animated.View style={[styles.full, { transform: [{ rotate: end }] }]}><View style={styles.cap} /></Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  full: { position: 'absolute', top: 0, left: 0, width: size, height: size },
  clip: { position: 'absolute', top: 0, width: half, height: size, overflow: 'hidden' },
  ring: { borderWidth: stroke, borderRadius: half, borderColor: t['background-strong'] },
  cap: { position: 'absolute', top: 0, left: (size - stroke) / 2, width: stroke, height: stroke,
    borderRadius: stroke / 2, backgroundColor: t['background-strong'] },
});
