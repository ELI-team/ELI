#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { CliError, ensure } from './errors.mjs';
import { json, latestRegistry, loadRegistry, registryUrl, releaseRegistry, selectItems } from './registry.mjs';
import { applyPlan, bytesAt, checkPeers, createConfig, createPlan, installationPaths, loadConfig, loadRecord, projectAt, projectManager, restoreAssetItem, statusOf, targetPath, verifyPlatformDirectory, writeProject } from './project.mjs';
import { harnessStatus, installHarness } from './harness.mjs';

const manifest = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const help = `필요한 ELI 컴포넌트 소스만 추가해요.

eli-design init                       설치 위치를 먼저 지정할 때 설정을 만들어요
eli-design list                       추가할 수 있는 컴포넌트를 확인해요
eli-design add button [modal ...]     설정이 없으면 함께 만들고 선택한 UI만 추가해요
eli-design add --all                   모든 공개 UI 소스를 추가해요
eli-design status                     설치 경로·버전·사용자 수정을 확인해요
eli-design harness --agent <선택>     claude / codex / all의 스킬·훅을 설치해요
eli-design harness --update           설치한 스킬·훅을 최신 하네스로 옮겨요

--cwd <폴더>                          현재 프로젝트 대신 사용할 폴더
--registry <주소 또는 폴더>           UI의 registry.json 또는 하네스의 harness.json
--harness-version <버전>              harness에서 사용할 독립 하네스 릴리스
--content-version <버전>              init/list/최초 add에서 사용할 GitHub 콘텐츠 릴리스
--dir <상대 경로>                     init/최초 add에서 사용할 소스 설치 폴더
--platform <web|native>               기본 web, React Native 소스는 native로 선택
--update                              harness에서 다른 버전으로 옮겨요. 직접 수정한 파일이 있으면 중단해요
--dry-run                             init/add/harness의 변경 계획만 확인
--json                                결과만 JSON으로 출력
--help                                도움말
--version                             설치 도구 버전

UI는 기존 React 프로젝트에서 사용해요. 하네스는 선택한 에이전트의 설정을 병합해요.
React는 기존 설치를 사용하고 폰트 제공 여부는 UI 콘텐츠에 따라 달라요.
하네스는 harness 명령으로만 설치해요.
harness --agent claude는 프로젝트의 .mcp.json에 문서 서버 eli-docs도 등록해요.
`;

/** 조회한 상태만 설명해요. 사용자 수정은 오류로 취급하거나 자동으로 복구하지 않아요. */
function formatStatus(result) {
  const native = result.platform === 'native';
  const suffix = native ? ' --platform native' : '';
  const lines = [native ? 'React Native 설치 상태' : '설치 상태'];
  let modified = 0;
  let missing = 0;
  let total = 0;
  const appendFiles = (label, files) => {
    const counts = { unchanged: 0, modified: 0, missing: 0 };
    for (const file of files) counts[file.state]++;
    lines.push(`${label}: 변경 없음 ${counts.unchanged}개 · 직접 수정 ${counts.modified}개 · 누락 ${counts.missing}개`);
    for (const file of files) {
      if (file.state !== 'unchanged') lines.push(`  - ${file.state === 'modified' ? '직접 수정' : '누락'}: ${file.path}`);
    }
    modified += counts.modified;
    missing += counts.missing;
    total += files.length;
  };
  if (result.version !== null) {
    lines.push(`UI 콘텐츠: ${result.version}`, `설치 위치: ${result.directory}`);
    for (const entry of result.entries) lines.push(`${entry.export}: ${entry.path}`);
    appendFiles('UI 파일', result.files);
    if (result.entries.length === 0) lines.push(`아직 추가한 UI 컴포넌트가 없어요. eli-design list${suffix}로 필요한 컴포넌트를 확인해요.`);
  } else lines.push('UI 없음');
  if (result.harness) {
    lines.push(`하네스 콘텐츠: ${result.harness.version}`);
    appendFiles('하네스 파일', result.harness.files);
  } else if (!native) lines.push('하네스 없음');
  if (modified > 0) lines.push('직접 수정은 커스터마이즈한 결과일 수 있어요. 유지할 변경인지 확인하고 Git에 기록해요.');
  if (missing > 0) lines.push(`누락된 파일은 프로젝트의 Git 이력이나 백업에서 복구한 뒤 eli-design status${suffix}로 다시 확인해요.`);
  if (total > 0 && modified === 0 && missing === 0) lines.push('등록된 파일이 모두 설치 당시와 같아요.');
  return `${lines.join('\n')}\n`;
}

