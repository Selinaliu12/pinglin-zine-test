// 龜蛇印：像拓碑一樣，用手指在紙上抹，把石頭上的龜或蛇拓下來。跟著右上角選的角色換，兩枚都能拓。這一頁不出聲音
import { S, save } from './store.js';
import { $, calm, toast } from './util.js';
import { day } from './pass.js';
import { keepImage } from './mine.js';
const WHO = { turtle: '龜', snake: '蛇' }, W = 600, G = 14;
const SAY = { turtle: '龜背著殼，走得慢，也走得久。', snake: '蛇貼著地，看不清楚，但是哪裡有動靜都知道。' };
let art = null, mask, mx, cv, x, seen = null, id = '', ok = false, last = null, job = 0;
const load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
const got = k => S.play.seal?.[k];
// 把手繪圖的深色線條留下來，變成一塊刻好的印
async function carve(k) {
  const im = await load(`img/zine/hand/${k}.webp`), c = Object.assign(document.createElement('canvas'), { width: W, height: W }), g = c.getContext('2d', { willReadFrequently: true });
  const s = Math.min(400 / im.width, 330 / im.height), w = im.width * s, h = im.height * s;
  g.drawImage(im, 300 - w / 2, 322 - h / 2, w, h);
  const d = g.getImageData(0, 0, W, W), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const a = p[i + 3] / 255, l = (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11), body = a > .55 && l < 205; const v = !body ? 0 : l < 88 ? 0 : 1; p[i] = 165; p[i + 1] = 67; p[i + 2] = 44; p[i + 3] = v * 255; }
  g.putImageData(d, 0, 0);
  g.strokeStyle = '#a5432c'; g.lineWidth = 16; g.beginPath(); g.arc(300, 300, 278, 0, 7); g.stroke(); g.lineWidth = 5; g.beginPath(); g.arc(300, 300, 256, 0, 7); g.stroke();
  try { await Promise.race([document.fonts.load('60px Iansui', '坪林保坪宮龜蛇'), new Promise(r => setTimeout(r, 2500))]); } catch {}
  g.fillStyle = '#a5432c'; g.font = '64px "Iansui","Klee One","Kaiti TC",cursive'; g.textAlign = 'center'; g.fillText('坪林', 300, 122); g.font = '40px "Iansui","Klee One","Kaiti TC",cursive'; g.fillText(k === 'turtle' ? '龜走過' : '蛇走過', 300, 526);
  // 石頭不平，有些地方墨沾不到
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 1500; i++) { g.globalAlpha = .25 + Math.random() * .6; g.beginPath(); g.arc(Math.random() * W, Math.random() * W, Math.random() * 2.6, 0, 7); g.fill(); }
  return c;
}
function paint(g = x) {
  g.clearRect(0, 0, W, W); g.globalAlpha = .07; g.drawImage(art, 0, 0); g.globalAlpha = 1;
  const t = Object.assign(document.createElement('canvas'), { width: W, height: W }), k = t.getContext('2d'); k.drawImage(art, 0, 0); k.globalCompositeOperation = 'destination-in'; k.drawImage(mask, 0, 0); g.drawImage(t, 0, 0);
}
// 抹過的地方慢慢變深，抹三次才會全滿
function rub(a, b) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 12));
  for (let i = 1; i <= n; i++) {
    const u = a[0] + (b[0] - a[0]) * i / n, v = a[1] + (b[1] - a[1]) * i / n, q = mx.createRadialGradient(u, v, 8, u, v, 62); q.addColorStop(0, '#000000aa'); q.addColorStop(1, '#00000000'); mx.fillStyle = q; mx.fillRect(u - 62, v - 62, 124, 124);
    const s = W / G; for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) if (Math.hypot((c + .5) * s - u, (r + .5) * s - v) < 46) seen.add(r * G + c);
  }
}
const all = (() => { let n = 0; for (let r = 0; r < G; r++) for (let c = 0; c < G; c++) if (Math.hypot(c + .5 - G / 2, r + .5 - G / 2) < G / 2) n++; return n; })();
function full() {
  if (ok) return; ok = true; const me = job; let n = calm ? 9 : 0;
  const f = () => { if (me !== job) return; mx.globalAlpha = calm ? 1 : .18; mx.fillStyle = '#000'; mx.fillRect(0, 0, W, W); mx.globalAlpha = 1; paint(); if (n++ < 14 && !calm) requestAnimationFrame(f); else keep(); };
  f();
}
function keep() {
  const first = !got(id); if (first) { S.play.seal = { ...S.play.seal, [id]: Date.now() }; save(); }
  done(first);
}
function done(first) {
  const other = id === 'turtle' ? 'snake' : 'turtle', both = got(other);
  $('#sealOut').innerHTML = `<h2>${first ? `${WHO[id]}印拓好了` : `${WHO[id]}印`}</h2><p class="x">${SAY[id]}</p><p class="mut">${day(got(id))} 拓的。${both ? '龜和蛇兩枚都有了。' : `還有一枚${WHO[other]}印，按右上角換${WHO[other]}就能拓。`}</p><button class="btn" id="sealKeep">存成圖片</button><p class="mut">這是坪林誌的紀念章，不是廟裡的符。</p>`;
  cv.setAttribute('aria-label', `拓好的${WHO[id]}印`);
  $('#sealKeep').onclick = () => { const c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1080 }), g = c.getContext('2d'); g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, 1080, 1080); g.drawImage(art, 120, 120, 840, 840); c.toBlob(b => keepImage(new File([b], `坪林${WHO[id]}印.jpg`, { type: 'image/jpeg' })), 'image/jpeg', .93); };
}
export async function renderSeal(sub, prev) {
  if (!S.done.p6) { location.replace('#pass'); return; }
  const me = ++job; id = S.guide === 'snake' ? 'snake' : 'turtle'; ok = false; seen = new Set(); last = null;
  $('#seal').innerHTML = `<div class="top"><button id="sealBack">‹ 返回</button></div><h1>龜蛇印</h1><div class="sheet"><canvas id="rubbing" width="${W}" height="${W}" role="img" aria-label="一張蓋在石頭上的紙"></canvas></div><div id="sealOut" aria-live="polite"><p class="x">石頭上刻了一隻${WHO[id]}。手指在紙上來回抹，把牠拓下來。</p><button class="lk" id="sealAuto">幫我拓</button></div>`;
  $('#sealBack').onclick = () => { if (prev) history.back(); else location.hash = 'pass'; };
  cv = $('#rubbing'); x = cv.getContext('2d'); mask = Object.assign(document.createElement('canvas'), { width: W, height: W }); mx = mask.getContext('2d');
  const a = await carve(id).catch(() => null); if (me !== job) return; if (!a) { toast('圖沒有載入，連上網路再試'); return; }
  art = a;
  if (got(id)) { mx.fillRect(0, 0, W, W); ok = true; paint(); return done(false); }
  paint(); $('#sealAuto').onclick = full;
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * W]; };
  cv.onpointerdown = e => { if (ok) return; last = at(e); rub(last, last); paint(); try { cv.setPointerCapture(e.pointerId); } catch {} };
  cv.onpointermove = e => { if (!last || ok) return; const p = at(e); rub(last, p); last = p; paint(); if (seen.size > all * .82) full(); };
  cv.onpointerup = cv.onpointercancel = () => { last = null; };
}
export const stopSeal = () => { job++; last = null; };
