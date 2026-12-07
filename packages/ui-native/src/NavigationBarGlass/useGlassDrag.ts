import type { ComponentRef } from 'react';
import { useRef, useState } from 'react';
import { PanResponder } from 'react-native';
import type { View } from 'react-native';

export function useGlassDrag(count: number, width: number, select: (index: number) => void) {
  const track = useRef<ComponentRef<typeof View>>(null);
  const trackStart = useRef<number | undefined>(undefined);
  const [preview, setPreview] = useState<number>();
  const position = (pageX: number) => {
    if (trackStart.current === undefined || count === 0 || width <= 0) return undefined;
    return Math.min(count - 1, Math.max(0, Math.floor((pageX - trackStart.current) / (width / count))));
  };
  const pan = PanResponder.create({
    onMoveShouldSetPanResponderCapture: (_, gesture) => count > 1 && Math.abs(gesture.dx) > 8 && Math.abs(gesture.dx) > Math.abs(gesture.dy),
    onPanResponderGrant: () => track.current?.measure((_x, _y, _width, _height, pageX) => { trackStart.current = pageX; }),
    onPanResponderMove: (event) => setPreview(position(event.nativeEvent.pageX)),
    onPanResponderRelease: (event) => {
      const index = position(event.nativeEvent.pageX);
      if (index !== undefined) select(index);
      setPreview(undefined);
      trackStart.current = undefined;
    },
    onPanResponderTerminate: () => { trackStart.current = undefined; setPreview(undefined); },
  });
  return { track, preview, panHandlers: pan.panHandlers };
}