async function run() {
  let parsed;
  try {
    parsed = parseArgs({ allowPositionals: true, options: {
      cwd: { type: 'string' }, registry: { type: 'string' }, 'content-version': { type: 'string' }, dir: { type: 'string' }, platform: { type: 'string' },
      all: { type: 'boolean' }, 'dry-run': { type: 'boolean' }, json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }, version: { type: 'boolean', short: 'v' },
      agent: { type: 'string' }, 'harness-version': { type: 'string' }, update: { type: 'boolean' },
    } });
  } catch (error) { throw new CliError('INVALID_ARGUMENT', error.message); }
  const { values, positionals: [command, ...ids] } = parsed;
  for (const key of ['cwd', 'registry', 'content-version', 'dir', 'agent', 'harness-version']) ensure(values[key] === undefined || values[key].trim().length > 0, 'INVALID_ARGUMENT', `${key}에 비어 있지 않은 값을 입력해요.`);
  if (values.help || (!command && !values.version)) return { message: help };
  if (values.version) return { version: manifest.version };
  ensure(['init', 'list', 'add', 'status', 'harness'].includes(command), 'INVALID_ARGUMENT', 'init, list, add, status, harness 중 하나를 사용해요.');
  ensure(command === 'add' || (!ids.length && !values.all), 'INVALID_ARGUMENT', '컴포넌트 ID와 --all은 add에서만 사용해요.');
  ensure(['init', 'add'].includes(command) || !values.dir, 'INVALID_ARGUMENT', '--dir은 init 또는 최초 add에서만 사용해요.');
  ensure(['init', 'list', 'add', 'harness'].includes(command) || (!values.registry && !values['content-version']), 'INVALID_ARGUMENT', '이 명령에서는 레지스트리를 지정하지 않아요.');
  ensure(command === 'harness' || (!values.agent && !values['harness-version'] && !values.update), 'INVALID_ARGUMENT', '--agent, --harness-version, --update는 harness에서만 사용해요.');
  ensure(command !== 'harness' || (!ids.length && !values['content-version'] && !values.all), 'INVALID_ARGUMENT', 'harness는 --agent와 --harness-version으로 선택해요.');
  ensure(!values.registry || !values['content-version'], 'INVALID_ARGUMENT', '--registry와 --content-version 중 하나만 지정해요.');
  ensure(!values.registry || !values['harness-version'], 'INVALID_ARGUMENT', '--registry와 --harness-version 중 하나만 지정해요.');
  ensure(['init', 'add', 'harness'].includes(command) || !values['dry-run'], 'INVALID_ARGUMENT', '--dry-run은 init/add/harness에서 사용해요.');
  if (command === 'add') ensure((values.all && ids.length === 0) || (!values.all && ids.length > 0), 'INVALID_ARGUMENT', '컴포넌트 ID 또는 --all 중 하나를 선택해요.');
  const platform = values.platform ?? 'web';
  ensure(platform === 'web' || platform === 'native', 'INVALID_ARGUMENT', '--platform에는 web 또는 native를 사용해요.');
  ensure(command !== 'harness' || values.platform === undefined, 'INVALID_ARGUMENT', '하네스는 UI 플랫폼과 독립적으로 설치해요.');
  const project = projectAt(values.cwd ?? process.cwd(), platform);
  const { config: configPath, record } = installationPaths(platform);
  const platformResult = platform === 'native' ? { platform } : {};
  if (command === 'harness') return installHarness(project, { ...values, installerVersion: manifest.version });
  if (command === 'status') {
    const harness = platform === 'web' ? harnessStatus(project) : undefined;
    const configured = existsSync(targetPath(project.root, configPath));
    ensure(harness || configured, 'NOT_INITIALIZED', '먼저 선택한 플랫폼에서 add 또는 init을 실행해요.');
    return { command, ...platformResult, ...(configured ? statusOf(project, loadConfig(project)) : { version: null, entries: [], files: [] }), harness };
  }
  let config;
  let url;
  const discovery = [];
  // 존재하지만 손상된 설정·심볼릭 링크는 미초기화로 간주하지 않아요.
  const configured = bytesAt(project.root, configPath) !== null;
  const initialize = command === 'add' && !configured;
  if (command === 'add') {
    ensure(initialize || (!values.dir && !values.registry && !values['content-version']), 'INVALID_ARGUMENT', '기존 설치 경로·버전을 유지해요. add에서 설정을 바꾸지 않아요.');
    if (initialize) ensure(bytesAt(project.root, record) === null, 'INVALID_RECORD', '설정 없이 설치 기록이 남아 있어요. 기존 기록을 확인한 뒤 설정을 복구해요.');
  }
  if (command === 'init') ensure(!configured, 'FILE_CONFLICT', `${configPath}가 이미 있어요. 기존 설정을 덮어쓰지 않아요.`);
  if (command === 'init' || initialize || values.registry || values['content-version'] || (command === 'list' && !configured && platform === 'native')) {
    url = values.registry ? registryUrl(values.registry, project.root) : values['content-version'] ? releaseRegistry(values['content-version'], platform) : await latestRegistry(discovery, platform);
  } else { config = loadConfig(project); url = registryUrl(config.registry, project.root); }
  const registry = await loadRegistry(url, { platform, ...(config ? { version: config.version, sha256: config.registrySha256 } : {}) });
  registry.downloads.unshift(...discovery);
  const components = registry.index.items.filter(item => item.kind === 'component');
  if (command === 'list') return { command, ...platformResult, version: registry.index.version, items: components.map(({ id, name, description }) => ({ id, name, description })), downloads: registry.downloads };
  if (command === 'init' || initialize) config = createConfig(project, registry, url, values.dir);
  verifyPlatformDirectory(project, config.directory);
  if (command === 'init') {
    const manager = projectManager(project);
    // 설정을 다시 만드는 init은 지원하지 않아요. 버전 변경은 별도 마이그레이션이 필요해요.
    const changes = new Map([[configPath, json(config)]]);
    if (!values['dry-run']) writeProject(project, changes, undefined, () => verifyPlatformDirectory(project, config.directory));
    return { command, ...platformResult, dryRun: Boolean(values['dry-run']), config, manager, files: [{ path: configPath, action: 'add' }], downloads: registry.downloads, nextSteps: [`UI 소스 설치 경로: ${config.directory}`] };
  }
  const requested = [...new Set(values.all ? components.map(item => item.id) : ids)].sort();
  const previous = loadRecord(project, config);
  const selection = await selectItems(registry, requested, (id, expectedHash) => restoreAssetItem(project, config, previous, id, expectedHash));
  const dependencies = checkPeers(project, selection.peers);
  const plan = createPlan(project, config, registry, selection, requested, previous);
  if (!values['dry-run']) applyPlan(project, config, selection, plan, previous, { initialize });
  return {
    command, ...platformResult, dryRun: Boolean(values['dry-run']), version: registry.index.version, requested,
    resolved: [...selection.selected.keys()].sort(), entries: plan.entries, files: plan.files,
    ...dependencies, record, downloads: registry.downloads,
    ...(initialize ? { initialization: { path: configPath, config } } : {}),
  };
}

