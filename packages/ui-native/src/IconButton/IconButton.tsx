import { Action } from '../shared/Action';
import type { ActionProps } from '../shared/Action';

export type IconButtonProps = Omit<ActionProps, 'children' | 'iconOnly' | 'variant'> & {
  variant?: 'solid' | 'outline';
  accessibilityLabel: string;
};

/**
 * 아이콘 하나로 동작을 표시하고 accessibilityLabel로 동작을 설명해요.
 */
export function IconButton(props: IconButtonProps) {
  return <Action {...props} iconOnly />;
}
