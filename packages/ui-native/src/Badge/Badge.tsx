import { StyleSheet, View } from 'react-native';
import type { ViewProps } from 'react-native';
import { Label } from '../shared/Label';
import { tokens as t } from '../tokens/generated';

export type BadgeType = 'neutral' | 'error' | 'success' | 'caution';
export type BadgeSize = 'large' | 'medium';
export type BadgeProps = Omit<ViewProps, 'children'> & {
  /** 상태나 분류를 나타내는 짧은 문구예요. */
  label: string;
  /** 기본값은 medium이에요. */
  size?: BadgeSize;
  /** 일반 분류는 neutral, 오류·성공·주의 결과는 해당 type을 사용해요. */
  type?: BadgeType;
};

/**
 * 짧은 상태나 분류를 작은 라벨로 표시해요.
 */
export function Badge({ label, size = 'medium', type = 'neutral', style, ...view }: BadgeProps) {
  const color = type === 'neutral' ? 'subtle' : type;
  return (
    <View {...view} style={[styles.root, { backgroundColor: t[`background-${color}`] }, style]}>
      <Label kind={size} numberOfLines={1} style={{ color: t[`foreground-${color}`] }}>{label}</Label>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignSelf: 'flex-start', maxWidth: '100%', alignItems: 'center', justifyContent: 'center',
    paddingVertical: t['layout-scale-2'], paddingHorizontal: t['layout-scale-3'], borderRadius: t['layout-scale-2'] },
});
