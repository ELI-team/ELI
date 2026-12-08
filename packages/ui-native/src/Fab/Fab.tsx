import type { ComponentRef, ReactNode, Ref } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import type { PressableProps } from 'react-native';
import { Glyph } from '../shared/Glyph';
import { Label } from '../shared/Label';
import { tokens as t } from '../tokens/generated';

export type FabProps = Omit<PressableProps, 'children'> & {
  ref?: Ref<ComponentRef<typeof Pressable>>;
  label?: string;
  icon?: ReactNode | null;
  expandedIcon?: ReactNode | null;
  expanded?: boolean;
  showLabel?: boolean;
};

/**
 * 화면의 주요 실행 동작을 제공하는 플로팅 버튼이에요.
 */
export function Fab({ label = '버튼', icon, expandedIcon, expanded = false, showLabel = true, style, ...props }: FabProps) {
  const displayedIcon = expanded ? expandedIcon : icon;
  return (
    <Pressable {...props} accessibilityRole="button" accessibilityLabel={props.accessibilityLabel ?? label}
      accessibilityState={{ ...props.accessibilityState, disabled: props.disabled, expanded: props.accessibilityState?.expanded }}
      style={state => [styles.root, { backgroundColor: t[props.disabled ? 'background-interaction-brand-disabled'
        : state.pressed ? 'background-interaction-brand-pressed' : 'background-interaction-brand-default'] },
        typeof style === 'function' ? style(state) : style]}>
      {displayedIcon === undefined
        ? <Glyph kind={expanded ? 'close' : 'plus'} color={t['foreground-inverse']} size={24} />
        : <Label style={styles.text}>{displayedIcon}</Label>}
      {!expanded && showLabel && <Label style={styles.text}>{label}</Label>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { minWidth: 56, minHeight: 56, paddingHorizontal: t['layout-scale-4'], borderRadius: t['layout-scale-2'], flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center', gap: t['layout-scale-1'],
    boxShadow: [{ offsetX: 0, offsetY: 4, blurRadius: 16, color: t['effect-fab'] }] },
  text: { color: t['foreground-inverse'] },
});
