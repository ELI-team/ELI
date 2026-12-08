import type { NavigationProps } from './navigation.types';
import { useControllableValue } from './useControllableValue';

type SelectionProps = {
  [Key in 'items' | 'value' | 'defaultValue' | 'onValueChange']: NavigationProps[Key];
};

export function useNavigationSelection({ items, value, defaultValue, onValueChange }: SelectionProps) {
  const [requested, setValue] = useControllableValue<string | undefined>(value, defaultValue ?? items[0]?.value, next => { if (next !== undefined) onValueChange?.(next); });
  const index = items.findIndex(item => item.value === requested);
  const activeIndex = index < 0 && value === undefined && items.length ? 0 : index;
  return { activeIndex, select: (next: number) => {
    const item = items[next];
    if (item && next !== activeIndex) setValue(item.value);
  } };
}
