// 護照：六個章，加碼的舊橋另外一個；下面是貓貓冊和龜蛇印
import { STOPS } from '../../data/zine.js';
import { S, MAIN, count, save } from './store.js';
import { $, $$ } from './util.js';
import { nextStop, pick } from './map.js';
import { CAT_ALL, catCount, oneCat } from './kitty.js';
const TILT = [-7, 5, -3, 4, -5, 6, -2];
export const day = t => { const d = new Date(t); return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`; };
// 徽章的圖由 tools/make_badges.py 產生，站名疊在布條上
export const stamp = (s, i) => `<svg class="badge" viewBox="0 0 100 100" style="rotate:${TILT[i]}deg" aria-hidden="true"><image href="img/zine/badge/${s.id}.webp" width="100" height="100"/><text x="50" y="88" text-anchor="middle" font-size="${(s.short || s.zh).length > 4 ? 11.5 : 12.5}" fill="#2b2d33">${s.short || s.zh}</text></svg>`;
export function renderPass() {
  const n = count(), who = { turtle: '同行的是龜', snake: '同行的是蛇', none: '自己走' }[S.guide];
  const next = nextStop(), seal = S.play.seal || {}, seals = ['turtle', 'snake'].filter(k => seal[k]);
  $('#pass').innerHTML = `<div class="t"><h2>坪林護照</h2><span>${n} / ${MAIN}</span></div><p class="id">${who}。${n === MAIN ? '六站都走完了' : n ? `還有 ${MAIN - n} 個章` : '聽完一站，蓋第一個章'}<button class="lk" id="toSet">設定</button></p><div class="sts">${STOPS.map((s, i) => `<button class="${S.done[s.id] ? 'on' : ''}" data-s="${i}" aria-label="${s.zh}，${S.done[s.id] ? '已蓋章' : s.extra ? '回程的加碼站' : '還沒去'}">${stamp(s, i)}<span>${S.done[s.id] ? day(S.done[s.id]) : s.extra ? '回程加碼' : '還沒去'}</span></button>`).join('')}</div><div class="keep"><button id="toCats">${oneCat(['roof', 'real1', 'tea'][n % 3])}<b>貓貓冊</b><small>${catCount()} / ${CAT_ALL} 隻</small></button><button id="toSeal"><img src="img/zine/hand/${S.guide === 'snake' ? 'snake' : 'turtle'}.webp" alt=""><b>龜蛇印</b><small>${seals.length ? `拓了 ${seals.length} / 2 枚` : S.done.p6 ? '可以去拓了' : '走過保坪宮就能拓'}</small></button></div>${next >= 0 ? `<button class="btn" id="goNext">${n ? `去下一站：${STOPS[next].zh}` : `去第一站：${STOPS[next].zh}`}</button>` : ''}${n ? `<button class="btn ${next >= 0 ? 'l' : ''}" id="goZine">看走過的紀錄</button>` : ''}`;
  $$('[data-s]').forEach(b => { b.onclick = () => { pick(+b.dataset.s); location.hash = 'map'; }; });
  $('#toCats').onclick = () => { location.hash = 'cats'; };
  $('#toSeal').onclick = () => { if (S.done.p6) location.hash = 'seal'; else { pick(STOPS.findIndex(s => s.id === 'p6')); location.hash = 'map'; } };
  $('#toSet').onclick = () => { location.hash = 'set'; };
  $('#goNext')?.addEventListener('click', () => { pick(next); location.hash = 'way'; });
  $('#goZine')?.addEventListener('click', () => { location.hash = 'zine'; });
}
export function stampNow(id) { if (S.done[id]) return false; S.done[id] = Date.now(); save(); return true; }
