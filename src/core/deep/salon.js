// (22/12, turn 143) Beauty Salon, the deeper game (docs/KE_HOACH_MINI_GAME_SAU.md, 2.11), levels 1-3. Pure rules and sentences; the board is
// ui/deep/salon.js. A visit has 5 customers. Each one says ONE thing with several jobs in it; the child does the jobs with six tools, in the right
// ORDER, and then holds up the mirror. The customer names one wrong thing and it may be put right once.
//
// THE HAIR HAS A STATE: { len 3 long / 2 medium / 1 short, wet, col, working (the colour is not ready), patch, style, limp, lips, nails, mess, log }.
// Every step is a string ('wash', 'cut:1', 'style:curly', 'col:purple', 'wait', 'nails:red' …), apply(h, step) gives the new state. The rules are those
// of a real salon: a style falls down on wet hair, colour needs wet hair and time, washing takes a style out, a cut cannot be undone.
// ORDER is judged by the LAST time a job was done, so nearly every mistake can be mended by doing the later job again.
//
// THE SENTENCES: every way of asking is a FRAME: make(r, wall) gives the text, the parts to check (each with the words that decide and the line the
// customer says when it is wrong) and a shortest way to do it. The jobs alone are not enough: before / after / until / while, "but don't", "a little",
// "not as curly as" decide. Later levels: more rows in LEVELS, more FRAMES, a new tool in TOOLS.
export const TITLE = 'Beauty Salon', CUSTOMERS = 5, NEED = 4, NEED_FIRST = 3, NEED_NEAT = 4;
const GOAL = '4 khách vui, 3 khách vui ngay lần soi đầu', CLEAN = 'Cả 5 khách vui ngay lần soi đầu', NEAT = '4 khách vui mà không thừa bước nào';
export const LEVELS = [
  { en: 'First, then', vi: 'Việc nào làm trước?', goal: GOAL, clean: CLEAN, skill: NEAT,
    idea: { en: 'Curls fall out of wet hair, so dry it first. And listen: what comes before what?', vi: 'Tóc ướt thì không uốn được, phải sấy trước. Nghe kỹ: khách muốn việc nào làm trước?' } },
  { en: 'Mix the colour', vi: 'Pha màu tóc', goal: GOAL, clean: CLEAN, skill: NEAT,
    idea: { en: 'Red and white make pink! Colour wet hair, then wait until the colour is ready.', vi: 'Đỏ pha trắng ra hồng! Nhuộm khi tóc ướt, rồi chờ (Wait) cho màu ngấm xong mới sấy.' } },
  { en: 'The photo wall', vi: 'Bức tường ảnh', goal: GOAL, clean: CLEAN, skill: NEAT,
    idea: { en: "As short as Kim's, but not as curly? Look at the photos and compare!", vi: 'Khách so tóc mình với người trong ảnh: "as short as" là ngắn bằng, "shorter than" là ngắn hơn.' } },
];
export const HELPER = { en: 'I will underline the important words for you.', vi: 'Chị Ruby gạch chân những chữ quan trọng trong lời khách. Con có muốn giúp không? (Sao kỹ năng để lần sau.)' };
export const WORDS = 'beauty:vẻ đẹp, làm đẹp|wavy:gợn sóng|curls:lọn tóc xoăn|waves:tóc gợn sóng|ponytail:tóc buộc đuôi ngựa|braids:bím tóc|lipstick:son môi|nails:móng tay|nail:móng tay|polish:sơn móng; đánh bóng|gum:kẹo cao su|curlier:xoăn hơn|curliest:xoăn nhất|tickles:làm nhột|foam:bọt|spots:đốm, vệt loang|patchy:loang lổ|gorgeous:đẹp lộng lẫy|fantastic:tuyệt vời|scissors:cái kéo|dryer:máy sấy tóc|haircut:việc cắt tóc|hairdresser:thợ làm tóc|elephant:con voi|carrot:củ cà rốt|grass:cỏ|pots:những lọ, hũ|ends:phần đuôi, phần ngọn|leaves:lá cây; rời đi|mirror:cái gương|make-up:đồ trang điểm|short:ngắn; thấp|shorter:ngắn hơn|shortest:ngắn nhất|longest:dài nhất|snip:tiếng kéo cắt|mix:pha, trộn';
export const NAMES = ['Kim', 'Kate', 'Emma', 'Lucy', 'Sophie', 'Daisy'];

// ---------------------------------------------------------------- tools, colours
export const TOOLS = [
  { id: 'wash', en: 'Wash' }, { id: 'cut', en: 'Cut', items: [['cut:1', 'A little'], ['cut:2', 'Short']] }, { id: 'dry', en: 'Dry' },
  { id: 'style', en: 'Style', items: [['style:curly', 'Curly'], ['style:wavy', 'Wavy'], ['style:ponytail', 'Ponytail'], ['style:braids', 'Braids']] },
  { id: 'face', en: 'Make-up', items: [['lips:red', 'Red lipstick'], ['lips:pink', 'Pink lipstick'], ['nails:red', 'Red nails'], ['nails:blue', 'Blue nails']] },
  { id: 'col', en: 'Colour' },
];
/** The tools of a level: colour comes in level 2. */
export const toolsOf = (level) => TOOLS.filter((t) => level > 1 || t.id !== 'col');
export const POTS = ['red', 'yellow', 'blue', 'white', 'black'];
const MIXES = { 'red+yellow': 'orange', 'blue+red': 'purple', 'red+white': 'pink', 'black+red': 'dark red', 'blue+yellow': 'green', 'white+yellow': 'light yellow', 'black+yellow': 'dark yellow', 'blue+white': 'light blue', 'black+blue': 'dark blue', 'black+white': 'grey' };
/** What one or two pots give: mixOf(['red', 'white']) = 'pink'; '' for no pot. */
export const mixOf = (pots) => (pots.length < 2 ? pots[0] || '' : MIXES[[...pots].sort().join('+')] || '');
/** The pots a colour needs. */
export const potsFor = (col) => (POTS.includes(col) ? [col] : (Object.entries(MIXES).find(([, v]) => v === col) || [''])[0].split('+'));
export const NATURAL = ['brown', 'chestnut', 'black', 'blonde'], ASKED = ['orange', 'purple', 'pink', 'green', 'light blue', 'grey', 'dark blue', 'red', 'yellow'];
export const LEN = { 1: 'short', 2: 'medium', 3: 'long' }, CURL = { plain: 0, wavy: 1, curly: 2, ponytail: 0, braids: 0 };
/** Things that have a colour everybody knows. */
export const LIKE = { green: 'grass', orange: 'a carrot', grey: 'an elephant', red: 'a tomato' };

