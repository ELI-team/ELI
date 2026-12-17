import type { ReactNode } from 'react';
import { DocsNavigation } from '../../frontend/features/docs-navigation/DocsNavigation';
import { DocsPageTitle } from '../../frontend/features/docs-navigation/DocsPageTitle';
import { MobileMenu } from '../../frontend/features/docs-navigation/MobileMenu';
import { DocsSearch } from '../../frontend/features/docs-search/DocsSearch';
import { DocsLayout } from '../../frontend/layouts/DocsLayout/DocsLayout';

/** 문서 이동 중 탐색 위치와 메뉴 상태를 유지해요. */
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <DocsPageTitle />
      <DocsLayout menuAction={<MobileMenu />} navigation={<DocsNavigation />} searchAction={<DocsSearch />}>
        {children}
      </DocsLayout>
    </>
  );
}
