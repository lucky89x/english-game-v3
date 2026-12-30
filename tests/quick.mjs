// Quick browser checks (3–5 min) for small changes: node tests/quick.mjs [--only boot,combat,unit,owl,exam,arcade,map2,harbor,extras,forest,bag,shop,intro,admin,voice,world,lands,residents,sam,oldwords,friends,touch,home,review1,eyes,own,levels,broken,arrow,jobs,done] [--lands desert,sky]
// Each group sets up the state it needs through the debug API, so groups run on their own. The full story
// (Chapter I, bridge, forest quest, reload) stays in tests/e2e.mjs, run once per batch of changes.
import { serve, open } from './shot.mjs';
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null;
let failed = 0;
// (27/11) Kit and Mai walk up to a new child to say hello and then E is theirs: the checks here were written before them, so the friends stay where they are (__eq.friendsStay)
const check = (ok, name) => { if (!ok) failed++; console.log((ok ? 'PASS: ' : 'FAIL: ') + name); };
const { server, url } = await serve(); const { browser, page, logs } = await open(url);
const ev = (f, a) => page.evaluate(f, a), wait = (ms) => page.waitForTimeout(ms);
const answerGate = async () => {          // the three words asked before Candy Match and the Kart Race (18/11)
  for (let k = 0; k < 40 && await page.isVisible('#dialog') && !(await page.evaluate(() => __eq.arcade.open)); k++) {
    if (await page.isVisible('#dialog .opts')) {
      const i = await page.evaluate(async () => { const en = document.querySelector('#dialog .en').textContent;
        if (en.includes('___')) { const G = await import('./src/core/grammar.js'), g = Object.values(G.GRAMMAR).flat().find((x) => x.q === en); return __eq.ui.options.indexOf(g.options[g.a]); }      // (24/11) a verb form in a sentence
        const m = /What does "(.+)" mean/.exec(en), cards = [...__eq.chests.api.cards(), ...Object.keys(__eq.profile.words).map(__eq.cardOf).filter(Boolean)]; return __eq.ui.options.indexOf(cards.find((x) => x.word === m[1]).vi); });
      await page.keyboard.press('Digit' + (i + 1)); await new Promise((r) => setTimeout(r, 260));
    } else { await page.keyboard.press('KeyE'); await new Promise((r) => setTimeout(r, 220)); }
  }
};
const passCards = async () => { for (let k = 0; k < 8 && await page.isVisible('#dialog .card-w'); k++) { await page.keyboard.press('KeyE'); await wait(220); } };   // "new word" cards come before a question
const closeDialogs = async () => { for (let k = 0; k < 14 && await page.isVisible('#dialog'); k++) { await page.keyboard.press('KeyE'); await wait(180); } };
/** (25/12, turn 155) Out of a board as a child does it: Escape closes the card of the idea, then asks, then leaves. */
const leaveBoard = async () => { for (let k = 0; k < 4 && await ev(() => __eq.arcade.open); k++) { await page.waitForFunction(() => !__eq.arcade.veil || __eq.arcade.now() - __eq.arcade.veilAt > 0.7); await page.keyboard.press('Escape'); await wait(300); } check(await ev(() => !__eq.arcade.open), 'Escape leaves the board'); };
const run = async (name, fn) => { if (only && !only.includes(name)) return; const t = Date.now(); await fn(); console.log(`  [${name}] ${((Date.now() - t) / 1000).toFixed(0)} s`); };
const buildNow = async () => { for (let n = 0; n < 12; n++) { const d = await ev(() => { const inp = __eq.ui.input; if (!inp || inp.kind !== 'build' || inp.picked.length >= inp.tiles.length) return -1; const want = inp.answer[inp.picked.length], left = inp.tiles.map((t, j) => (t.used ? -1 : j)).filter((j) => j >= 0); return left.findIndex((j) => inp.tiles[j].t === want); }); if (d < 0) break; await page.keyboard.press('Digit' + (d + 1)); } };      // (13/12, turn 116) puts the pieces of the sentence on screen in their right order (Digit keys)

await page.click('#mnew'); await page.fill('#mname', 'Quick'); await page.click('[data-g="8"]'); await page.click('#mgo');
await page.waitForFunction(() => __eq.started, null, { timeout: 600000 }); await page.evaluate(() => { __eq.voiceDisable(true); __eq.friendsStay = true; });      // headless Chromium has no speech service: the reading check is tested in its own group
await ev(() => { const p = __eq.profile; p.flags.forest_open = true; p.flags.bridge_fixed = true; p.stats.hp = 9999; __eq.wild.mobs.forEach((m) => { if (!m.boss) { m.dead = 999; m.g.visible = false; } }); __eq.refresh(); });

await run('boot', async () => {
  check(await ev(() => __eq.errors.length === 0 && __eq.region === 'village'), 'Boot: no script errors, grade 8 profile in the village');
  check(!(await page.isVisible('#gu')) && await page.isVisible('#gopen'), 'Settings folded into a ⚙ button');
  await page.click('#gopen'); check(!(await page.$('#gu')), 'The ⚙ panel no longer has a parent Unit picker (the unit follows the map)'); await page.click('#gclose');
  const k0 = await ev(() => { __eq.teleport(0, 12); return { x: __eq.player.pos.x, z: __eq.player.pos.z }; }); await wait(400);
  await ev(() => { for (let i = 0; i < 30; i++) setTimeout(() => { dispatchEvent(new KeyboardEvent('keydown', { key: 'ư' })); dispatchEvent(new KeyboardEvent('keyup', { key: 'ư' })); }, i * 40); }); await wait(3000);
  try { await page.waitForFunction((k) => Math.hypot(__eq.player.pos.x - k.x, __eq.player.pos.z - k.z) > 0.8, k0, { timeout: 20000 }); } catch (e) { /* the check below reports it */ }      // (24/11) a slow software renderer needs a while: the bigger village draws more
  check(await ev((k) => Math.hypot(__eq.player.pos.x - k.x, __eq.player.pos.z - k.z) > 0.8, k0), 'Vietnamese input method on: "ư" from the W key still walks');
  check(await ev(() => __eq.friends.every((f) => f.npc.actions.Idle && f.npc.actions.Talk)), 'Lily, Rose and Anna play Ngọc\'s shared clips (K3)');
  // (22/12) Basil and Henrik share the model files of Tom and Ben: they had taken their bodies, and Tom and Ben could be talked to but not seen
  { const twice = await ev(() => { const all = [['Tom', __eq.tom], ['Sam', __eq.sam], ['Ben', __eq.ben], ...__eq.friends.map((f) => [f.who, f.npc]), ...__eq.buddies.map((b) => [b.who, b.npc])], seen = new Map([[__eq.player.root, 'the hero']]), out = []; for (const [n, a] of all) { if (seen.has(a.root)) out.push(n + ' = ' + seen.get(a.root)); seen.set(a.root, n); } return out; }); check(twice.length === 0, 'Every villager has a body of their own [' + twice.join(', ') + ']'); }
  { const back = await ev(() => [...__eq.friends.map((f) => [f.who + ' ' + (f.region || 'village'), f.npc.root]), ...__eq.buddies.map((b) => [b.who, b.npc.root]), ...__eq.mini.hosts.map((h) => [h.s.id, h.root])].filter(([, r]) => Math.abs(r.rotation.x) + Math.abs(r.rotation.z) > 0.01).map(([n]) => n)); check(back.length === 0, 'Villagers, owls and game hosts stand facing the way they were set, not turned round [' + back.join(', ') + ']'); }
  for (const who of ['tom', 'sam', 'ben']) { const s = await ev(async (who) => { const a = __eq[who]; __eq.teleport(a.x + 2, a.z + 1.5); const see = () => { let n = 0; a.root.traverse((o) => { if (!o.isMesh || o.userData.outline) return; let q = o; while (q && q.visible && q !== __eq.scene) q = q.parent; if (q && q === __eq.scene) n += 1; }); return n; }; let last = 0; for (let i = 0; i < 6; i++) { await new Promise((ok) => requestAnimationFrame(ok)); last = see(); } return { n: last, d: Math.hypot(__eq.player.pos.x - a.x, __eq.player.pos.z - a.z) }; }, who); check(s.n > 0 && s.d < 10, `${who} can be seen by the hero standing beside him [${s.n} meshes, ${s.d.toFixed(1)} m]`); }
  await ev(() => { const a = __eq.friends.find((f) => f.who === 'Anna').npc; __eq.teleport(a.x + 1.5, a.z + 1.5); }); await wait(1200);
  check(await ev(() => { const a = __eq.friends.find((f) => f.who === 'Anna').npc; let moved = false; a.root.traverse((o) => { if (o.isBone && /spine|chest/i.test(o.name) && Math.abs(o.quaternion.x) + Math.abs(o.quaternion.z) > 1e-4) moved = true; }); return moved; }), 'Anna\'s bones move (idle animation runs)');
});

await run('combat', async () => {
  await ev(() => { __eq.profile.stats.level = 3; }); await wait(400);
  check(await ev(() => !__eq.wild.bosses[0].g.visible), 'Slime King sleeps below level 4 (24/11: it wakes one level under the village cap of 5)');
  await ev(() => { __eq.profile.stats.level = 4; }); await wait(400);
  check(await ev(() => __eq.wild.bosses[0].g.visible && !__eq.wild.bosses[1].g.visible), 'Level 4: Slime King awake, the Ancient Golem (forest boss) is not in the village');
  // (29/12) the swap to the Blender models threw the level tags away (and hid the bodies of sleeping monsters); the old line here ended in "|| true"
  await page.waitForFunction(() => __eq.wild.mobs.some((m) => m.region === 'village' && m.mixer), null, { timeout: 600000 }); await wait(400);
  check(await ev(() => __eq.wild.mobs.filter((m) => m.region === 'village' && !m.boss).every((m) => m.lvTag && m.lvTag.parent === m.g)), 'monsters keep their level tag once the Blender models came in');
  await ev(() => { const m = __eq.wild.bosses[0]; m.hp = m.def.hp * 0.752; __eq.wild.cool = 0; __eq.teleport(m.x, m.z - 2.8); __eq.player.yaw = 0; __eq.profile.stats.hp = 9999; }); await wait(250);
  await page.keyboard.press('KeyJ'); await wait(400);
  check(await ev(() => __eq.wild.bosses[0].shieldOn), 'The Slime King raises a word shield');
  await ev(() => { const m = __eq.wild.bosses[0]; __eq.teleport(m.x, m.z - 2.8); }); await wait(300);
  check((await page.textContent('#prompt')).includes('Vua Slime'), 'Prompt names the Slime King');
  await page.keyboard.press('KeyE'); await wait(350); await passCards();
  const qi = await ev(() => { const vi = document.querySelector('#dialog .vi').textContent; const card = __eq.chests.api.cards().find((c) => vi.includes('"' + c.vi + '"')); return __eq.ui.options.indexOf(card.word); });
  check((await page.textContent('#dialog')).includes('Slime King'), 'The shield question is asked by the king');
  await page.keyboard.press('Digit' + (qi + 1)); await wait(400);
  check(await ev(() => !__eq.wild.bosses[0].shieldOn && __eq.wild.bosses[0].broken === 1), 'Right word breaks the shield');
  await ev(() => { const m = __eq.wild.bosses[0]; m.broken = 3; m.hp = 3; __eq.wild.cool = 0; __eq.teleport(m.x, m.z - 2.8); __eq.player.yaw = 0; }); await wait(250);
  await page.keyboard.press('KeyJ'); await wait(500);
  check(await ev(() => __eq.profile.flags.boss1 && !__eq.profile.flags.map2) && (await page.textContent('#dialog')).includes('Slime King'), 'Slime King beaten: flag saved, the sea still closed (needs level 5 and the owl review)');
  await closeDialogs();
  await ev(() => { __eq.profile.stats.level = 5; __eq.profile.gates = { 5: true }; __eq.refresh(); }); await wait(300);
  check(await ev(() => __eq.profile.flags.map2) && (await page.textContent('#dialog')).includes('Biển cả'), 'Level 5 with the king beaten and the owl review passed: Map 2 (the sea) opens');
  await closeDialogs(); await wait(800);
  check(await ev(() => __eq.chests.api.cards().every((c) => c.id.startsWith('g8_u01:')) && __eq.chests.api.cards().length > 0), 'Words follow the map (24/11): still in the village, so still Unit 1 although Map 2 is open');
  // (20/11) magic skills: T opens the skill book, a learnt spell goes to slot 1, key 1 casts it on a slime (energy spent, element ring)
  await ev(() => { delete __eq.profile.flags.boss1; __eq.profile.flags.map2 = false; }); await closeDialogs();
  await page.keyboard.press('KeyT'); await wait(400);
  check(await page.isVisible('#skillbook') && (await page.textContent('#skillbook')).includes('Flame Slash'), 'T opens the skill book: choose one of the four elements (21/11)');
  await ev(() => { __eq.ui.confirmOk = true; }); page.once('dialog', (d) => d.accept());
  await page.click('#skillbook [data-a="el"][data-v="fire"]'); await wait(300);
  check(await ev(() => __eq.profile.magic.el === 'fire' && __eq.profile.magic.ranks.flame_slash === 1 && __eq.profile.magic.bar[0] === 'flame_slash'), 'Choosing Fire learns Flame Slash (melee) into slot 1');
  await page.keyboard.press('Escape'); await wait(300);
  const sl = await ev(() => { const W = __eq.wild, m = W.mobs.find((x) => x.kind === 'slime'); m.dead = 0; m.g.visible = true; m.hp = m.def.hp; m.x = m.home.x; m.z = m.home.z; __eq.teleport(m.x, m.z - 1.6); __eq.player.yaw = 0; m.stun = 3; return { i: W.mobs.indexOf(m), hp: m.hp }; }); await wait(600);
  const mp0 = await ev(() => __eq.profile.magic.mp);
  await page.keyboard.press('Digit1'); await wait(500);
  check(await ev((s) => { const m = __eq.wild.mobs[s.i]; return m.dead || m.hp < s.hp; }, sl) && await ev((v) => __eq.profile.magic.mp < v, mp0), 'Key 1 casts Flame Slash: the slime is hurt, energy is spent');
  check(await ev((s) => { const m = __eq.wild.mobs[s.i]; return m.dead || (m.burn && m.mark && m.mark.el === 'fire'); }, sl), 'The slime burns and carries the fire mark');
});

await run('unit', async () => {      // (24/11) the unit follows the map; the parent's picker is gone; the switch-player button works
  await page.click('#gopen');
  check(!(await page.isVisible('#gu')) && await page.isVisible('#gsw'), 'Settings: no unit picker any more, the switch-player button is there');
  await page.click('#gclose');
  check(await ev(() => __eq.profile.region === 'village' && __eq.chests.api.cards().every((c) => c.id.startsWith('g8_u01:'))), 'In the village the words are Unit 1 of the registered grade');
  await ev(() => { __eq.profile.flags.map2 = true; return __eq.enterRegion('harbor'); }); await wait(800);
  check(await ev(() => __eq.profile.region === 'harbor' && __eq.chests.api.cards().length > 0 && __eq.chests.api.cards().every((c) => c.id.startsWith('g8_u02:'))), 'In the harbor (Map 2) the words are Unit 2');
  await ev(() => __eq.enterRegion('village')); await wait(800);
  check(await ev(() => __eq.chests.api.cards().every((c) => c.id.startsWith('g8_u01:'))), 'Back in the village: Unit 1 again');
  await page.click('#gopen'); await page.click('#gsw'); await wait(500);
  check(await page.isVisible('#menucard [data-profile]'), 'The switch-player button opens the player list');
  await page.click('#menucard [data-profile]'); await page.waitForFunction(() => __eq.started, null, { timeout: 120000 }); await wait(500);
});

await run('owl', async () => {
  await ev(() => { const p = __eq.profile; delete p.unitPick; p.flags.map2 = false; p.stats.level = 15; p.gates = { 5: true, 10: true }; }); await ev(() => __eq.refresh());
  await closeDialogs(); await wait(1000);
  await ev(() => __eq.teleport(2.9, 15.6)); await wait(450);
  await page.keyboard.press('KeyE'); await wait(250);
  { const t = await page.textContent('#dialog'), okG = t.includes('ngữ pháp'); check(okG, 'Gate 15 announces grammar questions'); if (!okG) console.log('  owl said:', JSON.stringify(t.slice(0, 200)), JSON.stringify(await ev(() => ({ grade: __eq.profile.grade, name: __eq.profile.name, region: __eq.profile.region, land: __eq.region, level: __eq.profile.stats.level, gates: __eq.profile.gates, card: (__eq.chests.api.cards()[0] || {}).id, pos: [__eq.player.pos.x, __eq.player.pos.z] })))); }
  await page.keyboard.press('KeyE'); await wait(300);
  let grammar = 0; const seenQ = [];
  let built = 0;
  for (let n = 0; n < 7; n++) {
    await passCards();
    if (await ev(() => !!(__eq.ui.input && __eq.ui.input.kind === 'build'))) {      // (13/12, turn 116, A3) the last grammar question of the gate is a sentence to put in order
      const b0 = await ev(() => document.querySelector('#dialog .en').textContent); await buildNow(); await wait(200); await page.keyboard.press('Enter'); grammar += 1; built += 1; seenQ.push('build: ' + b0);
      await page.waitForFunction(() => !__eq.ui.input, null, { timeout: 20000 }).catch(() => {}); await wait(300); continue;
    }
    const pick = await ev(async () => {
      const en = document.querySelector('#dialog .en').textContent, vi = ((document.querySelector('#dialog .vi') || {}).textContent || '').trim(), cards = [...__eq.chests.api.cards(), ...Object.keys(__eq.profile.words).map(__eq.cardOf).filter(Boolean)], m = /"(.+)" mean/.exec(en);
      if (en.includes('___')) { const G = await import('./src/core/grammar.js'); const g = [...Object.entries(G.GRAMMAR).filter(([k]) => k.startsWith('g8_')).flatMap(([, l]) => l)].find((x) => x.q === en); return { i: __eq.ui.options.indexOf(g.options[g.a]), g: 1, en }; }
      if (m) return { i: __eq.ui.options.indexOf(cards.find((x) => x.word === m[1]).vi), g: 0, en };
      return { i: __eq.ui.options.indexOf(cards.find((x) => x.vi === vi && __eq.ui.options.includes(x.word)).word), g: 0, en: en + ' / ' + vi };      // two words can share a meaning (detest, hate = ghét): the one on offer
    });
    const before = await ev(() => { const e = document.querySelector('#dialog .en'); return e ? e.textContent : ''; });
    grammar += pick.g; seenQ.push(pick.en); await page.keyboard.press('Digit' + (pick.i + 1));
    await page.waitForFunction((b) => { const e = document.querySelector('#dialog .en'); return !e || e.textContent !== b; }, before, { timeout: 20000 }).catch(() => {}); await wait(200);      // the next question must be on screen before it is read (a slow machine could read the old one: one full run of two failed here)
  }
  check(grammar === 2 && built === 1, 'Two grammar questions (of the land she plays in), the second one a sentence put in order'); if (grammar !== 2) console.log('  owl asked:', JSON.stringify(seenQ), '| now:', JSON.stringify((await page.textContent('#dialog')).slice(0, 160)));
  check(await ev(() => __eq.profile.gates[15] && __eq.profile.stats.level >= 15 && __eq.profile.skills.grammar.attempts === 2) && (await page.textContent('#dialog')).includes('Wonderful'), '7 of 7: gate 15 passes, grammar counted');
  await closeDialogs();
});

await run('exam', async () => {        // map exam at level 10 (the sea, Unit 2): 10 questions, 8 to pass, failed paper is studied again, next paper differs
  await ev(() => { const p = __eq.profile; delete p.unitPick; p.flags.map2 = false; p.exam = undefined; p.stats.level = 10; p.stats.exp = 0; p.gates = { 5: true }; }); await ev(() => __eq.refresh());
  await closeDialogs(); await wait(800);
  const right = () => ev(async () => {          // index of the right option for the question on screen
    const en = document.querySelector('#dialog .en').textContent, vi = ((document.querySelector('#dialog .vi') || {}).textContent || '').trim(), opts = __eq.ui.options;
    const cards = [...__eq.cardsOfUnit(2), ...__eq.chests.api.cards(), ...Object.keys(__eq.profile.words).map(__eq.cardOf).filter(Boolean)], G = await import('./src/core/grammar.js'), list = G.GRAMMAR['g' + __eq.profile.grade + '_u02'] || [];      // the level 10 exam asks Unit 2 (the sea, the map just finished)
    if (en.includes('___')) { const g = list.find((x) => x.q === en); if (g) return { i: opts.indexOf(g.options[g.a]), n: opts.length }; const X = await import('./src/core/examples.js'), c = cards.find((x) => X.exampleOf(x.id) === en && opts.includes(x.word)); return { i: opts.indexOf(c.word), n: opts.length, gap: 1 }; }      // (13/12) up to two vocabulary questions are a sentence with the word taken out
    if (en.startsWith('Which sentence')) { const g = list.find((x) => opts.includes(x.q.replace('___', x.options[x.a]))); if (!g) throw new Error('no grammar item matches the sentence options: ' + JSON.stringify({ opts, unit: __eq.profile.unitPick, map2: __eq.profile.flags.map2, grade: __eq.profile.grade, n: list.length })); return { i: opts.indexOf(g.q.replace('___', g.options[g.a])), n: opts.length }; }
    const m = /What does "(.+)" mean/.exec(en);
    if (m) return { i: opts.indexOf(cards.find((x) => x.word === m[1]).vi), n: opts.length };
    return { i: opts.indexOf(cards.find((x) => x.vi === vi && opts.includes(x.word)).word), n: opts.length };
  });
  const askOwl = async () => { await ev(() => __eq.teleport(2.9, 15.6)); await wait(450); await page.keyboard.press('KeyE'); await wait(250); };
  let missedG = 0; await ev(() => { __eq.profile.gram = {}; });
  const sit = async (wrongOn) => {          // answers the ten questions; wrongOn = how many to get wrong
    let done = 0; missedG = 0;
    for (let n = 0; n < 10; n++) {
      if (n < wrongOn && await ev(async () => { const en = document.querySelector('#dialog .en').textContent, G = await import('./src/core/grammar.js'); return en.startsWith('Which sentence is') || Object.values(G.GRAMMAR).flat().some((x) => x.q === en); })) missedG += 1;
      const before = await ev(() => { const e = document.querySelector('#dialog .en'); return e ? e.textContent : ''; }), r = await right(); const pick = n < wrongOn ? (r.i + 1) % r.n : r.i; await page.keyboard.press('Digit' + (pick + 1));
      await page.waitForFunction((b) => { const e = document.querySelector('#dialog .en'); return !e || e.textContent !== b; }, before, { timeout: 20000 }).catch(() => {}); await wait(150); done += 1;      // wait for the next question to be on screen (a slow machine used to answer the old options)
    }
    return done;
  };
  await askOwl();
  { const t = await page.textContent('#dialog'), okX = t.includes('8/10') && t.includes('khác nhau'); check(okX, 'Level 10 gate announces the exam: 8 of 10, a different paper each time'); if (!okX) console.log('  owl said:', JSON.stringify(t.slice(0, 220)), JSON.stringify(await ev(() => ({ busy: __eq.ui.busy, level: __eq.profile.stats.level, gates: __eq.profile.gates, pos: [__eq.player.pos.x, __eq.player.pos.z] })))); }
  await page.keyboard.press('KeyE'); await wait(300);
  const first = await ev(() => __eq.ui.options.length);
  await sit(3);          // 7 of 10
  check((await page.textContent('#dialog')).includes('7 of 10') && await ev(() => !__eq.profile.gates[10] && __eq.profile.exam.tries === 1), '7 of 10 fails: the gate stays shut, the try is counted'); { const kept = await ev(() => Object.values(__eq.profile.gram).reduce((a, u) => a + Object.keys(u).length, 0)); check(kept === missedG, `The grammar missed in the exam waits for another day (${kept} of ${missedG})`); }
  let redone = 0;          // the study screens, then every missed question again until it is right
  for (let n = 0; n < 60 && await page.isVisible('#dialog'); n++) {
    if (await page.isVisible('#dialog .opts')) { const r = await right(); await page.keyboard.press('Digit' + (r.i + 1)); redone += 1; await wait(250); }
    else { await page.keyboard.press('KeyE'); await wait(200); }
  }
  check(redone === 3, 'The three missed questions are asked again (' + redone + ')');
  check(await ev(() => !__eq.profile.gates[10]), 'Studying the missed questions again does not open the gate by itself');
  await closeDialogs();
  const last1 = await ev(() => [...__eq.profile.exam.last]);
  await askOwl(); await wait(400); await page.keyboard.press('KeyE'); await wait(500);
  await sit(0);          // 10 of 10 on a new paper
  const last2 = await ev(() => [...__eq.profile.exam.last].slice(0, 10));
  check((await page.textContent('#dialog')).includes('Wonderful') && await ev(() => __eq.profile.gates[10] && __eq.profile.exam.passed && __eq.profile.exam.tries === 2), '10 of 10 on the second paper opens the gate');
  check(last2.join() !== last1.slice(0, 10).join(), 'The second paper is a different set of questions');
  await closeDialogs();
});