// ---------------------------------------------------------------- the hair
const kind = (s) => s.split(':')[0], arg = (s) => s.split(':')[1];
export const newHair = ({ len = 3, col = 'brown', mess = '' } = {}) => ({ len, col, old: col, wet: false, working: false, patch: '', style: 'plain', limp: '', limpBy: '', gone: '', lips: null, nails: null, mess, log: [] });
/** One step. Returns { h, say } or { no } when nothing would happen (the step is not counted). say: what the customer feels (a key of REACT). */
export function apply(h, step) {
  const k = kind(step), v = arg(step), n = { ...h, log: [...h.log, step] }, falls = (by) => { if (n.style !== 'plain') { n.limp = n.style; n.limpBy = by; } n.style = 'plain'; };
  if (k === 'wash') { n.wet = true; if (h.style !== 'plain') n.gone = h.style; n.style = 'plain'; n.limp = ''; if (h.working) { n.col = h.old; n.working = false; } if (h.mess === 'gum') { n.mess = 'mush'; return { h: n, say: 'mush' }; } if (h.mess === 'leaves' || h.mess === 'bits') n.mess = ''; return { h: n, say: h.working ? 'gone' : 'wash' }; }
  if (k === 'cut') { if (h.len === 1) return { no: 'short' }; n.len = v === '1' ? h.len - 1 : 1; const fell = h.style !== 'plain'; falls('cut'); if (/gum|mush/.test(h.mess)) n.mess = h.mess === 'mush' ? 'bits' : ''; return { h: n, say: fell ? 'fell' : v === '1' ? 'cut' : 'chop' }; }
  if (k === 'dry') { if (!h.wet) return { no: 'dry' }; n.wet = false; if (h.working) { n.working = false; n.patch = 'early'; return { h: n, say: 'early' }; } return { h: n, say: 'dry' }; }
  if (k === 'style') { if (h.len === 1 && (v === 'ponytail' || v === 'braids')) return { no: 'tooshort' }; if (h.wet) { n.style = 'plain'; n.limp = v; n.limpBy = 'wet'; return { h: n, say: 'flop' }; } if (h.style === v && kind(h.log[h.log.length - 1] || ':') === 'style') return { no: 'same' }; n.style = v; n.limp = ''; n.gone = ''; return { h: n, say: v }; }
  if (k === 'col') { if (h.working) return { no: 'working' }; n.old = h.col; n.col = v; if (!h.wet) { n.patch = 'dry'; return { h: n, say: 'spots' }; } n.patch = ''; n.working = true; return { h: n, say: 'col' }; }
  if (k === 'wait') { if (!h.working) return { no: 'nowait' }; n.working = false; return { h: n, say: 'ready' }; }
  // the same colour once more is painted afresh (needed for "after my hair"); pressed again at once it comes off
  if (k === 'lips' || k === 'nails') { const now = h.log[h.log.length - 1] === step; n[k] = h[k] === v && now ? null : v; return { h: n, say: !n[k] ? 'off' : h[k] === v ? 'redo' : k }; }
  return { no: 'what' };
}
/** The last place of a job in the list of steps, -1: not done. */
const last = (log, k) => { for (let i = log.length - 1; i >= 0; i--) if (kind(log[i]) === k) return i; return -1; };

// ---------------------------------------------------------------- the parts of a wish
const up = (s) => s[0].toUpperCase() + s.slice(1), pickOf = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length];
const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const STYLES = ['curly', 'wavy', 'ponytail', 'braids'];
const MAKE = { curly: 'make it curly', wavy: 'make it wavy', ponytail: 'put it in a ponytail', braids: 'put it in two braids' }, HAVE = { curly: 'curly hair', wavy: 'wavy hair', ponytail: 'a ponytail', braids: 'two braids' }, FALL = { curly: 'The curls', wavy: 'The waves', ponytail: 'The ponytail', braids: 'The braids' };
const part = (id, mark, line, ok) => ({ id, mark, line: typeof line === 'function' ? line : () => line, ok });
const washed = (mark = 'wash') => part('wash', mark, 'You forgot to wash my hair!', (h) => h.log.includes('wash'));
const little = (mark = 'a little') => part('len', mark, (h) => (h.len > 2 ? 'Please cut my hair a little.' : '"A little", I said. Now it is very short!'), (h) => h.len === 2);
const shorty = (mark = 'short') => part('len', mark, 'Please cut it short, not just a little.', (h) => h.len === 1);
const lenTo = (test, mark, line) => part('len', mark, line, (h) => test(h.len));
const styled = (s, mark = MAKE[s]) => part('style', mark, `I asked you to ${MAKE[s]}.`, (h) => h.style === s);
const curl = (test, mark, line) => part('style', mark, line, (h) => test(CURL[h.style]) && !['ponytail', 'braids'].includes(h.style));
const tinted = (col, mark = col, line = `I asked for ${col} hair.`) => part('col', mark, line, (h) => h.col === col);
const lips = (col, mark = `${col} lipstick`) => part('lips', mark, `I asked for ${col} lipstick.`, (h) => h.lips === col);
const nails = (col, mark = `nails ${col}`) => part('nails', mark, `I asked for ${col} nails.`, (h) => h.nails === col);
/** Job a before job b. */
const order = (a, b, mark, line) => ({ a, late: b === 'cut', ...part('order', mark, line, (h) => { const i = last(h.log, a), j = last(h.log, b); return i < 0 || j < 0 || i < j; }) });
/** Job a before everything that is done to the hair. */
const HAIR_JOBS = ['wash', 'cut', 'col', 'dry', 'style'];
const firstOf = (a, mark, line) => ({ a, late: true, ...part('order', mark, line, (h) => { const i = last(h.log, a); return i < 0 || HAIR_JOBS.every((k) => { const j = last(h.log, k); return j < 0 || i < j; }); }) });
/** The nails while the colour is working. */
const during = (mark) => part('order', mark, `"${up(mark)}": paint my nails before the colour is ready!`, (h) => { const n = last(h.log, 'nails'), c = last(h.log, 'col'), w = last(h.log, 'wait'); return n < 0 || c < 0 || w < 0 || (n > c && n < w); });
const readyFirst = (b, mark, line) => part('order', mark, line, (h) => { const w = last(h.log, 'wait'), j = last(h.log, b); return w < 0 || j > w; });
const leaveWet = (mark = "don't dry it") => part('wet', mark, `"${up(mark)}", I said. I want it wet!`, (h) => h.wet);
const hold = (id, mark, line, ok) => part(id, mark, line, ok);

/** What a frame may use. */
const chanceOf = (rnd) => { const pick = (a) => pickOf(a, rnd), s = mixed(STYLES, rnd), c = mixed(['orange', 'purple', 'pink', 'green'], rnd), n = mixed(['red', 'blue'], rnd), l = mixed(['red', 'pink'], rnd), yes = rnd() < 0.5; return { pick, s, c, n, l, loose: yes ? ['curly', 'wavy'] : ['wavy', 'curly'], more: pick([...c, 'light blue', 'grey', 'dark blue']) }; };
const colour = (c) => [`col:${c}`, 'wait'];

