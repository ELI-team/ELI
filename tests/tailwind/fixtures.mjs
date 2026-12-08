import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, realpath, rm, stat, symlink, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { materialize } from '../registry/fixtures.mjs';

export const root = fileURLToPath(new URL('../../', import.meta.url));
export const work = join(root, '.artifacts/tailwind');
export const toolModules = join(root, 'packages/tailwind/node_modules');
export const hash = value => createHash('sha256').update(value).digest('hex');
export const json = value => `${JSON.stringify(value, null, 2)}\n`;

export async function candidate() {
  const folder = join(work, 'candidate');
  await mkdir(folder, { recursive: true });
  let info;
  let archive;
  if (process.env.ELI_TAILWIND_TARBALL) {
    archive = resolve(process.env.ELI_TAILWIND_TARBALL);
    const paths = execFileSync('tar', ['-tzf', archive], { encoding: 'utf8' }).trim().split('\n').filter(path => !path.endsWith('/'));
    assert.ok(paths.every(path => path.startsWith('package/') && !path.split('/').includes('..')));
    info = { size: (await stat(archive)).size, unpackedSize: null, files: paths.map(path => ({ path: path.slice('package/'.length) })) };
  } else {
    info = JSON.parse(execFileSync('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', folder], { cwd: join(root, 'packages/tailwind'), encoding: 'utf8' }))[0];
    archive = join(folder, info.filename);
  }
  const sha256 = hash(await readFile(archive));
  if (process.env.ELI_TAILWIND_EXPECTED_SHA256) assert.equal(sha256, process.env.ELI_TAILWIND_EXPECTED_SHA256);
  const tool = join(folder, sha256);
  if (!existsSync(tool)) {
    await mkdir(tool);
    execFileSync('tar', ['-xzf', archive, '--strip-components=1', '-C', tool]);
  }
  assert.ok(info.files.every(file => ['package.json', 'README.md', 'LICENSE'].includes(file.path) || file.path.startsWith('dist/')));
  assert.ok(!info.files.some(file => /\.tsx$|\.woff2$|harness\/|tokens\//.test(file.path)));
  const result = { tool, cli: join(tool, 'dist/setup/cli.mjs'), archive, sha256, size: info.size, unpackedSize: info.unpackedSize, files: info.files.length };
  if (!process.env.ELI_TAILWIND_TARBALL) await writeFile(join(folder, 'info.json'), json(result));
  return result;
}

export async function linkPackage(directory, name, source) {
  const path = join(directory, 'node_modules', name);
  await mkdir(dirname(path), { recursive: true });
  await symlink(await realpath(source), path, 'junction');
}

export async function installUi(directory, requested = ['button', 'text-field', 'select', 'checkbox', 'modal']) {
  const registry = join(root, '.artifacts/registry');
  const selection = await materialize(registry, join(directory, 'src/components/ui'), requested);
  const { index, selected, files } = selection;
  await mkdir(join(directory, '.eli'), { recursive: true });
  const config = { schemaVersion: 1, version: index.version, registry: 'https://fixture.invalid/registry.json', registrySha256: hash(await readFile(join(registry, 'registry.json'))), directory: 'src/components/ui' };
  await writeFile(join(directory, '.eli/config.json'), json(config));
  await writeFile(join(directory, '.eli/lock.json'), json({ schemaVersion: 1, mode: 'source', ...config, requested, resolved: [...selected.keys()], files: [...files].map(([path, text]) => ({ path: `${config.directory}/${path}`, sha256: hash(text), owner: [...selected.values()].find(item => item.files.some(file => file.path === path)).id })), entries: [...selected.values()].filter(item => item.entry).map(item => ({ id: item.id, path: `${config.directory}/${item.entry.path}`, export: item.entry.export })) }));
  return selection;
}

export async function consumerFixture(name, framework, version, packed) {
  const directory = join(work, 'consumers', name);
  await rm(directory, { recursive: true, force: true });
  await mkdir(directory, { recursive: true });
  const major = version.startsWith('3') ? 3 : 4;
  const min = version === '4.0.17';
  const alias = major === 3 ? 'tailwind-v3' : min ? 'tailwind-v4-min' : 'tailwind-v4';
  const dependencies = { react: '19.3.0', 'react-dom': '19.3.0' };
  const devDependencies = { tailwindcss: version, '@eli-design/tailwind': '0.1.0' };
  devDependencies[framework === 'next' ? 'next' : 'vite'] = framework === 'next' ? '16.4.6' : '8.3.3';
  await writeFile(join(directory, 'package.json'), json({ name: `eli-tailwind-${name}`, private: true, type: 'module', dependencies, devDependencies, packageManager: 'npm@11.19.0' }));
  for (const name of ['react', 'react-dom', framework === 'next' ? 'next' : 'vite', '@types/react', '@types/react-dom']) await linkPackage(directory, name, join(root, 'node_modules', name));
  await linkPackage(directory, 'tailwindcss', join(toolModules, alias));
  await linkPackage(directory, '@eli-design/tailwind', packed.tool);
  if (major === 4) await linkPackage(directory, '@tailwindcss/postcss', join(toolModules, min ? 'postcss-v4-min' : 'postcss-v4'));
  await installUi(directory);
  await writeFile(join(directory, 'src/global.css'), major === 3 ? '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n' : '@import "tailwindcss";\n@source "./";\n');
  await writeFile(join(directory, 'tailwind.config.cjs'), 'module.exports = { content: {relative:true, files:["./src/**/*.{ts,tsx}"]}, theme: { extend: { colors: { product: "#123456" } } }, plugins: [function ({addUtilities}) { addUtilities({".product-utility": {"text-decoration-line": "underline"}}); }] };\n');
  await writeFile(join(directory, 'postcss.config.cjs'), major === 3 ? `module.exports = {plugins: {tailwindcss:{config:${JSON.stringify(join(directory, 'tailwind.config.cjs'))}}}};\n` : `module.exports = {plugins: {"@tailwindcss/postcss": {base:${JSON.stringify(directory)}}}};\n`);
  const example = `"use client";
import {useState} from 'react';
import {Button} from './components/ui/button';
import {TextField} from './components/ui/text-field';
import {Select} from './components/ui/select';
import {Checkbox} from './components/ui/checkbox';
import {Modal} from './components/ui/modal';
export function Example() {
  const [count,setCount]=useState(0); const [open,setOpen]=useState(false);
  return <main>
    <Button label="기본" id="default" icon={null} />
    <Button label="커스텀" id="custom" icon={null} onClick={()=>setCount(count+1)} className="w-[240px] h-[60px] px-[24px] rounded-[12px] bg-[#7c3aed] text-white hover:enabled:bg-[#6d28d9] active:enabled:bg-[#5b21b6] focus:outline-2 focus:outline-[#ff0000] focus-visible:outline-2 focus-visible:outline-[#ff0000] disabled:bg-[#c4b5fd]" />
    <output id="count">{count}</output>
    <Button label="비활성" id="disabled" disabled icon={null} className="disabled:bg-[#c4b5fd]" />
    <Button label="인라인" id="inline" icon={null} backgroundColor="#112233" className="bg-[#7c3aed]" />
    <div id="tokens" className="bg-eli-background-default text-eli-foreground-strong p-eli-4 rounded-eli-2 eli-label-large">토큰</div>
    <div id="alpha" className="bg-eli-blue-500/50">투명도</div>
    <div id="responsive" className="w-[80px] md:w-[160px]">반응형</div>
    <div id="product" className="text-product product-utility">사용자 설정</div>
    <div id="css-module" className="external-style">일반 CSS</div>
    <TextField label="입력" className="w-[240px]" />
    <Select label="선택" className="w-[240px]" options={[{value:'one',label:'하나'},{value:'two',label:'둘'}]} />
    <Checkbox aria-label="체크" />
    <Button label="모달 열기" icon={null} onClick={()=>setOpen(true)} />
    <Modal open={open} onOpenChange={setOpen} title="연동 모달" positiveAction="확인" secondaryAction="취소" />
  </main>;
}`;
  await writeFile(join(directory, 'src/example.tsx'), example);
  await writeFile(join(directory, 'src/external.module.css'), '.external { color: rgb(12, 34, 56); }\n');
  // CSS Modules도 그대로 소비하며 테스트용 글로벌 클래스와 구분해 확인해요.
  await writeFile(join(directory, 'src/module-example.tsx'), 'import styles from "./external.module.css"; export function ModuleExample(){return <div id="module" className={styles.external}>CSS Modules</div>;}\n');
  const global = await readFile(join(directory, 'src/global.css'), 'utf8');
  await writeFile(join(directory, 'src/global.css'), global + '.external-style { color: rgb(12, 34, 56); }\n' + (major === 4 ? '@theme { --color-product: #123456; }\n@utility product-utility { text-decoration-line: underline; }\n' : ''));
  const tsconfig = { compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', jsx: 'react-jsx', strict: true, noEmit: true, skipLibCheck: true, allowJs: true, esModuleInterop: true, lib: ['DOM', 'ES2022'], plugins: framework === 'next' ? [{ name: 'next' }] : [] }, include: ['src/**/*.ts', 'src/**/*.tsx'] };
  await writeFile(join(directory, 'tsconfig.json'), json(tsconfig));
  await writeFile(join(directory, 'src/assets.d.ts'), 'declare module "*.module.css" { const styles: Record<string,string>; export default styles; }\n');
  if (framework === 'vite') {
    await writeFile(join(directory, 'index.html'), '<html lang="ko"><head><meta name="viewport" content="width=device-width, initial-scale=1" /></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>');
    await writeFile(join(directory, 'src/main.tsx'), 'import "./global.css"; import {createRoot} from "react-dom/client"; import {Example} from "./example"; import {ModuleExample} from "./module-example"; createRoot(document.getElementById("root")!).render(<><Example/><ModuleExample/></>);\n');
  } else {
    await mkdir(join(directory, 'src/app'));
    await writeFile(join(directory, 'next.config.mjs'), `export default {experimental:{cpus:2}, turbopack:{root:${JSON.stringify(root)}}};\n`);
    await writeFile(join(directory, 'src/app/layout.tsx'), 'import "../global.css"; export default function Layout({children}:{children:React.ReactNode}) {return <html lang="ko"><body>{children}</body></html>;}\n');
    await writeFile(join(directory, 'src/app/page.tsx'), 'import {Example} from "../example"; import {ModuleExample} from "../module-example"; export default function Page(){return <><Example/><ModuleExample/></>;}\n');
  }
  return { directory, major, version, framework };
}
