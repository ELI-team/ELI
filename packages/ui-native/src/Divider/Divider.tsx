import { StyleSheet, View } from 'react-native';
import type { ViewProps } from 'react-native';
import { tokens as t } from '../tokens/generated';

export type DividerProps = Omit<ViewProps, 'children'>;

/**
 * 인접한 내용의 구역을 가로선으로 구분해요.
 */
export function Divider({ style, ...view }: DividerProps) {
  return <View {...view} accessible={false} importantForAccessibility="no" style={[styles.root, style]} />;
}

const styles = StyleSheet.create({
  root: { width: '100%', height: 1, backgroundColor: t['border-divider'] },
});