// level: the level whose idea it is. part: warm, twist, final. bands: A = grades 6 and 7, B = 8 and 9 (left out: both). easy: the words for the jobs
// are enough, done from the top of the head to the nails (at most one of these in the middle of a visit).
export const FRAMES = [
  // ---- level 1: first, then
  { id: 'a1', level: 1, part: 'warm', make: ({ s: [s] }) => ({ text: `Wash my hair first, then ${MAKE[s]}, please.`, parts: [washed('Wash my hair first'), styled(s)], plan: ['wash', 'dry', `style:${s}`] }) },
  { id: 'a2', level: 1, part: 'warm', make: ({ s: [s] }) => ({ text: `Please wash my hair and dry it. Then ${MAKE[s]}.`, parts: [washed('wash my hair'), styled(s)], plan: ['wash', 'dry', `style:${s}`] }) },
  { id: 'a3', level: 1, part: 'warm', make: ({ s: [s] }) => ({ text: `First cut my hair a little, then ${MAKE[s]}, please.`, parts: [little(), styled(s)], plan: ['cut:1', `style:${s}`] }) },
  { id: 'a4', level: 1, part: 'warm', make: ({ loose: [s], n: [n] }) => ({ text: `Cut my hair short and ${MAKE[s]}. Then paint my nails ${n}, please.`, parts: [shorty('Cut my hair short'), styled(s), nails(n), order('style', 'nails', 'Then', 'My hair first, "then" my nails.')], plan: ['cut:2', `style:${s}`, `nails:${n}`] }) },
  { id: 'b1', level: 1, part: 'twist', make: () => ({ text: 'Before you wash my hair, cut it a little, please.', parts: [little(), washed('wash my hair'), order('cut', 'wash', 'Before you wash', '"Before you wash": the scissors come first!')], plan: ['cut:1', 'wash', 'dry'] }) },
  { id: 'b2', level: 1, part: 'twist', bands: 'A', mess: 'gum', make: () => ({ text: "There's gum in my hair! Cut it a little before you wash it, please.", parts: [little(), washed('wash it'), order('cut', 'wash', 'before you wash it', '"Before you wash it": first cut the gum out!')], plan: ['cut:1', 'wash', 'dry'] }) },
  { id: 'b3', level: 1, part: 'twist', make: () => ({ text: 'Please wash my hair after you cut it short.', parts: [washed('wash my hair'), shorty('cut it short'), order('cut', 'wash', 'after you cut it', '"After you cut it": first cut, then wash!')], plan: ['cut:2', 'wash', 'dry'] }) },
  { id: 'b4', level: 1, part: 'twist', bands: 'A', make: (r) => ({ text: `Please wash my hair, but don't dry it. I'm going ${r.pick(['swimming', 'to the swimming pool'])}!`, parts: [washed('wash my hair'), leaveWet()], plan: ['wash'], wet: true }) },
  { id: 'b5', level: 1, part: 'twist', bands: 'A', make: ({ s: [s] }) => ({ text: `My hair is too long! Cut it, but don't cut it short. And ${MAKE[s]}, please.`, parts: [lenTo((n) => n === 2, "don't cut it short", (h) => (h.len > 2 ? 'My hair is still too long.' : '"Don\'t cut it short", I said!')), styled(s)], plan: ['cut:1', `style:${s}`] }) },
  { id: 'b6', level: 1, part: 'twist', bands: 'A', make: ({ loose: [s], l: [l] }) => ({ text: `My sister loves ${l} lipstick, but I don't. Just cut my hair short and ${MAKE[s]}.`, parts: [hold('lips', "but I don't", "I don't like lipstick. My sister does!", (h) => !h.lips), shorty('cut my hair short'), styled(s)], plan: ['cut:2', `style:${s}`] }) },
  { id: 'b7', level: 1, part: 'twist', bands: 'A', make: ({ s: [s, q] }) => ({ text: `I had ${HAVE[q]} yesterday. Today, please wash it and ${MAKE[s]}.`, parts: [washed('wash it'), styled(s)], plan: ['wash', 'dry', `style:${s}`] }) },
  { id: 'b8', level: 1, part: 'twist', bands: 'A', make: ({ n: [n] }) => ({ text: `Paint my nails ${n} first. Then wash and dry my hair, please.`, parts: [nails(n), washed('wash'), firstOf('nails', 'first', '"First" my nails, "then" my hair!')], plan: [`nails:${n}`, 'wash', 'dry'] }) },
  { id: 'b9', level: 1, part: 'twist', bands: 'A', make: ({ n: [n, m] }) => ({ text: `My friend has ${m} nails, but I'd like ${n} ones. Do them before you wash my hair.`, parts: [nails(n, `${n} ones`), washed('wash my hair'), order('nails', 'wash', 'before you wash', '"Before you wash my hair": the nails come first!')], plan: [`nails:${n}`, 'wash', 'dry'] }) },
  { id: 'b10', level: 1, part: 'twist', bands: 'A', easy: true, make: ({ s: [s], l: [l] }) => ({ text: `I'd like ${HAVE[s]} and ${l} lipstick. Do the lipstick last, please.`, parts: [styled(s, HAVE[s]), lips(l), order('style', 'lips', 'last', '"Last" means after my hair!')], plan: [`style:${s}`, `lips:${l}`] }) },
  { id: 'c1', level: 1, part: 'twist', bands: 'B', mess: 'gum', make: () => ({ text: "Don't wash my hair until you have cut it a little. There's gum in it!", parts: [little(), washed('wash my hair'), order('cut', 'wash', 'until you have cut it', '"Not until you have cut it": cut the gum out first!')], plan: ['cut:1', 'wash', 'dry'] }) },
  { id: 'c2', level: 1, part: 'twist', bands: 'B', make: () => ({ text: 'As soon as you have cut my hair short, please wash it.', parts: [shorty('cut my hair short'), washed('wash it'), order('cut', 'wash', 'As soon as you have cut', '"As soon as you have cut it": cutting comes first!')], plan: ['cut:2', 'wash', 'dry'] }) },
  { id: 'c3', level: 1, part: 'twist', bands: 'B', make: ({ s: [s], n: [n] }) => ({ text: `I'd like ${HAVE[s]}, but please paint my nails ${n} before you touch my hair.`, parts: [styled(s, HAVE[s]), nails(n), firstOf('nails', 'before you touch my hair', '"Before you touch my hair": the nails come first!')], plan: [`nails:${n}`, `style:${s}`] }) },
  { id: 'c4', level: 1, part: 'twist', bands: 'B', make: ({ n: [n] }) => ({ text: `Once you have painted my nails ${n}, you can wash and dry my hair.`, parts: [nails(n), washed('wash'), order('nails', 'wash', 'Once you have painted my nails', '"Once you have painted my nails": nails first, then hair!')], plan: [`nails:${n}`, 'wash', 'dry'] }) },
  { id: 'c5', level: 1, part: 'twist', bands: 'B', make: ({ s: [s, q] }) => ({ text: `I usually have ${HAVE[q]}, but today I'd like ${HAVE[s]} instead. Wash it first, please.`, parts: [styled(s, HAVE[s]), washed('Wash it first')], plan: ['wash', 'dry', `style:${s}`] }) },
  { id: 'c6', level: 1, part: 'twist', bands: 'B', make: ({ l: [l] }) => ({ text: `Please leave my hair wet after you wash it: I'm going to the pool. No ${l} lipstick, either.`, parts: [leaveWet('leave my hair wet'), washed('wash it'), hold('lips', `No ${l} lipstick`, 'No lipstick in the pool, please!', (h) => !h.lips)], plan: ['wash'], wet: true }) },
  { id: 'c7', level: 1, part: 'twist', bands: 'B', make: ({ loose: [s], n: [n] }) => ({ text: `I'd rather not have ${n} nails today. Just cut my hair short and ${MAKE[s]}, please.`, parts: [hold('nails', "I'd rather not", '"I\'d rather not" means no, thank you!', (h) => !h.nails), shorty('cut my hair short'), styled(s)], plan: ['cut:2', `style:${s}`] }) },
  { id: 'c8', level: 1, part: 'twist', bands: 'B', easy: true, make: ({ s: [s], l: [l] }) => ({ text: `When my hair is ready, I'd like some ${l} lipstick. But first cut it a little and ${MAKE[s]}.`, parts: [lips(l), little(), styled(s), order('style', 'lips', 'When my hair is ready', '"When my hair is ready": the lipstick comes last!')], plan: ['cut:1', `style:${s}`, `lips:${l}`] }) },
  { id: 'd1', level: 1, part: 'final', bands: 'A', make: ({ s: [s] }) => ({ text: `Cut my hair a little before you wash it. Then dry it and ${MAKE[s]}. No lipstick, please!`, parts: [little(), washed('wash it'), order('cut', 'wash', 'before you wash it', '"Before you wash it": the scissors come first!'), styled(s), hold('lips', 'No lipstick', '"No lipstick", I said!', (h) => !h.lips)], plan: ['cut:1', 'wash', 'dry', `style:${s}`] }) },
  { id: 'd2', level: 1, part: 'final', bands: 'A', make: ({ s: [s], n: [n] }) => ({ text: `Paint my nails ${n} before you do my hair. Then wash it, dry it and ${MAKE[s]}.`, parts: [nails(n), firstOf('nails', 'before you do my hair', '"Before you do my hair": the nails come first!'), washed('wash it'), styled(s)], plan: [`nails:${n}`, 'wash', 'dry', `style:${s}`] }) },
  { id: 'd3', level: 1, part: 'final', bands: 'A', make: ({ n: [n] }) => ({ text: `First my nails: ${n}, please. After that, wash my hair and cut it short. Don't dry it, it's hot today!`, parts: [nails(n, `First my nails: ${n}`), firstOf('nails', 'First my nails', '"First my nails", I said. Hair comes "after that"!'), washed('wash my hair'), shorty('cut it short'), leaveWet("Don't dry it")], plan: [`nails:${n}`, 'wash', 'cut:2'], wet: true }) },
  { id: 'd4', level: 1, part: 'final', bands: 'B', make: ({ s: [s], l: [l] }) => ({ text: `Cut my hair a little before you wash it. Once it's dry, ${MAKE[s]}, and finish with ${l} lipstick.`, parts: [little(), washed('wash it'), order('cut', 'wash', 'before you wash it', '"Before you wash it": the scissors come first!'), styled(s), lips(l), order('style', 'lips', 'finish with', '"Finish with" means: do it last!')], plan: ['cut:1', 'wash', 'dry', `style:${s}`, `lips:${l}`] }) },
  { id: 'd5', level: 1, part: 'final', bands: 'B', make: ({ s: [s], n: [n] }) => ({ text: `Wash my hair and, while it's still wet, paint my nails ${n}. Then dry it and ${MAKE[s]}.`, parts: [washed('Wash my hair'), nails(n), part('order', "while it's still wet", '"While it\'s still wet": paint my nails before you dry my hair!', (h) => { const a = last(h.log, 'nails'), w = last(h.log, 'wash'), d = last(h.log, 'dry'); return a < 0 || w < 0 || (a > w && (d < 0 || a < d)); }), styled(s)], plan: ['wash', `nails:${n}`, 'dry', `style:${s}`] }) },
  { id: 'd6', level: 1, part: 'final', bands: 'B', make: ({ s: [s], l: [l] }) => ({ text: `Don't cut my hair until you have done my ${l} lipstick. Then cut it a little and ${MAKE[s]}.`, parts: [lips(l), little(), order('lips', 'cut', "Don't cut my hair until", '"Don\'t cut my hair until…": the lipstick comes first!'), styled(s)], plan: [`lips:${l}`, 'cut:1', `style:${s}`] }) },
  // ---- level 2: the colour
  { id: 'e1', level: 2, part: 'warm', make: ({ more: c }) => ({ text: `Wash my hair, then colour it ${c}, please.`, parts: [washed('Wash my hair'), tinted(c)], plan: ['wash', ...colour(c), 'dry'] }) },
  { id: 'e2', level: 2, part: 'warm', make: ({ more: c }) => ({ text: `Could I have ${c} hair, please? Don't dry it until the colour is ready.`, parts: [tinted(c)], plan: ['wash', ...colour(c), 'dry'] }) },
  { id: 'e3', level: 2, part: 'warm', make: ({ more: c, loose: [s] }) => ({ text: `I'd like ${c} hair. Then ${MAKE[s]}, please.`, parts: [tinted(c), styled(s)], plan: ['wash', ...colour(c), 'dry', `style:${s}`] }) },
  { id: 'f1', level: 2, part: 'twist', make: ({ c: [c] }) => ({ text: `I'd like ${c} hair, but cut it a little before you colour it, please.`, parts: [tinted(c), little(), order('cut', 'col', 'before you colour it', '"Before you colour it": the scissors come first!')], plan: ['cut:1', 'wash', ...colour(c), 'dry'] }) },
  { id: 'f2', level: 2, part: 'twist', bands: 'A', make: ({ c: [c], n: [n] }) => ({ text: `My hair should be ${c}. Paint my nails ${n} while you wait for the colour!`, parts: [tinted(c), nails(n), during('while you wait')], plan: ['wash', `col:${c}`, `nails:${n}`, 'wait', 'dry'] }) },
  { id: 'f3', level: 2, part: 'twist', bands: 'A', make: ({ s: [s], c: [c] }) => ({ text: `It's too long. Cut it a little, but don't colour it ${c}! Then ${MAKE[s]}.`, parts: [little(), hold('col', "don't colour it", '"Don\'t colour it", I said!', (h) => h.col === h.first), styled(s)], plan: ['cut:1', `style:${s}`] }) },
  { id: 'f4', level: 2, part: 'twist', make: (r) => { const c = r.pick(Object.keys(LIKE)); return { text: `I want my hair to be the same colour as ${LIKE[c]}, please!`, parts: [tinted(c, `as ${LIKE[c]}`, `Think again: what colour is ${LIKE[c]}?`)], plan: ['wash', ...colour(c), 'dry'] }; } },
  { id: 'f5', level: 2, part: 'twist', bands: 'A', make: ({ c: [c, d] }) => ({ text: `I love my ${d} bag, but my hair should be ${c}. And please don't dry it!`, parts: [tinted(c), leaveWet("don't dry it")], plan: ['wash', ...colour(c)], wet: true }) },
  { id: 'f6', level: 2, part: 'twist', bands: 'A', make: ({ c: [c, d], n: [n] }) => ({ text: `Not ${d}, please! I'd like ${c} hair. But do my nails first: ${n}.`, parts: [tinted(c, `I'd like ${c} hair`), nails(n, `do my nails first: ${n}`), firstOf('nails', 'first', '"Do my nails first", I said. Then the colour!')], plan: [`nails:${n}`, 'wash', ...colour(c), 'dry'] }) },
  { id: 'f7', level: 2, part: 'twist', bands: 'A', easy: true, make: ({ c: [c], loose: [s] }) => ({ text: `After you colour my hair ${c}, dry it and ${MAKE[s]}, please.`, parts: [tinted(c), styled(s)], plan: ['wash', ...colour(c), 'dry', `style:${s}`] }) },
  { id: 'g1', level: 2, part: 'twist', bands: 'B', start: (r) => r.c[1], make: ({ c: [c, d] }) => ({ text: `I used to like my ${d} hair, but now I'd rather have it ${c}. Cut it a little before you do that.`, parts: [tinted(c), little(), order('cut', 'col', 'before you do that', '"Before you do that": cut it first, then colour it!')], plan: ['cut:1', 'wash', ...colour(c), 'dry'] }) },
  { id: 'g2', level: 2, part: 'twist', bands: 'B', make: ({ c: [c], n: [n] }) => ({ text: `While the ${c} colour is working on my hair, could you paint my nails ${n}?`, parts: [tinted(c), nails(n), during('while the')], plan: ['wash', `col:${c}`, `nails:${n}`, 'wait', 'dry'] }) },
  { id: 'g3', level: 2, part: 'twist', bands: 'B', make: ({ c: [c] }) => ({ text: `I'd like ${c} hair. As soon as the colour is ready, wash my hair again, please.`, parts: [tinted(c), readyFirst('wash', 'wash my hair again', '"As soon as the colour is ready, wash my hair again."')], plan: ['wash', ...colour(c), 'wash', 'dry'] }) },
  { id: 'g4', level: 2, part: 'twist', bands: 'B', make: ({ c: [c, d] }) => ({ text: `My favourite colours are ${c} and ${d}. My sister has ${d} hair, so give me the other one!`, parts: [tinted(c, 'the other one', `My sister has the ${d} hair. I want the other colour!`)], plan: ['wash', ...colour(c), 'dry'] }) },
  { id: 'g5', level: 2, part: 'twist', bands: 'B', make: ({ c: [c, d], n: [n] }) => ({ text: `I was going to ask for ${d} hair, but ${c} would be better. Paint my nails ${n} before you start.`, parts: [tinted(c, `${c} would be better`), nails(n), firstOf('nails', 'before you start', '"Before you start": the nails come first!')], plan: [`nails:${n}`, 'wash', ...colour(c), 'dry'] }) },
  { id: 'g6', level: 2, part: 'twist', bands: 'B', make: ({ c: [c], s: [s] }) => ({ text: `Everybody has ${c} hair now, so I'd like to keep my own colour. Just wash it and ${MAKE[s]}.`, parts: [hold('col', 'keep my own colour', '"Keep my own colour" means: do not change it!', (h) => h.col === h.first), washed('wash it'), styled(s)], plan: ['wash', 'dry', `style:${s}`] }) },
  { id: 'h1', level: 2, part: 'final', bands: 'A', make: ({ c: [c], loose: [s] }) => ({ text: `Cut my hair short before you colour it ${c}. When the colour is ready, dry it and ${MAKE[s]}.`, parts: [shorty('Cut my hair short'), order('cut', 'col', 'before you colour it', '"Before you colour it": the scissors come first!'), tinted(c), styled(s)], plan: ['cut:2', 'wash', ...colour(c), 'dry', `style:${s}`] }) },
  { id: 'h2', level: 2, part: 'final', bands: 'A', make: ({ c: [c], n: [n], s: [s] }) => ({ text: `Colour my hair ${c}. Paint my nails ${n} while you wait. Then dry it and ${MAKE[s]}.`, parts: [tinted(c), nails(n), during('while you wait'), styled(s)], plan: ['wash', `col:${c}`, `nails:${n}`, 'wait', 'dry', `style:${s}`] }) },
  { id: 'h3', level: 2, part: 'final', bands: 'A', make: ({ c: [c], l: [l] }) => ({ text: `Do the ${l} lipstick first. Then colour my hair ${c}, but don't dry it. I'm going swimming!`, parts: [lips(l), firstOf('lips', 'first', '"Do the lipstick first", I said. Then the colour!'), tinted(c), leaveWet()], plan: [`lips:${l}`, 'wash', ...colour(c)], wet: true }) },
  { id: 'h4', level: 2, part: 'final', bands: 'B', make: ({ c: [c], loose: [s] }) => ({ text: `Don't colour my hair until you have cut it short. I'd like it to be ${c}, and ${s}, too.`, parts: [shorty('cut it short'), order('cut', 'col', 'until you have cut it', '"Not until you have cut it": the scissors come first!'), tinted(c), styled(s, `${s}, too`)], plan: ['cut:2', 'wash', ...colour(c), 'dry', `style:${s}`] }) },
  { id: 'h5', level: 2, part: 'final', bands: 'B', make: ({ c: [c], n: [n], s: [s] }) => ({ text: `While you're waiting for the ${c} colour, paint my nails ${n}. Once my hair is dry, ${MAKE[s]}.`, parts: [tinted(c), nails(n), during("while you're waiting"), styled(s)], plan: ['wash', `col:${c}`, `nails:${n}`, 'wait', 'dry', `style:${s}`] }) },
  { id: 'h6', level: 2, part: 'final', bands: 'B', make: ({ c: [c], loose: [s] }) => ({ text: `When the ${c} colour is ready, wash my hair again. After that, dry it and ${MAKE[s]}.`, parts: [tinted(c), readyFirst('wash', 'wash my hair again', '"When the colour is ready, wash my hair again."'), styled(s)], plan: ['wash', ...colour(c), 'wash', 'dry', `style:${s}`] }) },
  // ---- level 3: the photo wall. w.by(test) finds a person, w.max / w.min the one with the longest / shortest hair.
  { id: 'i1', level: 3, part: 'warm', make: (r, w) => { const p = r.pick(w.all); return { text: `I'd like the same hair colour as ${p.name}, please.`, parts: [sameCol(p, `the same hair colour as ${p.name}`)], plan: ['wash', ...colour(p.col), 'dry'] }; } },
  { id: 'i2', level: 3, part: 'warm', make: (r, w) => { const p = r.pick(w.all.filter((q) => q.len < 3)); return { text: `Wash my hair and cut it as short as ${p.name}'s, please.`, parts: [washed('Wash my hair'), sameLen(p)], plan: ['wash', cutTo(p.len), 'dry'] }; } },
  { id: 'i3', level: 3, part: 'warm', make: (r, w) => { const p = w.by((q) => q.style === 'curly'); return { text: `Please wash my hair and make it as curly as ${p.name}'s.`, parts: [washed('wash my hair'), curl((n) => n === 2, `as curly as ${p.name}'s`, `Look at the photo of ${p.name}. I want curls like that!`)], plan: ['wash', 'dry', 'style:curly'] }; } },
  { id: 'j1', level: 3, part: 'twist', bands: 'A', make: (r, w) => { const p = w.by((q) => q.len === 2 && CURL[q.style] > 0); return p && { text: `I want my hair like ${p.name}'s, but shorter!`, parts: [lenTo((n) => n < p.len, 'but shorter', `My hair should be shorter than ${p.name}'s.`), sameCol(p, `like ${p.name}'s`), sameStyle(p, `like ${p.name}'s`)], plan: ['cut:2', 'wash', ...colour(p.col), 'dry', `style:${p.style}`] }; } },
  { id: 'j2', level: 3, part: 'twist', make: (r, w) => { const p = w.by((q) => q.len < 3 && q.style === 'curly'), v = r.pick(['wavy']); return p && { text: `I want my hair as short as ${p.name}'s, but not as curly. Just ${v}, please.`, parts: [sameLen(p), curl((n) => n === 1, 'not as curly', '"Not as curly": I only want waves.')], plan: [cutTo(p.len), 'style:wavy'] }; } },
  { id: 'j3', level: 3, part: 'twist', bands: 'A', make: (r, w) => { const s = r.pick(STYLES); return { text: `My hair should be longer than ${w.min.name}'s, but shorter than ${w.max.name}'s. And ${MAKE[s]}!`, parts: [lenTo((n) => n > 1 && n < 3, `longer than ${w.min.name}'s, but shorter than ${w.max.name}'s`, (h) => (h.len > 2 ? `My hair isn't shorter than ${w.max.name}'s.` : `My hair isn't longer than ${w.min.name}'s!`)), styled(s)], plan: ['cut:1', `style:${s}`] }; } },
  { id: 'j4', level: 3, part: 'twist', bands: 'A', make: (r, w) => { const p = w.by((q) => q.style === 'curly'); return p && { text: `Make my hair as curly as ${p.name}'s, but don't change the colour. And wash it first!`, parts: [curl((n) => n === 2, `as curly as ${p.name}'s`, `I want curls like the ones in ${p.name}'s photo.`), hold('col', "don't change the colour", '"Don\'t change the colour", I said!', (h) => h.col === h.first), washed('wash it first')], plan: ['wash', 'dry', 'style:curly'] }; } },
  { id: 'j5', level: 3, part: 'twist', bands: 'A', make: (r, w) => ({ text: `I love ${w.min.name}'s colour, but I don't want my hair so short. Don't cut it, please!`, parts: [sameCol(w.min, `${w.min.name}'s colour`), lenTo((n) => n === 3, "Don't cut it", '"Don\'t cut it", I said! Now it is shorter.')], plan: ['wash', ...colour(w.min.col), 'dry'] }) },
  { id: 'j6', level: 3, part: 'twist', make: (r, w) => { const p = w.by((q) => CURL[q.style] > 0), q = r.pick(w.all.filter((x) => x !== p)); return { text: `I'd like the same style as ${p.name}, but the same colour as ${q.name}. Don't cut it, please.`, parts: [sameStyle(p, `the same style as ${p.name}`), sameCol(q), lenTo((n) => n === 3, "Don't cut it", '"Don\'t cut it", I said! Now it is shorter.')], plan: ['wash', ...colour(q.col), 'dry', `style:${p.style}`] }; } },
  { id: 'k1', level: 3, part: 'twist', bands: 'B', make: (r, w) => ({ text: 'Could I have the same colour as the person with the longest hair, please?', parts: [sameCol(w.max, 'the person with the longest hair', 'Look again: whose hair is the longest?')], plan: ['wash', ...colour(w.max.col), 'dry'] }) },
  { id: 'k2', level: 3, part: 'twist', bands: 'B', make: (r, w) => { const s = r.pick(STYLES); return { text: `My hair shouldn't be as long as ${w.max.name}'s or as short as ${w.min.name}'s. And ${MAKE[s]}, please.`, parts: [lenTo((n) => n === 2, `shouldn't be as long as ${w.max.name}'s or as short as ${w.min.name}'s`, (h) => (h.len > 2 ? `Now it's as long as ${w.max.name}'s!` : `Now it's as short as ${w.min.name}'s!`)), styled(s)], plan: ['cut:1', `style:${s}`] }; } },
  { id: 'k3', level: 3, part: 'twist', bands: 'B', make: (r, w) => ({ text: "Give me the colour of the person whose hair is the shortest. But please don't cut mine!", parts: [sameCol(w.min, 'whose hair is the shortest', 'Look again: whose hair is the shortest?'), lenTo((n) => n === 3, "don't cut mine", '"Don\'t cut mine", I said!')], plan: ['wash', ...colour(w.min.col), 'dry'] }) },
  { id: 'k4', level: 3, part: 'twist', bands: 'B', make: (r, w) => { const p = w.by((q) => q.style === 'wavy'); return { text: `I'd like my hair curlier than ${p.name}'s, please, but I'd rather keep my own colour. Wash it first!`, parts: [curl((n) => n > 1, `curlier than ${p.name}'s`, `Mine should be curlier than ${p.name}'s.`), hold('col', 'keep my own colour', '"Keep my own colour" means: do not change it!', (h) => h.col === h.first), washed('Wash it first')], plan: ['wash', 'dry', 'style:curly'] }; } },
  { id: 'k5', level: 3, part: 'twist', bands: 'B', make: (r, w) => { const p = w.by((q) => q.style === 'curly'), q = w.by((x) => x.style === 'plain'); return { text: `I'd like my hair less curly than ${p.name}'s, but not as straight as ${q.name}'s. Cut it a little first.`, parts: [curl((n) => n === 1, `less curly than ${p.name}'s, but not as straight as ${q.name}'s`, (h) => (h.style === 'curly' ? `It's as curly as ${p.name}'s now!` : `It's as straight as ${q.name}'s now!`)), little()], plan: ['cut:1', 'style:wavy'] }; } },
  { id: 'l1', level: 3, part: 'final', bands: 'A', make: (r, w) => { const p = r.pick(w.all.filter((x) => x.len < 3)), q = w.by((x) => x.style === 'curly'); return { text: `Cut my hair as short as ${p.name}'s before you wash it. Then make it as curly as ${q.name}'s.`, parts: [sameLen(p), washed('wash it'), order('cut', 'wash', 'before you wash it', '"Before you wash it": the scissors come first!'), curl((n) => n === 2, `as curly as ${q.name}'s`, `I want curls like the ones in ${q.name}'s photo.`)], plan: [cutTo(p.len), 'wash', 'dry', 'style:curly'] }; } },
  { id: 'l2', level: 3, part: 'final', bands: 'A', make: (r, w) => { const n = r.n[0]; return { text: `First paint my nails ${n}. Then give me the same colour as ${w.min.name}, but don't cut my hair!`, parts: [nails(n), firstOf('nails', 'First', '"First" my nails, "then" the colour!'), sameCol(w.min), lenTo((x) => x === 3, "don't cut my hair", '"Don\'t cut my hair", I said!')], plan: [`nails:${n}`, 'wash', ...colour(w.min.col), 'dry'] }; } },
  { id: 'l3', level: 3, part: 'final', bands: 'A', make: (r, w) => { const p = w.by((x) => x.style === 'wavy'), q = r.pick(w.all.filter((x) => x !== p)); return { text: `Colour my hair like ${q.name}'s. Then dry it and make it curlier than ${p.name}'s!`, parts: [sameCol(q, `like ${q.name}'s`), curl((n) => n > 1, `curlier than ${p.name}'s`, `Mine should be curlier than ${p.name}'s.`)], plan: ['wash', ...colour(q.col), 'dry', 'style:curly'] }; } },
  { id: 'l4', level: 3, part: 'final', bands: 'B', make: (r, w) => { const p = r.pick(w.all.filter((x) => x.len < 3)), q = w.by((x) => x.style === 'wavy'); return { text: `Don't wash my hair until you have cut it as short as ${p.name}'s. After that, make it curlier than ${q.name}'s.`, parts: [sameLen(p), washed('wash my hair'), order('cut', 'wash', 'until you have cut it', '"Not until you have cut it": the scissors come first!'), curl((n) => n > 1, `curlier than ${q.name}'s`, `Mine should be curlier than ${q.name}'s.`)], plan: [cutTo(p.len), 'wash', 'dry', 'style:curly'] }; } },
  { id: 'l5', level: 3, part: 'final', bands: 'B', make: (r, w) => { const n = r.n[0]; return { text: `I'd like the colour of the person with the shortest hair. Paint my nails ${n} while you wait for it.`, parts: [sameCol(w.min, 'the person with the shortest hair', 'Look again: whose hair is the shortest?'), nails(n), during('while you wait')], plan: ['wash', `col:${w.min.col}`, `nails:${n}`, 'wait', 'dry'] }; } },
  { id: 'l6', level: 3, part: 'final', bands: 'B', make: (r, w) => { const p = w.by((q) => q.len === 2 && CURL[q.style] > 0), l = r.l[0]; return p && { text: `I'd like hair like ${p.name}'s, only shorter. And do the ${l} lipstick before you wash my hair.`, parts: [lenTo((n) => n < p.len, 'only shorter', `My hair should be shorter than ${p.name}'s.`), sameCol(p, `like ${p.name}'s`), sameStyle(p, `like ${p.name}'s`), lips(l), order('lips', 'wash', 'before you wash my hair', '"Before you wash my hair": the lipstick comes first!')], plan: [`lips:${l}`, 'cut:2', 'wash', ...colour(p.col), 'dry', `style:${p.style}`] }; } },
];
function sameCol(p, mark = `the same colour as ${p.name}`, line = `My hair isn't the same colour as ${p.name}'s.`) { return part('col', mark, line, (h) => h.col === p.col); }
function sameLen(p) { return part('len', `as short as ${p.name}'s`, (h) => (h.len > p.len ? `It isn't as short as ${p.name}'s.` : `Now it's shorter than ${p.name}'s!`), (h) => h.len === p.len); }
function sameStyle(p, mark) { return part('style', mark, `Look at the photo of ${p.name}. I want that style!`, (h) => h.style === p.style); }
function cutTo(n) { return n === 1 ? 'cut:2' : 'cut:1'; }
export const frame = (id) => FRAMES.find((f) => f.id === id);

