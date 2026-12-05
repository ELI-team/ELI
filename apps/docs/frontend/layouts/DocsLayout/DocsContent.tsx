import type { ReactNode } from 'react';

/** 문서 전환 시 함께 바뀌는 본문과 목차를 배치해요. */
export function DocsContent({ children, toc }: { children: ReactNode; toc?: ReactNode }) {
  return (
    <div className="docs-shell__content">
      <main id="docs-main" tabIndex={-1}>{children}</main>
      {toc ? <aside className="docs-shell__toc">{toc}</aside> : null}
    </div>
  );
}
