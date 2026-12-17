'use client';

import { useState } from 'react';
import { NavigationBarGlass } from '../../../../shared/ui/navigation-bar-glass';
import { navigationTabItems } from '../navigation-tabs/NavigationTabItems';

export function NavigationBarGlassBasicPreview() {
  return <NavigationBarGlass aria-label="주요 화면" items={navigationTabItems} />;
}

export function NavigationBarGlassControlledPreview() {
  const [page, setPage] = useState('home');
  return (
    <NavigationBarGlass aria-label="주요 화면" items={navigationTabItems} value={page} onValueChange={setPage} />
  );
}