/** The four photos of level 3: one person with long hair, one with short hair, two in between; one curly, one wavy, one straight, and one of these
 *  again; four different colours. by(test): one person who fits. */
export function makeWall(rnd = Math.random) {
  const names = mixed(NAMES, rnd).slice(0, 4), lens = mixed([1, 2, 2, 3], rnd), styles = mixed(['curly', 'wavy', 'plain', pickOf(['wavy', 'curly'], rnd)], rnd), cols = mixed(['orange', 'purple', 'pink', 'green', 'light blue', 'grey', 'red', 'yellow', 'dark blue'], rnd);
  const all = names.map((name, i) => ({ name, len: lens[i], style: styles[i], col: cols[i], who: i }));
  return { all, by: (f) => pickOf(all.filter(f), rnd), max: all.find((p) => p.len === 3), min: all.find((p) => p.len === 1) };
}
/** One customer with her wish. Returns { id, text, start, parts, plan, wet }; null when the wall does not fit. */
export function makeTask(id, wall = null, rnd = Math.random) {
  const f = frame(id), r = chanceOf(rnd), q = f.make(r, wall && { ...wall, by: (t) => { const l = wall.all.filter(t); return l.length ? pickOf(l, rnd) : undefined; } }); if (!q) return null;
  const col = f.start ? f.start(r) : pickOf(NATURAL, rnd); return { id, level: f.level, wet: false, ...q, start: { len: 3, col, mess: f.mess || '' } };
}
/** The way in: a customer whose wish is really easy (the unscored first try). */
export function trialTask(level, wall, rnd = Math.random) {
  const start = { len: 3, col: 'brown', mess: '' }, at = (o) => ({ id: 'try', level, start, wet: false, ...o });
  if (level === 1) return at({ text: 'Wash my hair, please. Then dry it.', parts: [washed('Wash my hair')], plan: ['wash', 'dry'], start: { ...start, mess: 'leaves' } });
  if (level === 2) return at({ text: 'Colour my hair pink, please.', parts: [tinted('pink')], plan: ['wash', ...colour('pink'), 'dry'] });
  const p = wall.min; return at({ text: `Cut my hair as short as ${p.name}'s, please.`, parts: [sameLen(p)], plan: ['cut:2'] });
}
export const hairOf = (task) => ({ ...newHair(task.start), first: task.start.col });
/** Which frames each of the five customers of a visit may use. */
export function plan(level, grade) {
  const band = grade >= 8 ? 'B' : 'A', of = (p, easy) => FRAMES.filter((f) => f.level === level && f.part === p && (!f.bands || f.bands === band) && (easy || !f.easy)).map((f) => f.id);
  return [of('warm', true), of('twist'), of('twist'), of('twist', true), of('final', true)];
}