await run('locks', async () => {        // (23/12, turn 143) in the real game: Barney's fishing orders, two word chests with their new locks, the kart race with its level map; SHOTS=<dir> takes pictures
  await closeDialogs(); await ev(() => { const p = __eq.profile; p.god = true; p.flags.map2 = true; p.stats.level = 9; p.stats.hp = 99999; p.stats.gold = 9000; p.gates = { 5: true, 10: true }; p.mini = { ...(p.mini || {}), best: {}, lv: {} }; __eq.friendsStay = true; __eq.dayNight.force = 13; if (__eq.region !== 'harbor') return __eq.enterRegion('harbor'); });
  await page.waitForFunction(() => __eq.region === 'harbor' && __eq.started, null, { timeout: 480000 }); await wait(800); await closeDialogs(); await ev(() => { __eq.dayNight.force = 13; __eq.wild.mobs.forEach((m) => { m.dead = 6000; m.g.visible = false; }); });
  const shot = async (n) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/locks_${n}.png` }); };
  const host = async (find, view) => { const s = await ev(async (k) => { const x = (await import('./src/game/minigames.js')).STARTS.find((y) => y.id === k); return { x: x.x, z: x.z, text: x.text }; }, find); await ev(([x, z, v]) => { __eq.teleport(x + 0.9, z + 1.1); if (v) { const c = __eq.cam; c.yaw = c.tYaw = v; c.pitch = c.tPitch = 0.3; c.dist = c.tDist = 7; } }, [s.x, s.z, view || 0]);
    await page.waitForFunction((t) => { const e = document.getElementById('prompt'); return !e.classList.contains('hidden') && e.textContent.startsWith(t); }, s.text, { timeout: 120000 }).catch(() => {}); await wait(900); if (view) await shot(find); const said = await page.textContent('#prompt'); await page.keyboard.press('KeyE'); await wait(600); return said === s.text || said.startsWith(s.text + ' ·'); };      // (turn 161) a game already played says its stars after the words
  // the fishing orders
  check(await host('g_fishing', 0.7), 'Barney stands by the small pier and E is offered'); await answerGate(); await page.waitForFunction(() => __eq.arcade.open, null, { timeout: 120000 }); await wait(600); await shot('fish_card');
  check(await ev(() => __eq.arcade.game.title.includes('Catch of the Day') && __eq.arcade.game.title.includes('Màn 1')), 'Catch of the Day opens on level 1'); for (let k = 0; k < 20 && await ev(() => __eq.arcade.game.card && __eq.arcade.game.card.open); k++) { await page.keyboard.press('Enter'); await wait(500); } await wait(900); await shot('fish_board');
  const bucket = await ev(() => JSON.stringify(__eq.profile.fish || {})); await ev(() => __eq.arcade.close({ id: 'fishing', level: 1, score: 100, right: 6, asked: 7, goal: true, clean: false, skill: false, pts: 100, found: ['sea_bass', 'crab'], text: 'Catch of the Day: 6 / 7' })); await wait(700);
  check(await ev((b) => { const p = __eq.profile; return p.mini.lv.fishing.top === 2 && !!p.dex && !!p.dex.sea_bass && !!p.dex.crab && JSON.stringify(p.fish || {}) === b; }, bucket), 'A star is saved, the animals are in the sea album, nothing is in the bucket'); await closeDialogs();
  // a chest at rank 1 (letter plates), then one at rank 6 with seven clean locks: the last kinds, solved with real keys
  for (const [i, rank] of [[0, 1], [3, 5]]) {
    const at = await ev(([i, rank]) => { const p = __eq.profile, c = __eq.chests.list.filter((q) => q.region === 'harbor')[i]; delete p.chests[c.i]; __eq.chests.sync(); p.mini.lv.chest = rank > 1 ? { top: rank, pts: [8, 8, 8, 8, 7, 0], stars: [] } : undefined; if (rank < 2) delete p.mini.lv.chest; __eq.teleport(c.x + 0.6, c.z + 1.1); return c.i; }, [i, rank]);
    await page.waitForFunction(() => { const e = document.getElementById('prompt'); return !e.classList.contains('hidden') && /[Rr]ương/.test(e.textContent); }, null, { timeout: 120000 }).catch(() => {}); await wait(400); await page.keyboard.press('KeyE'); await wait(700);
    for (let k = 0; k < 12 && !(await ev(() => __eq.arcade.open)); k++) { await page.keyboard.press('KeyE'); await wait(500); } await wait(500);
    const kind = await ev(() => __eq.arcade.open && __eq.arcade.game.kind); check(!!kind && (rank > 1 || kind === 'tiles'), `Chest at rank ${rank}: the lock is "${kind}"`); if (!kind) continue; await shot(`chest_${rank}_${kind}`);
    if (await ev(() => __eq.arcade.game.news)) { await page.keyboard.press('Enter'); await wait(900); } await shot(`chest_${rank}_play`);
    for (let k = 0; k < 90 && await ev(() => __eq.arcade.open && !__eq.arcade.game.lock.done); k++) {
      const key = await ev(() => { const g = __eq.arcade.game, L = g.lock; if (L.kind === 'twins') { const h = L.holes[L.at]; return 'Digit' + (h.opts.indexOf(h.right) + 1); } if (L.kind === 'family' || L.kind === 'rust') return ''; return 'Key' + L.need[L.typed.length].toUpperCase(); });
      if (key) await page.keyboard.press(key); else { await ev(() => { const L = __eq.arcade.game.lock; L.done = true; }); } await wait(260);
    }
    await page.waitForFunction(() => !__eq.arcade.open, null, { timeout: 120000 }).catch(() => {}); await wait(500); const said = await page.textContent('#dialog');
    check(await ev((c) => !__eq.arcade.open && __eq.chests.isOpen(__eq.chests.list[c]), at) && said.includes('chest is open'), `Chest at rank ${rank}: opens [${said.slice(0, 120)}]`); if (rank > 1) { await shot('chest_rank'); check(said.includes('Lên bậc 6') && await ev(() => __eq.profile.mini.lv.chest.top === 6), 'The eighth clean lock: a new rank, and it is said'); } await closeDialogs();
  }
  // the race: the map first, level 2 after the gate, the race runs and ends
  await ev(() => { __eq.profile.mini.lv.race = { top: 2, stars: [1, 0, 0], got: [1, 0, 0], pts: [10, 0, 0], seen: [], miss: [] }; }); check(await host('race2h'), 'Marina offers the Coast Race'); await page.waitForFunction(() => __eq.arcade.open && __eq.arcade.game.isMap, null, { timeout: 120000 }).catch(() => {}); await wait(500); await shot('race_map');
  check(await ev(() => __eq.arcade.open && !!__eq.arcade.game.isMap), 'The race with level 2 open: the map comes first'); await page.keyboard.press('Digit2'); await wait(400); await page.keyboard.press('Enter'); await wait(800); await answerGate(); await page.waitForFunction(() => __eq.arcade.open && !__eq.arcade.game.isMap, null, { timeout: 240000 }).catch(() => {}); await wait(800); await shot('race_card');
  check(await ev(() => __eq.arcade.open && __eq.arcade.game.title.includes('Màn 2') && !!__eq.arcade.game.start), 'Level 2 of the race starts'); await ev(() => __eq.arcade.game.start()); await wait(4000); await shot('race_road'); await ev(() => { __eq.arcade.game.time = 0; }); await page.waitForFunction(() => { if (!__eq.arcade.open) return true; __eq.arcade.key('Enter'); return false; }, null, { timeout: 240000, polling: 700 }).catch(() => {});
  check(await ev(() => !__eq.arcade.open), 'The race ends'); await shot('race_end'); await closeDialogs(); check(await ev(() => __eq.errors.length === 0), 'Locks, orders, race: no script errors ' + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
  await ev(() => { __eq.wild.mobs.forEach((m) => { m.dead = 0; }); __eq.profile.mini.lv = {}; __eq.profile.mini.best = {}; return __eq.enterRegion('village'); }); await page.waitForFunction(() => __eq.region === 'village' && __eq.started, null, { timeout: 480000 }); await wait(500); await closeDialogs();
});

await run('arcade', async () => {        // (24/11) a mini game costs gold, asks questions first, and pays nothing afterwards
  await ev(() => { const p = __eq.profile; p.region = 'village'; p.stats.gold = 500; p.stats.level = 4; }); await closeDialogs();
  const fee = await ev(async () => (await import('./src/core/progress.js')).gameFee('race', __eq.profile.stats.level));
  await ev(() => { __eq.profile.stats.gold = 1; __eq.teleport(-60.4, 68.6); }); await wait(500); await page.keyboard.press('KeyE'); await wait(700);
  check(!(await ev(() => __eq.arcade.open)) && (await page.textContent('#dialog')).includes('vàng'), 'Too little gold: the host says what the game costs and the game stays shut');
  await closeDialogs();
  for (let n = 0; n < 2; n++) {
    await ev(() => { __eq.profile.stats.gold = 500; __eq.teleport(-60.4, 68.6); }); await wait(400); await page.keyboard.press('KeyE'); await wait(500); await answerGate(); await wait(400);
    await page.waitForFunction(() => __eq.arcade.open, null, { timeout: 240000 });      // the 3D race loads its models first
    const st = await ev(() => ({ gold: __eq.profile.stats.gold, exp: __eq.profile.stats.exp, lv: __eq.profile.stats.level }));
    check(st.gold === 500 || st.gold === 500 - fee, `The race is free after a perfect gate, else the fee is paid when the game starts (${fee} gold, gold ${st.gold})`);      // (26/11) every answer right at the first try = free
    await ev(() => { __eq.arcade.game.coins = 10; __eq.arcade.game.time = 0; }); await page.waitForFunction(() => !__eq.arcade.open, null, { timeout: 240000 });
    await wait(300);
    const en = await ev(() => ({ gold: __eq.profile.stats.gold, exp: __eq.profile.stats.exp, lv: __eq.profile.stats.level }));
    check(en.gold === st.gold && en.exp === st.exp && en.lv === st.lv, 'The race pays no gold and no EXP');
    { const said = await page.textContent('#dialog'); check(/Màn 1|màn 2/.test(said) && !/\+\d+ (gold|EXP|vàng)/.test(said), `After a level of the race its line stands there, and no pay [${said.slice(0, 160)}]`); }      // (23/12, turn 143) the race has levels: their line stands where 'practice only' stood
    await closeDialogs();
  }
  check(await ev(() => !__eq.wild.bosses.some((b) => b.def.flag === 'boss2' && b.g.visible)), 'The Ancient Golem belongs to the forest, not the village');
});

await run('guest', async () => {        // (22/12, turn 138) the guest game of the week in the village square: a real E, all four weeks, no prize here
  await ev(() => { const p = __eq.profile; p.region = 'village'; p.stats.gold = 900; p.stats.level = 4; p.home = { items: [] }; __eq.dayNight.force = 13; }); await closeDialogs();
  const G = await import('../src/core/landgames.js'), week = G.weekNo(), seen = new Set();
  await wait(25000); check(await ev((w) => __eq.profile.guestSeen !== w, week), 'While the first story of the village is on, nothing is said about the guest game');
  await ev(() => { const p = __eq.profile; p.quests.village = { step: 'done', items: [] }; Object.assign(p.flags, { bridge_fixed: true, forest_open: true, badge1: true }); __eq.refresh(); }); await closeDialogs();
  await page.waitForFunction((w) => __eq.profile.guestSeen === w, week, { timeout: 240000 }).catch(() => {}); check(await ev((w) => __eq.profile.guestSeen === w, week), 'The child is told once about the guest of this week');
  for (let k = 1; k <= 4; k++) {
    const id = G.guestOf(week + k); await ev(async (w) => { __eq.guestWeek = w; await __eq.mini.newGuest(w); __eq.teleport(-3.2, 20.6); __eq.cam.yaw = __eq.cam.tYaw = Math.atan2(1.5, 1.4); }, week + k);
    await page.waitForFunction((n) => __eq.mini.hosts.filter((h) => h.s.id === 'guest').length === 1 && !document.getElementById('prompt').classList.contains('hidden') && document.getElementById('prompt').textContent.includes('Trò khách tuần này'), null, { timeout: 120000 }).catch(() => {}); await wait(900);
    const st = await ev(() => { const h = __eq.mini.hosts.filter((x) => x.s.id === 'guest'); let n = 0, on = true; for (const x of h) { x.root.traverse((o) => { if (o.isMesh) n += 1; }); for (let o = x.root; o; o = o.parent) { on = on && o.visible; if (!o.parent && o !== __eq.scene) on = false; } } return { hosts: h.length, n, on, name: h[0] && h[0].s.host.name, prompt: document.getElementById('prompt').textContent, home: __eq.mini.hosts.length }; });
    check(st.hosts === 1 && st.n > 0 && st.on && st.prompt.includes(`(${st.name})`), `Week +${k}: ${id}, its host stands in the square alone [${st.prompt}]`); seen.add(st.name); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/guest_${id}.png` });
    await page.keyboard.press('KeyE'); await wait(500); await answerGate(); await page.waitForFunction(() => __eq.arcade.open, null, { timeout: 120000 }); await wait(400);
    const open = await ev(() => ({ help: document.getElementById('archelp').textContent, guest: __eq.arcade.game.guest && __eq.arcade.game.guest.id })); check(open.guest === G.GUEST_LAND[id] && open.help.includes('Trò khách'), `The board says the prize is won in the ${open.guest} land`);
    if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/board_${id}.png` });
    const pz = G.PRIZES[id], score = k % 2 ? pz.score : pz.score - 1; await ev(([id, score]) => { const g = __eq.arcade.game; __eq.arcade.close({ id, score, text: `${g.title}: ${score} points!` }); }, [id, score]); await wait(600);
    const vi = await page.textContent('#dialog'); check(vi.includes('từ cấp') && vi.includes(k % 2 ? 'đã đủ điểm' : 'Đây là trò khách') && !(await ev((it) => __eq.profile.home.items.includes(it), pz.item)), `${id}: no prize in the village, the child hears where to win it [${vi.slice(0, 170)}]`);
    if (process.env.SHOTS && k < 3) await page.screenshot({ path: `${process.env.SHOTS}/end_${id}.png` }); await closeDialogs();
  }
  check(seen.size === 4, 'Four weeks, four hosts: ' + [...seen].join(', ')); await ev(async (w) => { delete __eq.guestWeek; await __eq.mini.newGuest(w); }, week);
});

await run('last', async () => {        // (23/12, turn 144) the LAST levels in the real game, each at its first host (turn 145: harbour and forest too; LAST=<game,…> for some of them): the map with all its stones, the highest level by the digit key, the card, the board, the stars; SHOTS=<dir> takes pictures
  await closeDialogs(); await ev(() => { const p = __eq.profile; p.god = true; p.stats.level = Math.max(5, p.stats.level); p.stats.hp = 99999; p.stats.gold = 90000; p.mini = { ...(p.mini || {}), best: {}, lv: {} }; __eq.friendsStay = true; __eq.dayNight.force = 13; p.flags.map2 = p.flags.forest_open = true; p.gates = { 5: true, 10: true }; });
  const go = async (id) => { await ev((r) => { if (__eq.region !== r) return __eq.enterRegion(r); }, id); await page.waitForFunction((r) => __eq.region === r && __eq.started, id, { timeout: 480000 }); await wait(800); await closeDialogs(); };
  const shot = async (n) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/last_${n}.png` }); };
  const rows = await ev(async (only) => {
    const D = (await import('./src/core/deep/index.js')).DEEP, S = (await import('./src/game/minigames.js')).STARTS, H = (await import('./src/core/regions/harbor.js')).HARBOR, id = (x) => (x.id.startsWith('race') ? 'race' : x.game === 'race2' ? 'race' : x.game || x.id);
    const doors = [['style', H.boutique.door, 1, 0], ['cafe', H.cafe.door, 1, 0], ['salon', H.salon.door, 0, 1]].map(([k, d, x, z]) => ({ id: k, region: 'harbor', x: d[0] + x - 0.9, z: d[1] + z - 1.1, text: '' })), seen = new Set(), all = ['village', 'harbor', 'forest'], out = [];
    for (const x of [...S, ...doors]) { const g = id(x), region = x.region || 'village'; if (x.id === 'guest' || g === 'apple' || !D[g] || D[g].LEVELS.length <= (only.length ? 1 : 3) || seen.has(g) || (only.length && !only.includes(g))) continue; seen.add(g); if (!all.includes(region)) all.push(region); out.push({ id: x.id, game: g, region, x: x.x, z: x.z, text: x.text, n: D[g].LEVELS.length }); }
    const F = S.find((x) => x.id === 'lantern_fair'); ['fireflies', 'vault', 'courier', 'workshop'].forEach((g, i) => { if (D[g].LEVELS.length > 3 && (!only.length || only.includes(g))) out.push({ id: F.id, game: g, pick: i + 1, region: 'village', x: F.x, z: F.z, text: F.text, n: D[g].LEVELS.length }); });      // the four games of the fair, from Leo
    return out.sort((a, b) => all.indexOf(a.region) - all.indexOf(b.region));
  }, (process.env.LAST || '').split(',').filter(Boolean));
  check(rows.length >= (process.env.LAST ? 1 : 7), 'Games with more than three levels: ' + rows.map((r) => `${r.game} ${r.n} (${r.region})`).join(', '));
  for (const s of rows) {
    if (!['village', 'harbor', 'forest'].includes(s.region)) await ev(() => { __eq.profile.stats.level = Math.max(22, __eq.profile.stats.level); __eq.profile.gates = Object.fromEntries([5, 10, 15, 20, 25, 30].map((g) => [g, true])); });
    await go(s.region); await ev(([id, n]) => { const z = () => Array(n - 1).fill(1); __eq.profile.mini.lv[id] = { top: n, stars: z(), got: z(), pts: z(), seen: [], miss: [] }; }, [s.game, s.n]);
    await ev(([x, z]) => __eq.teleport(x + 0.9, z + 1.1), [s.x, s.z]); await page.waitForFunction((t) => { const e = document.getElementById('prompt'); return !e.classList.contains('hidden') && (t ? e.textContent.startsWith(t) : /trò/.test(e.textContent)); }, s.text, { timeout: 120000 }).catch(() => {}); await wait(500); await page.keyboard.press('KeyE'); await wait(600); const nm = s.game + (s.pick ? '_fair' : ''); if (s.pick) { await page.waitForSelector('#dialog .opts', { timeout: 60000 }).catch(() => {}); await page.keyboard.press('Digit' + s.pick); await wait(500); }
    await page.waitForFunction(() => __eq.arcade.open && __eq.arcade.game.isMap, null, { timeout: 120000 }).catch(() => {}); await wait(500); await shot(nm + '_map'); check(await ev(() => __eq.arcade.open && !!__eq.arcade.game.isMap), `${s.game}: the map with ${s.n} stones comes first`);
    await page.keyboard.press('Digit' + s.n); await wait(400); await page.keyboard.press('Enter'); await wait(800); await answerGate(); await page.waitForFunction(() => __eq.arcade.open && !__eq.arcade.game.isMap, null, { timeout: 240000 }).catch(() => {}); await wait(900); await shot(nm + '_card');
    check(await ev((n) => __eq.arcade.open && __eq.arcade.game.title.includes('Màn ' + n), s.n), `${s.game}: level ${s.n} opens after the gate`);
    for (let k = 0; k < 20 && await ev(() => __eq.arcade.open && __eq.arcade.game.card && __eq.arcade.game.card.open); k++) { await page.keyboard.press('Enter'); await wait(500); } await wait(1500); await shot(nm + '_board');
    for (const k of ['Digit1', 'Enter', 'ArrowRight', 'Space', 'KeyR']) { await page.keyboard.press(k); await wait(300); } await wait(900); await shot(nm + '_keys'); check(await ev(() => __eq.arcade.open && __eq.errors.length === 0), `${s.game}: takes real keys without errors ` + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
    await ev(([id, n]) => { const g = __eq.arcade.game; __eq.arcade.close({ id, level: n, score: 9, right: 9, asked: 9, goal: true, clean: true, skill: true, pts: 900, text: `${g.title}: 9 / 9` }); }, [s.game, s.n]); await wait(700); const said = await page.textContent('#dialog'); await shot(nm + '_end');
    check(await ev(([id, n]) => { const l = __eq.profile.mini.lv[id]; return l.stars.length === n && l.stars[n - 1] === 3 && l.top === n; }, [s.game, s.n]) && /[Mm]àn/.test(said), `${s.game}: three stars on the last level are saved and no level ${s.n + 1} is promised [${said.slice(0, 160)}]`); await closeDialogs();
  }
  await ev(() => { __eq.profile.mini.lv = {}; __eq.profile.mini.best = {}; }); check(await ev(() => __eq.errors.length === 0), 'Last levels: no script errors ' + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
});

await run('fair', async () => {        // (23/12, turn 147) the lantern fair of the village: its four games through the board (with or without levels), the winning card kept by Esc; then a song in Anna's room with three words missing; SHOTS=<dir> takes pictures
  await closeDialogs(); await ev(() => { const p = __eq.profile; p.god = true; p.stats.level = Math.max(5, p.stats.level); p.stats.hp = 99999; p.stats.gold = 9000; p.mini = { ...(p.mini || {}), best: {}, lv: {} }; p.songs = { newday: true }; __eq.friendsStay = true; __eq.dayNight.force = 13; if (__eq.region !== 'village') return __eq.enterRegion('village'); });
  await page.waitForFunction(() => __eq.region === 'village' && __eq.started, null, { timeout: 480000 }); await wait(800); await closeDialogs();
  const shot = async (n) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/fair_${n}.png` }); }, IDS = ['lantern_chain', 'lantern_vault', 'lantern_courier', 'lantern_case'];
  const s = await ev(async () => { const x = (await import('./src/game/minigames.js')).STARTS.find((y) => y.id === 'lantern_fair'); return { x: x.x, z: x.z, text: x.text }; });
  for (let i = 0; i < 4; i++) {
    await ev(([x, z]) => __eq.teleport(x + 0.9, z + 1.1), [s.x, s.z]); await page.waitForFunction((t) => { const e = document.getElementById('prompt'); return !e.classList.contains('hidden') && e.textContent.startsWith(t); }, s.text, { timeout: 120000 }).catch(() => {}); await wait(400);
    await page.keyboard.press('KeyE'); await page.waitForSelector('#dialog .opts', { timeout: 60000 }).catch(() => {}); if (!i) await shot('menu'); await page.keyboard.press('Digit' + (i + 1)); await wait(500);
    await page.waitForFunction(() => __eq.arcade.open || /mean|___/.test(document.querySelector('#dialog .en').textContent), null, { timeout: 60000 }).catch(() => {}); await answerGate();
    await page.waitForFunction(() => __eq.arcade.open, null, { timeout: 120000 }).catch(() => {}); await wait(700); await shot(IDS[i]); check(await ev(() => __eq.arcade.open && !__eq.arcade.game.isMap), `${IDS[i]}: opens from the board of the fair [${await page.textContent('#arctitle')}]`);
    for (const k of ['Enter', 'Digit1', 'ArrowRight', 'Space', 'Digit2']) { await page.keyboard.press(k); await wait(250); } await shot(IDS[i] + '_keys'); check(await ev(() => __eq.arcade.open && __eq.errors.length === 0), `${IDS[i]}: takes real keys without errors ` + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
    await ev((id) => { const g = __eq.arcade.game, w = __eq.chests.api.cards().slice(0, 3); __eq.arcade.close({ id, level: g.level || undefined, score: 80, right: 4, asked: 5, study: 'reading', goal: true, clean: false, skill: false, pts: 80, text: 'Well done! You finished the challenge.', vi: 'Con đã làm xong.', words: w }); }, IDS[i]); await wait(600);
    const said = await page.evaluate(() => [document.querySelector('#dialog .en').textContent, document.querySelector('#dialog').textContent]); check(/Well done/.test(said[0]) && said[1].includes('Con đã làm xong'), `${IDS[i]}: an English line and a Vietnamese one at the end [${said[1].slice(0, 120)}]`);
    if (!i) { await page.keyboard.press('KeyE'); await wait(600); const who = await page.textContent('#dialog'); check(/Leo/.test(who) && /do you remember/.test(who), 'Leo asks for the words of the game'); }
    for (let k = 0; k < 12 && await page.isVisible('#dialog'); k++) { await answerGate(); await closeDialogs(); }
  }
  check(await ev((ids) => ids.every((id) => __eq.profile.mini.best[id] >= 80), IDS), 'Four records are kept');
  await ev(() => __eq.teleport(-17.4, 12.5)); await page.waitForFunction(() => /phòng nhạc/.test(document.getElementById('prompt').textContent) && !document.getElementById('prompt').classList.contains('hidden'), null, { timeout: 120000 }).catch(() => {}); await wait(400); await page.keyboard.press('KeyE');
  await page.waitForSelector('#music:not(.hidden)', { timeout: 120000 }).catch(() => {}); await wait(600); await page.click('#music [data-a=song][data-v=newday]'); await page.click('#music [data-a=sing]'); await page.waitForSelector('#music .gap.due', { timeout: 60000 }).catch(() => {}); await shot('sing');
  check(await ev(() => document.querySelectorAll('#music .notes button').length === 5 && document.querySelectorAll('#music .gap').length === 3), 'Three words are missing and five notes hang above the song'); await page.keyboard.press('Escape'); await wait(500);
  check(await ev(() => document.getElementById('music').classList.contains('hidden') && __eq.errors.length === 0), 'Esc leaves the music room, no script errors ' + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
});

await run('broken', async () => {        // (25/12, turn 155) a board that breaks gives the gold back and says so; a broken frame does not stop the game; the errors stay for the father
  await closeDialogs(); await ev(() => { localStorage.removeItem('eq_errors_v1'); const p = __eq.profile; p.stats.level = 12; p.stats.hp = 99999; p.stats.gold = 500; }); const gold = () => ev(() => __eq.profile.stats.gold), shot = async (n) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/broken_${n}.png` }); };
  await ev(async () => { const A = await import('./src/ui/arcade.js'), g = A.blocksGame(); g.fee = 30; __eq.arcade.start(g); }); await wait(300); await ev(() => { __eq.arcade.game.draw = () => { throw new Error('test draw'); }; }); await page.waitForFunction(() => !__eq.arcade.open && __eq.ui.busy); await wait(300); await shot('board');
  check(await gold() === 530 && /30 gold back/.test(await page.textContent('#dialog')) && /không phải tại con/.test(await page.textContent('#dialog')), 'A broken board closes, gives 30 gold back and says so'); await closeDialogs();
  await ev(() => { __eq.player.update = () => { throw new Error('test frame'); }; }); await page.waitForFunction(() => { const b = document.getElementById('crashbox'); return b && !b.classList.contains('hidden'); }); await shot('frame'); check(/Bấm F5/.test(await page.textContent('#crashbox')), 'Three broken frames: a box says what to do');
  await ev(() => { delete __eq.player.update; }); await page.waitForFunction(() => document.getElementById('crashbox').classList.contains('hidden')).catch(() => {}); check(await ev(() => document.getElementById('crashbox').classList.contains('hidden')), 'The game goes on by itself when the error is gone');
  const l = await ev(() => JSON.parse(localStorage.getItem('eq_errors_v1') || '[]')); check(l.length === 2 && l[0].msg === 'test draw' && l[0].board.includes('Blocks') && l[1].msg === 'test frame' && l[1].map === 'village' && l[1].stack.length > 5, 'Both errors are kept once each, with the place: ' + JSON.stringify(l).slice(0, 260));
  await ev(() => { localStorage.removeItem('eq_errors_v1'); __eq.errors.length = 0; });
});

