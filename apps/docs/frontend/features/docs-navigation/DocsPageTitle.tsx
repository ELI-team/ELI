'use client';

import { usePathname } from 'next/navigation';
import { componentLinks, foundationLinks } from '../docs-catalog/navigation';

const documents = [...foundationLinks, ...componentLinks];

/** 문서 레이아웃에 같은 제목 요소를 유지해 페이지 이동 중 Chrome 탭에 주소가 나타나지 않게 해요. */
export function DocsPageTitle() {
  const pathname = usePathname();
  const page = documents.find(document => document.value === pathname);
  return page ? <title>{`${page.label} | ELI`}</title> : null;
}