// ---------------------------------------------------------------- the mirror
/** What is wrong: null when all is well, or { line (the customer says it), mark (the words that decided), id, fix: can it still be put right }. */
export function check(task, h) {
  const bad = first(task, h); if (!bad) return null;
  const has = (id) => task.parts.find((p) => p.id === id), can = (id, list) => { const p = has(id); return !p || list.some((o) => p.ok({ ...h, ...o })); }, lens = [h.len, h.len - 1, 1].filter((n) => n > 0).map((len) => ({ len }));
  const fix = can('len', lens) && (!!has('len') || h.len === task.start.len) && can('col', [{}, ...(h.working ? [{ col: h.old }] : []), ...ASKED.map((col) => ({ col }))]) && (!!has('col') || h.col === h.first || (h.working && h.old === h.first));
  // a job that had to be done before the cut: hair that is short already cannot be cut once more
  const cutAt = last(h.log, 'cut'), more = lens.some((o) => o.len < h.len && task.parts.some((p) => p.id === 'len' && p.ok({ ...h, ...o })));
  const lost = !more && cutAt >= 0 && task.parts.some((p) => { if (!p.late) return false; const i = last(h.log, p.a), own = has(p.a); return i < 0 || i > cutAt || (own && !own.ok(h)); });
  return { ...bad, fix: fix && !lost };
}
function first(task, h) {
  const say = (line, mark = '', id = 'rule') => ({ line, mark, id }), has = (id) => task.parts.some((p) => p.id === id);
  if (h.working) return say('Wait! The colour is not ready yet.', 'until the colour is ready');
  if (h.patch) return say(h.patch === 'dry' ? 'My hair has spots! It was dry when you coloured it.' : 'My hair has spots! You dried it before the colour was ready.', h.patch === 'dry' ? '' : 'until the colour is ready');
  for (const p of task.parts) if (!p.ok(h)) { if (p.id === 'style' && h.limp && p.ok({ ...h, style: h.limp })) return say(h.limpBy === 'cut' ? `${FALL[h.limp]} fell out when you cut my hair.` : `${FALL[h.limp]} fell out: my hair was wet!`, '', 'style'); if (p.id === 'style' && h.gone && h.style === 'plain' && p.ok({ ...h, style: h.gone })) return say(`${FALL[h.gone]} came out when you washed my hair.`, (task.parts.find((x) => x.id === 'wash') || p).mark, 'style'); return say(p.line(h), p.mark, p.id); }
  if (h.mess) return say(h.mess === 'gum' ? 'There is still gum in my hair!' : h.mess === 'leaves' ? 'There are still leaves in my hair!' : 'There are bits of gum everywhere. Wash it again!', h.mess === 'leaves' ? '' : 'gum in');
  if (!has('len') && h.len !== task.start.len) return say("I didn't ask for a haircut!"); if (!has('col') && h.col !== h.first) return say("I didn't ask for a new colour!");
  if (!has('style') && h.style !== 'plain') return say(`I didn't ask for ${HAVE[h.style]}.`); if (!has('lips') && h.lips) return say("I didn't ask for lipstick."); if (!has('nails') && h.nails) return say("I didn't ask for painted nails.");
  if (!task.wet && h.wet) return say("Don't send me home with wet hair, please!", '', 'damp'); return null;
}
/** What the helper underlines: the small words, never a colour or a job by itself. */
export const helpMarks = (task) => task.parts.map((p) => p.mark).filter((m) => m.includes(' ') || /^(first|last|then|a little)$/i.test(m));

