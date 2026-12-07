import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { PressableProps } from 'react-native';
import { tokens as t } from '../tokens/generated';
import { Label } from './Label';

export type NavigationItemProps = Omit<PressableProps, 'children'> & {
  label: string;
  outlinedIcon: ReactNode;
  filledIcon: ReactNode;
  active?: boolean;
};

export function NavigationItem({ label, outlinedIcon, filledIcon, active = false, glass = false, style, ...props }:
NavigationItemProps & { glass?: boolean }) {
  // Glass 위에서는 채움으로 선택 상태를 구분하고 두 상태 모두 대비를 확보해요.
  const color = t[glass || active ? 'foreground-strong' : 'foreground-subtle'];
  return (
    <Pressable {...props} accessibilityRole="tab" accessibilityLabel={props.accessibilityLabel ?? label}
      accessibilityState={{ ...props.accessibilityState, selected: active, disabled: props.disabled }}
      style={state => [styles.root, glass ? styles.glass : styles.standard,
        state.pressed && !glass && { backgroundColor: t['background-interaction-neutral-pressed'] },
        typeof style === 'function' ? style(state) : style]}>
      <View accessible={false} importantForAccessibility="no-hide-descendants" style={glass ? styles.glassIcon : styles.icon}>
        <Label style={{ color }}>{active ? filledIcon : outlinedIcon}</Label>
      </View>
      {!glass && <Label kind="small" style={{ color, maxWidth: '100%' }} numberOfLines={1}>{label}</Label>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: t['layout-scale-2'] },
  glass: { width: 72, minHeight: 48, borderRadius: t['layout-scale-999'] },
  standard: { width: 72, minHeight: 64 },
  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  glassIcon: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
});
