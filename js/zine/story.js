// 一站的故事：一頁一頁翻，最後蓋章
import { CAP, STOPS } from '../../data/zine.js';
import { S, save, stop } from './store.js';
import { $, $$, toast } from './util.js';
import { files, photo, watch } from './reveal.js';
import { warm } from './warm.js';
import { song, stopSong } from './song.js';
import { flip, hand, peek, finishFlip, flipState } from './flip.js';
import { doors } from './local.js';
import { hide } from './kitty.js';
export const MUTE = '這個瀏覽器唸不出來，先用看的';
let onStamp = () => {}, reading = false, token = 0, touched = false;
const box = () => $('#book');
export function pages(s = stop()) {
  const extra = s.guide[S.guide];
  return [{ kind: 'title', text: s.title, intro: s.intro, when: s.when }, ...s.pages.map(p => ({ kind: p.ask ? 'ask' : 'text', ...p })), ...(extra ? [{ kind: 'guide', text: extra, img: s.guideImg?.[S.guide] }] : []), { kind: 'act', text: s.act, out: s.actOut }];
}
const at = () => Math.min(S.at[S.cur] || 0, pages().length - 1);
const move = n => { S.at[S.cur] = Math.max(0, Math.min(pages().length - 1, n)); save(); };

export function draw() {
  const s = stop(), P = pages(), i = at(), p = P[i], last = i === P.length - 1;
  const art = f => `<div class="im ${p.kind === 'guide' ? 'gu' : ''}"><img class="d" src="img/zine/hand/${f}.webp" alt="${p.kind === 'guide' ? { turtle: '龜', snake: '蛇' }[f] + '說' : ''}"></div>`;
  const pic = p.kind === 'guide' && p.img ? `<div class="im gp">${photo('story', p.img, s.id + p.img, CAP[p.img])}<span class="cap">${CAP[p.img]}</span><img class="me" src="img/zine/hand/${S.guide}.webp" alt="${{ turtle: '龜', snake: '蛇' }[S.guide]}說"></div>` : p.song ? song(p.song) : p.kind === 'text' || p.img ? p.spot ? `<div class="im sp"><img class="d" src="img/zine/spot/${p.spot}.webp" alt=""></div>` : `<div class="im">${photo('story', p.img, s.id + p.img, CAP[p.img])}<img class="tp" src="img/zine/hand/tape${i % 3}.webp" alt="">${CAP[p.img] ? `<span class="cap">${CAP[p.img]}</span>` : ''}</div>` : art(p.kind === 'guide' ? S.guide : 's' + s.art);
  const words = {
    title: () => `<div class="lb">${s.lede}</div><h2 class="q">${p.text}</h2><p class="era">故事的時間：${p.when}</p><p class="x intro">${p.intro}</p>`,
    text: () => `<h2 class="hd2">${p.head}</h2><p class="x ${p.spot ? 'solo' : ''}">${p.text}</p>`,
    ask: () => `<div class="lb">想一想</div><p class="q ${p.text.length > 60 ? 'long' : ''}">${p.text}</p>`,
    guide: () => `<p class="x bub">${p.text}</p>`,
    act: () => `<div class="lb">現在試試</div><p class="q">${p.text}</p>${p.out ? `<p class="x out">${p.out}</p>` : ''}${doors(s.id)}`,
  }[p.kind]();
  const next = p.kind === 'title' ? '開始' : p.kind === 'ask' ? '想知道' : last ? (S.done[s.id] ? '去下一站' : '蓋章') : '下一頁';
  box().innerHTML = `<div class="pl"><div class="bar" aria-label="第 ${i + 1} 頁，共 ${P.length} 頁">${P.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div><div class="top"><button id="toMap">‹ 地圖</button><span>${s.short || s.zh}</span><button id="au" aria-pressed="${reading}">${reading ? '停止' : '用聽的'}</button></div>${pic}<div class="words">${words}${p.head ? hide('story', s.id, p.head) : ''}</div><div class="nav2"><button class="btn l" id="pv" ${i ? '' : 'disabled'}>上一頁</button><button class="btn" id="nx">${next}</button></div></div>`;
  $('.play', box())?.addEventListener('click', () => { if (!flipState.swiped && reading) { stopReading(); $('#au').textContent = '用聽的'; $('#au').setAttribute('aria-pressed', false); } });
  $('#toMap').onclick = () => { if (!flipState.swiped) { stopReading(); location.hash = 'map'; } };
  $('#pv').onclick = () => turn(-1);
  $('#nx').onclick = () => { if (flipState.swiped) return; if (last) { stopReading(); onStamp(); } else turn(1); };
  $('#au').onclick = () => { if (flipState.swiped) return; if (reading) { stopReading(); draw(); watch(box()); } else askFirst(listen); };
  box().style.setProperty('--pages', 3 + 5 * (1 - i / (P.length - 1)) + 'px');
  const nk = P[i + 1]?.img;
  if (P[i + 1]?.spot) new Image().src = `img/zine/spot/${P[i + 1].spot}.webp`;
  if (nk) for (const f of files(nk)) new Image().src = f;
}
const listen = () => { reading = true; hush(); draw(); watch(box()); speak(); };
// 保坪宮是別人拜拜的地方：確認戴了耳機才唸。路上和故事共用，打開別站的故事才重新問
let earphones = false;
export function askFirst(ok, id = stop().id) {
  if (id !== 'p6' || earphones) { ok(); return; }
  const d = $('#ask'); $('#askYes').onclick = () => { earphones = true; d.close(); ok(); }; $('#askNo').onclick = () => d.close();
  d.showModal();
}
function turn(dir) {
  if (flipState.swiped) return;
  finishFlip(); hush(); const n = at() + dir; if (n < 0 || n >= pages().length) return;
  flip(box(), () => { move(n); draw(); }, dir); speak();
}

