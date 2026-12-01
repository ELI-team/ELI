import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { closeSync, existsSync, lstatSync, mkdirSync, openSync, readFileSync, readdirSync, realpathSync, renameSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import satisfies from 'semver/functions/satisfies.js';
import valid from 'semver/functions/valid.js';
import { ensure, IntegrationError, review } from './errors.mjs';
import { checkLayerOrder, parseCss } from './config.mjs';

export const recordPath = '.eli/tailwind.json';
export const digest = text => createHash('sha256').update(text).digest('hex');
export const json = value => `${JSON.stringify(value, null, 2)}\n`;

export function projectAt(cwd) {
  const root = realpathSync(resolve(cwd));
  const project = { root };
  project.manifest = readJson(project, 'package.json');
  ensure(project.manifest && typeof project.manifest === 'object', 'INVALID_PROJECT', '앱의 package.json이 필요해요. --cwd로 앱 폴더를 지정해요.');
  const dependencies = { ...project.manifest.peerDependencies, ...project.manifest.devDependencies, ...project.manifest.dependencies };
  ensure(dependencies.react && (dependencies.vite || dependencies.next), 'UNSUPPORTED_PROJECT', 'React Vite·Next.js App Router 앱부터 지원해요. --cwd로 해당 앱을 지정해요.');
  project.manager = detectManager(project);
  return project;
}

/** 사용자 설정·설치 기록은 프로젝트 밖이나 심볼릭 링크를 통해 쓰지 않아요. */
export function pathAt(project, path) {
  ensure(typeof path === 'string' && path && !path.includes('\\') && !path.includes('\0'), 'INVALID_PATH', '프로젝트 내부 경로를 지정해요.', { path });
  const absolute = resolve(project.root, path);
  const local = relative(project.root, absolute);
  ensure(local && local !== '..' && !local.startsWith(`..${sep}`) && !isAbsolute(local), 'INVALID_PATH', '프로젝트 밖의 파일은 변경하지 않아요.', { path });
  ensure(!local.split(sep).some(part => ['node_modules', '.git', '.yarn'].includes(part)), 'INVALID_PATH', '의존성과 Git 내부 파일은 변경하지 않아요.', { path });
  let cursor = project.root;
  for (const segment of local.split(sep)) {
    cursor = join(cursor, segment);
    let info;
    try { info = lstatSync(cursor); } catch (error) { if (error.code === 'ENOENT') continue; throw error; }
    ensure(!info.isSymbolicLink(), 'INVALID_PATH', '설정 경로의 심볼릭 링크를 확인해요.', { path });
  }
  return absolute;
}

export function read(project, path) {
  try { return readFileSync(pathAt(project, path), 'utf8'); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}

export function readJson(project, path) {
  const text = read(project, path);
  if (text === null) return null;
  try { return JSON.parse(text); }
  catch { throw new IntegrationError('INVALID_DATA', 'JSON 설정이 손상됐어요.', { path }); }
}

export function detectManager(project) {
  const locks = [['package-lock.json', 'npm'], ['npm-shrinkwrap.json', 'npm'], ['pnpm-lock.yaml', 'pnpm'], ['yarn.lock', 'yarn'], ['bun.lock', 'bun'], ['bun.lockb', 'bun']];
  let directory = project.root;
  while (true) {
    let manifest = directory === project.root ? project.manifest : {};
    if (directory !== project.root && existsSync(join(directory, 'package.json'))) {
      try { manifest = JSON.parse(readFileSync(join(directory, 'package.json'), 'utf8')); } catch { review('상위 workspace의 package.json을 확인해요.', { path: join(directory, 'package.json') }); }
    }
    const found = new Set(locks.filter(([path]) => existsSync(join(directory, path))).map(([, manager]) => manager));
    const declared = manifest.packageManager?.match(/^(npm|pnpm|yarn|bun)@/);
    ensure(found.size <= 1 && (!declared || !found.size || found.has(declared[1])), 'PACKAGE_MANAGER_CONFLICT', 'packageManager와 lockfile의 패키지 매니저를 맞춰요.');
    if (declared || found.size) return declared?.[1] ?? [...found][0];
    // 모노레포의 루트 선언은 읽되 저장소 밖의 개인 설정으로 판정을 바꾸지 않아요.
    if (existsSync(join(directory, '.git')) || dirname(directory) === directory) return 'npm';
    directory = dirname(directory);
  }
}

export function installedVersion(project, name) {
  const manifest = project.manifest;
  if (!(manifest.dependencies?.[name] ?? manifest.devDependencies?.[name] ?? manifest.peerDependencies?.[name])) return null;
  try {
    let path;
    let directory = project.root;
    let pnp = false;
    while (project.manager === 'yarn') {
      if (existsSync(join(directory, '.pnp.cjs'))) { pnp = true; break; }
      if (existsSync(join(directory, '.git')) || dirname(directory) === directory) break;
      directory = dirname(directory);
    }
    if (pnp) {
      // ZipFS도 앱의 Yarn 프로세스 안에서 읽어요. npx의 전역 fs·resolver는 바꾸지 않아요.
      return execFileSync('yarn', ['node', '-p', `require(${JSON.stringify(`${name}/package.json`)}).version`], { cwd: project.root, encoding: 'utf8', timeout: 30_000, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    } else path = createRequire(join(project.root, 'package.json')).resolve(`${name}/package.json`);
    return JSON.parse(readFileSync(path, 'utf8')).version;
  } catch { return null; }
}

export function detectTailwind(project, compatibility) {
  const version = installedVersion(project, 'tailwindcss');
  ensure(version && valid(version), 'TAILWIND_NOT_INSTALLED', '앱에 설치된 Tailwind가 필요해요. --cwd와 의존성 설치 상태를 확인해요.');
  ensure(satisfies(version, compatibility.tailwind), 'UNSUPPORTED_TAILWIND', '지원하는 Tailwind 버전을 확인해요.', { version, supported: compatibility.tailwind });
  return { version, major: Number(version.split('.')[0]) };
}

export function installedUi(project, compatibility) {
  const config = readJson(project, '.eli/config.json');
  const record = readJson(project, '.eli/lock.json');
  ensure(config?.schemaVersion === 1 && typeof config.directory === 'string' && record?.mode === 'source' && record.version === config.version && record.directory === config.directory && record.registrySha256 === config.registrySha256 && Array.isArray(record.files), 'ELI_NOT_INSTALLED', '먼저 eli-design으로 필요한 UI를 추가해요. 설정과 설치 기록도 확인해요.');
  ensure(valid(config.version) && satisfies(config.version, compatibility.uiContent), 'UNSUPPORTED_UI', '이 연동 패키지와 호환되는 UI 소스가 필요해요. 기존 소스는 자동 이전하지 않아요.', { version: config.version, supported: compatibility.uiContent });
  const tokens = `${config.directory}/tokens/index.css`;
  const layers = `${config.directory}/tokens/layers.css`;
  ensure(record.files.some(file => file.path === tokens) && read(project, tokens) !== null && read(project, layers)?.includes('eli-tailwind-base'), 'UNSUPPORTED_UI', '네이티브 ELI 레이어가 포함된 설치 소스를 확인해요.', { tokens, layers });
  return { version: config.version, directory: config.directory, tokens };
}

export function findCss(project, ui, explicit) {
  if (explicit) {
    ensure(read(project, explicit) !== null, 'INVALID_PATH', '지정한 CSS 파일이 없어요.', { path: explicit });
    ensure(explicit.endsWith('.css'), 'INVALID_PATH', '전역 .css 파일을 지정해요. Sass·Less 파일은 자동 수정하지 않아요.', { path: explicit });
    return relative(project.root, pathAt(project, explicit)).split(sep).join('/');
  }
  const candidates = [];
  const ignored = new Set(['node_modules', '.git', '.eli', '.yarn', '.next', '.artifacts', '.cache', 'dist', 'build', 'coverage', 'storybook-static']);
  function visit(folder, depth = 0) {
    if (depth > 12) return;
    for (const entry of readdirSync(join(project.root, folder), { withFileTypes: true })) {
      if (entry.isSymbolicLink() || ignored.has(entry.name)) continue;
      const path = folder ? `${folder}/${entry.name}` : entry.name;
      if (path === ui.directory) continue;
      if (entry.isDirectory()) visit(path, depth + 1);
      else if (entry.name.endsWith('.css')) {
        const css = parseCss(read(project, path), path);
        let tailwind = false;
        css.walkAtRules(node => {
          if (node.name === 'tailwind' && node.params === 'utilities' || node.name === 'import' && /^['"]tailwindcss(?:\/[^'"]+)?['"]/.test(node.params)) tailwind = true;
        });
        if (tailwind) candidates.push(path);
      }
    }
  }
  visit('');
  if (candidates.length !== 1) review('전역 CSS를 하나로 결정할 수 없어요. --css로 지정해요.', { candidates });
  return candidates[0];
}

export function findConfig(project, explicit) {
  if (explicit) ensure(/\.[cm]?[jt]s$/.test(explicit), 'INVALID_PATH', 'JavaScript·TypeScript 설정 파일을 지정해요.', { path: explicit });
  const candidates = explicit ? [relative(project.root, pathAt(project, explicit)).split(sep).join('/')] : ['', 'src/'].flatMap(folder => ['js', 'mjs', 'cjs', 'ts', 'mts', 'cts'].map(extension => `${folder}tailwind.config.${extension}`)).filter(path => read(project, path) !== null);
  if (candidates.length !== 1 || read(project, candidates[0]) === null) review('Tailwind 설정을 하나로 결정할 수 없어요. --config로 지정해요.', { candidates });
  return candidates[0];
}

/** import된 사용자 CSS의 레이어도 확인해 모순된 순서를 덮어쓰지 않아요. */
export function inspectCssGraph(project, entry, visited = new Set()) {
  if (visited.has(entry)) return;
  visited.add(entry);
  const source = read(project, entry);
  ensure(source !== null, 'INVALID_PATH', 'CSS import 파일이 없어요.', { path: entry });
  const css = parseCss(source, entry);
  checkLayerOrder(css, entry);
  css.walkAtRules('import', node => {
    const target = node.params.match(/^['"]([^'"]+)['"]/)?.[1];
    if (target?.startsWith('.')) {
      const local = relative(project.root, resolve(project.root, dirname(entry), target)).split(sep).join('/');
      inspectCssGraph(project, local, visited);
    }
  });
}

/** 설치 도구 자체는 같은 버전으로 고정해요. 기존 Tailwind를 업데이트하지 않아요. */
export function installSelf(project, version, execute = execFileSync) {
  if (project.manifest.devDependencies?.['@eli-design/tailwind'] === version && installedVersion(project, '@eli-design/tailwind') === version) return false;
  if (project.manifest.dependencies?.['@eli-design/tailwind']) review('실행 의존성에 있는 연동 패키지는 개발 의존성으로 정리한 뒤 다시 실행해요.', { package: '@eli-design/tailwind' });
  const specification = `@eli-design/tailwind@${version}`;
  const args = project.manager === 'npm' ? ['install', '--save-dev', '--save-exact', '--ignore-scripts', '--no-audit', '--no-fund', specification] : ['add', '--dev', '--exact', '--ignore-scripts', specification];
  if (project.manager === 'pnpm') { args[args.indexOf('--exact')] = '--save-exact'; args[args.indexOf('--dev')] = '--save-dev'; }
  try {
    if (project.manager === 'yarn') {
      const version = execute('yarn', ['--version'], { cwd: project.root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
      if (!version.startsWith('1.')) args.splice(args.indexOf('--ignore-scripts'), 1);
    }
    execute(project.manager, args, { cwd: project.root, stdio: ['ignore', 'pipe', 'pipe'], timeout: 180_000, env: { ...process.env, YARN_ENABLE_SCRIPTS: 'false' } });
  } catch (error) {
    throw new IntegrationError('PACKAGE_INSTALL_FAILED', '개발 의존성 설치가 실패했어요. ELI 설정은 변경하지 않았어요. 패키지 매니저 결과와 lockfile을 확인해요.', { manager: project.manager, reason: (error.stderr?.toString().trim() || error.stdout?.toString().trim() || error.message).slice(-2000) });
  }
  return true;
}

/** 설정 여러 개를 한 번에 반영하고, 실패하면 기존 내용과 파일 모드를 복구해요. */
export function applyTransaction(project, changes, write = writeFileSync) {
  const lock = pathAt(project, '.eli/tailwind-setup.lock');
  try { mkdirSync(lock); } catch { throw new IntegrationError('PROJECT_BUSY', '다른 Tailwind 설정 작업이 진행 중이에요.'); }
  const done = [];
  try {
    for (const change of changes) ensure(read(project, change.path) === change.before, 'PROJECT_BUSY', '계획 후 설정이 변경됐어요.', { path: change.path });
    for (const change of changes) {
      const target = pathAt(project, change.path);
      const mode = change.before === null ? 0o644 : lstatSync(target).mode & 0o777;
      const temporary = `${target}.eli-pending`;
      let owned = false;
      let fd;
      try {
        fd = openSync(temporary, 'wx', mode);
        owned = true;
        write(fd, change.after);
        closeSync(fd);
        fd = undefined;
        ensure(read(project, change.path) === change.before, 'PROJECT_BUSY', '설정 적용 중 파일이 변경됐어요.', { path: change.path });
        renameSync(temporary, target);
      } catch (error) {
        if (fd !== undefined) closeSync(fd);
        if (owned && existsSync(temporary)) unlinkSync(temporary);
        throw error;
      }
      done.push({ ...change, mode });
    }
  } catch (error) {
    for (const change of done.reverse()) {
      ensure(read(project, change.path) === change.after, 'PROJECT_BUSY', '복구 중 변경된 설정을 확인해요.', { path: change.path });
      const target = pathAt(project, change.path);
      if (change.before === null) unlinkSync(target);
      else writeFileSync(target, change.before, { mode: change.mode });
    }
    throw error;
  } finally { rmdirSync(lock); }
}
