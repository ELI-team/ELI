import { NavigationItem } from '../shared/NavigationItem';
import type { NavigationItemProps } from '../shared/NavigationItem';

export type NavigationBarGlassItemProps = NavigationItemProps;

/**
 * Glass 바에 표시하는 아이콘 전용 내비게이션 항목이에요.
 */
export function NavigationBarGlassItem(props: NavigationBarGlassItemProps) {
  return <NavigationItem {...props} glass />;
}
