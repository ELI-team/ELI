import type { ComponentRef, ReactNode, Ref } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import type { PressableProps } from 'react-native';
import { tokens as t } from '../tokens/generated';
import { Glyph } from './Glyph';
import { Label } from './Label';

export type ActionProps = Omit<PressableProps, 'children'> & {
  ref?: Ref<ComponentRef<typeof Pressable>>;
  children?: ReactNode;
  icon?: ReactNode;
  color?: 'brand' | 'neutral';
  size?: 'large' | 'medium';
  variant?: 'solid' | 'outline' | 'ghost';
  iconOnly?: boolean;
};

export function Action({ children, icon, color = 'brand', size = 'large', variant = 'solid', iconOnly,
  disabled, style, ...props }: ActionProps) {
  const filled = variant === 'solid';
  const brand = color === 'brand';
  const large = size === 'large';
  const foreground = disabled
    ? brand ? t[filled ? 'foreground-inverse-disabled' : 'foreground-brand-disabled'] : t['foreground-disabled']
    : brand ? t[filled ? 'foreground-inverse' : 'foreground-brand'] : t['foreground-default'];
  return (
    <Pressable {...props} accessibilityRole="button" accessibilityState={{ ...props.accessibilityState, disabled }}
      disabled={disabled} hitSlop={props.hitSlop ?? (large ? 0 : 4)}
      style={state => {
        const phase = disabled ? 'disabled' : state.pressed ? 'pressed' : 'default';
        return [
          styles.root,
          { minHeight: large ? 48 : 40, minWidth: iconOnly ? (large ? 48 : 40) : 0,
            paddingHorizontal: iconOnly ? 0 : t[large ? 'layout-scale-4' : 'layout-scale-3'],
            backgroundColor: filled ? t[`background-interaction-${color}-${phase}`]
              : state.pressed && !disabled ? t[brand ? 'background-interaction-brand-pressed-alpha' : 'background-interaction-neutral-pressed']
                : variant === 'outline' ? t['background-default'] : 'transparent',
            borderWidth: variant === 'outline' ? 1 : 0,
            borderColor: brand ? t[disabled ? 'border-brand-disabled' : 'border-brand'] : t['border-subtle'],
          },
          typeof style === 'function' ? style(state) : style,
        ];
      }}>
      {icon === undefined ? <Glyph kind="plus" size={large ? 24 : 20} color={foreground} /> : <Label style={{ color: foreground }}>{icon}</Label>}
      {!iconOnly && <Label style={{ color: foreground }}>{children}</Label>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: t['layout-scale-1'], borderRadius: t['layout-scale-2'] },
});
