// 地圖與指路
import { STOPS } from '../../data/zine.js';
import { LEGS } from '../../data/zine-legs.js';
import { SHOPS } from '../../data/shops.js';
import { shopCard } from './shop.js';
import { S, save, stop } from './store.js';
import { $, $$ } from './util.js';
let loaded = null;
export const mins = m => Math.max(1, Math.round(m / 70)); // 推估：每分鐘走 70 公尺
export const nextStop = () => STOPS.findIndex(s => !s.extra && !S.done[s.id]); // 六站都走完就是 -1，加碼的舊橋不算
// 從上一站走過來的那一段：紅線加箭頭。k 是線的粗細倍率
const road = (l, k) => { return l.d ? `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${l.d}" stroke="#fff" stroke-width="${9 * k}"/><path d="${l.d}" stroke="#cf3f26" stroke-width="${6 * k}"/>${l.marks.map(([x, y, a]) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${k})" d="M-1.6-2.4L1.2 0L-1.6 2.4" stroke="#fff" stroke-width="1.7"/>`).join('')}</g>` : ''; };
export function pick(i) { S.cur = i; save(); renderMap(); }
function load() {
  return loaded ??= fetch('img/zine/map.svg').then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => {
    $('#mapArt').innerHTML = t;
    shops();
    $$('.mp-stop').forEach(g => { const f = () => pick(g.dataset.stop - 1); g.onclick = f; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }; });
  }).catch(() => { loaded = null; $('#mapArt').innerHTML = `<div class="nomap"><p>地圖沒有載入，一樣可以選站。</p>${STOPS.map((s, i) => `<button data-i="${i}">${s.no}　${s.zh}</button>`).join('')}${SHOPS.map(shopCard).join('')}</div>`; $$('.nomap [data-i]').forEach(b => { b.onclick = () => pick(+b.dataset.i); }); });
}
// 店家的小圖示：比站小，點了下面換成店家的小卡
const NS = 'http://www.w3.org/2000/svg', SPOT = { candy: [203, 222], soap: [66, 270] }; // 茶糖店和戲台的點、水柳角68 和舊橋的站名疊在一起，圖示往旁邊移
function shops() {
  const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'mp-shops');
  g.innerHTML = SHOPS.map(x => { const [a, b] = x.map, [p, q] = SPOT[x.id] || x.map; return `<g class="mp-shop" data-shop="${x.id}" tabindex="0" role="button" aria-label="${x.name}，${x.kind}"><circle cx="${p}" cy="${q}" r="13" fill="#0000"/>${SPOT[x.id] ? `<path d="M${a} ${b}L${p} ${q}" stroke="#2b2d33" stroke-width="1"/>` : ''}<rect x="${p - 7.5}" y="${q - 7.5}" width="15" height="15" rx="4" fill="#fffdf7" stroke="#a5432c" stroke-width="1.4"/><path d="M${p - 4.6} ${q - .8}l1-3.4h7.2l1 3.4q-1.1 1.4-2.3 0-1.1 1.4-2.3 0-1.1 1.4-2.3 0-1.2 1.4-2.3 0M${p - 3.4} ${q + .6}v3.8h6.8v-3.8" fill="none" stroke="#a5432c" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"/></g>`; }).join('');
  $('.mp-stops').after(g);
  $$('.mp-shop').forEach(e => { const f = () => { $$('.mp-shop').forEach(o => o.classList.toggle('on', o === e)); $('#mapCard').innerHTML = `<div class="full">${shopCard(SHOPS.find(x => x.id === e.dataset.shop))}<button class="lk" id="backStop">回到${stop().zh}</button></div>`; $('#backStop').onclick = renderMap; }; e.onclick = f; e.onkeydown = k => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); f(); } }; });
}
export async function renderMap() {
  const s = stop();
  const n = nextStop(), tag = S.done[s.id] ? '走過了' : s.extra ? '回程加碼' : S.cur === n ? (n ? '下一站' : '從這裡開始') : `第 ${s.no} 站`;
  $('#mapCard').innerHTML = `<img src="img/zine/hand/s${s.art}.webp" alt=""><div><div class="lb">${tag}</div><h2>${s.zh}</h2><div class="m">${s.metres ? `從${STOPS[S.cur - 1].zh}走 ${s.metres} 公尺，約 ${mins(s.metres)} 分鐘` : '坪林誌的第 1 站'}</div></div><button class="btn">${S.done[s.id] ? '再走一次' : S.rd[s.id] ? '繼續走' : '看怎麼走'}</button>`;
  $('#mapCard .btn').onclick = () => { if (S.done[s.id]) { S.at[S.cur] = 0; S.rd[s.id] = 0; save(); } location.hash = 'way'; };
  await load(); $$('.mp-shop').forEach(o => o.classList.remove('on'));
  $$('.mp-stop').forEach(g => { const k = STOPS[g.dataset.stop - 1]; g.classList.toggle('on', k === stop()); g.classList.toggle('visited', !!S.done[k.id]); });
  let now = $('.mp-now'); // 現在要走的這一段，畫在站點下面
  if (!now && $('.mp-stops')) { now = document.createElementNS('http://www.w3.org/2000/svg', 'g'); now.setAttribute('class', 'mp-now'); $('.mp-stops').before(now); }
  if (now) now.innerHTML = road(LEGS[S.cur], 1);
  // 小手機放不下整張地圖，把選到的站捲進畫面
  const v = $('.mapScroll'), on = $('.mp-stop.on');
  if (on) { const a = v.getBoundingClientRect(), b = on.getBoundingClientRect(); if (b.bottom > a.bottom - 10) v.scrollTop += b.bottom - a.bottom + 10; else if (b.top < a.top + 10) v.scrollTop -= a.top + 10 - b.top; }
}
// 把這一段路放大：空圈是出發的地方，紅點是要去的站
const bridge = ([a, b], k) => [['#2b2d33', 25], ['#7fa9c4', 21], ['#f3efe4', 15]].map(([c, w]) => `<path d="M${a}L${b}" stroke="${c}" stroke-width="${w * k}"/>`).join('');
// 從公車站出發時，另外傳路線 l 和站牌名稱 start
export function closeup(n, l = LEGS[n], start = STOPS[n - 1]?.short || STOPS[n - 1]?.zh) {
  const from = l.from || (n ? LEGS[n - 1].at : null), [x0, y0, x1, y1] = l.box || [...l.at, ...l.at];
  const q = y1 - y0 > 70 ? .95 : .72, w = Math.max(130, (x1 - x0) * 1.3, (y1 - y0) / (q - .28)), h = w * q, k = w / 350; // k：畫面上 1 像素等於地圖幾格
  const vx = Math.max(0, Math.min(312 - w, (x0 + x1 - w) / 2)), vy = Math.max(0, (y0 + y1 - h) / 2);
  const name = (p, t, up) => { const half = t.length * 8.5 + 8, x = Math.max(vx + half * k, Math.min(vx + w - half * k, p[0])), y = p[1] + (up ? -30 : 30) * k; return `<g transform="translate(${x} ${y}) scale(${k})"><rect x="${-half}" y="-13" width="${half * 2}" height="26" rx="5" fill="#fffaf0"/><text y="5.5" text-anchor="middle" font-size="16" font-weight="600" fill="#2b2d33">${t}</text></g>`; };
  const up = from ? l.at[1] < from[1] : true;
  return `<svg viewBox="${vx} ${vy} ${w} ${h}" role="img" aria-label="${from ? `從${start}走到${STOPS[n].zh}的路線` : `${STOPS[0].zh}的位置`}"><image href="img/zine/hand/map.webp" width="312" height="622" preserveAspectRatio="none"/>${l.bridge ? bridge(l.bridge, k) : ''}${road(l, k * 1.25)}${l.bridge ? name([l.bridge[1][0] + 34 * k, (l.bridge[0][1] + l.bridge[1][1]) / 2 - 30 * k], '拱橋', false) : ''}${from ? `<circle cx="${from[0]}" cy="${from[1]}" r="${8 * k}" fill="#fff" stroke="#2b2d33" stroke-width="${3 * k}"/>${name(from, start, !up)}` : ''}<circle cx="${l.at[0]}" cy="${l.at[1]}" r="${13 * k}" fill="#cf3f26" stroke="#fff" stroke-width="${3 * k}"/><text x="${l.at[0]}" y="${l.at[1] + 5.5 * k}" text-anchor="middle" font-size="${16 * k}" font-weight="700" fill="#fff">${STOPS[n].extra ? '＋' : n + 1}</text>${name(l.at, STOPS[n].short || STOPS[n].zh, up)}</svg>`;
}
