import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { FocusEventHandler, KeyboardEventHandler } from 'react';
import type { FabMenuProps } from './FabMenu.types.js';

interface UseFabMenuOptions {
  defaultExpanded: boolean;
  expanded: boolean | undefined;
  onExpandedChange: ((expanded: boolean) => void) | undefined;
  onKeyDown: FabMenuProps['onKeyDown'];
  triggerId: string;
}

/** FAB Menu의 열림 상태와 닫힐 때의 포커스 복귀를 관리해요. */
export function useFabMenu({
  defaultExpanded,
  expanded,
  onExpandedChange,
  onKeyDown,
  triggerId,
}: UseFabMenuOptions) {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const isControlled = expanded !== undefined;
  const isExpanded = isControlled ? expanded : internalExpanded;
  const menuRef = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);

  const setExpanded = useCallback((nextExpanded: boolean) => {
    if (!isControlled) setInternalExpanded(nextExpanded);
    onExpandedChange?.(nextExpanded);
  }, [isControlled, onExpandedChange]);

  const toggleExpanded = useCallback(() => {
    setExpanded(!isExpanded);
  }, [isExpanded, setExpanded]);

  const closeMenu = useCallback(() => {
    const menu = menuRef.current;
    restoreFocus.current = menu?.contains(menu.ownerDocument.activeElement) ?? false;
    setExpanded(false);
  }, [setExpanded]);

  // 제어 모드에서는 실제로 닫힌 뒤 포커스를 복원하고, 소비 앱이 옮긴 포커스를 존중해요.
  useLayoutEffect(() => {
    if (isExpanded || !restoreFocus.current) return;
    restoreFocus.current = false;
    const menu = menuRef.current;
    if (!menu) return;
    const doc = menu.ownerDocument;
    if (doc.activeElement === doc.body || menu.contains(doc.activeElement)) {
      doc.getElementById(triggerId)?.focus({ preventScroll: true });
    }
  }, [isExpanded, triggerId]);

  const handleMenuBlur: FocusEventHandler<HTMLDivElement> = event => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) restoreFocus.current = false;
  };

  const handleKeyDown: KeyboardEventHandler<HTMLDivElement> = event => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing || !isExpanded || event.key !== 'Escape') return;
    event.preventDefault();
    closeMenu();
  };

  return { closeMenu, handleKeyDown, handleMenuBlur, isExpanded, menuRef, toggleExpanded };
}
