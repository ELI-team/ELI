import { expect } from '@playwright/test';

export const popupKeyboardFixture = `
function PopupKeyboardFixture() {
  const [value, setValue] = useState('c');
  const [changes, setChanges] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [actions, setActions] = useState(0);
  const destination = useRef<HTMLButtonElement>(null);
  return <section aria-label="선택 목록과 액션 키보드 검증">
    <button>선택 앞</button>
    <Select label="키보드 선택" value={value} options={[
      { value: 'a', label: '가' }, { value: 'b', label: '나', disabled: true }, { value: 'c', label: '다' },
    ]} onValueChange={next => { setValue(next); setChanges(count => count + 1); }} />
    <button>선택 뒤</button>
    <output aria-label="선택 기록">{value}:{changes}</output>
    <div style={{ position: 'relative', display: 'flex', alignItems: 'end', height: 240 }}>
      <FabMenu label="키보드 액션" expanded={expanded} onExpandedChange={setExpanded} items={[
        { id: 'disabled', label: '차단', disabled: true },
        { id: 'first', label: '실행', onClick: () => setActions(count => count + 1) },
        { id: 'second', label: '포커스 이동', onClick: () => destination.current?.focus() },
      ]} />
    </div>
    <button ref={destination}>액션 목적지</button>
    <output aria-label="액션 횟수">{actions}</output>
  </section>;
}
`;

/** 공개 배포 경로가 달라도 열기·이탈·포커스 복귀는 같은 동작이어야 해요. */
export async function checkPopupKeyboard(page) {
  const fixture = page.getByRole('region', { name: '선택 목록과 액션 키보드 검증' });
  const trigger = fixture.getByRole('button', { name: /키보드 선택/ });
  const option = name => fixture.getByRole('option', { name, exact: true });
  const record = fixture.getByLabel('선택 기록');
  // macOS WebKit의 기본 단축키를 사용해 네이티브 버튼까지 탐색해요.
  const tab = process.platform === 'darwin' && page.context().browser()?.browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab';
  await fixture.getByRole('button', { name: '선택 앞' }).press(tab);
  await expect(trigger).toBeFocused();
  await trigger.press('Enter');
  await expect(option('다')).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(option('가')).toBeFocused();
  await page.keyboard.press(tab);
  await expect(fixture.getByRole('button', { name: '선택 뒤' })).toBeFocused();
  await expect(fixture.getByRole('listbox')).toHaveCount(0);
  await expect(record).toHaveText('c:0');

  await page.keyboard.press(`Shift+${tab}`);
  await trigger.press('Space');
  await expect(option('다')).toBeFocused();
  await page.keyboard.press(`Shift+${tab}`);
  await expect(fixture.getByRole('button', { name: '선택 앞' })).toBeFocused();
  await expect(fixture.getByRole('listbox')).toHaveCount(0);
  await expect(record).toHaveText('c:0');
  await trigger.press('ArrowDown');
  await expect(option('가')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(fixture.getByRole('listbox')).toHaveCount(0);
  await trigger.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(record).toHaveText('a:1');
  await expect(trigger).toBeFocused();

  const fab = fixture.getByRole('button', { name: '키보드 액션' });
  const action = fixture.getByRole('button', { name: '실행', exact: true });
  await fab.press('Enter');
  await page.keyboard.press(tab);
  await expect(action).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(fab).toBeFocused();
  await expect(fab).toHaveAttribute('aria-expanded', 'false');
  await expect(fixture.getByLabel('액션 횟수')).toHaveText('0');
  await fab.press('Space');
  await page.keyboard.press(tab);
  await page.keyboard.press('Enter');
  await expect(fab).toHaveAttribute('aria-expanded', 'false');
  await expect(fab).toBeFocused();
  await expect(fixture.getByLabel('액션 횟수')).toHaveText('1');
  await fab.press('Enter');
  await page.keyboard.press(tab);
  await page.keyboard.press(tab);
  await expect(fixture.getByRole('button', { name: '포커스 이동' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(fab).toHaveAttribute('aria-expanded', 'false');
  await expect(fixture.getByRole('button', { name: '액션 목적지' })).toBeFocused();
}
