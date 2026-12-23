// All unit tests, one process for each file, as many at a time as the machine has cores: node tests/unit_all.mjs [part of a file name …]
// (23/12, turn 147) The tests of the mini games play thousands of visits; in one process (node --test tests/unit.test.mjs) that takes ten minutes.
import { readdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), want = process.argv.slice(2);
const files = readdirSync(new URL('.', import.meta.url)).filter((f) => /^(game_\w+|lantern|unit)\.test\.mjs$/.test(f) && (!want.length || want.some((w) => f.includes(w)))).map((f) => 'tests/' + f);
if (!files.length) { console.error('no such test'); process.exit(1); }
const run = spawn(process.execPath, ['--test', '--test-reporter=tap', ...files], { cwd: root, env: { ...process.env, UNIT_SPLIT: '1' }, stdio: ['ignore', 'pipe', 'inherit'] });
let text = ''; run.stdout.on('data', (d) => { text += d; });
run.on('close', (code) => {
  const lines = text.split(/\r?\n/); let show = 0;
  for (const l of lines) { if (/^\s*not ok /.test(l)) show = 28; if (show > 0 || /^# (tests|pass|fail|duration_ms) /.test(l)) console.log(l); show -= 1; }
  process.exit(code === null ? 1 : code);
});
