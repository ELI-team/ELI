import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const cli = join(root, 'packages/cli/dist/cli.mjs');
const nativeRegistry = join(root, '.artifacts/native-registry');
const webRegistry = join(root, '.artifacts/registry');
const requireNative = createRequire(join(root, 'packages/ui-native/package.json'));

function fixture(context, src = false, parent = tmpdir()) {
  const project = mkdtempSync(join(parent, 'eli-native-install-'));
  context.after(() => rmSync(project, { recursive: true, force: true }));
  mkdirSync(join(project, 'node_modules'));
  for (const peer of ['react', 'react-native']) symlinkSync(dirname(requireNative.resolve(`${peer}/package.json`)), join(project, 'node_modules', peer), 'junction');
  mkdirSync(join(project, 'node_modules/@types'));
  symlinkSync(dirname(requireNative.resolve('@types/react/package.json')), join(project, 'node_modules/@types/react'), 'junction');
  writeFileSync(join(project, 'package.json'), JSON.stringify({ dependencies: { react: '^19.3.0', 'react-native': '~0.88.0' } }));
  if (src) mkdirSync(join(project, 'src'));
  return project;
}

function invoke(project, args) {
  const result = spawnSync(process.execPath, [cli, ...args, '--cwd', project, '--json'], { encoding: 'utf8' });
  const response = JSON.parse(result.stdout);
  assert.equal(result.status, response.ok ? 0 : 1, result.stderr);
  return response;
}

test('네이티브 목록·진입 파일·조립 관계를 실제 CLI로 확인해요', context => {
  const project = fixture(context);
  const listing = invoke(project, ['list', '--platform', 'native', '--registry', nativeRegistry]);
  assert.equal(listing.platform, 'native');
  const webListing = invoke(project, ['list', '--platform', 'web', '--registry', webRegistry]);
  assert.deepEqual(listing.items.map(item => item.id).sort(), webListing.items.map(item => item.id).sort());
  assert.ok(!existsSync(join(project, '.eli')));
  const installed = invoke(project, ['add', 'drawer', 'fab', 'navigation-bar-glass', '--platform', 'native', '--registry', nativeRegistry]);
  assert.equal(installed.ok, true);
  assert.equal(installed.initialization.config.directory, 'components/ui');
  const ids = installed.entries.map(entry => entry.id);
  for (const id of ['drawer', 'navigation-drawer-category', 'navigation-drawer-menu', 'navigation-drawer-item',
    'fab', 'fab-menu', 'fab-menu-segment', 'navigation-bar-glass', 'navigation-bar-glass-item']) assert.ok(ids.includes(id), id);
  assert.ok(!ids.includes('button'));
  const source = readFileSync(join(project, 'components/ui/navigation-bar-glass.tsx'), 'utf8');
  assert.match(source, /from 'react-native'/);
  assert.doesNotMatch(source, /@eli-design\/native-glass|\.css/);
  const status = invoke(project, ['status', '--platform', 'native']);
  assert.equal(status.ok, true);
  assert.ok(status.files.every(file => file.state === 'unchanged'));
  assert.ok(!existsSync(join(project, '.eli/config.json')));

  const select = invoke(project, ['add', 'select', '--platform', 'native']);
  assert.ok(select.ok, JSON.stringify(select.error));
  assert.deepEqual(select.entries.map(entry => entry.id).sort(), ['menu-item', 'select']);
  const spinner = invoke(project, ['add', 'spinner', '--platform', 'native']);
  assert.ok(spinner.ok, JSON.stringify(spinner.error));
  assert.deepEqual(spinner.entries.map(entry => entry.id), ['spinner']);
});

for (const order of [['web', 'native'], ['native', 'web']]) {
  test(`${order.join(' → ')} 폴더 경계와 최초 설치 트랜잭션을 확인해요`, context => {
    const project = fixture(context, true);
    const add = (platform, ...flags) => invoke(project, [
      'add', 'button', '--platform', platform, '--registry', platform === 'native' ? nativeRegistry : webRegistry, ...flags,
    ]);
    const [first, second] = order;
    const preview = add(first, '--dry-run');
    assert.equal(preview.initialization.config.directory, 'src/components/ui');
    assert.ok(!existsSync(join(project, '.eli')));
    assert.equal(add(first).ok, true);
    const firstFile = readFileSync(join(project, 'src/components/ui/button.tsx'), 'utf8');
    assert.equal(add(second).error.code, 'FILE_CONFLICT');
    assert.equal(add(second, '--dir', 'src/components/ui/other').error.code, 'FILE_CONFLICT');
    assert.equal(add(second, '--dir', 'src/components').error.code, 'FILE_CONFLICT');
    assert.equal(add(second, '--dir', 'src/components/UI').error.code, 'FILE_CONFLICT');
    assert.ok(!existsSync(join(project, second === 'native' ? '.eli/native.config.json' : '.eli/config.json')));
    assert.equal(add(second, '--dir', 'src/other-ui').ok, true);
    assert.equal(readFileSync(join(project, 'src/components/ui/button.tsx'), 'utf8'), firstFile);
    assert.notEqual(readFileSync(join(project, 'src/other-ui/button.tsx'), 'utf8'), firstFile);
  });
}

test('모노레포의 개별 앱은 같은 기본 설치 경로를 사용할 수 있어요', context => {
  const workspace = mkdtempSync(join(tmpdir(), 'eli-native-workspace-'));
  context.after(() => rmSync(workspace, { recursive: true, force: true }));
  const webApp = fixture(context, false, workspace);
  const nativeApp = fixture(context, false, workspace);
  const web = invoke(webApp, ['add', 'button', '--registry', webRegistry]);
  const native = invoke(nativeApp, ['add', 'button', '--platform', 'native', '--registry', nativeRegistry]);
  assert.equal(web.ok, true);
  assert.equal(native.ok, true);
  assert.equal(web.initialization.config.directory, 'components/ui');
  assert.equal(native.initialization.config.directory, 'components/ui');
  assert.deepEqual(native.entries.map(entry => entry.id), ['button']);
  assert.ok(!existsSync(join(workspace, '.eli')));
});

test('레지스트리 플랫폼이 다르면 쓰지 않고 종료해요', context => {
  const project = fixture(context);
  const error = invoke(project, ['add', 'button', '--platform', 'native', '--registry', webRegistry]);
  assert.equal(error.error.code, 'PLATFORM_MISMATCH');
  assert.ok(!existsSync(join(project, '.eli')));
});

test('네이티브 전체는 기존 소비 프로젝트의 React Native 타입으로 확인해요', context => {
  const project = fixture(context);
  const result = invoke(project, ['add', '--all', '--platform', 'native', '--registry', nativeRegistry]);
  assert.equal(result.ok, true);
  const listing = invoke(project, ['list', '--platform', 'native', '--registry', nativeRegistry]);
  assert.deepEqual(result.entries.map(item => item.id).sort(), listing.items.map(item => item.id).sort());
  assert.deepEqual(result.requirements.map(requirement => requirement.name).sort(), ['react', 'react-native']);
  assert.ok(result.files.every(file => file.path.endsWith('.ts') || file.path.endsWith('.tsx') || file.path.endsWith('/LICENSE')));
  writeFileSync(join(project, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { strict: true, skipLibCheck: true, target: 'ES2022', module: 'preserve', jsx: 'react-jsx',
      moduleResolution: 'bundler', exactOptionalPropertyTypes: true, noEmit: true },
    include: ['components/ui'],
  }));
  execFileSync(process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '-p', project], { encoding: 'utf8' });
});
