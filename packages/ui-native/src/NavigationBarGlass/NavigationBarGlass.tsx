import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { NavigationBarGlassItem } from '../NavigationBarGlassItem/NavigationBarGlassItem';
import type { NavigationProps } from '../shared/navigation.types';
import { useEffectsPreferences } from '../shared/useEffectsPreferences';
import { useNavigationSelection } from '../shared/useNavigationSelection';
import { tokens as t } from '../tokens/generated';
import { useGlassDrag } from './useGlassDrag';

export type NavigationBarGlassProps = NavigationProps & {
  /** 모듈이 실제 배경을 그릴 수 있는지 보고하는 장식 슬롯이에요. */
  renderBackdrop?: (onAvailabilityChange: (available: boolean) => void) => ReactNode;
};

/**
 * 콘텐츠 위에 배치하는 Glass 하단 내비게이션이에요.
 */
export function NavigationBarGlass(props: NavigationBarGlassProps) {
  const { items, value, defaultValue, onValueChange, renderBackdrop, style, ...view } = props;
  const { activeIndex, select } = useNavigationSelection({ items, value, defaultValue, onValueChange });
  const { reduceMotion, solid } = useEffectsPreferences();
  const [available, setAvailable] = useState(false);
  const [width, setWidth] = useState(0);
  const { track, preview, panHandlers } = useGlassDrag(items.length, width, select);
  const offset = useRef(new Animated.Value(0)).current;
  const itemWidth = items.length ? width / items.length : 0;
  const visibleIndex = preview ?? activeIndex;
  const showsGlass = available && !solid && !!renderBackdrop;
  useEffect(() => {
    if (solid || !renderBackdrop) setAvailable(false);
  }, [solid, renderBackdrop]);
  useEffect(() => {
    const next = Math.max(visibleIndex, 0) * itemWidth;
    if (reduceMotion || preview !== undefined) {
      offset.setValue(next);
      return;
    }
    const animation = Animated.timing(offset, { toValue: next, duration: 320, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [visibleIndex, itemWidth, offset, preview, reduceMotion]);

  return (
    <View {...view} accessibilityRole="tablist" style={[styles.root, style]}>
      {!solid && renderBackdrop && <View pointerEvents="none" accessible={false}
        importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>{renderBackdrop(setAvailable)}</View>}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.surface, showsGlass ? styles.glassTint : styles.solid]} />
      <View {...panHandlers} ref={track} collapsable={false} onLayout={event => setWidth(event.nativeEvent.layout.width)} style={styles.track}>
        {visibleIndex >= 0 && itemWidth > 0 && <Animated.View pointerEvents="none" accessible={false}
          style={[styles.indicator, { width: itemWidth, transform: [{ translateX: offset }] }]} />}
        {items.map((item, index) => (
          <NavigationBarGlassItem key={item.value} label={item.label} outlinedIcon={item.outlinedIcon}
            filledIcon={item.filledIcon} active={activeIndex === index} onPress={() => select(index)} style={styles.item} />
        ))}
      </View>
    </View>
  );
}

const radius = t['layout-scale-999'];
const styles = StyleSheet.create({
  root: { alignSelf: 'stretch', marginHorizontal: t['layout-scale-6'], maxWidth: 480, minHeight: 56, borderRadius: radius,
    overflow: 'hidden', padding: t['layout-scale-1'], borderWidth: StyleSheet.hairlineWidth, borderColor: t['border-subtle'] },
  glassTint: { backgroundImage: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.5), rgba(255, 255, 255, 0.4))' },
  solid: { backgroundColor: t['background-default'] },
  surface: { borderRadius: radius, borderWidth: StyleSheet.hairlineWidth, borderColor: t['foreground-inverse'] },
  track: { flexDirection: 'row', minHeight: 48 },
  item: { flex: 1, width: 'auto' },
  indicator: { position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: radius, backgroundColor: 'rgba(2, 8, 18, 0.1)' },
});
