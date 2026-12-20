import { Pressable, StyleSheet, View } from 'react-native';
import type { PressableProps } from 'react-native';
import { Label } from '../shared/Label';
import { useControllableValue } from '../shared/useControllableValue';
import { tokens as t } from '../tokens/generated';

export type TabProps = Omit<PressableProps, 'children'> & {
  /** 탭 이름이에요. 기본값은 탭 이름이에요. */
  label?: string;
  /** 앱에서 선택 여부를 제어해요. */
  active?: boolean;
  /** 비제어 방식의 초기 상태예요. 기본값은 true예요. */
  defaultActive?: boolean;
  onActiveChange?: (active: boolean) => void;
};

/**
 * 같은 화면 안의 콘텐츠를 전환하는 탭이에요. 연결된 화면은 앱이 관리해요.
 */
export function Tab({ label = '탭 이름', active, defaultActive = true, onActiveChange, disabled, onPress, style, ...pressable }: TabProps) {
  const [selected, setSelected] = useControllableValue(active, defaultActive, onActiveChange);
  return (
    <Pressable {...pressable} accessibilityRole="tab" accessibilityLabel={pressable.accessibilityLabel ?? label}
      accessibilityState={{ ...pressable.accessibilityState, selected, disabled }} disabled={disabled}
      onPress={event => { onPress?.(event); if (!event.defaultPrevented) setSelected(!selected); }}
      style={state => [styles.root, state.pressed && styles.pressed, typeof style === 'function' ? style(state) : style]}>
      <Label numberOfLines={1} style={{ color: t[selected ? 'foreground-strong' : 'foreground-subtle'] }}>{label}</Label>
      <View pointerEvents="none" style={[styles.line, { height: selected ? 2 : 1,
        backgroundColor: t[selected ? 'border-default' : 'border-subtle'] }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { minWidth: 0, maxWidth: '100%', minHeight: 48, paddingHorizontal: t['layout-scale-4'], alignItems: 'center', justifyContent: 'center',
    alignSelf: 'flex-start', overflow: 'hidden' },
  line: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  pressed: { backgroundColor: t['background-interaction-neutral-pressed'] },
});