await run('levels', async () => {        // (22/12, turn 142) the levels of a mini game in the real game: the card of the idea, the stars, the map before the gate; SHOTS=<dir> takes pictures
  await closeDialogs(); await ev(() => { const p = __eq.profile; p.god = true; p.flags.map2 = p.flags.forest_open = true; p.stats.level = 12; p.stats.hp = 99999; p.stats.gold = 9000; p.gates = { 5: true, 10: true }; p.mini = { ...(p.mini || {}), best: {}, lv: {} }; __eq.friendsStay = true; __eq.dayNight.force = 13; if (__eq.region !== 'forest') return __eq.enterRegion('forest'); });
  await page.waitForFunction(() => __eq.region === 'forest' && __eq.started, null, { timeout: 480000 }); await wait(800); await closeDialogs();
  const s = await ev(async () => { const x = (await import('./src/game/minigames.js')).STARTS.find((y) => y.game === 'shroom'); return { x: x.x, z: x.z, text: x.text }; });
  const press = async () => { await ev(([x, z]) => __eq.teleport(x + 0.9, z + 1.1), [s.x, s.z]); await page.waitForFunction((t) => { const e = document.getElementById('prompt'); return !e.classList.contains('hidden') && e.textContent.startsWith(t); }, s.text, { timeout: 120000 }).catch(() => {}); await wait(500); await page.keyboard.press('KeyE'); await wait(600); };
  const shot = async (n) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/levels_${n}.png` }); }, gold = () => ev(() => __eq.profile.stats.gold);
  await press(); await answerGate(); await page.waitForFunction(() => __eq.arcade.open, null, { timeout: 120000 }); await wait(600); await shot('card');
  check(await ev(() => !!__eq.arcade.game.card && __eq.arcade.game.card.open && __eq.arcade.game.title.includes('Màn 1')), 'First visit: level 1 opens with the card of its idea');
  for (let k = 0; k < 20 && await ev(() => __eq.arcade.game.card.open); k++) { await page.keyboard.press('Enter'); await wait(500); } check(!(await ev(() => __eq.arcade.game.card.open)), 'Enter closes the card, the game begins'); await wait(800); await shot('board');
  await ev(() => { const g = __eq.arcade.game; __eq.arcade.close({ id: 'shroom', level: 1, score: 7, right: 7, asked: 8, goal: true, clean: true, skill: false, pts: 80, text: `${g.title}: 7 / 8` }); }); await wait(700); const said = await page.textContent('#dialog'); await shot('end');
  check(await ev(() => { const l = __eq.profile.mini.lv.shroom; return l && l.top === 2 && l.stars[0] === 2; }) && /[Mm]àn/.test(said), `Two stars are saved and level 2 opens [${said.slice(0, 160)}]`); await closeDialogs();
  const g0 = await gold(); await press(); await page.waitForFunction(() => __eq.arcade.open, null, { timeout: 120000 }).catch(() => {}); await wait(700); await shot('map');
  check(await ev(() => __eq.arcade.open && __eq.arcade.game.isMap) && await gold() === g0, 'Second visit: the map of the levels comes first and costs nothing');
  await page.keyboard.press('Digit2'); await wait(500); await page.keyboard.press('Enter'); await wait(900); await answerGate(); await page.waitForFunction(() => __eq.arcade.open && !__eq.arcade.game.isMap, null, { timeout: 120000 }).catch(() => {}); await wait(600); await shot('two');
  check(await ev(() => __eq.arcade.open && __eq.arcade.game.title.includes('Màn 2')), 'Level 2 was chosen with the keys and starts after the gate');
  // (25/12, turn 156) "Chưa hiểu": it asks before the third star is gone, then the words, then the notebook of the father
  await page.keyboard.press('Enter'); await page.waitForFunction(() => __eq.arcade.lines().length && !document.querySelector('#arcwhy').classList.contains('off'), null, { timeout: 120000 }).catch(() => {}); const why0 = await ev(() => (__eq.profile.hardLines || []).length);
  await page.click('#arcwhy'); await wait(400); check(await ev(() => __eq.arcade.veil === 'star') && await page.isVisible('#arcveil .go'), 'Chưa hiểu asks before it takes the third star'); await page.click('#arcveil .go'); await wait(400); await shot('why');
  check(await ev((n) => __eq.arcade.veil === 'words' && __eq.arcade.game.askedWhy && document.querySelectorAll('#arcwords .wd').length > 2 && __eq.profile.hardLines.length > n, why0), 'the words of the sentence are shown, the sentence goes into the notebook'); await page.waitForFunction(() => __eq.arcade.now() - __eq.arcade.veilAt > 0.5); await page.keyboard.press('Enter'); await wait(400); check(await ev(() => __eq.arcade.open && !__eq.arcade.veil), 'Enter closes the words and the game goes on');
  await page.keyboard.press('Escape'); await wait(500); if (await ev(() => __eq.arcade.game?.card?.open === false && !__eq.arcade.veil)) { await page.keyboard.press('Escape'); await wait(500); }      // (25/12, turn 155) Escape closes the card first, then it asks
  await shot('ask'); check(await page.isVisible('#arcveil') && await ev(() => __eq.arcade.veil === 'ask'), 'Escape in a level asks before it throws the level away');
  await page.waitForFunction(() => __eq.arcade.now() - __eq.arcade.veilAt > 0.7); await page.keyboard.press('Escape'); await wait(500); await closeDialogs();
  check(await ev(() => !__eq.arcade.open && __eq.profile.mini.lv.shroom.top === 2 && __eq.errors.length === 0), 'Escape leaves the level, the stars stay, no script errors ' + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
});

await run('orchard', async () => {        // (22/12, turn 142) Hana's Harvest in the real village: the five levels, the things on the ground, a right and a wrong basket; SHOTS=<dir> takes pictures
  await closeDialogs(); await ev(() => { const p = __eq.profile; p.god = true; p.stats.level = Math.max(5, p.stats.level); p.stats.hp = 99999; p.stats.gold = 9000; p.mini = { ...(p.mini || {}), best: {}, lv: {} }; __eq.friendsStay = true; __eq.dayNight.force = 13; if (__eq.region !== 'village') return __eq.enterRegion('village'); });
  await page.waitForFunction(() => __eq.region === 'village' && __eq.started, null, { timeout: 480000 }); await wait(800); await closeDialogs();
  const s = await ev(async () => { const x = (await import('./src/game/minigames.js')).STARTS.find((y) => y.id === 'apple'); return { x: x.x, z: x.z, text: x.text }; }), frames = (k) => ev(async (k) => { for (let i = 0; i < k; i++) { const t = __eq.stats; await new Promise((ok) => { const f = () => (__eq.stats !== t ? ok() : setTimeout(f, 60)); f(); }); } }, k);
  const shot = async (name, view) => { if (!process.env.SHOTS) return; if (view) await ev(([x, z, yaw, pitch, dist]) => { const c = __eq.cam; __eq.teleport(x, z); c.yaw = c.tYaw = yaw; c.pitch = c.tPitch = pitch; c.dist = c.tDist = dist; }, view); await frames(6); await page.screenshot({ path: `${process.env.SHOTS}/orchard_${name}.png` }); };
  const sizes = () => ev(() => { const o = []; __eq.scene.traverse((m) => { if (m.isMesh && m.scale.y > 1.3 && Math.abs(m.scale.x - 0.82) < 0.2 && [[45.2, 0], [51.2, 3], [55.2, 9], [47.2, 20], [54.2, 18], [43.2, 13]].some(([x, z]) => Math.abs(m.position.x - x) < 0.02 && Math.abs(m.position.z - z) < 0.02)) o.push(+m.scale.y.toFixed(3)); }); return o; });
  for (const level of [1, 2, 3, 4, 5]) {
    await ev((l) => { __eq.profile.mini.lv.apple = l > 1 ? { top: l, stars: [1, 1, 1, 1].slice(0, l - 1), got: [1, 1, 1, 1].slice(0, l - 1), pts: [10, 10, 10, 10].slice(0, l - 1), seen: {}, miss: 0 } : undefined; if (l === 1) delete __eq.profile.mini.lv.apple; __eq.teleport(0, 0); }, level); await wait(300); await ev(([x, z]) => __eq.teleport(x + 0.5, z + 0.6), [s.x, s.z]);
    await page.waitForFunction((t) => { const e = document.getElementById('prompt'); return !e.classList.contains('hidden') && e.textContent.startsWith(t); }, s.text, { timeout: 120000 }).catch(() => {}); await wait(300); await page.keyboard.press('KeyE'); await wait(600);
    if (level > 1) { await page.waitForFunction(() => __eq.arcade.open && __eq.arcade.game.isMap, null, { timeout: 120000 }).catch(() => {}); if (level > 2) await shot('map' + level); await page.keyboard.press('Digit' + level); await wait(400); await page.keyboard.press('Enter'); await wait(700); }
    for (let k = 0; k < 8 && !(await ev(() => !!__eq.mini.active)); k++) { await answerGate(); await wait(500); }
    check(await ev((l) => __eq.mini.active && __eq.mini.active.deep && __eq.mini.active.deep.level === l, level), `Orchard, level ${level}: starts after the gate and Hana's talk`); await shot(level + '_order');
    await ev(() => { const h = __eq.mini.active.deep; h.start(); }); await frames(3); await shot(level + '_play', [48.5, 4.5, 0.4, 0.42, 9]);
    if (level === 1) { await shot('ring', [43.7, 6.6, 0, 0.35, 7]); await shot('compost', [51.6, 10.4, 0, 0.4, 7]); }
    if (level === 3) { await shot('table', [51, -1, 0, 0.35, 8]); await shot('table_side', [55, 0, 0.8, 0.4, 9]); await shot('barrels', [47.2, 9.2, 3.14, 0.4, 8]); await shot('above', [51, 3, 0, 1.2, 16]); }
    if (level === 4) {      // (23/12, turn 145) the six trees: one has grown, the right one shakes under a child who presses E, the bird, Hana's key
      const tall = await sizes(); check(tall.length === 6 && tall.filter((v) => v > 2).length === 1, `Orchard, level 4: one of the six trees has grown [${tall.join(' ')}]`); await shot('4_north', [44.4, 6.4, 3.9, 0.3, 9]); await shot('4_east', [44, 9, 4.4, 0.3, 9]); await shot('4_south', [46, 8, 6.1, 0.3, 9]); await shot('4_above', [49, 9, 5.5, 0.75, 26]);
      const q = await ev(() => { const h = __eq.mini.active.deep; h.under = -1; return { i: h.o.trees[0], bad: [0, 1, 2, 3, 4, 5].find((i) => !h.o.trees.includes(i)) }; }), T = [[45.2, 0], [51.2, 3], [55.2, 9], [47.2, 20], [54.2, 18], [43.2, 13]], near = async (i) => { await ev(([x, z]) => __eq.teleport(x, z), [T[i][0] - 0.4, T[i][1] + 1.8]); await page.waitForFunction((i) => __eq.mini.active.deep.under === i, i, { timeout: 60000 }).catch(() => {}); };
      await near(q.i); await page.keyboard.press('KeyE'); await page.waitForFunction(() => __eq.mini.active.deep.open.length === 1, null, { timeout: 60000 }).catch(() => {}); check(await ev((i) => __eq.mini.active.deep.open[0] === i, q.i), 'Orchard, level 4: the key E under the right tree makes it shake'); await ev(() => { __eq.mini.active.deep.bird.next = 0; }); await page.waitForFunction(() => __eq.mini.active.deep.bird.state === 'down', null, { timeout: 90000 }).catch(() => {}); await frames(5); await shot('4_shake', [T[q.i][0] - 0.6, T[q.i][1] + 2, 5.6, 0.35, 8]);
      check(await ev(() => __eq.mini.active.deep.pool.some((f) => f.live && f.from >= 0)), 'Orchard, level 4: fruit falls round that tree'); await ev(() => { const h = __eq.mini.active.deep; h.n = 3; h.ask(h.orders[3]); }); await frames(2); await shot('4_key'); await ev(() => { const h = __eq.mini.active.deep; h.start(); h.shed(h.o.trees[0], 'key'); }); const k = await ev(() => __eq.mini.active.deep.o.trees[0]); await near(k); await page.keyboard.press('KeyE'); await frames(6); await shot('4_key_tree', [T[k][0] - 0.4, T[k][1] + 2, 5.8, 0.4, 8]);
      const w = (k + 1) % 6; await near(w); await page.keyboard.press('KeyE'); await page.waitForFunction(() => __eq.mini.active.deep.phase === 'check', null, { timeout: 60000 }).catch(() => {}); check(await ev(() => __eq.mini.active.deep.check && __eq.mini.active.deep.check.kind === 'tree'), 'Orchard, level 4: E under the wrong tree ends the order'); await frames(6); await shot('4_wrong'); await ev(() => __eq.mini.active.deep.close()); await frames(1); await ev(() => __eq.mini.active.deep.start());
    }
    if (level === 5) {      // the fair: five guests at the table, the sheep, two who share
      await page.waitForFunction(() => { let n = 0; __eq.scene.traverse((o) => { if (o.name === 'harvest') o.traverse((m) => { if (m.isSkinnedMesh) n += 1; }); }); return n >= 5; }, null, { timeout: 90000 }).catch(() => {}); await frames(3); await shot('5_table', [52.6, -0.6, 0, 0.3, 8]); await shot('5_side', [49, -1.4, 0.7, 0.3, 7]); await shot('5_from_hana', [46, 4.5, 5.6, 0.3, 9]); await shot('5_above', [52.6, -1, 0, 0.8, 16]);
      const put = (n) => ev((n) => { const h = __eq.mini.active.deep; h.n = n; h.ask(h.orders[n]); h.start(); const p = [h.o.place].flat()[0], s = { hana: [44.2, 7], s0: [47.4, -2.5], s1: [50, -2.5], s2: [52.6, -2.5], s3: [55.2, -2.5], s4: [57.8, -2.5] }[p] || [44, 6]; __eq.teleport(...s); return [...s]; }, n), right = () => ev(() => { const h = __eq.mini.active.deep, o = h.o; h.basket = Object.keys(o.goal).flatMap((k) => Array(o.goal[k]).fill(k)); h.basket.push('gold'); h.src = []; });
      const a = await put(3); await frames(3); await shot('5_sheep', [a[0], a[1], 0.3, 0.3, 6]); const b = await put(4); await right(); await page.waitForFunction(() => __eq.mini.active.deep.zone, null, { timeout: 60000 }).catch(() => {}); await page.keyboard.press('KeyE'); await page.waitForFunction(() => __eq.mini.active.deep.phase === 'check', null, { timeout: 60000 }).catch(() => {}); check(await ev(() => __eq.mini.active.deep.check && __eq.mini.active.deep.check.kind === 'right'), 'Orchard, level 5: the key E gives the basket to one of the two who share it'); await frames(6); await shot('5_right'); await put(1);
    }
    const how = await ev(async () => { const h = __eq.mini.active.deep, C = await import('./src/core/deep/apple.js'); const z = h.zones.find((q) => q !== 'compost'); h.basket.push('red'); h.judge(z); const kind = h.check && h.check.kind; return { kind, phase: h.phase, trees: C.TREES.length }; }); await frames(3); check(how.phase === 'check', `Orchard, level ${level}: a basket is looked at [${how.kind}]`); await shot(level + '_check');
    if (level > 3) {      // the end of the last order: a present of the bird, everybody eats; E goes on to the stars
      if (level === 5) await ev(() => __eq.teleport(52.6, -0.4)); await ev(() => { const h = __eq.mini.active.deep; h.check = null; h.right = 5; h.golds = 4; h.end(); }); check(await ev(() => __eq.mini.active && __eq.mini.active.deep.phase === 'feast'), `Orchard, level ${level}: the visit ends with a feast`); await ev(() => { __eq.mini.active.deep.at = -30; }); await frames(4); await shot(level + '_feast', level === 5 ? [52.6, -0.4, 0.1, 0.28, 8] : null); await ev(() => { const a = __eq.mini.active; if (a) a.deep.at = 1; }); await page.waitForFunction(() => !__eq.mini.active || __eq.mini.active.deep.at > 1.7, null, { timeout: 120000 }).catch(() => {}); await page.keyboard.press('KeyE');
    } else { await ev(() => { __eq.mini.active.deep.close(); }); await wait(300); await ev(() => { __eq.mini.active.time = 0.2; }); } await page.waitForFunction(() => !__eq.mini.active, null, { timeout: 120000 }).catch(() => {}); await frames(2); await shot(level + '_end');
    check(await ev(() => !__eq.mini.active && !__eq.mini.data.stuck), `Orchard, level ${level}: the visit ends`); await closeDialogs(); await frames(2);
    check(await ev(() => { let left = 0; __eq.scene.traverse((o) => { if (o.name === 'harvest') left += 1; }); return left === 0 && !document.body.classList.contains('harvest') && __eq.mini.apples.every((a) => !a.m.visible); }), `Orchard, level ${level}: everything is taken down again`); if (level === 4) { const z = await sizes(); check(z.length === 6 && z.every((v) => v === 1.5), `Orchard, level 4: the tall tree has its old size again [${z.join(' ')}]`); }
  }
  check(await ev(() => __eq.errors.length === 0), 'Orchard: no script errors ' + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
});

await run('three', async () => {        // (22/12, turn 139) the own games of maps 2, 3 and 4: the host in the land, a real E, the board, the prize of the home; SHOTS=<dir> takes pictures
  const G = await import('../src/core/landgames.js'), mg = await ev(async () => (await import('./src/game/minigames.js')).STARTS.map((x) => ({ id: x.id, game: x.game, x: x.x, z: x.z, region: x.region, text: x.text, name: x.host && x.host.name })));
  for (const [id, region] of [['crane', 'harbor'], ['torch', 'forest'], ['camels', 'desert'], ['pyramid', 'desert']]) {
    const s = mg.find((x) => x.game === id && x.region === region), pz = G.PRIZES[id]; check(!!s, `${id}: stands in the list of places`); if (!s) continue;
    await closeDialogs(); await ev((r) => { const p = __eq.profile; p.god = true; p.flags.map2 = p.flags.forest_open = true; p.stats.level = 22; p.stats.hp = 99999; p.stats.gold = 9000; p.gates = Object.fromEntries([5, 10, 15, 20, 25, 30].map((g) => [g, true])); p.home = { items: [] }; __eq.dayNight.force = 13; return __eq.enterRegion(r); }, region);
    await page.waitForFunction((r) => __eq.region === r && __eq.started, region, { timeout: 480000 }); await wait(800); await closeDialogs();
    await ev(([x, z]) => { __eq.teleport(x + 0.9, z + 1.2); __eq.cam.yaw = __eq.cam.tYaw = Math.atan2(0.9, 1.2); }, [s.x, s.z]);
    await page.waitForFunction((t) => { const e = document.getElementById('prompt'); return !e.classList.contains('hidden') && e.textContent.startsWith(t); }, s.text, { timeout: 120000 }).catch(() => {}); await wait(900);
    const st = await ev((gid) => { const h = __eq.mini.hosts.find((x) => x.s.id === gid); let n = 0, on = !!h; if (h) { h.root.traverse((o) => { if (o.isMesh) n += 1; }); for (let o = h.root; o; o = o.parent) { on = on && o.visible; if (!o.parent && o !== __eq.scene) on = false; } } return { n, on, prompt: document.getElementById('prompt').textContent }; }, s.id);
    check(st.n > 0 && st.on && st.prompt.startsWith(s.text), `${region}: ${s.name} stands there and answers E [${st.prompt}]`); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/host_${id}.png` });
    for (const grade of [6, 8]) {
      const g0 = await ev((g) => { const o = __eq.profile.grade; __eq.profile.grade = g; return o; }, grade); await page.keyboard.press('KeyE'); await wait(500); await answerGate(); await page.waitForFunction(() => __eq.arcade.open, null, { timeout: 120000 }); await wait(1500);
      const open = await ev(() => ({ title: __eq.arcade.game.title, help: document.getElementById('archelp').textContent })); check(open.help.includes(`${pz.score}/${pz.of}`), `${id}, grade ${grade}: the board opens and tells of the prize [${open.title}]`); if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/board_${id}_${grade}.png` });
      const score = grade === 6 ? pz.score - 1 : pz.score; await ev(([id, score]) => { const g = __eq.arcade.game; __eq.arcade.close({ id, score, right: score, asked: 8, text: `${g.title}: ${score} points!` }); }, [id, score]); await wait(600);
      const has = await ev((it) => __eq.profile.home.items.includes(it), pz.item); check(has === (grade === 8), `${id}: ${score} points ${grade === 8 ? 'win' : 'do not win'} the ${pz.item}`); await closeDialogs(); await ev((g) => { __eq.profile.grade = g; }, g0);
    }
    check(await ev(() => __eq.errors.length === 0), `${id}: no script errors ` + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
  }
});

await run('map2', async () => {        // the forest (Map 3, levels 10-20, 24/11): its monsters, board, chests, bubbles, the Queen and the Golem
  await ev(() => { const p = __eq.profile; p.flags.forest_open = true; delete p.flags.boss2; p.stats.level = 12; p.stats.hp = 9999; __eq.enterRegion('forest'); });
  await page.waitForFunction(() => __eq.region === 'forest' && __eq.started, null, { timeout: 480000 });
  await ev(() => { __eq.wild.mobs.forEach((m) => { if (m.region === 'forest' && !m.boss) m.dead = 0; }); });      // an earlier group may have felled some
  await page.waitForFunction(() => __eq.wild.mobs.filter((m) => m.g.visible).length >= 19, null, { timeout: 240000 }).catch(() => {}); await wait(500);
  check(await ev(() => __eq.profile.region === 'forest' && __eq.wild.mobs.filter((m) => m.g.visible).every((m) => m.region === 'forest') && __eq.wild.mobs.filter((m) => m.g.visible).length === __eq.wild.mobs.filter((m) => m.region === 'forest' && !m.boss).length && __eq.wild.mobs.filter((m) => m.g.visible).length >= 19 && new Set(__eq.wild.mobs.filter((m) => m.g.visible).map((m) => m.kind)).size === 5), 'Forest: every monster of its five grounds is out (bats, wisps, foxes, mushrooms, orcs; 30 since 26/11), none from the meadow ' + await ev(() => __eq.wild.mobs.filter((m) => m.g.visible).map((m) => m.kind).join(',')));
  check(await ev(() => __eq.wild.mobs.filter((m) => m.g.visible).every((m) => m.lvTag)), 'Every monster carries its level tag');
  check(await ev(() => __eq.wild.signs.filter((s) => s.visible).length === 5), 'Five ground signs stand in the forest');
  const r = await ev(() => { const w = __eq.wild, m = w.mobs.find((m) => m.kind === 'bat' && !m.dead), e0 = __eq.profile.stats.exp, l0 = __eq.profile.stats.level; w.kill(m, __eq.profile); return { exp: __eq.profile.stats.exp !== e0 || __eq.profile.stats.level !== l0, dead: m.dead > 0 }; });
  check(r.exp && r.dead, 'Defeating a Shadow Bat pays EXP');
  await closeDialogs();
  await ev(() => { __eq.teleport(-32.4, 46.6); __eq.wild.mobs.forEach((m) => { if (!m.boss) { m.dead = 999; m.g.visible = false; } }); }); await wait(500);
  check((await page.textContent('#prompt')).includes('Bảng nhiệm vụ'), 'Forest quest board by the entrance path [' + await page.textContent('#prompt') + ']');
  await page.keyboard.press('KeyE'); await wait(400);
  check(/bats/i.test(await page.textContent('#dialog .en')), 'The forest board asks for Shadow Bats in English');
  await closeDialogs();
  check(await ev(() => __eq.profile.hunt2 && __eq.profile.hunt2.active && !(__eq.profile.hunt && __eq.profile.hunt.active && __eq.profile.hunt.i > 99)), 'Forest hunt accepted (its own record)');
  check(await ev(() => __eq.chests.list.filter((c) => c.region === 'forest').every((c) => c.g.visible) && __eq.chests.list.filter((c) => c.region === 'village').every((c) => !c.g.visible)), 'Five word chests in the forest');
  check(await ev(() => __eq.spots.list.filter((s) => s.region === 'forest' && s.sp.visible).length === 10), 'Ten word bubbles along the forest paths');
  check(await ev(() => !__eq.wild.bosses[2].g.visible && !__eq.wild.bosses[1].g.visible), 'Mushroom Queen and Ancient Golem sleep at level 12');
  await ev(() => { __eq.profile.stats.level = 17; }); await wait(800);
  check(await ev(() => __eq.wild.bosses[2].g.visible && !__eq.wild.bosses[1].g.visible && __eq.wild.markers().some((m) => m.text === '♛')), 'Level 17: the Mushroom Queen wakes in the west glade');
  await ev(() => { __eq.profile.stats.level = 19; }); await wait(800);
  check(await ev(() => __eq.wild.bosses[1].g.visible), 'Level 19: the Ancient Golem wakes on the north-east clearing of the forest');
  await ev(() => __eq.enterRegion('village')); await page.waitForFunction(() => __eq.region === 'village' && __eq.started, null, { timeout: 480000 }); await wait(600);
  check(await ev(() => __eq.wild.mobs.filter((m) => m.g.visible).every((m) => m.region === 'village')), 'Back in the village: only meadow monsters');
  await closeDialogs();
});

await run('harbor', async () => {        // Map 2 in Sunny Harbor: sea monsters, Captain Octopus, board, chests, bubbles and the two new shop games (18/11)
  await closeDialogs();
  // (01/12) an earlier group marks every monster as felled for 999 s so nothing bites during its checks (the boot group does); the forest
  // group puts its own back, this one did not: run after `boot` it counted 0 sea monsters (also before turn 88: the test's order, not the game)
  await ev(() => { __eq.wild.mobs.forEach((m) => { if (m.region === 'harbor' && !m.boss) { m.dead = 0; m.dying = 0; } }); });
  await ev(() => { const p = __eq.profile; p.flags.map2 = true; p.stats.level = 8; p.stats.hp = 9999; p.god = true; __eq.enterRegion('harbor'); });
  await page.waitForFunction(() => __eq.region === 'harbor' && __eq.started, null, { timeout: 480000 }); await wait(1000);
  await page.waitForFunction(() => __eq.wild.mobs.some((m) => m.region === 'harbor' && m.g.visible), null, { timeout: 120000 }).catch(() => {}); await wait(300);      // the monsters are shown by the first frame after arriving (a second or more on a machine without GPU)
  const vis = await ev(() => __eq.wild.mobs.filter((m) => m.g.visible).map((m) => m.kind));
  const why = vis.length === 23 ? '' : await ev(() => JSON.stringify({ region: __eq.region, started: __eq.started, room: !!__eq.room, wild: __eq.wild.region, root: __eq.wild.root.visible, all: __eq.wild.mobs.length, here: __eq.wild.mobs.filter((m) => m.region === 'harbor').length, busy: !!document.querySelector('#dialog:not(.hidden)'), map2: __eq.profile.flags.map2, level: __eq.profile.stats.level, mobs: __eq.wild.mobs.filter((m) => m.region === 'harbor').slice(0, 4).map((m) => ({ k: m.kind, dead: m.dead, dying: m.dying, boss: !!m.boss, vis: m.g.visible, away: !!m.away, inScene: (() => { let o = m.g; while (o.parent) o = o.parent; return o.isScene === true; })() })), fps: __eq.stats.fps }));      // (lượt 88) hỏng thì in luôn trạng thái để biết vì sao
  check(vis.length === 23 && vis.every((k) => ['crab', 'jelly', 'pirate', 'gull'].includes(k)), `Harbor at level 8: 23 sea monsters in four grounds, no boss yet, none from the other maps (${vis.length}) ${why}`);
  check(await ev(() => __eq.wild.signs.filter((s) => s.visible).length === 4), 'Four ground signs stand in the harbor');
  check(await ev(() => __eq.wild.mobs.filter((m) => m.region === 'harbor' && m.mixer).length === 24), 'The Blender monsters and the octopus carry their own Idle/Walk clips');
  await ev(() => { __eq.profile.stats.level = 9; }); await wait(900);
  check(await ev(() => __eq.wild.bosses[3].g.visible && __eq.wild.markers().some((m) => m.text === '♛')), 'Level 9: Captain Octopus rises by the lighthouse');
  check(await ev(() => __eq.chests.list.filter((c) => c.region === 'harbor' && c.g.visible).length === 6 && __eq.chests.list.filter((c) => c.region !== 'harbor').every((c) => !c.g.visible)), 'Six word chests in the harbor');
  check(await ev(() => __eq.spots.list.filter((s) => s.region === 'harbor' && s.sp.visible).length === 10), 'Ten word bubbles in the harbor');
  await ev(() => { __eq.wild.mobs.forEach((m) => { if (!m.boss) { m.dead = 999; m.g.visible = false; } }); __eq.teleport(-2, -0.2); }); await wait(600);
  check((await page.textContent('#prompt')).includes('Bảng nhiệm vụ'), 'Harbor quest board beside the square [' + await page.textContent('#prompt') + ']');
  await page.keyboard.press('KeyE'); await wait(400);
  check(/crabs/i.test(await page.textContent('#dialog .en')), 'The harbor board asks for crabs in English');
  await closeDialogs();
  check(await ev(() => !!(__eq.profile.hunt3 && __eq.profile.hunt3.active)), 'Harbor hunt accepted (its own record)');
  check(await ev(() => { const w = __eq.wild, m = w.mobs.find((m) => m.kind === 'crab'); m.dead = 0; w.kill(m, __eq.profile); return __eq.profile.hunt3.got === 1 && !(__eq.profile.hunt && __eq.profile.hunt.got); }), 'A defeated crab counts for the harbor hunt only');
  await closeDialogs();
  await ev(() => __eq.teleport(-24.4, 14)); await wait(600);
  check((await page.textContent('#prompt')).includes('Café'), 'Seaside Café door has its prompt');
  await ev(() => { __eq.profile.stats.gold = 500; }); await page.keyboard.press('KeyE'); await wait(500); await answerGate(); await wait(500);
  check(await ev(() => __eq.arcade.open && __eq.arcade.game.title.includes('Café')), 'E at the café door: fee and questions, then the cooking game');
  await leaveBoard();
  await ev(() => __eq.teleport(-12, -18.4)); await wait(600);
  check((await page.textContent('#prompt')).includes('Salon'), 'Beauty Salon door has its prompt');
  await ev(() => { __eq.profile.stats.gold = 500; }); await page.keyboard.press('KeyE'); await wait(500); await answerGate(); await wait(500);
  check(await ev(() => __eq.arcade.open && __eq.arcade.game.title.includes('Salon')), 'E at the salon door: fee and questions, then the beauty game');
  await leaveBoard();
  check(await ev(() => __eq.errors.length === 0), 'Harbor: no script errors');
  await ev(() => __eq.enterRegion('village')); await page.waitForFunction(() => __eq.region === 'village' && __eq.started, null, { timeout: 480000 }); await wait(600);
  check(await ev(() => __eq.wild.mobs.filter((m) => m.g.visible).every((m) => m.region === 'village')), 'Back in the village: the sea monsters are gone');
  await closeDialogs();
});

await run('extras', async () => {        // the sea extras (19/11): fishing, Sea Dex, fish market, wardrobe, family ship, pet
  await closeDialogs();
  await ev(() => { const p = __eq.profile; p.flags.map2 = true; p.stats.level = 8; p.stats.gold = 500; p.stats.hp = 9999; p.god = true; __eq.enterRegion('harbor'); });
  await page.waitForFunction(() => __eq.region === 'harbor' && __eq.started, null, { timeout: 480000 }); await wait(900);
  await ev(() => { __eq.wild.mobs.forEach((m) => { m.dead = 999; m.g.visible = false; }); __eq.teleport(33.2, 28); }); await wait(700);
  check((await page.textContent('#prompt')).includes('Câu cá'), 'The end of the fishing pier offers fishing');
  await page.keyboard.press('KeyE'); await wait(500); await answerGate(); await page.waitForFunction(() => __eq.fishing.active, null, { timeout: 120000 }); await wait(300);      // (23/11) four new words first
  check(await ev(() => __eq.fishing.active && __eq.fishing.state === 'wait'), 'E puts the rod in hand: the float is in the water and the hero waits');
  await ev(() => { const f = __eq.fishing; f.biteAt = 0; f.hold = true; }); await page.waitForFunction(() => __eq.fishing.state === 'bite', null, { timeout: 180000 });
  check((await page.textContent('#fishhud')).includes('BITE'), 'A bite shows BITE and the sliding bar');
  const fish0 = await ev(() => Object.values(__eq.profile.fish || {}).reduce((a, b) => a + b, 0)); await wait(500); await page.keyboard.press('KeyE'); await wait(400);
  check(await ev((n) => Object.values(__eq.profile.fish || {}).reduce((a, b) => a + b, 0) === n + 1, fish0), 'The mark in the green zone lands the catch in the bucket');
  // (25/12, turn 158) too early a press only says so; leaving asks once
  await page.waitForFunction(() => __eq.fishing.state === 'wait', null, { timeout: 180000 }); await ev(() => { __eq.fishing.biteAt = 1e9; }); await page.keyboard.press('KeyE'); await page.waitForFunction(() => document.getElementById('fishhud').textContent.includes('Chưa có cá'), null, { timeout: 60000 }).catch(() => {});
  check(await ev(() => __eq.fishing.active && /Chưa có cá, chờ thêm chút nhé!.*Còn \d lần thả/.test(document.getElementById('fishhud').textContent)), 'E before a bite does not end the fishing: "Chưa có cá, chờ thêm chút nhé!" and the casts left');
  await page.keyboard.press('Escape'); await page.waitForFunction(() => document.getElementById('fishhud').textContent.includes('Thôi câu cá à?'), null, { timeout: 60000 }).catch(() => {}); check(await ev(() => __eq.fishing.active && __eq.fishing.asking), 'Esc asks first'); await page.keyboard.press('Escape'); await wait(300);
  check(await ev(() => !__eq.fishing.active), 'Esc once more puts the rod away');
  await ev(() => { __eq.profile.fish = {}; __eq.profile.dex = {}; __eq.catchFish(['sardine', 'dolphin', 'boot']); });
  check(await ev(() => { const d = __eq.profile.dex; return !!d.sardine && !!d.dolphin && !d.boot && __eq.profile.fish.boot === 1 && __eq.profile.fish.sardine === 1; }), 'Catches fill the bucket; only creatures enter the Sea Dex');
  await page.keyboard.press('KeyG'); await wait(400);
  check(await page.isVisible('#dexwin') && (await page.textContent('#dexwin')).includes('sardine') && (await page.textContent('#dexwin')).includes('dolphin'), 'G opens the Sea Dex with the found creatures');
  await page.keyboard.press('Escape'); await wait(300);
  await ev(() => __eq.teleport(2, 14.6)); await wait(700);
  check((await page.textContent('#prompt')).includes('Bán'), 'The fish market buys the bucket');
  const g0 = await ev(() => __eq.profile.stats.gold); await page.keyboard.press('KeyE'); await wait(400); await closeDialogs();
  check(await ev((g) => __eq.profile.stats.gold > g && Object.keys(__eq.profile.fish).length === 0, g0), 'Selling pays gold and empties the bucket');
  await ev(() => __eq.gainItems([{ kind: 'hat', color: 'pink' }, { kind: 'shoes', color: 'blue' }])); await closeDialogs();
  await page.keyboard.press('KeyU'); await wait(400);
  check(await page.isVisible('#wardwin') && (await page.textContent('#wardwin')).includes('pink hat'), 'V opens the wardrobe with the won pieces');
  await page.click('#wardwin [data-a="wear"][data-v="hat:pink"]'); await wait(300);
  check(await ev(() => __eq.profile.wardrobe.worn.head === 'hat:pink' && __eq.player.root.getObjectByProperty('isMesh', true) !== undefined), 'Clicking a piece wears it');
  await page.keyboard.press('Escape'); await wait(300);
  await page.keyboard.press('KeyN'); await wait(400); await page.click('#journal [data-v="family"]'); await wait(300);
  check((await page.textContent('#journal')).includes('Tàu gia đình') && /Cấp \d+: (Rowboat|Sailboat|Fishing boat|Ferry)/.test(await page.textContent('#journal')), 'The journal has the family ship tab');
  await page.keyboard.press('Escape'); await wait(300);
  await page.keyboard.press('KeyP'); await wait(400);
  check(await page.isVisible('#petwin') && (await page.textContent('#petwin')).includes('seagull'), 'P offers the three pets');
  await page.click('#petwin [data-v="gull"]'); await wait(300);
  check(await ev(() => __eq.profile.pet && __eq.profile.pet.kind === 'gull' && __eq.pet.root.visible), 'Adopting shows the pet in the world');
  await page.click('#petwin [data-a="feed"]'); await wait(300);
  const right = await ev(() => __eq.petPanel.q.a); await page.click(`#petwin [data-a="ans"][data-v="${right}"]`); await wait(300);
  check(await ev(() => __eq.profile.pet.bond >= 3), 'A right answer feeds the pet and raises the bond');
  await page.keyboard.press('Escape'); await wait(300);
  await ev(() => __eq.teleport(22, 28.6)); await wait(700);
  check((await page.textContent('#prompt')).includes('Đảo Kho Báu'), 'The boat at the fishing pier offers Treasure Isle');
  await page.keyboard.press('KeyE'); await page.waitForFunction(() => __eq.region === 'isle' && __eq.started, null, { timeout: 480000 }); await wait(900);
  check(await page.isVisible('#trwin') && (await page.textContent('#trwin')).includes('Start at') || (await page.textContent('#trwin')).includes('halfway') || (await page.textContent('#trwin')).includes('Go to'), 'On Treasure Isle the English treasure map opens');
  await page.keyboard.press('Escape'); await wait(300);
  await ev(() => __eq.teleport(-18, 2)); await wait(600); await page.keyboard.press('KeyE'); await wait(400);
  check((await page.textContent('#dialog')).includes('Nothing here'), 'Digging in the wrong place says hot or cold in English'); await closeDialogs();
  await ev(() => { const g = __eq.profile.treasure.map.goal; __eq.teleport(g.x, g.z); }); await wait(600); await page.keyboard.press('KeyE'); await wait(400);
  check((await page.textContent('#dialog')).includes('found the treasure') && await ev(() => __eq.profile.treasure.total === 1 && __eq.profile.wardrobe.owned.length >= 3), 'Digging at the goal finds the treasure: gold, EXP and a new wardrobe piece'); await closeDialogs();
  await ev(() => __eq.teleport(-21.4, 2)); await wait(600);
  check((await page.textContent('#prompt')).includes('Cảng Mặt Trời'), 'The isle has its way back to the harbor'); await page.keyboard.press('KeyE'); await page.waitForFunction(() => __eq.region === 'harbor' && __eq.started, null, { timeout: 480000 }); await wait(600);
  check(await ev(() => __eq.errors.length === 0), 'Extras: no script errors');
  await ev(() => __eq.enterRegion('village')); await page.waitForFunction(() => __eq.region === 'village' && __eq.started, null, { timeout: 480000 }); await wait(600); await closeDialogs();
});

