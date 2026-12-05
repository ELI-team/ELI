import type { ReactNode } from 'react';
import { Header } from '../Header/Header';
import { Footer } from '../Footer/Footer';
import './DocsLayout.css';

interface DocsLayoutProps {
  children: ReactNode;
  /** 탐색 기능은 라우트 레이아웃에서 조립해 전달해요. */
  navigation: ReactNode;
  menuAction: ReactNode;
  searchAction: ReactNode;
}

/** 문서별 본문과 함께 배치되는 공통 헤더·탐색·푸터를 제공해요. */
export function DocsLayout({ children, navigation, menuAction, searchAction }: DocsLayoutProps) {
  return (
    <div className="docs-shell">
      <a className="docs-shell__skip" href="#docs-main">본문으로 이동</a>
      <Header
        className="docs-shell__header"
        links={[
          { label: '시작하기', href: '', pending: true },
          { label: 'Foundation', href: '/foundation/color' },
          { label: 'Components', href: '/components/button' },
        ]}
        menuAction={menuAction}
        searchAction={searchAction}
      />
      <div className="docs-shell__body">
        <aside aria-label="문서 탐색" className="docs-shell__sidebar"><div className="docs-shell__sidebar-scroll">{navigation}</div></aside>
        {children}
      </div>
      {/* 최종 문구를 받기 전까지 임시 문구를 서비스에 노출하지 않아요. */}
      <Footer>{null}</Footer>
    </div>
  );
}
