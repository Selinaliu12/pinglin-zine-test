// 畫變照片：畫和照片疊在同一個位置，自動掃一次，之後可以自己拉中間的拉桿
import { $, $$, calm, io, tween } from './util.js';
import { flipState } from './flip.js';
import { STILL, THEN } from '../../data/zine.js';
const seen = new Set();
// 這張圖要載入哪些檔案
export const files = n => (STILL.includes(n) ? [n] : [n + (THEN[n] ? '-then' : '-draw'), n]).map(f => `img/zine/story/${f}.webp`);
// key：同一張在同一處只自動演一次
export function photo(dir, name, key, alt = '') {
  if (dir === 'story' && STILL.includes(name)) return `<div class="still"><img src="img/zine/story/${name}.webp" alt="${alt || '照片'}"></div>`; // 沒有對應手繪稿的，直接放圖
  const y = dir === 'story' && THEN[name];
  if (y) return `<div class="rv then ${calm || seen.has(key) ? 'done' : ''}" data-k="${key}" role="button" tabindex="0" aria-label="${alt}，左邊是 ${y[0]} 年，右邊是 ${y[1]} 年，點一下切換"><img src="${files(name)[0]}" alt=""><img class="ph2" src="${files(name)[1]}" alt=""><b class="yr">${y[0]}</b><b class="yr r">${y[1]}</b><span class="hn"></span></div>`;
  return `<div class="rv ${dir === 'way' ? 'slow' : ''} ${calm || seen.has(key) ? 'done' : ''}" data-k="${key}" role="button" tabindex="0" aria-label="${alt || '照片'}，點一下切換手繪和照片"><img src="img/zine/${dir}/${name}-draw.webp" alt=""><img class="ph2" src="img/zine/${dir}/${name}.webp" alt=""><span class="hn"></span></div>`;
}
const done = b => { seen.add(b.dataset.k); b.classList.add('done'); };
const pos = (b, x) => b.style.setProperty('--x', x);
const eye = new IntersectionObserver(es => es.forEach(e => {
  const b = e.target; if (!e.isIntersecting || flipState.busy) return;
  eye.unobserve(b); if (!b.matches('.done,.run')) reveal(b);
}), { threshold: .5 });
export function watch(el) {
  $$('.rv:not(.done):not(.run)', el).forEach(b => { if (!b.closest('.flip')) { eye.unobserve(b); eye.observe(b); } });
}
function reveal(b) {
    b.classList.add('run');
    Promise.allSettled($$('img', b).map(m => m.decode())).then(() => {
      if (!b.isConnected || !$('.ph2', b).naturalWidth) return;
      const slow = b.matches('.slow,.then'), far = b.matches('.then') ? .5 : .91; // 今昔對照停在中間，兩邊都看得到
      setTimeout(() => { if (!b.isConnected || b.matches('.done')) return;
        b._stop = tween(slow ? 1300 : 900, t => pos(b, 1 - far * io(t)), () => done(b)); }, slow ? 700 : 300);
    });
}
function toggle(b) {
  b._stop?.(); const x = parseFloat(getComputedStyle(b).getPropertyValue('--x')), to = x < .5 ? .91 : .09; done(b); pos(b, x);
  if (calm) return pos(b, to);
  b._stop = tween(420, t => pos(b, x + (to - x) * io(t)));
}
document.addEventListener('click', e => { const b = e.target.closest('.rv'); if (b && !flipState.swiped) toggle(b); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.rv')) { e.preventDefault(); toggle(e.target); } });
let d = null;
document.addEventListener('pointerdown', e => {
  const n = e.target.closest('.hn'); if (!n) return;
  e.stopPropagation(); e.preventDefault(); d = n.parentNode; d._stop?.(); flipState.swiped = true;
  pos(d, getComputedStyle(d).getPropertyValue('--x')); done(d);
  try { n.setPointerCapture(e.pointerId); } catch {}
}, true);
addEventListener('pointermove', e => { if (!d) return; const q = d.getBoundingClientRect(); pos(d, Math.max(.02, Math.min(.98, (e.clientX - q.left) / q.width))); });
const end = () => { if (d) { d = null; setTimeout(() => { flipState.swiped = false; }, 60); } };
addEventListener('pointerup', end); addEventListener('pointercancel', end);
document.addEventListener('dragstart', e => { if (e.target.closest?.('.book,.pic')) e.preventDefault(); });
