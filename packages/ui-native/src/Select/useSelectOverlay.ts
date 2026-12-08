import { useCallback, useEffect, useRef, useState } from 'react';
import type { ComponentRef } from 'react';
import { Pressable, useWindowDimensions } from 'react-native';

const menuHeight = 216;
const edge = 8;

export function useSelectOverlay(disabled?: boolean) {
  const trigger = useRef<ComponentRef<typeof Pressable>>(null);
  const pending = useRef(false);
  const [position, setPosition] = useState<{ left: number; top: number; width: number; maxHeight: number } | null>(null);
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const close = useCallback(() => {
    pending.current = false;
    setPosition(null);
  }, []);

  // 열린 목록이 화면 회전 전의 위치에 남지 않도록 해요.
  useEffect(close, [close, disabled, screenWidth, screenHeight]);

  const toggle = () => {
    if (position || pending.current) {
      close();
      return;
    }
    if (disabled || !trigger.current) return;
    pending.current = true;
    trigger.current.measureInWindow((x, y, width, height) => {
      if (!pending.current) return;
      pending.current = false;
      const below = screenHeight - y - height - edge;
      const above = y - edge;
      const openAbove = below < menuHeight && above > below;
      const maxHeight = Math.min(menuHeight, openAbove ? above : below);
      if (maxHeight <= 0) return;
      const menuWidth = Math.min(width, screenWidth - edge * 2);
      setPosition({
        left: Math.max(edge, Math.min(x, screenWidth - menuWidth - edge)),
        top: openAbove ? y - maxHeight : y + height,
        width: menuWidth,
        maxHeight,
      });
    });
  };

  return { trigger, position, close, toggle };
}
