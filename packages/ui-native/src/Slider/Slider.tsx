import type { ComponentRef } from 'react';
import { useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import type { AccessibilityActionEvent, GestureResponderEvent, ViewProps } from 'react-native';
import { Label } from '../shared/Label';
import { sliderScale } from '../shared/sliderScale.generated';
import { useControllableValue } from '../shared/useControllableValue';
import { tokens as t } from '../tokens/generated';

export type SliderRangeValue = readonly [number, number];
type Base = Omit<ViewProps, 'children'> & {
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  showMarker?: boolean;
  accessibilityLabel: string;
};
export type SliderProps = Base & (
  | { variant?: 'standard'; value?: number; defaultValue?: number; onValueChange?: (value: number) => void; showValueIndicator?: boolean }
  | { variant: 'range'; value?: SliderRangeValue; defaultValue?: SliderRangeValue; onValueChange?: (value: SliderRangeValue) => void; showLeftValueIndicator?: boolean; showRightValueIndicator?: boolean }
);

/**
 * 하나의 값이나 두 손잡이 사이의 범위를 조정해요.
 */
export function Slider(props: SliderProps) {
  const { min, max, step, normalize, normalizeRange } = sliderScale(props.min, props.max, props.step);
  const span = max - min;
  const range = props.variant === 'range';
  const initialRange: SliderRangeValue = [min + span * 0.27, min + span * 0.6];
  const initialValue = min + span * 0.6;
  const initial = props.defaultValue ?? (range ? initialRange : initialValue);
  const [input, update] = useControllableValue<number | SliderRangeValue>(props.value, initial, value => {
    if (props.variant === 'range' && typeof value !== 'number') props.onValueChange?.(value);
    if (props.variant !== 'range' && typeof value === 'number') props.onValueChange?.(value);
  });
  const values = range
    ? normalizeRange(typeof input === 'number' ? initialRange : input)
    : [normalize(typeof input === 'number' ? input : initialValue)];
  const fraction = (value: number) => span ? (value - min) / span : 0;
  const track = useRef<ComponentRef<typeof View>>(null);
  const initialPageX = useRef<number | null>(null);
  const drag = useRef<{ origin: number; index: number } | null>(null);
  const [width, setWidth] = useState(0);
  const { fontScale } = useWindowDimensions();
  const usable = Math.max(0, width - 28);
  const set = (index: number, raw: number) => {
    if (props.disabled) return;
    const next = normalize(raw);
    if (range && values.length === 2) {
      const [low, high] = values as SliderRangeValue;
      const value: SliderRangeValue = index === 0 ? [Math.min(high, next), high] : [low, Math.max(low, next)];
      if (value[0] !== low || value[1] !== high) update(value);
    } else if (values[0] !== next) update(next);
  };
  const fromX = (x: number, origin: number) => min + (x - origin - 14) / usable * span;
  const begin = (event: GestureResponderEvent) => {
    if (!usable) return;
    const touch = event.nativeEvent.pageX;
    initialPageX.current = touch;
    track.current?.measure((_x, _y, _width, _height, origin) => {
      if (initialPageX.current !== touch) return;
      const raw = fromX(touch, origin);
      const index = values.length === 2 && Math.abs(raw - values[1]!) < Math.abs(raw - values[0]!) ? 1 : 0;
      drag.current = { origin, index };
      set(index, raw);
    });
  };
  const end = () => { initialPageX.current = null; drag.current = null; };
  const adjust = (event: AccessibilityActionEvent, index: number, value: number) => {
    if (event.nativeEvent.actionName === 'increment') set(index, value + step);
    if (event.nativeEvent.actionName === 'decrement') set(index, value - step);
  };
  const { style, testID, disabled, showMarker } = props;
  const start = values.length === 2 ? fraction(values[0]!) * usable : 0;
  const endOffset = fraction(values[values.length - 1]!) * usable;
  return (
    <View testID={testID} style={[styles.root, style]}>
      <View ref={track} collapsable={false} style={styles.track} onLayout={event => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => !disabled && usable > 0} onResponderGrant={begin} onResponderMove={event => {
          if (drag.current) set(drag.current.index, fromX(event.nativeEvent.pageX, drag.current.origin));
        }} onResponderRelease={end} onResponderTerminate={end}>
        <View pointerEvents="none" style={styles.rail} />
        <View pointerEvents="none" style={[styles.fill, { left: 14 + start, width: endOffset - start }]} />
        {values.map((value, index) => {
          const indicator = props.variant === 'range' ? (index === 0 ? props.showLeftValueIndicator : props.showRightValueIndicator) : props.showValueIndicator;
          return (
            <View key={index} accessible accessibilityRole="adjustable"
              accessibilityLabel={values.length === 2 ? `${props.accessibilityLabel} ${index === 0 ? '최솟값' : '최댓값'}` : props.accessibilityLabel}
              accessibilityState={{ disabled }} accessibilityValue={{ min, max, now: value }}
              accessibilityActions={disabled ? [] : [{ name: 'increment' }, { name: 'decrement' }]}
              onAccessibilityAction={event => adjust(event, index, value)}
              style={[styles.thumb, { left: fraction(value) * usable }]}>
              {indicator && (
                <View pointerEvents="none" style={[styles.badge,
                  { minWidth: String(value).length * t['font-size-label-03'] * fontScale + t['layout-scale-4'] }]}>
                  <Label kind="small" numberOfLines={1} style={styles.badgeText}>{value}</Label>
                </View>
              )}
            </View>
          );
        })}
      </View>
      {showMarker && <View style={styles.markers}><Label kind="small">{min}</Label><Label kind="small">{max}</Label></View>}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%', gap: t['layout-scale-3'] },
  track: { height: 48, justifyContent: 'center' },
  rail: { position: 'absolute', top: 20, left: 14, right: 14, height: 8, borderRadius: t['layout-scale-1'], backgroundColor: t['background-subtle'] },
  fill: { position: 'absolute', top: 20, height: 8, borderRadius: t['layout-scale-1'], backgroundColor: t['foreground-brand'] },
  thumb: { position: 'absolute', top: 10, width: 28, height: 28, borderRadius: t['layout-scale-999'],
    backgroundColor: t['background-default'], borderWidth: 1, borderColor: t['border-brand'], alignItems: 'center' },
  badge: { position: 'absolute', bottom: '100%', alignItems: 'center', backgroundColor: t['foreground-strong'],
    borderRadius: t['layout-scale-1'], paddingHorizontal: t['layout-scale-2'], paddingVertical: t['layout-scale-1'] },
  badgeText: { color: t['foreground-inverse'] },
  markers: { flexDirection: 'row', justifyContent: 'space-between' },
});
