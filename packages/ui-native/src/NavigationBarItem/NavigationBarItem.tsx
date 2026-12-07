import { NavigationItem } from '../shared/NavigationItem';
import type { NavigationItemProps } from '../shared/NavigationItem';

export type NavigationBarItemProps = NavigationItemProps;

/**
 * 하단 내비게이션에서 아이콘과 라벨을 표시하는 항목이에요.
 */
export function NavigationBarItem(props: NavigationBarItemProps) {
  return <NavigationItem {...props} />;
}
