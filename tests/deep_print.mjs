// Prints tasks of a deeper mini game WITHOUT the answers, for somebody else to solve (plan 3, "facts, sentences and maps are read by a second person").
//   node tests/deep_print.mjs shroom 2 8 5       game, level, grade, seed (the answers come at the end, after a line of ====)
// The game must export sample(level, grade, rnd) => [{ id, ask, answer }] from core/deep/<id>.js.
import { DEEP } from '../src/core/deep/index.js';
import { prng } from './deep_help.mjs';
const [id = 'shroom', level = 1, grade = 6, seed = 1] = process.argv.slice(2), m = DEEP[id];
if (!m || !m.sample) { console.log(m ? `${id} has no sample(level, grade, rnd) yet` : 'games: ' + Object.keys(DEEP).join(' ')); process.exit(1); }
const list = m.sample(+level, +grade, prng(+seed)); list.forEach((x, i) => console.log(`${i + 1}. [${x.id}] ${x.ask}\n`)); console.log('===='); list.forEach((x, i) => console.log(`${i + 1}. ${x.answer}`));
