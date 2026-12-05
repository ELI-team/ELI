import { parse } from 'acorn';
import { stripTypeScriptTypes } from 'node:module';
import postcss from 'postcss';
import { review } from './errors.mjs';

export const layerOrder = ['theme', 'eli-tailwind-base', 'base', 'components', 'utilities'];
export const marker = (name, value) => `/* eli-tailwind:${name} */\n${value}\n/* eli-tailwind:end-${name} */\n`;

/** 실행하지 않고 정적인 객체와 배열의 위치만 읽어 사용자 설정을 보존해요. */
export function configureV3(source, path) {
  let ast;
  try {
    const text = /\.[cm]?ts$/.test(path) ? stripTypeScriptTypes(source, { mode: 'strip' }) : source;
    if (text.length !== source.length) review('TypeScript 설정의 위치를 안전하게 보존할 수 없어요.', { path });
    ast = parse(text, { ecmaVersion: 'latest', sourceType: 'module' });
  } catch (error) { review('Tailwind 설정을 실행하지 않고 해석할 수 없어요.', { path, reason: error.message }); }
  if (source.includes('@eli-design/tailwind')) review('설치 기록 없이 이미 연결된 ELI 설정을 확인해요.', { path });
  const declarations = new Map();
  for (const statement of ast.body) if (statement.type === 'VariableDeclaration') {
    for (const declaration of statement.declarations) if (declaration.id.type === 'Identifier') declarations.set(declaration.id.name, declaration.init);
  }
  let object;
  let commonjs = false;
  for (const statement of ast.body) {
    if (statement.type === 'ExportDefaultDeclaration') object = statement.declaration;
    if (statement.type === 'ExpressionStatement' && statement.expression.type === 'AssignmentExpression') {
      const left = statement.expression.left;
      if (left.type === 'MemberExpression' && left.object.name === 'module' && left.property.name === 'exports') {
        object = statement.expression.right;
        commonjs = true;
      }
    }
  }
  if (object?.type === 'Identifier') object = declarations.get(object.name);
  if (object?.type === 'CallExpression' && object.callee.name === 'defineConfig' && object.arguments.length === 1) object = object.arguments[0];
  if (object?.type !== 'ObjectExpression' || object.properties.some(prop => prop.type !== 'Property' || prop.computed || prop.kind !== 'init' || prop.method)) {
    review('동적으로 조립한 Tailwind 설정은 하네스에서 확인해요.', { path, required: 'plugins 배열에 @eli-design/tailwind/v3 플러그인 등록' });
  }
  const plugins = object.properties.filter(prop => (prop.key.name ?? prop.key.value) === 'plugins');
  if (plugins.length > 1 || plugins[0] && plugins[0].value.type !== 'ArrayExpression') review('정적인 plugins 배열이 필요해요.', { path });
  let binding = 'eliTailwind';
  while (new RegExp(`\\b${binding}\\b`).test(source)) binding += '_';
  const load = commonjs ? `const ${binding} = require('@eli-design/tailwind/v3');` : `import ${binding} from '@eli-design/tailwind/v3';`;
  const insertion = plugins.length
    ? { offset: plugins[0].value.start + 1, before: '', after: marker('plugin', `${binding},`) }
    : { offset: object.start + 1, before: '', after: marker('plugin', `plugins: [${binding}],`) };
  // shebang과 use strict 같은 지시문의 위치도 기존 의미를 유지해요.
  let offset = source.startsWith('#!') ? source.indexOf('\n') + 1 : 0;
  for (const statement of ast.body) {
    if (!statement.directive) break;
    offset = statement.end;
  }
  const patches = [insertion, { offset, before: '', after: marker('plugin-import', load) }];
  return { text: applyEdits(source, patches), patches };
}

export function parseCss(source, path) {
  try { return postcss.parse(source, { from: path }); }
  catch (error) { review('CSS를 안전하게 해석할 수 없어요.', { path, reason: error.reason }); }
}

