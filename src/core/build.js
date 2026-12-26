// (26/12, turn 162) Which build of the game is this? desktop/stamp.js writes "2026-12-25 7d9e747 0.9.142" into <meta name="eq-build"> of index.html when GitHub makes the
// installer; in a browser and on a machine of our own the tag stays empty. The parents read the line in ⚙ and on their page (F2). Pure: no Internet check, nothing is fetched.
/** What the tag holds, '' without a page. */
export const buildTag = (doc = globalThis.document) => { const m = doc && doc.querySelector ? doc.querySelector('meta[name="eq-build"]') : null; return (m && m.content) || ''; };
/** One line for the parents. desktop: the installed game (.exe) runs. */
export function buildLine(content, desktop = false) {
  const m = /^(\d{4})-(\d\d)-(\d\d) ([0-9a-f]{7,40})(?: (\d+\.\d+\.\d+))?$/i.exec(String(content || '').trim());
  if (!m) return desktop ? 'Bản game: bản cài này chưa ghi số' : 'Bản chạy trong trình duyệt';
  return `Bản game: ${m[5] ? m[5] + ', ' : ''}ngày ${m[3]}/${m[2]}/${m[1]} (${m[4].slice(0, 7)})`;
}
/** The line for this page. */
export const buildNow = () => buildLine(buildTag(), !!globalThis.eqDesktop);
