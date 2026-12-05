import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, preview } from 'vite';
import AxeBuilder from '@axe-core/playwright';
import { chromium, devices, expect, firefox, webkit } from '@playwright/test';
import { galleryCss, galleryInteractions, gallerySource, styleSnapshot } from './component-gallery.mjs';
import { checkConsumerForm, formSource } from './consumer-form.mjs';
import { checkPopupKeyboard, popupKeyboardFixture } from './popup-keyboard.mjs';
import { selectFiles } from '../registry/fixtures.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const registry = resolve(process.env.ELI_REGISTRY_DIR ?? join(root, '.artifacts/registry'));
const cli = resolve(process.env.ELI_CLI_BINARY ?? join(root, 'packages/cli/dist/cli.mjs'));
const artifactRoot = join(root, '.artifacts/component-consumer');
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const json = value => `${JSON.stringify(value, null, 2)}\n`;
await mkdir(artifactRoot, { recursive: true });
const project = await mkdtemp(join(artifactRoot, 'run-'));
await mkdir(join(project, 'src'));
console.log(`검수 앱과 결과를 보관해요. ${project}`);

const registryBytes = await readFile(join(registry, 'registry.json'));
const index = JSON.parse(registryBytes);
const items = index.items.filter(item => item.kind === 'component');
const { devDependencies } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
await writeFile(join(project, 'package.json'), json({
  name: 'eli-source-consumer', private: true, type: 'module',
  dependencies: { react: devDependencies.react, 'react-dom': devDependencies['react-dom'] },
}));
const cliArgs = args => execFileSync(process.execPath, [cli, ...args, '--cwd', project, '--json'], { encoding: 'utf8' });
const { version: cliVersion } = JSON.parse(cliArgs(['--version']));
const initialized = JSON.parse(cliArgs(['init', '--registry', process.env.ELI_REGISTRY_URL ?? registry]));
assert.equal(initialized.config.registrySha256, digest(registryBytes));
cliArgs(['add', '--all']);
const installed = JSON.parse(cliArgs(['status']));
assert.equal(installed.version, index.version);
assert.ok(installed.files.every(file => file.state === 'unchanged'));
const expected = await selectFiles(registry, items.map(item => item.id));
for (const [path, source] of expected.files) {
  assert.deepEqual(await readFile(join(project, installed.directory, path)), Buffer.from(source), path);
}
const entries = new Map(installed.entries.map(entry => [entry.id, entry]));
for (const item of items) {
  const entry = expected.selected.get(item.id).entry;
  assert.equal(entries.get(item.id)?.path, `${installed.directory}/${entry.path}`);
  assert.equal(entries.get(item.id)?.export, entry.export);
}

await writeFile(join(project, 'src/Gallery.tsx'), gallerySource(items, { utilities: false }));
await writeFile(join(project, 'src/ConsumerForm.tsx'), formSource);
await writeFile(join(project, 'src/PopupKeyboardFixture.tsx'), `import { useRef, useState } from 'react';
import { FabMenu } from './components/ui/fab-menu';
import { Select } from './components/ui/select';
${popupKeyboardFixture}
export { PopupKeyboardFixture };
`);
await writeFile(join(project, 'src/assets.d.ts'), "declare module '*.css';\n");
await writeFile(join(project, 'src/main.tsx'), `import './preview.css';
import { createRoot } from 'react-dom/client';
import { Gallery } from './Gallery';
import { ConsumerForm } from './ConsumerForm';
import { PopupKeyboardFixture } from './PopupKeyboardFixture';
createRoot(document.getElementById('root')!).render(<main><h1>ELI 실사용 검수</h1><ConsumerForm/><Gallery/><PopupKeyboardFixture/></main>);
`);
await writeFile(join(project, 'src/preview.css'), `${galleryCss}
h1 { margin: 16px 24px; }
.consumer-form { max-width: 36rem; padding: 0 24px 24px; }
.consumer-form form { display: grid; grid-template-columns: minmax(0, 1fr); gap: 12px; }
.consumer-form label { display: flex; align-items: center; gap: 8px; }
.form-actions { display: flex; flex-wrap: wrap; gap: 8px; }
.form-result { overflow-wrap: anywhere; }
`);
await writeFile(join(project, 'index.html'), `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><title>ELI 실사용 검수</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`);
await writeFile(join(project, 'tsconfig.json'), json({
  extends: join(root, 'tsconfig.base.json'), compilerOptions: { noEmit: true }, include: ['src'],
}));
execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '-p', join(project, 'tsconfig.json')], { stdio: 'inherit' });
await build({ root: project, configFile: false, logLevel: 'error' });

