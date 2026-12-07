import { Input } from '../shared/Input';
import type { InputProps } from '../shared/Input';

export type TextAreaProps = InputProps;

/**
 * 여러 줄의 내용을 입력하는 필드예요.
 */
export function TextArea(props: TextAreaProps) {
  return <Input {...props} multiline />;
}
