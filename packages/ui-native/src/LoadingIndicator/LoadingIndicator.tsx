import { useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import type { ViewProps } from 'react-native';
import { normalizeProgress } from '../shared/normalizeProgress.generated';
import { useEffectsPreferences } from '../shared/useEffectsPreferences';
import { useProgressValue } from '../shared/useProgressValue';
import { tokens as t } from '../tokens/generated';
import { ProgressArc } from './ProgressArc';
import { useLoadingMotion } from './useLoadingMotion';
import type { LoadingIndicatorVariant } from './useLoadingMotion';

export type { LoadingIndicatorVariant } from './useLoadingMotion';

export type LoadingIndicatorProps = Omit<ViewProps, 'children'> & {
  /** 진행 중인 작업을 화면 낭독기가 이해할 수 있게 설명해요. */
  accessibilityLabel: string;
  /** 0~100의 실제 진행률이에요. 생략하거나 유효하지 않은 값이면 회전해요. */
  progress?: number | undefined;
  /** continuous는 일정한 회전, cycle은 Figma의 2초 가감속이에요. */
  variant?: LoadingIndicatorVariant;
};

/**
 * 실제 진행률이나 처리 중인 상태를 원형으로 표시해요.
 */
export function LoadingIndicator({ progress: requested, variant = 'continuous', style, ...view }: LoadingIndicatorProps) {
  const progress = normalizeProgress(requested);
  const { reduceMotion } = useEffectsPreferences();
  const value = useProgressValue(progress, reduceMotion, true);
  const quarter = useRef(new Animated.Value(25)).current;
  const rotation = useLoadingMotion(progress === undefined, variant, reduceMotion);
  return (
    <View {...view} accessible accessibilityRole="progressbar"
      accessibilityValue={progress === undefined ? { text: '진행 중' } : { min: 0, max: 100, now: progress }}
      style={[styles.root, style]}>
      <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={styles.track} />
      {progress === undefined ? (
        <Animated.View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants" style={[StyleSheet.absoluteFill, { transform: [{ rotate: rotation }, { rotate: '-90deg' }] }]}>
          <ProgressArc progress={quarter} visible />
        </Animated.View>
      ) : <ProgressArc progress={value} visible={progress > 0} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: 40, height: 40, flexShrink: 0 },
  track: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, borderWidth: 6, borderRadius: 20, borderColor: t['background-subtle'] },
});
