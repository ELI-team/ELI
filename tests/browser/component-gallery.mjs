import assert from 'node:assert/strict';
import { expect } from '@playwright/test';

export const galleryCss = `body{margin:0;font:16px/1.5 Arial,sans-serif;background:white} .gallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px;padding:24px;box-sizing:border-box} .gallery-case{min-width:0} .gallery-case h2{font:600 16px/1.5 Arial,sans-serif;margin:0 0 12px} .gallery-stage{box-sizing:border-box;width:100%;min-height:100px;padding:16px;position:relative;display:flex;align-items:center;gap:8px;flex-wrap:wrap} .gallery-stage[data-tall]{height:400px;align-items:flex-start;transform:translateZ(0)} [data-component="fab-menu"] .gallery-stage{align-items:flex-end;justify-content:flex-end} @media(max-width:600px){.gallery{grid-template-columns:minmax(0,1fr);padding:12px}}`;

/** 레지스트리의 공개 항목을 전부 import하며 빈 대체 예시로 누락을 숨기지 않아요. */
export function gallerySource(items, { utilities = true } = {}) {
  const samples = {
    alert: '<Alert status="success" title="알림" message="완료했어요" />',
    badge: '<Badge label="완료" />',
    button: '<><Button label="실행" onClick={()=>setAction("button")} /><Button label="비활성" disabled /></>',
    checkbox: '<Checkbox aria-label="Gallery checkbox" />',
    chip: '<><Chip selected={selected} onSelectedChange={setSelected}>선택</Chip><Chip variant="filter" label="분야" options={[{value:"a",label:"개발"}]} onClick={()=>setAction("filter")} />{!removed&&<Chip variant="removable" onRemove={()=>setRemoved(true)}>삭제</Chip>}</>',
    divider: '<Divider />',
    drawer: '<NavigationDrawer aria-label="Gallery drawer"><NavigationDrawerCategory label="문서"/><NavigationDrawerMenu label="주 메뉴" value="main" subItems={[{value:"sub",label:"하위 메뉴"}]}/></NavigationDrawer>',
    fab: '<Fab label="Gallery FAB" onClick={()=>setAction("fab")} />',
    'fab-menu': '<FabMenu label="Gallery actions" items={[{id:"one",label:"첫 액션",onClick:()=>setAction("fab-menu")}]} />',
    'fab-menu-segment': '<FabMenuSegment label="Gallery segment" onClick={()=>setAction("fab-menu-segment")} />',
    'icon-button': '<IconButton aria-label="Gallery icon" onClick={()=>setAction("icon-button")} />',
    indicator: '<ProgressIndicator aria-label="Gallery progress" progress={50}/>',
    'menu-item': '<MenuItem shortcut="⌘K" onClick={()=>setAction("menu-item")}>메뉴</MenuItem>',
    modal: '<><Button label="Gallery modal" icon={null} onClick={()=>setOpen(true)} /><Modal open={open} onOpenChange={setOpen} title="Gallery dialog" positiveAction="완료" secondaryAction="취소" /></>',
    'navigation-bar': '<NavigationBar aria-label="Gallery bar" items={items}/>',
    'navigation-bar-glass': '<NavigationBarGlass aria-label="Gallery glass" items={items}/>',
    'navigation-bar-glass-item': '<NavigationBarGlassItem label="Gallery glass item" outlinedIcon="○" filledIcon="●" onClick={()=>setAction("navigation-bar-glass-item")}/>',
    'navigation-bar-item': '<NavigationBarItem label="Gallery bar item" outlinedIcon="○" filledIcon="●" onClick={()=>setAction("navigation-bar-item")}/>',
    'navigation-drawer-category': '<NavigationDrawerCategory label="카테고리"/>',
    'navigation-drawer-item': '<NavigationDrawerItem label="Gallery drawer item" expandable subItems={<NavigationDrawerItem variant="sub-menu" label="세부 항목"/>}/>',
    'navigation-drawer-menu': '<NavigationDrawer aria-label="Gallery menu"><NavigationDrawerMenu label="독립 메뉴" value="main" subItems={[{value:"sub",label:"세부 메뉴"}]}/></NavigationDrawer>',
    radio: '<><Radio aria-label="Gallery radio one" name="gallery-radio" value="one" defaultChecked/><Radio aria-label="Gallery radio two" name="gallery-radio" value="two"/></>',
    'segment-control': '<SegmentControl aria-label="Gallery segments" options={[{value:"one",label:"하나"},{value:"two",label:"둘"}]}/>',
    select: '<Select label="Gallery select" options={[{value:"one",label:"하나"},{value:"two",label:"둘"}]}/>',
    slider: '<Slider aria-label="Gallery slider" defaultValue={40}/>',
    snackbar: '<SnackBar duration={0} action="실행" onAction={()=>setAction("snackbar")}>안내 메시지</SnackBar>',
    spinner: '<LoadingIndicator aria-label="Gallery spinner" progress={50}/>',
    tab: '<div role="tablist" aria-label="Gallery tabs"><Tab label="Gallery tab" defaultActive={false}/></div>',
    'text-field': '<TextField label="Gallery field"/>',
    textarea: '<TextArea label="Gallery area"/>',
    toggle: '<Toggle aria-label="Gallery toggle"/>',
    tooltip: '<Tooltip>도움말 내용</Tooltip>',
  };
  assert.deepEqual(Object.keys(samples).sort(), items.map(item => item.id).sort());
  const imports = items.map(item => `import {${item.name}} from './components/ui/${item.id}';`).join('\n');
  const cases = items.map(item => {
    const sample = utilities
      ? samples[item.id].replace(/<([A-Z]\w*)(?=[\s/>])/g, '<$1 className={customized ? "m-[7px]" : undefined}')
      : samples[item.id];
    const tall = item.id === 'fab-menu' || (utilities && item.id === 'modal') ? ' data-tall' : '';
    return `<section className="gallery-case" data-component="${item.id}"><h2>${item.name}</h2><div className="gallery-stage"${tall}>${sample}</div></section>`;
  }).join('\n');
  return `'use client';\nimport {useState} from 'react';\n${imports}
export function Gallery(){
 const [action,setAction]=useState('');const [removed,setRemoved]=useState(false);const [open,setOpen]=useState(false);const [selected,setSelected]=useState(false);
 ${utilities ? "const [customized,setCustomized]=useState(false);" : ''}
 const items=[{value:'one',label:'첫 메뉴',outlinedIcon:'○',filledIcon:'●'},{value:'two',label:'둘째 메뉴',outlinedIcon:'○',filledIcon:'●'}];
 return <><div className="gallery">${cases}</div><output data-testid="gallery-action">{action}</output>${utilities ? '<button onClick={()=>setCustomized(true)}>Apply utilities</button>' : ''}</>;
}`;
}

