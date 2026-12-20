import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

/** 확정된 진행률이 바뀌면 웹과 같은 시간으로 새 값까지 이동해요. */
export function useProgressValue(progress: number | undefined, reduceMotion: boolean, useNativeDriver: boolean) {
  const value = useRef(new Animated.Value(progress ?? 0)).current;
  useEffect(() => {
    if (progress === undefined || reduceMotion) {
      value.setValue(progress ?? 0);
      return;
    }
    const animation = Animated.timing(value, { toValue: progress, duration: 1022.094,
      easing: Easing.bezier(0, 0, 0.58, 1), useNativeDriver, isInteraction: false });
    animation.start();
    return () => animation.stop();
  }, [progress, reduceMotion, useNativeDriver, value]);
  return value;
}
