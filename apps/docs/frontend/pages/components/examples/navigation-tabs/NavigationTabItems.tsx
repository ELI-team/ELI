import { navigationTabs } from './navigation-tab-icons.ts';

function TabIcon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d={path} fillRule="evenodd" />
    </svg>
  );
}

export const navigationTabItems = navigationTabs.map(({ value, label, outlined, filled }) => ({
  value,
  label,
  outlinedIcon: <TabIcon path={outlined} />,
  filledIcon: <TabIcon path={filled} />,
}));
