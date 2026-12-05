import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import net from 'node:net';
import { createRequire } from 'node:module';
import { build } from 'vite';
import { chromium, webkit, expect } from '@playwright/test';
import { candidate, consumerFixture, hash, json, root, work } from './fixtures.mjs';

const require = createRequire(join(root, 'packages/tailwind/package.json'));
const postcss = require('postcss');
const packed = await candidate();
const reports = [];
const versions = ['3.4.19', '4.0.17', '4.3.5'];
const requested = process.argv.find(arg => arg.startsWith('--version='))?.split('=')[1];
const targets = process.argv.find(arg => arg.startsWith('--framework='))?.split('=')[1];

async function port() {
  return await new Promise(resolve => { const socket = net.createServer(); socket.listen(0, '127.0.0.1', () => { const address = socket.address().port; socket.close(() => resolve(address)); }); });
}

async function browserChecks(url, framework, version) {
  const checked = [];
  for (const [name, engine] of Object.entries({ chromium, webkit })) {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 1024, height: 768 } });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      await page.goto(url, { waitUntil: 'networkidle' });
      const base = page.locator('#default');
      await expect(base).toHaveCSS('background-color', 'rgb(53, 132, 251)');
      await expect(base).toHaveCSS('height', '48px');
      await expect(base).toHaveCSS('padding-left', '16px');
      const custom = page.locator('#custom');
      await expect(custom).toHaveCSS('width', '240px');
      await expect(custom).toHaveCSS('height', '60px');
      await expect(custom).toHaveCSS('padding-left', '24px');
      await expect(custom).toHaveCSS('background-color', 'rgb(124, 58, 237)');
      await expect(custom.locator('span').last()).toHaveCSS('font-size', '16px');
      await custom.hover();
      await expect(custom).toHaveCSS('background-color', 'rgb(109, 40, 217)');
      await page.mouse.down();
      await expect(custom).toHaveCSS('background-color', 'rgb(91, 33, 182)');
      await page.mouse.up();
      await expect(page.locator('#count')).toHaveText('1');
      await page.mouse.move(1000, 750);
      await custom.focus();
      await expect(custom).toBeFocused();
      await expect(custom).toHaveCSS('outline-color', 'rgb(255, 0, 0)');
      await expect(page.locator('#disabled')).toHaveCSS('background-color', 'rgb(196, 181, 253)');
      await expect(page.locator('#inline')).toHaveCSS('background-color', 'rgb(17, 34, 51)');
      await expect(page.locator('#tokens')).toHaveCSS('padding-left', '16px');
      await expect(page.locator('#tokens')).toHaveCSS('border-radius', '8px');
      await expect(page.locator('#tokens')).toHaveCSS('font-weight', '600');
      assert.deepEqual(await page.locator('#tokens').evaluate(element => {
        const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d'); context.fillStyle = getComputedStyle(element).color; context.fillRect(0, 0, 1, 1);
        return [...context.getImageData(0, 0, 1, 1).data];
      }), [2, 8, 18, 255]);
      const alpha = await page.locator('#alpha').evaluate(element => {
        const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d');
        const pixel = color => { context.clearRect(0,0,1,1); context.fillStyle=color; context.fillRect(0,0,1,1); return [...context.getImageData(0,0,1,1).data].join(','); };
        return pixel(getComputedStyle(element).backgroundColor) === pixel('rgb(53 132 251 / 50%)');
      });
      assert.ok(alpha, `${framework} ${version} ${name}: 색상 /50`);
      await expect(page.locator('#css-module')).toHaveCSS('color', 'rgb(12, 34, 56)');
      await expect(page.locator('#module')).toHaveCSS('color', 'rgb(12, 34, 56)');
      await expect(page.locator('#product')).toHaveCSS('color', 'rgb(18, 52, 86)');
      await expect(page.locator('#product')).toHaveCSS('text-decoration-line', 'underline');
      await expect(page.locator('#responsive')).toHaveCSS('width', '160px');
      await page.setViewportSize({ width: 375, height: 812 });
      await expect(page.locator('#responsive')).toHaveCSS('width', '80px');
      const input = page.getByLabel('입력', { exact: true });
      await input.fill('Tailwind'); await expect(input).toHaveValue('Tailwind');
      await page.getByRole('button', { name: '입력 내용 지우기' }).click();
      await expect(input).toHaveValue('');
      const select = page.locator('.eli-select__trigger');
      await select.click();
      await page.getByRole('option', { name: '하나' }).click();
      await expect(select).toContainText('하나');
      await page.getByRole('checkbox', { name: '체크' }).check();
      const opener = page.getByRole('button', { name: '모달 열기' });
      await opener.focus();
      await page.keyboard.press('Enter');
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(opener).toBeFocused();
      assert.deepEqual(errors, [], `${framework} ${version} ${name} 콘솔/hydration`);
      checked.push(name);
    } finally { await browser.close(); }
  }
  return checked;
}