await run('forest', async () => {
  await ev(() => __eq.enterRegion('forest')); await page.waitForFunction(() => __eq.region === 'forest' && __eq.started, null, { timeout: 480000 });
  check(await ev(() => __eq.errors.length === 0 && __eq.wild.mobs.every((m) => m.region === 'forest' || !m.g.visible)), 'Forest loads, no monsters from the meadow there');
});

await run('bag', async () => {          // A6: bag screen and gear on the body
  await ev(() => { const p = __eq.profile; p.inv = { owned: ['wood_sword', 'iron_armor', 'clover'], weapon: 'wood_sword', armor: 'iron_armor', charm: 'clover', food: 2 }; __eq.setWear(); __eq.teleport(0, 13); }); await wait(300);
  check(await ev(() => !!__eq.armor && __eq.armor.parent.name === 'chest'), 'Iron armour is shown on Ngọc\'s chest');
  await page.keyboard.press('KeyI'); await wait(300);      // (25/12, turn 158) one bag: I opens the same window as V and the button
  const bag = async () => (await page.textContent('#packwin')).replace(/\s+/g, ' ');
  check(await page.isVisible('#packwin') && /Iron Armour/.test(await bag()) && /Phòng thủ 2/.test(await bag()) && /DEF: đỡ mất máu/.test(await bag()), 'I opens the bag with gear and numbers, and says in Vietnamese what DEF is [' + (await page.isVisible('#packwin')) + ' ' + (await bag()).slice(0, 160) + ']');
  await page.click('#packwin [data-a="sel"][data-id="iron_armor"]'); await wait(300); await page.click('#packwin [data-a="off"]'); await wait(300);
  check(await ev(() => !__eq.armor && __eq.profile.inv.armor === '' && __eq.profile.gear.def === 0), 'Taking the worn armour off');
  await page.click('#packwin [data-a="sel"][data-id="iron_armor"]'); await wait(300);
  check(/Iron Armour/.test(await page.textContent('#packwin .info')) && await page.isVisible('#packwin .info img'), 'A chosen thing shows its picture, its name and what can be done');
  if (await page.$('#packwin [data-a="wear"]')) await page.click('#packwin [data-a="wear"]'); await wait(300);
  check(await ev(() => !!__eq.armor && __eq.profile.gear.def === 2), 'Wearing it again');
  await page.keyboard.press('Escape'); await wait(200); check(!(await page.isVisible('#packwin')), 'Escape shuts the bag');
  await page.keyboard.press('KeyV'); await wait(200); check(await page.isVisible('#packwin') && !(await page.isVisible('#dialog')), 'V opens the same bag'); await page.keyboard.press('KeyV'); await wait(200); check(!(await page.isVisible('#packwin')), 'and shuts it');
  // the word book: Units, a word with its card, search without accents, the letters of the search open nothing
  await page.keyboard.press('KeyB'); await wait(300); check(await page.locator('#wordwin .units button').count() === 12, 'The word book has the 12 Units');
  await page.click('#wordwin .units button:nth-child(3)'); await wait(200); await page.click('#wordwin .list [data-a="word"]'); await wait(200); check((await page.textContent('#wordwin .card .big')).length > 1, 'A word opens its card');
  await page.click('#wordwin .cov'); await wait(150); check(!(await page.isVisible('#wordwin .card .mean')) && await page.isVisible('#wordwin .see'), 'The meaning can be hidden to test oneself'); await page.click('#wordwin .see'); await wait(150); check((await page.textContent('#wordwin .card .mean')).length > 1, 'and one press shows it'); await page.click('#wordwin .cov'); await wait(150);
  await page.click('#wordwin input'); await page.keyboard.type('truong', { delay: 30 }); await wait(300); check(/trường/.test(await page.textContent('#wordwin .list')) && !(await page.isVisible('#packwin')), 'Search finds trường without accents');
  for (let n = 0; n < 4 && await page.isVisible('#wordwin'); n++) { await page.keyboard.press('Escape'); await wait(150); } check(!(await page.isVisible('#wordwin')), 'Escape empties the search, then shuts the book');
  // a level gained: the card tells it, blocks no key, and goes by itself
  await ev(() => { __eq.profile.stats.level += 1; __eq.refresh(); }); check(await page.waitForFunction(() => { const e = document.getElementById('lvcard'); return e && !e.classList.contains('hidden') && /Máu/.test(e.textContent); }, null, { timeout: 60000 }).then(() => true, () => false), 'The level-up card shows what was gained');
  await page.keyboard.press('KeyV'); await wait(300); check(await page.isVisible('#packwin'), 'The card blocks no key'); await page.keyboard.press('Escape');
  check(await page.waitForFunction(() => document.getElementById('lvcard').classList.contains('hidden'), null, { timeout: 90000 }).then(() => true, () => false), 'The card goes away by itself');
});

await run('shop', async () => {         // the shop door opens the inside view: buy, wear, sell
  if (await ev(() => __eq.region !== 'village')) { await ev(() => __eq.enterRegion('village')); await page.waitForFunction(() => __eq.region === 'village' && __eq.started, null, { timeout: 480000 }); }
  await ev(() => { const p = __eq.profile; p.inv = { owned: [], weapon: '', armor: '', charm: '', food: 0 }; p.stats.gold = 300; p.stats.level = 6; __eq.setWear(); __eq.teleport(7.6, -8); }); await wait(600);
  check((await page.textContent('#prompt')).includes('Vào Village Shop'), 'Prompt at the shop door (21/11: one Village Shop)');
  await page.keyboard.press('KeyE'); await wait(500);
  check(await page.isVisible('#shopwin') && (await page.textContent('#shopwin')).includes('Iron Sword') && (await page.textContent('#shopwin')).includes('Honey Bread'), 'Inside the shop: both counters with their goods');
  const wc = await ev(async () => (await import('./src/core/rules.js')).ITEMS.wood_sword.cost);      // (24/11) the price follows the monsters' gold
  await page.click('#shopwin button[data-act="buy"][data-id="wood_sword"]'); await wait(400);
  check(await ev((c) => __eq.profile.inv.owned.includes('wood_sword') && __eq.profile.stats.gold === 300 - c && !!__eq.sword, wc), 'Buy: gold paid, sword in her hand');
  await page.click('#shopwin button[data-act="sell"][data-id="wood_sword"]'); await wait(400);
  check(await ev((c) => !__eq.profile.inv.owned.includes('wood_sword') && __eq.profile.stats.gold === 300 - c + Math.floor(c / 2) && !__eq.sword, wc), 'Sell: half the price back, sword gone');
  // (25/12, turn 158) a wrong press on Sell can be taken back for the same gold; the buttons under the title go to the counters; the word quest has only words of this shelf
  await page.click('#shopwin .msg [data-act="undo"]'); await wait(300); check(await ev((c) => __eq.profile.inv.owned.includes('wood_sword') && __eq.profile.stats.gold === 300 - c && !!__eq.sword, wc), 'Buy back: the same gold, the sword is in her hand again');
  await page.click('#shopwin nav [data-id="market"]'); await wait(200); check(await ev(() => { const r = document.querySelector('#shopwin .room').getBoundingClientRect(), t = document.querySelector('#shopwin .counter[data-c="market"]').getBoundingClientRect().top; return t < r.bottom - 60; }), 'The button "Bán đồ" brings the market counter into sight');
  await page.click('#shopwin [data-act="quest"][data-k="forge"]'); await wait(200); check(await ev(async () => { const { shopList } = await import('./src/core/rules.js'), s = new Set(shopList('forge')); return __eq.shopWin.quiz.list.every((t) => t.opts.every((w) => s.has(w.id))) && !document.querySelector('#shopwin [data-act="quest"]') && !document.querySelector('#shopwin [data-act="talk"][data-k="forge"]'); }), 'Word quest: every answer stands on this shelf; Talk and a second quest wait');
  { const g = await ev(() => __eq.profile.stats.gold); for (let i = 0; i < 3; i++) { await page.keyboard.press('Digit' + (1 + await ev(() => __eq.shopWin.quiz.list[__eq.shopWin.quiz.n].a))); await wait(250); } check(await ev((g) => !__eq.shopWin.quiz && __eq.profile.stats.gold > g, g), 'Word quest: three right answers with the keys 1–3 pay'); }
  await page.click('#shopwin button[data-act="sell"][data-id="wood_sword"]'); await wait(300);      // empty hands again: with a sword a click on the ground is a swing (the group `admin` walks by clicks)
  await page.keyboard.press('Escape'); await wait(300);
  check(!(await page.isVisible('#shopwin')), 'Esc leaves the shop');
});

await run('intro', async () => {        // a new child starts in front of their own home (20/11; before: by boat) (?intro=1 shows it to tests)
  await ev(() => __eq.pause(true)); const tp = await browser.newPage({ viewport: { width: 1024, height: 700 } }); tp.setDefaultTimeout(120000); await tp.goto(url + '?intro=1');
  await tp.waitForFunction(() => globalThis.__eq && document.getElementById('loading').classList.contains('hidden') && !document.getElementById('menu').classList.contains('hidden'), null, { timeout: 180000 });
  await tp.click('#mnew'); await tp.fill('#mname', 'Boat'); await tp.click('[data-g="6"]'); await tp.click('#mgo');
  await tp.waitForFunction(() => __eq.started, null, { timeout: 120000 }); await tp.evaluate(() => { __eq.friendsStay = true; }); await tp.waitForTimeout(1500);
  check((await tp.textContent('#dialog')).includes('Kingdom of Words') && !(await tp.isVisible('[data-act="skip"]')), 'Opening story first, with no skip button');
  for (let k = 0; k < 6 && await tp.isVisible('#dialog'); k++) { await tp.keyboard.press('KeyE'); await tp.waitForTimeout(250); }
  await tp.waitForTimeout(800);
  check(await tp.evaluate(() => { const lot = __eq.homes.lotOf(__eq.profile); return !!lot && __eq.profile.flags.arrived && Math.hypot(__eq.player.pos.x - (lot.h.door[0] + 1.8), __eq.player.pos.z - lot.h.door[1]) < 1.5; }), 'After the story the new child stands in front of their own home door');
  check(await tp.evaluate(() => __eq.errors.length === 0), 'Intro page: no script errors');
  await tp.close(); await ev(() => __eq.pause(false));
});

await run('admin', async () => {        // admin account (password 321) and click-to-walk (18/11)
  await closeDialogs(); await ev(() => __eq.teleport(0, 13)); await wait(600);
  const box = await page.locator('#view').boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.8); await page.mouse.down(); await page.mouse.up(); await wait(400);
  check(await ev(() => !!__eq.player.route && __eq.player.route.length > 0), 'A short click on the ground plans a walk there');
  await ev(() => { __eq.player.route = null; });
  await ev(() => __eq.pause(true)); const tp = await browser.newPage({ viewport: { width: 1280, height: 720 } }); tp.setDefaultTimeout(120000); await tp.goto(url);
  await tp.waitForFunction(() => globalThis.__eq && document.getElementById('loading').classList.contains('hidden') && !document.getElementById('menu').classList.contains('hidden'), null, { timeout: 180000 });
  await tp.click('#madmin'); await tp.fill('#mpass', '123'); await tp.click('#mpok');
  check((await tp.textContent('#mpmsg')).includes('Sai'), 'Admin: a wrong password is refused');
  await tp.fill('#mpass', '321'); await tp.click('#mpok'); await tp.waitForFunction(() => __eq.started, null, { timeout: 120000 }); await tp.evaluate(() => { __eq.friendsStay = true; }); await tp.waitForTimeout(800);
  check(await tp.isVisible('#adminbtn'), 'Admin: the 🛠 button appears');
  await tp.click('#adminbtn'); await tp.waitForTimeout(400);
  check(await tp.isVisible('#admin') && (await tp.textContent('#admin')).includes('Nữ hoàng Nấm'), 'Admin panel lists places in every map');
  // (13/12, turn 115) "Tuần này của con": one button a child; the page shows the seven days, the words and what to do
  // the second page has a store of its own with no child in it: one is put in (a copy of the admin's own profile with a few missed words), then the panel is drawn again
  await tp.evaluate(() => { const kid = JSON.parse(JSON.stringify(__eq.profile)); kid.id = 'kid_week'; kid.name = 'Bé Thử'; kid.admin = false; kid.words = {}; ['a', 'b', 'c'].forEach((w, i) => { kid.words['g6_u01:' + w] = { box: 0, due: 0, seen: 3, right: 1, wrong: 3 - i, firstTry: 0, hints: 0, ms: 9, last: 0 }; }); __eq.admin.api.profiles().push(kid); __eq.admin.render(); }); await tp.waitForTimeout(300);
  { const kids = await tp.evaluate(() => [...document.querySelectorAll('#admin [data-a="week"]')].map((b) => b.textContent)); check(kids.length >= 1 && !(await tp.isVisible('#admin .adweek')), `Admin: the weekly page has a button for each child, closed at first [${kids.join(' | ')}]`);
    if (kids.length) { await tp.click('#admin [data-a="week"]'); await tp.waitForTimeout(400); const t = (await tp.isVisible('#admin .adweek')) ? await tp.textContent('#admin .adweek') : '';
      check(t.includes('Từng ngày') && t.includes('Nên làm') && t.includes('Từ sai nhiều nhất') && (t.match(/(CN|T[2-7]) \d\d\/\d\d/g) || []).length === 7, `Admin: a child's week opens with its seven days, the missed words and the advice [${t.slice(0, 90).replace(/\s+/g, ' ')}…]`);
      await tp.click('#admin [data-a="week"]'); await tp.waitForTimeout(300); check(!(await tp.isVisible('#admin .adweek')), 'Admin: the same button closes the week'); } }
  // (26/12, turn 162) the real page, opened in an account of grade 6: words of grade 8 have their meanings, and the grade of the child is changed after a question and saved
  await tp.evaluate(() => { const k = __eq.admin.api.profiles().find((o) => o.id === 'kid_week'); k.words = { 'g8_u03:awesome': { box: 0, due: 0, seen: 3, right: 1, wrong: 2, firstTry: 0, hints: 0, ms: 9, last: 0 } }; k.grade = 8; __eq.admin.render(); }); await tp.click('#admin [data-a="week"][data-v="kid_week"]');
  check(await tp.waitForFunction(() => /awesome \(tuyệt vời\)/.test(document.querySelector('#admin .adweek').textContent), null, { timeout: 60000 }).then(() => true, () => false), 'Admin: the missed words of a child in another grade have their meanings');
  await tp.click('#admin [data-a="grade-open"]'); await tp.click('#admin [data-a="grade-ask"][data-v="9"]'); await tp.waitForTimeout(1000); await tp.click('#admin [data-a="grade-yes"]'); await tp.waitForTimeout(300);
  check(await tp.evaluate(() => { const st = JSON.parse(localStorage.getItem('english-quest-web')).profiles, k = st.find((o) => o.id === 'kid_week'); return k.grade === 9 && !!k.words['g8_u03:awesome'] && st.find((o) => o.admin).grade === 6 && __eq.profile.grade === 6 && /Đã đổi Bé Thử sang lớp 9/.test(document.querySelector('#admin .adweek').textContent); }), 'Admin: the grade of that child is changed and saved, nothing else');
  await tp.click('#admin [data-a="week"][data-v="kid_week"]');
  // (25/12, turn 158) three tabs; taking a child away is the last thing on the last one, and its question goes away
  check(await tp.isVisible('#admin [data-a="week"]') && !(await tp.isVisible('#admin [data-a="del"]')), 'Admin: opens on "Con học thế nào", nothing to delete in sight');
  await tp.click('#admin nav [data-v="tools"]'); await tp.waitForTimeout(200); await tp.dblclick('#admin [data-a="del"][data-v="kid_week"]'); check(await tp.evaluate(() => __eq.admin.api.profiles().some((o) => o.id === 'kid_week')), 'Admin: a double click on "Xoá…" deletes nobody'); await tp.evaluate(() => { __eq.admin.act('undel'); });
  const asked = await tp.evaluate(() => { document.querySelector('#admin [data-a="del"][data-v="kid_week"]').click(); return document.querySelector('#admin .danger').textContent; }); check(asked.includes('Bé Thử') && /cấp \d+/.test(asked), 'Admin: deleting asks with the name and the level');      // read at once: the question lives five seconds and this machine is slow
  await tp.waitForFunction(() => !document.querySelector('#admin [data-a="del2"]'), null, { timeout: 30000 }); check(await tp.evaluate(() => __eq.admin.api.profiles().some((o) => o.id === 'kid_week')), 'Admin: after five seconds the question is gone and the child is still there');
  await tp.click('#admin [data-a="unlock"]'); await tp.waitForTimeout(600);
  check(await tp.evaluate(() => __eq.profile.flags.map2 && __eq.profile.flags.forest_open && __eq.profile.flags.bridge_fixed), 'Admin: unlock everything');
  await tp.click('#admin [data-a="go"]:has-text("Nữ hoàng Nấm")'); await tp.waitForFunction(() => __eq.region === 'forest' && __eq.started, null, { timeout: 480000 }); await tp.waitForTimeout(600);
  check(await tp.evaluate(() => Math.hypot(__eq.player.pos.x + 40, __eq.player.pos.z + 24) < 4), 'Admin: jump straight to the Map 2 boss');
  check(await tp.evaluate(() => __eq.errors.length === 0), 'Admin page: no script errors');
  await tp.close(); await ev(() => __eq.pause(false));
});

