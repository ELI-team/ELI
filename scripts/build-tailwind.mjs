import assert from 'node:assert/strict';
import { createRequire, isBuiltin } from 'node:module';
import { chmod, copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = join(root, 'packages/tailwind');
const require = createRequire(join(directory, 'package.json'));
const postcss = require('postcss');
const out = join(directory, 'dist');
const serialize = value => `${JSON.stringify(value, null, 2)}\n`;

/** UI CSS가 유일한 디자인 원본이에요. 값은 복제하지 않고 기존 CSS 변수로 연결해요. */
export async function tokenTheme() {
  const declarations = new Map();
  let typography;
  for (const name of ['colors', 'semantic-colors', 'layout', 'typography']) {
    const css = postcss.parse(await readFile(join(root, 'packages/ui/src/tokens', `${name}.css`), 'utf8'));
    css.walkDecls(declaration => {
      if (declaration.parent.selector === ':root' && declaration.parent.parent.type === 'root') declarations.set(declaration.prop, declaration.value);
    });
    if (name === 'typography') typography = css;
  }
  const theme = { colors: {}, spacing: {}, borderRadius: {}, fontFamily: {}, fontWeight: {}, fontSize: {} };
  for (const [prop] of declarations) {
    const value = `var(${prop})`;
    if (/^--eli-(?:color-|foreground-|background-|border-|effect-)/.test(prop)) {
      const key = prop.replace(/^--eli-(?:color-)?/, 'eli-');
      // v3의 /50 같은 투명도 문법도 원본 색상의 alpha와 함께 계산해요.
      theme.colors[key] = `color-mix(in srgb, ${value} calc(<alpha-value> * 100%), transparent)`;
    } else if (prop.startsWith('--eli-layout-scale-')) {
      const key = prop.replace('--eli-layout-scale-', 'eli-');
      theme.spacing[key] = value;
      theme.borderRadius[key] = value;
    } else if (prop.startsWith('--eli-font-family-')) theme.fontFamily[prop.replace('--eli-font-family-', 'eli-')] = value;
    else if (prop.startsWith('--eli-font-weight-')) theme.fontWeight[prop.replace('--eli-font-weight-', 'eli-')] = value;
    else if (prop.startsWith('--eli-size-')) theme.fontSize[prop.replace('--eli-', 'eli-')] = value;
    else if (prop.startsWith('--eli-font-size-')) theme.fontSize[prop.replace('--eli-font-size-', 'eli-')] = value;
  }
  const styles = {};
  typography.walkRules(rule => {
    for (const selector of rule.selector.split(',').map(value => value.trim())) {
      if (!/^\.eli-typo-[a-z0-9-]+$/.test(selector)) continue;
      const target = styles[selector.replace('.eli-typo-', '.eli-')] ??= {};
      for (const node of rule.nodes) if (node.type === 'decl') target[node.prop] = node.value;
    }
  });
  assert.ok(Object.keys(theme.colors).length > 0 && Object.keys(styles).length > 0);
  return { theme, styles };
}

await rm(out, { recursive: true, force: true });
await mkdir(join(out, 'setup'), { recursive: true });
const { theme, styles } = await tokenTheme();
const plugin = `const theme = ${JSON.stringify(theme)};\nconst styles = ${JSON.stringify(styles)};\nconst plugin = { handler({ addComponents }) { addComponents(styles); }, config: { theme: { extend: theme } } };\n`;
await writeFile(join(out, 'v3.mjs'), `${plugin}export default plugin;\n`);
await writeFile(join(out, 'v3.cjs'), `${plugin}module.exports = plugin;\n`);
const declaration = 'declare const plugin: { handler: (api: { addComponents: (styles: Record<string, Record<string, string>>) => void }) => void; config: { theme: { extend: Record<string, Record<string, string>> } } };';
await writeFile(join(out, 'v3.d.mts'), `${declaration}\nexport default plugin;\n`);
await writeFile(join(out, 'v3.d.cts'), `${declaration}\nexport = plugin;\n`);
const namespace = { colors: 'color', spacing: 'spacing', borderRadius: 'radius', fontFamily: 'font', fontWeight: 'font-weight', fontSize: 'text' };
const entries = [];
for (const [group, values] of Object.entries(theme)) {
  for (const [name, value] of Object.entries(values)) {
    const direct = group === 'colors' ? value.match(/var\((--eli-[^)]+)\)/)[0] : value;
    entries.push(`  --${namespace[group]}-${name}: ${direct};`);
  }
}
const utilities = Object.entries(styles).map(([selector, rules]) => `@utility ${selector.slice(1)} {\n${Object.entries(rules).map(([prop, value]) => `  ${prop}: ${value};`).join('\n')}\n}`);
await writeFile(join(out, 'v4.css'), `/* UI 원본에서 생성해요. 직접 수정하지 않아요. */\n@theme inline {\n${entries.join('\n')}\n}\n\n${utilities.join('\n\n')}\n`);
const ui = JSON.parse(await readFile(join(root, 'packages/ui/package.json'), 'utf8'));
const [major, minor] = ui.version.split('.').map(Number);
await writeFile(join(out, 'compatibility.json'), serialize({ schemaVersion: 1, uiContent: `>=${ui.version} <${major}.${minor + 1}.0`, tailwind: '^3.4.19 || ^4.0.0', layerOrder: ['theme', 'eli-tailwind-base', 'base', 'components', 'utilities'] }));
await copyFile(join(root, 'LICENSE'), join(directory, 'LICENSE'));
await build({
  configFile: false, envFile: false, publicDir: false, logLevel: 'error',
  build: {
    outDir: join(out, 'setup'), emptyOutDir: false, target: 'node24', minify: true,
    lib: { entry: join(directory, 'src/cli.mjs'), formats: ['es'], fileName: () => 'cli.mjs' },
    rolldownOptions: { external: id => isBuiltin(id), output: { banner: '#!/usr/bin/env node\nimport { createRequire as __eliCreateRequire } from "node:module";\nconst require = __eliCreateRequire(import.meta.url);' } },
  },
});
const notices = [];
for (const name of ['acorn', 'postcss', 'nanoid', 'picocolors', 'source-map-js', 'semver']) {
  let manifestPath;
  try { manifestPath = require.resolve(`${name}/package.json`); }
  catch { manifestPath = createRequire(require.resolve('postcss')).resolve(`${name}/package.json`); }
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  const folder = dirname(manifestPath);
  let license;
  for (const file of ['LICENSE', 'LICENSE.md', 'LICENSE-MIT']) {
    try { license = await readFile(join(folder, file), 'utf8'); break; } catch { /* 패키지별 원문 파일명을 확인해요. */ }
  }
  assert.ok(license, `${name} 라이선스 원문이 필요해요.`);
  notices.push(`${name} ${manifest.version} — ${manifest.license}\n\n${license}`);
}
await writeFile(join(out, 'THIRD_PARTY_LICENSES.txt'), `${notices.join('\n\n---\n\n')}\n`);
await chmod(join(out, 'setup/cli.mjs'), 0o755);
console.log('UI·Tailwind 실행 코드를 포함하지 않는 선택형 연동 패키지를 만들었어요.');
