import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { dirname, delimiter, join } from 'node:path';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { candidate, installUi, json, work } from './fixtures.mjs';

const execute = promisify(execFile);
const packed = await candidate();
const rows = {
  npm: { command: process.env.ELI_NPM_BINARY ?? 'npm', family: 'npm', version: '11.19.0' },
  pnpm: { command: process.env.ELI_PNPM_BINARY ?? 'pnpm', family: 'pnpm', version: '12.8.1' },
  'yarn-classic': { command: process.env.ELI_YARN_CLASSIC_BINARY ?? 'yarn', family: 'yarn', version: '1.22.22' },
  'yarn-modern-node-modules': { command: process.env.ELI_YARN_MODERN_BINARY ?? 'yarn', family: 'yarn', version: '4.18.1' },
  'yarn-modern-pnp': { command: process.env.ELI_YARN_MODERN_BINARY ?? 'yarn', family: 'yarn', version: '4.18.1' },
  bun: { command: process.env.ELI_BUN_BINARY ?? 'bun', family: 'bun', version: '1.4.4' },
};
const selected = process.argv.includes('--manager') ? [process.argv[process.argv.indexOf('--manager') + 1]] : Object.keys(rows);
const tarball = await readFile(packed.archive);
const metadata = new Map();
const server = createServer(async (request, response) => {
  try {
    if (request.url === '/eli-tailwind.tgz') { response.setHeader('content-type', 'application/octet-stream'); response.end(tarball); return; }
    if (decodeURIComponent(request.url.split('?')[0]).toLowerCase() === '/@eli-design/tailwind') {
      const manifest = JSON.parse(await readFile(join(packed.tool, 'package.json'), 'utf8'));
      const version = { ...manifest, dist: { tarball: `${base}/eli-tailwind.tgz`, shasum: createHash('sha1').update(tarball).digest('hex'), integrity: `sha512-${createHash('sha512').update(tarball).digest('base64')}` } };
      response.setHeader('content-type', 'application/json');
      response.end(JSON.stringify({ name: manifest.name, 'dist-tags': { latest: manifest.version }, time: { created: '2026-10-01T00:00:00.000Z', modified: '2026-10-01T00:00:00.000Z', [manifest.version]: '2026-10-01T00:00:00.000Z' }, versions: { [manifest.version]: version } }));
      return;
    }
    // 다른 의존성은 공식 registry에서 받아요. 같은 후보만 로컬에서 제공하며 npm 게시를 하지 않아요.
    const url = `https://registry.npmjs.org${request.url}`;
    if (!metadata.has(url)) metadata.set(url, fetch(url).then(async result => ({ status: result.status, type: result.headers.get('content-type'), bytes: Buffer.from(await result.arrayBuffer()) })));
    const result = await metadata.get(url);
    response.statusCode = result.status; response.setHeader('content-type', result.type ?? 'application/json'); response.end(result.bytes);
  } catch (error) { response.statusCode = 500; response.end(error.message); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
try {
  for (const name of selected) {
    const row = rows[name];
    assert.ok(row, `지원하지 않는 행: ${name}`);
    const directory = join(work, 'managers', name);
    await rm(directory, { recursive: true, force: true });
    await mkdir(directory, { recursive: true });
    const environment = { ...process.env, PATH: `${dirname(row.command)}${delimiter}${process.env.PATH}`, YARN_ENABLE_SCRIPTS: 'false', YARN_ENABLE_IMMUTABLE_INSTALLS: 'false', YARN_IGNORE_PATH: '1', COREPACK_ENABLE_PROJECT_SPEC: '0', ...(name==='npm'?{npm_config_cache:join(work,'npm-exec-cache',packed.sha256)}:{}) };
    const invoke = async (command, args) => await execute(command, args, { cwd: directory, env: environment, maxBuffer: 10 * 1024 * 1024, timeout: 180_000 });
    const actual = (await invoke(row.command, ['--version'])).stdout.trim();
    assert.equal(actual, row.version, `${name} 도구 버전을 맞춰요.`);
    const packageJson = { name: `eli-tw-${name}`, private: true, type: 'module', packageManager: `${row.family}@${row.version}`, dependencies: { react: '19.3.0' }, devDependencies: { tailwindcss: '3.4.19', vite: '8.3.3' } };
    await writeFile(join(directory, 'package.json'), json(packageJson));
    if (row.family === 'yarn') await writeFile(join(directory, 'yarn.lock'), '');
    await writeFile(join(directory, '.npmrc'), `registry=${base}\n`);
    await writeFile(join(directory, 'pnpm-workspace.yaml'), 'packages: []\nautoInstallPeers: false\n');
    if (name.startsWith('yarn-modern')) await writeFile(join(directory, '.yarnrc.yml'), `nodeLinker: ${name.endsWith('pnp') ? 'pnp' : 'node-modules'}\nnpmRegistryServer: "${base}"\nunsafeHttpWhitelist: ["127.0.0.1"]\nenableScripts: false\nglobalFolder: ${JSON.stringify(join(directory, '.yarn/global'))}\n`);
    const args = name === 'npm' ? ['install', '--ignore-scripts', '--no-audit', '--no-fund'] : name === 'yarn-classic' ? ['install', '--ignore-scripts', '--non-interactive'] : name.startsWith('yarn-modern') ? ['install', '--mode=skip-build'] : ['install', '--ignore-scripts'];
    await invoke(row.command, args);
    await installUi(directory, ['button']);
    await mkdir(join(directory, 'src'), { recursive: true });
    await writeFile(join(directory, 'src/global.css'), '@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
    await writeFile(join(directory, 'tailwind.config.cjs'), 'module.exports = {content:["./src/**/*.tsx"], theme:{extend:{colors:{product:"#123456"}}}, plugins:[]};\n');
    const before = JSON.parse(await readFile(join(directory, 'package.json'), 'utf8'));
    const run = async args => JSON.parse((await invoke(name==='npm'?row.command:process.execPath, name==='npm'?['exec','--yes','--','@eli-design/tailwind@0.1.0',...args,'--cwd',directory,'--json']:[packed.cli, ...args, '--cwd', directory, '--json'])).stdout);
    assert.equal((await run(['setup', '--dry-run'])).state, 'planned');
    assert.deepEqual(JSON.parse(await readFile(join(directory, 'package.json'), 'utf8')), before);
    const result = await run(['setup']);
    assert.equal(result.state, 'ready');
    assert.equal(result.package.action, 'installed');
    const after = JSON.parse(await readFile(join(directory, 'package.json'), 'utf8'));
    assert.equal(after.devDependencies['@eli-design/tailwind'], '0.1.0');
    delete after.devDependencies['@eli-design/tailwind'];
    assert.deepEqual(after, before, `${name}: 기존 의존성·설정 보존`);
    assert.equal((await run(['status'])).detected.version, '3.4.19');
    assert.equal((await run(['setup'])).files.length, 0);
    // PnP에서도 설치된 플러그인을 실제 소비자의 resolver로 불러와요.
    const script = 'const p=require("@eli-design/tailwind/v3"); if(!p.handler||!p.config.theme.extend.colors["eli-background-default"]) process.exit(1)';
    if (name === 'yarn-modern-pnp') await invoke(row.command, ['node', '-e', script]);
    else await invoke(process.execPath, ['-e', script]);
    if (name === 'yarn-modern-pnp') {
      const child = join(directory, 'apps/web');
      const rootManifest = JSON.parse(await readFile(join(directory, 'package.json'), 'utf8'));
      rootManifest.workspaces = ['apps/*']; await writeFile(join(directory, 'package.json'), json(rootManifest));
      await mkdir(child, {recursive:true});
      await writeFile(join(child, 'package.json'), json({name:'eli-nested-web',private:true,type:'module',dependencies:{react:'19.3.0'},devDependencies:{tailwindcss:'3.4.19',vite:'8.3.3','@eli-design/tailwind':'0.1.0'}}));
      await invoke(row.command, ['install','--mode=skip-build']);
      await installUi(child, ['button']);
      await writeFile(join(child,'src/global.css'),'@tailwind base;\n@tailwind components;\n@tailwind utilities;\n');
      await writeFile(join(child,'tailwind.config.cjs'),'module.exports={content:["./src/**/*.tsx"],plugins:[]};\n');
      const result = JSON.parse((await invoke(process.execPath,[packed.cli,'setup','--cwd',child,'--json'])).stdout);
      assert.equal(result.state,'ready'); assert.equal(result.manager,'yarn');
      await assert.rejects(readFile(join(child,'yarn.lock')), {code:'ENOENT'});
      // v4의 CSS 패키지 진입점도 ZipFS에서 실제 빌드해야 지원했다고 할 수 있어요.
      await invoke(row.command,['add','--dev','--exact','tailwindcss@4.3.5','@tailwindcss/postcss@4.3.5']);
      await invoke(row.command,['add','--exact','react-dom@19.3.0']);
      await writeFile(join(directory,'src/global.css'),'@import "tailwindcss";\n@source "./";\n');
      await writeFile(join(directory,'postcss.config.cjs'),'module.exports={plugins:{"@tailwindcss/postcss":{}}};\n');
      await writeFile(join(directory,'tsconfig.json'),json({compilerOptions:{jsx:'react-jsx',module:'ESNext',moduleResolution:'Bundler'}}));
      await writeFile(join(directory,'index.html'),'<div id="root"></div><script type="module" src="/src/main.tsx"></script>');
      await writeFile(join(directory,'src/main.tsx'),'import "./global.css"; import {createRoot} from "react-dom/client"; import {Button} from "./components/ui/button"; createRoot(document.getElementById("root")!).render(<Button label="PnP" className="bg-eli-background-default" />);\n');
      assert.equal((await run(['setup'])).upgraded,true);
      await invoke(row.command,['vite','build']);
      const assets=await readdir(join(directory,'dist/assets'));
      const css=(await Promise.all(assets.filter(file=>file.endsWith('.css')).map(file=>readFile(join(directory,'dist/assets',file),'utf8')))).join('\n');
      assert.ok(css.includes('.bg-eli-background-default') && css.includes('.eli-button'));
    }
    const report = { manager: name, version: actual, candidateSha256: packed.sha256, autoInstalled: true, detected: '3.4.19', idempotent: true, existingDependenciesPreserved: true, ...(name==='yarn-modern-pnp'?{nestedWorkspace:true,v4UpgradeAndBuild:true}:{}) };
    await mkdir(join(work, 'manager-reports'), { recursive: true });
    await writeFile(join(work, 'manager-reports', `${name}.json`), json(report));
    console.log(JSON.stringify(report));
  }
} finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
