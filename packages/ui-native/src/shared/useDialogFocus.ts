import { useCallback, useEffect, useRef } from 'react';
import type { ComponentRef, RefObject } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import type { View } from 'react-native';

export function useDialogFocus(open: boolean, returnFocus?: RefObject<ComponentRef<typeof View> | null>) {
  const heading = useRef<ComponentRef<typeof View>>(null);
  const wasOpen = useRef(open);
  const pendingRestore = useRef(false);
  const restoreFocus = useCallback(() => {
    if (!pendingRestore.current) return;
    pendingRestore.current = false;
    if (returnFocus?.current) AccessibilityInfo.sendAccessibilityEvent(returnFocus.current, 'focus');
  }, [returnFocus]);

  useEffect(() => {
    pendingRestore.current = wasOpen.current && !open;
    wasOpen.current = open;
    // iOS는 네이티브 화면이 사라진 뒤 onDismiss에서 포커스를 되돌려요.
    if (!pendingRestore.current || Platform.OS === 'ios') return;
    const frame = requestAnimationFrame(restoreFocus);
    return () => cancelAnimationFrame(frame);
  }, [open, restoreFocus]);

  const focusHeading = useCallback(() => {
    if (heading.current) AccessibilityInfo.sendAccessibilityEvent(heading.current, 'focus');
  }, []);

  return { heading, restoreFocus, focusHeading };
}
