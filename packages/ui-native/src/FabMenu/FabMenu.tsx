import { useEffect, useRef } from 'react';
import type { ComponentRef, ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { PressableProps, ViewProps } from 'react-native';
import { Fab } from '../Fab/Fab';
import { FabMenuSegment } from '../FabMenuSegment/FabMenuSegment';
import { useControllableValue } from '../shared/useControllableValue';
import { useDialogFocus } from '../shared/useDialogFocus';
import { useEffectsPreferences } from '../shared/useEffectsPreferences';
import { tokens as t } from '../tokens/generated';
import { useFabMenuPosition } from './useFabMenuPosition';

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
  const { anchor, overlay, position, measure } = useFabMenuPosition(open);
  const { heading, focusHeading, restoreFocus } = useDialogFocus(open, trigger);
  const positioned = position !== null;
  useEffect(() => {
    if (open && positioned) focusHeading();
  }, [open, positioned, focusHeading]);
  const close = () => setOpen(false);
  return (
    <View {...view} style={[styles.root, style]}>
      {/* 닫기 버튼이 별도 Modal에 표시될 때 기존 버튼은 위치 측정용으로만 유지해요. */}
      <View ref={anchor} collapsable={false} accessible={false} onLayout={measure}
        pointerEvents={open ? 'none' : 'auto'} accessibilityElementsHidden={open}
        importantForAccessibility={open ? 'no-hide-descendants' : 'auto'} style={open && styles.hidden}>
        <Fab ref={trigger} label={label} icon={icon} showLabel={showLabel} accessibilityState={{ expanded: open }} onPress={() => setOpen(true)} />
      </View>
      <Modal transparent visible={open} onShow={() => { measure(); focusHeading(); }} onDismiss={restoreFocus} onRequestClose={close} animationType={reduceMotion ? 'none' : 'fade'}>
        <View ref={overlay} collapsable={false} onLayout={measure} style={styles.overlay} accessibilityViewIsModal onAccessibilityEscape={close}>
          <Pressable accessible={false} importantForAccessibility="no" style={StyleSheet.absoluteFill} onPress={close} />
          {position && <View style={[styles.menu, { right: position.right, bottom: position.bottom }]}>
            <Fab ref={heading} label={label} expandedIcon={expandedIcon} expanded accessibilityLabel="메뉴 닫기" onPress={close} />
            <ScrollView style={{ maxHeight: position.maxHeight }} contentContainerStyle={styles.items}>
              {items.map(item => <FabMenuSegment key={item.id} label={item.label} icon={item.icon} disabled={item.disabled}
                onPress={event => { item.onPress?.(event); if (!event.defaultPrevented) close(); }} />)}
            </ScrollView>
          </View>}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignSelf: 'flex-end' },
  hidden: { opacity: 0 },
  overlay: { flex: 1, backgroundColor: t['effect-dim'] },
  menu: { position: 'absolute', flexDirection: 'column-reverse', alignItems: 'flex-end', gap: t['layout-scale-2'] },
  items: { alignItems: 'flex-end', gap: t['layout-scale-2'] },
});