const structured = process.argv.includes('--json');
try {
  const result = await run();
  if (structured) process.stdout.write(json({ ok: true, ...result }));
  else if (result.message) process.stdout.write(result.message);
  else if (!result.command) process.stdout.write(`${result.version}\n`);
  else if (result.command === 'list') process.stdout.write(result.items.map(item => `${item.id}\t${item.description}`).join('\n') + '\n');
  else if (result.command === 'status') process.stdout.write(formatStatus(result));
  else {
    const counts = files => JSON.stringify(files.reduce((sum, file) => { const state = file.action ?? file.state; sum[state] = (sum[state] ?? 0) + 1; return sum; }, {}));
    process.stdout.write(`${result.dryRun ? '변경 미리보기' : '완료'}: ${result.command} (${result.command === 'harness' ? '하네스' : 'UI'} ${result.updated ? `${result.from} → ` : ''}${result.version ?? result.config?.version ?? '없음'})\n`);
    if (result.initialization) process.stdout.write(`프로젝트 설정${result.dryRun ? ' 예정' : ''}: ${result.initialization.path} (자동 생성)\n`);
    for (const entry of result.entries ?? []) process.stdout.write(`${entry.export}: ${entry.path}\n`);
    process.stdout.write(`${counts(result.files)}\n`);
    for (const step of result.nextSteps ?? []) process.stdout.write(`${step}\n`);
  }
} catch (error) {
  const expected = error instanceof CliError;
  const code = expected ? error.code : ['EEXIST', 'EISDIR', 'ENOTDIR'].includes(error.code) ? 'FILE_CONFLICT' : 'IO_ERROR';
  const message = expected ? error.message : code === 'FILE_CONFLICT' ? '이미 파일이 있어요. 기존 파일을 보존하고 중단했어요.' : '파일을 읽거나 쓰지 못했어요. 경로와 권한을 확인해요.';
  const result = { ok: false, error: { code, message, details: expected ? error.details : {} } };
  if (structured) process.stdout.write(json(result));
  else process.stderr.write(`${message}\n${JSON.stringify(result.error.details)}\n`);
  process.exitCode = 1;
}
