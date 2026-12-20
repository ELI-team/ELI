import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';

/** 2초 반복에서 막대가 늘어나는 시간과 이동 시간을 별도로 관리해요. */
export function useProgressMotion(repeating: boolean, reduceMotion: boolean) {
  const size = useRef(new Animated.Value(0)).current;
  const offset = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    size.setValue(reduceMotion ? 0.4 : 0);
    offset.setValue(0);
    if (!repeating || reduceMotion) return;
    const animation = Animated.loop(Animated.parallel([
      Animated.sequence([
        Animated.timing(size, { toValue: 1, duration: 1000, easing: Easing.bezier(0.681, 0, 0.72, 1),
          useNativeDriver: true, isInteraction: false }),
        Animated.delay(1000),
      ]),
      Animated.sequence([
        Animated.delay(600),
        Animated.timing(offset, { toValue: 1, duration: 1400, easing: Easing.bezier(0.483, 0, 0.164, 1),
          useNativeDriver: true, isInteraction: false }),
      ]),
    ]));
    animation.start();
    return () => animation.stop();
  }, [repeating, reduceMotion, size, offset]);
  return { size, offset };
}
