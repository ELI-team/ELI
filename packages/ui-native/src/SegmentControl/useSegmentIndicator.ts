import { useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';
import { useEffectsPreferences } from '../shared/useEffectsPreferences';
import { tokens as t } from '../tokens/generated';

/** 항목 개수와 컨테이너 너비를 기준으로 선택 표시의 위치를 계산하고 이동해요. */
export function useSegmentIndicator(index: number, count: number) {
  const [width, setWidth] = useState(0);
  const offset = useRef(new Animated.Value(0)).current;
  const { reduceMotion } = useEffectsPreferences();
  const segmentWidth = count ? Math.max(0, width - t['layout-scale-1'] * 2) / count : 0;
  useEffect(() => {
    const next = Math.max(0, index) * segmentWidth;
    if (reduceMotion) { offset.setValue(next); return; }
    const animation = Animated.timing(offset, { toValue: next, duration: 150,
      easing: Easing.bezier(0, 0, 0.58, 1), useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [offset, index, segmentWidth, reduceMotion]);
  return { segmentWidth, offset, setWidth };
}
