import { Choice } from '../shared/Choice';
import type { ChoiceProps } from '../shared/Choice';

export type CheckboxProps = ChoiceProps;

/**
 * 동의처럼 여러 선택지 중 개별 값을 선택하거나 해제해요.
 */
export function Checkbox(props: CheckboxProps) {
  return <Choice {...props} kind="checkbox" />;
}
