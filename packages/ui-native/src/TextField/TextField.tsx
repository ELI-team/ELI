import { Input } from '../shared/Input';
import type { InputProps } from '../shared/Input';

export type TextFieldProps = InputProps;

/**
 * 한 줄을 입력하고 오른쪽 버튼으로 현재 값을 지워요.
 */
export function TextField(props: TextFieldProps) {
  return <Input {...props} multiline={false} />;
}
