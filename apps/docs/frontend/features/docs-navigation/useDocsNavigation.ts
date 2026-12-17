import { useEffect, useRef, useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { foundationLinks, componentLinks } from '../docs-catalog/navigation';
import { useTypographyPrefetch } from './useTypographyPrefetch';

const links = [...foundationLinks, ...componentLinks];
const documentPaths = new Set(links.map(link => link.value));

/** 선택 표시를 실제 URL과 연결해 뒤로 가기와 직접 접근에도 같은 항목을 표시해요. */
export function useDocsNavigation(variant: 'desktop' | 'mobile', active: boolean) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const requestedPath = useRef<string | null>(null);
  useTypographyPrefetch(pathname, variant, active, router.prefetch);

  useEffect(() => {
    if (!isPending) requestedPath.current = null;
  }, [isPending, pathname]);

  const selected = documentPaths.has(pathname) ? pathname : '';
  const navigate = (value: string) => {
    if (!documentPaths.has(value)) return;
    const pending = requestedPath.current;
    const { pathname: currentPath, search, hash } = window.location;
    if (pending === value || (value === currentPath && pending === null)) return;

    requestedPath.current = value;
    startTransition(() => {
      // 새 이동을 바로 전달해 진행 중인 이동을 대체해요. 현재 문서를 다시 고르면 쿼리와 앵커를 보존해요.
      if (value === currentPath) router.replace(`${value}${search}${hash}`);
      else router.push(value);
    });
  };
  return { selected, navigate };
}
