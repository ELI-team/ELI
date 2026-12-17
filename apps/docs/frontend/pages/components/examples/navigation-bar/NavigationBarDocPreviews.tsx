'use client';

import { useState } from 'react';
import { NavigationBar } from '../../../../shared/ui/navigation-bar';
import { navigationTabItems } from '../navigation-tabs/NavigationTabItems';

export function NavigationBarBasicPreview() {
  return <NavigationBar aria-label="주요 화면" items={navigationTabItems} />;
}

export function NavigationBarControlledPreview() {
  const [page, setPage] = useState('home');
  return (
    <NavigationBar aria-label="주요 화면" items={navigationTabItems} value={page} onValueChange={setPage} />
  );
}

