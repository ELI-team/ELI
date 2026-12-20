import assert from 'node:assert/strict';
import { copyFile, readFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateRegistry } from './build-registry.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const sourceRoot = resolve(root, 'packages/ui-native/src');
const webTokens = resolve(root, 'packages/ui/src/tokens');
const readJson = async path => JSON.parse(await readFile(resolve(root, path), 'utf8'));

async function generateTokens() {
  const raw = new Map();
  for (const name of ['colors', 'semantic-colors', 'layout', 'typography']) {
    // 타이포그래피 숫자는 기본 선언만 읽고, 웹 미디어 쿼리의 재정의는 제외해요.
    const css = (await readFile(resolve(webTokens, `${name}.css`), 'utf8')).split('@media')[0];
    for (const match of css.matchAll(/--eli-([\w-]+):\s*([^;]+);/g)) raw.set(match[1], match[2].trim());
  }
  const get = (name, visited = new Set()) => {
    assert.ok(raw.has(name) && !visited.has(name), `토큰을 변환할 수 없어요: ${name}`);
    const source = raw.get(name);
    const next = new Set([...visited, name]);
    const alias = /^var\(--eli-([\w-]+)\)$/.exec(source);
    if (alias) return get(alias[1], next);
    const alpha = /^rgb\(from var\(--eli-([\w-]+)\) r g b \/ ([\d.]+)%\)$/.exec(source);
    if (alpha) {
      let hex = get(alpha[1], next).slice(1);
      if (hex.length === 3) hex = [...hex].map(digit => digit.repeat(2)).join('');
      assert.match(hex, /^[\da-f]{6}$/i);
      return `rgba(${[0, 2, 4].map(offset => Number.parseInt(hex.slice(offset, offset + 2), 16)).join(', ')}, ${Number(alpha[2]) / 100})`;
    }
    if (/^\d+(?:\.\d+)?rem$/.test(source)) return Number.parseFloat(source) * 16;
    if (/^\d+(?:\.\d+)?(?:px)?$/.test(source)) return Number.parseFloat(source);
    assert.match(source, /^(?:#[\da-f]{3,8}|rgba?\([^()]+\))$/i, name);
    return source;
  };
  const tokens = Object.fromEntries([...raw.keys()].filter(name =>
    /^(?:foreground-|background-|border-|effect-|layout-scale-|font-size-(?:body|label)-)/.test(name),
  ).map(name => [name, get(name)]));
  const tokenDirectory = resolve(sourceRoot, 'tokens');
  await mkdir(tokenDirectory, { recursive: true });
  await writeFile(resolve(tokenDirectory, 'generated.ts'), `// 기존 ELI CSS 토큰에서 생성해요.\nexport const tokens = ${JSON.stringify(tokens, null, 2)} as const;\n`);
}

export async function buildNativeRegistry() {
  await generateTokens();
  await copyFile(resolve(root, 'packages/ui/src/slider/Slider/sliderScale.ts'), resolve(sourceRoot, 'shared/sliderScale.generated.ts'));
  await copyFile(resolve(root, 'packages/ui/src/loading/normalizeProgress.ts'), resolve(sourceRoot, 'shared/normalizeProgress.generated.ts'));
  await copyFile(resolve(root, 'packages/ui/src/shared/useSelection.ts'), resolve(sourceRoot, 'shared/useSelection.generated.ts'));
  const webCatalog = await readJson('packages/registry/catalog.json');
  const manifest = await readJson('packages/ui-native/package.json');
  const catalog = {
    ...webCatalog,
    componentIds: webCatalog.componentIds,
    shared: [{ id: 'tokens', directory: 'tokens' }],
  };
  const result = generateRegistry({ sourceRoot, manifest, catalog, platform: 'native' });
  const output = resolve(root, '.artifacts/native-registry');
  await rm(output, { recursive: true, force: true });
  await mkdir(output, { recursive: true });
  for (const [name, content] of result.artifacts) await writeFile(resolve(output, name), content);
  console.log(`React Native 공개 항목 ${result.index.items.filter(item => item.kind === 'component').length}개를 생성했어요.`);
  return result;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await buildNativeRegistry();
