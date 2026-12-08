import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { promisify } from 'node:util';
import { spawn } from 'node:child_process';
import { chromium, webkit, expect } from '@playwright/test';
import { candidate, hash, json, root, work } from './fixtures.mjs';

// 설치 기록을 직접 만들거나 workspace 의존성을 링크하지 않고 사용자 명령을 이어 실행해요.
const execute = promisify(execFile);
const packed = await candidate();
const output = join(work, 'user-flow');
await mkdir(output, { recursive: true });
const temporary = await mkdtemp(join(tmpdir(), 'eli-tailwind-user-'));
const requests = [];
const commands = [];
const results = [];
const browsers = (process.env.ELI_USER_BROWSERS ?? 'chromium,webkit').split(',');
assert.ok(browsers.every(name => ['chromium', 'chrome', 'webkit'].includes(name)));
const metadata = { ...JSON.parse(await readFile(join(packed.tool, 'package.json'), 'utf8')), dist: { tarball: '' } };
const server = createServer(async (request, response) => {
  try {
    const path = decodeURIComponent(request.url.split('?')[0]);
    requests.push(path);
    response.setHeader('content-type', 'application/json');
    if (path === '/@eli-design/tailwind') {
      response.end(json({ name: metadata.name, 'dist-tags': { latest: metadata.version }, versions: { [metadata.version]: metadata } }));
    } else if (path === '/tailwind.tgz') {
      response.setHeader('content-type', 'application/octet-stream');
      response.end(await readFile(packed.archive));
    } else if (/^\/ui\/[a-z0-9_.-]+\.json$/.test(path)) {
      response.end(await readFile(join(root, '.artifacts/registry', path.slice(4))));
    } else { response.writeHead(404); response.end('{}'); }
  } catch (error) { response.writeHead(500); response.end(json({ error: error.message })); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
metadata.dist = { tarball: `${origin}/tailwind.tgz`, integrity: `sha256-${Buffer.from(packed.sha256, 'hex').toString('base64')}` };
const environment = { ...process.env, npm_config_cache: join(output, 'npm-cache'), NEXT_TELEMETRY_DISABLED: '1' };

async function run(directory, args) {
  console.log(`${directory.split('/').at(-1)}: npm ${args.join(' ')}`);
  const row = { app: directory.split('/').at(-1), command: ['npm', ...args] };
  commands.push(row);
  try {
    const result = await execute('npm', args, { cwd: directory, env: environment, timeout: args[0] === 'install' ? 600_000 : 240_000, maxBuffer: 10 * 1024 * 1024 });
    row.stdout = result.stdout; row.stderr = result.stderr;
    return result.stdout;
  } catch (error) { row.stdout = error.stdout; row.stderr = error.stderr; throw error; }
}

const example = `"use client";
import {useState} from 'react';
import {Button} from './components/ui/button';
import {TextField} from './components/ui/text-field';
import {Select} from './components/ui/select';
import {Checkbox} from './components/ui/checkbox';
import {Modal} from './components/ui/modal';
export function Example() {
  const [name,setName]=useState(''); const [plan,setPlan]=useState('');
  const [open,setOpen]=useState(false); const [saved,setSaved]=useState(0);
  return <main className="mx-auto max-w-lg p-eli-6 text-eli-foreground-strong">
    <h1 className="eli-heading-h3">프로젝트 설정</h1><p className="eli-body-medium">설치한 ELI 소스와 Tailwind를 함께 사용합니다.</p>
    <section className="grid grid-cols-1 gap-eli-4 p-eli-5 rounded-eli-2 bg-eli-background-default">
      <TextField label="프로젝트 이름" placeholder="이름을 입력하세요" value={name} onChange={event=>setName(event.currentTarget.value)} />
      <output data-testid="name">{name}</output>
      <Select label="플랜" placeholder="플랜을 선택하세요" value={plan} onValueChange={setPlan} options={[{value:'free',label:'무료'},{value:'pro',label:'프로'}]} />
      <output data-testid="plan">{plan}</output>
      <Checkbox aria-label="알림 받기" />
      <Button label="설정 저장" id="custom" icon={null} className="w-full bg-violet-600 hover:enabled:bg-violet-700 active:enabled:bg-violet-800 focus-visible:outline-2 focus-visible:outline-violet-900" onClick={()=>setOpen(true)} />
      <Button label="사용 불가" id="disabled" icon={null} disabled className="w-full disabled:bg-slate-200" />
      <Button label="기본 버튼" id="default" icon={null} />
      <output data-testid="saved">{saved}</output>
    </section>
    <Modal open={open} onOpenChange={setOpen} title="설정을 저장할까요?" message="입력한 내용을 확인해 주세요." subMessage={null} positiveAction="확인" secondaryAction="취소" onPositiveAction={()=>setSaved(saved+1)} />
  </main>;
}`;

async function checkBrowser(url, target, name) {
  const engine = name === 'webkit' ? webkit : chromium;
  const browser = await engine.launch(name === 'chrome' ? { channel: 'chrome' } : {});
  try {
    const page = await browser.newPage({ viewport: { width: 1024, height: 800 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(`${message.text()} ${message.location().url}`); });
    const response = await page.goto(url, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200);
    if (target === 'next-v4') assert.ok((await response.text()).includes('프로젝트 설정'), '초기 서버 HTML에 UI가 있어야 해요.');
    await page.evaluate(() => document.fonts.ready);
    const input = page.getByLabel('프로젝트 이름', { exact: true });
    await input.fill('ELI 실사용');
    await expect(page.getByTestId('name')).toHaveText('ELI 실사용');
    await page.getByRole('button', { name: '입력 내용 지우기' }).click();
    await expect(input).toHaveValue(''); await expect(page.getByTestId('name')).toHaveText('');
    await input.fill('나의 프로젝트');
    const select = page.locator('.eli-select__trigger');
    for (let attempt = 0; attempt < 5; attempt++) {
      await select.focus(); await page.keyboard.press('ArrowDown');
      await page.keyboard.press('End'); await page.keyboard.press('Enter');
      await expect(page.getByTestId('plan')).toHaveText('pro');
      await select.focus(); await page.keyboard.press('ArrowUp');
      await page.keyboard.press('Home'); await page.keyboard.press('Enter');
      await expect(page.getByTestId('plan')).toHaveText('free');
    }
    await page.getByRole('checkbox', { name: '알림 받기' }).check();
    await expect(page.getByRole('checkbox', { name: '알림 받기' })).toBeChecked();
    await expect(page.locator('#default')).toHaveCSS('background-color', 'rgb(53, 132, 251)');
    await expect(page.locator('#default')).toHaveCSS('height', '48px');
    await expect(page.locator('#default')).toHaveCSS('padding-left', '16px');
    await expect(page.locator('#disabled')).toBeDisabled();
    const button = page.locator('#custom');
    const base = await button.evaluate(element => getComputedStyle(element).backgroundColor);
    await button.hover();
    await expect.poll(() => button.evaluate(element => getComputedStyle(element).backgroundColor)).not.toBe(base);
    const hover = await button.evaluate(element => getComputedStyle(element).backgroundColor);
    await page.mouse.down();
    await expect.poll(() => button.evaluate(element => getComputedStyle(element).backgroundColor)).not.toBe(hover);
    const active = await button.evaluate(element => getComputedStyle(element).backgroundColor);
    assert.notEqual(hover, active); await page.mouse.up();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: '확인', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByTestId('saved')).toHaveText('1');
    // Safari 계열의 마우스 클릭 포커스 정책과 키보드 포커스 복귀를 분리해 확인해요.
    await button.focus(); await page.keyboard.press('Enter'); await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0); await expect(button).toBeFocused();
    await button.click(); await page.mouse.click(5, 5);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.screenshot({ path: join(output, `${target}-${name}-desktop.png`), fullPage: true });
    await page.setViewportSize({ width: 375, height: 700 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await button.click(); await page.getByRole('button', { name: '취소', exact: true }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.screenshot({ path: join(output, `${target}-${name}-mobile.png`), fullPage: true });
    assert.deepEqual(errors, []);
    return { browser: name, version: browser.version(), inputAndClear: true, keyboardSelect: true, checkbox: true, buttonStates: true, modalClose: ['positive', 'secondary', 'dim', 'escape'], focusReturn: true, mobileOverflow: false, consoleErrors: errors };
  } finally { await browser.close(); }
}

try {
  // 둘 다 npm이 의존성을 실제 설치하며 소비 앱에는 저장소 node_modules를 연결하지 않아요.
  const cliPack = JSON.parse(await execute('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', output], { cwd: join(root, 'packages/cli'), env: environment }).then(result => result.stdout))[0];
  const cliArchive = join(output, cliPack.filename);
  for (const [target, framework, version] of [['vite-v3', 'vite', '3.4.19'], ['next-v4', 'next', '4.3.5']]) {
    const directory = join(temporary, target);
    await mkdir(join(directory, 'src'), { recursive: true });
    const manifest = { name: `eli-real-use-${target}`, private: true, type: 'module', packageManager: 'npm@11.19.0', scripts: framework === 'vite' ? { build: 'tsc --noEmit && vite build', start: 'vite preview --host 127.0.0.1' } : { build: 'next build', start: 'next start -H 127.0.0.1' }, dependencies: { react: '19.3.0', 'react-dom': '19.3.0', ...(framework === 'next' ? { next: '16.4.6' } : {}) }, devDependencies: { typescript: '5.9.3', '@types/react': '19.3.0', '@types/react-dom': '19.3.0', '@types/node': '24.13.6', tailwindcss: version, ...(framework === 'vite' ? { vite: '8.3.3', postcss: '8.5.34', autoprefixer: '10.4.27' } : { '@tailwindcss/postcss': version }) } };
    await writeFile(join(directory, 'package.json'), json(manifest));
    // 미게시 패키지 하나만 로컬 후보로 공급하고 나머지는 기본 공식 npm registry에서 받아요.
    await writeFile(join(directory, '.npmrc'), `@eli-design:registry=${origin}\n`);
    await run(directory, ['install', '--ignore-scripts', '--no-audit', '--no-fund']);
    await writeFile(join(directory, 'src/globals.css'), (framework === 'vite' ? '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n' : '@import "tailwindcss";\n') + 'body {margin:0; background:#f5f7fb;} main {box-sizing:border-box;} section {margin-top:24px;} output:empty {display:none;}');
    await writeFile(join(directory, 'tsconfig.json'), json({ compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', jsx: 'react-jsx', strict: true, noEmit: true, skipLibCheck: true, esModuleInterop: true, lib: ['DOM', 'ES2022'] }, include: ['src/**/*.ts', 'src/**/*.tsx'] }));
    if (framework === 'vite') {
      await writeFile(join(directory, 'tailwind.config.cjs'), 'module.exports = {content:["./src/**/*.{ts,tsx}"], theme:{extend:{colors:{product:"#123456"}}},plugins:[]};\n');
      await writeFile(join(directory, 'postcss.config.cjs'), 'module.exports={plugins:{tailwindcss:{},autoprefixer:{}}};\n');
      await writeFile(join(directory, 'index.html'), '<html lang="ko"><head><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E"></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>');
      await writeFile(join(directory, 'src/main.tsx'), 'import "./globals.css"; import {createRoot} from "react-dom/client"; import {Example} from "./example"; createRoot(document.getElementById("root")!).render(<Example/>);\n');
    } else {
      await mkdir(join(directory, 'src/app'));
      await writeFile(join(directory, 'postcss.config.cjs'), 'module.exports={plugins:{"@tailwindcss/postcss":{}}};\n');
      await writeFile(join(directory, 'next.config.mjs'), 'export default {experimental:{cpus:2}};\n');
      await writeFile(join(directory, 'src/app/layout.tsx'), 'import "../globals.css"; export const metadata={icons:{icon:"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E"}}; export default function Layout({children}:{children:React.ReactNode}){return <html lang="ko"><body>{children}</body></html>;}\n');
      await writeFile(join(directory, 'src/app/page.tsx'), 'import {Example} from "../example";export default function Page(){return <Example/>;}\n');
    }
    const cli = args => run(directory, ['exec', '--yes', '--package', cliArchive, '--', 'eli-design', ...args]);
    await cli(['init', '--registry', `${origin}/ui/registry.json`]);
    await cli(['add', 'button']);
    const firstButton = await readFile(join(directory, 'src/components/ui/button.tsx'));
    await cli(['add', 'text-field', 'select', 'checkbox', 'modal']);
    await cli(['add', '--all']);
    assert.equal(hash(firstButton), hash(await readFile(join(directory, 'src/components/ui/button.tsx'))));
    const uiStatus = JSON.parse(await cli(['status', '--json']));
    assert.ok(uiStatus.files.every(file => file.state === 'unchanged'));
    const setupArgs = ['exec', '--yes', '--package', packed.archive, '--', 'eli-tailwind'];
    const before = await readFile(join(directory, 'package.json'), 'utf8');
    await run(directory, [...setupArgs, 'setup', '--dry-run']);
    assert.equal(await readFile(join(directory, 'package.json'), 'utf8'), before);
    await run(directory, [...setupArgs, 'setup']);
    const status = JSON.parse(await run(directory, [...setupArgs, 'status', '--json']));
    assert.equal(status.state, 'ready'); assert.equal(status.detected.version, version);
    const installed = JSON.parse(await readFile(join(directory, 'package.json'), 'utf8'));
    assert.equal(installed.devDependencies['@eli-design/tailwind'], '0.1.0');
    assert.ok(!installed.dependencies['@eli-design/ui'] && !installed.devDependencies['eli-design']);
    await writeFile(join(directory, 'src/example.tsx'), example);
    await run(directory, ['run', 'build']);
    const repeat = JSON.parse(await run(directory, [...setupArgs, 'setup', '--json']));
    assert.equal(repeat.files.length, 0);
    const socket = createServer();
    await new Promise(resolve => socket.listen(0, '127.0.0.1', resolve));
    const port = socket.address().port;
    await new Promise(resolve => socket.close(resolve));
    const app = spawn('npm', ['run', 'start', '--', '--port', String(port)], { cwd: directory, env: environment, stdio: 'pipe', detached: true });
    let text = ''; app.stdout.on('data', chunk => { text += chunk; }); app.stderr.on('data', chunk => { text += chunk; });
    try {
      let url;
      for (let attempt = 0; attempt < 200; attempt++) {
        assert.equal(app.exitCode, null, text);
        url = text.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0];
        if (url) { try { if ((await fetch(url)).ok) break; } catch { /* 실제 서버가 준비될 때까지만 짧게 기다려요. */ } }
        await new Promise(resolve => setTimeout(resolve, 100));
      }
      assert.ok(url, text);
      const checked = [];
      for (const browser of browsers) {
        console.log(`${target}: ${browser} 브라우저 조작`);
        checked.push(await checkBrowser(url, target, browser));
      }
      results.push({ target, tailwind: version, realNpmDependencies: true, sourceInstalledByCli: true, npmExecSetup: true, idempotent: true, checked });
    } finally { if (app.exitCode === null) process.kill(-app.pid, 'SIGTERM'); }
  }
  await writeFile(join(output, 'report.json'), json({ date: '2026-12-01', candidateSha256: packed.sha256, published: false, cliSha256: hash(await readFile(cliArchive)), results, requests }));
  console.log(json(results));
} finally {
  await writeFile(join(output, 'commands.json'), json(commands));
  server.closeAllConnections(); await new Promise(resolve => server.close(resolve));
  await rm(temporary, { recursive: true, force: true });
}
