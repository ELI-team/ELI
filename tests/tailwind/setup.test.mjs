import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, readdir, realpath, rename, rm, symlink, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { before, test } from 'node:test';
import { materialize } from '../registry/fixtures.mjs';
import { configureV3, configureCss, removeManaged } from '../../packages/tailwind/src/config.mjs';
import { applyTransaction, digest, installSelf } from '../../packages/tailwind/src/project.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const work = join(root, '.artifacts/tailwind/unit');
const exec = promisify(execFile);
let cli;
let tool;

before(async () => {
  await rm(work, { recursive: true, force: true });
  await mkdir(work, { recursive: true });
  const packed = JSON.parse(execFileSync('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', work], { cwd: join(root, 'packages/tailwind'), encoding: 'utf8' }))[0];
  assert.ok(packed.files.every(file => ['package.json', 'README.md', 'LICENSE'].includes(file.path) || file.path.startsWith('dist/')));
  assert.ok(!packed.files.some(file => /\.tsx$|\.woff2$|tokens\/|harness\//.test(file.path)));
  tool = join(work, 'tool');
  await mkdir(tool);
  execFileSync('tar', ['-xzf', join(work, packed.filename), '--strip-components=1', '-C', tool]);
  const manifest = JSON.parse(await readFile(join(tool, 'package.json'), 'utf8'));
  assert.deepEqual(manifest.dependencies ?? {}, {});
  cli = join(tool, 'dist/setup/cli.mjs');
  await writeFile(join(work, 'candidate.json'), JSON.stringify({ filename: packed.filename, sha256: digest(await readFile(join(work, packed.filename))), size: packed.size, unpackedSize: packed.unpackedSize, files: packed.files.length }));
});

async function fixture(major = 3, config = 'export default { content: ["./src/**/*.tsx"], theme: { extend: { colors: { custom: "red" } } }, plugins: [] };\n') {
  const path = await mkdtemp(join(work, 'app-'));
  await mkdir(join(path, 'node_modules'), { recursive: true });
  await mkdir(join(path, '.eli'));
  const manifest = { name: 'fixture', private: true, type: 'module', packageManager: 'npm@11.19.0', dependencies: { react: '19.3.0' }, devDependencies: { vite: '8.3.3', tailwindcss: major === 3 ? '3.4.19' : '4.3.5', '@eli-design/tailwind': '0.1.0' } };
  await writeFile(join(path, 'package.json'), JSON.stringify(manifest));
  const tw = major === 3 ? 'tailwind-v3' : 'tailwind-v4';
  await symlink(await realpath(join(root, 'packages/tailwind/node_modules', tw)), join(path, 'node_modules/tailwindcss'));
  await mkdir(join(path, 'node_modules/@eli-design'));
  await symlink(tool, join(path, 'node_modules/@eli-design/tailwind'));
  const { index, files } = await materialize(join(root, '.artifacts/registry'), join(path, 'src/components/ui'), ['button']);
  await writeFile(join(path, '.eli/config.json'), JSON.stringify({ schemaVersion: 1, version: index.version, directory: 'src/components/ui', registrySha256: 'a'.repeat(64) }));
  await writeFile(join(path, '.eli/lock.json'), JSON.stringify({ mode: 'source', version: index.version, directory: 'src/components/ui', registrySha256: 'a'.repeat(64), files: [...files.keys()].map(file => ({ path: `src/components/ui/${file}` })) }));
  await writeFile(join(path, 'src/global.css'), major === 3 ? '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n.custom { color: red; }\n' : '@import "tailwindcss";\n.custom { color: red; }\n');
  await writeFile(join(path, 'tailwind.config.mjs'), config);
  return path;
}

async function run(path, args, expectedCode = 0) {
  let output;
  try { output = await exec(process.execPath, [cli, ...args, '--cwd', path, '--json']); }
  catch (error) { output = error; }
  assert.equal(typeof output.code === 'number' ? output.code : 0, expectedCode, `${output.stdout}\n${output.stderr}`);
  return JSON.parse(output.stdout);
}

for (const [name, source, path] of [
  ['ESM 객체', 'export default { plugins: [custom], theme: { extend: {} } };', 'tailwind.config.mjs'],
  ['CommonJS 객체', 'module.exports = { theme: {} };', 'tailwind.config.cjs'],
  ['TypeScript satisfies', 'import type { Config } from "tailwindcss"; const config = { plugins: [] } satisfies Config; export default config;', 'tailwind.config.ts'],
  ['defineConfig', 'export default defineConfig({ plugins: [] });', 'tailwind.config.ts'],
]) test(`${name}의 기존 내용을 보존하며 연결·정리해요`, () => {
  const result = configureV3(source, path);
  assert.match(result.text, /@eli-design\/tailwind\/v3/);
  assert.equal(removeManaged(result.text, result.patches, path), source);
});

for (const source of ['export default makeConfig();', 'export default {...other, plugins: []};', 'module.exports = () => ({ plugins: [] });', 'export default { plugins: buildPlugins() };']) {
  test(`동적인 설정은 실행하거나 덮어쓰지 않아요: ${source}`, () => assert.throws(() => configureV3(source, 'tailwind.config.js'), { code: 'NEEDS_REVIEW' }));
}

test('v3의 Preflight는 낮은 네이티브 레이어로 연결해요', () => {
  const before = '@tailwind base;\n@tailwind components;\n@tailwind utilities;';
  const result = configureCss(before, 'src/global.css', 3, './ui/tokens/index.css');
  assert.match(result.text, /@layer eli-tailwind-base/);
  assert.equal(removeManaged(result.text, result.patches, 'src/global.css'), before);
});

test('CommonJS의 strict 지시문을 앞에 유지해요', () => {
  const source = '"use strict";\nmodule.exports = {plugins:[]};';
  const result = configureV3(source, 'tailwind.config.cjs');
  assert.ok(result.text.startsWith('"use strict";'));
  assert.equal(removeManaged(result.text,result.patches,'tailwind.config.cjs'), source);
});

test('충돌하는 레이어 순서를 재정렬하지 않아요', () => assert.throws(() => configureCss('@layer utilities, components;\n@import "tailwindcss";', 'global.css', 4, './ui/tokens/index.css'), { code: 'NEEDS_REVIEW' }));
test('나누어 선언한 레이어 순서도 재정렬하지 않아요', () => assert.throws(() => configureCss('@layer utilities;\n@layer components;\n@import "tailwindcss";', 'global.css', 4, './ui/tokens/index.css'), { code: 'NEEDS_REVIEW' }));

for (const major of [3, 4]) test(`실제 tarball로 v${major} 설정·상태·재실행을 확인해요`, async () => {
  const path = await fixture(major);
  const beforeConfig = await readFile(join(path, 'tailwind.config.mjs'), 'utf8');
  assert.equal((await run(path, ['status'])).state, 'not-configured');
  const result = await run(path, ['setup']);
  assert.equal(result.state, 'ready');
  assert.equal(result.detected.major, major);
  assert.equal((await run(path, ['status'])).state, 'ready');
  assert.deepEqual((await run(path, ['setup'])).files, []);
  const css = await readFile(join(path, 'src/global.css'), 'utf8');
  assert.equal((css.match(/eli-tailwind:styles/g) ?? []).length, 1);
  if (major === 3) assert.match(await readFile(join(path, 'tailwind.config.mjs'), 'utf8'), /colors: \{ custom: "red" \}/);
  else assert.equal(await readFile(join(path, 'tailwind.config.mjs'), 'utf8'), beforeConfig);
});

test('미리보기는 설정·패키지·기록을 쓰지 않아요', async () => {
  const path = await fixture();
  const before = await readFile(join(path, 'src/global.css'), 'utf8');
  const result = await run(path, ['setup', '--dry-run']);
  assert.equal(result.state, 'planned');
  assert.ok(result.changes.some(file => file.path === '.eli/tailwind.json'));
  assert.equal(await readFile(join(path, 'src/global.css'), 'utf8'), before);
  await assert.rejects(readFile(join(path, '.eli/tailwind.json')), { code: 'ENOENT' });
});

test('사용자의 무관한 설정 수정은 유지해요', async () => {
  const path = await fixture();
  await run(path, ['setup']);
  const file = join(path, 'tailwind.config.mjs');
  await writeFile(file, (await readFile(file, 'utf8')).replace('custom: "red"', 'custom: "blue"'));
  assert.equal((await run(path, ['setup'])).state, 'ready');
  assert.match(await readFile(file, 'utf8'), /custom: "blue"/);
});

test('관리 구역이 수정되면 아무 설정도 쓰지 않아요', async () => {
  const path = await fixture();
  await run(path, ['setup']);
  const file = join(path, 'src/global.css');
  await writeFile(file, (await readFile(file, 'utf8')).replace('components/ui/tokens', 'different/tokens'));
  const record = await readFile(join(path, '.eli/tailwind.json'), 'utf8');
  assert.equal((await run(path, ['setup'], 1)).state, 'needs-review');
  assert.equal((await run(path, ['status'])).state, 'needs-review');
  assert.equal(await readFile(join(path, '.eli/tailwind.json'), 'utf8'), record);
});

test('전역 CSS 후보가 여러 개면 경로를 요청해요', async () => {
  const path = await fixture();
  await cp(join(path, 'src/global.css'), join(path, 'src/other.css'));
  const result = await run(path, ['setup'], 1);
  assert.equal(result.state, 'needs-review');
  assert.equal(result.error.details.candidates.length, 2);
  assert.equal((await run(path, ['setup', '--css', 'src/global.css'])).state, 'ready');
});

test('앱 밖의 경로와 심볼릭 링크를 거부해요', async () => {
  const path = await fixture();
  assert.equal((await run(path, ['setup', '--css', '../escape.css'], 1)).error.code, 'INVALID_PATH');
  await symlink(join(path, 'src/global.css'), join(path, 'linked.css'));
  assert.equal((await run(path, ['setup', '--css', 'linked.css'], 1)).error.code, 'INVALID_PATH');
});

test('import된 CSS의 레이어 충돌도 확인해요', async () => {
  const path = await fixture();
  const file = join(path, 'src/global.css');
  await writeFile(file, '@import "./custom.css";\n' + await readFile(file, 'utf8'));
  await writeFile(join(path, 'src/custom.css'), '@layer utilities, components;');
  assert.equal((await run(path, ['setup'], 1)).state, 'needs-review');
});

test('v3 → v4 업그레이드 후 ELI 연결만 전환해요', async () => {
  const path = await fixture();
  const original = await readFile(join(path, 'tailwind.config.mjs'), 'utf8');
  await run(path, ['setup']);
  const manifest = JSON.parse(await readFile(join(path, 'package.json'), 'utf8'));
  manifest.devDependencies.tailwindcss = '4.3.5';
  await writeFile(join(path, 'package.json'), JSON.stringify(manifest));
  await rm(join(path, 'node_modules/tailwindcss'));
  await symlink(await realpath(join(root, 'packages/tailwind/node_modules/tailwind-v4')), join(path, 'node_modules/tailwindcss'));
  // 공식 업그레이드로 전역 CSS가 교체된 상황이에요. ELI 구역을 일부 고친 경우는 별도로 거부해요.
  await writeFile(join(path, 'src/global.css'), '@import "tailwindcss";\n.custom { color: blue; }\n');
  assert.equal((await run(path, ['status'])).state, 'version-changed');
  assert.equal((await run(path, ['setup'])).upgraded, true);
  assert.equal(await readFile(join(path, 'tailwind.config.mjs'), 'utf8'), original);
  assert.match(await readFile(join(path, 'src/global.css'), 'utf8'), /@eli-design\/tailwind\/v4.css/);
  assert.equal((await run(path, ['status'])).state, 'ready');
});

test('쓰기 실패 시 앞서 변경한 설정을 복구해요', async () => {
  const path = await fixture();
  const css = await readFile(join(path, 'src/global.css'), 'utf8');
  const config = await readFile(join(path, 'tailwind.config.mjs'), 'utf8');
  let count = 0;
  assert.throws(() => applyTransaction({ root: path }, [{ path: 'src/global.css', before: css, after: 'new' }, { path: 'tailwind.config.mjs', before: config, after: 'other' }], (fd, text) => {
    if (++count === 2) throw new Error('주입한 쓰기 오류');
    writeFileSync(fd, text);
  }), /주입한 쓰기 오류/);
  assert.equal(await readFile(join(path, 'src/global.css'), 'utf8'), css);
  assert.equal(await readFile(join(path, 'tailwind.config.mjs'), 'utf8'), config);
});

test('기존 임시 파일을 덮어쓰거나 삭제하지 않아요', async () => {
  const path = await fixture();
  await writeFile(join(path, 'src/global.css.eli-pending'), 'keep');
  const css = await readFile(join(path, 'src/global.css'), 'utf8');
  assert.throws(() => applyTransaction({ root: path }, [{ path: 'src/global.css', before: css, after: 'new' }]), { code: 'EEXIST' });
  assert.equal(await readFile(join(path, 'src/global.css.eli-pending'), 'utf8'), 'keep');
});

for (const manager of ['npm', 'pnpm', 'yarn', 'bun']) test(`${manager}는 연동 패키지만 고정 설치해요`, () => {
  const calls = [];
  installSelf({ root: root, manifest: { devDependencies: {} }, manager }, '0.1.0', (command, args) => {
    calls.push({ command, args });
    return '4.18.1';
  });
  assert.ok(calls.some(call => call.args.includes('@eli-design/tailwind@0.1.0')));
  assert.ok(calls.every(call => !call.args.includes('tailwindcss')));
  if (manager === 'pnpm') assert.ok(calls.some(call => call.args.includes('--save-dev') && call.args.includes('--save-exact')));
});

test('ESM·CommonJS의 실제 공개 타입을 검사해요', async () => {
  const path = await fixture();
  await writeFile(join(path, 'types.mts'), 'import plugin from "@eli-design/tailwind/v3"; import type {Config} from "tailwindcss"; export default {content:[],plugins:[plugin]} satisfies Config;\n');
  await writeFile(join(path, 'types.cts'), 'import plugin = require("@eli-design/tailwind/v3"); export = plugin;\n');
  execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '--noEmit', '--strict', '--skipLibCheck', '--module', 'NodeNext', '--moduleResolution', 'NodeNext', '--target', 'ES2022', join(path, 'types.mts'), join(path, 'types.cts')], { stdio: 'pipe' });
});

