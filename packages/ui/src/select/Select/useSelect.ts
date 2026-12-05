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

type InitialFocus = 'first' | 'last' | 'selected';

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
  const pendingFocus = useRef<{ frame: number; position: InitialFocus } | null>(null);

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
  const focusOption = (position: InitialFocus | 'next' | 'previous') => {
    const optionElements = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="option"]:not(:disabled)') ?? [],
    );
    const initialIndex = (initial: InitialFocus) => {
      if (initial === 'last') return optionElements.length - 1;
      if (initial === 'selected') return Math.max(0, optionElements.findIndex(option => option.getAttribute('aria-selected') === 'true'));
      return 0;
    };
    const active = menuRef.current?.ownerDocument.activeElement;
    let focusedIndex = optionElements.findIndex(option => option === active);
    // 초기 포커스가 아직 예약 중이면 그 위치를 기준으로 연속 방향키를 처리해요.
    if (focusedIndex === -1 && pendingFocus.current) {
      focusedIndex = initialIndex(pendingFocus.current.position);
    }
    cancelPendingFocus();
    if (optionElements.length === 0) return;
    const nextIndex =
      position === 'next'
        ? Math.min(focusedIndex + 1, optionElements.length - 1)
        : position === 'previous'
          ? Math.max(focusedIndex - 1, 0)
          : initialIndex(position);

    const nextOption = optionElements[nextIndex];
    nextOption?.focus();
    return nextOption;
  };

  /* 목록이 렌더링된 뒤 키에 맞는 옵션으로 이동해요. */
  const openAndFocus = (position: InitialFocus) => {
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

  /* 키보드나 보조 기술로 열면 현재 선택을 바로 탐색할 수 있게 해요. */
  const handleTriggerClick: MouseEventHandler<HTMLButtonElement> = event => {
    if (disabled) return;
    if (!isOpen && event.detail === 0) {
      openAndFocus('selected');
      return;
    }
    cancelPendingFocus();
    setIsOpen(!isOpen);
  };

  /* Select의 방향키 이동과 닫기 동작을 처리해요. */
  const handleKeyDown: KeyboardEventHandler<HTMLDivElement> = event => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.nativeEvent.isComposing || disabled) return;

    // 열기 직후 아직 트리거에 포커스가 있어도 연속 입력은 예정된 옵션에 적용해요.
    if (isOpen && event.target === triggerRef.current && pendingFocus.current && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      focusOption(pendingFocus.current.position)?.click();
      return;
    }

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
