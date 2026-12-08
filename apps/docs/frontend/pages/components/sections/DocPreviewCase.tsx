import type { ReactNode } from 'react';

/** 비교 예시마다 속성값을 미리보기 위에 표시해요. */
export function DocPreviewCase({ value, children, fullWidth = false }: {
  value: string;
  children: ReactNode;
  fullWidth?: boolean;
}) {
  return (
    <div className={`doc-preview-case${fullWidth ? ' doc-preview-case--wide' : ''}`}>
      <code>{value}</code>
      {children}
    </div>
  );
}