for (const version of versions.filter(version => !requested || version === requested)) {
  for (const framework of ['vite', 'next'].filter(framework => !targets || framework === targets)) {
    const fixture = await consumerFixture(`${framework}-${version}`, framework, version, packed);
    const setup = JSON.parse(execFileSync(process.execPath, [packed.cli, 'setup', '--cwd', fixture.directory, '--json'], { encoding: 'utf8' }));
    assert.equal(setup.state, 'ready');
    execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '-p', join(fixture.directory, 'tsconfig.json')], { stdio: 'inherit' });
    const number = await port();
    let server;
    if (framework === 'vite') {
      await build({ root: fixture.directory, configFile: false, logLevel: 'error', build: { minify: true } });
      server = spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), 'preview', fixture.directory, '--host', '127.0.0.1', '--port', String(number), '--strictPort'], { cwd: fixture.directory, stdio: 'pipe' });
    } else {
      execFileSync(process.execPath, [join(root, 'node_modules/next/dist/bin/next'), 'build'], { cwd: fixture.directory, env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' }, stdio: 'inherit', timeout: 180_000 });
      server = spawn(process.execPath, [join(root, 'node_modules/next/dist/bin/next'), 'start', '-H', '127.0.0.1', '-p', String(number)], { cwd: fixture.directory, stdio: 'pipe' });
    }
    let output = '';
    server.stdout.on('data', text => { output += text; }); server.stderr.on('data', text => { output += text; });
    try {
      const url = `http://127.0.0.1:${number}`;
      let html;
      for (let attempt = 0; attempt < 100; attempt++) {
        assert.equal(server.exitCode, null, output);
        try { const response = await fetch(url); if (response.ok) { html = await response.text(); break; } } catch { /* 서버 시작만 짧은 간격으로 확인해요. */ }
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      assert.ok(html, output);
      if (framework === 'next') assert.ok(html.includes('기본') && html.includes('토큰') && html.includes('입력'), '서버 HTML에서 UI가 보여야 해요.');
      const browsers = await browserChecks(url, framework, version);
      if (framework === 'vite') {
        const entry = join(fixture.directory, 'src/main.tsx');
        const text = await readFile(entry, 'utf8');
        await writeFile(entry, text.replace('import "./global.css";', '') + '\nimport "./global.css";\n');
        await build({ root: fixture.directory, configFile: false, logLevel: 'error', build: { minify: true } });
        // 컴포넌트 CSS가 먼저 로드되는 경우도 기본값과 utility 우선순위가 같아야 해요.
        for (const engine of [chromium, webkit]) {
          const browser = await engine.launch();
          try {
            const page = await browser.newPage(); await page.goto(url, { waitUntil: 'networkidle' });
            await expect(page.locator('#default')).toHaveCSS('background-color', 'rgb(53, 132, 251)');
            await expect(page.locator('#default')).toHaveCSS('padding-left', '16px');
            await expect(page.locator('#custom')).toHaveCSS('background-color', 'rgb(124, 58, 237)');
          } finally { await browser.close(); }
        }
      }
      const cssFiles = [];
      const jsFiles = [];
      async function collect(folder) { for (const entry of await readdir(folder, { withFileTypes: true })) { const path = join(folder, entry.name); if (entry.isDirectory()) await collect(path); else if (entry.name.endsWith('.css')) cssFiles.push(path); else if (entry.name.endsWith('.js')) jsFiles.push(path); } }
      await collect(join(fixture.directory, framework === 'vite' ? 'dist' : '.next/static'));
      const css = (await Promise.all(cssFiles.map(path => readFile(path, 'utf8')))).join('\n');
      const js = (await Promise.all(jsFiles.map(path => readFile(path, 'utf8')))).join('\n');
      assert.ok(css.includes('eli-button') && !css.includes('eli-tailwind setup'));
      assert.ok(!js.includes('eli-tailwind:') && !js.includes('NEEDS_REVIEW'), '설정 도구를 브라우저 번들에 포함하지 않아요.');
      const report = { framework, version, browsers, loadingOrders: framework === 'vite' ? ['tailwind-first', 'eli-first'] : ['next-route-chunks'], sha256: packed.sha256, cssBytes: Buffer.byteLength(css), cssSha256: hash(css), setupInBrowser: false };
      reports.push(report);
      console.log(JSON.stringify(report));
    } finally { server.kill('SIGTERM'); }
  }
}

// prefix·사용자 theme·플러그인은 v3/v4 각각 실제 컴파일 결과로 확인해요.
for (const major of [3, 4]) {
  const probe = await consumerFixture(`prefix-${major}`, 'vite', major === 3 ? '3.4.19' : '4.3.5', packed);
  const css = major === 3 ? '@tailwind utilities;' : '@import "tailwindcss" prefix(tw) source(none);\n@import "@eli-design/tailwind/v4.css";\n@theme { --color-product: #123456; }\n@utility product-utility { text-decoration-line: underline; }\n@source inline("tw:bg-eli-background-default tw:p-eli-4 tw:text-product tw:product-utility");';
  const plugin = major === 3 ? require('tailwind-v3')({ content: [{ raw: '<div class="tw-bg-eli-background-default tw-p-eli-4 tw-text-product tw-product-utility"></div>' }], prefix: 'tw-', theme: { extend: { colors: { product: '#123456' } } }, plugins: [require(join(packed.tool, 'dist/v3.cjs')), ({ addUtilities }) => addUtilities({ '.product-utility': { 'text-decoration-line': 'underline' } })] }) : require('postcss-v4')();
  const result = await postcss([plugin]).process(css, { from: join(probe.directory, 'src/probe.css') });
  assert.ok(result.css.includes('tw-') || result.css.includes('tw\\:'));
  assert.ok(result.css.includes('--eli-background-default') && result.css.includes('--eli-layout-scale-4'));
  assert.match(result.css, /(?:#123456|18 52 86)/); assert.ok(result.css.includes('underline'));
}

await writeFile(join(work, 'consumer-report.json'), json({ candidate: packed, reports }));
