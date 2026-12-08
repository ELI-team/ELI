import { useId, useState } from 'react';
import type { ComponentRef, ReactNode, Ref } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import type { StyleProp, TextInputProps, ViewStyle } from 'react-native';
import { tokens as t } from '../tokens/generated';
import { Glyph } from './Glyph';
import { Label } from './Label';
import { useControllableValue } from './useControllableValue';

export type InputProps = Omit<TextInputProps, 'style' | 'multiline'> & {
  label?: ReactNode;
  disabled?: boolean;
  state?: 'default' | 'error' | 'success' | 'disabled';
  style?: StyleProp<ViewStyle>;
  inputStyle?: TextInputProps['style'];
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

export function Input({ label = '라벨', placeholder = '내용을 입력하세요', value, defaultValue = '', onChangeText, onFocus, onBlur,
  disabled, editable, state = 'default', style, inputStyle, ref, multiline, ...props }:
InputProps & { multiline: boolean }) {
  const [text, setText] = useControllableValue(value, defaultValue, onChangeText);
  const [focused, setFocused] = useState(false);
  const id = useId();
  const inactive = disabled || state === 'disabled' || editable === false;
  const outline = inactive ? 'disabled' : state === 'error' || state === 'success' ? state : focused ? 'focused' : 'default';
  const stringLabel = typeof label === 'string' ? label : undefined;
  return (
    <View style={[styles.root, style]}>
      <Label nativeID={id} kind="medium">{label}</Label>
      <View style={[styles.surface, { borderColor: t[`border-interaction-${outline}`], backgroundColor: inactive ? t['background-interaction-neutral-disabled'] : t['background-default'] },
        multiline && styles.multiline]}>
        <TextInput {...props} ref={ref} multiline={multiline}
          accessibilityLabel={props.accessibilityLabel ?? (Platform.OS === 'android' ? undefined : stringLabel)}
          accessibilityLabelledBy={props.accessibilityLabelledBy ?? (Platform.OS === 'android' && stringLabel && !props.accessibilityLabel ? id : undefined)}
          accessibilityState={{ ...props.accessibilityState, disabled: inactive }}
          editable={!inactive} value={text} onChangeText={setText} placeholder={placeholder}
          placeholderTextColor={props.placeholderTextColor ?? t[inactive ? 'foreground-subtle' : focused ? 'foreground-strong' : 'foreground-disabled']}
          onFocus={event => { setFocused(true); onFocus?.(event); }}
          onBlur={event => { setFocused(false); onBlur?.(event); }}
          style={[styles.input, multiline && styles.multilineInput, inactive && styles.disabled, inputStyle]} />
        {!multiline && !inactive && text.length > 0 && (
          <Pressable accessibilityRole="button" accessibilityLabel="입력 지우기" hitSlop={12} onPress={() => setText('')}>
            <Glyph kind="close" size={14} color={t['foreground-subtle']} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: 323, maxWidth: '100%', gap: t['layout-scale-2'] },
  surface: { flexDirection: 'row', alignItems: 'center', minHeight: 54, borderWidth: 1, borderRadius: t['layout-scale-2'], paddingHorizontal: t['layout-scale-5'], gap: 10 },
  multiline: { alignItems: 'flex-start', minHeight: 129, paddingVertical: t['layout-scale-4'] },
  input: { flexGrow: 1, flexShrink: 1, minWidth: 0, alignSelf: 'stretch', padding: 0,
    fontSize: t['font-size-body-01'], color: t['foreground-default'] },
  multilineInput: { textAlignVertical: 'top', minHeight: 96 },
  disabled: { color: t['foreground-subtle'] },
});
