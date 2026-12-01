import { relative, dirname, resolve, sep } from 'node:path';
import { configureCss, configureV3, removeManaged } from './config.mjs';
import { ensure, review } from './errors.mjs';
import { applyTransaction, detectTailwind, digest, findConfig, findCss, inspectCssGraph, installedUi, installedVersion, installSelf, json, read, readJson, recordPath } from './project.mjs';

/** 설정 전체의 해시로 무관한 수정을 막지 않고 ELI가 추가한 구역만 관리해요. */
function loadRecord(project) {
  if (read(project, recordPath) === null) return null;
  const record = readJson(project, recordPath);
  ensure(record?.schemaVersion === 1 && [3, 4].includes(record.major) && typeof record.css === 'string' && typeof record.packageVersion === 'string' && Array.isArray(record.files), 'INVALID_RECORD', 'Tailwind 연결 기록을 확인해요.');
  ensure(record.files.length === (record.major === 3 ? 2 : 1) && record.files.some(file => file?.path === record.css) && (record.major !== 3 || typeof record.config === 'string' && record.files.some(file => file?.path === record.config)), 'INVALID_RECORD', '연결 기록에 관리한 CSS와 설정 파일이 필요해요.');
  const paths = new Set();
  for (const file of record.files) {
    ensure(file && typeof file.path === 'string' && !paths.has(file.path) && (file.path.endsWith('.css') || /\.[cm]?[jt]s$/.test(file.path)) && Array.isArray(file.patches) && file.patches.length > 0, 'INVALID_RECORD', '연결 기록의 파일 경로를 확인해요.');
    paths.add(file.path);
    for (const patch of file.patches) ensure(typeof patch.before === 'string' && typeof patch.after === 'string' && /^\/\* eli-tailwind:[a-z-]+ \*\//.test(patch.after) && digest(patch.after) === patch.sha256, 'INVALID_RECORD', '연결 기록의 구역과 해시를 확인해요.');
  }
  return record;
}

export function status(project, compatibility) {
  const detected = detectTailwind(project, compatibility);
  const previous = loadRecord(project);
  if (!previous) return { state: 'not-configured', detected, files: [] };
  installedUi(project, compatibility);
  const files = previous.files.map(file => {
    const text = read(project, file.path);
    const state = text === null ? 'missing' : file.patches.every(patch => text.indexOf(patch.after) >= 0 && text.indexOf(patch.after) === text.lastIndexOf(patch.after)) ? 'unchanged' : 'modified';
    return { path: file.path, state };
  });
  const packageVersion = installedVersion(project, '@eli-design/tailwind');
  const state = previous.major !== detected.major ? 'version-changed' : files.some(file => file.state !== 'unchanged') || packageVersion !== previous.packageVersion ? 'needs-review' : 'ready';
  return { state, detected, packageVersion, recorded: { major: previous.major, version: previous.tailwindVersion, packageVersion: previous.packageVersion }, files };
}

export function planSetup(project, options, compatibility, packageVersion) {
  const detected = detectTailwind(project, compatibility);
  const ui = installedUi(project, compatibility);
  const previous = loadRecord(project);
  const upgrading = previous?.major === 3 && detected.major === 4;
  if (previous && previous.major !== detected.major && !upgrading) review('v4에서 v3로의 되돌리기는 자동화하지 않아요.', { from: previous.major, to: detected.major });
  const originals = new Map();
  const updated = new Map();
  function original(path) {
    if (!originals.has(path)) originals.set(path, read(project, path));
    return originals.get(path);
  }
  for (const file of previous?.files ?? []) {
    const source = original(file.path);
    if (source === null && upgrading) continue;
    ensure(source !== null, 'NEEDS_REVIEW', '기록된 설정 파일이 없어요.', { path: file.path });
    updated.set(file.path, removeManaged(source, file.patches, file.path, { upgrading }));
  }
  const cssPath = findCss(project, ui, options.css ?? (previous && read(project, previous.css) !== null ? previous.css : undefined));
  const source = updated.get(cssPath) ?? original(cssPath);
  // 현재 파일뿐 아니라 import된 CSS에서 먼저 선언한 순서도 검사해요.
  inspectCssGraph(project, cssPath);
  let tokenImport = relative(resolve(project.root, dirname(cssPath)), resolve(project.root, ui.tokens)).split(sep).join('/');
  if (!tokenImport.startsWith('.')) tokenImport = `./${tokenImport}`;
  const css = configureCss(source, cssPath, detected.major, tokenImport);
  updated.set(cssPath, css.text);
  const managed = [{ path: cssPath, patches: css.patches }];
  let configPath;
  if (detected.major === 3) {
    configPath = findConfig(project, options.config ?? previous?.config);
    const config = configureV3(updated.get(configPath) ?? original(configPath), configPath);
    updated.set(configPath, config.text);
    managed.push({ path: configPath, patches: config.patches });
  }
  const record = { schemaVersion: 1, packageVersion, uiVersion: ui.version, tailwindVersion: detected.version, major: detected.major, css: cssPath, ...(configPath ? {config: configPath} : {}), files: managed.map(file => ({ path: file.path, patches: file.patches.map(({ before, after }) => ({ before, after, sha256: digest(after) })) })) };
  original(recordPath);
  updated.set(recordPath, json(record));
  const changes = [...updated].filter(([path, after]) => original(path) !== after).map(([path, after]) => ({ path, before: original(path), after }));
  return { detected, ui, upgrading, changes, record };
}

export function setup(project, options, compatibility, packageVersion) {
  const plan = planSetup(project, options, compatibility, packageVersion);
  let installed = false;
  try {
    if (!options['dry-run']) {
      installed = installSelf(project, packageVersion);
      ensure(detectTailwind(project, compatibility).version === plan.detected.version, 'TAILWIND_CHANGED', '의존성 설치 중 Tailwind 버전이 바뀌었어요. 설정을 적용하지 않았어요.');
      applyTransaction(project, plan.changes);
    }
  } catch (error) {
    error.details = { ...error.details, packageInstalled: installed, settingsApplied: false };
    throw error;
  }
  return {
    state: options['dry-run'] ? 'planned' : 'ready', dryRun: Boolean(options['dry-run']), manager: project.manager, detected: plan.detected, uiVersion: plan.ui.version, upgraded: plan.upgrading,
    package: { name: '@eli-design/tailwind', version: packageVersion, action: installed ? 'installed' : 'reuse-or-install-on-apply' },
    files: plan.changes.map(change => ({ path: change.path, action: change.before === null ? 'add' : 'update', beforeSha256: change.before === null ? null : digest(change.before), afterSha256: digest(change.after) })),
    ...(options['dry-run'] ? { changes: plan.changes } : {}),
  };
}
