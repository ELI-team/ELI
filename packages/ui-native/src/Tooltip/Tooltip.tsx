import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ViewProps } from 'react-native';
import { Label } from '../shared/Label';
import { tokens as t } from '../tokens/generated';

export type TooltipProps = Omit<ViewProps, 'children'> & {
  /** 화면 요소를 설명하는 짧은 문구예요. 여러 줄을 지원해요. */
  children: ReactNode;
};

/**
 * 보충 설명을 표시해요. 위치와 표시 여부는 사용하는 앱에서 연결해요.
 */
export function Tooltip({ children, style, ...view }: TooltipProps) {
  return (
    <View {...view} style={[styles.root, style]}>
      <Label kind="small" style={styles.text}>{children}</Label>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignSelf: 'flex-start', maxWidth: 200, padding: t['layout-scale-2'], borderRadius: t['layout-scale-1'],
    backgroundColor: t['background-subtle'], boxShadow: [{ offsetX: 0, offsetY: 3, blurRadius: 8, color: t['effect-shadow'] }] },
  text: { color: t['foreground-default'], flexShrink: 1 },
});
