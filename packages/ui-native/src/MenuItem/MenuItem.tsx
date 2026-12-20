import type { ComponentRef, ReactNode, Ref } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';
import type { PressableProps } from 'react-native';
import { Label } from '../shared/Label';
import { useMenuItemMotion } from './useMenuItemMotion';
import { tokens as t } from '../tokens/generated';

export type MenuItemProps = Omit<PressableProps, 'children'> & {
  ref?: Ref<ComponentRef<typeof Pressable>> | undefined;
  /** 한 줄의 메뉴 이름이에요. 기본값은 선택이에요. */
  children?: ReactNode;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  /** 단축키의 표시만 제공해요. 실제 키 동작은 앱에서 연결해요. */
  shortcut?: ReactNode;
};

/**
 * 메뉴 한 항목을 표시하고 누를 때 라벨과 아이콘의 크기를 함께 변경해요.
 */
export function MenuItem({ children = '선택', leftIcon, rightIcon, shortcut, disabled, onPressIn, onPressOut, style, ref, ...pressable }: MenuItemProps) {
  const { scale, animate } = useMenuItemMotion(disabled);
  return (
    <Pressable {...pressable} ref={ref} accessibilityRole={pressable.accessibilityRole ?? 'button'}
      accessibilityState={{ ...pressable.accessibilityState, disabled }} disabled={disabled}
      onPressIn={event => { animate(true); onPressIn?.(event); }}
      onPressOut={event => { animate(false); onPressOut?.(event); }}
      style={state => [styles.root, state.pressed && styles.pressed, typeof style === 'function' ? style(state) : style]}>
      {leftIcon != null && <Animated.View style={[styles.leftIcon, { transform: [{ scale }] }]}>
        <Label style={{ color: t['foreground-default'] }}>{leftIcon}</Label>
      </Animated.View>}
      <Animated.View style={[styles.text, { transform: [{ scale }], transformOrigin: 'left center' }]}>
        <Label kind="body" numberOfLines={1} style={{ color: t[disabled ? 'foreground-disabled' : 'foreground-strong'] }}>{children}</Label>
      </Animated.View>
      {shortcut != null && <Label kind="medium" style={{ color: t['foreground-subtle'] }}>{shortcut}</Label>}
      {rightIcon != null && <Animated.View style={[styles.rightIcon, { transform: [{ scale }] }]}>
        <Label style={{ color: t['foreground-subtle'] }}>{rightIcon}</Label>
      </Animated.View>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', minHeight: 54, paddingHorizontal: t['layout-scale-5'], gap: t['layout-scale-2'],
    backgroundColor: t['background-default'], alignItems: 'center', flexDirection: 'row' },
  text: { flex: 1, minWidth: 0 },
  leftIcon: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  rightIcon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: t['background-interaction-neutral-pressed'] },
});
