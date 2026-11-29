import type { ReactNode } from 'react';
import { docInline } from './DocInline';

/** 목차의 제목과 앵커는 유지하고 필수 여부 같은 보조 표시만 제목 옆에 붙여요. */
export function DocSection({ id, title, titleSuffix, description, level = 2, children }: { id: string; title: string; titleSuffix?: ReactNode; description?: string; level?: 2 | 3; children: ReactNode }) {
  const Heading = level === 2 ? 'h2' : 'h3';
  return <section aria-labelledby={id} className="doc-section" data-level={level}>
    <header className="doc-section__intro">
      <Heading className={[level === 2 ? 'eli-typo-heading-h4' : 'eli-typo-label-large', titleSuffix ? 'doc-section__heading' : null].filter(Boolean).join(' ')} id={id} tabIndex={-1}>{title}{titleSuffix ? ' ' : null}{titleSuffix}</Heading>
      {description ? <p>{docInline(description)}</p> : null}
    </header>
    {children}
  </section>;
}
