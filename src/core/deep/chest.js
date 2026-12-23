// (22/12, turn 143) Word Chest, the deeper lock (docs/KE_HOACH_MINI_GAME_SAU.md, 2.18): six kinds of lock instead of one. Pure rules and texts; the board
// is ui/deep/chest.js. There is no map: main.js opens a chest with ONE word of the unit (the card), and the kind of lock follows how well the child knows
// that word (profile.words, core/review.js) and her rank (8 clean locks a rank, a rank brings a new kind). Two chests in a row differ while there is a
// choice, and a word comes back in another kind of lock.
//   tiles  letter plates: build the word from its letters          twins   look-alikes: which of two or three keys has the right spelling (ie / ei)?
//   sound  hear the word, type it (only with an English voice)     rust    one or two letters of the word are wrong: find them, put them right
//   family start, root, end: turn the dials to the word that fits  riddle  read the riddle, type the answer
// Every lock has five pins. A mistake breaks one, a clue of the dragon costs one. No pins left: the dragon wakes up, gives two letters and new pins.
// So a lock always opens. wrong = mistakes + clues: 0 is a clean lock (full EXP). The first mistake with a kind of lock that is new is free.
// Whoever types the whole word letter by letter opens every kind of lock (in the family lock: the word that fits the sentence).
// Do not import explain.js or tasks.js here (they read this file).
import { letters, spellable, chestReward } from '../spell.js';
import { lvOf } from '../levels.js';

export const KINDS = ['tiles', 'twins', 'sound', 'rust', 'family', 'riddle'], PINS = 5, RANK_UP = 8, KNOWN_START = 30;
const row = (en, vi, idea, ideaVi, skill = 'Không hỏi chú rồng') => ({ en, vi, idea: { en: idea, vi: ideaVi }, goal: 'Mở được rương', clean: 'Không gãy chốt nào', skill });
/** The six kinds as rows of the framework (names and one line about each); there is no map, so nobody chooses them. */
export const LEVELS = [
  row('Letter plates', 'Khoá chữ cái', 'Read the sentence. Which word is missing? Press its letters.', 'Đọc câu, tìm từ còn thiếu rồi bấm từng chữ cái theo thứ tự.'),
  row('Twin keys', 'Chìa khoá sinh đôi', 'These keys look the same, but only one is spelled right.', 'Các chìa khoá trông gần giống nhau. Chọn chìa viết đúng chính tả.'),
  row('The sound lock', 'Khoá nghe', 'Listen to the word. Then type what you hear.', 'Nghe từ tiếng Anh rồi gõ lại. Muốn nghe lại bao nhiêu lần cũng được.'),
  row('The rusty word', 'Từ bị gỉ', 'Rust has changed one or two letters. Put them right.', 'Gỉ sét làm sai một hoặc hai chữ cái. Tìm chỗ sai rồi gõ chữ đúng.'),
  row('Family dials', 'Vòng xoay họ từ', 'Turn the dials: start, middle, end. Build the word for the gap.', 'Xoay đầu, giữa, đuôi để ghép thành từ hợp với chỗ trống trong câu.'),
  row('The riddle lock', 'Khoá câu đố', 'Read the riddle. Then type the answer.', 'Đọc câu đố tiếng Anh rồi gõ đáp án. Đáp án là một từ trong bài.'),
];
export const NAMES = [];
export const WORDS = "war:chiến tranh|soap:xà phòng|chin:cái cằm|pin:cái ghim; chốt khoá|pins:các chốt khoá|monk:nhà sư|geese:những con ngỗng|police:cảnh sát|website:trang web|act:hành động, cư xử|member:thành viên|wire:dây điện|pan:cái chảo|costume:trang phục|mosquito:con muỗi|clown:chú hề|racket:cái vợt|pair:một đôi|cable:dây cáp|sudden:đột ngột|origami:nghệ thuật gấp giấy|patience:sự kiên nhẫn|activity:hoạt động|activities:các hoạt động|lightning:tia chớp|telephone:điện thoại|headphones:tai nghe|dial:vòng xoay|dials:các vòng xoay|riddle:câu đố|rust:gỉ sét|rusty:bị gỉ|type:gõ chữ; kiểu|twin:sinh đôi|noun:danh từ|adjective:tính từ";

// ---------------------------------------------------------------- look-alikes: spelling traps of real learners. In each [ ] the first piece is right.
const TRAP_TEXT = `l[i|y|ai]b[rar|ar|er]y l[i|y|ai]b[rar|ar|er]ian cal[cu|ku|co]lat[or|er|ar] un[i|y|e]f[or|ro|er]m fav[ou|uo|ow]r[ite|it|ight] [sc|s|c][ie|ei|i]nce c[ou|o|au]s[in|en|ing] cu[pb|b|bb][oar|or|ore]d
f[ur|er|ir]ni[ture|cher|ter] p[a|e|ai]r[e|a|i]nts chop[st|t|s]i[ck|k|c]s fr[ie|ei|e]n[d|dd]l[y|i] p[er|ur|ar]so[n|nn]al[ity|aty] gen[e|a|r]r[ous|us|os] cur[i|e|y][ous|us|uos] pa[ti|sh|ci]e[nt|nd|n] rel[i|y|a][able|ible|abel]
b[eau|ue|eua]tif[ul|ull|el] rest[au|o|ua]r[ant|ent|aunt] d[e|i|a]lic[ious|ius|ous] conven[i|e|y][ent|ant|int] m[u|iu|eu]s[eu|iu|ue]m [qu|kw|q][iet|ite|ait] e[xc|x|cx]it[ing|eing|ying] de[s|ss|z][er|ir|ur]t i[sl|l|s]a[nd|n|nt]
[sc|s|c]i[ss|s]or[s|es] [sc|s|c]en[er|ar|ir]y l[ugg|ug|agg]a[ge|dge|je] b[all|al|oll][oo|o|u]n dec[o|a|e]r[ate|ait|eat] [pro|por|pru]gra[mme|me|mm] [ch|k|c]ara[c|k|cc]ter e[qu|kw|q]i[p|pp]m[ent|ant] c[a|e|o]r[ee|ea|ie]r
t[our|or|uor]n[a|e|i]ment e[xh|x|gh][au|o|ua]sted rec[ei|ie|ee][ve|v|f] a[ppl|pl|pll]i[an|en|on]ce envi[ron|ro|or]m[ent|ant|int] r[e|i|ee]c[y|i|ai]cle umbr[e|a|i][ll|l|r]a ma[ch|sh|tch][i|ee|y]ne lab[or|ro|r]at[o|e|a]ry [c|s|sc][ei|ie|ee]ling
l[ei|ie|ee]s[ure|er|our]_time mu[sc|s|ss][le|el|al] r[e|i]c[i|e]p[e|ie|y] p[oul|ol|aul]tr[y|i|ie] hosp[i|e|a]t[able|ible|abel] sep[a|e|i]r[ate|at|eat] s[urr|ur|orr][ou|ow|uo]nded pre[ss|s|sh][ure|er|ur] s[e|a|i]s[sion|tion|ion]
an[ces|sis|cis]t[or|er|ar] [ce|se|sce]r[e|i|a]mony indep[e|a|i]nd[ent|ant|int] c[ui|iu|u]s[ine|een|in] un[i|e|ee][que|k|c] pre[ci|sh|ti][ous|us|os] sp[e|i|ee]c[ies|es|is] ox[y|i|e]g[en|an|in] a[ssi|si|sis]st[ant|ent|and] s[ch|k|c]ed[ule|ual|uel]
l[igh|eigh|i]t[ni|eni|n]ng [ts|s|t]un[a|e]m[i|y] s[ch|k|c]olar[sh|ch|s]ip b[att|at|et][er|ar|ir]y int[err|er|arr]u[pt|p|bt] br[ill|il|ell]i[ant|ent|and] [att|at|ett]end[ance|ence|ans] s[ol|o|al][di|j|ge]er atmos[ph|f|p][ere|ear|eer]
cr[ea|ee|ia][ture|cher|tur] emb[arr|ar|err]a[ss|s|ct]ing ve[hi|i|ih]c[le|al|el] s[ur|er|or]g[eon|on|ion] voc[a|e|o]bul[ary|ery|arry] an[ci|sh|ti][ent|ant|int] di[s|ss]a[pp|p]e[ar|er]`;
export const TRAPS = Object.fromEntries(TRAP_TEXT.split(/\s+/).map((t) => { const q = t.replace(/_/g, ' '); return [q.replace(/\[([^|\]]+)[^\]]*\]/g, '$1'), q]; }));
/** Spellings that are right somewhere (American ones, second forms): no lock may call them wrong. */
export const ALSO_RIGHT = new Set('favorite color harbor neighbor center theater program organize organise recognize memorize minimize fertiliser plow counselor omelet snorkeling pricy livable aluminum specialty enquiring inquiring gray traveler jewelry artizan curb liveable cosy practise practice adviser judgement homey cooky pyjamas tire catalog donut doughnut hiccough inflexion instal enrol fulfil sceptic tyre grey airplane mustache yogurt speciality'.split(' '));
// What a learner writes instead of a group of letters. The rules look for these from the left; the first piece is what the word has.
const GROUPS = [['tion', 'sion', 'cion'], ['sion', 'tion', 'cion'], ['ture', 'chure', 'ter'], ['igh', 'eigh', 'ai'], ['ie', 'ei', 'ee'], ['ei', 'ie', 'ee'], ['ea', 'ee', 'ae'], ['ee', 'ea', 'ie'], ['ai', 'ei', 'ay'], ['oa', 'ao', 'ow'], ['oo', 'ou', 'u'], ['ou', 'ow', 'uo'], ['ow', 'ou', 'au'], ['au', 'ua', 'aw'], ['ui', 'iu', 'ue'],
  ['ck', 'k', 'c'], ['tch', 'ch', 'tsh'], ['ch', 'tch', 'sh'], ['sh', 'ch', 's'], ['ph', 'f', 'p'], ['wh', 'w', 'hw'], ['qu', 'kw', 'q'], ['th', 't', 'd'], ['kn', 'n', 'gn'], ['dge', 'ge', 'gde'], ['able$', 'ible', 'abel'], ['ible$', 'able', 'ibel'], ['ous$', 'us', 'uos'], ['ful$', 'full', 'fol'], ['ment$', 'mant', 'mint'], ['ance$', 'ence', 'anse'], ['ence$', 'ance', 'ense'],
  ['ent$', 'ant', 'int'], ['ant$', 'ent', 'unt'], ['ary$', 'ery', 'arry'], ['ery$', 'ary', 'erry'], ['ity$', 'aty', 'itty'], ['le$', 'el', 'al'], ['ce$', 'se', 's'], ['ge$', 'je', 'dge'], ['er$', 'or', 'ar'], ['or$', 'er', 'ur'], ['al$', 'el', 'le'], ['ic$', 'ik', 'ick'], ['y$', 'i', 'ie'], ['x', 'ks', 'xs'], ['bb', 'b'], ['cc', 'c'], ['dd', 'd'], ['ff', 'f'], ['gg', 'g'], ['ll', 'l'], ['mm', 'm'], ['nn', 'n'], ['pp', 'p'], ['rr', 'r'], ['ss', 's'], ['tt', 't']];
