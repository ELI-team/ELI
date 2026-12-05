import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { ensure } from './errors.mjs';
import { projectAt } from './project.mjs';
import { setup, status } from './setup.mjs';

const manifest = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
const compatibility = JSON.parse(readFileSync(new URL('../compatibility.json', import.meta.url), 'utf8'));
let structured = process.argv.includes('--json');
try {
  const { positionals, values } = parseArgs({ allowPositionals: true, options: {
    cwd: { type: 'string' }, css: { type: 'string' }, config: { type: 'string' },
    'dry-run': { type: 'boolean' }, json: { type: 'boolean' }, help: { type: 'boolean' }, version: { type: 'boolean' },
  } });
  structured = Boolean(values.json);
  if (values.help || values.version) {
    const result = values.version ? { version: manifest.version } : { usage: 'eli-tailwind setup|status [--cwd <app>] [--css <file>] [--config <file>] [--dry-run] [--json]' };
    process.stdout.write(structured ? `${JSON.stringify({ ok: true, ...result })}\n` : `${result.version ?? result.usage}\n`);
  } else {
    const command = positionals[0];
    ensure(positionals.length === 1 && ['setup', 'status'].includes(command), 'INVALID_ARGUMENT', 'setup 또는 status 명령을 사용해요.');
    ensure(command === 'setup' || !values.css && !values.config && !values['dry-run'], 'INVALID_ARGUMENT', 'status는 읽기 전용이에요. 경로 변경과 미리보기는 setup에서 사용해요.');
    const project = projectAt(values.cwd ?? process.cwd());
    const result = command === 'setup' ? setup(project, values, compatibility, manifest.version) : status(project, compatibility);
    process.stdout.write(structured ? `${JSON.stringify({ ok: true, command, ...result }, null, 2)}\n` : `Tailwind 연결 ${result.state}: v${result.detected.version}\n${(result.files ?? []).map(file => `${file.action ?? file.state}: ${file.path}`).join('\n')}\n`);
  }
} catch (error) {
  const result = { ok: false, state: error.code === 'NEEDS_REVIEW' ? 'needs-review' : 'error', error: { code: error.code ?? 'SETUP_FAILED', message: error.message, details: error.details ?? {} } };
  if (structured) process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  else process.stderr.write(`${result.error.message}\n${JSON.stringify(result.error.details)}\n`);
  process.exitCode = 1;
}
