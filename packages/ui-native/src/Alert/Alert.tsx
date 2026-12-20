import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ViewProps, ColorValue } from 'react-native';
import { Glyph } from '../shared/Glyph';
import { Label } from '../shared/Label';
import { tokens as t } from '../tokens/generated';

export type AlertStatus = 'error' | 'success' | 'caution' | 'info';
export type AlertProps = Omit<ViewProps, 'children'> & {
  /** 알림 제목이에요. */
  title: ReactNode;
  /** 제목 아래에 표시할 본문이에요. */
  message?: ReactNode;
  /** 정보·성공·주의·오류의 의미에 맞춰 사용해요. 기본값은 info예요. */
  status?: AlertStatus;
};

/** 네이티브 도형으로 상태 아이콘을 표시해 별도의 SVG 설치 없이 사용해요. */
function StatusIcon({ status, color }: { status: AlertStatus; color: ColorValue }) {
  if (status === 'success') return <Glyph kind="check" color={color} />;
  if (status === 'caution') {
    return (
      <View style={styles.icon}>
        <View style={[styles.triangleLine, { backgroundColor: color, left: -3.5, transform: [{ rotate: '-60deg' }] }]} />
        <View style={[styles.triangleLine, { backgroundColor: color, right: -3.5, transform: [{ rotate: '60deg' }] }]} />
        <View style={[styles.triangleBase, { backgroundColor: color }]} />
        <View style={[styles.symbol, { top: 9, height: 4, backgroundColor: color }]} />
        <View style={[styles.symbol, { top: 14, height: 1.7, backgroundColor: color }]} />
      </View>
    );
  }
  return (
    <View style={styles.icon}>
      <View style={[styles.circle, { borderColor: color }]} />
      <View style={[styles.symbol, { top: status === 'info' ? 8 : 6, height: 5, backgroundColor: color }]} />
      <View style={[styles.symbol, { top: status === 'info' ? 5 : 14, height: 1.7, backgroundColor: color }]} />
    </View>
  );
}

/**
 * 처리 결과나 주의·정보를 해당 상태의 색상과 함께 표시해요.
 */
export function Alert({ title, message, status = 'info', style, ...view }: AlertProps) {
  const tone = status === 'info' ? 'subtle' : status;
  const color = t[`foreground-${tone}`];
  return (
    <View {...view} accessibilityRole="alert" accessibilityLiveRegion={view.accessibilityLiveRegion ?? 'polite'}
      style={[styles.root, { backgroundColor: t[`background-${tone}`] }, style]}>
      <View accessible={false} importantForAccessibility="no-hide-descendants"><StatusIcon status={status} color={color} /></View>
      <View style={styles.content}>
        <Label style={{ color }}>{title}</Label>
        {message != null && <Label kind="body" style={{ color }}>{message}</Label>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: 323, maxWidth: '100%', flexDirection: 'row', alignItems: 'flex-start',
    paddingVertical: t['layout-scale-3'], paddingHorizontal: t['layout-scale-4'], gap: t['layout-scale-3'],
    borderRadius: t['layout-scale-2'], boxShadow: [{ offsetX: 0, offsetY: 2, blurRadius: 8, color: t['effect-shadow'] }] },
  content: { flex: 1, minWidth: 0, gap: t['layout-scale-1'] },
  icon: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  circle: { width: 16.7, height: 16.7, borderRadius: 9, borderWidth: 1.7 },
  symbol: { position: 'absolute', width: 1.7, left: 9.15 },
  triangleLine: { position: 'absolute', width: 18, height: 1.7, top: 9, transformOrigin: 'center' },
  triangleBase: { position: 'absolute', width: 18, height: 1.7, top: 17 },
});
