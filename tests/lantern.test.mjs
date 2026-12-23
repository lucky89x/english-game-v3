import test from 'node:test';
import assert from 'node:assert/strict';
import { deck } from '../src/ui/lantern/board.js';
import { fireflies } from '../src/ui/lantern/fireflies.js';
import { vault } from '../src/ui/lantern/vault.js';
import { courier } from '../src/ui/lantern/courier.js';
import { SING, singRound, singText } from '../src/core/sing.js';
import { readFileSync } from 'node:fs';
import { workshop } from '../src/ui/lantern/workshop.js';

const fixed = () => 0.999;
const words = [['cat','mèo'],['dog','chó'],['sun','mặt trời'],['pen','bút'],['owl','cú mèo'],['cup','cốc']]
  .map(([word,vi]) => ({id:'grade:'+word,word,vi}));

test('word pool keeps lesson words ahead of fallback and removes ambiguous answers', () => {
  const pool=deck([...words,{word:'kitty',vi:'mèo'},words[0]],fixed);
  assert.deepEqual(pool.slice(0,6),words);
  assert.equal(pool.filter(c=>c.vi==='mèo').length,1);
  assert.equal(pool.filter(c=>c.word==='cat').length,1);
});
test('firefly drag solves each planted path and a hint reduces the score', () => {
  const game=fireflies(words,fixed);
  for(let round=0;round<4;round++){
    if(round===0)game.key('KeyH');
    game.down(94,147);game.drag(187,147);game.drag(94,147); // undo
    game.drag(187,147);game.drag(280,147);game.up(280,147);
    for(let frame=0;frame<12;frame++)game.update(.1);
  }
  assert.equal(game.done(),null);
  game.key('Enter');
  assert.equal(game.done().score,108);
  assert.deepEqual(game.done().words,words.slice(0,4));
});
test('vault requires both keys and clearing open stacks, retries do not pay', () => {
  const game=vault(words,fixed);
  game.click(80,340);game.click(80,340);assert.match(game.info(),/♥ 4/,'a double click on a card answers nothing');
  game.update(.5);for(let wrong=0;wrong<4;wrong++)game.key('Digit2');
  assert.equal(game.done(),null);
  game.key('Enter');
  assert.match(game.info(),/♥ 4/);
  for(const pile of [3,1,1,1,2,2,2]){
    game.key('Digit'+pile); game.update(.5); game.key('Digit1');
  }
  assert.match(game.info(),/2\/2/);
  game.key('Digit3');game.update(.5);game.key('Digit1');
  assert.equal(game.done(),null);assert.equal(game.over,true);game.endT=99;assert.equal(game.done().id,'lantern_vault','leaving on the winning card keeps the result');game.endT=0;
  game.click(280,353);assert.match(game.done().text,/^[ -~]+$/);assert.equal(game.done().asked,8);assert.equal(game.done().right,8);
  assert.equal(game.done().id,'lantern_vault');
});
test('courier can pause, steer around traffic, and deliver all five words', () => {
  const game=courier(words,fixed);
  game.key('KeyP');for(let i=0;i<50;i++)game.update(.1);
  game.key('KeyP');game.key('ArrowRight');
  let distance=0,speed=0;
  for(let n=0;n<400&&distance<5750;n++){
    const part=distance%1150;
    game.click(part>790?123:437,410);
    game.update(.1);speed+=(225-speed)*.3;distance+=speed*.1;
  }
  game.key('Enter');
  assert.equal(game.done()?.id,'lantern_courier');
  assert.deepEqual(game.done().words,words.slice(0,5));
});
test('courier retries after running out of hearts or missing too many gates', () => {
  for(const lane of [123,437]){
    const game=courier(words,fixed);game.click(lane,410);
    for(let n=0;n<400;n++)game.update(.1);
    game.key('Enter');assert.equal(game.done(),null);
    assert.match(game.info(),/0\/5.*4/);
  }
});
test('all three mystery files require six notes, the right witness and both clues', () => {
  const solutions=[[1,1,3],[2,2,3],[3,1,2]];
  for(const [index,[person,a,b]] of solutions.entries()){
    const game=workshop([],()=>(index+.5)/3);
    game.key('Enter');
    for(let i=1;i<=6;i++)game.key('Digit'+i);
    game.key('KeyT');game.key('Enter');
    for(const i of [person%3+1,a,b])game.key('Digit'+i);
    assert.equal(game.done(),null);
    game.key('Enter');
    for(const i of [person,a,b])game.key('Digit'+i);
    assert.equal(game.done(),null);
    game.key('Enter');
    assert.equal(game.done()?.score,108);
  }
});


test('answers with a shared meaning never stand side by side', () => {
  const pool=deck([{id:'a',word:'enjoy',vi:'thích'},{id:'b',word:'fancy',vi:'mến, thích'},{id:'c',word:'like',vi:'thích (ai)'}],fixed);
  assert.equal(pool.filter(c=>/thích/.test(c.vi)).length,1);
});
test('fireflies: a perfect speller on the planted road always gets home and is never told that it ends', () => {
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;let ends=0;
  for(let n=0;n<60;n++){
    const game=fireflies(words,rnd);for(let round=0;round<4;round++){const s=game.peek();for(const i of s.route)game.down(94+(i%5)*93,147+Math.floor(i/5)*69);game.up(0,0);if(/Hết đường/.test(s.flash))ends++;for(let k=0;k<12;k++)game.update(.1);}
    assert.ok(game.over);
  }
  assert.equal(ends,0);
});

test('sing the missing word: every gap is in its line, words are filled, missed ones are sung by Anna', () => {
  const src=readFileSync(new URL('../src/ui/music.js',import.meta.url),'utf8'),songs={};
  for(const m of src.matchAll(/\{ id: '(\w+)', title:[\s\S]*?\] \}/g))songs[m[1]]=[...m[0].matchAll(/\{ en: (["'])(.*?)\1, vi:/g)].map(q=>q[2]);
  assert.deepEqual(Object.keys(songs).sort(),Object.keys(SING).sort());
  for(const [id,sets] of Object.entries(SING))for(const [k,set] of sets.entries()){
    assert.equal(songs[id].length,4,id);assert.equal(new Set([...set.gaps.map(g=>g[1].toLowerCase()),...set.lures]).size,5);
    for(const [line,word] of set.gaps)assert.match(songs[id][line],new RegExp('\\b'+word+'\\b'),id);
    for(const w of set.lures)for(const [line] of set.gaps)assert.ok(!songs[id][line].toLowerCase().split(/\W+/).includes(w),id+' '+w);
    const g=singRound(id,()=>(k+.5)/sets.length*.999);
    assert.equal(g.touch(0),'','before the first line nothing counts');
    for(let i=0;i<4;i++){g.line(i);const q=g.gaps.find(x=>x.line===i);if(q){assert.match(singText(songs[id][i],g,i),/gap due/);assert.equal(g.touch(g.notes.indexOf(q.word.toLowerCase())),'yes');assert.match(singText(songs[id][i],g,i),/gap yes/);}}
    g.line(99);assert.ok(g.clean);
    const h=singRound(id,()=>.3);for(let i=0;i<4;i++)h.line(i);h.line(99);assert.equal(h.right,0);assert.ok(h.gaps.every(q=>q.by==='anna'));assert.ok(!h.clean);
  }
});
