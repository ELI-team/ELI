import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { useEffectsPreferences } from '../shared/useEffectsPreferences';

/** 눌림과 복원 모션을 하나의 스케일 값으로 관리해요. */
export function useMenuItemMotion(disabled: boolean | null | undefined) {
  const scale = useRef(new Animated.Value(1)).current;
  const { reduceMotion } = useEffectsPreferences();

  useEffect(() => {
    if (reduceMotion || disabled) scale.setValue(1);
    return () => scale.stopAnimation();
  }, [disabled, reduceMotion, scale]);

  const animate = (pressed: boolean) => {
    if (reduceMotion || disabled) { scale.setValue(1); return; }
    Animated.timing(scale, { toValue: pressed ? 0.95 : 1, duration: pressed ? 200 : 300,
      easing: Easing.bezier(0.45, 1.45, 0.8, 1), useNativeDriver: true }).start();
  };
  return { scale, animate };
}
