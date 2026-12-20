import { useCallback, useEffect, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { tokens as t } from '../tokens/generated';

type Position = { right: number; bottom: number; maxHeight: number };

/** 버튼과 Modal 표면을 같은 창 좌표로 측정해 시스템 바 높이 차이를 보정해요. */
export function useFabMenuPosition(open: boolean) {
  const anchor = useRef<ComponentRef<typeof View>>(null);
  const overlay = useRef<ComponentRef<typeof View>>(null);
  const sequence = useRef(0);
  const [position, setPosition] = useState<Position | null>(null);
  const { width, height } = useWindowDimensions();

  const measure = useCallback(() => {
    if (!open) return;
    const request = ++sequence.current;
    anchor.current?.measureInWindow((x, y, anchorWidth, anchorHeight) => {
      overlay.current?.measureInWindow((left, top, overlayWidth, overlayHeight) => {
        if (request !== sequence.current || !anchorHeight || !overlayHeight) return;
        setPosition({
          right: Math.max(0, left + overlayWidth - x - anchorWidth),
          bottom: Math.max(0, top + overlayHeight - y - anchorHeight),
          maxHeight: Math.max(0, y - top - t['layout-scale-4']),
        });
      });
    });
  }, [open]);

  useEffect(() => {
    if (open) measure();
    else setPosition(null);
    return () => { sequence.current++; };
  }, [open, measure, width, height]);

  return { anchor, overlay, position, measure };
}