export function checkLayerOrder(css, path) {
  const established = [];
  css.walkAtRules('layer', node => {
    if (node.nodes) return;
    const names = [...new Set(node.params.split(',').map(value => value.trim().split('.')[0]))].filter(name => layerOrder.includes(name));
    const positions = names.map(name => layerOrder.indexOf(name));
    if (positions.some((position, index) => index > 0 && position < positions[index - 1])) {
      review('기존 CSS 레이어 순서와 ELI 우선순위가 충돌해요. 자동으로 재정렬하지 않아요.', { path, existing: node.params, expected: layerOrder });
    }
    for (const name of names) {
      if (established.includes(name)) continue;
      if (established.length && layerOrder.indexOf(name) < layerOrder.indexOf(established.at(-1))) review('나누어 선언한 CSS 레이어 순서를 확인해요.', { path, existing: [...established, name], expected: layerOrder });
      established.push(name);
    }
  });
}

export function configureCss(source, path, major, tokenImport) {
  const css = parseCss(source, path);
  checkLayerOrder(css, path);
  const patches = [];
  const imports = [];
  css.walkAtRules('import', node => imports.push(node.params));
  if (imports.some(value => value.includes('@eli-design/tailwind'))) review('설치 기록 없이 이미 연결된 ELI CSS를 확인해요.', { path });
  const charsets = css.nodes.filter(node => node.type === 'atrule' && node.name === 'charset');
  const offset = charsets.length ? charsets.at(-1).source.end.offset : 0;
  patches.push({ offset, before: '', after: marker('styles', `@layer ${layerOrder.join(', ')};\n@import ${JSON.stringify(tokenImport)};${major === 4 ? '\n@import "@eli-design/tailwind/v4.css";' : ''}`) });
  if (major === 3) {
    const directives = [];
    css.walkAtRules('tailwind', node => directives.push(node));
    if (!directives.some(node => node.params === 'utilities')) review('v3의 @tailwind utilities가 있는 전역 CSS를 지정해요.', { path });
    for (const base of directives.filter(node => node.params === 'base')) {
      if (base.parent.type !== 'root') review('이미 레이어로 감싼 Preflight의 우선순위를 확인해요.', { path });
      const before = source.slice(base.source.start.offset, base.source.end.offset);
      patches.push({ offset: base.source.start.offset, before, after: marker('preflight', `@layer eli-tailwind-base {\n${before}\n}`) });
    }
  } else if (!imports.some(value => /^['"]tailwindcss(?:\/[^'"]+)?['"]/.test(value))) {
    review('v4의 Tailwind import가 있는 전역 CSS를 지정해요.', { path });
  }
  return { text: applyEdits(source, patches), patches };
}

export function applyEdits(source, patches) {
  for (const { offset, before, after } of [...patches].sort((a, b) => b.offset - a.offset || b.before.length - a.before.length)) source = source.slice(0, offset) + after + source.slice(offset + before.length);
  return source;
}

/** 사용자가 다른 설정을 수정해도 ELI가 추가한 구역만 정확히 되돌려요. */
export function removeManaged(source, patches, path, { upgrading = false } = {}) {
  for (const { before, after } of [...patches].reverse()) {
    const first = source.indexOf(after);
    const label = after.match(/^\/\* eli-tailwind:([a-z-]+) \*\//)?.[1];
    // 공식 업그레이더가 구역 전체를 제거한 경우에만 새 전역 CSS로 연결할 수 있어요.
    if (upgrading && first < 0 && label && !source.includes(`eli-tailwind:${label}`)) continue;
    if (first < 0 || source.indexOf(after, first + 1) >= 0) review('ELI가 관리한 설정이 수정됐거나 중복됐어요.', { path });
    source = source.slice(0, first) + (upgrading && label === 'preflight' ? '' : before) + source.slice(first + after.length);
  }
  return source;
}
