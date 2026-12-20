import { Animated, Pressable, StyleSheet, View } from 'react-native';
import type { ViewProps } from 'react-native';
import { Label } from '../shared/Label';
import { useSegmentIndicator } from './useSegmentIndicator';
import { useSelection } from '../shared/useSelection.generated';
import { tokens as t } from '../tokens/generated';

export type SegmentControlOption = { value: string; label: string; disabled?: boolean };
export type SegmentControlProps = Omit<ViewProps, 'children'> & {
  /** 선택 영역을 화면 낭독기가 이해할 수 있게 설명해요. */
  accessibilityLabel: string;
  /** 같은 맥락의 선택지예요. 2~4개를 권장해요. */
  options: readonly SegmentControlOption[];
  disabled?: boolean;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

/**
 * 여러 선택지 중 하나를 선택해요. 선택 표시를 하나의 인디케이터로 이동해요.
 */
export function SegmentControl({ options, value, defaultValue, onValueChange, disabled = false, style, ...view }: SegmentControlProps) {
  const { selectedValue, selectValue } = useSelection({ options, value, defaultValue, onValueChange, disabled });
  const index = options.findIndex(option => option.value === selectedValue);
  const { segmentWidth, offset, setWidth } = useSegmentIndicator(index, options.length);
  return (
    <View {...view} accessibilityRole="radiogroup" accessibilityState={{ ...view.accessibilityState, disabled }}
      style={[styles.root, style]} onLayout={event => { setWidth(event.nativeEvent.layout.width); view.onLayout?.(event); }}>
      {index >= 0 && segmentWidth > 0 && <Animated.View pointerEvents="none" accessible={false}
        style={[styles.indicator, { width: segmentWidth, transform: [{ translateX: offset }] }]} />}
      {options.map(option => {
        const selected = option.value === selectedValue;
        const inactive = disabled || option.disabled;
        return (
          <Pressable key={option.value} accessibilityRole="radio" accessibilityLabel={option.label}
            accessibilityState={{ checked: selected, disabled: inactive }} disabled={inactive}
            onPress={() => selectValue(option.value)} style={styles.segment}>
            <Label kind="medium" numberOfLines={1} style={{ color: t[selected ? 'foreground-default' : 'foreground-subtle'] }}>{option.label}</Label>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: 333, maxWidth: '100%', minHeight: 40, flexDirection: 'row', alignItems: 'center', padding: t['layout-scale-1'],
    borderRadius: t['layout-scale-2'], backgroundColor: t['background-subtle'] },
  indicator: { position: 'absolute', top: t['layout-scale-1'], bottom: t['layout-scale-1'], left: t['layout-scale-1'],
    borderRadius: t['layout-scale-1'], backgroundColor: t['background-default'],
    boxShadow: [{ offsetX: 0, offsetY: 3, blurRadius: 8, color: t['effect-shadow'] }] },
  segment: { flex: 1, minWidth: 0, minHeight: 32, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: t['layout-scale-2'] },
});