await run('voice', async () => {         // (24/11) a word bubble pays only after the child reads the word aloud well (a fake speech service stands in for the browser's)
  await ev(() => { window.__heard = ['nothing']; window.SpeechRecognition = class { start() { setTimeout(() => this.onresult({ results: [window.__heard.map((t) => ({ transcript: t }))] }), 60); } stop() {} }; __eq.voiceDisable(false); });
  await ev(() => __eq.enterRegion('village')); await page.waitForFunction(() => __eq.region === 'village' && __eq.started, null, { timeout: 480000 }); await wait(600);
  const sp = await ev(() => { const s = __eq.spots.list.find((s) => s.region === 'village' && s.sp.visible); return s ? { x: s.x, z: s.z, i: s.i } : null; });
  check(!!sp, 'A word bubble is waiting in the village');
  await ev((sp) => { __eq.teleport(sp.x, sp.z); const it = __eq.spots.interact({ x: sp.x, z: sp.z }); it.run(); }, sp); await wait(400);
  const gold0 = await ev(() => __eq.profile.stats.gold);
  await closeDialogs(); await wait(300);
  check(await page.isVisible('#readcard:not(.hidden)'), 'After the card, the reading card asks the child to read aloud');
  // (25/12, turn 158) the keys stay with the card; "Để sau" is there from the start and nothing is lost
  await page.keyboard.press('KeyV'); await wait(200); check(await page.isVisible('#readcard:not(.hidden)') && !(await page.isVisible('#packwin')) && (await page.textContent('#readcard')).includes('Còn 3 lần thử') && await page.isVisible('#readcard [data-a="later"]'), 'The reading card: V opens no bag behind it, three tries and "Để sau" are shown');
  await page.keyboard.press('Escape'); await wait(300); check(!(await page.isVisible('#readcard:not(.hidden)')) && await ev((i) => __eq.spots.list.find((s) => s.i === i).sp.visible, sp.i), 'Escape puts it off: the bubble stays'); check(await ev((i) => __eq.spots.left().filter((o) => o.off).map((o) => o.id).join() === 'b' + i, sp.i), 'The bubble she put off is counted, and the arrow leaves it alone'); await ev((sp) => { __eq.spots.interact({ x: sp.x, z: sp.z }).run(); }, sp); await wait(400); await closeDialogs(); await wait(300);
  const word = await page.textContent('#readcard .w');      // the second visit may bring another word
  await page.click('#readcard button.mic'); await wait(500);
  check(await ev((g) => __eq.profile.stats.gold === g, gold0) && await ev((i) => __eq.spots.list.find((s) => s.i === i).sp.visible, sp.i), 'A wrong reading earns nothing and the bubble stays');
  await ev((w) => { window.__heard = ['xx', w]; }, word); await page.click('#readcard button.mic'); await wait(1500);
  try { await page.waitForFunction((g) => __eq.profile.stats.gold > g, gold0, { timeout: 25000 }); } catch (e) { /* reported below */ }      // (24/11) the bigger village draws slowly on a machine without a GPU
  check(await ev((g) => __eq.profile.stats.gold > g, gold0) && !(await ev((i) => __eq.spots.list.find((s) => s.i === i).sp.visible, sp.i)), 'A good reading pays out and uses the bubble up');
  await closeDialogs();
  await ev(() => __eq.voiceDisable(true)); await ev((sp2) => { const s = __eq.spots.list.find((s) => s.region === 'village' && s.sp.visible); if (s) { __eq.teleport(s.x, s.z); __eq.spots.interact({ x: s.x, z: s.z }).run(); } }, null); await wait(300); await closeDialogs(); await wait(400);
  check(!(await page.isVisible('#readcard:not(.hidden)')), 'Where speech cannot be checked the old flow runs (no reading card)');
  await closeDialogs(); check(await ev(() => __eq.errors.length === 0), 'No script errors in the reading flow ' + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
});
await run('world', async () => {         // (24/11) the world map; (18/12, turn 131) gates at the map edges
  await ev(() => { const p = __eq.profile; p.flags.forest_open = true; p.flags.map2 = false; delete p.flags.boss2; delete p.flags.boss1; p.stats.level = 10; p.gates = { 10: true }; __eq.enterRegion('village'); }); await page.waitForFunction(() => __eq.region === 'village' && __eq.started, null, { timeout: 480000 }); await wait(800);      // (24/11) the forest needs level 10 and the owl's exam, the sea needs the Slime King and level 5
  // (18/12, turn 131, "hướng 2") gates at the edge of the map: walk through; a locked road says what is missing; a boat needs E
  check(await ev(() => !!__eq.portals && __eq.portals.children.length === 2), 'The village has two gates: the forest gate and the boat at the dock');
  await ev(() => __eq.teleport(17.79, 13)); await wait(600);
  await page.waitForFunction(() => /thuyền/.test(document.querySelector('#prompt').textContent), null, { timeout: 45000 }).catch(() => {});
  { const t = await page.textContent('#prompt'); check(t.includes('Đi thuyền tới Cảng'), `At the dock the boat waits for E [${t}]`); }
  await page.keyboard.press('KeyE'); await page.waitForFunction(() => !document.getElementById('dialog').classList.contains('hidden'), null, { timeout: 60000 });
  check((await page.textContent('#dialog')).includes('Vua Slime') && await ev(() => __eq.region === 'village'), 'The harbour boat is locked and says what is missing (the Slime King, level 5)');
  for (let k = 0; k < 6 && await ev(() => !document.getElementById('dialog').classList.contains('hidden')); k++) { await page.keyboard.press('KeyE'); await wait(300); }
  await ev(() => __eq.teleport(-30, -38)); await wait(400); await ev(() => __eq.teleport(-30, -41.4));
  await page.waitForFunction(() => __eq.region === 'forest' && __eq.started, null, { timeout: 480000 }); await wait(800);
  { const at = await ev(() => [__eq.player.pos.x, __eq.player.pos.z]); check(await ev(() => __eq.portals && __eq.portals.children.length === 2 && __eq.profile.region === 'forest') && Math.hypot(at[0] + 30, at[1] - 49) < 2, `Walking through the forest gate took the hero into the forest, by its gate home (${at.map((v) => v.toFixed(1))})`); }
  await wait(1500); check(await ev(() => __eq.region === 'forest'), 'Arriving beside the gate home does not send the hero back');
  await ev(() => __eq.teleport(-67.5, 39)); await wait(400); await ev(() => __eq.teleport(-74.48, 43));
  await page.waitForFunction(() => !document.getElementById('dialog').classList.contains('hidden'), null, { timeout: 60000 });
  check((await page.textContent('#dialog')).includes('Golem') && await ev(() => __eq.region === 'forest' && Math.hypot(__eq.player.pos.x + 74.48, __eq.player.pos.z - 43) > 2.6), 'The desert gate at the west edge of the forest is locked until the forest is finished, and the hero steps back');
  for (let k = 0; k < 6 && await ev(() => !document.getElementById('dialog').classList.contains('hidden')); k++) { await page.keyboard.press('KeyE'); await wait(300); }
  await ev(() => __eq.teleport(-30, 52)); await wait(400); await ev(() => __eq.teleport(-30, 57.5));
  await page.waitForFunction(() => __eq.region === 'village' && __eq.started, null, { timeout: 480000 }); await wait(800);
  await page.keyboard.press('KeyO'); await wait(500);
  check(await page.locator('#worldwin .node').count() === 12 && await page.locator('#worldwin .node.soon').count() === 0 && await page.locator('#worldwin .node.lock').count() >= 9, 'O opens the world map: twelve maps, all built, the far ones locked');
  await page.click('#worldwin .node[data-id="desert"]'); await wait(200);
  { const t = await page.textContent('#worldwin .info'); check(t.includes('🔒') && t.includes('Sa mạc') && !t.includes('sắp mở'), 'A locked map says what is missing: ' + t.replace(/\s+/g, ' ').slice(0, 120)); }
  await page.click('#worldwin .x'); await wait(200);
  check(!(await page.isVisible('#worldwin')) && await ev(() => __eq.errors.length === 0), 'The map closes, no script errors ' + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
});
// (13/12) helpers of the talks that ask questions (hoisted from the `lands` group: the `sam` group uses them too)
const prompt = async (re) => { await page.waitForFunction((src) => new RegExp(src).test(document.querySelector('#prompt').textContent), re.source, { timeout: 45000 }).catch(() => {}); return page.textContent('#prompt'); };
const solve = () => ev(async () => {          // the right option of the question on screen; -1 when it is not a question this test knows
  if (!document.querySelector('#dialog .opts')) return -1;
  const en = document.querySelector('#dialog .en').textContent, opts = __eq.ui.options || [], cards = [...__eq.chests.api.cards(), ...Object.keys(__eq.profile.words).map(__eq.cardOf).filter(Boolean)];
  if (en.includes('___')) { const G = await import('./src/core/grammar.js'), g = Object.values(G.GRAMMAR).flat().find((x) => x.q === en); if (g) return opts.indexOf(g.options[g.a]);
    const X = await import('./src/core/examples.js'), c = cards.find((x) => X.exampleOf(x.id) === en && opts.includes(x.word)); return c ? opts.indexOf(c.word) : -1; }      // (13/12) a word's example sentence with the word taken out
  const mean = /What does "(.+)" mean/.exec(en); if (mean) { const c = cards.find((x) => x.word === mean[1] && opts.includes(x.vi)); return c ? opts.indexOf(c.vi) : -1; }
  const word = /Which word means "(.+)"\?/.exec(en); if (word) { const c = cards.find((x) => x.vi === word[1] && opts.includes(x.word)); return c ? opts.indexOf(c.word) : -1; }
  { const RS = await import('./src/core/residents.js'), item = RS.all().flatMap((r) => [...(r.note ? r.note.ask : []), ...(r.message ? [r.message.ask] : [])]).find((x) => x.q === en); if (item) return opts.indexOf(item.options[0]); }      // (14/12, Gói 3) a resident's notebook or message
  { const RD = await import('./src/core/readings.js'), item = Object.values(RD.READINGS).flatMap((g) => Object.values(g).flatMap((r) => r.ask)).find((x) => x.q === en); if (item) return opts.findIndex((o) => o === item.options[0] || o.startsWith(item.options[0] + ' ')); }      // (16/12, Gói 4 A1) a reading passage (True / False shows as "True · Đúng")
  const say = (__eq.ui.pages && __eq.ui.pages[0] && __eq.ui.pages[0].say) || '';      // (13/12, turn 116) listening questions: what is read aloud is on the page as `say`
  if (/Listen to the sentence/.test(en)) return opts.findIndex((o) => new RegExp(`\\b${o.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(say));
  if (/Listen! Which word did you hear/.test(en)) return opts.indexOf(say);
  return -1;
});
const talkThrough = async (max = 70, stopAtType = false) => {      // pages with E, questions with their right answer, any other choice with its first option, until the talk closes
  let asked = 0, unknown = 0; const forms = {};
  for (let k = 0; k < max && await page.isVisible('#dialog'); k++) {
    const before = await ev(() => { const e = document.querySelector('#dialog .en'); return e ? e.textContent : ''; }), choice = await page.isVisible('#dialog .opts'), i = choice ? await solve() : -1;
    const form = await ev(() => (__eq.ui.input ? __eq.ui.input.kind : ''));      // (13/12, turn 115) a word to type, a sentence to put in order
    if (form === 'type' && stopAtType) break;
    if (form) {
      if (form === 'type') { const word = await ev(() => __eq.ui.input.word); for (const ch of word.toLowerCase().replace(/[^a-z]/g, '')) await page.keyboard.press('Key' + ch.toUpperCase()); }
      else for (let n = 0; n < 12; n++) { const d = await ev(() => { const inp = __eq.ui.input; if (!inp || inp.kind !== 'build' || inp.picked.length >= inp.tiles.length) return -1; const want = inp.answer[inp.picked.length], left = inp.tiles.map((t, j) => (t.used ? -1 : j)).filter((j) => j >= 0); return left.findIndex((j) => inp.tiles[j].t === want); }); if (d < 0) break; await page.keyboard.press('Digit' + (d + 1)); }
      await wait(200); asked += 1; forms[form] = (forms[form] || 0) + 1; await page.keyboard.press('Enter');
      await page.waitForFunction((b) => { const d = document.querySelector('#dialog'), e = document.querySelector('#dialog .en'); return !d || d.classList.contains('hidden') || !e || e.textContent !== b || !__eq.ui.input; }, before, { timeout: 15000 }).catch(() => {}); await wait(150); continue;
    }
    if (choice && /🔊 Listen/.test(before)) { const k = /sentence/.test(before) ? 'hear' : 'listen'; forms[k] = (forms[k] || 0) + 1; forms.said = (forms.said || []).concat([await ev(async () => { const S = await import('./src/ui/speech.js'); return [S.lastSaid(), S.clean((__eq.ui.pages[0] || {}).say || '')]; })]); }
    if (choice && i >= 0) asked += 1; else if (choice && !/Shall we learn/.test(before)) unknown += 1;
    await page.keyboard.press(choice ? 'Digit' + (Math.max(0, i) + 1) : 'KeyE');
    await page.waitForFunction((b) => { const d = document.querySelector('#dialog'), e = document.querySelector('#dialog .en'); return !d || d.classList.contains('hidden') || !e || e.textContent !== b; }, before, { timeout: 15000 }).catch(() => {}); await wait(150);
  }
  return { asked, unknown, forms, open: await page.isVisible('#dialog') };
};
await run('lands', async () => {         // (27/11) the nine lands of maps 4-12, one after the other (about 25 minutes without a GPU): each loads, shows only its own monsters, and its keeper (with the daily lesson), owl, shop, hunt board, game masters, chest, word bubble, portal and guard are there and answer
  const { LAND, LAND_GAMES } = await import(new URL('../src/core/regions/lands.js', import.meta.url)), W = await import(new URL('../src/core/world.js', import.meta.url));
  const only = process.argv.includes('--lands') ? process.argv[process.argv.indexOf('--lands') + 1].split(',') : null;      // --lands desert,sky: only these
  const pad = (n) => String(n).padStart(2, '0');
  await ev(async () => { (await import('./src/ui/speech.js')).setVoice(false); });      // no "listen and choose" questions: this test cannot hear (the third word of a lesson is a listening one when the voice is on)
  for (const land of Object.keys(LAND)) {
    if (only && !only.includes(land)) continue;
    const d = LAND[land], t0 = Date.now();
    await closeDialogs();
    await ev((l) => { const p = __eq.profile; p.god = true; p.stats.level = 70; p.stats.hp = 99999; p.stats.gold = 9000; p.gates = Object.fromEntries([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70].map((g) => [g, true])); if (p.lessonDay) delete p.lessonDay[l]; __eq.friendsStay = true; __eq.enterRegion(l); }, land);
    await page.waitForFunction((l) => __eq.region === l && __eq.started, land, { timeout: 480000 });
    await ev((l) => { __eq.wild.mobs.forEach((m) => { if (m.region === l && !m.boss) { m.dead = 0; m.dying = 0; } }); }, land);      // an earlier group may have felled the monsters of every land that was loaded
    await page.waitForFunction((l) => __eq.wild.mobs.some((m) => m.region === l && !m.boss && m.g.visible), land, { timeout: 180000 }).catch(() => {}); await wait(600); await closeDialogs();
    const st = await ev((l) => { const w = __eq.wild, mine = w.mobs.filter((m) => m.region === l && !m.boss), vis = w.mobs.filter((m) => m.g.visible && !m.boss), cards = __eq.chests.api.cards();
      return { mine: mine.length, vis: vis.length, own: vis.every((m) => m.region === l), kinds: new Set(mine.map((m) => m.kind)).size, boss: (w.bosses || []).filter((b) => b.def.region === l).map((b) => ({ name: b.def.name, shown: b.g.visible })),
        cards: cards.length, unit: (cards[0] || {}).id || '', grade: __eq.profile.grade, buddies: __eq.buddies.filter((b) => b.npc.root.visible).length, crowd: !!__eq.crowd.on, portals: __eq.portals ? __eq.portals.children.length : 0, saved: __eq.profile.region }; }, land);
    check(st.saved === land && st.own && st.vis === st.mine && st.mine >= 20 && st.kinds >= 4, `${land}: the land loads and only its own monsters are out (${st.vis} of ${st.mine}, ${st.kinds} kinds)`);
    check(st.cards >= 8 && st.unit.startsWith(`g${st.grade}_u${pad(d.no)}:`), `${land}: the words are Unit ${d.no} of the child's grade (${st.cards} cards, ${st.unit})`);
    check(st.boss.length === 1 && st.boss[0].shown, `${land}: its guard is there at the top level (${st.boss.map((b) => b.name + (b.shown ? '' : ' HIDDEN')).join(', ') || 'none'})`);
    check(st.buddies === 2 && st.crowd && st.portals >= 1, `${land}: Kit and Mai, the other explorers and the gates are there (${st.buddies} friends, crowd ${st.crowd}, ${st.portals} gates)`);
    { const RS = await import(new URL('../src/core/residents.js', import.meta.url)), want = (RS.RESIDENTS[land] || []).map((r) => r.id);      // (14/12, Gói 3 B1) the people at the far landmarks
      if (want.length) { const got = await ev((ids) => ids.map((i) => { const f = __eq.friends.find((x) => x.resident === i); return f && f.npc.x < 1e5 ? i : null; }).filter(Boolean), want); check(got.length === want.length, `${land}: its residents stand at their landmarks (${got.join(', ')})`); } }
    // the keeper and the daily lesson: five words (one of them typed again), two sentences of the unit's grammar and one sentence put in order (13/12, turn 115)
    const who = await ev((l) => { const f = __eq.friends.find((x) => x.region === l && x.role === 'keeper'); if (!f) return ''; __eq.teleport(f.npc.x + 0.9, f.npc.z + 0.9); return f.who; }, land);
    { const t = await prompt(/Nói chuyện với/); check(!!who && t.includes(who), `${land}: the keeper answers E [${t}]`); }
    const exp0 = await ev(() => __eq.profile.skills && __eq.profile.skills.grammar ? __eq.profile.skills.grammar.attempts : 0);
    await page.keyboard.press('KeyE'); await wait(500); const talk = await talkThrough();
    const les = await ev((l) => ({ n: (__eq.profile.lessons || {})[l] || 0, day: !!(__eq.profile.lessonDay || {})[l], gram: (__eq.profile.skills && __eq.profile.skills.grammar ? __eq.profile.skills.grammar.attempts : 0) }), land);
    check(les.n >= 1 && les.day && talk.asked === 9 && talk.unknown === 0 && !talk.open && les.gram - exp0 === 3 && talk.forms.type === 1 && talk.forms.build === 1, `${land}: ${who}'s lesson runs to its end: 5 words, 1 word typed, 2 grammar sentences, 1 sentence put in order (${talk.asked} answered, ${talk.unknown} not understood, grammar counted ${les.gram - exp0}, forms ${JSON.stringify(talk.forms)})`);
    await closeDialogs();
    // the owl, the shop, the hunt board
    const owl = await ev((l) => { const f = __eq.friends.find((x) => x.region === l && x.role === 'owl'); if (!f) return false; __eq.teleport(f.npc.x + 0.9, f.npc.z + 0.9); return true; }, land);
    { const t = owl ? await prompt(/Cú Mèo/) : ''; check(owl && t.includes('Cú Mèo'), `${land}: the owl is here for the reviews and the exam [${t}]`); }
    await ev(([x, z]) => __eq.teleport(x, z), d.shopAt);
    { const t = await prompt(/Cửa hàng/); check(t.includes('Cửa hàng'), `${land}: the shop answers E [${t}]`); await page.keyboard.press('KeyE'); await wait(400);
      for (let k = 0; k < 8 && !(await page.isVisible('#shopwin')); k++) { await page.keyboard.press('KeyE'); await wait(600); }
      const goods = await page.isVisible('#shopwin') ? await ev(() => document.querySelectorAll('#shopwin button[data-act="buy"]').length) : -1;
      check(goods >= 4, `${land}: the shop opens with goods to buy (${goods})`);
      for (let k = 0; k < 4 && await page.isVisible('#shopwin'); k++) { await page.keyboard.press('Escape'); await wait(700); }
      check(!(await page.isVisible('#shopwin')) && await ev(() => !__eq.room), `${land}: Esc leaves the shop`); }
    await ev(([x, z]) => __eq.teleport(x + 1.2, z + 1), [d.board.x, d.board.z]);
    { const t = await prompt(/Bảng nhiệm vụ/); check(t.includes('Bảng nhiệm vụ'), `${land}: the hunt board answers E [${t}]`); }
    // the game masters, a chest, a word bubble, the portal
    for (const g of LAND_GAMES.filter((x) => x.region === land)) { await ev(([x, z]) => __eq.teleport(x + 0.9, z + 1.1), [g.x, g.z]); const t = await prompt(new RegExp(g.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))); check(!!t && t.startsWith(g.text), `${land}: game master ${g.host ? g.host.name : g.id} [${t}]`); }
    await ev(([x, z]) => __eq.teleport(x + 0.8, z + 0.6), d.chests[0]);
    { const t = await prompt(/[Rr]ương/); check(/[Rr]ương/.test(t), `${land}: a chest stands where the map says [${t}]`); }
    await ev(([x, z]) => __eq.teleport(x + 0.6, z + 0.5), d.spots[0]);
    { const t = await prompt(/bong bóng chữ/); check(t.includes('bong bóng chữ'), `${land}: a word bubble floats where the map says [${t}]`); }
    check(await ev((n) => __eq.portals && __eq.portals.children.length === n, W.gatesOf(land).length) && W.gatesOf(land).length >= 1, `${land}: its gates stand at the edge of the map (${W.gatesOf(land).map((g) => g.to).join(', ')})`);      // (18/12, turn 131) walking through them: tests/quick.mjs 'world'
    check(await ev(() => __eq.errors.length === 0), `${land}: no script errors (${((Date.now() - t0) / 1000).toFixed(0)} s)` + (await ev(() => (__eq.errors.length ? ' ' + __eq.errors.join(' | ').slice(0, 300) : ''))));
  }
});

await run('residents', async () => {     // (14/12, Gói 3 B1) the people at the far landmarks: Amir's notebook at the obelisk, then his message carried across the desert to Nadia at the Sand Ruins
  await closeDialogs();
  await ev(async () => { (await import('./src/ui/speech.js')).setVoice(false); const p = __eq.profile; p.god = true; p.stats.level = 22; p.stats.exp = 0; p.stats.hp = 99999; p.residents = {}; p.gates = Object.fromEntries([5, 10, 15, 20].map((g) => [g, true])); __eq.friendsStay = true; if (__eq.region !== 'desert') __eq.enterRegion('desert'); });
  await page.waitForFunction(() => __eq.region === 'desert' && __eq.started, null, { timeout: 480000 }); await wait(800); await closeDialogs();
  const RSurl = './src/core/residents.js', stateOf = (id) => ev(async ([u, i]) => (await import(u)).stateOf(__eq.profile, i), [RSurl, id]);
  const goTo = (id) => page.waitForFunction((i) => { const f = __eq.friends.find((x) => x.resident === i); if (!f) return false; __eq.teleport(f.npc.x + 0.9, f.npc.z + 0.9); const e = document.querySelector('#prompt'); return !e.classList.contains('hidden') && e.textContent.includes(f.who); }, id, { timeout: 60000, polling: 700 }).catch(() => {});
  const shown = await ev(() => __eq.friends.filter((f) => f.resident && f.region === 'desert').map((f) => ({ id: f.resident, vis: f.npc.x < 1e5, x: Math.round(f.npc.x), z: Math.round(f.npc.z) })));
  check(shown.length === 2 && shown.every((f) => f.vis && Math.hypot(f.x, f.z - 56) > 40), `Two residents stand in the desert (placed: more than 55 m away they are not drawn, on purpose), at the far landmarks (${JSON.stringify(shown)})`);
  check(await stateOf('nadia') === 'wait', 'Before Amir, Nadia has nothing to ask');
  await goTo('amir'); { const t = await page.textContent('#prompt'); check(/Amir/.test(t) && /sổ tay/.test(t), `Amir answers E and asks for help with his notebook [${t}]`); }
  const before = await ev(() => ({ exp: __eq.profile.stats.exp, lv: __eq.profile.stats.level, gold: __eq.profile.stats.gold }));
  await page.keyboard.press('KeyE'); await wait(400); const t1 = await talkThrough();
  const mid = await ev(() => ({ exp: __eq.profile.stats.exp, lv: __eq.profile.stats.level, gold: __eq.profile.stats.gold }));
  check(t1.asked === 2 && t1.unknown === 0 && !t1.open && await stateOf('amir') === 'carry' && await stateOf('nadia') === 'deliver', `Amir's notebook: two questions, then his message for Nadia (${t1.asked} answered, ${t1.unknown} not understood)`);
  check((mid.lv > before.lv || mid.exp > before.exp) && mid.gold > before.gold, `Reading the notebook pays EXP and gold (${JSON.stringify(before)} -> ${JSON.stringify(mid)})`);
  await goTo('nadia'); { const t = await page.textContent('#prompt'); check(/Nadia/.test(t) && /lời nhắn/.test(t), `Nadia, on the other side of the desert, waits for the message [${t}]`); }
  await page.keyboard.press('KeyE'); await wait(400); const t2 = await talkThrough();
  const end = await ev(() => ({ exp: __eq.profile.stats.exp, lv: __eq.profile.stats.level, gold: __eq.profile.stats.gold }));
  check(t2.asked === 1 && t2.unknown === 0 && !t2.open && await stateOf('nadia') === 'done' && await stateOf('amir') === 'done', `Nadia asks one question about the message; both jobs are done (${t2.asked} answered)`);
  check((end.lv > mid.lv || end.exp > mid.exp) && end.gold > mid.gold, `Delivering the message pays too (${JSON.stringify(mid)} -> ${JSON.stringify(end)})`);
  await goTo('amir'); await page.keyboard.press('KeyE'); await wait(400); const t3 = await talkThrough(); check(t3.asked === 0 && !t3.open, 'Afterwards Amir only chats');
  await closeDialogs();
  // (16/12, Gói 4 A1) the keeper of the desert offers the land's READING PASSAGE (grade 8 here): eight lines, three questions, paid once
  await ev(async () => { const p = __eq.profile, R = await import('./src/core/review.js'); (p.lessonDay || (p.lessonDay = {})).desert = R.today(); p.readings = {}; });
  const toKeeper = () => page.waitForFunction(() => { const f = __eq.friends.find((x) => x.region === 'desert' && x.role === 'keeper'); if (!f) return false; __eq.teleport(f.npc.x + 0.9, f.npc.z + 0.9); const e = document.querySelector('#prompt'); return !e.classList.contains('hidden') && e.textContent.includes(f.who); }, null, { timeout: 60000, polling: 700 }).catch(() => {});
  await toKeeper(); const r0 = await ev(() => ({ exp: __eq.profile.stats.exp, lv: __eq.profile.stats.level, gold: __eq.profile.stats.gold }));
  await page.keyboard.press('KeyE'); let menu = [];
  for (let k = 0; k < 12 && !menu.length; k++) { await wait(500); if (await page.isVisible('#dialog .opts')) menu = await ev(() => (__eq.ui.options || []).slice()); else if (await page.isVisible('#dialog')) await page.keyboard.press('KeyE'); }
  check(menu.some((o) => o.startsWith('Reading')), `The keeper offers the reading passage [${menu.join(' | ')}]`);
  await page.keyboard.press('Digit' + (menu.findIndex((o) => o.startsWith('Reading')) + 1)); await wait(400);
  const rd = await talkThrough(); const r1 = await ev(() => ({ exp: __eq.profile.stats.exp, lv: __eq.profile.stats.level, gold: __eq.profile.stats.gold, done: !!(__eq.profile.readings || {}).desert }));
  check(rd.asked === 3 && rd.unknown === 0 && !rd.open && r1.done, `The passage: three questions answered, the reading is done (${rd.asked} answered, ${rd.unknown} not understood)`);
  check((r1.lv > r0.lv || r1.exp > r0.exp) && r1.gold > r0.gold, `Reading the passage pays EXP and gold (${JSON.stringify(r0)} -> ${JSON.stringify(r1)})`);
  await closeDialogs();  // (16/12, turn 125) the guard of a land: every fourth shield is a SENTENCE to put in order; its pieces show no capital and no end mark
  let board = null; await ev(() => { window.__q = null; });
  for (let k = 0; k < 4 && !board; k++) {
    await ev(() => __eq.wild.api.quiz('Sand Guard', (ok) => { window.__q = ok; })); await wait(500);
    board = await ev(() => (__eq.ui.input && __eq.ui.input.kind === 'build' ? { tiles: __eq.ui.input.tiles.map((t) => t.t), answer: __eq.ui.input.answer.slice(), end: __eq.ui.input.end } : null));
    if (!board) { for (let j = 0; j < 12 && await page.isVisible('#dialog'); j++) { if (await page.isVisible('#dialog .opts')) await page.keyboard.press('Digit1'); else await page.keyboard.press('KeyE'); await wait(250); } }
  }
  check(!!board, `Within four shields the guard asks for a sentence in order (${board ? board.answer.join(' ') + (board.end || '') : 'none'})`);
  if (board) {
    const w0 = board.answer[0].split(' ')[0];
    check(!/[.?!]$/.test(board.answer[board.answer.length - 1]) && (!/^[A-Z]/.test(w0) || w0 === 'I' || /^[A-Z][a-z]+$/.test(w0)), `The pieces give no clue: no end mark on a piece, no capital on the first word (${board.tiles.join(' | ')}; end "${board.end}")`);
    await buildNow(); await wait(300);
    check(await ev(() => !!document.querySelector('#dialog .line .end')), 'The end mark is shown after the line of pieces');
    await page.keyboard.press('Enter'); await page.waitForFunction(() => window.__q !== null, null, { timeout: 30000 }).catch(() => {});
    check(await ev(() => window.__q === true), 'The sentence in the right order breaks the guard\'s shield');
  }
  // (25/12, turn 161) a sentence missed the day before stands on the next grammar shield; missed again: the memory page of its Unit
  { await closeDialogs(); await ev(async () => { const G = await import('./src/core/grammar.js'), B = await import('./src/core/grambook.js'), R = await import('./src/core/review.js'), p = __eq.profile; p.gram = {}; window.__g = G.GRAMMAR[`g${p.grade}_u03`][2]; B.note(p, __g.q, false, R.today() - 1); }); let met = false;
    for (let k = 0; k < 2 && !met; k++) { await ev(() => __eq.wild.api.quiz('Sand Guard', () => {})); await wait(500); met = await ev(() => document.querySelector('#dialog').textContent.includes(__g.q)); if (!met) await closeDialogs(); }
    const hint = await page.textContent('#dialog'); await page.keyboard.press('Digit' + (1 + await ev(() => __eq.ui.options.findIndex((o) => o !== __g.options[__g.a])))); await wait(400); await page.keyboard.press('KeyE'); await wait(400); const pg = await page.textContent('#dialog');
    check(met && hint.includes('↻') && pg.includes('Unit 3 · Xem lại cách dùng') && await ev(() => Object.values(__eq.profile.gram.g8_u03 || __eq.profile.gram.g6_u03 || {}).some((x) => x[0] === 2 && x[1] === 0)), `The guard asks the sentence missed before, and a second miss shows its memory page [${pg.slice(0, 120)}]`); }
  await closeDialogs();
});

await run('oldwords', async () => {      // (25/12, turn 162) in the harbour (Unit 2) the due words of Unit 1 come back: in Sam's lesson, on two of every five chests, on every third shield; SHOTS=<dir> takes pictures
  await closeDialogs(); const pic = async (n) => { if (!process.env.SHOTS) return; for (const [k, w, h] of [['side', 740, 360], ['up', 400, 800], ['pc', 1280, 720]]) { await page.setViewportSize({ width: w, height: h }); await wait(900); await page.screenshot({ path: `${process.env.SHOTS}/${n}_${k}.png` }); } };
  await ev(async () => { (await import('./src/ui/speech.js')).setVoice(false); const p = __eq.profile; p.god = true; __eq.friendsStay = true; p.flags.map2 = true; p.stats.level = 6; p.stats.hp = 9999; if (__eq.region !== 'harbor') __eq.enterRegion('harbor'); });
  await page.waitForFunction(() => __eq.region === 'harbor' && __eq.started, null, { timeout: 480000 }); await wait(800); await closeDialogs();
  await ev(async () => { const R = await import('./src/core/review.js'), p = __eq.profile, d = R.today(); __eq.dayNight.force = 13; __eq.wild.mobs.forEach((m) => { m.dead = 6000; m.g.visible = false; }); p.words = {}; p.gram = {}; p.chests = {}; if (p.lessonDay) delete p.lessonDay.harbor; if (p.mini && p.mini.lv) delete p.mini.lv.chest; __eq.chests.sync();
    for (const c of __eq.cardsOfUnit(1).slice(0, 12)) R.record(p.words, c.id, { correct: true, hints: 0 }, d - 9); window.__seen = []; const el = document.getElementById('dialog'); new MutationObserver(() => __seen.push(el.textContent)).observe(el, { childList: true, subtree: true, characterData: true }); });
  const askedOld = () => ev(async () => { const R = await import('./src/core/review.js'); return Object.entries(__eq.profile.words).filter(([id, r]) => id.includes('_u01:') && r.last === R.today()).map(([id]) => id); });
  await page.waitForFunction(() => { const s = __eq.sam; __eq.teleport(s.x + 0.9, s.z + 0.9); const e = document.querySelector('#prompt'); return !e.classList.contains('hidden') && /Sam/.test(e.textContent); }, null, { timeout: 60000, polling: 700 }).catch(() => {});
  await page.keyboard.press('KeyE'); await page.waitForFunction(() => !!document.querySelector('#dialog .opts'), null, { timeout: 30000 }).catch(() => {});
  await page.keyboard.press('Digit' + (await ev(() => __eq.ui.options.findIndex((o) => o.startsWith("Today's lesson"))) + 1)); await wait(400);
  for (let k = 0; k < 14 && !(await page.textContent('#dialog .who')).includes('↻'); k++) { const i = await page.isVisible('#dialog .opts') ? await solve() : -1; await page.keyboard.press(i >= 0 ? 'Digit' + (i + 1) : 'KeyE'); await wait(400); }
  check(/· \d\/6 · ↻ Unit 1/.test(await page.textContent('#dialog .who')), `Sam's lesson asks a word of Unit 1 and says so [${await page.textContent('#dialog .who')}]`); await pic('lesson');
  const talk = await talkThrough(), asked = await askedOld(); check(!talk.open && talk.unknown === 0 && asked.length === 2, `The lesson runs to its end with two words of Unit 1 (${asked.join(', ')}; ${talk.unknown} not understood)`); await closeDialogs();
  const at = await ev(() => { const c = __eq.chests.list.find((q) => q.region === 'harbor' && q.i % 5 === 0); __eq.teleport(c.x + 0.6, c.z + 1.1); return c.i; }); await page.waitForFunction(() => { const e = document.getElementById('prompt'); return !e.classList.contains('hidden') && /[Rr]ương/.test(e.textContent); }, null, { timeout: 120000 }).catch(() => {}); await wait(400);
  for (let k = 0; k < 12 && !(await ev(() => __eq.arcade.open)); k++) { await page.keyboard.press('KeyE'); await wait(600); }
  const box = await ev(() => __eq.arcade.open && { title: document.getElementById('arctitle').textContent, id: __eq.arcade.game.card.id }); check(!!box && box.title.includes('↻ Unit 1') && box.id.includes('_u01:'), `The chest asks a word of Unit 1 and says so [${JSON.stringify(box)}]`); await pic('chest');
  for (let k = 0; k < 30 && await ev(() => __eq.arcade.open && !__eq.arcade.game.lock.done); k++) { await page.keyboard.press(await ev(() => { const L = __eq.arcade.game.lock; return 'Key' + L.need[L.typed.length].toUpperCase(); })); await wait(260); }
  await page.waitForFunction(() => !__eq.arcade.open, null, { timeout: 120000 }).catch(() => {}); await wait(400); check(await ev((i) => __eq.chests.isOpen(__eq.chests.list[i]), at) && (await askedOld()).includes(box.id), 'That chest opens, and the word is counted as asked today'); await closeDialogs();
  let shield = 0; for (let k = 1; k <= 3 && !shield; k++) { await ev(() => { window.__q = null; __eq.wild.api.quiz('Captain Octopus', (ok) => { window.__q = ok; }); }); await wait(500); await passCards(); if ((await page.textContent('#dialog .who')).includes('↻ Unit 1')) shield = k; else { await page.keyboard.press('Digit1'); await wait(400); await closeDialogs(); } }
  check(shield > 0, `Within three shields the guard asks a word of Unit 1 (${shield})`); await pic('shield');
  const opts = await ev(() => { const vi = document.querySelector('#dialog .vi').textContent, u1 = __eq.cardsOfUnit(1), c = u1.find((x) => vi.includes(`"${x.vi}"`)), o = __eq.ui.options; return { all: o.every((w) => u1.some((x) => x.word === w)), i: c ? o.indexOf(c.word) : -1 }; });
  await page.keyboard.press('Digit' + (opts.i + 1)); await wait(400); check(opts.all && opts.i >= 0 && await ev(() => window.__q === true), 'Its answers are all words of Unit 1, and the right one breaks the shield'); check(await ev(() => __eq.errors.length === 0), 'Old words: no script errors ' + await ev(() => __eq.errors.join(' | ').slice(0, 300))); await closeDialogs();
});

await run('sam', async () => {           // (13/12, "học tập qua làm nhiệm vụ để kiếm EXP lên cấp") maps 1-3 have a daily lesson too: Sam gives it. Tried in the harbour (in the village Sam's talk belongs to the bridge story until the bridge is mended)
  await closeDialogs();
  await ev(async () => { (await import('./src/ui/speech.js')).setVoice(false); const p = __eq.profile; p.god = true; __eq.friendsStay = true; p.flags.map2 = true; p.stats.level = 6; p.stats.exp = 0; p.stats.hp = 9999; if (p.lessonDay) delete p.lessonDay.harbor; if (__eq.region !== 'harbor') __eq.enterRegion('harbor'); });
  await page.waitForFunction(() => __eq.region === 'harbor' && __eq.started, null, { timeout: 480000 }); await wait(800); await closeDialogs();
  const before = await ev(() => ({ exp: __eq.profile.stats.exp, lv: __eq.profile.stats.level, n: (__eq.profile.lessons || {}).harbor || 0 }));
  const toSam = () => page.waitForFunction(() => { const s = __eq.sam; __eq.teleport(s.x + 0.9, s.z + 0.9); const e = document.querySelector('#prompt'); return !e.classList.contains('hidden') && /Sam/.test(e.textContent); }, null, { timeout: 60000, polling: 700 }).catch(() => {});
  await toSam(); check(/Nói chuyện với Sam/.test(await page.textContent('#prompt')), 'Sam answers E in the harbour');
  await page.keyboard.press('KeyE'); await page.waitForFunction(() => !!document.querySelector('#dialog .opts'), null, { timeout: 30000 }).catch(() => {});
  const offer = await ev(() => (__eq.ui.options || []).slice());
  check(offer.some((o) => o.startsWith("Today's lesson")) && offer.length && offer[offer.length - 1].startsWith('Not now'), `Sam offers today's lesson [${offer.join(' | ')}]`);
  await page.keyboard.press('Digit' + (offer.findIndex((o) => o.startsWith("Today's lesson")) + 1)); await wait(400);
  const talk = await talkThrough();
  const after = await ev(() => ({ exp: __eq.profile.stats.exp, lv: __eq.profile.stats.level, n: (__eq.profile.lessons || {}).harbor || 0, day: !!(__eq.profile.lessonDay || {}).harbor }));
  check(talk.asked === 9 && talk.unknown === 0 && !talk.open && after.n === before.n + 1 && after.day && talk.forms.type === 1 && talk.forms.build === 1, `Sam's lesson runs to its end: nine answers, one word typed and one sentence put in order (${talk.asked} answered, ${talk.unknown} not understood, forms ${JSON.stringify(talk.forms)}) and is stamped for the day`);
  { const wk = await ev(async () => { const PT = await import('./src/core/playtime.js'), row = ((__eq.profile.week || {}).d || {})[PT.dayKey()] || []; return { asked: row[0] || 0, typed: row[2] || 0, built: row[4] || 0, lessons: row[6] || 0 }; });
    check(wk.lessons >= 1 && wk.typed >= 1 && wk.built >= 1 && wk.asked >= 9, `The parent's weekly page counts the lesson (${JSON.stringify(wk)})`); }
  check(after.lv > before.lv || after.exp > before.exp, `The lesson pays EXP (level ${before.lv}, ${before.exp} -> level ${after.lv}, ${after.exp})`);
  await closeDialogs(); await toSam(); await page.keyboard.press('KeyE'); await page.waitForFunction(() => !document.querySelector('#dialog').classList.contains('hidden'), null, { timeout: 30000 }).catch(() => {}); await wait(300);
  const again = await ev(() => (document.querySelector('#dialog .opts') ? (__eq.ui.options || []).slice() : []));
  check(!again.some((o) => o.startsWith("Today's lesson")), `The same day Sam does not offer the lesson again [${again.join(' | ') || 'his usual words'}]`);
  if (again.length) { await page.keyboard.press('Digit' + again.length); await wait(400); } await closeDialogs();
  // (13/12, turn 116, A2) the lesson again with the voice ON: one word is heard in its whole sentence, and what is read aloud is the word or the
  // sentence itself (the question used to be read over it). The tests are silent (no speechSynthesis under webdriver): ui/speech.js lastSaid() tells what would be read.
  // (25/12, turn 161) a grammar sentence of Unit 1 missed the day before is asked again in this lesson, and says so
  { await ev(async () => { const G = await import('./src/core/grammar.js'), B = await import('./src/core/grambook.js'), R = await import('./src/core/review.js'), p = __eq.profile; p.gram = {}; window.__old = G.GRAMMAR[`g${p.grade}_u01`][3].q; B.note(p, __old, false, R.today() - 1); window.__asked = []; const d = document.getElementById('dialog'); new MutationObserver(() => __asked.push(d.textContent)).observe(d, { childList: true, subtree: true, characterData: true }); });
    await ev(async () => { (await import('./src/ui/speech.js')).setVoice(true); delete __eq.profile.lessonDay.harbor; });
    await toSam(); await page.keyboard.press('KeyE'); await page.waitForFunction(() => !!document.querySelector('#dialog .opts'), null, { timeout: 30000 }).catch(() => {});
    const o2 = await ev(() => (__eq.ui.options || []).slice()); await page.keyboard.press('Digit' + (o2.findIndex((o) => o.startsWith("Today's lesson")) + 1)); await wait(400);
    const t2 = await talkThrough(); await ev(async () => { (await import('./src/ui/speech.js')).setVoice(false); });
    const said = t2.forms.said || [], heardRight = said.length > 0 && said.every(([last, want]) => want && last === want);
    check(t2.asked === 9 && t2.unknown === 0 && !t2.open && (t2.forms.hear || 0) + (t2.forms.listen || 0) >= 1 && heardRight, `With the voice on, the lesson asks by ear and reads the word or the sentence itself, not the question (${t2.asked} answered, forms ${JSON.stringify({ hear: t2.forms.hear || 0, listen: t2.forms.listen || 0, type: t2.forms.type || 0 })}, read aloud ${JSON.stringify(said).slice(0, 160)})`);
    const old = await ev(() => ({ asked: __asked.some((t) => t.includes(__old) && t.includes('↻ Câu này hôm trước')), row: Object.values(Object.values(__eq.profile.gram)[0] || {})[0] })); check(old.asked && old.row && old.row[1] === 1, `The grammar sentence missed the day before is asked again, right once now ${JSON.stringify(old)}`);
    await closeDialogs(); }
  // (30/12) the word to type is "enjoy" and the child types "fancy", which means the same: told so, given the first letter, no mistake counted
  { await ev(async () => { const R = await import('./src/core/review.js'), p = __eq.profile; for (const c of __eq.chests.api.cards()) delete p.words[c.id];
      R.record(p.words, 'g8_u01:enjoy', { correct: true, hints: 0, ms: 900 }, R.today() - 10); for (const w of ['fancy', 'be fond of', 'be into', 'be interested in', 'be keen on', 'love']) for (let n = 0; n < 5; n++) R.record(p.words, 'g8_u01:' + w, { correct: true, hints: 0, ms: 900 });
      p.flags.bridge_fixed = true; if (p.lessonDay) delete p.lessonDay.village; __eq.enterRegion('village'); });
    await page.waitForFunction(() => __eq.region === 'village' && __eq.started, null, { timeout: 480000 }); await wait(800); await closeDialogs();
    await toSam(); await page.keyboard.press('KeyE'); await page.waitForFunction(() => !!document.querySelector('#dialog .opts'), null, { timeout: 30000 }).catch(() => {});
    const o3 = await ev(() => (__eq.ui.options || []).slice()); await page.keyboard.press('Digit' + (o3.findIndex((o) => o.startsWith("Today's lesson")) + 1)); await wait(400);
    await talkThrough(70, true);
    const typeIn = async (w) => { for (const ch of w.replace(/[^a-z]/g, '')) await page.keyboard.press('Key' + ch.toUpperCase()); await wait(200); await page.keyboard.press('Enter'); await wait(500); };
    const asked = await ev(() => (__eq.ui.input && __eq.ui.input.word) || ''); check(asked === 'enjoy', `The word to type is "enjoy" [${asked || 'nothing'} | ${o3.join(' / ')}]`);
    await typeIn('fancy');
    const told = await ev(() => ({ open: __eq.ui.input && __eq.ui.input.open, vi: (document.querySelector('#dialog .vi') || {}).textContent || '' }));
    check(told.open === 1 && told.vi.includes('"fancy" cũng đúng nghĩa'), `"fancy" is called right in meaning, one more go with the first letter [${told.open} | ${told.vi.slice(0, 60)}]`);
    const was = await ev(() => __eq.profile.words['g8_u01:enjoy'].right); await typeIn('enjoy');
    check(await ev((n) => __eq.profile.words['g8_u01:enjoy'].right === n + 1, was), 'Then "enjoy" counts as right');
    await talkThrough(); await closeDialogs(); }
  // (13/12, turn 115) the typing form on its own: letters that open panels elsewhere (O map, U wardrobe, P pets, V bag) are letters here; a wrong word gets a second try with the first letters given
  await ev(() => { window.__typed = null; __eq.ui.type({ who: 'Test', en: 'Type the English word.', vi: '' }, { word: 'school bag', open: 0 }, (t) => { window.__typed = t; }); }); await wait(300);
  for (const k of ['KeyO', 'KeyU', 'KeyP', 'KeyV']) { await page.keyboard.press(k); await wait(120); }
  check(await ev(() => !!__eq.ui.input && __eq.ui.input.typed === 'oupv' && ['#worldwin', '#packwin'].every((q) => { const e = document.querySelector(q); return !e || e.classList.contains('hidden'); })), 'Typing: O, U, P and V are letters; the world map and the bag stay shut');
  for (let n = 0; n < 4; n++) { await page.keyboard.press('Backspace'); await wait(160); }
  await page.waitForFunction(() => __eq.ui.input && __eq.ui.input.typed === '', null, { timeout: 20000 }).catch(() => {});
  check(await ev(() => __eq.ui.input.typed === ''), 'Typing: Backspace takes the letters back');
  for (const ch of 'schoolbag') await page.keyboard.press('Key' + ch.toUpperCase()); await wait(200);
  check(await ev(() => [...document.querySelectorAll('#dialog .slots i')].map((e) => e.textContent.replace(/ /g, ' ')).join('') === 'school bag'), 'Typing: the letters fill the pattern, the space is put in for the child');
  await page.keyboard.press('Enter'); await wait(300);
  check(await ev(() => window.__typed === 'schoolbag' && document.querySelector('#dialog').classList.contains('hidden') && !__eq.ui.input), 'Typing: Enter hands the word over and closes the form');
  await ev(() => { window.__built = null; __eq.ui.build({ who: 'Test', en: 'Put the words in order.', vi: '' }, ['home', 'I', 'go'], (t) => { window.__built = t; }, ['I', 'go', 'home']); }); await wait(300);
  await page.keyboard.press('Enter'); await wait(150); check(await ev(() => !!__eq.ui.input && window.__built === null), 'Building: Enter does nothing until every piece is placed');
  await page.click('#dialog .pile [data-t="1"]'); await page.keyboard.press('Digit1'); await page.keyboard.press('Backspace'); await page.keyboard.press('Digit2'); await page.keyboard.press('Digit1'); await wait(200);
  check(await ev(() => [...document.querySelectorAll('#dialog .line button')].map((b) => b.textContent).join(' ') === 'I go home'), 'Building: a click or a number key places a piece, Backspace takes the last one back');
  await page.keyboard.press('Enter'); await wait(300); check(await ev(() => JSON.stringify(window.__built) === '["I","go","home"]' && !__eq.ui.input), 'Building: Enter hands the sentence over');
});
await run('friends', async () => {       // (27/11) Kit standing near the owl took E from the owl: a friend who only stands near answers last, one who has walked up to the hero answers first
  await ev(() => { const p = __eq.profile; p.stats.level = 12; p.gates = { 5: true, 10: true }; __eq.enterRegion('village'); }); await page.waitForFunction(() => __eq.region === 'village' && __eq.started, null, { timeout: 480000 }); await wait(800); await closeDialogs();
  const prompt = async (re) => { await page.waitForFunction((src) => new RegExp(src).test(document.querySelector('#prompt').textContent), re.source, { timeout: 60000 }).catch(() => {}); return page.textContent('#prompt'); };
  await ev(() => { const k = __eq.buddies.find((b) => b.id === 'kit'); __eq.teleport(2.9, 15.6); k.follow = false; k.mode = 'roam'; k.idleT = 9999; k.npc.move(3.9, 16.5, 0); });
  { const t = await prompt(/Cú Mèo/); check(t.includes('Cú Mèo'), 'Kit stands beside the owl: E is still the owl\'s [' + t + ']'); }
  await ev(() => { const k = __eq.buddies.find((b) => b.id === 'kit'); k.mode = 'come'; k.called = true; k.callT = 9999; });
  { const t = await prompt(/muốn nói chuyện/); check(t.includes('Kit') && t.includes('muốn nói chuyện'), 'Kit has walked up and called: E answers Kit first [' + t + ']'); }
  await ev(() => { const k = __eq.buddies.find((b) => b.id === 'kit'); k.mode = 'roam'; k.called = false; k.idleT = 9999; k.npc.move(k.home[0], k.home[1], 0); __eq.teleport(k.home[0] + 1.1, k.home[1] + 0.4); });
  { const t = await prompt(/Nói chuyện với (Kit|Mai)/); check(/Nói chuyện với (Kit|Mai)/.test(t), 'With nothing else in reach, E talks to the friend standing near [' + t + ']'); }
});

await run('touch', async () => {         // T4: a tablet page (?touch=1) with the joystick and buttons
  await ev(() => __eq.pause(true)); const tp = await browser.newPage({ viewport: { width: 1024, height: 700 } }); await tp.goto(url + '?touch=1');
  await tp.waitForFunction(() => globalThis.__eq && document.getElementById('loading').classList.contains('hidden') && !document.getElementById('menu').classList.contains('hidden'), null, { timeout: 180000 });
  tp.setDefaultTimeout(120000); await tp.click('#mnew'); await tp.fill('#mname', 'Tab'); await tp.click('[data-g="6"]'); await tp.click('#mgo');
  await tp.waitForFunction(() => __eq.started, null, { timeout: 90000 }); await tp.evaluate(() => { __eq.friendsStay = true; }); await tp.waitForTimeout(500);
  check(await tp.isVisible('#touch .stick') && await tp.isVisible('#touch [data-k="KeyE"]'), 'Tablet: joystick and buttons shown');
  const p0 = await tp.evaluate(() => ({ x: __eq.player.pos.x, z: __eq.player.pos.z }));
  const box = await tp.locator('#touch .stick').boundingBox(), cx = box.x + box.width / 2, cy = box.y + box.height / 2;
  await tp.mouse.move(cx, cy); await tp.mouse.down(); await tp.mouse.move(cx, cy - 40, { steps: 4 }); await tp.waitForTimeout(1500);
  const p1 = await tp.evaluate(() => ({ x: __eq.player.pos.x, z: __eq.player.pos.z }));
  await tp.mouse.up(); await tp.waitForTimeout(300);
  check(Math.hypot(p1.x - p0.x, p1.z - p0.z) > 1.2, 'Pushing the joystick walks Ngọc');
  await tp.evaluate(() => __eq.teleport(1.6, 9.2)); await tp.waitForTimeout(500);
  await tp.locator('#touch [data-k="KeyE"]').dispatchEvent('pointerdown'); await tp.locator('#touch [data-k="KeyE"]').dispatchEvent('pointerup'); await tp.waitForTimeout(300);
  check((await tp.textContent('#dialog')).includes('I am Tom'), 'The E button talks to Tom'); await tp.waitForFunction(() => !document.querySelector('#touch .stick').offsetParent); check(!(await tp.isVisible('#touch .stick')), 'Tablet: the stick and the buttons are gone while somebody speaks');
  for (let k = 0; k < 6 && await tp.isVisible('#dialog'); k++) { await tp.click('#dialog'); await tp.waitForTimeout(200); }
  // (25/12, turn 158) a phone on its side and an upright one: no part of the screen lies on another one, the world map has its list, the quest book opens on the quest of now
  for (const [w, h] of [[740, 360], [400, 800]]) {
    await tp.setViewportSize({ width: w, height: h }); await tp.waitForTimeout(700);
    const over = await tp.evaluate(() => { const box = ['#hud', '#jbtn', '#xbar', '#clue', '#mapbox', '#gear', '#hotbar', '#touch .stick', '#touch .pad'].map((q) => [q, document.querySelector(q)]).filter(([, e]) => e && e.offsetWidth).map(([q, e]) => [q, e.getBoundingClientRect()]), out = [];
      box.forEach(([p, a], i) => { if (a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight) out.push(p + ' leaves the screen'); for (const [q, b] of box.slice(0, i)) if (a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1) out.push(p + ' on ' + q); }); return out; });
    check(!over.length, `Phone ${w}x${h}: nothing lies on anything else ` + over.join(', '));
    await tp.click('#xb-world'); await tp.waitForFunction(() => __eq.worldUI.open); await tp.click('#worldwin .lrow[data-id="desert"]');
    check(await tp.locator('#worldwin .lrow').count() === 12 && /Sa mạc/.test(await tp.textContent('#worldwin .info')), `Phone ${w}x${h}: the world map has a list of twelve lands, a tap tells about one`);
    await tp.click('#worldwin .x'); await tp.click('#jbtn'); await tp.waitForFunction(() => __eq.journal.open); check(await tp.isVisible('#journal .q.cur'), `Phone ${w}x${h}: the quest book shows the quest of now`); await tp.click('#journal header button:last-child');
  }
  await tp.setViewportSize({ width: 740, height: 360 });          // the clue of the forest on a phone: the whole text and its button have room
  for (const l of [0, 2, 3]) { const c = await tp.evaluate((l) => { __eq.pause(true); __eq.ui.clue({ text: 'Look for the blue crystal behind the old wooden bridge near the waterfall.', key: 'behind', hints: true }, l, 'Tìm viên pha lê xanh ở phía sau cây cầu gỗ cũ gần thác nước.'); const e = document.getElementById('clue'), b = e.querySelector('button'), q = b && b.getBoundingClientRect(); return { cut: e.scrollHeight - e.clientHeight, end: e.getBoundingClientRect().bottom, stick: document.querySelector('#touch .stick').getBoundingClientRect().top, hit: !b || b === document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2) }; }, l); check(c.cut <= 3 && c.end <= c.stick && c.hit, `Phone 740x360: a clue with hint ${l} is whole and its button can be pressed ` + JSON.stringify(c)); }
  // fishing with a finger: a touch on the picture is the key E, too early and at the bite
  { const touchAt = () => tp.evaluate(() => { const c = document.querySelector('canvas'), o = { pointerId: 9, pointerType: 'touch', isPrimary: true, clientX: 370, clientY: 170, button: 0, bubbles: true }; c.dispatchEvent(new PointerEvent('pointerdown', o)); c.dispatchEvent(new PointerEvent('pointerup', o)); });
    await tp.evaluate(() => { __eq.ui.clue(null); __eq.pause(false); __eq.player.place(18.4, 19.2); __eq.fishing.start(__eq.fishing.near({ x: 18.4, z: 19.2 })); __eq.fishing.biteAt = 1e9; }); await touchAt(); const early = await tp.evaluate(() => __eq.fishing.early > 0 && __eq.fishing.active);
    await tp.evaluate(() => { __eq.fishing.hold = true; __eq.fishing.biteAt = 0; }); await tp.waitForFunction(() => __eq.fishing.state === 'bite' && __eq.fishing.t > 0.4 && __eq.fishing.marker >= __eq.fishing.zone[0] && __eq.fishing.marker <= __eq.fishing.zone[1], null, { timeout: 120000 }); await touchAt();
    check(early && await tp.evaluate(() => ['reel', 'jump', 'result'].includes(__eq.fishing.state) && __eq.fishing.resultText !== 'Too slow!'), 'Fishing with a finger: too early only says so, a touch at the bite pulls the rod'); await tp.evaluate(() => { __eq.fishing.stop(); }); }
  // (26/12, turn 164) a finger in the world: the line over the spells is a button, the stick swims, a tap chooses a monster, the sword button hits one behind her, a tap on the ground walks there
  { const shot = async (n) => { if (process.env.SHOTS) await tp.screenshot({ path: `${process.env.SHOTS}/touch_${n}.png` }); };
    const talk = async () => { for (let k = 0; k < 12 && await tp.isVisible('#dialog'); k++) { await tp.click('#dialog'); await tp.waitForTimeout(250); } };
    const tapAt = (x, y) => tp.evaluate(([x, y]) => { const c = document.querySelector('canvas'), o = { pointerId: 11, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, button: 0, bubbles: true }; c.dispatchEvent(new PointerEvent('pointerdown', o)); c.dispatchEvent(new PointerEvent('pointerup', o)); }, [x, y]);
    const press = async (k) => { const b = tp.locator(`#touch [data-k="${k}"]`); await b.dispatchEvent('pointerdown'); await b.dispatchEvent('pointerup'); };
    await tp.evaluate(() => { __eq.ui.clue(null); __eq.pause(false); }); await talk(); await tp.evaluate(() => __eq.teleport(1.6, 9.2)); await tp.waitForFunction(() => { const p = document.getElementById('prompt'); return !p.classList.contains('hidden') && /Tom/.test(p.textContent); });
    const line = await tp.evaluate(() => { const p = document.getElementById('prompt'), r = p.getBoundingClientRect(); return { text: p.textContent, h: r.height, top: p === document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) }; }); await shot('line'); await tp.click('#prompt'); await tp.waitForFunction(() => !document.getElementById('dialog').classList.contains('hidden'));
    check(!/^E/.test(line.text) && line.h >= 44 && line.top && /Tom/.test(await tp.textContent('#dialog')), 'Phone: a tap on the line opens the talk with Tom, the line says no E ' + JSON.stringify(line)); await talk();
    // the river: the hero stands on the bank, a step away is deep water; the stick pushed towards the bank brings her out, and she is not carried out
    const way = await tp.evaluate(() => { const p = __eq.player, s = [18.4, 19.2]; let best = null; for (let r = 1; r < 9 && !best; r += 0.5) for (let k = 0; k < 24 && !best; k++) { const a = k / 24 * Math.PI * 2, x = s[0] + Math.sin(a) * r, z = s[1] + Math.cos(a) * r; if (p.canSwimAt(x, z) && p.depthAt(x, z) > 0.7 && p.canSwimAt(x + Math.sin(a), z + Math.cos(a))) best = [x + Math.sin(a), z + Math.cos(a)]; } p.place(...s); const was = p.onSwim; globalThis.SWIM = []; p.onSwim = (ev) => { SWIM.push(ev); was(ev); }; p.enterWater(...best); const yaw = __eq.cam.yaw, dx = s[0] - best[0], dz = s[1] - best[1], l = Math.hypot(dx, dz), wx = dx / l, wz = dz / l; return { ix: wx * Math.cos(yaw) - wz * Math.sin(yaw), iz: -wx * Math.sin(yaw) - wz * Math.cos(yaw), best }; });
    await tp.waitForFunction(() => document.getElementById('swimbar').style.display === 'block'); const told = await tp.textContent('#swimtxt'); await shot('swim'); const b2 = await tp.locator('#touch .stick').boundingBox(), sx = b2.x + b2.width / 2, sy = b2.y + b2.height / 2;
    await tp.mouse.move(sx, sy); await tp.mouse.down(); await tp.mouse.move(sx + way.ix * 44, sy - way.iz * 44, { steps: 3 }); await tp.waitForFunction(() => !__eq.player.swim, null, { timeout: 120000 }).catch(() => {}); await tp.mouse.up(); const swum = await tp.evaluate(() => SWIM);
    check(!(await tp.evaluate(() => !!__eq.player.swim)) && swum.includes('stroke') && swum.includes('exit') && !swum.includes('rescue') && /cần tròn/.test(told), 'Phone: the stick swims her to the bank ' + JSON.stringify([way, swum.join(), told]));
    // monsters
    await talk(); const mob = async (side) => { await tp.evaluate((side) => { const w = __eq.wild, p = __eq.player, m = w.mobs.find((q) => q.region === 'village' && !q.dead && !q.boss); globalThis.MOB = m; __eq.profile.god = true; m.hp = m.def.hp; m.stun = 60; w.setTarget(null); w.cool = 0; __eq.teleport(m.x, m.z - 1.7); p.yaw = side; }, side); await tp.waitForFunction(() => MOB.g.visible && !document.getElementById('hotbar').classList.contains('hidden')); await tp.waitForTimeout(400); };
    await mob(Math.PI); await tp.evaluate(() => { MOB.stun = 60; __eq.wild.cool = 0; __eq.wild.setTarget(null); }); await press('KeyJ'); const back = await tp.evaluate(() => ({ hp: MOB.hp, of: MOB.def.hp, dead: MOB.dead, locked: __eq.wild.target === MOB })); check((back.hp < back.of || back.dead) && (back.locked || back.dead), 'Phone: the sword button turns to the monster behind her and hits it ' + JSON.stringify(back));
    await tp.evaluate(() => { if (MOB.dead) { MOB.dead = 0; MOB.g.visible = true; } }); await mob(Math.PI);
    const at = await tp.evaluate(async () => { const T = await import('three'), v = new T.Vector3(MOB.x, MOB.g.position.y + 0.7 * MOB.def.size, MOB.z).project(__eq.cam.camera), r = document.querySelector('canvas').getBoundingClientRect(); MOB.stun = 60; __eq.wild.cool = 0; return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }); await tapAt(...at); const hit = await tp.evaluate(() => ({ hp: MOB.hp, of: MOB.def.hp, dead: MOB.dead, locked: __eq.wild.target === MOB })); await shot('fight');
    check((hit.hp < hit.of || hit.dead) && (hit.locked || hit.dead), 'Phone: one tap on a monster locks it and hits it ' + JSON.stringify([at, hit]));
    // the ground: a short tap walks there, a finger that rests does nothing; with a sword it still walks
    await tp.evaluate(() => { const w = __eq.wild; w.setTarget(null); __eq.teleport(1.6, 14); __eq.player.route = null; }); await tp.waitForTimeout(500); await tapAt(470, 130); const walk = await tp.evaluate(() => !!__eq.player.route); check(walk, 'Phone: a tap on the ground plans a walk there'); await tp.evaluate(() => { __eq.player.route = null; }); await talk(); }
  await tp.setViewportSize({ width: 1024, height: 700 }); await tp.evaluate(() => __eq.pause(false)); await tp.waitForFunction(() => { const c = document.getElementById('minimap'); return c.width === 220 && c.clientWidth === 220; }); check(true, 'The small map is large again when the window is');
  await tp.evaluate(async () => { const A = await import('./src/ui/arcade.js'); __eq.arcade.start(A.blocksGame()); }); await tp.waitForTimeout(400);
  const y0 = await tp.evaluate(() => __eq.arcade.game.piece.x);
  await tp.locator('#touch [data-k="ArrowLeft"]').dispatchEvent('pointerdown'); await tp.locator('#touch [data-k="ArrowLeft"]').dispatchEvent('pointerup'); await tp.waitForTimeout(200);
  check(y0 !== await tp.evaluate(() => __eq.arcade.game.piece.x), 'The ◀ button moves the falling block');
  check(await tp.isVisible('#touch .dpad') && !(await tp.isVisible('#touch .stick')), 'Board game open: the direction pad replaces the joystick');
  check(await tp.evaluate(() => __eq.errors.length === 0), 'Tablet page: no script errors ' + await tp.evaluate(() => __eq.errors.join(' | ').slice(0, 300)));
  await tp.close(); await ev(() => __eq.pause(false));
});