test('손상된 null 연결 기록은 새 설치로 덮어쓰지 않아요', async () => {
  const path = await fixture();
  await writeFile(join(path, '.eli/tailwind.json'), 'null');
  assert.equal((await run(path, ['setup'], 1)).error.code, 'INVALID_RECORD');
  assert.equal(await readFile(join(path, '.eli/tailwind.json'), 'utf8'), 'null');
});

test('관리 파일 목록이 비어 있는 기록을 연결 완료로 판단하지 않아요', async () => {
  const path = await fixture();
  await writeFile(join(path, '.eli/tailwind.json'), JSON.stringify({schemaVersion:1,major:3,css:'src/global.css',packageVersion:'0.1.0',files:[]}));
  assert.equal((await run(path, ['status'], 1)).error.code, 'INVALID_RECORD');
});

test('호환되지 않는 구 UI 소스를 자동 이전하지 않아요', async () => {
  const path = await fixture();
  for (const file of ['config', 'lock']) {
    const target = join(path, `.eli/${file}.json`); const data = JSON.parse(await readFile(target, 'utf8')); data.version = '0.3.0'; await writeFile(target, JSON.stringify(data));
  }
  const before = await readFile(join(path, 'src/global.css'), 'utf8');
  assert.equal((await run(path, ['setup'], 1)).error.code, 'UNSUPPORTED_UI');
  assert.equal(await readFile(join(path, 'src/global.css'), 'utf8'), before);
});