const VOWEL = { a: ['e', 'u'], e: ['i', 'a'], i: ['e', 'y'], o: ['a', 'u'], u: ['o', 'a'], y: ['i', 'e'] };
/** The letters a learner may write instead of letter i of a word (l): by the sound it has there; none at the end of -e, inside ea, ou …, or in double letters. */
function near(l, i) {
  const ch = l[i], a = l[i - 1] || '', z = l[i + 1] || '', soft = /[eiy]/.test(z); if (ch === a || ch === z) return null;
  if (VOWEL[ch]) return /[aeiou]/.test(a) || /[aeiou]/.test(z) || (!z && /[aeiou]/.test(ch)) ? null : ch === 'y' ? ['i'] : VOWEL[ch];
  if (ch === 'c') return /[hk]/.test(z) || a === 's' ? null : soft ? ['s'] : ['k']; if (ch === 'k') return a === 'c' || z === 'n' ? null : ['c']; if (ch === 's') return z === 'e' && !l[i + 2] ? ['c'] : null; if (ch === 'g') return soft ? ['j'] : null; if (ch === 'j') return ['g'];
  if (ch === 'm') return /[pb]/.test(z) ? ['n'] : null; if (ch === 'd') return z ? null : ['t']; if (ch === 't') return z ? null : ['d']; return ch === 'v' ? ['f'] : null;
}
/** Rude bits that a changed letter could make by accident. */
const RUDE = /cunt|fuck|fuk|shit|cock|kock|dick|dik|bitch|slut|puss|crap|piss|turd|wank|whor|hoar|rape|porn|semen|tits|boob|arse|damn|hell(?!o)|nig|fag|anus|cum|sex|bum|lust|nude|poop|peni|kill|coon|kok|fann|tard|ass$|ass |spic(?!y|e|i)/, rude = (s, own) => { const m = RUDE.exec(s.toLowerCase()); return !!m && !own.toLowerCase().includes(m[0]); };
const mixed = (a, rnd) => { const o = [...a]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)) % (i + 1); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const pick = (a, rnd) => a[Math.floor(rnd() * a.length) % a.length], flat = (s) => letters(s).join(''), wide = (parts) => parts.reduce((n, p) => n * (p.opts ? p.opts.length : 1), 1);
/** Other real words that one changed letter would make of a word of a unit: they are no wrong spellings to choose from. */
const REAL = new Set('had ran burrowed wart berk robber since exiting expansive sonny calibrate chow spurts pert cite bunk testy chop choking chocking captor hubby craze mantle bally warship masher sake treble devise marina perk begs bugs curd sop prise lightening barrow burrow rum spas aver wit coma destruction routed ships flare rate confidant dependant treat knack bawl disk hull lump carious crass fest hart ruck rack bug beg son peck cote gulf lest racked rant rend shill fun fen clack cluck chick dawn built moot strung pupped bald curve dunce fame nit fund kid lave lug lag gang pale pule bunt prey died greed hut damp lass cart curt stare tug mull cull cell massage flaw soled truce lice dense law ward wort sock sack thread hap fount mast lave herd causing modals choir pone sic perch wall will hydra directer hast warp flaw carly tell baring boring torning past post lift left farest litter letter live life lifely scare score ball bill bell shall shell sand send sent saler safe save batter botter butter park pork doll dull paster poster hung hang pegs vest vast black block bond band carry curry greating costumer customer spices tabled rocked saled luck lack modal model capper cupper copper presser rise tries most sours mussel causing torn warn worn wore ware were weer'.split(' ')), real = (s, own) => { const had = own.toLowerCase().split(/[ \-']/); return s.toLowerCase().split(/[ \-']/).some((w, i) => REAL.has(w) && w !== had[i]); };
const known = (parts) => { const all = parts.reduce((list, p) => (p.opts ? list.flatMap((s) => p.opts.map((o) => s + o)) : list.map((s) => s + p.fix)), ['']); return all.slice(1).every((s) => !ALSO_RIGHT.has(s.toLowerCase()) && !rude(s, all[0]) && !real(s, all[0])); };
/** 'l[i|y]b…' -> [{ fix: 'l' }, { opts: ['i', 'y'] }, …]: opts[0] is right. */
const cut = (t) => t.split(/(\[[^\]]+\])/).filter(Boolean).map((x) => (x[0] === '[' ? { opts: x.slice(1, -1).split('|') } : { fix: x }));
/** The pieces of a word for the twin keys: two or three places with two or three keys each (at least eight ways), or null when the word has too few traps. */
export function twinsOf(word, rnd = Math.random) {
  const low = word.toLowerCase(); if (TRAPS[low]) return cut(TRAPS[low]); const found = [];
  for (let i = 0; i < low.length;) {
    const token = /[a-z]*$/.exec(low.slice(0, i))[0].length + /^[a-z]*/.exec(low.slice(i))[0].length; let hit = GROUPS.find(([p]) => (p.endsWith('$') ? low.slice(i) === p.slice(0, -1) : low.startsWith(p, i))), len = hit ? hit[0].replace('$', '').length : 1, ch = low[i]; if (hit && hit[0] === 'ch') hit = i && VOWEL[low[i - 1]] ? ['ch', 'tch', 'sh'] : ['ch', 'sh', 'c'];
    if (token < 4) { i += len; continue; }
    if (hit && !(i === 0 && /^[aeiou]/.test(ch))) found.push({ i, len, k: 2 + hit.length + rnd(), opts: [low.slice(i, i + len), ...hit.slice(1)] }); else if (!hit && i > 0 && VOWEL[ch] && !(ch === 'e' && i === low.length - 1)) found.push({ i, len, k: rnd() * 2, opts: [ch, ...VOWEL[ch]] }); i += len;
  }
  found.sort((a, b) => b.k - a.k); const use = [];
  for (const f of found) { if (use.length >= (low.length > 7 ? 3 : 2) || use.some((u) => f.i < u.i + u.len + 1 && u.i < f.i + f.len + 1)) continue; if (known([{ fix: low.slice(0, f.i) }, { opts: f.opts }, { fix: low.slice(f.i + f.len) }])) use.push(f); }
  use.sort((a, b) => a.i - b.i); const parts = []; let at = 0; for (const u of use) { if (u.i > at) parts.push({ fix: low.slice(at, u.i) }); parts.push({ opts: u.opts }); at = u.i + u.len; } if (at < low.length) parts.push({ fix: low.slice(at) });
  return wide(parts) >= 8 && known(parts) ? parts : null;
}

