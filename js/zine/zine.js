// 坪林誌：蓋一個章，打開一篇。目錄和文章之間可以用手翻
import { CAP, STOPS } from '../../data/zine.js';
import { S, count } from './store.js';
import { $, $$ } from './util.js';
import { photo, watch } from './reveal.js';
import { song } from './song.js';
import { flip, hand, finishFlip, flipState } from './flip.js';
import { nextStop, pick } from './map.js';
import { day } from './pass.js';
import { learned, roadNotes, roadSrc } from './road.js';
let at = -1; // -1 是目錄，其他是第幾篇
const box = () => $('#zineBook'), opened = () => STOPS.map((_, i) => i).filter(i => S.done[STOPS[i].id]);
const scroller = () => $(':scope > .scr', box());

function toc() {
  const n = count();
  box().innerHTML = `<div class="scr toc"><div class="mast"><h2>坪林誌</h2><span>${n === 7 ? '集滿了，這本是你的' : `還差 ${7 - n} 篇`}</span></div><p class="why">你走過的地方，會留在這裡，回家也能慢慢看。</p>${STOPS.map((s, i) => `<button class="ti ${S.done[s.id] ? 'on' : ''}" data-t="${i}"><img src="img/zine/hand/s${s.no}.webp" alt=""><span>${s.title}<small>${S.done[s.id] ? `${s.zh}，${day(S.done[s.id])} 走過` : `到${s.zh}蓋章就會打開`}</small></span></button>`).join('')}<button class="ti on" id="toMine"><img src="img/zine/hand/tape0.webp" alt=""><span>我的那一頁<small>放照片、寫幾句話，排成一張拼貼</small></span></button></div>`;
  $('#toMine').onclick = () => { if (!flipState.swiped) location.hash = 'mine'; };
  $$('[data-t]', box()).forEach(b => { b.onclick = () => {
    if (flipState.swiped) return; const i = +b.dataset.t;
    if (S.done[STOPS[i].id]) { history.pushState(null, '', '#zine-' + STOPS[i].id); go(i, 1); } else { pick(i); location.hash = 'map'; }
  }; });
}
function article(i) {
  const s = STOPS[i], n = nextStop(), first = s.pages.find(p => p.img).img, pic = k => photo('story', k, 'z' + s.id + k, CAP[k]), cap = k => (CAP[k] ? `<span class="cap2">${CAP[k]}</span>` : '');
  const body = s.pages.map(p => { const g = !p.img || p.img === first ? '' : `<div class="g">${pic(p.img)}${cap(p.img)}</div>`; return g + (p.song ? song(p.song) : '') + (p.head ? `<h3>${p.head}</h3>` : '') + `<p class="${p.ask ? 'qq' : ''}">${p.text}</p>`; }).join('');
  box().innerHTML = `<div class="scr art" tabindex="0"><div class="top"><button id="toToc">‹ 目錄</button><span>第 ${s.no} 篇</span></div><div class="lead">${pic(first)}<div class="vt">${s.lede}</div><img class="b" src="img/zine/hand/s${s.no}.webp" alt=""></div><h2>${s.title.replace(s.mark, `<span class="hi">${s.mark}</span>`)}</h2><p class="when">你在 ${day(S.done[s.id])} 走過${s.zh}</p><p class="era">故事的時間：${s.when}</p><p class="intro">${s.intro}</p>${body}${learned(s)}${roadNotes(s)}<p class="src">內容來源：${s.src}${roadSrc(s)}</p><button class="btn" id="onward">${n >= 0 ? `去下一站：${STOPS[n].zh}` : '做我的那一頁'}</button></div>`;
  $('#onward').onclick = () => { if (flipState.swiped) return; if (n >= 0) pick(n); location.hash = n >= 0 ? 'way' : 'mine'; };
  $('#toToc').onclick = () => { if (flipState.swiped) return; history.replaceState(null, '', '#zine'); go(-1, -1); };
}
const draw = i => { at = i; if (i < 0) toc(); else article(i); };
function go(i, dir) { finishFlip(); flip(box(), () => draw(i), dir); }

export function open(id) { const i = STOPS.findIndex(s => s.id === id); draw(i >= 0 && S.done[id] ? i : -1); watch(box()); }
export function init() {
  hand(box(), dir => {
    const L = opened(), k = L.indexOf(at), was = at, top = scroller().scrollTop;
    const to = dir > 0 ? L[k + 1] : k < 0 ? null : k > 0 ? L[k - 1] : -1;
    if (to == null) return null;
    return { draw: () => draw(to), undo() { draw(was); scroller().scrollTop = top; }, after() { if (location.hash.startsWith('#zine')) history[was < 0 ? 'pushState' : 'replaceState'](null, '', to < 0 ? '#zine' : '#zine-' + STOPS[to].id); } };
  });
}
