// 在地人說：每一站故事之外，在地人自己講的一段。資料由 tools/build_local.py 產生
import { LOCAL } from '../../data/local.js';
import { STOPS } from '../../data/zine.js';
import { $, $$, toast } from './util.js';
import { flip, hand, finishFlip, flipState } from './flip.js';
import { askFirst } from './story.js';
const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
let cur = null, at = 0, back = 'map', sound = null;
const box = () => $('#localBook');
// 這一站有人講過才出現的入口
export function doors(stop) { return LOCAL.filter(e => e.stop === stop).map(e => `<button class="lk door" data-local="${e.id}">聽${esc(e.who)}說</button>`).join(''); }
export function hushLocal() { sound?.pause(); sound = null; const b = $('#lcPlay'); if (b) b.textContent = '聽原音'; }
function draw() {
  hushLocal();
  const P = cur.pages, p = P[at - 1], pic = p || P.find(x => x.img), last = at === P.length;
  const img = pic?.img ? `<div class="im"><div class="still"><img src="img/zine/local/${pic.img}.webp" alt="${esc(pic.cap || '照片')}"></div>${pic.cap ? `<span class="cap">${esc(pic.cap)}</span>` : ''}</div>` : '';
  const words = p ? `<h2 class="hd2">${esc(p.head)}</h2><p class="x">${esc(p.text)}</p>${p.audio ? `<button class="lk" id="lcPlay">聽原音</button><p class="say">${esc(p.say)}</p>` : ''}`
    : `<div class="lb">在地人說</div><h2 class="q">${esc(cur.who)}</h2><p class="x">${esc(cur.about)}</p><p class="era">${esc(cur.when)}</p>`;
  box().innerHTML = `<div class="pl"><div class="bar" aria-label="第 ${at + 1} 頁，共 ${P.length + 1} 頁">${[0, ...P].map((_, k) => `<i class="${k <= at ? 'on' : ''}"></i>`).join('')}</div><div class="top"><button id="lcBack">‹ 返回</button><span>${esc(STOPS.find(s => s.id === cur.stop).zh)}</span></div>${img}<div class="words">${words}</div><div class="nav2"><button class="btn l" id="lcPv" ${at ? '' : 'disabled'}>上一頁</button><button class="btn" id="lcNx">${last ? '聽完了' : at ? '下一頁' : '開始'}</button></div></div>`;
  $('#lcBack').onclick = leave; $('#lcPv').onclick = () => turn(-1);
  $('#lcNx').onclick = () => (last ? leave() : turn(1));
  const b = $('#lcPlay'); if (b) b.onclick = () => { if (flipState.swiped) return; if (sound) hushLocal(); else askFirst(() => play(p.audio), cur.stop); };
}
function play(name) {
  const a = sound = new Audio(`audio/local/${name}.mp3`); $('#lcPlay').textContent = '停止';
  a.onended = () => { if (sound === a) hushLocal(); };
  a.onerror = () => { if (sound === a) { hushLocal(); toast('這段聲音放不出來，先看文字'); } };
  a.play().catch(() => a.onerror());
}
const leave = () => { if (!flipState.swiped) location.hash = back; };
function turn(dir) { if (flipState.swiped) return; finishFlip(); const n = at + dir; if (n < 0 || n > cur.pages.length) return; flip(box(), () => { at = n; draw(); }, dir); }
export function open(id) {
  cur = LOCAL.find(e => e.id === id); at = 0;
  if (!cur) { location.replace('#map'); return; }  // 已經下架，或網址打錯
  draw();
}
export function init() {
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-local]'); if (!b || flipState.swiped) return; back = location.hash.slice(1) || 'map'; location.hash = 'local-' + b.dataset.local; });
  hand(box(), dir => { const n = at + dir; if (!cur || n < 0 || n > cur.pages.length) return null; return { draw() { at = n; draw(); }, undo() { at = n - dir; draw(); } }; });
}
