import { useEffect } from 'react';

const typographyPath = '/foundation/typography';
const desktopSidebar = '(min-width: 1024px)';
let typographyRequested = false;

type NavigationConnection = { saveData?: boolean; effectiveType?: string };

/** 데스크톱과 모바일 메뉴가 같은 브라우저 문서에서 중복 요청하지 않게 해요. */
export function useTypographyPrefetch(pathname: string, variant: 'desktop' | 'mobile', active: boolean, prefetch: (href: string) => void) {
  useEffect(() => {
    if (!active || !pathname.startsWith('/components/') || typographyRequested) return;

    const sidebar = window.matchMedia(desktopSidebar);
    const eligible = () => variant === 'mobile' || sidebar.matches;
    const request = () => {
      const connection = (navigator as Navigator & { connection?: NavigationConnection }).connection;
      if (!eligible() || typographyRequested || connection?.saveData || connection?.effectiveType?.endsWith('2g')) return;
      typographyRequested = true;
      prefetch(typographyPath);
    };

    let cancel = () => {};
    const schedule = () => {
      cancel();
      if (!eligible() || typographyRequested) return;
      if (typeof window.requestIdleCallback === 'function' && typeof window.cancelIdleCallback === 'function') {
        const id = window.requestIdleCallback(request);
        cancel = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(request, 200);
        cancel = () => window.clearTimeout(id);
      }
    };

    schedule();
    if (variant === 'desktop') sidebar.addEventListener('change', schedule);
    return () => {
      cancel();
      if (variant === 'desktop') sidebar.removeEventListener('change', schedule);
    };
  }, [pathname, variant, active, prefetch]);
}
