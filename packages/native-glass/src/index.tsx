import { useEffect } from 'react';
import type { ComponentRef, Ref } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import type { ViewProps } from 'react-native';
import NativeBackdrop from './EliGlassBackdropNativeComponent';
import NativeTarget from './EliGlassTargetNativeComponent';

export type GlassTargetInstance = ComponentRef<typeof View>;
export type GlassTargetProps = ViewProps & { ref?: Ref<GlassTargetInstance> };
export interface GlassBackdropProps {
  /** Android에서만 사용해요. GlassTarget의 네이티브 태그를 전달해요. */
  targetTag?: number | null;
  onAvailabilityChange: (available: boolean) => void;
}

/** Android에서 블러에 비칠 콘텐츠만 감싸요. Glass 바는 이 영역의 형제로 배치해요. */
export function GlassTarget({ ref, ...props }: GlassTargetProps) {
  if (Platform.OS === 'android' && Number(Platform.Version) >= 31) return <NativeTarget {...props} ref={ref} collapsable={false} />;
  return <View {...props} ref={ref} />;
}

/** iOS의 시스템 블러와 Android 대상 View의 실시간 블러를 연결해요. */
export function GlassBackdrop({ targetTag, onAvailabilityChange }: GlassBackdropProps) {
  const ios = Platform.OS === 'ios';
  const enabled = ios || (Platform.OS === 'android' && Number(Platform.Version) >= 31 && !!targetTag);
  useEffect(() => {
    onAvailabilityChange(ios);
    return () => onAvailabilityChange(false);
  }, [ios, enabled, onAvailabilityChange]);

  if (!enabled) return null;
  return <NativeBackdrop style={StyleSheet.absoluteFill} pointerEvents="none" accessible={false}
    {...(targetTag ? { targetTag } : {})} radius={2.4}
    onReadyChange={event => { if (!ios) onAvailabilityChange(event.nativeEvent.ready); }} />;
}
