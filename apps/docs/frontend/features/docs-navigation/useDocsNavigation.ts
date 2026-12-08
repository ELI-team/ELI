import { usePathname, useRouter } from 'next/navigation';
import { foundationLinks, componentLinks } from '../docs-catalog/navigation';

const links = [...foundationLinks, ...componentLinks];
const componentPaths = new Set(componentLinks.map(link => link.value));

/** 선택 표시를 실제 URL과 연결해 뒤로 가기와 직접 접근에도 같은 항목을 표시해요. */
export function useDocsNavigation() {
  const pathname = usePathname();
  const router = useRouter();
  const selected = links.find(link => pathname === link.value)?.value ?? '';
  const navigate = (value: string) => {
    if (links.some(link => link.value === value)) router.push(value);
  };
  const prefetch = (value: string) => {
    // 현재 문서를 건너뛰고, 준비된 컴포넌트 문서만 Next.js 라우터 캐시에 담아요.
    if (value !== pathname && componentPaths.has(value)) router.prefetch(value);
  };
  return { selected, navigate, prefetch };
}
