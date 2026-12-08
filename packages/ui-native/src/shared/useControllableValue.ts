import { useState } from 'react';

/** 제어 값은 앱이 소유하며 사용자 조작에서만 콜백을 실행해요. */
export function useControllableValue<T>(value: T | undefined, initial: T, onChange?: (next: T) => void) {
  const [local, setLocal] = useState(initial);
  const current = value === undefined ? local : value;
  const update = (next: T) => {
    if (value === undefined) setLocal(next);
    onChange?.(next);
  };
  return [current, update] as const;
}
