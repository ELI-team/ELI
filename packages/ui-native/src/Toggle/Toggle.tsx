import { Choice } from '../shared/Choice';
import type { ChoiceProps } from '../shared/Choice';

export type ToggleProps = ChoiceProps;

/**
 * 설정을 켜거나 끄는 즉시 반영 동작에 사용해요.
 */
export function Toggle(props: ToggleProps) {
  return <Choice {...props} kind="switch" />;
}
