import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { resolve, join } from 'node:path';
import { chromium, webkit, expect } from '@playwright/test';
import { componentPages } from '../../apps/docs/frontend/features/docs-catalog/catalog.ts';

const root = resolve('.');
const work = join(root, '.artifacts/docs-mobile');
await mkdir(work, { recursive: true });
const routes = ['/', '/foundation/color', '/foundation/color?tab=semantic', '/foundation/typography', '/foundation/layout', ...componentPages.map(({ id }) => `/components/${id}`)];
const widths = [320, 375, 390, 767];
const results = [];
const probe = createServer();
await new Promise(done => probe.listen(0, '127.0.0.1', done));
const port = probe.address().port;
await new Promise(done => probe.close(done));
const server = spawn(process.execPath, [join(root, 'node_modules/next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', String(port)], { cwd: join(root, 'apps/docs'), stdio: 'ignore' });
const base = `http://127.0.0.1:${port}`;

/** 페이지 넘침과 허용된 내부 스크롤을 구분하고, 화면 밖의 조작 요소를 숨겨 통과하지 않아요. */
async function checkGeometry(page, route, width) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} ${width}px: 페이지 가로 넘침`);
  await expect(page.locator('.docs-shell__toc')).not.toBeVisible();
  await expect(page.locator('.docs-shell__sidebar')).not.toBeVisible();
  const outside = await page.locator('.doc-preview-case > :not(code), .foundation-type-metrics dd').evaluateAll(elements => elements.flatMap(element => {
    const box = element.getBoundingClientRect();
    return box.width > 0 && (box.x < -1 || box.right > innerWidth + 1) ? [element.className] : [];
  }));
  assert.deepEqual(outside, [], `${route} ${width}px: 비교 예시·타이포 값 잘림`);
  if (route === '/foundation/layout') {
    assert.ok(await page.locator('.docs-table').evaluateAll(elements => elements.every(element => element.scrollWidth <= element.clientWidth + 1)), '짧은 Layout 표에 불필요한 가로 스크롤이 없어요.');
    const aligned = await page.locator('.foundation-spacing__gap > div').evaluateAll(elements => elements.every(element => {
      const box = element.getBoundingClientRect(), parent = element.parentElement.getBoundingClientRect();
      return Math.abs(box.x + box.width / 2 - parent.x - parent.width / 2) < 1;
    }));
    assert.ok(aligned, 'gap 예시 중앙 정렬');
    if (width < 500) assert.ok(await page.locator('.foundation-spacing figure').evaluateAll(elements => elements.every(element => {
      const box = element.getBoundingClientRect(), parent = element.parentElement.getBoundingClientRect();
      return Math.abs(box.x + box.width / 2 - parent.x - parent.width / 2) < 1;
    })), 'padding 예시 중앙 정렬');
  }
  if (route === '/foundation/typography') {
    await expect(page.locator('[data-typography-style]')).toHaveCount(9);
    await expect(page.locator('.foundation-type-metrics dt').first()).toHaveText('font-size');
  }
  if (route === '/components/badge') {
    const heading = page.locator('#example-labels');
    await expect(heading.locator('.doc-api__requirement')).toHaveText('필수');
    await expect(page.locator('[data-prop="size"] .doc-api__default')).toHaveText("'medium'");
    await expect(heading.locator('..').locator('..').locator('.doc-property__meta .doc-api__requirement')).toHaveCount(0);
  }
  if (route === '/components/fab') await expect(page.locator('.doc-intro').getByText('Mobile', { exact: true })).toHaveCount(0);
  const header = page.locator('.docs-shell__header');
  if (await header.count()) {
    const before = await header.boundingBox();
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    const after = await header.boundingBox();
    assert.equal(after.y, before.y, '헤더는 본문 스크롤에 흔들리지 않아요.');
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  }
}

/** 짧은 가로 화면에서도 닫기·포커스·스크롤 복원이 가능한지 실제로 조작해요. */
async function checkInteractions(page, viewport, engine) {
  await page.setViewportSize(viewport);
  await page.goto(`${base}/components/chip`);
  const stylesBefore = await page.evaluate(() => [document.body.style.overflow, document.documentElement.style.overflow, document.body.style.paddingRight]);
  const filterTrigger = page.getByRole('button', { name: '성별', exact: true });
  await filterTrigger.click();
  const filter = page.getByRole('dialog', { name: '필터', exact: true });
  await expect(filter).toBeVisible();
  await expect(filter).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  const close = filter.getByRole('button', { name: '필터 닫기' });
  const box = await close.boundingBox();
  assert.ok(box.y >= 0 && box.y + box.height <= viewport.height, '필터 닫기 버튼은 화면 안에 있어요.');
  await filter.getByRole('tab', { name: '소재', exact: true }).click();
  await expect(filter.getByRole('checkbox')).toHaveCount(6);
  await filter.getByRole('checkbox').last().check();
  await expect(filter.getByRole('checkbox').last()).toBeChecked();
  await page.screenshot({ path: join(work, `${engine}-filter-${viewport.width}x${viewport.height}.png`) });
  await close.click();
  await expect(filter).toBeHidden();
  await expect(filterTrigger).toBeFocused();
  assert.deepEqual(await page.evaluate(() => [document.body.style.overflow, document.documentElement.style.overflow, document.body.style.paddingRight]), stylesBefore);

  const menuTrigger = page.getByRole('button', { name: '메뉴 열기' });
  await menuTrigger.focus(); await menuTrigger.click();
  const menu = page.getByRole('dialog', { name: '모바일 문서 메뉴' });
  await expect(menu).toBeVisible();
  await page.keyboard.press('Shift+Tab');
  assert.ok(await menu.evaluate(element => element.contains(document.activeElement)));
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden(); await expect(menuTrigger).toBeFocused();
  const searchTrigger = page.getByRole('button', { name: '검색 열기' });
  await searchTrigger.focus(); await searchTrigger.click();
  const search = page.getByRole('dialog', { name: '문서 검색' });
  await search.getByRole('searchbox').fill('버튼');
  await expect(search.getByRole('button', { name: 'Button', exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(search).toBeHidden(); await expect(searchTrigger).toBeFocused();

  await page.goto(`${base}/components/modal`);
  const modalTrigger = page.locator('section[aria-labelledby="usage"]').getByRole('button', { name: '모달 열기', exact: true });
  await modalTrigger.click();
  const modal = page.getByRole('dialog');
  await expect(modal).toBeVisible();
  await page.keyboard.press('Tab');
  assert.ok(await modal.evaluate(element => element.contains(document.activeElement)));
  await page.keyboard.press('Escape');
  await expect(modal).toBeHidden(); await expect(modalTrigger).toBeFocused();
  await page.goto(`${base}/components/select`);
  const select = page.locator('section[aria-labelledby="example-controlled"]');
  await select.getByRole('button').first().click();
  await select.getByRole('option', { name: '디자인', exact: true }).click();
  await expect(select.getByRole('button').first()).toContainText('디자인');
  await page.goto(`${base}/components/fab`);
  const fab = page.locator('section[aria-labelledby="example-menu"]');
  await fab.getByRole('button', { name: '추가', exact: true }).click();
  await fab.getByRole('button', { name: '사진 추가', exact: true }).click();
  await expect(fab.getByRole('button', { name: '추가', exact: true })).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
}

try {
  for (let i = 0; i < 100; i++) {
    try { if ((await fetch(base)).ok) break; } catch { /* 프로덕션 서버 준비를 기다려요. */ }
    await new Promise(done => setTimeout(done, 100));
  }
  for (const [name, engine] of Object.entries({ chromium, webkit })) {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true });
      // 화면 너비만 바꾼 재방문도 초기 HTML을 검사하도록 브라우저 HTTP 캐시를 끄고 요청은 그대로 전달해요.
      await page.route('**/*', route => route.continue());
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      for (const width of widths) {
        await page.setViewportSize({ width, height: 812 });
        for (const route of routes) {
          const response = await page.goto(`${base}${route}`);
          assert.equal(response.status(), 200, route);
          const html = await response.text();
          if (route === '/') assert.ok(html.includes('Foundation 확인하기'), '홈 진입 버튼의 서버 HTML');
          else assert.match(html, /<h1[ >]/, '초기 HTML에 제목을 포함해요.');
          await page.evaluate(() => document.fonts.ready);
          await checkGeometry(page, route, width);
          results.push({ engine: name, width, route });
          if (width === 375 && ['/', '/foundation/typography', '/foundation/layout', '/components/alert', '/components/text-field', '/components/badge'].includes(route)) {
            await page.screenshot({ path: join(work, `${name}-${route.replace(/[^a-z0-9]/gi, '-') || 'home'}.png`), fullPage: true });
          }
        }
      }
      for (const viewport of [{ width: 375, height: 812 }, { width: 667, height: 320 }]) await checkInteractions(page, viewport, name);
      await page.setViewportSize({ width: 1440, height: 1000 });
      for (const route of ['/foundation/typography', '/foundation/layout', '/components/badge', '/components/alert', '/components/text-field']) {
        await page.goto(`${base}${route}`);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route}: 데스크톱 넘침`);
      }
      assert.deepEqual(errors, []);
      console.log(`${name}: ${routes.length}개 화면 × ${widths.length}개 너비, 짧은 가로 화면·포커스·오버레이 통과`);
    } catch (error) {
      throw new Error(`${name}: ${error.message}`, { cause: error });
    } finally { await browser.close(); }
  }
  await writeFile(join(work, 'result.json'), JSON.stringify({ cases: results, widths, landscape: '667x320', realDevices: false, apiChanged: false }, null, 2));
} finally { server.kill('SIGTERM'); }
