import { Choice } from '../shared/Choice';
import type { ChoiceProps } from '../shared/Choice';

export type RadioProps = ChoiceProps;

/**
 * 여러 선택지에서 하나를 골라요. 그룹의 선택값은 앱에서 제어해요.
 */
export function Radio(props: RadioProps) {
  return <Choice {...props} kind="radio" />;
}
