import { Action } from '../shared/Action';
import type { ActionProps } from '../shared/Action';

export type ButtonProps = Omit<ActionProps, 'iconOnly'>;

/**
 * 저장·확인처럼 텍스트로 행동을 설명하는 버튼이에요.
 * 동작은 onPress에 연결하고 아이콘을 숨기려면 icon에 null을 전달해요.
 */
export function Button({ children = '버튼', ...props }: ButtonProps) {
  return <Action {...props}>{children}</Action>;
}