test('설치 도중 패키지 매니저 오류는 설정 적용과 구분해요', () => {
  assert.throws(() => installSelf({ root, manifest: {devDependencies:{}}, manager:'npm' }, '0.1.0', () => { throw new Error('설치 실패'); }), { code: 'PACKAGE_INSTALL_FAILED' });
});

test('모노레포 앱에서는 상위 루트의 패키지 매니저를 확인해요', async () => {
  const path = await fixture();
  const mono = await mkdtemp(join(work, 'monorepo-'));
  const app = join(mono, 'apps/web'); await mkdir(dirname(app), {recursive:true}); await cp(path, app, {recursive:true, dereference:false});
  const target = join(app, 'package.json'); const manifest = JSON.parse(await readFile(target, 'utf8')); delete manifest.packageManager; await writeFile(target, JSON.stringify(manifest));
  await writeFile(join(mono, 'package.json'), JSON.stringify({private:true,packageManager:'pnpm@12.8.1'}));
  await writeFile(join(mono, 'pnpm-lock.yaml'), 'lockfileVersion: "9.0"\n');
  assert.equal((await run(app, ['setup','--dry-run'])).manager, 'pnpm');
});

test('사용자 지정 설정 경로를 다음 실행에서도 재사용해요', async () => {
  const path = await fixture();
  await mkdir(join(path, 'config'));
  await rename(join(path, 'tailwind.config.mjs'), join(path, 'config/theme.ts'));
  assert.equal((await run(path, ['setup','--config','config/theme.ts'])).state, 'ready');
  assert.deepEqual((await run(path, ['setup'])).files, []);
  assert.equal((await run(path, ['status'])).state, 'ready');
});

test('모든 UI CSS를 v3에서 독립적으로 처리할 수 있어요', async () => {
  const require = createRequire(join(root, 'packages/tailwind/package.json'));
  const postcss = require('postcss'); const tailwind = require('tailwind-v3');
  const folder = join(root, 'packages/ui/src');
  const css = (await readdir(folder, {recursive:true})).filter(path => path.endsWith('.css'));
  assert.ok(css.length > 30);
  for (const path of css) {
    const source = await readFile(join(folder,path),'utf8');
    await postcss([tailwind({content:[{raw:'<div class="eli-test"></div>'}]})]).process(source,{from:join(folder,path)});
  }
});
