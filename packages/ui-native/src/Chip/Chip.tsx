import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { PressableProps, ViewProps } from 'react-native';
import { Glyph } from '../shared/Glyph';
import { Label } from '../shared/Label';
import { tokens as t } from '../tokens/generated';

type ChipButtonProps = Omit<PressableProps, 'children'>;
export type ChipOption = { label: string; value: string };
export type ChipVariant = 'selectable' | 'filter' | 'removable';
export type ChipProps =
  | (ChipButtonProps & {
    variant?: 'selectable';
    children: ReactNode;
    /** 선택 상태는 앱에서 갱신해요. */
    selected?: boolean;
    onSelectedChange?: (selected: boolean) => void;
  })
  | (ChipButtonProps & {
    variant: 'filter';
    /** 선택값이 없을 때 표시할 필터 이름이에요. */
    label: string;
    options: readonly ChipOption[];
    selectedValues?: readonly string[];
  })
  | (Omit<ViewProps, 'children'> & {
    variant: 'removable';
    children: ReactNode;
    disabled?: boolean;
    onPress?: PressableProps['onPress'];
    /** X 버튼으로 해당 항목을 제거해요. */
    onRemove: NonNullable<PressableProps['onPress']>;
    removeLabel?: string;
  });

const colorFor = (selected: boolean) => t[selected ? 'foreground-brand' : 'foreground-default'];
const surface = (selected: boolean) => ({
  borderColor: t[selected ? 'border-brand' : 'border-interaction-default'],
  backgroundColor: t[selected ? 'background-subtle' : 'background-default'],
});

/**
 * 선택·필터·삭제에 맞는 칩을 표시해요. 필터 화면과 목록 상태는 앱이 연결해요.
 */
export function Chip(props: ChipProps) {
  if (props.variant === 'removable') {
    const { variant: _variant, children, disabled, onPress, onRemove, removeLabel = '삭제', style, ...view } = props;
    void _variant;
    const label = <Label numberOfLines={1} style={styles.label}>{children}</Label>;
    return (
      <View {...view} style={[styles.root, styles.special, surface(false), style]}>
        {onPress ? <Pressable disabled={disabled} accessibilityRole="button" accessibilityState={{ disabled }}
          style={styles.body} onPress={onPress}>{label}</Pressable> : <View style={styles.body}>{label}</View>}
        <Pressable accessibilityRole="button" accessibilityLabel={removeLabel} accessibilityState={{ disabled }}
          disabled={disabled} hitSlop={8} style={styles.icon}
          onPress={event => { event.stopPropagation(); onRemove(event); }}>
          <Glyph kind="close" color={t['foreground-subtle']} size={24} />
        </Pressable>
      </View>
    );
  }
  if (props.variant === 'filter') {
    const { variant: _variant, label, options, selectedValues = [], style, disabled, ...pressable } = props;
    void _variant;
    const values = new Set(selectedValues);
    const matches = options.filter(option => values.has(option.value));
    const selected = matches.length > 0;
    const color = colorFor(selected);
    return (
      <Pressable {...pressable} disabled={disabled} accessibilityRole="button"
        accessibilityState={{ ...pressable.accessibilityState, selected, disabled }}
        style={state => [styles.root, styles.special, surface(selected), typeof style === 'function' ? style(state) : style]}>
        <Label numberOfLines={1} style={[styles.label, { color }]}>{matches[0]?.label ?? label}</Label>
        {matches.length > 1 && <Label style={{ color }}>{`외 ${matches.length - 1}`}</Label>}
        <View style={styles.icon}><Glyph kind="chevron" size={24} color={selected ? color : t['foreground-subtle']} /></View>
      </Pressable>
    );
  }
  const { variant: _variant, children, selected = false, onSelectedChange, onPress, disabled, style, ...pressable } = props;
  void _variant;
  return (
    <Pressable {...pressable} accessibilityRole="button" accessibilityState={{ ...pressable.accessibilityState, selected, disabled }}
      disabled={disabled}
      onPress={event => { onPress?.(event); if (!event.defaultPrevented) onSelectedChange?.(!selected); }}
      style={state => [styles.root, surface(selected), typeof style === 'function' ? style(state) : style]}>
      <Label numberOfLines={1} style={[styles.label, { color: colorFor(selected) }]}>{children}</Label>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { minWidth: 0, maxWidth: 160, alignSelf: 'flex-start', minHeight: 48, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: t['layout-scale-2'], paddingHorizontal: t['layout-scale-4'],
    borderWidth: 1, borderRadius: t['layout-scale-2'], flexShrink: 1 },
  special: { maxWidth: 180 },
  label: { minWidth: 0, flexShrink: 1, color: t['foreground-default'] },
  body: { minWidth: 0, flexShrink: 1, justifyContent: 'center' },
  icon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
});
