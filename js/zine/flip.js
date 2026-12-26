// 翻書：紙繞著一根看不見的圓筒捲起來，摺線跟著手指走（移植自第十版構想稿）
import { $, $$, calm, io, out, tween } from './util.js';
import { sfx, rub } from './sound.js';
import { watch } from './reveal.js';

export const flipState = { busy: false, swiped: false };
let ending = null;
export const finishFlip = () => ending?.();

// 把一張紙拆成：還平放的、捲起的正面、捲起的背面、翻過去的背面，每一格只改位置，所以很順
function sheet(host, pg, { w, h, R, n = 6, th = .13 }) {
  const D = (c, p) => { const x = document.createElement('div'); x.className = c; p?.append(x); return x; };
  const root = D('flip'), fm = D('fm', root), sh = D('ush', fm), ds = R * Math.PI / 2 / n;
  const PG = () => pg.cloneNode(true), size = x => { x.style.width = w + 'px'; x.style.height = h + 'px'; return x; };
  root.inert = true; root.setAttribute('aria-hidden', 'true');
  const mk = (wd, ...c) => { const a = D('cl', fm), i = D('ci', a); a.style.width = wd + 'px'; c.forEach(x => i.append(size(x))); const g = size(D('gl', i)); return { a, i, g }; };
  const bk = () => D('bkp'), W = Math.max(900, w * 2), flat = mk(W, PG()), F = [], B = [];
  for (let i = 0; i < n; i++) F.push(mk(ds + .8, PG()));
  for (let i = 0; i < n; i++) B.push(mk(ds + .8, bk()));
  const ghost = PG(); ghost.classList.add('th'); ghost.style.setProperty('--th', th);
  const tail = mk(W, bk(), ghost); tail.a.classList.add('tl');
  host.append(root);
  const X = (o, s, t, k, a) => { o.a.style.transform = `translateX(${t}px) scaleX(${k})`; o.i.style.transform = `translateX(${-s}px) rotate(${-a}rad)`; };
  const set = (p, a) => {
    const L = Math.max(0, w * Math.cos(a) + h * Math.max(0, Math.sin(a)) - p);
    fm.style.transform = `rotate(${a}rad)`; X(flat, p - W, p - W, 1, a);
    F.forEach((o, i) => { const a0 = i / n * Math.PI / 2, a1 = (i + 1) / n * Math.PI / 2; X(o, p + i * ds, p + R * Math.sin(a0), R * (Math.sin(a1) - Math.sin(a0)) / ds, a); o.g.style.opacity = .34 * (1 - Math.cos((a0 + a1) / 2)); });
    B.forEach((o, i) => { const a0 = Math.PI / 2 * (1 + i / n), a1 = Math.PI / 2 * (1 + (i + 1) / n); X(o, p + (n + i) * ds, p + R * Math.sin(a0), R * (Math.sin(a1) - Math.sin(a0)) / ds, a); const m = (a0 + a1) / 2; o.g.style.opacity = Math.max(0, .3 * (1 + Math.cos(m)) - .02); });
    X(tail, p + Math.PI * R, p, -1, a);
    sh.style.transform = `translateX(${p + R * Math.sin(Math.min(Math.PI / 2, L / R)) - 3}px) scaleX(${.35 + Math.min(1, L / 200) * .65})`;
    sh.style.opacity = Math.min(1, L / 40) * .9;
  };
  return { root, set };
}

// 把目前這一頁拍成一張不會動的紙
function snap(box) {
  const c = box.cloneNode(true);
  $$('.flip, iframe', c).forEach(x => x.remove()); // 播放器不能跟著複製，不然會重播好幾次
  $$('.rv:not(.then)', c).forEach(x => { const on = x.classList.contains('done'), im = on ? $('.ph2', x) : $('img:not(.ph2)', x); x.replaceChildren(im); im.className = ''; });
  // 可以上下捲的頁面：照目前捲到的位置定住，看不到的段落拿掉，翻起來才順
  const sc = $(':scope > .scr', box), sc2 = $(':scope > .scr', c);
  if (sc) {
    const top = sc.scrollTop, end = top + sc.clientHeight + 40, inner = document.createElement('div'), kids = [...sc.children];
    [...sc2.children].forEach((k, i) => { const o = kids[i]; if (o.offsetTop > end) k.remove(); else if (o.offsetTop + o.offsetHeight < top - 40) { k.style.height = o.offsetHeight + 'px'; k.replaceChildren(); } });
    inner.append(...sc2.childNodes); inner.style.transform = `translateY(${-top}px)`; sc2.append(inner); sc2.style.overflow = 'hidden';
  }
  c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
  const p = document.createElement('div'); p.className = 'pg'; p.append(...c.childNodes);
  return p;
}

