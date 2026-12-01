import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const check = (...paths) => spawnSync(process.execPath, ['check.mjs', ...paths], { cwd: root, encoding: 'utf8' });

test('English and Turkish examples match', () => {
  assert.equal(check('examples/en.json', 'examples/tr.json').status, 0);
});

test('reports mismatches and distinguishes invalid input', t => {
  const dir = mkdtempSync(join(tmpdir(), 'locale-pair-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const target = join(dir, 'tr.json');
  writeFileSync(target, JSON.stringify({account: {welcome: '{{user}}', extra: ''}}));
  const result = check('examples/en.json', target);
  assert.equal(result.status, 1);
  for (const detail of ['Placeholders /account/welcome', 'Missing /account/logout', 'Extra /account/extra']) {
    assert.ok(result.stdout.includes(detail));
  }
  writeFileSync(target, 'invalid json');
  assert.equal(check('examples/en.json', target).status, 2);
});