/** Tailwind가 없는 화면과 같은 브라우저의 실제 ELI 선언 계산값을 비교해요. */
export async function styleSnapshot(page) {
  return page.evaluate(async () => {
    const rules = [];
    const visit = list => {
      for (const rule of list) {
        if (rule.type === CSSRule.MEDIA_RULE && !matchMedia(rule.conditionText).matches) continue;
        if (rule.selectorText?.includes('.eli-')) rules.push(rule);
        if (rule.cssRules) visit(rule.cssRules);
      }
    };
    for (const sheet of document.styleSheets) visit(sheet.cssRules);
    const result = {};
    for (const sample of document.querySelectorAll('[data-component]')) {
      const elements = [...sample.querySelectorAll('[class]')].filter(element => [...element.classList].some(name => name.startsWith('eli-')));
      result[sample.dataset.component] = elements.map(element => {
        const properties = new Set();
        for (const rule of rules) {
          try { if (element.matches(rule.selectorText)) for (const property of rule.style) properties.add(property); }
          catch { /* 가상 요소는 element.matches의 검사 대상이 아니에요. */ }
        }
        const style = getComputedStyle(element);
        return { className: element.getAttribute('class'), values: Object.fromEntries([...properties].sort().filter(name => {
          if (name.startsWith('--') || /^(animation|transition|transform|translate|rotate|scale)/.test(name)) return false;
          // border: 0의 색상은 보이지 않으며 UA currentColor 차이로 UI 회귀를 오판하지 않아요.
          if (/^border-(top|right|bottom|left)-color$/.test(name) && style.getPropertyValue(name.replace('-color','-width')) === '0px') return false;
          return true;
        }).map(name => [name, style.getPropertyValue(name)])) };
      });
    }
    // Vite의 data URL과 Next.js의 파일 URL은 SVG의 실제 내용으로 비교해요.
    for (const nodes of Object.values(result)) for (const node of nodes) {
      const image = node.values['background-image'];
      const url = image?.match(/^url\("(.+)"\)$/)?.[1];
      if (!url) continue;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`배경 에셋 로딩 실패: ${url}`);
      const document = new DOMParser().parseFromString(await response.text(),'image/svg+xml');
      if (document.querySelector('parsererror')) throw new Error(`SVG 해석 실패: ${url}`);
      const canonical = element => [element.tagName,[...element.attributes].map(attribute=>[attribute.name,attribute.value]).sort(),[...element.children].map(canonical),element.children.length ? '' : element.textContent.trim()];
      node.values['background-image'] = JSON.stringify(canonical(document.documentElement));
    }
    return result;
  });
}

