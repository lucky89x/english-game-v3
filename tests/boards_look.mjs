// Pictures of the mini game boards, three moments of each (after 1.5 s, after some keys, after more), to look at the drawing of all of them at once.
//   node tests/boards_look.mjs <folder> [id,…]      ids: candy blocks sling spell race2d bazaar slide mine rune balloon robot rescue dream shroom fairy style cafe salon fish fireflies vault courier workshop crane torch camels
import { openBoard } from './board_look.mjs'; import fs from 'node:fs';
const out=process.argv[2]; fs.mkdirSync(out,{recursive:true}); const only=(process.argv[3]||'').split(',').filter(Boolean);
const V=JSON.parse(fs.readFileSync(new URL('../data/learning/g6_u04.json', import.meta.url),'utf8')).vocabulary.slice(0,14).map((v,i)=>({id:'g6_u04_'+i,word:v.word,vi:v.vi})); const C=JSON.stringify(V);
const L=[['candy','arcade','M.candyGame(rnd,2)'],['blocks','arcade',`M.blocksGame(rnd,${C},2)`],['sling','arcade','M.slingGame(rnd,2)'],['spell','arcade',`M.spellGame(${JSON.stringify(V[1])},rnd)`],['race2d','arcade',`M.raceGame(rnd,${C},2)`],
['bazaar','landgames','M.bazaarGame(rnd,6)'],['slide','landgames','M.slideGame(rnd)'],['mine','landgames',`M.mineGame(${C},rnd)`],['rune','landgames','M.runeGame(rnd)'],['balloon','landgames',`M.balloonGame(${C},rnd)`],['robot','landgames','M.robotGame(rnd)'],['rescue','landgames','M.rescueGame(rnd,6)'],['dream','landgames','M.dreamGame(rnd,6)'],['shroom','landgames','M.shroomGame(rnd,6)'],['fairy','landgames','M.fairyGame(rnd,6)'],
['style','style','M.styleGame(rnd,2)'],['cafe','cafe','M.cafeGame(rnd,2)'],['salon','salon','M.salonGame(rnd,2)'],['fish','fish','M.fishGame(rnd,2)'],
['fireflies','ui/lantern/fireflies',`M.fireflies(${C},rnd)`],['vault','ui/lantern/vault',`M.vault(${C},rnd)`],['courier','ui/lantern/courier',`M.courier(${C},rnd)`],['workshop','ui/lantern/workshop',`M.workshop(${C},rnd)`],['crane','crane','M.craneGame(rnd,6)'],['torch','torch','M.torchGame(rnd,6)'],['camels','camels','M.camelsGame(rnd,6)'],
// (turn 141) the levels of the deeper games: a row for each level; also of a new game
...[1,2,3].map((v)=>['shroom'+v,'ui/deep/shroom',`M.deepGame(rnd,{grade:6,level:${v}})`]),...['candy','blocks','sling','rescue','dream','fairygames'].flatMap((id)=>[1,2,3].map((v)=>[id+v,'ui/deep/'+id,`M.deepGame(rnd,{grade:6,level:${v},cards:${C}})`]))];
for(const [id,file,call] of L){ if(only.length&&!only.includes(id))continue; try{ const b=await openBoard({file,call,seed:5}); await b.step(1.5); await b.shot(`${out}/${id}_1.png`);
 for(const k of ['Space','Enter','Digit1','ArrowRight','Space','Digit2']){await b.page.keyboard.press(k); await b.step(1.2);} await b.shot(`${out}/${id}_2.png`);
 await b.step(4,['ArrowRight']); for(const k of ['Digit3','Space','Digit1','Enter']){await b.page.keyboard.press(k); await b.step(1.5);} await b.shot(`${out}/${id}_3.png`); console.log(id,b.errors.length?b.errors.slice(0,2):'ok'); await b.close(); }catch(e){console.log(id,'ERR',e.message.slice(0,200));} }
process.exit(0);
