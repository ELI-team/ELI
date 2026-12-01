import { useEffect, useId, useRef, useState } from 'react';
import type { FocusEventHandler, KeyboardEventHandler, MouseEventHandler } from 'react';
import type { SelectProps } from './Select.types.js';

/* Select 동작에 필요한 공개 속성만 받아요. */
interface UseSelectOptions {
  disabled: boolean;
  defaultValue: SelectProps['defaultValue'];
  onBlur: SelectProps['onBlur'];
  onKeyDown: SelectProps['onKeyDown'];
  onValueChange: SelectProps['onValueChange'];
  options: SelectProps['options'];
  value: SelectProps['value'];
}

/* 선택 상태와 키보드·포커스 상호작용을 관리해요. */
export function useSelect({
  defaultValue,
  disabled,
  onBlur,
  onKeyDown,
  onValueChange,
  options,
  value,
}: UseSelectOptions) {
  /* 선택 상태 */
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [internalOpen, setIsOpen] = useState(false);
  const isOpen = !disabled && internalOpen;
  const selectedValue = value ?? internalValue;
  const selectedOption = options.find(option => option.value === selectedValue);

  /* 접근성 연결에 사용하는 ID */
  const generatedId = useId();
  const labelId = `${generatedId}-label`;
  const listboxId = `${generatedId}-listbox`;
  const valueId = `${generatedId}-value`;

  /* 옵션 목록과 선택 버튼의 포커스를 관리하는 참조 */
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const pendingFocus = useRef<{ frame: number; position: 'first' | 'last' } | null>(null);

  /* 늦게 실행된 초기 포커스가 다음 키 입력이나 닫기 동작을 덮어쓰지 않게 해요. */
  const cancelPendingFocus = () => {
    if (pendingFocus.current) cancelAnimationFrame(pendingFocus.current.frame);
    pendingFocus.current = null;
  };
  useEffect(() => {
    if (disabled) {
      cancelPendingFocus();
      setIsOpen(false);
    }
  }, [disabled]);
  useEffect(() => () => cancelPendingFocus(), []);

  /* 선택 버튼으로 목록을 열고 닫아요. */
  const handleTriggerClick: MouseEventHandler<HTMLButtonElement> = () => {
    cancelPendingFocus();
    if (!disabled) setIsOpen(current => !current);
  };

  /* 값을 반영한 뒤 목록을 닫고 선택 버튼으로 포커스를 돌려요. */
  const handleOptionClick = (nextValue: string) => {
    if (disabled || !options.some(option => option.value === nextValue && !option.disabled)) return;
    cancelPendingFocus();
    if (value === undefined) setInternalValue(nextValue);
    onValueChange?.(nextValue);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  /* 현재 Select 안에서 이동할 옵션을 찾아 포커스해요. */
  const focusOption = (position: 'first' | 'last' | 'next' | 'previous') => {
    const optionElements = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]:not(:disabled)') ?? [],
    );
    let focusedIndex = optionElements.indexOf(document.activeElement as HTMLButtonElement);
    // 첫 포커스가 아직 예약 중이면 그 위치를 기준으로 연속 방향키를 처리해요.
    if (focusedIndex === -1 && pendingFocus.current) {
      focusedIndex = pendingFocus.current.position === 'first' ? 0 : optionElements.length - 1;
    }
    cancelPendingFocus();
    if (optionElements.length === 0) return;
    const nextIndex =
      position === 'first'
        ? 0
        : position === 'last'
          ? optionElements.length - 1
          : position === 'next'
            ? Math.min(focusedIndex + 1, optionElements.length - 1)
            : Math.max(focusedIndex - 1, 0);

    optionElements[nextIndex]?.focus();
  };

  /* 목록을 연 다음 렌더링된 첫 번째 또는 마지막 옵션으로 이동해요. */
  const openAndFocus = (position: 'first' | 'last') => {
    if (disabled) return;
    if (isOpen) {
      focusOption(position);
      return;
    }

    setIsOpen(true);
    cancelPendingFocus();
    const frame = requestAnimationFrame(() => {
      if (pendingFocus.current?.frame !== frame) return;
      pendingFocus.current = null;
      focusOption(position);
    });
    pendingFocus.current = { frame, position };
  };

  /* Select의 방향키 이동과 닫기 동작을 처리해요. */
  const handleKeyDown: KeyboardEventHandler<HTMLDivElement> = event => {
    onKeyDown?.(event);
    if (event.defaultPrevented || disabled) return;

    if (event.key === 'Escape' && isOpen) {
      event.preventDefault();
      cancelPendingFocus();
      setIsOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (isOpen) focusOption('next');
      else openAndFocus('first');
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (isOpen) focusOption('previous');
      else openAndFocus('last');
    }

    if (event.key === 'Home' && isOpen) {
      event.preventDefault();
      focusOption('first');
    }

    if (event.key === 'End' && isOpen) {
      event.preventDefault();
      focusOption('last');
    }
  };

  /* Select 바깥으로 포커스가 이동하면 목록을 닫아요. */
  const handleBlur: FocusEventHandler<HTMLDivElement> = event => {
    onBlur?.(event);
    if (!event.currentTarget.contains(event.relatedTarget)) {
      cancelPendingFocus();
      setIsOpen(false);
    }
  };

  return {
    handleBlur,
    handleKeyDown,
    handleOptionClick,
    handleTriggerClick,
    isOpen,
    labelId,
    listboxId,
    menuRef,
    selectedOption,
    selectedValue,
    triggerRef,
    valueId,
  };
}
