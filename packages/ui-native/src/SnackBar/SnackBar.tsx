import { useState } from 'react';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { ColorValue, PressableProps, ViewProps } from 'react-native';
import { Label } from '../shared/Label';
import { useControllableValue } from '../shared/useControllableValue';
import { tokens as t } from '../tokens/generated';
import { useSnackBarTimeout } from './useSnackBarTimeout';

export type SnackBarProps = ViewProps & {
  children?: ReactNode;
  duration?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  action?: ReactNode;
  actionColor?: ColorValue;
  onAction?: PressableProps['onPress'];
};

/**
 * 짧은 메시지와 선택 동작을 안내해요. duration을 0으로 지정하면 유지해요.
 */
export function SnackBar({ children = '메시지를 작성합니다.', duration = 5000, open, defaultOpen = true,
  onOpenChange, action = '액션', actionColor = t['foreground-brand'], onAction, style, ...view }: SnackBarProps) {
  const [visible, setVisible] = useControllableValue(open, defaultOpen, onOpenChange);
  const [paused, setPaused] = useState(false);
  useSnackBarTimeout(visible, Number.isFinite(duration) && duration >= 0 && duration <= 2_147_483_647 ? duration : 5000, paused, () => setVisible(false));
  if (!visible) return null;
  return (
    <View {...view} style={[styles.root, style]}>
      <View style={styles.message} accessibilityLiveRegion="polite" accessibilityRole="alert">
        <Label kind="body" numberOfLines={2}>{children}</Label>
      </View>
      {action != null && <Pressable accessibilityRole="button" onPress={onAction} onPressIn={() => setPaused(true)} onPressOut={() => setPaused(false)}>
        <Label style={{ color: actionColor }}>{action}</Label>
      </Pressable>}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: 343, maxWidth: '100%', flexDirection: 'row', alignItems: 'center',
    paddingVertical: t['layout-scale-3'], paddingHorizontal: t['layout-scale-4'], gap: t['layout-scale-4'],
    backgroundColor: t['background-default'], borderRadius: t['layout-scale-2'],
    boxShadow: [{ offsetX: 0, offsetY: 2, blurRadius: 8, color: t['effect-shadow'] }] },
  message: { flex: 1, minWidth: 0 },
});