// (30/11, turn 87) Phase 1 of the review of 30/11: every bug fixed there is pressed for real here (the unit tests only see src/core).
await run('home', async () => {          // (22/12, turn 137) furniture is pulled with the mouse and stays there; the hero is never locked in; she walks facing away
  const frames = (n) => ev((n) => new Promise((ok) => { let k = 0; const R = __eq.room, u = R.update; const end = () => { R.update = u; ok(); }; R.update = function (...a) { const v = u.apply(this, a); if (++k === n) end(); return v; }; setTimeout(end, 60000); }), n);
  const enter = async (house, items, yaw = Math.PI) => { await ev(async ([house, items, yaw]) => { const p = __eq.profile; if (__eq.room) __eq.homePanel.close(); p.house = { floors: 1, villa: false, garden: 0, ...house }; p.home = { items }; p.guestDay = null; __eq.player.yaw = yaw; __eq.player.root.rotation.set(0, yaw, 0); await __eq.goHome(); __eq.homePanel.hide(); const c = __eq.cam; __eq.room.yaw0 = c.yaw = c.tYaw = 0; c.pitch = c.tPitch = 0.75; c.dist = c.tDist = 12; }, [house, items, yaw]); await frames(8); };
  const at = (id) => ev((id) => __eq.room.list().find((q) => q.id === id), id), state = () => ev(() => ({ yaw: __eq.cam.tYaw, lock: !!__eq.cam.lock, hand: __eq.room.inHand, place: { ...(__eq.profile.house.place || {}) }, hint: document.getElementById('homehint').textContent }));
  const screen = (x, y, z) => ev(async ([x, y, z]) => { const T = await import('three'), v = new T.Vector3(x, y, z).project(__eq.room.camera), r = document.querySelector('canvas').getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; }, [x, y, z]);
  const pull = async (from, to, button = 'left') => { await page.mouse.move(...from); await page.mouse.down({ button }); await page.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, { steps: 3 }); await page.mouse.move(...to, { steps: 3 }); await frames(2); const mid = await state(); await page.mouse.up({ button }); await frames(2); return mid; };
  const keep = await ev(() => JSON.stringify({ house: __eq.profile.house, home: __eq.profile.home, guestDay: __eq.profile.guestDay }));
  // (25/12, turn 158) the list: shut and opened again by a button, the place on the page is kept; no map of the village from inside
  await enter({}, ['sofa', 'lamp', 'table']); await page.click('#hometools [data-t="list"]'); await wait(200); await page.click('#homewin nav [data-v="buy"]'); await ev(() => { document.querySelector('#homewin .page').scrollTop = 420; }); await page.keyboard.press('KeyL'); await wait(200); const shut = !(await page.isVisible('#homewin')); await page.click('#hometools [data-t="list"]'); await wait(200);
  check(shut && await ev(() => document.querySelector('#homewin .page').scrollTop === 420 && __eq.homePanel.tab === 'buy'), 'The list of the house opens again with its button, on the same tab and at the same place'); check(!(await page.isVisible('#mapbox')) && !(await page.isVisible('#clue')), 'Inside the house there is no small map and no quest card');
  await ev(() => __eq.homePanel.hide()); await page.keyboard.press('KeyG'); await wait(400); check(/Find the .+! · 1\/5/.test(await page.textContent('#homeask')) && await page.isVisible('#homeask button'), 'Find it!: the card at the top says what to find, 1/5, with a button to hear it again'); await page.keyboard.press('KeyG'); await wait(300);
  await enter({}, ['sofa', 'lamp', 'table']); await ev(() => __eq.room.walkTo('sofa')); await page.waitForFunction(() => __eq.room.nearId === 'sofa' && !__eq.room.me.route, null, { timeout: 120000 }).catch(() => {}); check(await ev(() => __eq.room.nearId) === 'sofa', 'A thing that is touched: the hero walks up to it and it is the one she stands by');
  await enter({ floors: 2 }, ['counter', 'stove', 'fridge', 'sofa']); const z0 = await ev(() => __eq.room.me.z); await page.keyboard.down('KeyW'); await frames(5); const w = await ev(() => { let a = null; __eq.room.scene.children.forEach((o) => { let s = false; o.traverse((c) => { if (c.isSkinnedMesh) s = true; }); if (s) a = o; }); return { z: __eq.room.me.z, yaw: __eq.room.me.yaw, rx: a.rotation.x, rz: a.rotation.z }; }); await page.keyboard.up('KeyW');
  check(w.z < z0 - 1, `Two floors with a kitchen: the hero walks in from the doormat [z ${z0.toFixed(1)} to ${w.z.toFixed(1)}]`); check(w.rx === 0 && w.rz === 0 && Math.abs(Math.abs(w.yaw) - Math.PI) < 0.3, 'W inside the home: she walks away with her back to the camera, whatever way she faced outside');
  await enter({}, ['sofa', 'gm_robot', 'gm_starlamp', 'rug']); await ev(() => Object.assign(__eq.room.me, { x: -8, z: 1 })); await frames(8); await page.keyboard.press('KeyB'); await frames(1);
  const r0 = await at('gm_robot'), mid = await pull(await screen(r0.x, 0.5, r0.z), await screen(-10.5, 0, 0.5)), r1 = await at('gm_robot'), s1 = await state();
  check(mid.hand && mid.hand.id === 'gm_robot' && mid.lock && mid.yaw === 0 && s1.yaw === 0 && !s1.lock, 'Arrange mode: press and pull takes the robot and the camera stays still'); check(!s1.hand && Math.hypot(r1.x - r0.x, r1.z - r0.z) > 4 && s1.place.gm_robot && s1.place.gm_robot.x === r1.x, `Letting go puts it down there and saves the place [${r0.x.toFixed(1)}, ${r0.z.toFixed(1)} to ${r1.x}, ${r1.z}]`); check(mid.hint.includes('Helper Robot') && !mid.hint.includes('gm_'), 'The hint names the piece in English');
  const e0 = await screen(-8, 0, 3); await pull(e0, [e0[0] + 90, e0[1]]); const y1 = (await state()).yaw; check(y1 < -0.2, 'A pull on the empty floor still turns the camera'); await ev(() => { __eq.cam.yaw = __eq.cam.tYaw = 0; }); await frames(8);
  { const q = await at('gm_robot'), a = await screen(q.x, 0.5, q.z); await pull(a, [a[0] + 90, a[1]], 'right'); const s = await state(); check(s.yaw < -0.2 && !s.hand && (await at('gm_robot')).x === q.x, 'The right button turns the camera, also over a piece'); await ev(() => { __eq.cam.yaw = __eq.cam.tYaw = 0; }); await frames(8); }
  { const q = await at('gm_starlamp'), s = await at('sofa'), a = await screen(q.x, 0.5, q.z), f = await screen(q.x, 0, q.z), t = await screen(s.x, 0, s.z); await pull(a, [a[0] + t[0] - f[0], a[1] + t[1] - f[1]]); const st = await state(); check(st.hand && st.hand.id === 'gm_starlamp' && st.hand.why === 'piece' && /đồ khác/.test(st.hint) && !st.place.gm_starlamp, 'Onto the sofa: refused with the reason, the lamp stays in hand');
    await page.keyboard.press('Escape'); await frames(1); const b = await at('gm_starlamp'); check(!(await state()).hand && b.x === q.x && b.z === q.z && await ev(() => __eq.room.editing), 'Escape puts it back where it was'); await page.mouse.click(...a); await frames(1); const t2 = await screen(-11, 0, -1.5); await page.keyboard.press('KeyR'); await page.mouse.move(...t2, { steps: 2 }); await frames(1); await page.mouse.click(...t2); await frames(2); const p2 = (await state()).place.gm_starlamp; check(p2 && Math.hypot(p2.x + 11, p2.z + 1.5) < 0.4 && Math.abs(p2.ry - 0.785) < 0.01, `The older way works too: click, R, click [${JSON.stringify(p2)}]`); }
  await enter({ floors: 2, place: { sofa: { f: 0, x: -14, z: 0, ry: 0 } } }, ['sofa', 'gm_robot']); check((await at('sofa')).x > -12.6 && (await state()).place.sofa.x === -14, 'A sofa saved where the stairs are now stands beside them; the saved place is untouched');
  await ev(() => { Object.assign(__eq.room.me, { x: -13.5, z: 10.6 }); __eq.room.pickUp('gm_robot'); }); await page.keyboard.down('KeyW'); await page.waitForFunction(() => __eq.room.me.f === 1 && __eq.room.me.stair < 0, null, { timeout: 240000 }).catch(() => {}); await page.keyboard.up('KeyW'); await frames(2);
  check(await ev(() => __eq.room.inHand && __eq.room.inHand.f === 1), 'A piece in hand goes up the stairs with the hero'); await page.keyboard.press('Escape'); await frames(1); check((await at('gm_robot')).f === 0, 'and Escape sends it back to the floor it came from');
  // a piece nobody has moved makes room for one the child has placed; a new visit starts with the help line
  { await page.keyboard.press('KeyB'); await ev(() => __eq.room.pickUp('gm_robot')); await page.keyboard.press('Escape'); await frames(1); const old = (await state()).hint; await enter({ place: { sofa: { f: 0, x: -11.9, z: -5.4, ry: 0 } } }, ['sofa', 'armchair']); const s = await at('sofa'), a = await at('armchair'), h = (await state()).hint; check(s.x === -11.9 && s.z === -5.4 && (Math.abs(a.x - s.x) > 1 || Math.abs(a.z - s.z) > 1.6), `The armchair nobody moved stands beside the sofa the child put on its place [${a.x.toFixed(1)}, ${a.z.toFixed(1)}]`); check(/WASD/.test(h) && h !== old, 'Coming in again: the line at the bottom shows the keys, not the last message [' + old + ']'); }
  // (22/12, turn 139) all fourteen prizes of the mini games in the smallest home: each one stands there; SHOTS keeps a picture
  { const all = await ev(async () => (await import('./src/core/house.js')).GAME_PRIZES); await enter({}, all); const got = await ev(() => __eq.room.list().map((q) => q.id)); check(all.length === 14 && all.every((id) => got.includes(id)), `Every mini game prize has its place in the smallest home [${got.length}]`);
    if (process.env.SHOTS) { await ev(() => Object.assign(__eq.room.me, { x: 0, z: 7 })); await frames(8); await page.screenshot({ path: `${process.env.SHOTS}/home_prizes.png` }); for (const row of [0, 1]) { await ev((k) => { const c = __eq.cam, l = __eq.room.list().filter((q) => q.id.startsWith('gm_')).sort((p, q) => p.z - q.z || p.x - q.x), half = l.slice(k * 7, k * 7 + 7), x = half.reduce((n, q) => n + q.x, 0) / half.length, z = Math.max(...half.map((q) => q.z)); Object.assign(__eq.room.me, { x: x + 3.4, z: z + 0.9 }); c.yaw = c.tYaw = 0.5; c.pitch = c.tPitch = 0.45; c.dist = c.tDist = 7; }, row); await frames(14); await page.screenshot({ path: `${process.env.SHOTS}/home_prizes_${row}.png` }); } } }
  // (29/12) the home farm: every ripe crop carries the ring that says "pick me" (the four crops drawn with models had none)
  { const ripe = await ev(async () => { const p = __eq.profile, was = JSON.stringify([p.house, p.farm || null]), t = Date.now() - 3600e3; if (__eq.room) __eq.homePanel.close(); p.house = { floors: 1, villa: false, garden: 2 }; p.farm = { beds: ['carrot', 'tomato', 'cabbage', 'corn', 'pumpkin'].map((crop) => ({ crop, at: t })), hens: null, pig: null }; __eq.homes.refresh(true); const lot = __eq.homes.lots.find((l) => l.owner && l.owner.id === p.id), got = lot.farm.beds.slice(0, 5).map((g, i) => `${lot.farm.sig[i]} ${!!(g.children[0] && g.children[0].userData.ready)}`); [p.house, p.farm] = JSON.parse(was); if (!p.farm) delete p.farm; __eq.homes.refresh(true); return got; });
    check(ripe.join() === 'carrot:4 true,tomato:4 true,cabbage:4 true,corn:4 true,pumpkin:4 true', `The farm: every ripe crop has its ring (${ripe.join(', ')})`); }
  await ev((k) => { __eq.homePanel.close(); const p = __eq.profile, o = JSON.parse(k); p.house = o.house; p.home = o.home; p.guestDay = o.guestDay; }, keep); await wait(500); check(await ev(() => !__eq.room && !__eq.cam.lock && __eq.errors.length === 0), 'Home: no script errors ' + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
});