// 開始翻一頁。dir=1 往下一頁，-1 往回；pose(x) 的 x 是手指在頁面上的位置
function lift(box, draw, dir, undo) {
  ending?.();
  const old = snap(box); flipState.busy = true; draw();
  const w = box.clientWidth, h = box.clientHeight, R = 28, page = dir > 0 ? old : snap(box);
  let under = null;
  if (dir < 0) { under = document.createElement('div'); under.className = 'flip under'; under.append(old); box.append(under); }
  const sh = sheet(box, page, { w, h, R, n: +box.dataset.folds || 6 }); let over = false;
  const pose = (x, dy = 0, gy = h * .82) => {
    const g = Math.max(0, Math.min(1, (w - x) / w)), n = Math.max(0, 1 - g);
    let a = (.5 * (gy / h - .32) * Math.min(1, g * 5) - dy / 430 * Math.min(1, g * 4)) * n ** .6;
    a = Math.max(-.55, Math.min(.62, a)); let p;
    for (let i = 0; i < 60; i++) { p = x * Math.cos(a) + gy * Math.sin(a); if (p >= Math.max(0, h * Math.sin(a)) || Math.abs(a) < .004) break; a *= .86; }
    if (Math.abs(a) < .004 || x <= 0) { a = 0; p = x; }
    sh.set(p, a);
  };
  const finish = ok => { if (over) return; over = true; ending = null; if (!ok) undo?.(); sh.root.remove(); under?.remove(); flipState.busy = false; watch(box); };
  pose(dir > 0 ? w : -R - 4);
  return { w, h, pose, finish, end: -R - 4 };
}

// 按按鈕時自動翻一頁
export function flip(box, draw, dir = 1) {
  if (calm) { ending?.(); draw(); watch(box); return; }
  const s = lift(box, draw, dir), a = dir > 0 ? s.w : s.end, b = dir > 0 ? s.end : s.w;
  sfx('page');
  const stop = tween(820, t => s.pose(a + (b - a) * io(t), -60 * Math.sin(Math.PI * t)), () => s.finish(true));
  ending = () => { stop(); s.finish(true); };
}

// 頁角自己掀一下，告訴人這裡可以翻
export function peek(box, draw, undo) {
  if (calm || flipState.busy) return;
  const s = lift(box, draw, 1, undo);
  const stop = tween(1500, t => s.pose(s.w - 62 * Math.sin(Math.PI * t), -46 * Math.sin(Math.PI * t), s.h * .9), () => s.finish(false));
  ending = () => { stop(); s.finish(false); };
}

// 用手翻：nav(dir) 回傳這個方向能不能翻、怎麼畫；不能翻就回傳空的
export function hand(box, nav) {
  let d = null;
  box.addEventListener('pointerdown', e => {
    if (e.button || d || e.target.closest('.hn')) return;
    flipState.swiped = false;
    d = { id: e.pointerId, x0: e.clientX, y0: e.clientY, s: null, v: 0, lx: e.clientX, lt: performance.now() };
  });
  addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    if (!d.s) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) { d = null; return; }
      if (Math.abs(dx) < 8) return;
      ending?.(); // 上一頁還在翻，先讓它翻完，再決定這次能翻到哪
      const dir = dx < 0 ? 1 : -1, n = nav(dir); if (!n) { d = null; return; }
      flipState.swiped = true;
      if (calm) { n.draw(); watch(box); n.after?.(); d = null; setTimeout(() => { flipState.swiped = false; }, 80); return; }
      try { box.setPointerCapture(d.id); } catch {}
      const q = box.getBoundingClientRect(); d.ox = q.left; d.oy = q.top; d.dir = dir; d.n = n; d.s = lift(box, n.draw, dir, n.undo);
      const m = d, s = d.s; ending = () => { s.finish(false); if (d === m) d = null; };
      sfx('lift');
    }
    const { w, end } = d.s, now = performance.now(), px = d.x0 - d.ox, cx = e.clientX - d.ox, go = Math.abs(dx), from = d.dir > 0 ? w : end, f = Math.max(0, 1 - go / 90);
    d.x = Math.max(end, Math.min(w, cx + (from - px) * f * f * (3 - 2 * f))); d.dy = dy; d.gy = Math.max(60, Math.min(d.s.h - 30, d.y0 - d.oy));
    const dt = Math.max(1, now - d.lt); d.v = .6 * d.v + .4 * (e.clientX - d.lx) / dt; d.lx = e.clientX; d.lt = now;
    d.s.pose(d.x, d.dy, d.gy); rub(Math.abs(d.v));
  });
  const up = e => {
    if (!d || e.pointerId !== d.id) return;
    const m = d; d = null; if (!m.s) return;
    setTimeout(() => { flipState.swiped = false; }, 80);
    const { w, end } = m.s, v = performance.now() - m.lt > 90 ? 0 : m.v;
    const left = e.type === 'pointercancel' ? m.dir < 0 : Math.abs(v) > .35 ? v < 0 : m.x < w * .5;
    const ok = m.dir > 0 ? left : !left, to = left ? end : w, x = m.x, ms = Math.max(200, Math.min(560, Math.abs(to - x) * 1.5));
    const fin = () => { m.s.finish(ok); if (ok) { sfx('land'); m.n.after?.(); } };
    const stop = tween(ms, t => { const k = out(t); m.s.pose(x + (to - x) * k, m.dy * (1 - k), m.gy); }, fin);
    ending = () => { stop(); fin(); };
  };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
}
