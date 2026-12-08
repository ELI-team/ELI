import type { ComponentRef, ReactNode, RefObject } from 'react';
import { Modal as NativeModal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { GestureResponderEvent, ViewProps } from 'react-native';
import { Button } from '../Button/Button';
import { Label } from '../shared/Label';
import { useControllableValue } from '../shared/useControllableValue';
import { useDialogFocus } from '../shared/useDialogFocus';
import { useEffectsPreferences } from '../shared/useEffectsPreferences';
import { tokens as t } from '../tokens/generated';

export type ModalProps = Omit<ViewProps, 'children'> & {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  title?: ReactNode;
  message?: ReactNode;
  subMessage?: ReactNode;
  positiveAction?: ReactNode;
  secondaryAction?: ReactNode;
  onPositiveAction?: (event: GestureResponderEvent) => void;
  onSecondaryAction?: (event: GestureResponderEvent) => void;
  returnFocusRef?: RefObject<ComponentRef<typeof View> | null>;
};

/**
 * 실행 확인이나 중요한 안내를 보여주는 모달이에요.
 */
export function Modal({ open, defaultOpen = true, onOpenChange, title = '제목', message = '내용을 작성합니다',
  subMessage, positiveAction = '버튼', secondaryAction = '버튼', onPositiveAction, onSecondaryAction,
  returnFocusRef, style, ...view }: ModalProps) {
  const [visible, setVisible] = useControllableValue(open, defaultOpen, onOpenChange);
  const { reduceMotion } = useEffectsPreferences();
  const { heading, focusHeading, restoreFocus } = useDialogFocus(visible, returnFocusRef);
  const close = () => setVisible(false);
  const action = (handler: ModalProps['onPositiveAction']) => (event: GestureResponderEvent) => {
    handler?.(event);
    if (!event.defaultPrevented) close();
  };
  return (
    <NativeModal transparent visible={visible} animationType={reduceMotion ? 'none' : 'fade'} onRequestClose={close} onShow={focusHeading} onDismiss={restoreFocus}>
      <View style={styles.overlay} accessibilityViewIsModal onAccessibilityEscape={close}>
        <Pressable accessible={false} importantForAccessibility="no" style={StyleSheet.absoluteFill} onPress={close} />
        <View {...view} style={[styles.panel, style]}>
          <View ref={heading} accessible collapsable={false} accessibilityRole="header">
            <Label style={styles.title}>{title}</Label>
          </View>
          {(message != null || subMessage != null) && <ScrollView bounces={false} style={styles.messages}>
            <Label kind="body" style={styles.message}>{message}</Label>
            <Label kind="body" style={styles.message}>{subMessage}</Label>
          </ScrollView>}
          <View style={styles.actions}>
            {secondaryAction != null && <Button color="neutral" icon={null} style={styles.button} onPress={action(onSecondaryAction)}>{secondaryAction}</Button>}
            {positiveAction != null && <Button icon={null} style={styles.button} onPress={action(onPositiveAction)}>{positiveAction}</Button>}
          </View>
        </View>
      </View>
    </NativeModal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: t['layout-scale-4'], backgroundColor: t['effect-dim'] },
  panel: { width: '100%', maxWidth: 343, maxHeight: '100%', gap: t['layout-scale-5'], padding: t['layout-scale-4'],
    paddingTop: t['layout-scale-5'], borderRadius: t['layout-scale-4'], backgroundColor: t['background-default'] },
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center' },
  messages: { flexGrow: 0, flexShrink: 1 },
  message: { textAlign: 'center' },
  actions: { flexDirection: 'row', gap: t['layout-scale-2'] },
  button: { flex: 1 },
});
