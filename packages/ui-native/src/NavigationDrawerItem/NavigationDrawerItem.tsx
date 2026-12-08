import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { PressableProps } from 'react-native';
import { Label } from '../shared/Label';
import { Glyph } from '../shared/Glyph';
import { useControllableValue } from '../shared/useControllableValue';
import { tokens as t } from '../tokens/generated';

export type NavigationDrawerItemProps = Omit<PressableProps, 'children'> & {
  label?: string;
  variant?: 'main-menu' | 'sub-menu';
  active?: boolean;
  outlinedIcon?: ReactNode;
  filledIcon?: ReactNode;
  expandable?: boolean;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  subItems?: ReactNode;
};

/**
 * Drawer의 주 메뉴나 하위 메뉴를 표시해요.
 */
export function NavigationDrawerItem({ label = '메뉴', variant = 'main-menu', active, outlinedIcon, filledIcon, expandable,
  expanded, defaultExpanded = false, onExpandedChange, subItems, onPress, style, ...props }: NavigationDrawerItemProps) {
  const [open, setOpen] = useControllableValue(expanded, defaultExpanded, onExpandedChange);
  const nested = expandable ?? subItems != null;
  return (
    <>
      <Pressable {...props} accessibilityRole="button" accessibilityLabel={props.accessibilityLabel ?? label}
        accessibilityState={{ selected: active, expanded: nested ? open : undefined, disabled: props.disabled }}
        style={state => [styles.row, variant === 'sub-menu' && styles.sub,
          (state.pressed || active) && { backgroundColor: t[state.pressed ? 'background-interaction-neutral-pressed' : 'background-subtle'] },
          typeof style === 'function' ? style(state) : style]}
        onPress={event => {
          if (nested) setOpen(!open);
          else onPress?.(event);
        }}>
        <Label>{active ? filledIcon ?? outlinedIcon : outlinedIcon}</Label>
        <Label kind="medium" numberOfLines={1} style={styles.text}>{label}</Label>
        {nested && <View style={{ transform: [{ rotate: open ? '180deg' : '0deg' }] }}>
          <Glyph kind="chevron" color={t['foreground-subtle']} />
        </View>}
      </Pressable>
      {nested && open ? subItems : null}
    </>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 56, paddingHorizontal: t['layout-scale-4'], gap: t['layout-scale-2'], flexDirection: 'row', alignItems: 'center' },
  sub: { paddingStart: t['layout-scale-8'] },
  text: { flex: 1 },
});
