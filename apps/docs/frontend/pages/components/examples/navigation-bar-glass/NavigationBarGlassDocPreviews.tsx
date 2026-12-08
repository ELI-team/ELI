'use client';

import { useState } from 'react';
import { NavigationBarGlass } from '../../../../shared/ui/navigation-bar-glass';
import { navigationBarGlassTabs } from './navigation-bar-glass.icons.ts';

function TabIcon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="currentColor">
      <path d={path} fillRule="evenodd" />
    </svg>
  );
}

const items = navigationBarGlassTabs.map(({ value, label, outlined, filled }) => ({
  value,
  label,
  outlinedIcon: <TabIcon path={outlined} />,
  filledIcon: <TabIcon path={filled} />,
}));

export function NavigationBarGlassBasicPreview() {
  return <NavigationBarGlass aria-label="주요 화면" items={items} />;
}

export function NavigationBarGlassControlledPreview() {
  const [page, setPage] = useState('home');
  return (
    <NavigationBarGlass aria-label="주요 화면" items={items} value={page} onValueChange={setPage} />
  );
}

