// 坪林誌：蓋一個章，打開一篇。後面還有路上的店和《走水》，在家也能先看。目錄和文章之間可以用手翻
import { CAP, STOPS } from '../../data/zine.js';
import { SHOPS, ZOU } from '../../data/shops.js';
import { S, MAIN, count } from './store.js';
import { $, $$ } from './util.js';
import { photo, watch } from './reveal.js';
import { song } from './song.js';
import { flip, hand, finishFlip, flipState } from './flip.js';
import { nextStop, pick } from './map.js';
import { day } from './pass.js';
import { learned, roadNotes, roadSrc } from './road.js';
import { EXTRA, art, isExtra, shopPage, zouCard, zouPage } from './shop.js';
import { hide } from './kitty.js';
let at = '', from = ''; // at 是哪一篇的代號，空的是目錄；from 是從哪個畫面點進店家的
const BACK = { way: '回到路上', map: '地圖', next: '返回' };
const box = () => $('#zineBook'), opened = () => [...STOPS.filter(s => S.done[s.id]).map(s => s.id), ...EXTRA];
const scroller = () => $(':scope > .scr', box()), hashOf = id => (id ? '#zine-' + id : '#zine');
const row = (id, img, name, small, on = true) => `<button class="ti ${on ? 'on' : ''}" data-t="${id}"><img src="${img}" alt=""><span>${name}<small>${small}</small></span></button>`;

function toc() {
  const n = count();
  box().innerHTML = `<div class="scr toc"><div class="mast"><h2>坪林誌</h2></div><p class="why">${n === MAIN ? '七篇都打開了，這本是你的。' : `走過一站，打開一篇，還差 ${MAIN - n} 篇。`}後面的店家現在就能看。</p>${STOPS.map(s => row(s.id, `img/zine/hand/s${s.art}.webp`, s.title, S.done[s.id] ? `${s.zh}，${day(S.done[s.id])} 走過` : `到${s.zh}蓋章就會打開`, S.done[s.id])).join('')}
<h3 class="part">路上的店</h3><div class="shopsT">${SHOPS.map(x => `<button data-t="${x.id}"><img src="${art(x)}" alt=""><small>${x.kind}</small><b>${x.name}</b><em>${x.title}</em></button>`).join('')}</div>
<h3 class="part">坪林的另一本誌</h3>${row(ZOU.id, 'img/zine/shop/zoushui.svg', ZOU.title, '《走水》，坪林年輕人做的地方誌')}
<h3 class="part">你自己的</h3>${row('mine', 'img/zine/hand/tape0.webp', '我的那一頁', '放照片、寫幾句話，排成一張拼貼')}</div>`;
  $$('[data-t]', box()).forEach(b => { b.onclick = () => {
    if (flipState.swiped) return; const id = b.dataset.t;
    if (id === 'mine') location.hash = 'mine';
    else if (S.done[id] || isExtra(id)) { from = ''; history.pushState(null, '', hashOf(id)); go(id, 1); }
    else { pick(STOPS.findIndex(s => s.id === id)); location.hash = 'map'; }
  }; });
}
function article(id) {
  const s = STOPS.find(k => k.id === id), n = nextStop(), first = s.pages.find(p => p.img).img, pic = k => photo('story', k, 'z' + s.id + k, CAP[k]), cap = k => (CAP[k] ? `<span class="cap2">${CAP[k]}</span>` : '');
  const body = s.pages.map(p => { const g = !p.img || p.img === first ? '' : `<div class="g">${pic(p.img)}${cap(p.img)}</div>`; return g + (p.song ? song(p.song) : '') + (p.head ? `<h3>${p.head}</h3>` : '') + `<p class="${p.ask ? 'qq' : ''}">${p.text}</p>${p.head ? hide('story', s.id, p.head) : ''}`; }).join('');
  const told = s.guide[S.guide] ? `<h3>${S.guide === 'turtle' ? '龜' : '蛇'}跟你說</h3>${s.guideImg?.[S.guide] ? `<div class="g">${pic(s.guideImg[S.guide])}${cap(s.guideImg[S.guide])}</div>` : ''}<p class="x bub">${s.guide[S.guide]}</p>` : '';
  box().innerHTML = `<div class="scr art" tabindex="0"><div class="top"><button id="toToc">‹ 目錄</button></div><div class="lead">${pic(first)}<div class="vt">${s.lede}</div><img class="b" src="img/zine/hand/s${s.art}.webp" alt=""></div><h2>${s.title.replace(s.mark, `<span class="hi">${s.mark}</span>`)}</h2><p class="when">第 ${s.no} 篇，你在 ${day(S.done[s.id])} 走過${s.zh}</p><p class="era">故事的時間：${s.when}</p><p class="intro">${s.intro}</p>${body}${told}${learned(s)}${roadNotes(s)}${zouCard(s.id)}<p class="src">內容來源：${s.src}${roadSrc(s)}</p><button class="btn" id="onward">${n >= 0 ? `去下一站：${STOPS[n].zh}` : '做我的那一頁'}</button></div>`;
  $('#onward').onclick = () => { if (flipState.swiped) return; if (n >= 0) pick(n); location.hash = n >= 0 ? 'way' : 'mine'; };
}
function draw(id) {
  at = id;
  if (!id) toc(); else if (isExtra(id)) { const b = BACK[from] || '目錄'; box().innerHTML = id === ZOU.id ? zouPage(b) : shopPage(id, b); } else article(id);
  const b = $('#toToc'); if (b) b.onclick = () => { if (flipState.swiped) return; if (isExtra(id) && BACK[from]) { location.hash = from; return; } history.replaceState(null, '', '#zine'); go('', -1); };
}
function go(id, dir) { finishFlip(); flip(box(), () => draw(id), dir); }

export function open(id = '', prev = '') { if (prev) from = isExtra(id) ? (prev === 'tea' ? from : prev) : ''; draw(S.done[id] && STOPS.some(s => s.id === id) || isExtra(id) ? id : ''); watch(box()); }
// 換嚮導：留在同一篇、同一個位置
export function redraw() { const top = scroller()?.scrollTop || 0; draw(at); scroller().scrollTop = top; watch(box()); }
export function init() {
  hand(box(), dir => {
    const L = opened(), k = L.indexOf(at), was = at, top = scroller().scrollTop;
    const to = dir > 0 ? L[k + 1] : k < 0 ? null : k > 0 ? L[k - 1] : '';
    if (to == null) return null;
    return { draw: () => draw(to), undo() { draw(was); scroller().scrollTop = top; }, after() { if (location.hash.startsWith('#zine')) history[was ? 'replaceState' : 'pushState'](null, '', hashOf(to)); } };
  });
}
