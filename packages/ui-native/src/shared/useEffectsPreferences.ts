import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

export function useEffectsPreferences() {
  // 설정 확인 전에도 가독성과 모션 감소를 안전하게 유지해요.
  const [reduceMotion, setReduceMotion] = useState(true);
  const [solid, setSolid] = useState(true);
  useEffect(() => {
    let alive = true;
    let motionChanged = false;
    let surfaceChanged = false;
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', value => {
      motionChanged = true;
      setReduceMotion(value);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then(value => {
      if (alive && !motionChanged) setReduceMotion(value);
    }).catch(() => {});
    const ios = Platform.OS === 'ios';
    const surface = AccessibilityInfo.addEventListener(ios ? 'reduceTransparencyChanged' : 'highTextContrastChanged', value => {
      surfaceChanged = true;
      setSolid(value);
    });
    const readSurface = ios ? AccessibilityInfo.isReduceTransparencyEnabled() : AccessibilityInfo.isHighTextContrastEnabled();
    void readSurface.then(value => {
      if (alive && !surfaceChanged) setSolid(value);
    }).catch(() => {});
    return () => { alive = false; motion.remove(); surface.remove(); };
  }, []);
  return { reduceMotion, solid };
}
