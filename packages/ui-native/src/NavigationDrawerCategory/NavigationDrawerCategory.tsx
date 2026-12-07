import { StyleSheet, View } from 'react-native';
import type { ViewProps } from 'react-native';
import { Label } from '../shared/Label';
import { tokens as t } from '../tokens/generated';

export type NavigationDrawerCategoryProps = Omit<ViewProps, 'children'> & { label?: string };

/**
 * Drawer 메뉴를 목적별로 묶는 카테고리 제목이에요.
 */
export function NavigationDrawerCategory({ label = '카테고리', style, ...view }: NavigationDrawerCategoryProps) {
  return <View {...view} style={[styles.root, style]}><Label kind="medium" accessibilityRole="header">{label}</Label></View>;
}

const styles = StyleSheet.create({
  root: { minHeight: 56, paddingHorizontal: t['layout-scale-4'], justifyContent: 'center' },
});
