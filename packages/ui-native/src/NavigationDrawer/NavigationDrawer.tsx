import { StyleSheet, View } from 'react-native';
import type { ViewProps } from 'react-native';
import { useControllableValue } from '../shared/useControllableValue';
import { tokens as t } from '../tokens/generated';
import { NavigationDrawerContext } from './NavigationDrawerContext';

export type NavigationDrawerProps = ViewProps & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  accessibilityLabel: string;
};

/**
 * 카테고리와 주·하위 메뉴를 세로로 탐색하는 영역이에요.
 */
export function NavigationDrawer({ children, value, defaultValue, onValueChange, style, ...view }: NavigationDrawerProps) {
  const [selected, select] = useControllableValue<string | undefined>(value, defaultValue, next => { if (next !== undefined) onValueChange?.(next); });
  return <NavigationDrawerContext.Provider value={{ selected, select }}>
    <View {...view} style={[styles.root, style]}>{children}</View>
  </NavigationDrawerContext.Provider>;
}

const styles = StyleSheet.create({
  root: { width: 256, maxWidth: '100%', backgroundColor: t['background-default'] },
});