export async function galleryInteractions(page, { touch = false, verifyDrawerFocus = false } = {}) {
  const sample = id => page.locator(`[data-component="${id}"]`);
  const action = page.getByTestId('gallery-action');
  const activate = locator => touch ? locator.tap() : locator.click();
  for (const id of ['button','icon-button','menu-item','fab','fab-menu-segment','navigation-bar-item','navigation-bar-glass-item']) {
    await activate(sample(id).getByRole('button').first()); await expect(action).toHaveText(id);
  }
  await activate(sample('checkbox').getByRole('checkbox'));
  await expect(sample('checkbox').getByRole('checkbox')).toBeChecked();
  await activate(sample('radio').getByRole('radio').last());
  await expect(sample('radio').getByRole('radio').last()).toBeChecked();
  await expect(sample('radio').getByRole('radio').first()).not.toBeChecked();
  const toggle = sample('toggle').getByRole('switch');
  await activate(toggle); await expect(toggle).toHaveAttribute('aria-checked','true');
  const chip = sample('chip');
  await activate(chip.getByRole('button',{name:'선택',exact:true}));
  await expect(chip.getByRole('button',{name:'선택',exact:true})).toHaveAttribute('aria-pressed','true');
  await activate(chip.getByRole('button',{name:'분야'})); await expect(action).toHaveText('filter');
  await activate(chip.getByRole('button',{name:'삭제',exact:true}).last());
  await expect(chip.getByText('삭제',{exact:true})).toHaveCount(0);
  for (const id of ['text-field','textarea']) {
    const input = sample(id).getByRole('textbox'); await input.fill('Tailwind 입력'); await expect(input).toHaveValue('Tailwind 입력');
  }
  const select = sample('select').locator('.eli-select__trigger');
  await activate(select); await activate(sample('select').getByRole('option',{name:'둘'})); await expect(select).toContainText('둘');
  for (const id of ['navigation-bar','navigation-bar-glass']) {
    const button = sample(id).getByRole('button',{name:'둘째 메뉴'}); await activate(button); await expect(button).toHaveAttribute('aria-current','page');
  }
  for (const [id,label] of [['drawer','주 메뉴'],['navigation-drawer-item','Gallery drawer item'],['navigation-drawer-menu','독립 메뉴']]) {
    const button = sample(id).getByRole('button', { name: label, exact: true });
    const subItems = sample(id).locator('.eli-navigation-drawer-item__sub-items').first();
    await activate(button);
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    if (verifyDrawerFocus) assert.equal(await subItems.evaluate(list => list.inert), false);
    await activate(button);
    await expect(button).toHaveAttribute('aria-expanded', 'false');
    if (verifyDrawerFocus) assert.equal(await subItems.evaluate(list => list.inert), true);
  }
  const tab=sample('tab').getByRole('tab');await activate(tab);await expect(tab).toHaveAttribute('aria-selected','true');
  const segment=sample('segment-control').getByRole('radio',{name:'둘'});await activate(segment);await expect(segment).toHaveAttribute('aria-checked','true');
  const slider = sample('slider').getByRole('slider');
  const before = await slider.inputValue();
  if (touch) {
    const bounds = await slider.boundingBox();
    assert.ok(bounds);
    await slider.tap({ position: { x: bounds.width * 0.75, y: bounds.height / 2 } });
  } else {
    await slider.press('ArrowRight');
  }
  await expect(slider).not.toHaveValue(before);
  await activate(sample('snackbar').getByRole('button',{name:'실행'}));await expect(action).toHaveText('snackbar');
  const fab=sample('fab-menu').getByRole('button',{name:'Gallery actions',exact:true});await activate(fab);await expect(fab).toHaveAttribute('aria-expanded','true');
  await activate(sample('fab-menu').getByRole('button',{name:'첫 액션',exact:true}));await expect(action).toHaveText('fab-menu');
  const opener = sample('modal').getByRole('button', { name: 'Gallery modal', exact: true });
  const dialog = page.getByRole('dialog');
  if (touch) {
    await opener.tap();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: '취소' }).tap();
  } else {
    await opener.press('Enter');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
  }
  await expect(dialog).toHaveCount(0);
  return ['click','input','chip-selection-removal',touch ? 'touch-slider' : 'keyboard-slider','navigation','drawer','fab-menu',touch ? 'modal-touch-dismiss' : 'modal-focus'];
}

export async function checkGalleryUtilities(page) {
  const opener = page.getByRole('button', { name: 'Gallery modal', exact: true });
  await page.getByRole('button',{name:'Apply utilities',exact:true}).click();
  await opener.click();await expect(page.getByRole('dialog')).toBeVisible();
  const forwarded=await page.locator('[data-component]').evaluateAll(cases=>cases.map(sample=>({id:sample.dataset.component,values:[...sample.querySelectorAll('[class]')].filter(element=>element.classList.contains('m-[7px]')).map(element=>getComputedStyle(element).marginTop)})));
  for(const item of forwarded)assert.ok(item.values.length>0&&item.values.every(value=>value==='7px'),`${item.id} className utility 전달`);
  await page.keyboard.press('Escape');
}
