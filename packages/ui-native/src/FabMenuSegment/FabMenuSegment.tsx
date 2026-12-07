import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import type { PressableProps } from 'react-native';
import { Label } from '../shared/Label';
import { tokens as t } from '../tokens/generated';

export type FabMenuSegmentProps = Omit<PressableProps, 'children'> & {
  label: string;
  icon?: ReactNode | null;
};

/**
 * FAB 메뉴에서 개별 실행 동작을 제공해요.
 */
export function FabMenuSegment({ label, icon, style, ...props }: FabMenuSegmentProps) {
  return <Pressable {...props} accessibilityRole="button" accessibilityLabel={props.accessibilityLabel ?? label}
    accessibilityState={{ ...props.accessibilityState, disabled: props.disabled }} style={state => [styles.root,
      state.pressed && { backgroundColor: t['background-interaction-neutral-pressed'] },
      typeof style === 'function' ? style(state) : style]}>
    <Label numberOfLines={1} style={props.disabled ? styles.disabled : styles.label}>{label}</Label>
    <Label>{icon}</Label>
  </Pressable>;
}

const styles = StyleSheet.create({
  root: { minHeight: 56, paddingHorizontal: t['layout-scale-4'], borderRadius: t['layout-scale-2'], flexDirection: 'row',
    alignItems: 'center', justifyContent: 'flex-end', gap: t['layout-scale-1'], backgroundColor: t['background-default'] },
  label: { maxWidth: 160 },
  disabled: { maxWidth: 160, color: t['foreground-disabled'] },
});
