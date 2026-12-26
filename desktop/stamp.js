// (26/12) Runs right before electron-builder (package.json, "dist:win"). On GitHub it gives every installer its own number:
//   index.html    <meta name="eq-build" content="2026-12-25 7d9e747 0.9.142">   the parents read it in the game (src/core/build.js)
//   package.json  "version": "0.9.142"                                          -> EnglishQuest-Setup-0.9.142.exe
// The last number is GITHUB_RUN_NUMBER (it only grows). Without GITHUB_SHA (a build on our own machine) nothing is written. It never stops a build.
const fs = require('node:fs');
const path = require('node:path');

/** The day in Vietnam (UTC+7), as YYYY-MM-DD. */
const dayOf = (now) => new Date(now.getTime() + 7 * 3600e3).toISOString().slice(0, 10);

/** Writes the stamp into the two files. Returns { version, content }, or null when there was nothing to do. */
function stamp({ env = process.env, now = new Date(), html = path.join(__dirname, '..', 'index.html'), pkg = path.join(__dirname, 'package.json') } = {}) {
  const sha = String(env.GITHUB_SHA || ''), run = String(env.GITHUB_RUN_NUMBER || '');
  if (!/^[0-9a-f]{7,40}$/i.test(sha)) return null;
  const page = fs.readFileSync(html, 'utf8'), tag = /(<meta name="eq-build" content=")[^"]*(">)/;
  const text = fs.readFileSync(pkg, 'utf8'), line = /("version":\s*")(\d+)\.(\d+)\.(\d+)(")/, old = line.exec(text);
  if (!tag.test(page) || !old) throw new Error('no eq-build tag in index.html, or no version in package.json');
  const version = `${old[2]}.${old[3]}.${/^\d{1,5}$/.test(run) ? Number(run) : old[4]}`, content = `${dayOf(now)} ${sha.slice(0, 7).toLowerCase()} ${version}`;
  fs.writeFileSync(html, page.replace(tag, (_, a, b) => a + content + b));
  fs.writeFileSync(pkg, text.replace(line, (_, a, x, y, z, b) => a + version + b));
  return { version, content };
}
module.exports = { stamp, dayOf };

if (require.main === module) {
  try { const r = stamp(); console.log(r ? `stamp: ${r.content}` : 'stamp: not on GitHub, nothing written'); } catch (e) { console.warn('stamp: ' + e.message + ' (the build goes on without a number)'); }
}