// 用聽的：手機唸出這一頁，唸完自動翻頁，遇到疑問或歌就停下來等人
const hush = () => { token++; try { speechSynthesis.cancel(); } catch {} };
export const stopReading = () => { reading = false; hush(); stopSong(); };
function speak() {
  if (!reading) return;
  if (!('speechSynthesis' in window)) { reading = false; draw(); return; }
  const p = pages()[at()], me = ++token, t0 = performance.now(), u = new SpeechSynthesisUtterance([p.head, p.text, p.out, p.intro].filter(Boolean).join('。'));
  u.lang = 'zh-TW'; u.rate = .85;
  // 有些瀏覽器沒有語音，會不出聲就立刻回報唸完：停下來說一聲，不要一直自動翻頁
  const mute = () => { if (me !== token) return; stopReading(); const b = $('#au'); if (b) { b.textContent = '用聽的'; b.setAttribute('aria-pressed', false); } toast(MUTE); };
  u.onerror = mute;
  u.onend = () => { if (performance.now() - t0 < 300) return mute(); if (me === token && reading && p.kind !== 'ask' && !p.song && at() < pages().length - 1) setTimeout(() => { if (me === token) turn(1); }, 500); };
  speechSynthesis.speak(u);
}

export function open(stampDone) {
  onStamp = stampDone; if (stop().id !== 'p6') earphones = false; stopReading(); finishFlip(); draw(); watch(box()); warm(stop(), Math.max(0, at() - 1));
  const nx = STOPS[S.cur];
  if (!touched && at() === 0) setTimeout(() => {
    if (touched || flipState.busy || at() || nx !== stop() || !$('#s-story').classList.contains('on')) return;
    peek(box(), () => { move(1); draw(); }, () => { move(0); draw(); });
  }, 1200);
}
export function init() {
  box().addEventListener('pointerdown', () => { touched = true; });
  hand(box(), dir => {
    const n = at() + dir; if (n < 0 || n >= pages().length) return null;
    return { draw() { hush(); move(n); draw(); }, undo() { move(n - dir); draw(); }, after: speak };
  });
}