await run('review1', async () => {
  await ev(() => { const p = __eq.profile; p.stats.level = 12; p.gates = { 5: true, 10: true }; p.god = true; __eq.friendsStay = true; return __eq.enterRegion('village'); });
  await page.waitForFunction(() => __eq.region === 'village' && __eq.started, null, { timeout: 600000 }); await wait(800); await closeDialogs();
  await ev(() => __eq.teleport(0, 13)); await wait(600);
  // bug 8: the world map
  await page.keyboard.press('KeyO'); await page.waitForFunction(() => __eq.worldUI.open, null, { timeout: 60000 }).catch(() => {});
  check(await ev(() => __eq.worldUI.open), 'O opens the world map');
  const sel0 = await ev(() => __eq.worldUI.sel); await page.keyboard.press('ArrowRight'); await wait(300); check(await ev((q) => __eq.worldUI.sel !== q && document.activeElement.dataset.id === __eq.worldUI.sel, sel0), 'The arrow keys walk through the lands of the map');
  await page.keyboard.press('KeyV'); await wait(1500);
  check(await ev(() => __eq.worldUI.open && !(__eq.packUI && __eq.packUI.open)), 'With the map open, V does not open the bag behind it');
  await page.keyboard.press('Escape'); await page.waitForFunction(() => !__eq.worldUI.open, null, { timeout: 60000 }).catch(() => {});
  check(await ev(() => !__eq.worldUI.open), 'Esc closes the world map');
  await page.keyboard.press('KeyO'); await page.waitForFunction(() => __eq.worldUI.open, null, { timeout: 60000 }).catch(() => {}); await page.keyboard.press('KeyO'); await page.waitForFunction(() => !__eq.worldUI.open, null, { timeout: 60000 }).catch(() => {});
  check(await ev(() => !__eq.worldUI.open), 'O still opens and closes it');
  // bug 20: the keypad answers a question
  await ev(() => { globalThis.__picked = -1; __eq.ui.choose({ who: 'Test', en: 'Which one is two?' }, ['one', 'two', 'three'], (i) => { globalThis.__picked = i; }); }); await wait(600);
  await page.keyboard.press('Numpad2'); await page.waitForFunction(() => globalThis.__picked >= 0, null, { timeout: 60000 }).catch(() => {});
  check(await ev(() => globalThis.__picked === 1 && !__eq.ui.busy), 'Numpad 2 picks the second answer');
  // bug 2: the switch in the gear panel
  await page.click('#gopen'); const c0 = await page.textContent('#gc');
  check(/Giảm chớp và rung: bật/.test(c0) && await ev(() => __eq.fxGate.calm === true), 'The gear panel has "Giảm chớp và rung", ON for a new machine [' + c0 + ']');
  await page.click('#gc'); check(await ev(() => __eq.fxGate.calm === false && localStorage.getItem('eq-calm') === '0') && /tắt/.test(await page.textContent('#gc')), 'A click turns it off and the machine remembers');
  await page.click('#gc'); check(await ev(() => __eq.fxGate.calm === true && localStorage.getItem('eq-calm') === '1'), 'Another click turns it back on'); await page.click('#gclose');
  { const n = await ev(() => { const s = __eq.spells, t0 = performance.now() / 1000; let shown = 0; const api = s.api.flash; s.api.flash = () => { shown += 1; }; for (let k = 0; k < 30; k++) s.flash(__eq.player.pos, 'fire', 1); s.api.flash = api; return shown; });
    check(n === 1, 'Thirty flashes asked in one frame light the scene once [' + n + ']'); }
  // bug 1: a monster waits while a question is open; bug 7: a stun ends at zero
  const mi = await ev(() => { const w = __eq.wild, i = w.mobs.findIndex((m) => !m.boss && w.here(m, __eq.profile)); const m = w.mobs[i]; m.dead = 0; m.dying = 0; m.hp = Math.round(m.def.hp / 2); m.g.visible = true; m.x = m.home.x + 5; m.z = m.home.z; m.aggro = 6; m.hitCool = 99; __eq.teleport(m.x + 2.2, m.z); return i; });
  await page.waitForFunction(() => __eq.wild.fighting, null, { timeout: 120000 }).catch(() => {});
  check(await ev(() => __eq.wild.fighting), 'A monster that was hit comes for the hero');
  await ev(() => __eq.ui.dialogue([{ who: 'Pip', en: 'A question is open.' }])); await page.waitForFunction(() => !__eq.wild.fighting, null, { timeout: 120000 }).catch(() => {});
  const a0 = await ev((i) => { const m = __eq.wild.mobs[i]; m.hp = Math.round(m.def.hp / 2); m.aggro = 5; return { hp: m.hp, x: m.x, z: m.z, aggro: m.aggro, far: Math.hypot(m.x - m.home.x, m.z - m.home.z) }; }, mi);
  await wait(9000);
  const a1 = await ev((i) => { const m = __eq.wild.mobs[i]; return { hp: m.hp, x: m.x, z: m.z, aggro: m.aggro, max: m.def.hp }; }, mi);
  check(a0.far > 2 && a1.hp === a0.hp && a1.x === a0.x && a1.z === a0.z && a1.aggro === a0.aggro, `Nine seconds with a question open: the monster stands, does not heal, stays angry [hp ${a0.hp}→${a1.hp}/${a1.max}, ${a0.far.toFixed(1)} m from home, anger ${a0.aggro}→${a1.aggro}]`);
  await page.keyboard.press('KeyE'); await page.waitForFunction(() => !__eq.ui.busy && __eq.wild.fighting, null, { timeout: 120000 }).catch(() => {});
  check(await ev(() => __eq.wild.fighting), 'The question closed: the fight goes on');
  await ev((i) => { const m = __eq.wild.mobs[i]; m.stun = 0.3; m.stunEl = 'thunder'; }, mi); await page.waitForFunction((i) => !(__eq.wild.mobs[i].stun > 0), mi, { timeout: 120000 }).catch(() => {}); await wait(2500);
  check(await ev((i) => __eq.wild.mobs[i].stun === 0, mi), 'A stun that ran out is exactly zero (it used to end below zero and silence ranged monsters and bosses)');
  await ev((i) => { const m = __eq.wild.mobs[i]; m.dead = 999; m.g.visible = false; m.aggro = 0; __eq.teleport(0, 13); }, mi); await wait(500);
  // bug 5: the quest book inside the home; bug 4: the guest after the home is rebuilt
  await ev(() => { const p = __eq.profile; p.flags.badge1 = true; delete p.guestDay; return __eq.goHome(); }); await page.waitForFunction(() => !!__eq.room && __eq.homePanel.inside, null, { timeout: 300000 }); await wait(1500);
  await page.keyboard.press('Escape'); await page.waitForFunction(() => !__eq.homePanel.open, null, { timeout: 60000 }).catch(() => {});
  await page.keyboard.press('KeyN'); await page.waitForFunction(() => __eq.journal.open, null, { timeout: 60000 }).catch(() => {});
  check(await ev(() => __eq.journal.open && !!__eq.room), 'N opens the quest book inside the home');
  await page.keyboard.press('Escape'); await page.waitForFunction(() => !__eq.journal.open, null, { timeout: 60000 }).catch(() => {}); await wait(1500);
  check(await ev(() => !__eq.journal.open && !!__eq.room && __eq.room.kind === 'home' && document.body.classList.contains('inroom') && __eq.homePanel.inside), 'Closing the book leaves the child inside the home');
  const g0 = await ev(() => (__eq.homeGuest ? __eq.homeGuest.who : ''));
  check(!!g0 && await ev(() => !!__eq.room.guestAt), 'A guest waits in the home [' + g0 + ']');
  const guestSeen = () => ev(() => { let n = 0; __eq.room.scene.traverse((o) => { if (o.userData.id !== 'guest' || Math.abs(o.rotation.x) > 0.01) return; o.traverse((m) => { if (!m.isMesh) return; let q = m; while (q && q.visible) q = q.parent; if (!q) n += 1; }); }); return n; }); check(await guestSeen() > 0, 'and can be seen (the copy of someone hidden on the map was hidden too)');
  await ev(() => __eq.homePanel.api.rebuild(__eq.profile)); await page.waitForFunction(() => !!__eq.room && !!__eq.room.guestAt, null, { timeout: 300000 }).catch(() => {}); await wait(1500);
  check(await ev((who) => !!__eq.homeGuest && __eq.homeGuest.who === who, g0), 'After the home is rebuilt (a purchase, a new colour, an upgrade) the guest is still known'); check(await guestSeen() > 0, 'and still seen');
  await ev(() => { __eq.homePanel.hide(); __eq.guestTalk(); }); await wait(1200);
  check(await ev((who) => { const d = document.getElementById('dialog'); return !d.classList.contains('hidden') && d.textContent.includes(who); }, g0), 'And the guest still answers');
  await ev(() => { __eq.ui.close(); __eq.homePanel.close(); }); await wait(800);
  check(await ev(() => !__eq.room && !document.body.classList.contains('inroom') && !__eq.homePanel.inside && !document.querySelector('#hometools.on, .hometools.on')), 'Leaving the home puts the room, the panel and its tool bar away');
  // bug 3: E beside Kit and Mai outside the village
  for (const [region, who] of [['harbor', 'kit'], ['desert', 'mai']]) {
    await ev((r) => { const p = __eq.profile; p.flags.map2 = true; p.flags.forest_open = true; return __eq.enterRegion(r); }, region);
    await page.waitForFunction((r) => __eq.region === r && __eq.started, region, { timeout: 600000 }); await wait(1500); await ev(() => { if (__eq.ui.busy) __eq.ui.close(); });
    const name = await ev((id) => { const b = __eq.buddies.find((x) => x.id === id); b.follow = false; b.mode = 'roam'; b.idleT = 9999; __eq.teleport(b.npc.x + 1.1, b.npc.z + 0.6); return b.who; }, who);
    await page.waitForFunction((n) => { const e = document.getElementById('prompt'); return !e.classList.contains('hidden') && e.textContent.includes(n); }, name, { timeout: 120000 }).catch(() => {});
    const pr = await ev(() => { const e = document.getElementById('prompt'); return e.classList.contains('hidden') ? '(hidden)' : e.textContent; });
    check(pr.includes('Nói chuyện với ' + name), `${region}: standing beside ${name} shows the E prompt [${pr}]`);
    await page.keyboard.press('KeyE'); await page.waitForFunction(() => __eq.ui.busy, null, { timeout: 60000 }).catch(() => {});
    check(await ev((n) => { const d = document.getElementById('dialog'); return __eq.ui.busy && !d.classList.contains('hidden') && d.textContent.includes(n); }, name), `${region}: E opens the talk with ${name}`);
    await ev(() => __eq.ui.close()); await wait(500);
  }
  check(await ev(() => __eq.errors.length === 0), 'Review fixes: no script errors ' + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
});

await run('eyes', async () => {        // (23/12, turn 149) what the review "with the eyes of the two children" repaired (docs/RA_SOAT_MAT_TRE_EM.md), with real keys; SHOTS=<dir> takes pictures
  const shot = async (n) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/eyes_${n}.png` }); }, until = (f, a) => page.waitForFunction(f, a, { timeout: 120000 }).then(() => true, () => false), clue = () => page.textContent('#clue');
  await closeDialogs(); await ev(() => { const p = __eq.profile; __eq.friendsStay = true; __eq.dayNight.force = 13; p.god = true; p.flags = { arrived: true, taught: true }; p.quests = {}; p.stats.level = 1; p.stats.gold = 0; p.mainClaimed = {}; delete p.toldMain; p.lessonDay = {}; p.seen = {}; if (__eq.region !== 'village') return __eq.enterRegion('village'); });
  await until(() => __eq.region === 'village' && __eq.started); await ev(() => __eq.refresh()); await wait(600);
  check(/bác Tom ở quảng trường/.test(await clue()) && await until(() => __eq.goal && Math.hypot(__eq.goal.x - __eq.tom.x, __eq.goal.z - __eq.tom.z) < 1), 'First minute: the card has its Vietnamese line, the arrow leads to Tom');
  await ev(() => { __eq.profile.quests.village = { step: 'gather', items: [] }; __eq.refresh(); }); check(/dây thừng/.test(await clue()) && await until(() => !__eq.goal || !/Lv/.test(__eq.goal.text)), 'While she looks for the rope no arrow leads to a monster ground');
  await ev(() => { const p = __eq.profile; p.quests.village = { step: 'done', items: [] }; Object.assign(p.flags, { bridge_fixed: true, forest_open: true, badge1: true }); p.toldMain = {}; __eq.refresh(); }); await closeDialogs();
  check(await until(() => /Con làm xong nhiệm vụ/.test(document.getElementById('toast').textContent)), 'A finished quest is announced: ' + (await page.textContent('#toast')));
  const sam = await ev(() => [__eq.sam.x, __eq.sam.z]); check(await until(([x, z]) => __eq.goal && Math.hypot(__eq.goal.x - x, __eq.goal.z - z) < 1, sam), 'The arrow leads to Sam: a lesson that pays waits there');
  let boat = 0; for (const [dx, dz] of [[1.8, 0], [-1.8, 0], [0, 1.8], [0, -1.8], [1.4, 1.4]]) { await ev(([x, z]) => __eq.teleport(x, z), [sam[0] + dx, sam[1] + dz]); if (!await until(() => /Sam/.test(document.getElementById('prompt').textContent) && !document.getElementById('prompt').classList.contains('hidden'))) boat++; }
  check(!boat, 'On every side of him E is Sam'); await ev(([x, z]) => { __eq.cam.yaw = __eq.cam.tYaw = 0.5; __eq.cam.pitch = __eq.cam.tPitch = 0.25; }, sam); await wait(1500); await shot('sam');
  await page.keyboard.press('KeyE'); await wait(600); check(/Today's lesson/.test(await page.textContent('#dialog')), 'He offers the lesson'); await closeDialogs(); for (let k = 0; k < 4 && await page.isVisible('#dialog'); k++) { await page.keyboard.press('Digit4'); await wait(300); await page.keyboard.press('Digit3'); await wait(300); await closeDialogs(); }
  await ev(() => { __eq.profile.lessonDay = { village: Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000) }; __eq.refresh(); }); check(/letter for Sam/.test(await clue()) && await until(([x, z]) => __eq.goal && Math.hypot(__eq.goal.x - x, __eq.goal.z - z) < 1, sam), 'After the lesson the letter still waits: the arrow stays with him');
  await ev(async () => { const L = await import('./src/core/letters.js'); (__eq.profile.letters = __eq.profile.letters || {}).village = 1; if (!L.letterRead(__eq.profile, 'village')) throw new Error('letter field'); __eq.refresh(); }); check(await until(([x, z]) => !__eq.goal || Math.hypot(__eq.goal.x - x, __eq.goal.z - z) > 1 || __eq.goal.text !== 'Nhiệm vụ', sam) , 'After the lesson and the letter the arrow goes on');
  await page.keyboard.press('KeyB'); await wait(600); check(await page.isVisible('#wordwin') && await ev(() => Object.keys(__eq.profile.seen).length === 0), 'Looking into the word book does not count as taught'); await page.keyboard.press('Escape'); await wait(400);
  check(await page.isVisible('#xb-bag') && await page.isVisible('#xb-book'), 'The bag and the word book have buttons'); await page.click('#xb-bag'); await wait(600); await shot('bag'); check(await until(() => __eq.packUI.open), 'The button opens the bag'); await page.keyboard.press('Escape'); check(await until(() => !__eq.packUI.open), 'Escape shuts it');
  await page.keyboard.press('KeyI'); check(await until(() => __eq.packUI.open && /ATK/.test(document.getElementById('packwin').textContent)), 'Key I opens the same bag'); await page.keyboard.press('Escape'); check(await until(() => !__eq.packUI.open), 'Escape shuts that too');
  await page.keyboard.press('KeyN'); await wait(500); await ev(() => __eq.journal.show('main')); await shot('journal'); await page.keyboard.press('Escape'); await wait(400);
  await ev(() => { const p = __eq.profile; p.stats.level = 12; p.element = p.element || ''; }); await page.keyboard.press('KeyT'); await wait(600); check(!/undefined/.test(await page.evaluate(() => document.body.innerText)), 'The window of the four elements has no hole in its text'); await shot('skills'); await page.keyboard.press('Escape'); await wait(300);
  await ev(() => { const p = __eq.profile; p.gates = { 5: true, 10: true }; p.flags.map2 = p.flags.boss1 = p.flags.harbor_seen = p.flags.boss4 = true; p.hunt2 = { i: 0, got: 0, active: false, done: 0 }; return __eq.enterRegion('forest'); });
  await until(() => __eq.region === 'forest' && __eq.started); await closeDialogs(); await wait(500);
  const list = await ev(async () => (await import('./src/core/rules.js')).huntsOf('forest').map((h) => h.type || '')), i = list.findIndex((t) => t);
  await ev((i) => { const p = __eq.profile; p.quests.forest = { ...(p.quests.forest || {}), step: 'done' }; p.hunt2 = { i, got: 0, active: true, done: 0 }; p.lessonDay = { ...p.lessonDay, forest: p.lessonDay.village }; }, i);
  check(await until(() => !__eq.goal), 'A reading job of the board: no arrow gives the answer away ' + JSON.stringify(await ev(() => __eq.goal)));
  // every window and every tab of it, for each of the four elements: no "undefined", "NaN" or "[object Object]" where a child reads (23/12: the fourth spell had no kind for a month)
  const holes = [], look = async (n) => { await wait(350); const t = await ev(() => (document.body.innerText.match(/.{0,40}(?:undefined|\bNaN\b|\[object).{0,40}/) || [''])[0]); if (t) holes.push(n + ': ' + t); };
  const tabs = async (n, root) => { const c = await ev((r) => document.querySelectorAll(r + ' [data-a="tab"]').length, root); for (let k = 0; k < c; k++) { await ev(([r, k]) => { const b = document.querySelectorAll(r + ' [data-a="tab"]')[k]; if (b) b.click(); }, [root, k]); await look(`${n} tab ${k}`); } };
  await ev(() => { __eq.profile.pet = __eq.profile.pet || null; });
  for (const el of ['', 'fire', 'ice', 'wind', 'thunder']) { await ev((el) => { __eq.SK.magic(__eq.profile).el = el; __eq.skillUI.show(); }, el); await look('skills ' + el); await tabs('skills ' + el, 'body'); await ev(() => __eq.skillUI.close()); }
  await ev(() => __eq.journal.show()); await look('journal'); await tabs('journal', 'body'); await ev(() => __eq.journal.close());
  await ev(() => __eq.packUI.show()); await look('pack'); await tabs('pack', 'body'); await ev(() => __eq.packUI.close());
  await ev(() => __eq.petPanel.show()); await look('pet'); await ev(() => __eq.petPanel.panel.close());
  await page.keyboard.press('KeyO'); await wait(500); await look('map of the world'); await page.keyboard.press('Escape'); await wait(300);
  await ev(() => __eq.shopWin.show()); await look('shop'); await tabs('shop', 'body'); await ev(() => __eq.shopWin && __eq.shopWin.close());
  check(!holes.length, 'No window prints a hole in its text ' + holes.join(' | ').slice(0, 400));
  check(await ev(() => __eq.errors.length === 0), 'Eyes: no script errors ' + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
});

await run('arrow', async () => {        // (26/12, turn 162) (EXP 0 and living bosses at the start: the groups before leave EXP that makes a level of one bubble, and a beaten king) the arrow and the goal card say the same thing: chests and bubbles while a level is missing (village, level 3), shops, board and pier in the harbour (level 7); SHOTS=<dir>
  const shot = async (n) => { if (process.env.SHOTS) { await wait(2500); await page.screenshot({ path: `${process.env.SHOTS}/arrow_${n}.png` }); } }, until = (f, a) => page.waitForFunction(f, a, { timeout: 120000 }).then(() => true, () => false), goal = () => ev(() => JSON.stringify(__eq.goal)), clue = () => page.textContent('#clue');
  await closeDialogs(); await ev(async () => { const R = await import('./src/core/review.js'), T = await import('./src/core/letters.js'), p = __eq.profile, day = R.today(); __eq.friendsStay = true; __eq.dayNight.force = 13; __eq.spots.off.clear(); p.god = true; p.mainClaimed = {}; p.chests = {}; p.spots = {}; p.gates = {};
    p.flags = { arrived: true, taught: true, bridge_fixed: true, forest_open: true, badge1: true }; p.quests = { village: { step: 'done', items: [] } }; p.stats.level = 3; p.stats.exp = 0; for (const m of __eq.wild.mobs) if (m.boss) m.dead = 0; p.lessonDay = Object.fromEntries(['village', 'harbor', 'forest'].map((k) => [k, day])); p.letters = { village: 1, harbor: 1 }; if (!T.letterRead(p, 'village')) throw new Error('letter field'); return __eq.enterRegion('village'); });
  await until(() => __eq.region === 'village' && __eq.started); await closeDialogs(); await ev(() => { __eq.teleport(6, 10); __eq.refresh(); });
  check(await until(() => __eq.goal && __eq.goal.text === 'Rương chữ, còn 5'), 'Level 3, the king sleeps: the arrow leads to a word chest ' + await goal()); check(/Slime King/.test(await clue()) && /Hôm nay còn: 5 rương chữ, 10 bong bóng chữ\./.test(await clue()), 'and the card counts what is left: ' + (await clue()).slice(0, 160)); await shot('village3');
  const first = await goal(); await ev(() => __eq.teleport(-2.2, -4)); await wait(1500); check(await goal() === first, 'Beside a bubble the arrow stays with its chest'); await ev(() => __eq.teleport(__eq.goal.x + 1.5, __eq.goal.z + 9)); await shot('chest');
  await ev(() => { for (const c of __eq.chests.list) if (c.region === 'village') __eq.chests.opened(c); __eq.teleport(0, 10); __eq.refresh(); }); check(await until(() => __eq.goal && __eq.goal.text === 'Bong bóng chữ, còn 10'), 'The chests are open: the bubbles ' + await goal());
  await ev(() => { const s = __eq.spots.list.find((x) => x.x === __eq.goal.x && x.z === __eq.goal.z); __eq.teleport(s.x, s.z); __eq.spots.interact({ x: s.x, z: s.z }).run(); }); await wait(500); await closeDialogs(); await wait(500); await closeDialogs(); check(await until(() => __eq.goal && __eq.goal.text === 'Bong bóng chữ, còn 9') && /Hôm nay còn: 9 bong/.test(await clue()), 'One word learnt: the next bubble, and the card says 9 ' + await goal());
  await ev(() => { for (const s of __eq.spots.list) if (s.region === 'village') __eq.spots.data[s.i] = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000); __eq.refresh(); }); check(await until(() => __eq.goal && /Lv/.test(__eq.goal.text)) && !/Hôm nay còn/.test(await clue()), 'Nothing is left to learn today: the monsters ' + await goal());
  await ev(() => { __eq.profile.spots = {}; __eq.profile.chests = {}; __eq.profile.stats.level = 4; __eq.refresh(); }); check(await until(() => __eq.goal && /^Trùm: /.test(__eq.goal.text)) && !/Hôm nay còn/.test(await clue()), 'Level 4: the king comes before the chests ' + await goal());
  // Mai's stories are all heard: the page of today is not ticked
  await ev(async () => { const S = await import('./src/core/serial.js'), p = __eq.profile; p.buddy = p.buddy || {}; p.buddy.met = { ...(p.buddy.met || {}), mai: true }; p.serial = { n: S.PAGES, day: 0 }; p.daily = null; __eq.journal.show('daily'); }); await wait(800); check(/Con đã nghe hết các truyện của Mai/.test(await page.textContent('#journal')), 'The book says that every story of Mai is heard'); await shot('daily'); await page.keyboard.press('Escape'); await wait(400);
  // the harbour, level 7: the three shops one by one, the end of the pier, the boat to the isle, the board
  await ev(() => { const p = __eq.profile; p.stats.level = 7; p.gates = { 5: true }; Object.assign(p.flags, { boss1: true, map2: true, harbor_seen: true, badge1: true }); p.mini = p.mini || {}; p.mini.best = {}; p.fish = {}; p.dex = {}; p.treasure = null; p.hunt3 = { i: 0, got: 0, active: false, done: 0 }; return __eq.enterRegion('harbor'); }); await until(() => __eq.region === 'harbor' && __eq.started); await wait(600); await closeDialogs(); await ev(() => { __eq.teleport(-10, 3); __eq.refresh(); });
  const seen = []; for (let k = 0; k < 3; k++) { await until((n) => __eq.goal && ['Style Boutique', 'Seaside Café', 'Beauty Salon'].includes(__eq.goal.text) && !n.includes(__eq.goal.text), seen); seen.push(await ev(() => __eq.goal && __eq.goal.text)); if (!k) { check(/harbour shops/.test(await clue()), 'The card asks for the shops'); await shot('harbour7'); } await ev((t) => { const id = { 'Style Boutique': 'style', 'Seaside Café': 'cafe', 'Beauty Salon': 'salon' }[t]; __eq.profile.mini.best[id] = 5; __eq.refresh(); }, seen[k]); } check(new Set(seen).size === 3, 'The arrow goes round the three shops: ' + seen.join(', '));
  check(/Sea Dex/.test(await clue()) && await until(() => __eq.goal && __eq.goal.text === 'Chỗ câu cá'), 'The Sea Dex: the end of the small pier ' + await goal()); await shot('dex');
  await ev(async () => { const S = await import('./src/core/sea.js'), p = __eq.profile; for (const f of S.FISH.slice(0, 8)) S.dex(p)[f.id] = { n: 1, day: 1 }; __eq.refresh(); }); const dex = await ev(async () => (await import('./src/core/sea.js')).dexCount(__eq.profile)); check(dex >= 8 && await until(() => __eq.goal && __eq.goal.text === 'Thuyền ra Đảo Kho Báu'), `The treasure: the boat to the isle (${dex}) ` + await goal());
  await ev(() => { __eq.profile.treasure = { total: 1 }; __eq.refresh(); }); check(await until(() => __eq.goal && __eq.goal.text === 'Bảng săn quái'), 'The hunting quest: the board ' + await goal()); await ev(() => __eq.teleport(-12, 6)); await shot('board');
  const said = await ev(async () => { delete __eq.profile.toldHunt; const m = __eq.wild.mobs.find((x) => x.region === 'harbor' && !x.boss); __eq.wild.kill(m, __eq.profile); return !!__eq.profile.toldHunt; }); check(said && await until(() => /nhận việc ở Bảng săn quái/.test(document.getElementById('toast').textContent)), 'A monster beaten before the job is taken: told once');
  await ev(() => { __eq.profile.hunt3.active = true; __eq.refresh(); }); check(await until(() => __eq.goal && /^Săn: /.test(__eq.goal.text)), 'With the job in hand the arrow leads to its monster ' + await goal());
  await ev(() => { for (const m of __eq.wild.mobs) if (m.kind === 'crab') { m.dead = 60; m.g.visible = false; } }); await wait(1500); check(await ev(async () => { const z = (await import('./src/core/grounds.js')).ZONES.harbor.find((x) => x.kind === 'crab'); return !!__eq.goal && /^Săn: /.test(__eq.goal.text) && __eq.goal.x === z.x && __eq.goal.z === z.z; }), 'All the crabs are beaten: the arrow waits at their ground ' + await goal());
  await ev(() => { const p = __eq.profile; p.hunt3 = { i: 2, got: 0, active: false, done: 2 }; __eq.refresh(); }); check(/Captain Octopus/.test(await clue()) && await until(() => __eq.goal && __eq.goal.text === 'Rương chữ, còn 6') && /6 rương chữ, 10 bong bóng chữ/.test(await clue()), 'Two jobs done, level 7, the captain wakes at 9: the chests of the harbour ' + await goal()); await shot('harbour7climb');
  // the forest with a quest left behind in the harbour (the Sea Dex): (turn 163) the forest's own quests lead: its board, then the level of the next one, the words first; the same card on a phone held sideways
  await ev(() => { const p = __eq.profile; p.stats.level = 12; p.gates = { 5: true, 10: true }; p.flags.boss4 = true; p.dex = {}; p.hunt2 = { i: 0, got: 0, active: false, done: 0 }; p.quests.forest = { step: 'done', found: [], hint: 0 }; return __eq.enterRegion('forest'); }); await until(() => __eq.region === 'forest' && __eq.started); await wait(600); await closeDialogs(); await ev(() => __eq.refresh());
  check(/Forest hunter/.test(await clue()) && await until(() => __eq.goal && __eq.goal.text === 'Bảng săn quái'), 'The forest, the Sea Dex left behind: the card and the arrow both say the board of the forest ' + await goal() + (await clue()).slice(0, 120)); await ev(() => { __eq.profile.hunt2 = { i: 2, got: 0, active: false, done: 2 }; __eq.profile.letters.forest = 1; __eq.refresh(); });
  check(/Halfway hero/.test(await clue()) && /Hôm nay còn: 5 rương chữ, 10 bong bóng chữ\./.test(await clue()) && await until(() => __eq.goal && __eq.goal.text === 'Rương chữ, còn 5'), 'Then level 15: both say the words ' + await goal() + (await clue()).slice(0, 120)); await shot('forest12');
  if (process.env.SHOTS) { const size = page.viewportSize(); await page.setViewportSize({ width: 844, height: 390 }); await ev(() => { __eq.profile.flags.boss1 = false; __eq.profile.stats.level = 3; __eq.refresh(); }); await wait(1500); await shot('phone'); await page.setViewportSize(size); }
  check(await ev(() => __eq.errors.length === 0), 'The arrow: no script errors ' + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
});

await run('jobs', async () => {        // (26/12, turn 163) the desert: the way ahead on the card and on the arrow while the Sea Dex and a lesson are left behind; the daily jobs of a land counted by the real board and a real chest; SHOTS=<dir>
  const shot = async (n) => { if (process.env.SHOTS) { await wait(2500); await page.screenshot({ path: `${process.env.SHOTS}/jobs_${n}.png` }); } }, until = (f, a) => page.waitForFunction(f, a, { timeout: 120000 }).then(() => true, () => false), goal = () => ev(() => JSON.stringify(__eq.goal)), clue = () => page.textContent('#clue');
  await closeDialogs(); await ev(async () => { const R = await import('./src/core/review.js'), p = __eq.profile, day = R.today(), f = p.flags; __eq.friendsStay = true; __eq.dayNight.force = 13; p.god = true; p.mainClaimed = {}; p.dex = {}; p.stats.level = 25; p.stats.gold = 900; p.gates = { 5: true, 10: true, 15: true, 20: true, 25: true };
    p.flags = { ...f, arrived: true, taught: true, bridge_fixed: true, forest_open: true, badge1: true, boss1: true, boss2: true, boss3: true, boss4: true, boss5: true, map2: true, harbor_seen: true, met_desert: true, open_mountain: true }; p.quests = { village: { step: 'done', items: [] }, forest: { step: 'done', found: [], hint: 0 } }; p.mini = p.mini || {}; p.mini.best = { style: 1, cafe: 1, salon: 1 };
    p.treasure = { total: 1 }; p.hunt3 = p.hunt2 = { i: 2, got: 0, active: false, done: 2 }; p.hunt4 = { i: 1, got: 0, active: false, done: 2 }; p.letters = { village: 1, harbor: 1, forest: 1, desert: 1 }; p.lessons = { desert: 1 }; p.lessonDay = { desert: day }; p.chests = {}; p.buddy = { kit: 12, mai: 12, active: {}, met: { kit: 1, mai: 1 } }; { const N = await import('./src/core/residents.js'); for (const r of N.RESIDENTS.desert) { N.markNote(p, r.id); N.markMessage(p, r.id); } } p.daily = { day, ids: ['land_read', 'land_clean', 'land_gram'], prog: {}, claimed: {}, bonus: false }; return __eq.enterRegion('desert'); });
  await until(() => __eq.region === 'desert' && __eq.started); await wait(600); await closeDialogs(); await ev(() => __eq.refresh());
  check(/Travel to the Snowy Peaks/.test(await clue()) && /mai học tiếp nhé \(1\/3 buổi\)/.test(await clue()) && await until(() => __eq.goal && /^Cổng sang Núi/i.test(__eq.goal.text)), 'The desert is done but for a lesson of tomorrow: card and arrow say the next land ' + await goal() + (await clue()).slice(0, 160)); await shot('desert');
  await ev(() => { __eq.profile.lessonDay = {}; __eq.refresh(); }); check(/Zara's lessons/.test(await clue()) && await until(() => __eq.goal && __eq.goal.text === 'Nhiệm vụ'), 'Tomorrow the lesson is there: the arrow leads to Zara at the top level too ' + await goal());
  await ev(async () => { const R = await import('./src/core/rules.js'), p = __eq.profile, h = p.hunt4; h.active = true; h.got = R.jobNow(p, 'desert').need; __eq.wild.board(); }); await wait(500); if (await page.isVisible('#dialog .opts')) await ev(() => 0); await closeDialogs();
  check(await ev(() => __eq.profile.daily.prog.land_read === 1 && __eq.profile.hunt4.done === 3), 'A reading job paid at the board is the job of the day');
  await ev(() => { const c = __eq.chests.list.find((x) => x.region === 'desert'); __eq.teleport(c.x + 1, c.z + 1); __eq.chests.api.open(c, __eq.chests.word(c)); }); await wait(400); await passCards(); await until(() => __eq.arcade.open);
  await ev(() => { const g = __eq.arcade.game; __eq.arcade.close({ id: 'spell', text: 'ok', gold: 1, wrong: 1, score: 1 }); return !!g; }); await wait(400); await closeDialogs(); check(await ev(() => !__eq.profile.daily.prog.land_clean), 'A chest with a mistake does not count');
  await ev(() => { const c = __eq.chests.list.filter((x) => x.region === 'desert')[1]; __eq.teleport(c.x + 1, c.z + 1); __eq.chests.api.open(c, __eq.chests.word(c)); }); await wait(400); await passCards(); await until(() => __eq.arcade.open);
  await ev(() => __eq.arcade.close({ id: 'spell', text: 'ok', gold: 1, wrong: 0, score: 1 })); await wait(400); await closeDialogs(); check(await ev(() => __eq.profile.daily.prog.land_clean === 1), 'A chest without a mistake does');
  await ev(() => __eq.journal.show('daily')); await wait(500); check(await ev(() => document.querySelectorAll('#journal [data-a="daily"]:not([disabled])').length === 2), 'Two rewards can be taken'); await shot('book'); await page.click('#journal [data-v="land_read"]'); check(await ev(() => __eq.profile.daily.claimed.land_read), 'and one is'); await page.keyboard.press('Escape'); await wait(400);
  // the merchant's word quest with the real shop, and an exam that waits while other quests of the land are open: card and arrow say the owl
  await ev(() => { const p = __eq.profile; p.daily.ids = ['land_shop', 'mini', 'kill']; p.daily.prog = {}; p.daily.claimed = {}; p.shopQuest = {}; __eq.teleport(6.5, 36.2); }); await wait(500); for (let k = 0; k < 8 && !(await page.isVisible('#shopwin')); k++) { await page.keyboard.press('KeyE'); await wait(600); } check(await until(() => __eq.shopWin && __eq.shopWin.open), "The merchant's shop opens");
  await page.click('#shopwin [data-act="quest"][data-k="desert"]'); for (let i = 0; i < 3; i++) { await wait(300); await page.click(`#shopwin [data-act="ans"][data-id="${await ev(() => { const q = __eq.shopWin.quiz; return q.list[q.n].a; })}"]`); } await wait(300); check(await ev(() => __eq.profile.daily.prog.land_shop === 1), "The merchant's word quest is the job of the day"); await shot('merchant'); await page.keyboard.press('Escape'); await wait(300); await closeDialogs();
  await ev(() => { const p = __eq.profile; delete p.gates[25]; p.hunt4 = { i: 0, got: 0, active: false, done: 0 }; __eq.refresh(); }); check(/The Golden Desert exam/.test(await clue()) && await until(() => __eq.goal && __eq.goal.text === 'Cú Mèo'), 'The exam waits: card and arrow both say the owl ' + await goal() + (await clue()).slice(0, 120)); await shot('exam');
  check(await ev(() => __eq.errors.length === 0), 'The jobs: no script errors ' + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
});

await run('done', async () => {        // (26/12, turn 164) every main quest is done, level 70 in the last land: the card and the arrow go through the lesson, the daily jobs, Mai's page and the star gift; the daily page promises no EXP; then a bubble that asks a word of an earlier day; SHOTS=<dir>
  const shot = async (n) => { if (process.env.SHOTS) { await wait(2500); await page.screenshot({ path: `${process.env.SHOTS}/done_${n}.png` }); } }, until = (f, a) => page.waitForFunction(f, a, { timeout: 120000 }).then(() => true, () => false), goal = () => ev(() => JSON.stringify(__eq.goal)), clue = () => page.textContent('#clue'), say = async () => ` [${await goal()} | ${(await clue()).slice(0, 170)}]`;
  await closeDialogs(); await ev(async () => { const R = await import('./src/core/review.js'), { LAND, LAND_IDS } = await import('./src/core/regions/lands.js'), { LAND_BOSSES, hunt } = await import('./src/core/rules.js'), N = await import('./src/core/residents.js'), p = __eq.profile, day = R.today(); __eq.friendsStay = true; __eq.dayNight.force = 13;
    p.god = true; p.stats.level = 70; p.stats.exp = 0; p.gates = Object.fromEntries(Array.from({ length: 14 }, (_, i) => [(i + 1) * 5, true])); Object.assign(p.flags, { arrived: true, taught: true, bridge_fixed: true, forest_open: true, badge1: true, boss1: true, boss2: true, boss3: true, boss4: true, map2: true, harbor_seen: true, closing: true });
    p.quests = { village: { step: 'done', items: [] }, forest: { step: 'done', found: [], hint: 0 } }; p.mini = p.mini || {}; p.mini.best = { style: 1, cafe: 1, salon: 1 }; p.treasure = { total: 1 }; p.dex = Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['x' + i, 1])); p.letters = { village: 1, harbor: 1, forest: 1 }; p.lessons = {}; p.lessonDay = {}; p.chests = {}; p.spots = {};
    for (const l of ['harbor', 'forest', ...LAND_IDS]) Object.assign(hunt(p, l), { active: false, got: 0, done: 2 }); for (const l of LAND_IDS) { p.flags['met_' + l] = true; p.flags['open_' + l] = true; p.flags[LAND_BOSSES[l].flag] = true; p.letters[l] = 1; p.lessons[l] = 3; } for (const list of Object.values(N.RESIDENTS)) for (const r of list) { N.markNote(p, r.id); N.markMessage(p, r.id); }
    p.buddy = { kit: 12, mai: 12, active: {}, met: { kit: 1, mai: 1 } }; p.serial = { n: 0, day: 0 }; p.daily = { day, ids: ['land_clean', 'mini', 'land_shop'], prog: {}, claimed: {}, bonus: false }; return __eq.enterRegion('dream'); });
  await until(() => __eq.region === 'dream' && __eq.started); await wait(600); await closeDialogs();
  await ev(async () => { const R = await import('./src/core/review.js'), p = __eq.profile, day = R.today(); p.words = {}; p.seen = {}; for (const c of __eq.spots.api.cards()) p.words[c.id] = { box: 5, due: day + 20, seen: 5, right: 5, wrong: 0, firstTry: 5, hints: 0, ms: 0, last: day - 1, first: day - 30 }; __eq.refresh(); });
  const luma = await ev(() => { const f = __eq.friends.find((x) => x.region === 'dream' && x.role === 'keeper'); return [f.npc.x, f.npc.z]; });
  check(/Today's lesson with Luma/.test(await clue()) && /Con còn \d+ từ chưa trả lời lần nào/.test(await clue()) && await until(([x, z]) => __eq.goal && Math.hypot(__eq.goal.x - x, __eq.goal.z - z) < 0.5, luma), 'Every quest done: the card and the arrow say the lesson of today' + await say()); await shot('lesson');
  await ev(([x, z]) => __eq.teleport(x + 1, z + 1.2), luma); await wait(400); for (let k = 0; k < 12 && !(await page.isVisible('#dialog .opts')); k++) { await page.keyboard.press('KeyE'); await wait(500); } check(/five words/.test(await page.textContent('#dialog')), 'Luma offers the lesson'); await page.keyboard.press('Digit1'); await wait(500);
  const units = await ev(() => __eq.ui.pages.filter((p) => p.card).map((p) => p.card.id.slice(0, 6))); check(units.length === 3 && units.every((u) => u !== 'g8_u12'), 'Her three new words come from the other Units, which nobody asked yet: ' + units); await shot('lessoncard');
  await ev(async () => { const R = await import('./src/core/review.js'); __eq.ui.pages = []; __eq.ui.busy = false; document.getElementById('dialog').classList.add('hidden'); __eq.profile.lessonDay = { dream: R.today() }; __eq.refresh(); });
  check(/Open a word chest with no mistakes/.test(await clue()) && await until(() => __eq.goal && /^Rương chữ/.test(__eq.goal.text)), 'Then a daily job, and the arrow has its place' + await say()); await shot('daily');
  await ev(() => { __eq.profile.daily.prog = { land_clean: 1 }; __eq.refresh(); }); check(/Play a mini game/.test(await clue()) && await until(() => __eq.goal && __eq.mini.hosts.some((h) => Math.hypot(h.s.x - __eq.goal.x, h.s.z - __eq.goal.z) < 0.5)), 'the next one: a host of this land' + await say());
  await ev(() => { __eq.profile.daily.prog = { land_clean: 1, mini: 1, land_shop: 1 }; __eq.refresh(); }); check(/Mai's new story page/.test(await clue()) && await until(() => __eq.goal && __eq.goal.text === 'Mai'), "then Mai's page" + await say());
  await ev(async () => { const R = await import('./src/core/review.js'); __eq.profile.serial = { n: 1, day: R.today() }; __eq.refresh(); }); check(/Somebody here is waiting/.test(await clue()) && await until(() => __eq.goal && Math.hypot(__eq.goal.x - 3.6, __eq.goal.z + 43.4) < 0.5), 'then Hugh, who has not been talked to yet, waits by the Silent Door' + await say());
  await ev(async () => { const R = await import('./src/core/review.js'); __eq.profile.hugh = { since: R.today() - 2, met: 1, day: R.today() }; __eq.refresh(); }); check(/more stars!/.test(await clue()) && /quà cho nhà mình/.test(await clue()) && await until(() => __eq.goal && __eq.mini.hosts.some((h) => Math.hypot(h.s.x - __eq.goal.x, h.s.z - __eq.goal.z) < 0.5)), 'then the next star gift' + await say()); await shot('star');
  await ev(() => __eq.journal.show('daily')); await wait(500); { const t = await page.textContent('#journal .note'); check(/160 vàng/.test(t) && !/EXP/.test(t), 'The daily page promises gold and no EXP: ' + t); } await shot('book'); await page.keyboard.press('Escape'); await wait(300);
  // bubbles: one used today, words met on earlier days without a row
  await ev(async () => { window.__heard = ['nothing']; window.SpeechRecognition = class { start() { setTimeout(() => this.onresult({ results: [window.__heard.map((t) => ({ transcript: t }))] }), 60); } stop() {} }; __eq.voiceDisable(false); const R = await import('./src/core/review.js'), p = __eq.profile, day = R.today(), c = __eq.spots.api.cards(); for (let i = 0; i < 12; i++) { delete p.words[c[i].id]; p.seen[c[i].id] = day - 12 + i; } const s = __eq.spots.list.filter((x) => x.region === 'dream'); p.spots = { [s[0].i]: day }; window.__sp = s[1]; __eq.teleport(s[1].x, s[1].z); __eq.refresh(); });
  const touchIt = async () => { await ev(() => __eq.spots.interact({ x: __sp.x, z: __sp.z }).run()); await wait(400); }, first = await ev(() => { const c = __eq.spots.api.cards()[0]; return { id: c.id, word: c.word, vi: c.vi }; }), gold0 = await ev(() => __eq.profile.stats.gold);
  await touchIt(); const opts = await ev(() => __eq.ui.options), at = opts.findIndex((o) => o === first.word || o === first.vi); check(await page.isVisible('#dialog .opts') && opts.length === 3 && at >= 0 && !(await page.isVisible('#dialog .card-w')), `The second bubble asks "${first.word}" before it shows the card: ${opts}`); await shot('ask');
  await page.keyboard.press('Digit' + ((at + 1) % 3 + 1)); await wait(500); check(await page.isVisible('#dialog .card-w') && (await page.textContent('#dialog')).includes(first.vi) && await page.isVisible('#dialog .ex') && await ev((id) => __eq.profile.words[id] && __eq.profile.words[id].wrong === 1, first.id), 'A wrong answer: the word in its sentence, and it waits for its review'); await shot('wrong');
  await page.keyboard.press('KeyE'); await wait(500); check(await page.isVisible('#readcard:not(.hidden)'), 'Then she reads it aloud'); await page.keyboard.press('Escape'); await wait(400); check(await ev(() => __sp.sp.visible), '"Để sau": the bubble stays'); await touchIt(); check(!(await page.isVisible('#dialog .opts')) && (await page.textContent('#dialog .big')) === first.word, 'and comes again without the question');
  await ev((w) => { window.__heard = [w]; }, first.word); await page.keyboard.press('KeyE'); await wait(500); await page.click('#readcard button.mic'); check(await until((g) => __eq.profile.stats.gold > g, gold0) && await ev((id) => !__sp.sp.visible && __eq.profile.words[id].seen === 1, first.id), 'The reading pays, a wrong answer cost nothing, one row of one answer'); await closeDialogs(); await ev(() => __eq.voiceDisable(true));
  check(await ev(() => __eq.errors.length === 0), 'Every quest done: no script errors ' + await ev(() => __eq.errors.join(' | ').slice(0, 300)));
});

await run('own', async () => {        // (23/12) lands 4-12: the land's own story played with real keys to its end, and the guard's own move seen on the screen (--lands desert,sky; SHOTS=<dir> takes pictures)
  const { LAND } = await import(new URL('../src/core/regions/lands.js', import.meta.url)), lands = process.argv.includes('--lands') ? process.argv[process.argv.indexOf('--lands') + 1].split(',') : Object.keys(LAND);
  const until = (f, a, t = 180000) => page.waitForFunction(f, a, { timeout: t }).then(() => true, () => false), S = process.env.SHOTS, shot = async (n) => { if (S) await page.screenshot({ path: `${S}/own_${n}.png` }); };
  await ev(async () => { (await import('./src/ui/speech.js')).setVoice(false); window.__told = []; const el = document.getElementById('toast'); new MutationObserver(() => __told.push(el.textContent)).observe(el, { childList: true, characterData: true, subtree: true }); });      // (25/12) news lines wait for one another: the test remembers them all, it may look too late
  for (const land of lands) {
    const t0 = Date.now(); await closeDialogs(); await ev(() => { __told.length = 0; });
    await ev(async (l) => {
      const p = __eq.profile, R = await import('./src/core/residents.js'); p.god = true; __eq.friendsStay = true; __eq.dayNight.force = 13; p.stats.level = 70; p.stats.hp = 99999; p.gates = Object.fromEntries([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70].map((g) => [g, true]));
      p.flags['met_' + l] = true; delete p.own; (p.letters = p.letters || {})[l] = true; for (const r of R.RESIDENTS[l]) { R.markNote(p, r.id); R.markMessage(p, r.id); } p.lessonDay = { ...(p.lessonDay || {}), [l]: 0 }; return __eq.enterRegion(l); }, land);
    await until((l) => __eq.region === l && __eq.started, land, 480000); await wait(500); await closeDialogs();
    // what to do now, from the story itself (the right thing: the reading was tried by the unit tests)
    const now = () => ev(async (l) => {
      const O = await import('./src/core/landquests.js'), p = __eq.profile, q = O.OWN[l]; if (O.finished(p, l)) return null; const n = O.stepNo(p, l), st = (p.own || {})[l] || {}, s = q.steps[n], t = O.targets(p, l).filter((o) => o.kind === 'do');
      const id = !O.running(p, l) ? q.giver : s.k === 'find' ? s.to : s.k === 'seq' ? s.order[st.k || 0] : s.k === 'each' ? t.find((o) => !(st.got || []).includes(o.id)).id : s.who, o = t.find((x) => x.id === id), f = o.who && __eq.friends.find((x) => x.region === l && (x.resident === id || x.role === id));
      return { n, k: st.k || 0, id, text: o.text, x: f && id !== 'merchant' ? f.npc.x : o.at[0], z: f && id !== 'merchant' ? f.npc.z : o.at[1], person: !!o.who }; }, land);
    let presses = 0, bad = '', seen = -1;
    for (let w = await now(); w && presses < 60 && !bad; w = await now()) {
      presses++; await ev(([x, z]) => { __eq.teleport(x, z + 1.5); __eq.cam.yaw = __eq.cam.tYaw = 0.35; __eq.cam.pitch = __eq.cam.tPitch = 0.3; __eq.cam.dist = __eq.cam.tDist = __eq.cam.cur = 7; }, [w.x, w.z]);
      if (!await until((t) => { const e = document.getElementById('prompt'); return !e.classList.contains('hidden') && e.textContent.trim() === t; }, w.text, 60000)) { bad = `step ${w.n} ${w.id}: E is "${await page.textContent('#prompt')}", not "${w.text}"`; await shot(`${land}_bad`); break; }
      if (S && !(w.person && w.n > 0) && seen !== w.n * 20 + w.k) { seen = w.n * 20 + w.k; await wait(700); await shot(`${land}_${w.n}_${w.id}`); }
      await page.keyboard.press('KeyE'); await until(() => __eq.ui.busy, null, 30000);
      for (let k = 0; k < 40 && await until(() => __eq.ui.busy, null, 5000); k++) {      // (on a slow computer the window is shut for a moment between two questions: wait before saying that it is over) the talk: pages with E, questions with their number, a sentence with its tiles
        const d = await ev(async ([l, here]) => { const O = await import('./src/core/landquests.js'), ui = __eq.ui; if (ui.input) return { build: 1 }; if (!ui.onPick) return { page: 1 };
          const out = []; const walk = (o, id) => { if (!o || typeof o !== 'object') return; id = o.id || id; if (o.q && Array.isArray(o.o) && !o.then) { if (id === here) out.unshift(o); else out.push(o); } for (const v of Object.values(o)) walk(v, id); }; walk(O.OWN[l].steps, '');
          const both = (v) => (Array.isArray(v) ? v : [v]), a = out.find((o) => both(o.q).includes(ui.pages[0].en) && both(o.o[0]).some((x) => ui.options.includes(x))); return { i: a ? ui.options.findIndex((x) => both(a.o[0]).includes(x)) : 0 }; }, [land, w.id]);      // the questions of this very place come first: three signs of the volcano ask the same words
        if (d.build) { await buildNow(); await wait(300); await page.keyboard.press('Enter'); await wait(900); } else { await page.keyboard.press(d.page ? 'KeyE' : 'Digit' + (d.i + 1)); await wait(200); }
      }
    }
    check(!bad && await ev(async (l) => (await import('./src/core/landquests.js')).finished(__eq.profile, l), land), `${land}: its own story played to the end with ${presses} presses of E ${bad}`);
    await wait(600); check(await until(() => __told.some((t) => /Xong chuyện riêng/.test(t))), `${land}: the end is announced`);
    const kept = await ev(async (l) => { const O = await import('./src/core/landquests.js'); return O.props(__eq.profile, l).map((t) => t.at)[0]; }, land); if (kept) { await ev(([x, z]) => __eq.teleport(x + 0.6, z + 2.4), kept); await wait(900); await shot(`${land}_kept`); }
    // the guard: its move begins by itself in a fight, its sign is on the screen, and nothing stays when the child walks away
    const kind = await ev(async (l) => { const { LAND } = await import('./src/core/regions/lands.js'), M = await import('./src/core/bossmoves.js'), b = __eq.wild.bosses.find((x) => x.region === l), at = LAND[l].boss; if (!b) return ''; b.def = { ...b.def, hp: 1e9 }; b.hp = 1e9; __eq.teleport(at.x + 0.5, at.z - 5); __eq.cam.yaw = __eq.cam.tYaw = Math.PI + 0.9; __eq.cam.pitch = __eq.cam.tPitch = 0.45; __eq.cam.dist = __eq.cam.tDist = 10;
      clearInterval(globalThis.__anger); globalThis.__anger = setInterval(() => { b.aggro = 6; }, 200); return M.MOVES[b.def.flag].kind; }, land);
    const began = await until((l) => { const b = __eq.wild.bosses.find((x) => x.region === l); return b && b.g.visible && b.mv && !['rest', 'daze'].includes(b.mv.phase); }, land, 300000); await wait(1200); await shot(`${land}_move1`); await wait(3500); await shot(`${land}_move2`);
    check(began, `${land}: the guard's own move (${kind}) is on the screen`);
    await ev(async () => { clearInterval(globalThis.__anger); __eq.teleport(__eq.L.SPAWN.x, __eq.L.SPAWN.z); }); check(await until(() => !__eq.wild.moves.busy, null, 120000), `${land}: nothing of it stays when the child is far away`);
    check(await ev(() => __eq.errors.length === 0), `${land}: no script errors ` + await ev(() => __eq.errors.join(' | ').slice(0, 300))); console.log(`  own ${land} ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  await ev(async () => { delete __eq.profile.own; });
});

check(await ev(() => __eq.errors.length === 0), 'No script errors at the end');
console.log(failed ? `${failed} FAILED` : 'ALL PASS', logs.filter((l) => !/ReadPixels|GPU stall/.test(l)).slice(0, 5));
await browser.close(); server.close(); process.exit(failed ? 1 : 0);
