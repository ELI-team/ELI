import type { DocExampleDefinition } from '../../data/docPage.types.ts';
import { navigationItemsCode } from '../navigation-tabs/navigation-items-code.ts';

export const navigationBarGlassDocExamples = [
  {
    id: 'basic',
    title: '기본 사용',
    description: '홈·검색·내 정보처럼 아이콘으로 구분할 수 있는 주요 화면을 연결해요. `label`은 화면 낭독기에 전달하고, 선택된 탭만 채워진 아이콘을 표시해요.',
    code: `<NavigationBarGlass aria-label="주요 화면" items={items} />`,
    fullCode: `import { NavigationBarGlass } from './components/ui/navigation-bar-glass';

${navigationItemsCode}

export default function Example() {
  return <NavigationBarGlass aria-label="주요 화면" items={items} />;
}`,
  },
  {
    id: 'controlled', section: 'interactions', property: 'value', relatedProperties: ['onValueChange'],
    title: '선택한 화면 연결',
    description: '`value`와 `onValueChange`를 연결해 현재 목적지를 관리해요. 실제 페이지 이동은 소비 앱에서 연결해요.',
    code: `<NavigationBarGlass aria-label="주요 화면" items={items} value={page} onValueChange={setPage} />`,
    fullCode: `import { useState } from 'react';
import { NavigationBarGlass } from './components/ui/navigation-bar-glass';

${navigationItemsCode}

export default function Example() {
  const [page, setPage] = useState('home');
  return (
    <NavigationBarGlass aria-label="주요 화면" items={items} value={page} onValueChange={setPage} />
  );
}`,
  },
] as const satisfies readonly DocExampleDefinition[];
