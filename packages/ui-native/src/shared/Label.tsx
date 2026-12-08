import type { ReactNode } from 'react';
import { StyleSheet, Text } from 'react-native';
import type { TextProps } from 'react-native';
import { tokens as t } from '../tokens/generated';

export type LabelProps = Omit<TextProps, 'children'> & { children?: ReactNode; kind?: keyof typeof styles };

/** 문자열은 Text로 감싸고 소비 앱의 네이티브 노드는 그대로 표시해요. */
export function Label({ children, kind = 'large', style, ...props }: LabelProps) {
  if (children == null || typeof children === 'boolean') return null;
  if (Array.isArray(children)) return <>{children.map((child, index) => <Label key={index} {...props} kind={kind} style={style}>{child}</Label>)}</>;
  if (typeof children !== 'string' && typeof children !== 'number') return children;
  return <Text {...props} style={[styles[kind], style]}>{children}</Text>;
}

const styles = StyleSheet.create({
  large: { fontSize: t['font-size-label-01'], fontWeight: '600', color: t['foreground-strong'] },
  medium: { fontSize: t['font-size-label-02'], fontWeight: '600', color: t['foreground-strong'] },
  small: { fontSize: t['font-size-label-03'], fontWeight: '600', color: t['foreground-strong'] },
  body: { fontSize: t['font-size-body-01'], fontWeight: '400', color: t['foreground-default'] },
});
