import type { ReactNode } from 'react';
import type { ViewProps } from 'react-native';

export interface NavigationOption {
  value: string;
  label: string;
  outlinedIcon: ReactNode;
  filledIcon: ReactNode;
}

export type NavigationProps = Omit<ViewProps, 'children'> & {
  accessibilityLabel: string;
  items: readonly NavigationOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};
