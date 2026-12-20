import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

export type LoadingIndicatorVariant = 'continuous' | 'cycle';

/** 반복 경계의 일정한 회전과 Figma의 2초 가감속 회전을 제공해요. */
export function useLoadingMotion(repeating: boolean, variant: LoadingIndicatorVariant, reduceMotion: boolean) {
  const turn = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    turn.setValue(0);
    if (!repeating || reduceMotion) return;
    const timing = (toValue: number, duration: number, easing: (value: number) => number) =>
      Animated.timing(turn, { toValue, duration, easing, useNativeDriver: true, isInteraction: false });
    const animation = Animated.loop(variant === 'continuous'
      ? timing(1, 1000, Easing.linear)
      : Animated.sequence([
        timing(0.5, 1000, Easing.bezier(0.4, 0, 1, 1)),
        timing(1, 1000, Easing.bezier(0, 0, 0.448, 1)),
      ]));
    animation.start();
    return () => animation.stop();
  }, [repeating, variant, reduceMotion, turn]);
  return turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', variant === 'continuous' ? '360deg' : '720deg'] });
}
