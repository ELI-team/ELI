import { createContext } from 'react';

export const NavigationDrawerContext = createContext<{
  selected: string | undefined;
  select: (value: string) => void;
} | null>(null);
