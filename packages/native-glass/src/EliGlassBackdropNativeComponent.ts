import { codegenNativeComponent } from 'react-native';
import type { CodegenTypes, ViewProps } from 'react-native';

export interface NativeProps extends ViewProps {
  targetTag?: CodegenTypes.Int32;
  radius?: CodegenTypes.Float;
  onReadyChange?: CodegenTypes.DirectEventHandler<Readonly<{ ready: boolean }>>;
}

export default codegenNativeComponent<NativeProps>('EliGlassBackdrop');
