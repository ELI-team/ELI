import { useEffect, useEffectEvent } from 'react';
import { AccessibilityInfo, AppState, Platform } from 'react-native';

export function useSnackBarTimeout(open: boolean, duration: number, paused: boolean, onExpire: () => void) {
  const expire = useEffectEvent(onExpire);
  useEffect(() => {
    if (!open || duration === 0 || paused) return;
    let disposed = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let started = 0;
    let remaining = duration;
    const stop = () => {
      if (timer === undefined) return;
      clearTimeout(timer);
      timer = undefined;
      remaining -= Date.now() - started;
    };
    const start = () => {
      if (disposed || timer !== undefined || AppState.currentState === 'background' || AppState.currentState === 'inactive') return;
      started = Date.now();
      timer = setTimeout(() => {
        timer = undefined;
        expire();
      }, remaining);
    };
    const listener = AppState.addEventListener('change', state => { if (state === 'active') start(); else stop(); });
    if (Platform.OS === 'android') {
      void AccessibilityInfo.getRecommendedTimeoutMillis(duration).then(timeout => {
        if (disposed) return;
        stop();
        remaining = Math.max(timeout, duration);
        start();
      }).catch(start);
    } else start();
    return () => { disposed = true; listener.remove(); stop(); };
  }, [open, duration, paused]);
}
