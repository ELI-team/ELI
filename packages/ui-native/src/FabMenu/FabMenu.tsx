import { useEffect, useRef, useState } from 'react';
import type { ComponentRef, ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import type { PressableProps, ViewProps } from 'react-native';
import { Fab } from '../Fab/Fab';
import { FabMenuSegment } from '../FabMenuSegment/FabMenuSegment';
import { useControllableValue } from '../shared/useControllableValue';
import { useDialogFocus } from '../shared/useDialogFocus';
import { useEffectsPreferences } from '../shared/useEffectsPreferences';
import { tokens as t } from '../tokens/generated';

export type FabMenuItem = {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  onPress?: PressableProps['onPress'];
};

export type FabMenuProps = Omit<ViewProps, 'children'> & {
  items: readonly FabMenuItem[];
  label?: string;
  icon?: ReactNode;
  expandedIcon?: ReactNode;
  showLabel?: boolean;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
};

/**
 * 주요 FAB에서 관련 실행 동작을 위로 펼쳐요.
 */
export function FabMenu({ items, label = '버튼', icon, expandedIcon, showLabel = true, expanded, defaultExpanded = false,
  onExpandedChange, style, ...view }: FabMenuProps) {
  const [open, setOpen] = useControllableValue(expanded, defaultExpanded, onExpandedChange);
  const { reduceMotion } = useEffectsPreferences();
  const trigger = useRef<ComponentRef<typeof Pressable>>(null);
  const anchor = useRef<ComponentRef<typeof View>>(null);
  const dimensions = useWindowDimensions();
  const [position, setPosition] = useState({ right: 16, bottom: 16, maxHeight: dimensions.height / 2 });
  const { heading, focusHeading, restoreFocus } = useDialogFocus(open, trigger);
  useEffect(() => {
    if (!open) return;
    anchor.current?.measure((_x, _y, width, height, pageX, pageY) => {
      setPosition({
        right: Math.max(0, dimensions.width - pageX - width),
        bottom: Math.max(0, dimensions.height - pageY - height),
        maxHeight: Math.max(56, pageY - 16),
      });
    });
  }, [open, dimensions.width, dimensions.height]);
  const close = () => setOpen(false);
  return (
    <View {...view} style={[styles.root, style]}>
      <View ref={anchor} collapsable={false} accessible={false}>
        <Fab ref={trigger} label={label} icon={icon} showLabel={showLabel} accessibilityState={{ expanded: open }} onPress={() => setOpen(true)} />
      </View>
      <Modal transparent visible={open} onShow={focusHeading} onDismiss={restoreFocus} onRequestClose={close} animationType={reduceMotion ? 'none' : 'fade'}>
        <View style={styles.overlay} accessibilityViewIsModal onAccessibilityEscape={close}>
          <Pressable accessible={false} importantForAccessibility="no" style={StyleSheet.absoluteFill} onPress={close} />
          <View style={[styles.menu, { right: position.right, bottom: position.bottom }]}>
            <Fab ref={heading} label={label} expandedIcon={expandedIcon} expanded accessibilityLabel="메뉴 닫기" onPress={close} />
            <ScrollView style={{ maxHeight: position.maxHeight }} contentContainerStyle={styles.items}>
              {items.map(item => <FabMenuSegment key={item.id} label={item.label} icon={item.icon} disabled={item.disabled}
                onPress={event => { item.onPress?.(event); if (!event.defaultPrevented) close(); }} />)}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignSelf: 'flex-end' },
  overlay: { flex: 1, backgroundColor: t['effect-dim'] },
  menu: { position: 'absolute', flexDirection: 'column-reverse', alignItems: 'flex-end', gap: t['layout-scale-2'] },
  items: { alignItems: 'flex-end', gap: t['layout-scale-2'] },
});
