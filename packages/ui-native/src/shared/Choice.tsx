import { Pressable, StyleSheet, View } from 'react-native';
import type { PressableProps } from 'react-native';
import { tokens as t } from '../tokens/generated';
import { Glyph } from './Glyph';
import { useControllableValue } from './useControllableValue';

export type ChoiceProps = Omit<PressableProps, 'children'> & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  accessibilityLabel: string;
};

export function Choice({ kind, checked, defaultChecked = false, onCheckedChange, disabled, onPress, style, ...props }:
ChoiceProps & { kind: 'radio' | 'checkbox' | 'switch' }) {
  const [selected, setSelected] = useControllableValue(checked, defaultChecked, onCheckedChange);
  const radio = kind === 'radio';
  const toggle = kind === 'switch';
  const brand = t[disabled ? 'background-interaction-brand-disabled' : 'background-interaction-brand-default'];
  return (
    <Pressable {...props} accessibilityRole={kind} accessibilityState={{ ...props.accessibilityState, checked: selected, disabled }}
      disabled={disabled} hitSlop={props.hitSlop ?? 12}
      onPress={event => {
        onPress?.(event);
        if (!event.defaultPrevented && (!radio || !selected)) setSelected(!selected);
      }}
      style={state => [styles.root, toggle ? styles.toggle : radio ? styles.radio : styles.check,
        { borderColor: selected ? brand : t[disabled ? 'border-interaction-disabled' : 'border-interaction-default'],
          backgroundColor: toggle
            ? selected ? brand : t['background-strong']
            : selected && !radio ? brand : t['background-default'], opacity: state.pressed ? 0.85 : 1 },
        typeof style === 'function' ? style(state) : style]}>
      {toggle ? <View style={[styles.thumb, { alignSelf: selected ? 'flex-end' : 'flex-start' }]} />
        : selected && (radio ? <View style={[styles.dot, { backgroundColor: brand }]} /> : <Glyph kind="check" color={t['foreground-inverse']} />)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  check: { borderRadius: t['layout-scale-1'] },
  radio: { borderRadius: t['layout-scale-999'] },
  toggle: { width: 44, borderWidth: 0, borderRadius: t['layout-scale-999'], paddingHorizontal: t['layout-scale-1'] },
  dot: { width: 12, height: 12, borderRadius: t['layout-scale-999'] },
  thumb: { width: 16, height: 16, borderRadius: t['layout-scale-999'], backgroundColor: t['foreground-inverse'] },
});
