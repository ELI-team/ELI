import { useContext } from 'react';
import type { GestureResponderEvent } from 'react-native';
import { NavigationDrawerContext } from '../NavigationDrawer/NavigationDrawerContext';
import { NavigationDrawerItem } from '../NavigationDrawerItem/NavigationDrawerItem';
import type { NavigationDrawerItemProps } from '../NavigationDrawerItem/NavigationDrawerItem';

type SubItem = { value: string; label: string; disabled?: boolean };
export type NavigationDrawerMenuProps = Omit<NavigationDrawerItemProps, 'subItems' | 'variant' | 'label' | 'active'> & {
  value: string;
  label: string;
  subItems?: readonly SubItem[];
  onSubItemPress?: (value: string, event: GestureResponderEvent) => void;
};

/**
 * 주 메뉴와 하위 메뉴 목록을 조립하고 Drawer의 선택값을 연결해요.
 */
export function NavigationDrawerMenu({ value, label, subItems, onSubItemPress, onPress, ...props }: NavigationDrawerMenuProps) {
  const drawer = useContext(NavigationDrawerContext);
  const children = subItems?.length ? subItems.map(item => (
    <NavigationDrawerItem key={item.value} variant="sub-menu" label={item.label} disabled={item.disabled}
      active={drawer?.selected === item.value} onPress={event => {
        onSubItemPress?.(item.value, event);
        if (!event.defaultPrevented) drawer?.select(item.value);
      }} />
  )) : undefined;
  return (
    <NavigationDrawerItem {...props} label={label}
      active={drawer?.selected === value || subItems?.some(item => item.value === drawer?.selected) === true}
      subItems={children}
      onPress={event => { onPress?.(event); if (!event.defaultPrevented) drawer?.select(value); }} />
  );
}
