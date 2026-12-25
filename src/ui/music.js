// Anna's music room (18/11: "the Music and Songs house should have songs the children like, with the words, so they
// learn while they listen"). A few short songs: one traditional song (public domain) and three written for this game,
// played by a little synthesiser in the browser; the line being sung lights up, with its Vietnamese meaning below and
// a 🔊 button that reads it. Listening to a whole song the first time pays a small reward.
// Commercial songs (BLACKPINK and others) are protected by copyright, so their lyrics are not copied into the game:
// the family can put its own music files into a folder instead (18/11); the game never opens the Internet (26/11).
import { speak } from './speech.js';
import { pageKey } from './pagekeys.js';
import { SING, singRound, singText } from '../core/sing.js';
import { STYLES, GENRES, gameMusic, endMusic, soundOn, LOOP_LAG } from '../audio.js';

const NOTE = (n) => { const m = /^([A-G])(#?)(\d)$/.exec(n); const k = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] ? 1 : 0) + (Number(m[3]) - 4) * 12; return 440 * 2 ** (k / 12); };
const seq = (s) => s.trim().split(/\s+/).map((t) => { const [n, b] = t.split(':'); return [n, Number(b || 1)]; });
// (21/11) "children's songs do not suit grades 6 and 8": three pop-style songs written for this game, sung over a backing
// loop of their genre (audio.js STYLES), with everyday teen topics: a new start, the weekend, never giving up.
export const SONGS = [
  { id: 'row', title: 'Row, Row, Row Your Boat', by: 'Traditional (public domain)', bpm: 108, lines: [
    { en: 'Row, row, row your boat,', vi: 'Chèo, chèo, chèo thuyền đi,', m: seq('C4 C4 C4:0.75 D4:0.25 E4') },
    { en: 'Gently down the stream.', vi: 'Nhẹ nhàng xuôi theo dòng suối.', m: seq('E4:0.75 D4:0.25 E4:0.75 F4:0.25 G4:2') },
    { en: 'Merrily, merrily, merrily, merrily,', vi: 'Vui vẻ, vui vẻ, vui vẻ, vui vẻ,', m: seq('C5:0.33 C5:0.33 C5:0.34 G4:0.33 G4:0.33 G4:0.34 E4:0.33 E4:0.33 E4:0.34 C4:0.33 C4:0.33 C4:0.34') },
    { en: 'Life is but a dream.', vi: 'Cuộc đời như một giấc mơ.', m: seq('G4:0.75 F4:0.25 E4:0.75 D4:0.25 C4:2') }] },
  { id: 'room', title: 'My Little Room', by: 'English Quest song', bpm: 116, lines: [
    { en: "There's a lamp on my desk and a bed by the wall,", vi: 'Có cái đèn trên bàn và chiếc giường sát tường,', m: seq('E4:0.5 G4:0.5 A4 G4:0.5 E4:0.5 D4 E4:0.5 G4:0.5 A4:2') },
    { en: 'A clock and a picture, I love them all.', vi: 'Một cái đồng hồ, một bức tranh, tớ yêu tất cả.', m: seq('A4:0.5 C5:0.5 A4 G4:0.5 E4:0.5 G4 E4:0.5 D4:0.5 C4:2') },
    { en: 'A sofa, a window, a big blue door,', vi: 'Một chiếc sofa, một ô cửa sổ, một cánh cửa xanh to,', m: seq('E4:0.5 G4:0.5 A4 C5:0.5 A4:0.5 G4 A4:0.5 G4:0.5 E4:2') },
    { en: "My room is small, but I don't need more!", vi: 'Phòng tớ nhỏ thôi, nhưng tớ chẳng cần hơn!', m: seq('D4:0.5 E4:0.5 G4 A4:0.5 G4:0.5 E4 D4:0.5 D4:0.5 C4:2') }] },
  { id: 'friend', title: 'Hello, New Friend', by: 'English Quest song', bpm: 120, lines: [
    { en: "Hello, hello, what's your name?", vi: 'Xin chào, xin chào, bạn tên là gì?', m: seq('G4 E4 G4 E4 A4:0.5 G4:0.5 F4:0.5 E4:0.5 D4:2') },
    { en: 'Do you want to play a game?', vi: 'Bạn có muốn chơi một trò chơi không?', m: seq('F4:0.5 F4:0.5 D4 F4:0.5 F4:0.5 D4 G4:0.5 F4:0.5 E4:2') },
    { en: 'I like music, I like art,', vi: 'Tớ thích âm nhạc, tớ thích mĩ thuật,', m: seq('E4:0.5 E4:0.5 G4 C5 E4:0.5 E4:0.5 G4 C5') },
    { en: 'Friends are friends right from the start!', vi: 'Bạn bè là bạn bè ngay từ phút đầu!', m: seq('B4:0.5 A4:0.5 G4 F4:0.5 E4:0.5 D4 E4:0.5 D4:0.5 C4:2') }] },
  { id: 'step', title: 'Step by Step', by: 'English Quest song', bpm: 100, lines: [
    { en: 'Step by step and word by word,', vi: 'Từng bước một và từng từ một,', m: seq('A3:0.5 C4:0.5 E4 A4:0.5 G4:0.5 E4 D4:0.5 E4:0.5 C4:2') },
    { en: 'Every voice deserves to be heard.', vi: 'Mỗi giọng nói đều xứng đáng được lắng nghe.', m: seq('C4:0.5 D4:0.5 E4 G4:0.5 A4:0.5 G4 E4:0.5 D4:0.5 E4:2') },
    { en: 'If I fall, I try again,', vi: 'Nếu ngã, tớ lại thử lần nữa,', m: seq('A3:0.5 C4:0.5 E4 A4 G4:0.5 E4:0.5 D4:2') },
    { en: 'One more word, and one more friend!', vi: 'Thêm một từ mới, thêm một người bạn!', m: seq('E4:0.5 G4:0.5 A4 C5:0.5 B4:0.5 A4 G4:0.5 E4:0.5 A4:2') }] },
  { id: 'newday', title: 'Brand New Day', by: 'English Quest song · Pop / Synthwave', teen: true, style: 'synthwave', bpm: 108, lines: [
    { en: 'Woke up early, the sky is blue,', vi: 'Thức dậy sớm, bầu trời xanh trong,', m: seq('E4:0.5 E4:0.5 A4 A4:0.5 G4:0.5 E4 C5:0.5 B4:0.5 A4:2') },
    { en: "I've got a feeling something's new.", vi: 'Mình có cảm giác điều gì đó mới mẻ.', m: seq('C5:0.5 C5:0.5 B4 A4:0.5 G4:0.5 E4 G4:0.5 A4:0.5 E4:2') },
    { en: "It's a brand new day, I'm on my way,", vi: 'Một ngày hoàn toàn mới, mình đang lên đường,', m: seq('A4:0.5 C5:0.5 E5 D5:0.5 C5:0.5 A4 C5:0.5 D5:0.5 E5:2') },
    { en: "Nothing's gonna stop me today!", vi: 'Hôm nay chẳng gì cản được mình!', m: seq('E5:0.5 D5:0.5 C5 B4:0.5 A4:0.5 G4 B4:0.5 G4:0.5 A4:2') }] },
  { id: 'weekend', title: 'Weekend Plans', by: 'English Quest song · Lo-fi', teen: true, style: 'lofi', bpm: 78, lines: [
    { en: 'On Saturday I sleep until ten,', vi: 'Thứ Bảy mình ngủ tới mười giờ,', m: seq('A4:0.5 A4:0.5 G4 F4:0.5 A4:0.5 C5 A4:0.5 G4:0.5 F4:2') },
    { en: 'Then I hang out with all my friends.', vi: 'Rồi mình đi chơi với tất cả bạn bè.', m: seq('G4:0.5 G4:0.5 F4 D4:0.5 F4:0.5 B4 A4:0.5 G4:0.5 E4:2') },
    { en: 'We watch a film and share some snacks,', vi: 'Tụi mình xem phim và chia nhau đồ ăn vặt,', m: seq('E4:0.5 G4:0.5 B4 A4:0.5 G4:0.5 E4 G4:0.5 A4:0.5 B4:2') },
    { en: 'On Sunday night I read and relax.', vi: 'Tối Chủ nhật mình đọc sách và thư giãn.', m: seq('A4:0.5 G4:0.5 E4 C4:0.5 E4:0.5 G4 E4:0.5 D4:0.5 C4:2') }] },
  { id: 'rise', title: 'We Rise', by: 'English Quest song · EDM', teen: true, style: 'edm', bpm: 126, lines: [
    { en: 'When the test is hard and the night is long,', vi: 'Khi bài kiểm tra khó và đêm thật dài,', m: seq('A4:0.5 A4:0.5 C5 A4:0.5 G4:0.5 F4 G4:0.5 A4:0.5 C5:2') },
    { en: 'I sing it loud, I sing my song.', vi: 'Mình hát thật to, hát bài ca của mình.', m: seq('B4:0.5 B4:0.5 D5 B4:0.5 A4:0.5 G4 A4:0.5 B4:0.5 G4:2') },
    { en: 'We fall, we learn, we try again,', vi: 'Tụi mình ngã, tụi mình học, rồi thử lại,', m: seq('G4:0.5 B4:0.5 D5 E5:0.5 D5:0.5 B4 G4:0.5 A4:0.5 B4:2') },
    { en: 'We rise together, side by side, my friends!', vi: 'Chúng ta cùng vươn lên, sát cánh bên nhau, các bạn ơi!', m: seq('C5:0.5 C5:0.5 E5 C5:0.5 B4:0.5 A4 C5:0.5 B4:0.5 A4:2') }] },
];
const CSS = `
#music { position:fixed; inset:0; z-index:40; display:flex; align-items:center; justify-content:center; background:rgba(20,12,30,.6); }
#music.hidden { display:none; }
#music .room { width:min(900px, calc(100vw - 24px)); max-height:calc(100vh - 24px); overflow:auto; border-radius:18px; border:6px solid #3a2a6a; padding:12px 14px; color:#2a1a40;
  background: radial-gradient(circle at 20% 10%, rgba(255,230,160,.45), transparent 45%), repeating-linear-gradient(45deg, #e9dcff 0 18px, #e2d2fb 18px 36px); box-shadow:0 12px 36px rgba(0,0,0,.5); }
#music header { display:flex; align-items:center; gap:12px; background:#fff8e8; border:3px solid #6a4aa0; border-radius:12px; padding:8px 12px; }
#music header h2 { margin:0; flex:1; font-size:22px; }
#music button { font:inherit; font-weight:800; border:2px solid #6a4aa0; border-radius:9px; background:#ffe9b0; padding:3px 10px; cursor:pointer; }
#music .body { display:grid; grid-template-columns:200px minmax(0, 1fr); gap:12px; margin-top:12px; }
#music .anna, #music .sheet { min-width:0; } #music .anna { background:#fff8e8; border:3px solid #6a4aa0; border-radius:14px; padding:8px; text-align:center; }
#music .anna img { width:160px; height:170px; object-fit:cover; object-position:top; border-radius:50% 50% 12px 12px; border:4px solid #e2b04a; background:#fff; }
#music .list button { display:block; width:100%; min-height:44px; margin:4px 0; text-align:left; background:#fff; line-height:1.2; } #music .list button.on { background:#c8b4ff; color:#3a2060; border-color:#3a2060; } #music .list b { display:block; margin-top:8px; } #music .say { font-weight:700; font-size:14px; margin:6px 0; }
#music .sheet { background:#fffdf6; border:3px solid #6a4aa0; border-radius:14px; padding:10px 14px; }
#music .sheet h3 { margin:0 0 2px; } #music .sheet small { color:#7a6a90; }
#music .line { margin:8px 0; padding:6px 10px; border-radius:10px; border:2px solid transparent; }
#music .line.now { background:#fff1b8; border-color:#e2b04a; } #music .line .en { font-size:20px; font-weight:800; } #music .line .vi { font-size:14px; color:#6a5a80; }
#music .line button { float:right; width:44px; height:36px; font-size:18px; padding:0; margin-left:8px; }
#music .do { display:flex; flex-wrap:wrap; gap:8px; margin:6px 0; } #music .do button { min-height:44px; } #music .do button:disabled { background:#ece4f4; color:#5a4a70; border-style:dashed; cursor:default; } #music .do button.shine { background:#8fe0a0; animation:musicshine 1.1s ease-in-out infinite; } @keyframes musicshine { 50% { box-shadow:0 0 0 7px rgba(80,200,120,.35); } }
#music .notes { position:sticky; top:-12px; z-index:1; background:#fffdf6; padding:4px 0; display:flex; flex-wrap:wrap; gap:8px; margin:8px 0; min-height:44px; } #music .notes button { float:none; font-size:19px; padding:7px 14px; background:#fff; border-radius:16px; } #music .notes button:disabled { opacity:.35; cursor:default; }
#music .notes button.bad { opacity:1; background:#ffe1dc; border-color:#c8352e; color:#a02820; }
#music .told { margin:4px 0; padding:6px 10px; border-radius:10px; background:#e4f6dc; font-weight:700; }
#music .gap { display:inline-block; min-width:74px; border-bottom:3px solid #6a4aa0; text-align:center; } #music .gap.yes { color:#1d7a3a; border-color:#1d7a3a; } #music .gap.mine { color:#8a5a00; border-color:#e2b04a; } #music .gap.due { background:#ffe08a; border-radius:6px 6px 0 0; }
@media (max-width:760px), (max-height:480px) { #music .room, body.inroom #music .room { box-sizing:border-box; width:calc(100vw - 12px); max-height:calc(100vh - 12px); margin:0; padding:8px; } body.inroom #music { justify-content:center; } #music header { padding:4px 8px; } #music header h2 { font-size:18px; } }
@media (max-height:480px) { #music .do { flex-wrap:nowrap; } #music .do button { font-size:14px; line-height:1.15; padding:3px 9px; } #music .notes { gap:6px; } #music .notes button { font-size:15px; padding:4px 9px; } #music .anna img { display:block; width:72px; height:76px; margin:0 auto; } }
@media (min-width:561px) { #music .sheet:not(:has(.notes)) .do { position:sticky; top:-12px; z-index:1; background:#fffdf6; padding:4px 0; } }      /* a song chosen low in the list: its play button is in sight */
@media (max-width:760px), (max-height:480px) { #music header { position:sticky; top:-8px; z-index:3; } #music .sheet:not(:has(.notes)) .do, #music .notes { top:calc(var(--hd, 54px) - 9px); } }      /* the way out is always in sight: a phone has no Esc */
@media (min-width:561px) { #music .room { display:flex; flex-direction:column; overflow:hidden; } #music .body { flex:1 1 auto; min-height:0; grid-template-rows:minmax(0, 1fr); } #music .anna, #music .sheet { overflow:auto; overscroll-behavior:contain; box-sizing:border-box; } #music .sheet:not(:has(.notes)) .do, #music .notes { top:-10px; } }      /* two columns, each with its own scroll: a song chosen low in the list shows its first line */
@media (max-width:560px) { #music .body { grid-template-columns:minmax(0, 1fr); } #music .anna img { float:left; width:84px; height:90px; margin-right:10px; } #music .anna { text-align:left; } #music .list { clear:both; display:grid; grid-template-columns:1fr 1fr; gap:0 6px; } #music .list b, #music .list .none { grid-column:1 / -1; } #music .list button { font-size:14px; padding:3px 7px; } }
body:has(#touch) #music button { min-height:44px; }
body:has(#music:not(.hidden)) #toast { left:50% !important; top:calc(100% - 46px) !important; max-width:calc(100vw - 40px) !important; font-size:17px !important; padding:8px 18px; }
`;

/** Gold for one full song from the family's own music (18/11: "to listen you pay in gold, and play the whole song"). */
export const PLAY_PRICE = 10;
/** The family's own songs: the desktop app reads Documents/EnglishQuest/music; in a browser, assets/music/list.json. */
async function familySongs() {
  if (globalThis.eqDesktop && globalThis.eqDesktop.musicList) { try { return globalThis.eqDesktop.musicList() || []; } catch { return []; } }
  try {
    const r = await fetch('./assets/music/list.json'); if (!r.ok) return [];
    const list = await r.json();
    return Promise.all(list.map(async (x) => ({ title: x.title || x.file, url: './assets/music/' + x.file, lyrics: x.lyrics ? await fetch('./assets/music/' + x.lyrics).then((t) => (t.ok ? t.text() : '')).catch(() => '') : '' })));
  } catch { return []; }
}
export class MusicRoom {
  /** api: { profile(), sfx(name), changed() } */
  constructor(api) {
    this.api = api; this.open = false; this.song = SONGS.find((x) => x.teen) || SONGS[0]; this.now = -1; this.timers = [];
    const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    this.el = document.createElement('div'); this.el.id = 'music'; this.el.className = 'hidden'; document.body.appendChild(this.el);
    this.el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) { if (e.target === this.el) this.close(); return; }
      const a = b.dataset.a;
      if (a === 'close') this.close();
      if (a === 'song') { this.stop(); this.sing = null; this.song = SONGS.find((s) => s.id === b.dataset.v); this.pick = null; this.render(); this.toSheet(); }
      if (a === 'play') { this.sing = null; this.play(); }
      if (a === 'sing') { this.fresh = ''; this.stop(); this.sing = singRound(this.song.id, Math.random); this.say = 'Sing with me! Touch the missing word when its line is playing.'; this.play(true); }
      if (a === 'note') this.touch(Number(b.dataset.v));
      if (a === 'stop') { this.stop(); this.sing = null; this.render(); }
      if (a === 'say') speak(this.song.lines[Number(b.dataset.v)].en, true, 0.85);
      if (a === 'own') { this.stop(); this.pick = this.songs[Number(b.dataset.v)]; this.render(); this.toSheet(); }
      if (a === 'learn') { this.stop(); this.pick = null; this.render(); }
      if (a === 'buy') this.playOwn();
      if (a === 'radio') { this.stop(); this.radio = b.dataset.v; gameMusic(this.radio); this.say = `📻 ${STYLES[this.radio].name}: nhạc tự soạn cho game, nghe miễn phí.`; this.render(); }
      if (a === 'radiooff') { this.stop(); this.render(); }
    });
  }
  show() { familySongs().then((l) => { this.songs = l; this.render(); }); this.open = true; this.say = 'Hi! I\'m Anna. Pick a song and sing with me!'; this.render(); this.el.classList.remove('hidden'); speak(this.say); }
  close() { this.stop(); this.open = false; this.el.classList.add('hidden'); if (this.api.onClose) this.api.onClose(); }
  key(code) { if (!this.open) return false; const n = /^(Digit|Numpad)([1-5])$/.exec(code); if (n && this.sing) this.touch(Number(n[2]) - 1); if (code === 'Escape' || code === 'KeyE') this.close(); else { const s = this.scroller(); pageKey(s.scrollHeight > s.clientHeight + 4 ? s : this.el.querySelector('.anna'), code); } return true; }
  /** One column (a phone upright): the song she chose stands under the list, so the page goes there. */
  toSheet() {
    const s = this.el.querySelector('.sheet'), room = this.scroller(); if (!s) return; if (room === s) { s.scrollTop = 0; return; }
    const a = this.el.querySelector('.anna'), head = this.el.querySelector('header'); if (s.offsetTop > a.offsetTop + 20) room.scrollTop += s.getBoundingClientRect().top - room.getBoundingClientRect().top - 6 - (getComputedStyle(head).position === 'sticky' ? head.offsetHeight : 0);
  }
  /** What scrolls: the song's own column, or the whole page on a phone held upright. */
  scroller() { const s = this.el.querySelector('.sheet'); return s && getComputedStyle(s).overflowY === 'auto' ? s : this.el.querySelector('.room'); }
  stop() { this.told = ''; if (this.radio || (this.song && this.song.style && this.timers.length)) { endMusic(); this.radio = null; } if (this.audio) { this.audio.pause(); this.audio = null; } for (const t of this.timers) clearTimeout(t); this.timers = []; this.now = -1; if (this.ctx) { try { this.ctx.close(); } catch { /* closed */ } this.ctx = null; } }
  /** Plays the melody with a soft plucked sound and lights up each line as it is sung. */
  play(singing = false) {
    if (!singing) this.sing = null; this.stop(); const song = this.song, beat = 60 / song.bpm; if (song.style) gameMusic(song.style, { lead: false });      // the backing loop under the tune, without the loop's own tune (23/12)
    let ctx = null; if (soundOn()) try { ctx = new (globalThis.AudioContext || globalThis.webkitAudioContext)(); } catch { ctx = null; }
    this.ctx = ctx; let t = song.style ? LOOP_LAG : 0.15;
    song.lines.forEach((ln, i) => {
      this.timers.push(setTimeout(() => { this.now = i; this.bad = -1; if (this.sing) this.sing.line(i); this.render(); }, t * 1000));
      for (const [n, b] of ln.m) {
        if (ctx) { const o = ctx.createOscillator(), g = ctx.createGain(), f = NOTE(n), at = ctx.currentTime + t, len = b * beat;
          o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.22, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + Math.max(0.15, len * 0.95));
          o.connect(g).connect(ctx.destination); o.start(at); o.stop(at + len); }
        t += b * beat;
      }
      // (23/12, turn 147) over a loop every line fills whole bars of four beats, so the tune stays on the bars
      const n = ln.m.reduce((q, [, b]) => q + b, 0); t += beat * (song.style ? Math.ceil(n / 4 - 0.01) * 4 - n : 0.5);
    });
    this.timers.push(setTimeout(() => { if (song.style) endMusic(); this.finish(); }, t * 1000));
    this.render();
  }
  /** A whole song from the family's music, paid in gold; the words (if the family added them) are shown while it plays. */
  playOwn() {
    const p = this.api.profile(), s = this.pick; if (!s) return;
    if (p.stats.gold < PLAY_PRICE) { this.say = `You need ${PLAY_PRICE} gold to play a song. Hunt monsters or sell fish to earn some!`; this.api.sfx('wrong'); this.told = this.say; this.render(); return; }
    this.stop(); p.stats.gold -= PLAY_PRICE; this.api.changed();
    const a = new Audio(s.url); this.audio = a; a.volume = 0.9;
    a.onended = () => { this.audio = null; if (this.api.track) this.api.track('song'); this.told = this.say = 'That was a great song! Want another one?'; this.render(); };
    a.onerror = () => { this.audio = null; p.stats.gold += PLAY_PRICE; this.api.changed(); this.told = this.say = 'This file cannot be played. Your gold is back.'; this.render(); };
    a.play().catch(() => {}); this.say = `Now playing: ${s.title} (−${PLAY_PRICE} gold)`; this.api.sfx('tick'); this.render();
  }
  /** (23/12, turn 147) One of the five hanging notes is touched while the song plays: nothing is lost by a wrong one. */
  touch(i) {
    if (!this.sing || !this.timers.length) return; const r = this.sing.touch(i); if (!r) return;
    this.api.sfx(r === 'yes' ? 'correct' : 'wrong'); this.bad = r === 'yes' ? -1 : i; this.render();      // a wrong one turns red until the next line
  }
  finish() {
    this.timers = []; if (this.api.track) this.api.track('song');
    const p = this.api.profile(), heard = p.songs || (p.songs = {}); this.now = -1;
    if (!heard[this.song.id]) { heard[this.song.id] = true; this.fresh = this.song.id; p.stats.gold += 5; this.say = `Great singing! You learned "${this.song.title}". (+5 gold)${SING[this.song.id] ? ' Now you can sing with me!' : ''}`; this.api.sfx('fanfare'); this.api.changed(); }
    else if (this.sing) {
      const g = this.sing; g.line(99); const best = p.sung || (p.sung = {});
      if (g.clean) { this.say = best[this.song.id] ? 'You know this song by heart!' : `You sang every missing word of "${this.song.title}"!`; best[this.song.id] = true; this.api.sfx('fanfare'); this.api.changed(); }
      else this.say = g.right === 3 ? 'All three words are there. Next time, try it without touching a wrong note!' : `You sang ${g.right} of 3 words. The yellow ones are mine. Try again?`;
    } else this.say = 'Lovely! Want to sing another one?';
    this.told = this.say; this.render(); this.toSheet();      // Anna's words may have scrolled away with the list: they also stand by the song
  }
  render() {
    if (!this.open) return;
    const p = this.api.profile(), heard = (p && p.songs) || {}, s = this.song, playing = this.timers.length > 0, own = this.songs || [], pk = this.pick, g = this.sing, tick = (id) => (heard[id] ? (p.sung && p.sung[id] ? '✔✔' : '✔') : '♪');
    const told = this.told ? `<p class="told">${this.told}</p>` : '';
    const sheet = pk ? `<h3>🎧 ${pk.title}</h3><small>Nhạc của gia đình · ${PLAY_PRICE} vàng mỗi lần phát cả bài</small>
        <div class="do">${this.audio ? '<button data-a="stop">■ Dừng</button>' : `<button data-a="buy">▶ Phát cả bài (${PLAY_PRICE} ●)</button>`} <button data-a="learn">← Bài học hát</button></div>${told}
        ${pk.lyrics ? pk.lyrics.split(/\r?\n/).map((l) => `<div class="line"><div class="en">${l.replace(/[<>&]/g, '')}</div></div>`).join('') : '<p class="vi">Bài này chưa có lời.</p>'}`
      : `<h3>${s.title}</h3><small>${s.by}</small><div class="do">${playing ? '<button data-a="stop">■ Dừng</button>' : '<button data-a="play">▶ Phát nhạc và hát theo</button>'}${!SING[s.id] ? '' : !heard[s.id] ? '<button data-a="sing" disabled>🎤 Hát cùng Anna: nghe hết bài một lần để mở</button>' : playing ? '' : `<button data-a="sing" class="${this.fresh === s.id ? 'shine' : ''}">🎤 Hát cùng Anna (điền 3 từ)</button>`}</div>${told}
        ${g ? `<div class="notes">${g.notes.map((w, i) => `<button data-a="note" data-v="${i}" class="${playing && this.bad === i ? 'bad' : ''}" ${g.used[i] || !playing ? 'disabled' : ''}>${playing && this.bad === i ? '✘' : '♪'} ${w}</button>`).join('')}</div><div class="vi">Khi nhạc tới dòng có chỗ trống, con chạm từ còn thiếu${document.getElementById('touch') ? '' : ' (hoặc bấm phím 1–5)'}. Từ màu vàng là cô Anna hát giúp.</div>` : ''}
        ${s.lines.map((ln, i) => `<div class="line ${i === this.now ? 'now' : ''}">${g && playing ? '' : `<button data-a="say" data-v="${i}">🔊</button>`}<div class="en">${g ? singText(ln.en, g, i) : ln.en}</div><div class="vi">${ln.vi}</div></div>`).join('')}`;
    const cols = ['.room', '.anna', '.sheet'], at = cols.map((q) => (this.el.querySelector(q) || {}).scrollTop || 0);      // a new line must not throw the page back to its top
    this.el.innerHTML = `<div class="room"><header><span style="font-size:28px">🎵</span><h2>Anna's Music Room</h2><span class="gold" style="font-weight:800">● ${p.stats.gold}</span><button data-a="close">${document.getElementById('touch') ? 'Leave' : 'Leave (Esc)'}</button></header>
      <div class="body"><div class="anna"><img src="assets/ui/keeper_anna.jpg" alt="Anna"><b>Anna</b><p class="say">${this.say || ''}</p>
        <div class="list"><b style="font-size:13.5px">🎤 Bài hát cho tuổi teen</b>${SONGS.filter((x) => x.teen).map((x) => `<button data-a="song" data-v="${x.id}" class="${!pk && x.id === s.id ? 'on' : ''}">${tick(x.id)} ${x.title}</button>`).join('')}
        <b style="font-size:13.5px">🧸 Bài hát thiếu nhi</b>${SONGS.filter((x) => !x.teen).map((x) => `<button data-a="song" data-v="${x.id}" class="${!pk && x.id === s.id ? 'on' : ''}">${tick(x.id)} ${x.title}</button>`).join('')}
        <b style="font-size:13.5px">📻 Đài nhạc theo thể loại</b>${GENRES.map((gid) => `<button data-a="radio" data-v="${gid}" class="${this.radio === gid ? 'on' : ''}">📻 ${STYLES[gid].name}</button>`).join('')}${this.radio ? '<button data-a="radiooff">■ Tắt đài</button>' : ''}
        <b style="font-size:13.5px">🎧 Nghe nhạc (${PLAY_PRICE} ● / bài)</b>${own.length ? own.map((x, i) => `<button data-a="own" data-v="${i}" class="${pk === x ? 'on' : ''}">🎧 ${x.title}</button>`).join('') : `<div class="none" style="font-size:13.5px">Chưa có bài riêng của nhà mình. Nhờ bố mẹ thêm nhé!</div>`}</div></div>
      <div class="sheet">${sheet}</div></div></div>`;
    const now = this.el.querySelector('.line.now'); this.el.querySelector('.room').style.setProperty('--hd', `${this.el.querySelector('header').offsetHeight}px`); cols.forEach((q, i) => { this.el.querySelector(q).scrollTop = at[i]; }); const room = this.scroller();
    if (now && this.now !== this.seen) { const r = room.getBoundingClientRect(), n = now.getBoundingClientRect(); if (n.bottom > r.bottom - 8) room.scrollTop += n.bottom - r.bottom + 16; else { const bar = this.el.querySelector('.notes') || this.el.querySelector('.do'), b = bar && getComputedStyle(bar).position === 'sticky' ? bar.getBoundingClientRect().bottom : r.top; if (n.top < b + 8) room.scrollTop -= b + 8 - n.top; } }      // the line that is sung stays in sight on a low screen
    this.seen = this.now;
  }
}