// ---------------------------------------------------------------- the rusty word: real slips with the same number of letters; for other words one or two letters change by rule
const RUST_TEXT = 'library:libarry friendly:freindly receive:recieve furniture:furnitare restaurant:restaurent beautiful:beutaful museum:musuem calendar:calender science:sceince weight:wieght height:hieght ceiling:cieling badminton:badmintan character:charakter tournament:tournement separate:seperate independent:independant leisure_time:liesure_time species:speceis oxygen:oxigen schedule:shcedule assistant:assistent brilliant:brillient soldier:soldeir creature:creatrue quiet:queit building:biulding muscle:muslce climate:climite medicine:medecine patient:paitent tsunami:tsumani volcano:vulcano attendance:attendence semester:semister interrupt:interrapt earthquake:earthquaek wireless:wierless neighbour:nieghbour planet:planat vehicle:vehicel surgeon:surgoen necessary:necessery festival:festivel experience:experiance';
const RUST = Object.fromEntries(RUST_TEXT.split(' ').map((x) => x.replace(/_/g, ' ').split(':')).filter(([a, b]) => a.length === b.length && !ALSO_RIGHT.has(b)));
/** The word with one wrong letter, or two in a long word: { text, bad: [places among its letters] }, or null. */
/** Tries a few times: some changes would make another real word. */
export function rustOf(word, rnd = Math.random) { for (let i = 0; i < 8; i++) { const r = rustOnce(word, rnd); if (r) return r; } return null; }
function rustOnce(word, rnd) {
  const low = word.toLowerCase(), need = letters(low); if (need.length < 4) return null; const own = RUST[low]; if (own) return { text: own, bad: need.map((ch, i) => (letters(own)[i] === ch ? -1 : i)).filter((i) => i >= 0) };
  const can = need.map((ch, i) => i).filter((i) => i > 0 && near(need, i)), n = need.length >= 8 ? 2 : 1, first = need.findIndex((ch) => VOWEL[ch]), vowels = mixed(can.filter((i) => VOWEL[need[i]]), rnd).sort((a, b) => (a === first) - (b === first)), other = mixed(can.filter((i) => !VOWEL[need[i]]), rnd), use = [];
  for (const i of rnd() < 0.7 ? [...vowels, ...other] : [...other.slice(0, 1), ...vowels, ...other.slice(1)]) { if (use.length < n && use.every((j) => Math.abs(i - j) > 1)) use.push(i); } if (use.length < n) return null;
  const now = [...need]; for (const i of use) now[i] = pick(near(need, i), rnd); if (ALSO_RIGHT.has(now.join('')) || rude(now.join(''), need.join(''))) return null; let k = 0; const text = [...low].map((ch) => (/[ \-']/.test(ch) ? ch : now[k++])).join(''); return real(text, low) ? null : { text, bad: use.sort((a, b) => a - b) };
}

// ---------------------------------------------------------------- the family dials: 'unit:word | starts | roots | ends | sentence | meaning of the answer when it is another word of the family'
// The first piece of every dial is right, '-' is an empty piece. Only one of all the words the dials can make fits the sentence.
const FAMILY_TEXT = `g6_u01:activity|-,in,re|activ,active|ity,ly,ful|Drawing is my favourite ___ after lessons.
g6_u01:classmate|class,bath,home|-|mate,room,ground,work|She sits next to me at school. She is my ___.
g6_u01:playground|play,class,home|-|ground,mate,work,time|We run and jump in the ___ at break time.
g6_u01:notebook|note,hand,bed|-|book,bag,case,room|I write all the new words in my ___.
g6_u01:science|-,un|scient,science|ist,er,ly,ful|She wants to be a ___ and study the stars.|nhà khoa học
g6_u02:dishwasher|dish,bath,bed|wash,wosh|er,ing,ed|Put the dirty plates in the ___.
g6_u02:bathroom|bath,bed,class|-|room,mate,er,work|I wash my face in the ___.
g6_u02:bedroom|bed,bath,class|-|room,mate,er,work|I sleep in my ___.
g6_u02:cooker|-,un,re|cook,couk|er,ing,ful|Mum has bought a new ___. She is making soup on it.
g6_u03:friendly|-,un,dis|friend,frend|ly,less,ship,ful|Our new neighbour is very ___. He always smiles and says hello.
g6_u03:careful|-,un,re|care,car|ful,less,ly,er|Be ___ with that knife! It is very sharp.
g6_u03:creative|-,re,un|creat,create|ive,or,ion,ful|Nam always has new ideas. He is very ___.
g6_u03:sporty|-,un|sport,sporte|y,ful,less,er|She plays tennis, swims and runs. She is very ___.
g6_u03:funny|-,un|funn,fun|y,ful,less,er|The clown is so ___ that we all laugh.
g6_u03:hard-working|hard-,old-,un|work,werk|ing,er,ful|He studies every evening and never stops early. He is ___.
g6_u03:reliable|-,un|reli,rely|able,ful,ed,ly|You can always trust her. She is very ___.
g6_u03:patient|im,un,dis|patient,pashent|-,ly,ful|Don't be so ___! We must wait only two more minutes.|thiếu kiên nhẫn
g6_u04:noisy|-,un|nois,noise|y,ful,less,ly|I can't sleep. The street is too ___.
g6_u04:crowded|-,un|crowd,croud|ed,ing,ful,less|There are too many people here. The bus is ___.
g6_u04:famous|-,un|fam,fame|ous,ful,less,ly|Everybody knows this singer. She is ___.
g6_u04:peaceful|-,un|peace,piece|ful,less,ly,ed|There is no noise in the village. It is very ___.
g6_u04:sunny|-,un|sunn,sun|y,ful,less,ly|It is hot and ___ today, so take your hat.
g6_u04:beautiful|-,un|beauti,beauty|ful,less,ly,er|What a ___ picture! I can look at it all day.
g6_u04:exciting|-,un|excit,excite|ing,ed,ful,ly|The last minute of the match was very ___. Everybody stood up!
g6_u04:excited|-,un|excit,excite|ed,ing,ful,ly|My little brother is very ___ because we are going to the zoo.
g6_u04:convenient|in,un,dis|convenient,convinient|-,ly,ful|There is no bus here, so it is very ___ for us.|bất tiện
g6_u04:workshop|work,home,play|-|shop,day,ground,mate|He mends old bikes in a small ___ behind his house.
g6_u05:waterfall|water,rain,snow|-|fall,man,proof,drop|The river jumps down thirty metres at this ___.
g6_u05:waterproof|water,fire,sun|-|proof,fall,man,light|My jacket is ___, so I stay dry in the rain.
g6_u05:wonderful|-,un|wonder,wander|ful,less,ly,ed|Thank you for the party! We had a ___ time.
g6_u05:amazing|-,un|amaz,amaze|ing,ed,ful,ly|The view from the top of the mountain is ___!
g6_u05:popular|un,im,dis|popular,populer|-,ly,ful|Nobody likes this game. It is very ___.|không được ưa chuộng
g6_u05:backpack|back,hand,school|-|pack,mate,work,room|I carry my tent and my food in my ___.
g6_u05:explore|-,re,un|explor,explore|er,ing,ed,ful|He was the first ___ to reach the island.|nhà thám hiểm
g6_u06:decorate|-,un,re|decorat,decorate|ion,or,ing,ed|This red lantern is a nice ___ for Tet.|đồ trang trí
g6_u06:celebrate|-,un,re|celebrat,celebrate|ion,ing,ed,or|We had a big ___ when our team won the cup.|lễ ăn mừng
g6_u06:fireworks|fire,water,home|-|works,man,fall,proof|At midnight we watch the ___ in the sky.
g6_u07:educational|-,un,re|education,educate|al,ly,ful,er|This programme is ___: we learn something new every week.
g6_u07:instruction|in,con,de|struct,strukt|ion,or,ive,ed|Read every ___ before you start the machine.
g6_u07:viewer|-,un,dis|view,veiw|er,ing,ed|One ___ wrote a letter to the TV channel.
g6_u07:compete|-,un|competi,compete|tion,tor,ful,ed|Ten schools will join the singing ___.|cuộc thi
g6_u07:wildlife|wild,house,night|-|life,work,time,man|The film is about lions, elephants and other ___.
g6_u08:champion|-,un|champion,champian|ship,less,ful,ly|Our school won the football ___.|giải vô địch
g6_u08:equipment|-,re,un|equip,equipt|ment,ing,ed,ful|Bring your own ___: a racket and a pair of shoes.
g6_u08:exhausted|-,un|exhaust,exaust|ed,ing,ful,less|She ran for three hours, and now she is ___.
g6_u08:important|un,im,dis|important,importent|-,ly,ful|Forget about that. It is ___.|không quan trọng
g6_u08:competition|-,un|competi,compete|tor,tion,ful,ed|Every ___ in the race gets a number.|người thi đấu
g6_u08:cycle|-,re,un|cycl,cycle|ist,ful,ing,ed|A ___ must wear a helmet on the road.|người đi xe đạp
g6_u09:helpful|-,un|help,halp|ful,less,er,ly|The people there were very ___. They showed us the way.
g6_u09:sunrise|sun,star,bed|-|rise,set,flower,day|We got up at five to watch the ___ over the sea.
g6_u09:landmark|land,book,foot|-|mark,lord,print,shop|The old clock tower is the most famous ___ in our city.
g6_u09:postcard|post,credit,land|-|card,man,office,mark|She sent me a ___ with a picture of the beach.
g6_u09:perfect|-,im,un|perfect,perfact|ly,ion,ful,less|The new shoes fit me ___.|một cách hoàn hảo
g6_u09:tasty|-,dis,un|tast,taste|y,ful,less,ed|This soup is very ___. Can I have some more?
g6_u10:wireless|-,un|wire,wier|less,ful,ed,ly|This mouse is ___. It works without a cable.
g6_u10:housework|house,home,class|-|work,mate,shop,room|I help Mum with the ___: I clean the floor and wash the dishes.
g6_u10:location|-,re,dis|locat,locate|ion,ed,or,ful|This is a good ___ for a hotel, because it is near the beach.
g6_u10:village|-,un,re|villag,village|er,ful,less,ing|An old ___ showed us the way to the pagoda.|dân làng
g6_u10:move|-,re,un|move,mov|ment,ing,er,ed|Sit still! Don't make a sudden ___.|cử động
g6_u11:reusable|re,un,dis|us,uz|able,ful,ing,less|Don't throw this bottle away after one drink. It is ___.
g6_u11:recycle|re,un,dis|cycl,cycle|ed,ing,er,ful|This notebook is made of ___ paper.|được tái chế
g6_u11:healthy|-,un|health,heath|y,less,ly,er|Fruit and vegetables keep you strong and ___.
g6_u11:environment|-,un|environment,enviroment|al,ist,ful,ed|Plastic in the sea is an ___ problem.|thuộc về môi trường
g6_u11:encourage|en,dis,un|courage,curage|-,ful,less|My teachers ___ me, so I never give up.
g6_u11:waste|-,un|waste,wast|ful,less,ed,er|Turn off the tap! It is ___ to let the water run.|lãng phí
g6_u11:container|-,re,en|contain,contein|er,ed,ing,ful|Put the rest of the soup in a ___ with a lid.
g6_u11:bright|-,un|bright,brite|ly,en,ness,ful|The stars are shining ___ tonight.|sáng rực rỡ
g6_u12:useful|-,un,re|use,us|ful,less,ly,er|Keep this old box. It is still very ___.
g6_u12:broken|-,un|brok,break|en,ing,ed,er|I can't use my phone, because it is ___.
g6_u12:improve|-,un,dis|improve,improv|ment,ing,ed,er|Your English is much better now. What a great ___!|sự tiến bộ
g6_u12:understand|under,over,out|stand,stend|-,ing,er|Speak slowly, please. I don't ___.
g6_u12:weekend|week,day,mid|-|end,day,night,light|On Saturday and Sunday we rest. I love the ___.
g6_u12:tidy|un,im,dis|tidy,tydy|-,ly,ful|Your room is very ___. Please put your things away.|bừa bộn
g8_u01:relaxing|-,un|relax,relex|ing,ed,ful,er|Listening to soft music is very ___.
g8_u01:creativity|-,un,re|creativ,creative|ity,ly,er|Origami needs patience and ___.
g8_u01:snowboarding|snow,skate,sail|board,bord|ing,er,s|We went to the mountains in winter to try ___.
g8_u01:surprised|-,un|surpris,surprise|ed,ing,ful,ly|I was very ___ when I saw an elephant in our street.
g8_u01:dollhouse|doll,green,farm|-|house,work,room,ful|The little girl keeps her tiny tables and beds in a ___.
g8_u01:dislike|dis,un,im|like,lik|-,ly,ness|I ___ getting up early. I want to stay in bed.
g8_u02:enjoyable|-,un,re|enjoy,injoy|able,ment,ed,ful|We had a very ___ day at the farm.
g8_u02:hospitable|-,in,un|hospit,hospita|able,al,ful,ly|The people here are ___. They always ask us to stay for dinner.
g8_u02:unsociable|un,in,dis|soci,socy|able,ly,ful,ed|He is ___: he never talks to his neighbours.
g8_u02:lighthouse|light,green,farm|-|house,work,land,man|At night the ___ shows ships where the rocks are.
g8_u02:well-trained|well-,un,mis|train,tran|ed,ing,er|This dog does everything right. It is ___.
g8_u02:old-fashioned|old-,new-,un|fashion,fashon|ed,er,ing|Nobody wears hats like this now. They are ___.
g8_u02:security|-,in,un|secur,secure|ity,ly,ed,ful|There are cameras at the door for ___.
g8_u02:prevent|-,un|prevent,prevant|ion,ed,er,ful|Fire ___ is easier than fighting a big fire.|sự phòng ngừa
g8_u02:villager|-,un,re|villag,village|er,ful,less,ing|Every ___ here grows rice and keeps a few chickens.
g8_u03:stressful|-,un|stress,stres|ful,less,ed,ly|Exam week is very ___. I can't sleep well.
g8_u03:user-friendly|user-,un,dis|friend,frend|ly,ship,less|This website is ___: even my grandma can use it.
g8_u03:notification|-,re,un|notific,notify|ation,ing,ed|My phone shows a ___ when someone writes to me.
g8_u03:connect|-,dis,un|connect,conect|ion,ed,ing,or|The internet ___ is very slow today.|sự kết nối
g8_u03:discuss|-,un|discuss,discus|ion,ed,ing,er|We had a long ___ about the school trip.|cuộc thảo luận
g8_u03:mature|im,un,dis|mature,matur|-,ly,ness|He is fifteen, but he cried about a toy. That was very ___.|chưa chín chắn
g8_u03:prepare|-,un|prepar,prepare|ation,ed,ment,er|Good ___ helps you stay calm in a test.|sự chuẩn bị
g8_u03:upload|up,down,over|load,loud|-,ed,ing|Let me ___ my photos so that all my friends can see them.
g8_u03:update|up,out,mid|date,dait|-,ed,ing|Please ___ this game. You have the old one.
g8_u03:website|web,back,camp|-|site,side,ward,ful|You can find the news of our club on its ___.
g8_u04:traditional|-,un,re|tradition,tradicion|al,s,ful|Everyone wears ___ clothes at the festival.
g8_u04:highland|high,low,sea|-|land,side,food,way|It is always cool in this ___ village, far above the sea.
g8_u04:staircase|stair,book,suit|-|case,room,shop,mark|Our old ___ has twelve wooden steps.
g8_u04:farmhouse|farm,light,green|-|house,land,er,work|My uncle lives in a ___ with cows and ducks around it.
g8_u04:minority|-,re|minor,miner|ity,ly,s,ful|Only a small ___ of the class walks to school: five of thirty.
g8_u04:weave|-,un,re|weav,weave|er,ing,ed,ful|The ___ makes beautiful cloth by hand.|thợ dệt
g8_u04:overlook|over,under,out|look,luck|-,ed,ing|The windows of our house ___ the rice fields.
g8_u04:culture|-,un,re|cultur,culture|al,ness,ful,ly|We joined in many ___ activities, such as folk dances.|thuộc về văn hoá
g8_u04:waterwheel|water,fire,hand|-|wheel,fall,proof,bag|The river turns the big wooden ___.
g8_u05:celebrate|-,un,re|celebrat,celebrate|ion,ing,ed,or|After the harvest, the village has a ___ with drums and good food.|lễ kỷ niệm
g8_u05:contestant|con,pro,un|test,tast|ant,ed,ful,ing|Each ___ must cook rice in ten minutes.
g8_u05:strengthen|-,un,re|strength,strenght|en,ful,less,ly|Family dinners ___ the love between us.
g8_u05:tradition|-,un,re|tradi,trade|tion,tional,ful|Giving lucky money at Tet is an old ___.
g8_u05:coastal|-,un|coast,cost|al,er,ful,less|People in this ___ village catch fish every morning.
g8_u06:independent|in,un,dis|depend,depand|ent,ence,ing|She cooks, shops and pays for everything herself. She is very ___.
g8_u06:lifestyle|life,free,hair|-|style,boat,long,guard|Eating well is part of a healthy ___.
g8_u06:greeting|-,re,un|greet,great|ing,ed,er,ful|A bow is a polite ___ in Japan.
g8_u06:donate|-,un,re|donat,donate|ion,ed,or,ing|Thank you for your ___ of fifty books.|sự quyên góp
g8_u06:experience|-,in,un|experienc,experience|ed,ing,ful|She has taught for twenty years, so she is very ___.|có kinh nghiệm
g8_u07:renewable|re,un,in|new,knew|able,ed,ing,ly|The sun gives us ___ energy: it never runs out.
g8_u07:harmful|-,un|harm,ham|ful,less,ed,ly|Smoke is ___ to your body.
g8_u07:harm|-,un|harm,ham|less,ful,ed,ly|Don't be afraid of this little snake. It is ___.|vô hại
g8_u07:protection|-,un|protect,protact|ion,ive,ed,or|These old trees need our ___.
g8_u07:protect|-,un|protect,protact|ive,ion,ed,or|Wear ___ glasses when you cut wood.|để bảo vệ
g8_u07:littering|-,un|litter,liter|ing,ed,ful,less|The sign in the park says: No ___!
g8_u07:extinction|-,un|extinct,extint|ion,ly,ive,ful|We must save the tigers from ___.
g8_u07:serious|-,un|serious,serius|ly,ness,ful,er|She was ___ ill and had to stay in bed for a month.|một cách nghiêm trọng
g8_u07:participate|-,un|particip,participe|ant,ated,ation,ful|Every ___ in the race gets a T-shirt.|người tham gia
g8_u07:toxic|non-,dis,im|toxic,toxik|-,ly,ful|This paint is safe for babies because it is ___.|không độc
g8_u08:advertise|-,un|advertise,advertis|ment,ing,ed,er|I saw an ___ for this phone on TV.|mẩu quảng cáo
g8_u08:announcement|-,un,re|announce,anounce|ment,ing,ed,er|Listen! There is an ___ about our train.
g8_u08:assistant|-,un,re|assist,asist|ant,ed,ing,ful|Ask the shop ___ for a bigger size.
g8_u08:attract|-,un|attract,atract|ive,ion,ed,or|The shop window looks very ___ with all those lights.|hấp dẫn
g8_u08:excitement|-,un,re|excite,excit|ment,ing,ed,ful|The children jumped up and down with ___.
g8_u09:disaster|-,un|disastr,disaster|ous,ful,less,ly|The flood was ___ for the farmers: they lost all their rice.|gây thảm hoạ
g8_u09:erupt|-,dis,un|erupt,errupt|ion,ed,ing,or|People ran away before the ___ of the volcano.|sự phun trào
g8_u09:thunderstorm|thunder,snow,sand|-|storm,man,fall,light|There was a loud noise and lightning during the ___.
g8_u09:landslide|land,water,snow|-|slide,fall,mark,man|After days of rain, a ___ covered the mountain road with mud.
g8_u09:earthquake|earth,sea,land|-|quake,slide,mark,food|The ___ shook every house in the city for a minute.
g8_u09:strange|-,un|strang,strange|er,ly,ness,ful|Don't get into a car with a ___.|người lạ
g8_u09:suddenly|-,un|sudden,suden|ly,ness,ful,er|The lights ___ went out, and we could not see.
g8_u09:violently|-,non-,un|violent,voilent|ly,ness,er|The ground shook ___, and all the plates fell.
g8_u09:predict|un,dis,im|predict,predick|able,ion,ed,ly|The weather here is ___: sunny now and rainy in ten minutes.|khó đoán trước
g8_u09:warn|-,un,re|warn,worn|ing,ed,er,ful|The radio gave a ___ about the storm.|lời cảnh báo
g8_u10:communicate|-,un|communicat,communicate|ion,ed,or,ive|Email is a fast way of ___.|sự giao tiếp
g8_u10:instantly|-,un|instant,instent|ly,ness,ful,er|Press the button, and the machine stops ___.
g8_u10:smoothly|-,un|smooth,smoth|ly,er,ness,ful|The plane landed ___, and nobody was afraid.
g8_u10:connection|-,dis,un|connect,conect|ion,ed,ing,or|We lost the ___ in the middle of the video call.
g8_u10:thought|-,un|thought,though|ful,less,ly,ed|How ___ of you to remember my birthday!|chu đáo
g8_u10:smartwatch|smart,night,stop|-|watch,phone,light,card|I wear a ___ on my arm. It counts my steps and shows my messages.
g8_u10:adjust|-,un|adjust,ajust|able,ment,ed,er|The chair is ___: you can make it higher or lower.|điều chỉnh được
g8_u10:scholarship|-,un|scholar,skolar|ship,ly,less,ful|She won a ___, so she can study in Australia.
g8_u11:attendance|-,un|attend,atend|ance,ing,ed,ful|The teacher checks ___ at the start of every lesson.
g8_u11:discussion|-,un|discuss,discus|ion,ed,ing,er|Our group had a ___ about the new plan.
g8_u11:develop|-,un,re|develop,develope|ment,ed,ing,er|Sleep is important for the ___ of a child.|sự phát triển
g8_u11:effortless|-,un|effort,efort|less,ful,ly,ed|She runs very fast and never looks tired. It looks ___.
g8_u11:available|un,dis,im|avail,aveil|able,ing,ful|Sorry, that room is ___. Another family has it.|không có sẵn
g8_u11:invent|-,un,re|invent,envent|or,ion,ed,ing|Who was the ___ of the first telephone?|nhà phát minh
g8_u11:fingerprint|finger,foot,blue|-|print,ball,nail,step|The police found a ___ on the glass. It came from a left hand.
g8_u11:interact|inter,re,un|act,akt|ive,ion,or,ing|The lesson is very ___: we can touch the screen and answer.|có tính tương tác
g8_u11:scanner|-,un|scann,scan|er,ed,ing,ful|Put your finger on the ___, and the door will open.
g8_u11:application|-,re,un|applic,apply|ation,ing,ed|This ___ helps you learn new words on your phone.
g8_u11:motivate|-,un,de|motivat,motivate|ion,ed,ing,or|A small prize gives students more ___.|động lực
g8_u12:habitable|-,un,re|habit,habbit|able,ed,ful,ly|People could live on that planet. It is ___.
g8_u12:imaginary|-,un,re|imagin,imagine|ary,ing,er,ful|Dragons are ___ animals. They live only in stories.
g8_u12:possibility|-,im,un|possibil,possible|ity,ly,ful,less|Is there a ___ of life on another planet?
g8_u12:commander|-,un|command,comand|er,ed,ing,ful|The ___ told the soldiers to stop.
g8_u12:thrilling|-,un|thrill,thril|ing,ed,ful,less|The trip in the rocket was fast and ___.
g8_u12:fight|-,un|fight,fite|er,ing,ful,less|The brave ___ never ran away.|chiến binh
g8_u12:punish|-,un|punish,punnish|ment,ed,ing,ful|Cleaning the board for a week was his ___.|hình phạt
g7_u01:unusual|un,im,dis|usual,usuel|-,ly,ness|A blue dog? That is very ___!
g7_u01:valuable|-,un,dis|valu,value|able,ed,ful,less|This gold coin is very old and ___. Don't lose it!
g7_u02:healthy|-,un|health,heath|y,less,er,ly|Eat more fruit and stay ___.
g7_u03:homeless|home,house,care|-|less,ful,work,ing|They have no place to live. They are ___.
g7_u03:mountainous|-,un|mountain,montain|ous,ful,less,ly|The north is ___, so the roads go up and down.
g7_u03:teenager|-,un,pre|teenag,teenage|er,ing,ful|A boy of fifteen is a ___.
g7_u04:composer|-,un,de|compos,compose|er,ed,ing,ful|The ___ wrote a new song for the school.
g7_u04:perform|-,un,re|perform,preform|ance,er,ing,ed|The band gave a wonderful ___ last night.|buổi biểu diễn
g7_u06:gifted|-,un|gift,gif|ed,ful,less,ly|He could play the piano at four. He is a ___ child.
g7_u06:talented|-,un|talent,talant|ed,ful,less,ly|She sings, dances and paints very well. She is ___.
g7_u07:safety|-,un|safe,saf|ty,ly,ful,r|Wear a helmet for your own ___.
g7_u08:enjoyable|-,un,re|enjoy,injoy|able,ment,ed,ful|The film was funny and very ___.
g7_u08:confusing|-,un|confus,confuse|ing,ed,ion,ful|Ten people in this film have the same name. It is very ___.
g7_u08:frightening|-,un,re|frighten,frigten|ing,ed,er,ful|I closed my eyes in the most ___ part of the film.
g7_u08:director|-,in,re|direct,derect|or,ion,ly,ed|The ___ told the actors where to stand.
g7_u09:decoration|-,un,re|decorat,decorate|ion,or,ed,ing|This paper star is a pretty ___ for our Christmas tree.
g7_u10:renewable|re,un,in|new,knew|able,ed,ing,ly|Wind is a ___ kind of energy: it never runs out.
g7_u10:electricity|-,un|electric,elektric|ity,al,ful,ly|The lights went out because there was no ___.
g7_u10:overheat|over,under,out|heat,heet|-,ed,ing|Turn off the computer for an hour. It must not ___.
g7_u11:comfortable|-,un|comfort,confort|able,ly,ed,less|This chair is so soft and ___ that I fell asleep.
g7_u11:disappear|dis,im,un|appear,apear|-,ed,ing|The sun will soon ___ behind the mountain.
g7_u11:driverless|-,un,re|driver,drive|less,s,ing,ful|Nobody sits at the wheel of this ___ car.
g7_u11:eco-friendly|eco-,user-,un|friend,frend|ly,ship,less|Bikes make no smoke, so they are ___.
g7_u12:historic|-,pre,un|histor,history|ic,y,ian,ful|This ___ town is eight hundred years old.
g7_u12:culture|-,un,re|cultur,culture|al,ness,ful,ly|Theatres and museums are part of the ___ life of a city.|thuộc về văn hoá
g9_u01:electrician|-,un|electric,elektric|ian,ity,al,ful|The ___ came to mend our lights.
g9_u03:distraction|dis,at,sub|tract,track|ion,ing,ed,ive|I can't study well with my phone here. It is a ___.
g9_u03:additional|-,un|addition,adition|al,ly,s,ful|We need two ___ chairs, because two more people are coming.
g9_u05:confidence|-,over,un|confid,confide|ence,ent,ing,ful|Speak in front of the class to build your ___.
g9_u05:memorable|-,un|memor,memory|able,ise,ful,ial|Our trip to the island was ___. I will never forget it.
g9_u05:unpleasant|un,im,dis|pleas,please|ant,ful,ed,ure|There was an ___ smell in the kitchen.
g9_u05:embarrassing|-,un|embarrass,embarass|ing,ed,ment,ful|I called my teacher Mum. It was so ___!
g9_u06:popularity|-,un|popular,populer|ity,ly,ise,ful|Everybody plays this game now. Its ___ is growing.
g9_u06:dependent|-,in,un|depend,depand|ent,ence,ful,able|A baby is ___ on its parents.
g9_u07:sustainable|-,un|sustain,sustane|able,ed,ing,ful|Plant a new tree for every tree you cut. That is ___.
g9_u07:permission|-,un|permiss,permit|ion,ive,ed,ful|You need your parents' ___ to go on the trip.
g9_u08:world-famous|world-,un,re|fam,fame|ous,ed,ful|People from every country know this ___ bridge.
g9_u09:fluent|-,un|fluent,fluant|ly,ness,ful,er|She speaks three languages ___.|một cách trôi chảy
g9_u11:stylish|-,un,re|styl,style|ish,ist,ed,ing|What a ___ coat! You look like a film star.
g9_u11:wireless|-,un|wire,wier|less,ful,ed,ly|These headphones are ___, so I can walk around with them.
g9_u12:decisive|in,un,dis|decis,decide|ive,ion,ed|She can never choose. She is so ___.|hay do dự`;
export const FAMILY = Object.fromEntries(FAMILY_TEXT.split('\n').map((l) => { const [id, a, b, z, text, vi = ''] = l.split('|'), d = [a, b, z].map((x) => x.split(',').map((q) => (q === '-' ? '' : q))); return [id, { id, dials: d.filter((x) => x.some(Boolean)), answer: d.map((x) => x[0]).join(''), text, vi }]; }));

// ---------------------------------------------------------------- the riddles: 'unit | word:riddle | …'. A riddle never holds the word, and fits no other word of its unit.
const RIDDLE_TEXT = `g6_u01|uniform:You wear it at school so that everyone looks the same.|rubber:It is small and soft, and it makes pencil mistakes go away.|compass:It has two legs, but it can't walk. It draws round lines.|calculator:It never studies, but it always gives the right number.|library:It is full of stories, but everybody must be quiet here.|timetable:It tells you which lesson comes next.|homework:The teacher gives it to you, but you do it in your own room.|lunch:You eat it in the middle of the day.|history:This lesson is about the kings and the wars of long ago.|knock:You do this to a door before you go in.|biology:It means the study of all living things, from tiny plants to people.|classmate:You and this person have the same teacher in the same room.
g6_u02|aunt:She is your mother's sister.|cousin:He is your uncle's son.|fridge:It is always cold inside, even in summer. Milk loves it.|bowl:It is round and deep. You eat soup from it.|chopsticks:They are two thin brothers. They pick up your food together.|lamp:It stands next to your books and helps you read at night.|bedroom:You close your eyes here every night.|dishwasher:It cleans the plates, and your hands stay dry.|cap:You wear it on your head to keep the sun out of your eyes.|parents:They are your mother and your father.|kitchen:This room smells good before dinner.
g6_u03|glasses:They sit on your nose and help you see better.|shoulder:It is part of your body, between your neck and your arm.|magazine:A new one comes out every week, with pictures and stories.|supermarket:It is a big shop. You can buy food, soap and socks here.|violin:It has four strings, and you hold it under your chin.|patient:You are like this when you can wait and stay calm.|generous:You are like this when you love to give things to others.|curious:You are like this when you always ask why.|sandwich:It is cheese or meat between two pieces of bread.|shy:You are like this when you turn red and can't talk to new people.|curly:Your hair is like this when it is not straight.
g6_u04|museum:Old things live here behind glass. You can look, but you can't touch.|cinema:It is dark inside, and everybody looks at one big picture.|bank:People keep their money here.|cathedral:It is a very big and very important church.|gym:People run here, but they stay in the same place.|narrow:It is the opposite of wide.|heavy:It is the opposite of light. An elephant is like this.|cheap:It costs only a little money.|noisy:It is the opposite of quiet.|post office:You go here to send a letter.|seafood:Fish, crabs and shrimps are all this.|bus stop:You wait here at the side of the road for your ride to school.|suburb:It is part of the city, but it is far from the centre.|traffic:Hundreds of cars, buses and motorbikes on the road are this.
g6_u05|desert:It is very big, very dry and full of sand.|island:There is water on every side of it.|scissors:They have two sharp legs, and they cut paper.|cave:Bats sleep in this dark hole in the mountain.|plaster:You put it on your finger after a small cut.|candle:It is tall when it is young and short when it is old. It gives light.|waterfall:Water jumps down here and makes a lot of noise.|river:It has no legs, but it runs all day and all night to the sea.|picnic:You sit on the grass and eat your lunch outside.|forest:It has a thousand trees and no streets.|backpack:It rides on your back and carries your things.|boat:It carries people on the water.|sleeping bag:It is a warm bed that you can carry to your tent.
g6_u06|balloon:It is full of air. One small pin, and it is gone!|fireworks:They open like flowers in the night sky, with a loud noise.|peach blossom:These pink flowers come with Tet in the north.|lucky money:Children get it at Tet in a small red envelope.|wish:You make one before you blow out your birthday candles.|throw:You do this to a ball, and then your friend can catch it.|decorate:You do this when you put lights and stars on a tree.
g6_u07|dolphin:It lives in the sea and loves to jump, but it is not a fish.|pet:This animal lives in your house, and you feed it.|stadium:Thousands of people sit here and watch a match.|viewer:This person watches TV.|laugh:You do this when you hear something very funny.|theatre:Real actors play here in front of people, without a screen.|channel:You don't like it? Press a button and watch another one.|clip:It is a very short film. You can watch many on the internet.|wildlife:Lions, elephants and all animals of the forest are this.
g6_u08|goggles:They keep the water out of your eyes.|racket:You hold it in your hand and hit the ball with it.|chess:A king and a queen fight on a board of black and white.|volleyball:Two teams hit a ball over a high net with their hands.|badminton:You play this game over a net, but not with a ball.|marathon:It is a very long race of forty-two kilometres.|champion:This person wins the last match and takes the cup home.|gold medal:The winner wears it on a ribbon and smiles.|golf:You hit a small white ball into a small hole in the grass.|karate:It comes from Japan. You fight with your hands and feet.|cycle:You do this on two wheels.|exhausted:You feel like this at the end of a very long race.
g6_u09|bell:It rings when the lesson is over.|helmet:It is a hard hat. You wear it on a motorbike.|postcard:It travels in the post, with a picture on one side.|shell:It was the home of a small sea animal. Now it lies on the sand.|sunrise:It is the first light of a new day.|cub:It is a baby lion.|bark:A dog does this when a stranger comes.|night market:You can shop here after dark.|tower:It is tall and thin, and you can see the whole city from the top.|present:It has pretty paper outside and a surprise inside.|pagoda:Monks live in this old building.|harbour:Ships come here to rest after a long trip.|street food:You buy it on the road and eat it with your hands.
g6_u10|moon:Sometimes it is round and sometimes it is thin, and it shines at night.|robot:It works all day and never gets hungry or tired.|helicopter:It has a big fan on its head, and it can fly.|roof:It is the hat of your house.|iron:It is hot and flat, and it makes your shirt smooth.|ocean:Whales live here, and you can't see the other side.|pond:It is small and wet. Ducks and frogs love it.|planet:The Earth is one, and Mars is one, too.|party:There is a cake with candles, and all your friends come.|electric fan:On hot days it turns and turns and gives you wind.|smart clock:It wakes you up, and it can talk to your phone, too.|send:You do this with an email when it is ready.
g6_u11|umbrella:It goes up when the rain comes down.|onion:You are not sad, but you cry when you cut it.|goldfish:It is orange, and it swims round and round in a bowl.|cough:You do this loudly when you have a cold.|poem:It has short lines, and it often sounds like a song.|glass:You can look through it, but you can't walk through it.|shirt:It has two arms, but no hands.|breeze:It is a soft and gentle wind.|tiny:It is the opposite of huge.|wrap:You do this with paper before you give a present.|shopping bag:You carry it home from the market, full of food.
g6_u12|factory:People and machines make cars or shoes in this big building.|ceiling:It is over your head in every room, but it is not the roof.|height:It tells you how tall you are.|weight:It tells you how heavy you are.|speed:It tells you how fast a car goes.|weekend:These two days without school come every week.|broken:The cup fell on the floor, and now it is like this.|repair:You do this when your bike does not work.|space station:People live and work in it, high above the Earth.|laboratory:Scientists do tests in this room.|tidy:Your room is like this when every book is in its place.
g8_u01|brain:It is in your head, and it never stops thinking.|bracelet:A ring goes on your finger. This goes on your arm.|origami:You need only paper for this art, no scissors and no glue.|knit:You do this with wool to make a hat or a scarf.|recipe:It tells you how to make a cake, step by step.|resort:People stay here on holiday, near a beach or in the mountains.|snowboarding:You stand on one board and go down a white mountain.|fold:You do this to a letter before you put it in an envelope.|cruel:A person who hurts animals is like this.|fishing net:It is full of holes, but it can hold a hundred fish.|dollhouse:It has tiny rooms and tiny beds, and no real person can live in it.|muscle:It gets bigger when you lift heavy things.|comedy:It is a film that makes you laugh.|surprised:Your mouth opens and your eyes get big when you are like this.
g8_u02|lighthouse:It stands on the coast and shows ships the way at night.|orchard:Fruit trees grow here in long lines.|ferry:It is a boat that carries cars and people across a river.|canal:It looks like a river, but people made it.|cattle:Cows are this, and chickens are not.|poultry:Chickens, ducks and geese are all this.|pond:It is much smaller than a lake. Ducks swim on it.|fly a kite:You need wind and a long string for this game.|vast:It means very, very big. The sky and the sea are like this.|old-fashioned:Grandpa's hat is like this. Nobody wears one today.|paddy field:Rice grows here with its feet in the water.|crime:The police try to stop it.|feed pigs:A farmer does this when he brings them their breakfast.
g8_u03|website:It has a home page, but nobody sleeps there.|bully:This person hurts smaller children and laughs.|peer:This person is as old as you are.|midterm test:It comes some weeks before the big exam, and you need a pen.|pressure:You feel it when everyone wants you to be the best.|log out:You do this when you leave a website.|mature:You are like this when you think and act like an adult.|account:You need a name and a password to open it.|notification:A small message jumps up on your phone and tells you some news.|chess club:Its members meet to play with kings and queens on a board.|music club:Its members meet to sing and to play the piano.|sports club:Its members meet to run, swim and play football.
g8_u04|gong:It is round and made of metal. Hit it, and everyone can hear it.|staircase:It goes up and it goes down, but it never moves.|stilt house:This home stands on long legs above the ground.|farmhouse:This home has cows and chickens for neighbours.|costume:You wear it for a play or a festival.|weave:You do this when you make cloth by hand.|waterwheel:The river turns it round and round all day.|bamboo flute:You blow into it and move your fingers over its holes.|tree house:You climb up to this home, and birds are your neighbours.|wooden statue:It looks like a person, but it was once a tree.|livestock:Pigs, cows and sheep on a farm are all this.|folk dance:People move together to old village music.|sticky rice:This white food holds together well, so you can eat it with your fingers.
g8_u05|lantern:It is a light that you can carry in your hand.|monk:He lives in a pagoda and has no hair.|ancestor:This person of your family lived long before you.|lucky money:It comes at Tet in a red envelope.|boat race:The fastest team on the river wins it.|row:You do this to move a boat with your arms.|kumquat tree:It has many small orange fruits, and people buy it for Tet.|martial arts:Karate is one of them. You learn to fight without a sword.|contestant:This person wants to win the game show.|refuse:You do this when you say no.|gather:People do this when they all come together in one place.|table manners:Don't talk with food in your mouth! These are rules for dinner time.
g8_u06|igloo:It is a house, but it is made of snow.|lay eggs:Chickens do this, and cows don't.|habit:You do it every day, and you don't even think about it.|curry:This yellow dish is hot and comes from India.|hug each other:You and your friend do this with both arms, because you are so happy to meet.|shake hands:Two people hold out their right arms and do this when they meet.|bow:You bend your body to say hello in this way.|algebra:In this kind of maths, letters stand for numbers.|musher:This person sits on a sledge, and dogs pull it.|donate:You do this when you give your old books to a poor school.|study online:You do this when your classroom is on a screen.|carve:You do this with a knife to make a statue from wood.|unique:There is only one like it in the whole world.
g8_u07|campfire:You sit round it at night and tell stories, and it keeps you warm.|coral:It looks like a colourful stone garden under the sea.|oxygen:You can't see it, but you can't live without it.|conical hat:It keeps the sun and the rain off a farmer's head.|forest fire:It eats thousands of trees in one day.|national park:Nobody may cut trees in this big green place, and visitors love it.|plastic bags:Shops give them to you for five minutes, but they stay for hundreds of years.|turn off:You do this to the lights when you leave the room.|habitat:The forest is this for a tiger, and the sea is this for a whale.|resident:This person lives in that street or in that town.|campsite:You can put up your tent here.
g8_u08|price tag:It hangs on a new shirt and tells you how much it costs.|shopaholic:This person can't walk past a shop without buying something.|credit card:It is thin and small, and you can pay with it.|bargain:You do this when you ask for a lower price.|change:It is the small money that comes back to you after you pay.|documentary:It is a film about real people or real animals.|savings:This is the money that you keep for later.|shopping mall:It has a hundred shops under one roof.|online shop:You can buy things here, but you can't walk in.|on sale:The shoes cost half as much this week, because they are like this.|wander:You do this when you walk around with no plan.|spicy:Food is like this when it burns in your mouth.|schedule:It is a plan that says what you do and when.|florist shop:You can buy flowers for Mum here.
g8_u09|tsunami:It is a giant wave that comes after the ground moves under the sea.|drought:It is a long time without rain.|flood:After a week of rain, the river comes into your kitchen.|tornado:It is a wind that turns round and round and can lift a car.|lightning:It is a bright light in the sky before the thunder.|mud:It is wet earth, and pigs love it.|earthquake:The ground shakes, and you hide under a table.|landslide:Part of the mountain comes down after heavy rain.|whistle:You blow it, and everyone can hear you.|liquid:Water, milk and oil are all this.|victim:This person was hurt in the storm.|warn:You do this when you shout, "Be careful!"|predict:You do this when you say what will happen tomorrow.|huge:It is a short word for very, very big.
g8_u10|emoji:It is a tiny yellow face, and it shows how you feel.|battery:Your phone goes to sleep when this is empty.|forehead:It is the part of your face above your eyes.|button:Press it, and the machine starts.|webcam:It sits on top of your screen and looks at you.|interrupt:You do this when you talk before the other person stops.|telephone:It has a long wire, it stands on Grandma's table, and it rings.|scholarship:It is money for a very good student who wants to study.|smartwatch:It sits on your arm, tells the time and counts your steps.|video call:You talk to one friend far away and see her face.|zoom in:You do this when you want to see a small thing bigger on the screen.|zoom out:You do this when you want to see the whole map, not just one street.|voice message:You talk now, and your friend listens later.|absentee:This person isn't in class today.
g8_u11|fingerprint:Everybody has ten of them, and no two are the same.|headmaster:He is the most important person in the school.|screen:You look at it when you watch a film.|semester:The school year has two of them.|epidemic:Many people in one city are ill at the same time.|borrow:You do this when you take a book from the library.|invent:You do this when you make something that nobody has made before.|contact lens:It sits in your eye and helps you see.|truancy:It means not going to school without a good reason.|cheating:It means looking at your friend's answers in a test.|online class:Your teacher and your friends are all in little boxes on a screen.|promise:When you make this, you must do what you said.|complain:You do this when your soup is cold and you tell the waiter.
g8_u12|rocket:It carries people into space, and it leaves with a lot of fire.|crater:It is a big round hole on the Moon.|solar system:The sun is in the middle, and eight planets go round it.|soldier:This person fights for the country.|solid:Ice is like this, but water is not.|break down:Old cars often do this on a long trip.|imaginary:Dragons are like this. They live only in stories.|outer space:It is dark and silent, and it begins far above our heads.|atmosphere:It is the air around our planet.|commander:This person tells the soldiers what to do.|creature:An ant is one, and a whale is one, too.|flow:Rivers do this all day and all night.|punish:A teacher does this to a student who broke a rule.
g7_u01|glue:It holds two pieces of paper together.|cardboard:Boxes are made of this thick paper.|jogging:It is slow running that keeps you healthy.|horse riding:You sit on an animal, and it does the running.|yoga:You move slowly, stand on one leg and feel calm.
g7_u02|sunburn:Your skin is red because you stayed on the beach too long.|lip balm:You put it on your mouth in cold, dry weather.|tofu:This soft white food is made from beans.|vitamin:C is one, and you get it from oranges.|virus:It is too small to see, and it makes you ill.|indoors:You stay here when it rains.
g7_u03|board game:You need a table and some friends for it, but no computer.|teenager:This person is older than twelve and younger than twenty.|orphanage:Children without parents live here.|volunteer:This person helps others and does not ask for money.|nursing home:Old people live here, and nurses look after them.
g7_u04|puppet:It dances and talks, but a hand is inside it.|anthem:Everyone stands up when they hear this song.|portrait:It is a picture of a person's face.|composer:This person writes music.|concert:A band plays, and a thousand people listen.|sculpture:An artist makes it from stone, not from paint.
g7_u05|lemonade:It is cold and sweet. You make it from lemons, sugar and water.|omelette:You break two eggs into a hot pan to make this.|salt:It is white like sugar, but it is not sweet.|flour:It is white and soft, and bread is made from it.|eel:It is long like a snake, but it is a fish.|noodles:They are long and thin, and they swim in your soup.|toast:It was soft bread, and now it is hot and brown.|pork:This meat comes from a pig.|beef:This meat comes from a cow.
g7_u06|projector:It throws a big picture onto the wall.|laboratory:Students do science tests in this room.|entrance exam:You must pass it before you can start at the new school.|share:You do this when you give half of your cake to a friend.
g7_u07|pavement:People walk on it, and cars don't.|seat belt:It holds you in your chair when the car stops suddenly.|traffic jam:There are hundreds of cars, and none of them can move.|pedestrian:This person goes on foot.|handlebars:You hold them when you ride a bike.|plane:It has wings and two hundred seats.
g7_u08|director:This person tells the actors what to do.|twin:She has the same face and the same birthday as her sister.|poster:It hangs on the cinema wall and shows you the new film.|wizard:He has a tall hat, and he can do magic.|horror film:You watch it with the lights on, because you are afraid.
g7_u09|candy:It is sweet, and it is bad for your teeth.|parade:People in costumes walk down the street with music.|feast:It is a very big meal with a lot of guests.|carve:You do this with a knife to make a face from wood.|symbol:A heart is this for love.
g7_u10|light bulb:It is made of glass, and it shines when you press a button.|tap:You turn it, and water comes out.|solar:Energy from the sun is like this.|replace:You do this when you take out the old one and put in a new one.
g7_u11|autopilot:It flies the plane when the pilot drinks his coffee.|pedal:You push it with your foot to move your bike.|disappear:The sun does this every evening.|teleporter:You step into it here, and you step out of it in another city.
g7_u12|penguin:It is a bird in a black coat, and it can't fly.|castle:A king lived here behind thick stone walls.|sunset:The sky turns red, and the day ends.|tattoo:It is a picture on your skin, and you can't wash it off.
g9_u01|firefighter:This person runs into a burning house to help people.|electrician:You call this person when all your lights go out.|suburb:It is part of the city, but it is far from the centre.|pottery:Old cups and bowls made of earth and fire are this.
g9_u02|rush hour:Everyone drives home now, and nobody can move fast.|leftover:You did not finish your dinner, so this is your lunch tomorrow.|tram:It looks like a bus, but it stays on its rails in the street.|itchy:Your skin feels like this after a mosquito finds you.
g9_u03|counsellor:You can tell this person about your problems at school.|anxiety:You feel this when you worry too much.
g9_u04|barefoot:You walk like this when you have no shoes on.|monument:People built it so that nobody forgets a hero.|takeaway:You buy this meal in a restaurant, but you eat it at home.|anniversary:Every year on this day, Mum and Dad remember their wedding.
g9_u05|seabed:It is the floor under all the fish and ships.|coral reef:Thousands of small fish live in this colourful wall under the sea.|campus:Students study, eat and play in this part of the university.|flora:All the plants of a place together have this name.|fauna:All the animals of a place together have this name.
g9_u06|monk:He lives in a pagoda and has no hair.|dye:You do this when you make your hair pink.|take notes:You do this with a pen when the teacher speaks.
g9_u07|peak:It is the top of a mountain.|coral:It looks like a colourful stone garden under the sea.|paradise:It is a perfect place, and everybody there is happy.|annual:A festival is like this when it comes once a year.
g9_u08|graveyard:Everyone here sleeps, and nobody wakes up.|brochure:It is thin and full of photos, and it tries to sell you a holiday.|homestay:You sleep in a family's house on your trip and eat with them.|loft:It is the room under the roof.|holidaymaker:This person is on a beach and not at work.
g9_u09|bilingual:You are like this when you speak two languages well.|immigrant:This person came from another country to live here.|vocabulary:It gets bigger with every new word that you learn.|translate:You do this when you say the same thing in another language.|copy:You do this when you write the same words again.
g9_u10|orbit:The Earth does this round the sun every year.|food chain:The grass feeds the rabbit, and the rabbit feeds the fox. All this has a name.|droppings:Birds leave them on your clean car.|grassland:Lions live here. It is wide and green, and it has few trees.
g9_u11|touchscreen:You use your finger on it, so you need no mouse.|leaflet:Somebody gives you this paper in the street. It tells you about a new shop.|self-portrait:An artist looks in the mirror and paints this.|e-reader:It is as thin as one book, but a thousand books are in it.
g9_u12|surgeon:This doctor works with a very small knife while you sleep.|cashier:You give this person your money in the shop.|mechanic:Your car does not work? Take it to this person.|sew:You do this when a button falls off your shirt.`;
export const RIDDLES = Object.fromEntries(RIDDLE_TEXT.split('\n').flatMap((l) => { const [unit, ...rest] = l.split('|'); return rest.map((x) => { const i = x.indexOf(':'); return [`${unit}:${x.slice(0, i)}`, x.slice(i + 1)]; }); }));
/** Words that sound like another word, or that nobody can type from hearing: no sound lock. (The voice is American: aunt sounds like ant.) */
const SOUNDS_LIKE = new Set('aunt flour plane sail peak pole mean steel sew sauce source feat feature dye hall board right fair bay weight row bow herd tail flat bury pier waste wrap wear knock pedal muscle ceiling capital theatre board peer lane which weather float iron goal live find coral vital tap band loft rock suite canal court minor seem metal mail cross suck taught guest bored cymbal symbol council check-out e-reader hi-tech diy ufo 3d wear must-see kilt cap cub cup pop pet tip pick bank bowl dim fit fat'.split(' '));

/** The same row of chances every time, so that the answer of has() does not change. */
const steady = () => { let s = 7; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
/** Can this kind of lock be made for the card? */
export function has(kind, card, voice = false) {
  const word = String(card.word || ''), low = word.toLowerCase(), id = String(card.id || '').toLowerCase(); if (!spellable(word)) return kind === 'tiles';
  if (kind === 'twins') return !!twinsOf(low, steady()); if (kind === 'sound') return !!voice && !SOUNDS_LIKE.has(low); if (kind === 'rust') return !!rustOf(low, steady()); if (kind === 'family') return !!FAMILY[id]; if (kind === 'riddle') return !!RIDDLES[id]; return true;
}

// ---------------------------------------------------------------- which lock? profile.mini.lv.chest = { top: rank, pts: [clean locks in each rank], n: locks opened, last: kind, met: { kind: how often }, was: { card id: kind } }
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x), count = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
/** What the save knows about chests, always complete: { rank, clean, n, last, met, was }. A child who knew many words before there were ranks starts at rank 2. */
export function rankOf(profile) {
  const st = lvOf(profile, 'chest', KINDS.length), own = isObj(profile) && isObj(profile.mini) && isObj(profile.mini.lv) && isObj(profile.mini.lv.chest), words = isObj(profile) && isObj(profile.words) ? Object.values(profile.words) : [];
  const old = !own && words.filter((w) => w && w.right > 0).length >= KNOWN_START, rank = old ? Math.max(2, st.top) : st.top, met = {}, was = {};
  if (isObj(st.met)) for (const k of KINDS) if (count(st.met[k])) met[k] = count(st.met[k]); if (isObj(st.was)) for (const [id, k] of Object.entries(st.was).slice(-40)) if (KINDS.includes(k)) was[id] = k;
  return { st, rank, clean: Math.min(RANK_UP, st.pts[rank - 1]), n: count(st.n), last: KINDS.includes(st.last) ? st.last : '', met, was };
}
/** How well a word is known (profile.words, core/review.js): 0 new, 1 met, 2 known, 3 known for days. */
export function knows(profile, id) { const w = isObj(profile) && isObj(profile.words) ? profile.words[id] : null; if (!w || !(w.right > 0)) return 0; const box = count(w.box); return box <= 1 ? 1 : box <= 3 ? 2 : 3; }
// From which kind to which kind, by how well the word is known. Most words of a chest are due, so they are only "met" (box 0 or 1): from rank 4 they leave the
// letter plates, from rank 5 they may have every kind (measured: before, one lock of a hundred was a riddle).
const band = (k0, rank) => (k0 === 0 ? [1, rank > 3 ? 3 : 2] : k0 === 1 ? [rank > 3 ? 2 : 1, rank > 4 ? 6 : 4] : k0 === 2 ? [2, 6] : [3, 6]);
/** How often a kind is taken. Only one word in three has a riddle, one in five a family: those locks come often when they can. */
const WEIGHT = [1, 1.4, 1.6, 1.8, 4, 5];
/** The kinds a rank has. Without an English voice there is no sound lock, so the rusty word comes in its place and nobody waits for nothing. */
export const kindsOf = (rank, voice) => KINDS.slice(0, voice || rank < 3 ? rank : rank + 1).filter((k) => voice || k !== 'sound');
/** The kind of lock for this card. */
export function pickKind(card, profile, voice = false, rnd = Math.random) {
  const r = rankOf(profile), k0 = knows(profile, card.id), [low, high] = band(k0, r.rank), can = kindsOf(r.rank, voice).filter((k) => KINDS.indexOf(k) < high && has(k, card, voice)), fit = can.filter((k) => KINDS.indexOf(k) >= low - 1);
  let pool = fit.filter((k) => k !== r.last); if (!pool.length) pool = can.filter((k) => k !== r.last); if (!pool.length) pool = can.length ? can : ['tiles'];
  const other = pool.filter((k) => k !== r.was[card.id]); if (other.length) pool = other; const w = pool.map((k) => (r.met[k] ? WEIGHT[KINDS.indexOf(k)] : 8)); let x = rnd() * w.reduce((a, b) => a + b, 0);      // a kind that is new comes soon
  for (let i = 0; i < pool.length; i++) { x -= w[i]; if (x < 0) return pool[i]; } return pool[pool.length - 1];
}
/** After a chest is open (main.js calls it with the result of the board): counts the clean lock, remembers the kind; '' or one line when a new kind is reached. */
export function opened(profile, res) {
  if (!isObj(profile) || !isObj(res) || !KINDS.includes(res.kind)) return ''; const r = rankOf(profile), st = r.st; st.top = r.rank; st.n = r.n + 1; st.last = res.kind; st.met = { ...r.met, [res.kind]: (r.met[res.kind] || 0) + 1 };
  const id = res.card && typeof res.card.id === 'string' ? res.card.id : ''; delete r.was[id]; st.was = Object.fromEntries([...Object.entries(r.was), ...(id ? [[id, res.kind]] : [])].slice(-40));
  let line = ''; if (res.wrong === 0) { const i = r.rank - 1; st.pts[i] = Math.min(RANK_UP, st.pts[i] + 1); if (st.pts[i] >= RANK_UP && r.rank < KINDS.length) { st.top = r.rank + 1; const was = kindsOf(r.rank, res.voice), now = kindsOf(st.top, res.voice).find((k) => !was.includes(k));
    line = `Lên bậc ${st.top}! ${now ? `Từ nay có loại khoá mới: ${LEVELS[KINDS.indexOf(now)].vi}.` : 'Con đã gặp đủ các loại khoá.'}${st.top === 3 && !res.voice ? ' Bật Đọc to thì có thêm Khoá nghe.' : ''}`; } }
  if (!isObj(profile.mini)) profile.mini = { stars: [], best: {} }; if (!isObj(profile.mini.lv)) profile.mini.lv = {}; profile.mini.lv.chest = st; return line;
}

// ---------------------------------------------------------------- the locks. L = makeLock(…); typeLetter, pickKey, tapPlate, turn, pull, clue change it and answer { r, line }:
// r: 'ok' | 'done' | 'wrong' | 'free' (the free first mistake) | 'reset' (the dragon woke up and helped) | 'none' (nothing happened, costs nothing)
const TILE_MAX = 14, DECOY = { a: 'e', e: 'i', i: 'y', o: 'u', u: 'o', y: 'i', c: 'k', k: 'c', s: 'z', g: 'j', f: 'v', v: 'f', t: 'd', d: 't', m: 'n', n: 'm', b: 'p', p: 'b', l: 'r', r: 'l' };
/** kind: one of KINDS. o: { voice, first: the child meets this kind for the first time, hard: 0-3 how well she knows the word }. */
export function makeLock(kind, card, rnd = Math.random, { first = false, hard = 1 } = {}) {
  const word = String(card.word), low = word.toLowerCase(), need = letters(word), L = { kind, card, word, need, pins: PINS, wrong: 0, clues: 0, free: first && kind !== 'tiles' ? 1 : 0, woken: false, typed: '', tried: new Set(), done: false, vi: ['tiles', 'twins', 'rust'].includes(kind), glow: false };
  if (kind === 'twins') {
    let t = null; for (let i = 0; i < 9 && !t; i++) t = twinsOf(low, rnd); if (!t) return makeLock('tiles', card, rnd, { hard }); let n = 0;
    L.parts = t.map((p) => (p.opts ? { opts: mixed(p.opts, rnd), right: p.opts[0], out: [], got: false, hole: n++ } : { fix: p.fix })); L.holes = L.parts.filter((p) => p.opts); L.at = 0; L.sel = -1; L.pi = 0; L.fk = 0; L.buf = '';
  } else if (kind === 'rust') { let t = null; for (let i = 0; i < 9 && !t; i++) t = rustOf(low, rnd); if (!t) return makeLock('tiles', card, rnd, { hard }); L.now = letters(t.text); L.bad = t.bad; L.fixed = []; L.fine = []; L.cur = 0; L.sel = -1; L.run = 0; }
  else if (kind === 'family') {
    const f = FAMILY[String(card.id).toLowerCase()]; if (!f) return makeLock('tiles', card, rnd, { hard }); L.family = f; L.answer = f.answer; L.cur = 0; L.buf = ''; L.last = ''; L.dials = f.dials.map((d) => { const opts = mixed(d, rnd); return { opts, a: opts.indexOf(d[0]), i: 0, locked: opts.length < 2, know: false }; });
    for (const d of L.dials) if (!d.locked) d.i = (d.a + 1 + Math.floor(rnd() * (d.opts.length - 1))) % d.opts.length; const start = dialWord(L); L.last = start;
  } else if (kind === 'riddle') { L.riddle = RIDDLES[String(card.id).toLowerCase()] || ''; if (!L.riddle) return makeLock('tiles', card, rnd, { hard }); }
  else if (kind === 'tiles') {
    const more = mixed([...new Set(need.map((ch) => DECOY[ch]).filter((ch) => ch && !need.includes(ch)))], rnd).slice(0, Math.min(hard > 1 ? 3 : 2, TILE_MAX - need.length)); while (more.length < 2) { const ch = 'abcdefghijklmnopqrstuvwxyz'[Math.floor(rnd() * 26) % 26]; if (!need.includes(ch) && !more.includes(ch)) more.push(ch); }
    L.tiles = mixed([...need, ...more], rnd).map((ch) => ({ ch, used: false, off: false }));
  }
  return L;
}
const NONE = { r: 'none', line: '' };
/** A pin breaks. */
function miss(L, line, clue = false) {
  L.said = line; if (!clue && L.free > 0) { L.free -= 1; return { r: 'free', line: L.kind === 'family' ? line : 'The first mistake is free. Look again!' }; }
  L.wrong += 1; L.pins -= 1; if (L.pins > 0) return { r: 'wrong', line }; L.pins = PINS; L.woken = true; L.glow = true; help(L); help(L); return { r: 'reset', line: 'You woke me up! Here is some help. Now let me sleep.' };
}
/** The dragon does one step of the work. */
function help(L) {
  if (L.done) return; if (L.kind === 'twins') { const p = L.holes[L.at]; if (L.holes.length - L.at > 1) solve(L, p); else for (const o of p.opts) if (o !== p.right && !p.out.includes(o)) { p.out.push(o); break; } return; }
  if (L.kind === 'rust') { const i = L.bad.find((b) => !L.fixed.includes(b)); if (L.sel === i) { L.glow = true; return; } L.sel = i; L.cur = i; L.tried.clear(); return; }
  if (L.kind === 'family') { L.vi = true; const d = L.dials.find((x) => !x.locked && x !== L.dials.filter((q) => !q.locked).at(-1)) || null; if (d) { d.i = d.a; d.locked = true; L.cur = L.dials.findIndex((x) => !x.locked); } else for (const x of L.dials) x.know = true; return; }
  if (L.typed.length < L.need.length - 1) place(L);
}
/** The next letter goes to its place (tiles, sound, riddle). */
function place(L) { const ch = L.need[L.typed.length]; L.typed += ch; L.tried.clear(); if (L.tiles) { const t = L.tiles.find((x) => !x.used && x.ch === ch); if (t) t.used = true; for (const x of L.tiles) x.off = false; } if (L.typed.length >= L.need.length) L.done = true; }
const good = (L) => ({ r: L.done ? 'done' : 'ok', line: '' }), CRACK = ['Crack! I heard that.', 'Not that one. Shh!', 'Wrong! Let me sleep.', 'No, no. Try again.'];
/** One letter: from the keyboard, a plate or the letter board. Works in every kind of lock. */
export function typeLetter(L, ch, tile = -1) {
  ch = String(ch).toLowerCase(); if (L.done || !/^[a-z]$/.test(ch)) return NONE; if (L.kind === 'twins') return typeTwins(L, ch); if (L.kind === 'rust') return typeRust(L, ch); if (L.kind === 'family') return typeFamily(L, ch);
  if (tile >= 0 && (!L.tiles || !L.tiles[tile] || L.tiles[tile].used)) return NONE; if (L.tried.has(ch)) return NONE; const want = L.need[L.typed.length];
  if (ch === want) { if (L.tiles && tile >= 0) L.tiles[tile].used = true; if (L.tiles && tile >= 0) { L.typed += ch; L.tried.clear(); for (const x of L.tiles) x.off = false; if (L.typed.length >= L.need.length) L.done = true; } else place(L); return good(L); }
  L.tried.add(ch); if (L.tiles) for (const x of L.tiles) if (x.ch === ch && !x.used) x.off = true; const out = miss(L, CRACK[L.wrong % CRACK.length]); if (out.r === 'wrong' && L.kind !== 'tiles' && !L.vi) { L.vi = true; out.line = 'Crack! Read the Vietnamese word now.'; } return out;
}
// ---- the twin keys
function solve(L, p) { p.got = true; L.at += 1; L.sel = -1; L.buf = ''; L.pi = L.parts.indexOf(p) + 1; L.fk = 0; if (L.at >= L.holes.length) L.done = true; }
/** Wrong keys of the traps that make another good English word: the dragon says so. */
const OTHER = new Set('quite dessert since exiting mussel presser spices causing'.split(' '));
/** Puts key i into the hole that is open. */
export function pickKey(L, i) {
  if (L.done || L.kind !== 'twins') return NONE; const p = L.holes[L.at], o = p.opts[i]; if (o === undefined || p.out.includes(o)) return NONE; L.buf = '';
  if (o === p.right) { solve(L, p); return good(L); } p.out.push(o); L.sel = -1; return miss(L, OTHER.has(L.parts.map((q) => q.fix || (q === p ? o : q.right)).join('')) ? 'That makes another word! Read the meaning.' : `"${tryWord(L, o)}"? That is not how we write it.`);
}
/** The word as it would look with this key, up to the first letters behind it. */
const tryWord = (L, o) => { const p = L.holes[L.at]; let s = ''; for (const q of L.parts) { if (q.fix) s += q.fix; else if (q.got) s += q.right; else if (q === p) s += o; else { s += '…'; } } return s; };
function typeTwins(L, ch) {
  const p = L.holes[L.at], k = L.parts.indexOf(p), fix = L.pi < k ? letters(L.parts[L.pi].fix) : []; if (!L.buf && fix[L.fk] === ch) { L.fk += 1; if (L.fk >= fix.length) { L.pi = k; L.fk = 0; } return { r: 'ok', line: '' }; }
  const can = p.opts.filter((o) => !p.out.includes(o)), b = L.buf + ch, hit = can.filter((o) => o.startsWith(b));
  if (hit.length) { L.buf = b; L.pi = k; L.fk = 0; return hit.length === 1 && hit[0] === b ? pickKey(L, p.opts.indexOf(b)) : { r: 'ok', line: '' }; }
  if (L.buf && can.includes(L.buf)) { const before = L.at, out = pickKey(L, p.opts.indexOf(L.buf)); if (out.r === 'ok' && L.at > before) { const more = typeTwins(L, ch); return more.r === 'none' ? out : more; } return out; }
  L.buf = can.some((o) => o.startsWith(ch)) ? ch : ''; return NONE;
}
/** Enter: the letters that were typed for this hole are the whole piece ("l", not "ll"). */
export function enterKey(L) { if (L.kind !== 'twins' || L.done) return NONE; const p = L.holes[L.at], i = L.buf ? p.opts.indexOf(L.buf) : L.sel; return i >= 0 ? pickKey(L, i) : NONE; }
// ---- the rusty word
/** This letter is the rusty one. */
export function tapPlate(L, i) {
  if (L.done || L.kind !== 'rust' || i < 0 || i >= L.need.length || L.fixed.includes(i) || L.fine.includes(i) || L.sel === i) return NONE; L.cur = i; if (L.sel >= 0) return { r: 'none', line: 'First put this letter right.' }; L.run = 0;
  if (L.bad.includes(i)) { L.sel = i; L.tried.clear(); return { r: 'ok', line: 'Yes, that is rust! Which letter was here?' }; } L.fine.push(i); return miss(L, `The letter "${L.now[i]}" is fine. Look for another one.`);
}
function typeRust(L, ch) {
  const i = L.sel >= 0 ? L.sel : L.cur, want = L.need[i]; if (i >= L.need.length) return NONE;
  if (ch === want) { if (L.bad.includes(i) && !L.fixed.includes(i)) { L.fixed.push(i); L.now[i] = want; } if (L.sel < 0) L.run += 1; L.sel = -1; L.tried.clear(); L.cur = i + 1; if (L.fixed.length >= L.bad.length) L.done = true; else if (L.cur >= L.need.length) { L.cur = 0; L.run = 0; } return good(L); }
  if (L.sel < 0 && L.run < 2) return { r: 'none', line: 'First find the letter that is wrong.' }; if (L.tried.has(ch)) return NONE; L.tried.add(ch); if (L.sel < 0 && L.bad.includes(i)) { const out = miss(L, `Not "${ch}". But yes, this letter is rusty!`); if (!L.done && L.sel < 0 && out.r !== 'reset') L.sel = i; return out; } return miss(L, `Not "${ch}". ${CRACK[L.wrong % CRACK.length]}`);
}
// ---- the family dials
export function dialWord(L, over = null) { return L.dials.map((d, k) => d.opts[over ? over[k] : d.i]).join(''); }
/** Dial k one step up or down. */
export function turn(L, k, step) { if (L.done || L.kind !== 'family') return NONE; const d = L.dials[k]; if (!d || d.locked) return NONE; L.cur = k; L.buf = ''; const n = d.opts.length; d.i = (d.i + step + n) % n; return { r: 'ok', line: '' }; }
const END_SAYS = { less: '"-less" means "without".', ful: '"-ful" means "full of".', ly: '"-ly" tells us how somebody does it.', er: '"-er" is a person or a thing.', or: '"-or" is a person or a thing.', ness: '"-ness" makes the name of a feeling.', ed: '"-ed" is for the past, or for how I feel.', ing: '"-ing" is for something that goes on.', ion: '"-ion" makes a noun.', able: '"-able" means "we can do it".', ive: '"-ive" tells us what it is like.', ment: '"-ment" makes a noun.' }, START_SAYS = { un: '"un-" means "not".', dis: '"dis-" means "not".', im: '"im-" means "not".', in: '"in-" often means "not".', re: '"re-" means "again".' };
/** Tries the word on the dials. */
export function pull(L) {
  if (L.done || L.kind !== 'family') return NONE; const w = dialWord(L); if (L.dials.every((d) => d.i === d.a) || w === L.answer) { L.done = true; return good(L); } if (w === L.last) return { r: 'none', line: 'Turn a dial first.' }; L.last = w; L.tries = (L.tries || 0) + 1;
  const n = L.dials.length, end = L.dials[n - 1], start = L.dials[0], a = end.opts[end.i].replace('-', ''), b = start.opts[start.i].replace('-', ''), why = end.i !== end.a && END_SAYS[a] ? END_SAYS[a] : start.i !== start.a && START_SAYS[b] ? START_SAYS[b] : n > 2 && L.dials[1].i !== L.dials[1].a ? 'Look at the spelling in the middle.' : 'Read the sentence again.';
  if (L.tries >= 2) for (const d of L.dials) if (d.i === d.a) d.know = true; return miss(L, `Not "${w}". ${why}`);
}
function typeFamily(L, ch) {
  const free = L.dials.map((d) => (d.locked ? [d.i] : d.opts.map((_, i) => i))), all = free.reduce((list, q) => list.flatMap((x) => q.map((i) => [...x, i])), [[]]).map((over) => ({ over, s: letters(dialWord(L, over)).join('') })), fit = (b) => all.filter((x) => x.s.startsWith(b));
  let b = L.buf + ch, hit = fit(b); if (!hit.length) { b = ch; hit = fit(b); } if (!hit.length) { L.buf = ''; return NONE; } L.buf = b; const best = hit.reduce((p, q) => (q.s.length < p.s.length ? q : p)); L.dials.forEach((d, k) => { d.i = best.over[k]; }); return best.s === b && hit.length === 1 ? pull(L) : { r: 'ok', line: '' };
}
// ---- the clue of the dragon: always one pin
/** What the next clue would give, '' when there is none left. */
export const clueNext = (L) => (L.done ? '' : !L.vi ? 'vi' : L.kind === 'twins' ? (L.holes[L.at].out.length < L.holes[L.at].opts.length - 1 ? 'key' : '') : L.kind === 'rust' ? (L.sel < 0 ? 'place' : L.glow ? '' : 'glow') : L.kind === 'family' ? (L.dials.filter((d) => !d.locked).length > 1 ? 'dial' : '') : L.typed.length < L.need.length - 1 ? 'letter' : '');
export function clue(L) {
  const k = clueNext(L); if (!k) return { r: 'none', line: 'You can do the rest!' }; L.clues += 1; let line = '';
  if (k === 'vi') { L.vi = true; line = 'Read the Vietnamese word. Good night!'; } else if (k === 'key') { const p = L.holes[L.at], bad = p.opts.find((o) => o !== p.right && !p.out.includes(o)); p.out.push(bad); line = `It is not "${bad}". Good night!`; }
  else if (k === 'place') { L.sel = L.bad.find((b) => !L.fixed.includes(b)); L.cur = L.sel; L.tried.clear(); line = 'The rust is here. Good night!'; } else if (k === 'glow') { L.glow = true; line = `It was "${L.need[L.sel]}". Good night!`; }
  else if (k === 'dial') { help(L); line = 'One dial is right now. Good night!'; } else { line = `The next letter is "${L.need[L.typed.length]}". Good night!`; place(L); }
  const out = miss(L, line, true); return out.r === 'reset' ? out : { r: 'clue', line };
}
/** The letter that the letter board and the plates may show shining: after the dragon has helped, the way out is always clear. */
export const shining = (L) => (!L.glow || L.done ? '' : L.kind === 'rust' ? (L.sel >= 0 ? L.need[L.sel] : '') : L.kind === 'tiles' || L.kind === 'sound' || L.kind === 'riddle' ? L.need[L.typed.length] : '');
/** The result for main.js: the fields of the old lock and the kind. */
export function result(L, voice = false) { return { id: 'chest', card: L.card, wrong: L.wrong, ...chestReward(L.wrong), text: `The chest is open: "${L.kind === 'family' ? L.answer : L.word}"!`, kind: L.kind, voice: !!voice }; }
/** What sat in the chest: a small joke, another one each time (by the number of chests opened). thing: a name of ui/art/kit.js. */
export const FINDS = [['cat', 'The cat found this chest before us!'], ['crown', 'This crown is too big for me!'], ['teapot', 'Who hides a teapot in a chest?'], ['frog', 'Sorry, frog! We did not see you.'], ['cake', 'A cake! I hope it is not very old.'], ['umbrella', 'Good. Now it can rain!'], ['fish', 'A fish? But there is no water here!'], ['trophy', 'It says: first prize for sleeping.'], ['rabbit', 'The rabbit was looking for its hat.'], ['clock', 'So that is where the time goes!'], ['carrot', 'A gold carrot? No, just a carrot.'], ['owl', 'Please close the lid. I am reading.'], ['toyballoon', 'It flew up and said goodbye!'], ['snowman', 'How can he stay so cold in here?'], ['book', 'A book! That is the best gold.'], ['dog', 'Good dog! Did you guard our gold?']];
/** For tests/deep_print.mjs: riddles, families and traps of a grade without their answers. level: 1-6, the kind. */
export function sample(level, grade, rnd = Math.random) {
  const kind = KINDS[level - 1], mine = (o) => mixed(Object.keys(o).filter((id) => id.startsWith(`g${grade}_`)), rnd).slice(0, 12);
  if (kind === 'riddle') return mine(RIDDLES).map((id) => ({ id, ask: `${RIDDLES[id]} (${letters(id.split(':')[1]).length} letters)`, answer: id.split(':')[1] }));
  if (kind === 'family') return mine(FAMILY).map((id) => ({ id, ask: `${FAMILY[id].text}  ${FAMILY[id].dials.map((d) => mixed(d, rnd).map((x) => x || '-').join(' / ')).join('  +  ')}`, answer: FAMILY[id].answer }));
  return Object.keys(TRAPS).slice(0, 12).map((w) => ({ id: w, ask: (kind === 'rust' ? (rustOf(w, rnd) || {}).text : twinsOf(w, rnd).map((p) => p.fix || `[${mixed(p.opts, rnd).join(' / ')}]`).join('')) || '-', answer: w }));
}
