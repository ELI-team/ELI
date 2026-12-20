import { useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import type { ViewProps } from 'react-native';
import { normalizeProgress } from '../shared/normalizeProgress.generated';
import { useEffectsPreferences } from '../shared/useEffectsPreferences';
import { useProgressValue } from '../shared/useProgressValue';
import { tokens as t } from '../tokens/generated';
import { useProgressMotion } from './useProgressMotion';

export type ProgressIndicatorProps = Omit<ViewProps, 'children'> & {
  /** 진행 중인 작업을 화면 낭독기가 이해할 수 있게 설명해요. */
  accessibilityLabel: string;
  /** 0~100의 실제 진행률이에요. 생략하거나 유효하지 않은 값이면 반복해요. */
  progress?: number | undefined;
};

/**
 * 완료 비율이 있으면 실제 진행률을, 없으면 반복하는 가로 막대를 표시해요.
 */
export function ProgressIndicator({ progress: requested, style, ...view }: ProgressIndicatorProps) {
  const progress = normalizeProgress(requested);
  const [width, setWidth] = useState(0);
  const { reduceMotion } = useEffectsPreferences();
  const value = useProgressValue(progress, reduceMotion, false);
  const { size, offset } = useProgressMotion(progress === undefined, reduceMotion);
  return (
    <View {...view} accessible accessibilityRole="progressbar"
      accessibilityValue={progress === undefined ? { text: '진행 중' } : { min: 0, max: 100, now: progress }}
      style={[styles.root, style]} onLayout={event => { setWidth(event.nativeEvent.layout.width); view.onLayout?.(event); }}>
      {progress === undefined ? (
        <Animated.View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={[styles.fill, { width,
          transform: [{ translateX: offset.interpolate({ inputRange: [0, 1], outputRange: [0, width] }) }] }]}>
          <Animated.View style={[styles.fill, styles.color, { transformOrigin: 'left center', transform: [{ scaleX: size }] }]} />
        </Animated.View>
      ) : <Animated.View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={[styles.fill, styles.color,
        { width: value.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', height: 8, overflow: 'hidden', borderRadius: t['layout-scale-1'], backgroundColor: t['background-subtle'] },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, width: '100%', borderRadius: t['layout-scale-1'] },
  color: { backgroundColor: t['background-strong'] },
});
