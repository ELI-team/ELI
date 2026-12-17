import { navigationTabs } from './navigation-tab-icons.ts';

export const navigationItemsCode = `function TabIcon({ path }: { path: string }) {
  return (
    <svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d={path} fillRule="evenodd" />
    </svg>
  );
}

const tabs = [
${navigationTabs.map(({ value, label, outlined, filled }) => `  {
    value: ${JSON.stringify(value)},
    label: ${JSON.stringify(label)},
    outlined: ${JSON.stringify(outlined)},
    filled: ${JSON.stringify(filled)},
  },`).join('\n')}
];

const items = tabs.map(({ value, label, outlined, filled }) => ({
  value,
  label,
  outlinedIcon: <TabIcon path={outlined} />,
  filledIcon: <TabIcon path={filled} />,
}));`;