// ---------------------------------------------------------------- what customers say
export const REACT = {
  wash: ['Mmm, the water is warm!', 'So many bubbles!', 'That smells like lemon!'], cut: ['Snip, snip!', 'Only a little, right?'], chop: ['Wow, my head feels light!', 'Goodbye, long hair!'], dry: ['What a strong wind!', 'I feel like a kite!'], col: ['It feels cold!', 'What a beautiful colour!'], ready: ['The colour is ready!'],
  curly: ['Hello, curls!'], wavy: ['Like the sea!'], ponytail: ['Now I can run!'], braids: ['One, two. Perfect!'], lips: ['Hold still. Done!'], nails: ['They look like sweets!'], off: ['All clean again.'], redo: ['Fresh colour! Press again to take it off.'],
  flop: ['Oh no, it falls out of wet hair!'], fell: ['Oh! Now my style is gone.'], spots: ['Help! I look like a cow!'], early: ['Too early! Look at these spots!'], gone: ['The new colour is gone again!'], mush: ['Help! Now the gum is everywhere!'],
};
/** Why nothing happens. */
export const NOPE = { short: "It can't be shorter than this!", dry: "It's dry already.", tooshort: 'My hair is too short for that!', same: "It looks like that already.", working: 'Wait until the colour is ready.', nowait: 'Nothing to wait for.', what: 'Not now.' };
export const HAPPY = ['Wow! I love it!', 'Perfect! Thank you so much!', 'It looks fantastic!', "That's exactly what I wanted!", 'My friends will love this!', "It's gorgeous, thank you!"], MENDED = ['Now it is perfect!', "That's better. Thank you!", 'Yes, now I like it!'];
/** Record points: right at the first look, right at the second, no step too many. */
export const PAY = { first: 60, mended: 30, neat: 20, extra: 15 };

/** Tasks for a second reader (tests/deep_print.mjs). */
export const sample = (level, grade, rnd) => plan(level, grade).map((p) => { let t = null, w = null; while (!t) { w = level === 3 ? makeWall(rnd) : null; t = makeTask(pickOf(p, rnd), w, rnd); } return { id: t.id, ask: (w ? `[Photos: ${w.all.map((x) => `${x.name} ${LEN[x.len]} ${x.style} ${x.col}`).join('; ')}] ` : '') + t.text, answer: t.plan.join(', ') }; });