const server = await preview({ root: project, configFile: false, preview: { host: '127.0.0.1', port: 0 } });
const url = `http://127.0.0.1:${server.httpServer.address().port}`;
if (process.argv.includes('--preview')) {
  console.log(`브라우저에서 열어요. ${url}\n종료하려면 Ctrl+C를 눌러요.`);
} else {
  const targets = [
    { name: 'chromium', engine: chromium, options: { viewport: { width: 1280, height: 800 } } },
    { name: 'firefox', engine: firefox, options: { viewport: { width: 1280, height: 800 } } },
    { name: 'webkit', engine: webkit, options: { viewport: { width: 1280, height: 800 } } },
    { name: 'android-emulated', engine: chromium, options: devices['Pixel 7'], touch: true },
    { name: 'ios-emulated', engine: webkit, options: devices['iPhone 15'], touch: true },
  ];
  const results = [];
  try {
    for (const target of targets) {
      const result = { target: target.name, status: 'failed', errors: [] };
      results.push(result);
      let browser;
      let page;
      let phase = 'browser-launch';
      try {
        browser = await target.engine.launch();
        result.browserVersion = browser.version();
        const context = await browser.newContext(target.options);
        page = await context.newPage();
        phase = 'scenario';
        page.on('pageerror', error => result.errors.push(error.message));
        page.on('console', message => {
          if (message.type() === 'error') result.errors.push(message.text());
        });
        page.on('requestfailed', request => {
          const failure = request.failure().errorText;
          if (!['net::ERR_ABORTED', 'Load request cancelled', 'NS_BINDING_ABORTED'].includes(failure)) {
            result.errors.push(`${failure} ${request.url()}`);
          }
        });
        page.on('response', response => {
          if (response.status() >= 400) result.errors.push(`${response.status()} ${response.url()}`);
        });

        await page.goto(url, { waitUntil: 'networkidle' });
        await expect(page.locator('[data-component]')).toHaveCount(items.length);
        await expect(page.locator('[data-component="button"] .eli-button').first()).toHaveCSS('height', '48px');
        await expect(page.locator('[data-component="divider"] hr')).toHaveCSS('height', '1px');
        const snapshot = await styleSnapshot(page);
        const modalOpener = page.getByRole('button', { name: 'Gallery modal' });
        await modalOpener.press('Enter');
        const openModal = page.getByRole('dialog');
        await expect(openModal).toBeVisible();
        await expect(openModal).toHaveCSS('border-top-left-radius', '16px');
        const modalAxe = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze();
        assert.deepEqual(modalAxe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })), []);
        await page.keyboard.press('Escape');
        await expect(openModal).toHaveCount(0);
        for (const item of items) {
          assert.ok(snapshot[item.id]?.some(node => Object.keys(node.values).length > 0), `${item.id} 기본 CSS`);
        }
        // 색상 대비는 별도의 기존 디자인 기준선 검사에서 추적해요.
        const galleryAxe = await new AxeBuilder({ page }).disableRules(['color-contrast']).analyze();
        assert.deepEqual(galleryAxe.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })), []);
        await checkConsumerForm(page, target);
        result.interactions = await galleryInteractions(page, { ...target, verifyDrawerFocus: true });
        if (!target.touch) {
          await checkPopupKeyboard(page);
          result.interactions.push('select-and-fab-keyboard');
        }
        for (const viewport of [{ width: 320, height: 640 }, { width: 667, height: 320 }]) {
          await page.setViewportSize(viewport);
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `가로 넘침 ${viewport.width}×${viewport.height}`);
          const opener = modalOpener;
          if (target.touch) await opener.tap();
          else await opener.press('Enter');
          const dialog = page.getByRole('dialog');
          const cancel = dialog.getByRole('button', { name: '취소' });
          await expect(cancel).toBeInViewport();
          if (target.touch) await cancel.tap();
          else await page.keyboard.press('Escape');
          await expect(dialog).toHaveCount(0);
        }
        assert.deepEqual(result.errors, []);
        result.status = 'passed';
      } catch (error) {
        result.failurePhase = phase;
        result.failure = error.message;
        if (page) await page.screenshot({ path: join(project, `${target.name}-failure.png`), timeout: 5000 }).catch(() => {});
      } finally {
        await browser?.close();
      }
      console.log(`${target.name} ${result.status}${result.failure ? `\n${result.failure}` : ''}`);
    }
  } finally {
    await server.close();
    await writeFile(join(project, 'report.json'), json({
      cliVersion, cliEntrypointSha256: digest(await readFile(cli)),
      contentVersion: index.version, registrySha256: digest(registryBytes),
      components: items.map(item => item.id), results,
    }));
  }
  assert.ok(results.every(result => result.status === 'passed'), `실패한 검수 환경이 있어요. ${project}`);
}
