// 貓貓冊：貓躲在各頁裡，點到就收進來
import { CATS } from '../../data/cats.js';
import { S, save } from './store.js';
import { $, $$ } from './util.js';
import { sfx } from './sound.js';
import { flipState } from './flip.js';
import { day } from './pass.js';
const by = id => CATS.find(c => c.id === id);
export const catCount = () => CATS.filter(c => S.cats[c.id]).length;
export const CAT_ALL = CATS.length;
let uid = 0;
const HEAD = (x, y, shut) => ({
  shape: `M${x - 17} ${y - 5}L${x - 18} ${y - 23}Q${x - 11} ${y - 21} ${x - 6} ${y - 14}Q${x} ${y - 16} ${x + 6} ${y - 14}Q${x + 11} ${y - 21} ${x + 18} ${y - 23}L${x + 17} ${y - 5}Q${x + 22} ${y + 13} ${x} ${y + 14}Q${x - 22} ${y + 13} ${x - 17} ${y - 5}Z`,
  face: `${shut ? `<path d="M${x - 11} ${y + 1}q4 3 7 0M${x + 4} ${y + 1}q4 3 7 0"/>` : `<g stroke="none" fill="#2b2d33"><ellipse cx="${x - 7.5}" cy="${y}" rx="2.5" ry="3.3"/><ellipse cx="${x + 7.5}" cy="${y}" rx="2.5" ry="3.3"/></g><g stroke="none" fill="#fff"><circle cx="${x - 6.7}" cy="${y - 1.2}" r=".9"/><circle cx="${x + 8.3}" cy="${y - 1.2}" r=".9"/></g>`}<path d="M${x - 2} ${y + 5}h4l-2 2.4Z" fill="#d98a86" stroke-width="1.2"/><path d="M${x} ${y + 7.5}q-2 3-4.5 1.4M${x} ${y + 7.5}q2 3 4.5 1.4M${x - 13} ${y + 5}l-9-1.5M${x - 13} ${y + 8}l-8 2M${x + 13} ${y + 5}l9-1.5M${x + 13} ${y + 8}l8 2" stroke-width="1.3"/>`,
});
// 每個姿勢：身體、尾巴、頭的位置
const POSE = {
  sit: { body: 'M35 88C24 66 32 44 46 40H58C74 46 80 68 71 88Z', tail: 'M70 84C92 88 96 66 85 60', head: [50, 32], line: 'M44 88V72M58 88V72' },
  loaf: { body: 'M12 88C6 62 28 50 54 50C84 50 96 68 90 88Z', tail: 'M88 84C98 78 95 68 88 68', head: [34, 46], line: 'M24 88q5-6 12 0M42 88q5-6 12 0' },
  sleep: { body: 'M10 76C10 54 32 46 54 46C80 46 94 58 92 74C90 88 74 90 50 90C24 90 10 88 10 76Z', tail: 'M88 80C70 92 52 86 44 82', head: [30, 66], shut: true, line: '' },
  walk: { body: 'M24 44C42 40 64 40 82 46C90 52 88 64 84 68L86 89H77L73 70H48L45 89H36L33 70C22 64 18 50 24 44Z', tail: 'M83 48C96 42 98 26 90 16', head: [26, 36], line: 'M58 71L62 88M41 71L30 87' },
};
const MARK = {
  plain: () => '',
  tabby: (x, y) => `<g fill="none" stroke-width="4.4"><path d="M${x} ${y - 20}v9M${x - 7} ${y - 19}l1 7M${x + 7} ${y - 19}l-1 7M50 42l3 14M62 42l2 16M74 46l-2 15M86 54l-6 12"/></g>`,
  patch: (x, y) => `<path d="M${x + 1} ${y - 26}h24v22q-14 4-24-6Z"/><ellipse cx="70" cy="56" rx="15" ry="12"/><ellipse cx="42" cy="82" rx="9" ry="7"/>`,
  calico: (x, y) => `<path d="M${x + 1} ${y - 26}h24v22q-14 4-24-6Z"/><path d="M${x - 1} ${y - 26}h-24v20q12 4 24-4Z" fill="#3b3a3f"/><ellipse cx="66" cy="58" rx="14" ry="11"/><ellipse cx="84" cy="78" rx="12" ry="11" fill="#3b3a3f"/>`,
  tux: (x, y) => `<ellipse cx="${x}" cy="${y + 10}" rx="11" ry="9"/><path d="M34 84h12v8h-12ZM74 84h14v8h-14Z"/><ellipse cx="${x + 10}" cy="${y + 24}" rx="9" ry="10"/>`,
  point: (x, y) => `<ellipse cx="${x}" cy="${y + 5}" rx="11" ry="10" opacity=".6"/><path d="M${x - 24} ${y - 28}h14v14h-14ZM${x + 10} ${y - 28}h14v14h-14ZM36 82h34v10h-34Z"/>`,
  cap: (x, y) => `<path d="M${x - 24} ${y - 28}h22v18q-10 6-22 2ZM${x + 2} ${y - 28}h22v20q-12 4-22-2Z"/>`,
};
export function catSvg(c) {
  const p = POSE[c.pose], [x, y] = p.head, h = HEAD(x, y, p.shut), [a, b, k] = c.coat, id = 'kt' + ++uid, tip = k === 'plain' || k === 'tux' ? a : b;
  return `<svg viewBox="0 0 104 94" aria-hidden="true"><defs><clipPath id="${id}b"><path d="${p.body}"/></clipPath><clipPath id="${id}h"><path d="${h.shape}"/></clipPath></defs><g stroke-linecap="round" stroke-linejoin="round"><path d="${p.tail}" fill="none" stroke="#2b2d33" stroke-width="11.5"/><path d="${p.tail}" fill="none" stroke="${tip}" stroke-width="7"/><path d="${p.body}" fill="${a}"/><g clip-path="url(#${id}b)" fill="${b}" stroke="${b}" stroke-width="0">${MARK[k](x, y)}</g><path d="${p.body}${p.line}" fill="none" stroke="#2b2d33" stroke-width="2.5"/>${c.pose === 'sleep' ? `<path d="${p.tail}" fill="none" stroke="#2b2d33" stroke-width="11.5"/><path d="${p.tail}" fill="none" stroke="${tip}" stroke-width="7"/>` : ''}<path d="${h.shape}" fill="${a}"/><g clip-path="url(#${id}h)" fill="${b}" stroke="${b}" stroke-width="0">${MARK[k](x, y)}</g><path d="${h.shape}" fill="none" stroke="#2b2d33" stroke-width="2.5"/><g fill="none" stroke="${a === '#2f2e33' || k === 'tux' ? '#8b8990' : '#2b2d33'}">${h.face}</g>${a === '#2f2e33' || k === 'tux' ? `<g fill="#e8c55a"><ellipse cx="${x - 7.5}" cy="${y}" rx="3.1" ry="3.7"/><ellipse cx="${x + 7.5}" cy="${y}" rx="3.1" ry="3.7"/></g><g fill="#2b2d33"><ellipse cx="${x - 7.5}" cy="${y}" rx="1.1" ry="3"/><ellipse cx="${x + 7.5}" cy="${y}" rx="1.1" ry="3"/></g>` : ''}</g></svg>`;
}
const btn = (c, cls = '') => `<button class="kitty ${cls} ${S.cats[c.id] ? 'got' : ''}" data-cat="${c.id}" aria-label="${S.cats[c.id] ? c.name : '這裡有一隻貓'}">${catSvg(c)}</button>`;
// 躲在故事或路上的貓；kind 是 story 或 road，key 是那一頁的標題
export const inShop = id => CATS.filter(c => c.shop === id).map(c => btn(c)).join('');
export const hide = (kind, stop, key) => CATS.filter(c => c[kind]?.[0] === stop && c[kind][1] === key).map(c => btn(c)).join('');
// 照片裡真的貓：透明的圈，點得到才會出現
export const realCats = () => CATS.filter(c => c.real).map(c => `<button class="spy ${S.cats[c.id] ? 'got' : ''}" data-cat="${c.id}" style="left:${c.real[0]}%;top:${c.real[1]}%" aria-label="${S.cats[c.id] ? c.name : '照片裡好像有貓'}"></button>`).join('');
export const catLeft = () => CATS.filter(c => c.real && !S.cats[c.id]).length;

