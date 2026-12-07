import { useId } from 'react';
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { ViewProps } from 'react-native';
import { Glyph } from '../shared/Glyph';
import { Label } from '../shared/Label';
import { useControllableValue } from '../shared/useControllableValue';
import { useDialogFocus } from '../shared/useDialogFocus';
import { useSelectOverlay } from './useSelectOverlay';
import { tokens as t } from '../tokens/generated';

export interface SelectOption { value: string; label: ReactNode; disabled?: boolean }
export type SelectProps = Omit<ViewProps, 'children'> & {
  label?: ReactNode;
  placeholder?: ReactNode;
  options: readonly SelectOption[];
  disabled?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

/**
 * 목록에서 활성 선택지 하나를 고르는 필드예요.
 */
export function Select({ label = '라벨', placeholder = '선택해주세요.', options, disabled, value, defaultValue,
  onValueChange, style, ...view }: SelectProps) {
  const [selected, select] = useControllableValue<string | undefined>(value, defaultValue, next => { if (next !== undefined) onValueChange?.(next); });
  const { trigger, position, close, toggle } = useSelectOverlay(disabled);
  const id = useId();
  const expanded = position !== null && !disabled;
  const { heading, focusHeading, restoreFocus } = useDialogFocus(expanded, trigger);
  const option = options.find(item => item.value === selected);
  const displayedLabel = option?.label ?? placeholder;
  const firstActive = options.find(item => !item.disabled && item.value === selected) ?? options.find(item => !item.disabled);
  return (
    <View {...view} style={[styles.root, style]}>
      <Label kind="medium" nativeID={id}>{label}</Label>
      <View>
        <Pressable ref={trigger} nativeID={`${id}-trigger`} disabled={disabled} accessibilityRole="combobox"
          accessibilityLabel={view.accessibilityLabel ?? (typeof label === 'string' ? label : undefined)}
          accessibilityValue={typeof displayedLabel === 'string' ? { text: displayedLabel } : undefined}
          accessibilityState={{ expanded, disabled }} onPress={toggle}
          style={[styles.trigger, { borderColor: t[expanded ? 'border-interaction-focused' : 'border-interaction-default'],
            backgroundColor: t[disabled ? 'background-interaction-neutral-disabled' : 'background-default'] }]}>
          <Label kind="body" numberOfLines={1} style={styles.value}>{displayedLabel}</Label>
          <View style={{ transform: [{ rotate: expanded ? '180deg' : '0deg' }] }}>
            <Glyph kind="chevron" color={t['foreground-subtle']} />
          </View>
        </Pressable>
      </View>
      <Modal transparent statusBarTranslucent navigationBarTranslucent visible={expanded} onRequestClose={close}
        onShow={focusHeading} onDismiss={restoreFocus}>
        {position && (
          <View style={styles.overlay} accessibilityViewIsModal onAccessibilityEscape={close}>
            <Pressable accessible={false} importantForAccessibility="no" style={StyleSheet.absoluteFill} onPress={close} />
            <ScrollView nestedScrollEnabled keyboardShouldPersistTaps="handled" style={[styles.options, position]}>
              {options.map(item => (
                <Pressable key={item.value} ref={item === firstActive ? heading : undefined}
                  accessibilityRole="radio" accessibilityState={{ checked: selected === item.value, disabled: item.disabled }}
                  disabled={item.disabled} style={({ pressed }) => [styles.option, pressed && styles.pressed]}
                  onPress={() => { select(item.value); close(); }}>
                  <Label kind="body" numberOfLines={1} style={item.disabled && styles.disabled}>{item.label}</Label>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: 332, maxWidth: '100%', gap: t['layout-scale-2'] },
  overlay: { flex: 1 },
  trigger: { minHeight: 54, flexDirection: 'row', alignItems: 'center', paddingHorizontal: t['layout-scale-5'], gap: 10,
    borderWidth: 1, borderRadius: t['layout-scale-2'] },
  value: { flex: 1 },
  options: { position: 'absolute',
    borderRadius: t['layout-scale-2'], backgroundColor: t['background-default'],
    boxShadow: [{ offsetX: 0, offsetY: 2, blurRadius: 8, color: t['effect-shadow'] }] },
  option: { minHeight: 54, justifyContent: 'center', paddingHorizontal: t['layout-scale-5'] },
  pressed: { backgroundColor: t['background-interaction-neutral-pressed'] },
  disabled: { color: t['foreground-disabled'] },
});
