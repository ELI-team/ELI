import { codegenNativeComponent } from 'react-native';
import type { ViewProps } from 'react-native';

// Codegen은 네이티브 View의 props를 확장하는 인터페이스를 읽어요.
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface NativeProps extends ViewProps {}

export default codegenNativeComponent<NativeProps>('EliGlassTarget');
