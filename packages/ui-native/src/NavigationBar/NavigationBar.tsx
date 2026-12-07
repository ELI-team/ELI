import { StyleSheet, View } from 'react-native';
import { tokens as t } from '../tokens/generated';
import { NavigationBarItem } from '../NavigationBarItem/NavigationBarItem';
import type { NavigationProps } from '../shared/navigation.types';
import { useNavigationSelection } from '../shared/useNavigationSelection';

export type NavigationBarProps = NavigationProps;

/**
 * 앱 화면 사이에서 현재 위치를 표시하는 하단 내비게이션이에요.
 */
export function NavigationBar(props: NavigationBarProps) {
  const { items, value, defaultValue, onValueChange, style, ...view } = props;
  const { activeIndex, select } = useNavigationSelection({ items, value, defaultValue, onValueChange });
  return (
    <View {...view} accessibilityRole="tablist" style={[styles.root, style]}>
      {items.map((item, index) => (
        <NavigationBarItem key={item.value} label={item.label} outlinedIcon={item.outlinedIcon} filledIcon={item.filledIcon}
          active={activeIndex === index} onPress={() => select(index)} style={styles.item} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { maxWidth: '100%', width: 335, flexDirection: 'row', alignSelf: 'center', borderTopWidth: 1, borderColor: t['border-divider'], backgroundColor: t['background-default'] },
  item: { flex: 1, width: 'auto' },
});