export function meet(id) {
  const c = by(id), first = !S.cats[id], d = $('#catD');
  if (first) { S.cats[id] = Date.now(); save(); }
  $$(`[data-cat="${id}"]`).forEach(b => b.classList.add('got'));
  sfx('meow'); const n = catCount();
  d.innerHTML = `<div class="catBig">${catSvg(c)}</div><p class="lb">${first ? '收進貓貓冊' : '又見面了'}</p><h2 id="catT">${c.name}</h2><p>${c.say}</p>${c.real ? '<p class="mut">在路上遇到貓，看看就好，不要餵，也不要追。</p>' : ''}<p class="mut">${n === CAT_ALL ? '12 隻都找到了，坪林的貓都認識你了。' : `找到 ${n} 隻，還有 ${CAT_ALL - n} 隻`}</p><button class="btn" id="catOk">好</button>`;
  $('#catOk').onclick = () => d.close(); d.showModal();
  if ($('#catCap')) $('#catCap').textContent = capText();
}
const capText = () => (catLeft() ? `這是真的照片，裡面有三隻貓，還有 ${catLeft()} 隻沒找到` : '三隻都找到了');
export const realPhoto = () => `<div class="g"><div class="catPic"><img src="img/zine/shop/cats.webp" alt="水柳腳的石階上，幾隻貓在曬太陽">${realCats()}</div><span class="cap2" id="catCap" role="status">${capText()}</span></div>`;

export function renderCats() {
  const n = catCount();
  $('#cats').innerHTML = `<div class="top"><button id="catBack">‹ 護照</button><span>貓貓冊</span></div><div class="catHd"><h2>${n === CAT_ALL ? '全部找到了' : n ? `找到 ${n} 隻` : '坪林有 12 隻貓'}</h2><p>${n === CAT_ALL ? '連躲在照片裡的都被你發現。' : '牠們躲在各站的頁面裡，看到就點一下。前 9 隻是畫的，後 3 隻是真的，我們在路上遇到牠們。'}</p></div><ul class="catBook">${CATS.map((c, i) => `<li class="${S.cats[c.id] ? 'on' : ''}">${S.cats[c.id] ? `<button data-cat="${c.id}">${catSvg(c)}<b>${c.name}</b><small>${day(S.cats[c.id])}</small></button>` : `<div>${catSvg(c)}<b>第 ${i + 1} 隻</b><small>${c.hint}</small></div>`}</li>`).join('')}</ul>`;
  $('#catBack').onclick = () => { location.hash = 'pass'; };
}
export const oneCat = id => catSvg(by(id));
document.addEventListener('click', e => { const b = e.target.closest?.('[data-cat]'); if (b && !flipState.swiped) { e.preventDefault(); e.stopPropagation(); meet(b.dataset.cat); } }, true);
