// 茶葉占卜：倒水、搖一搖，茶葉排成一個樣子。全部是好結果，一天一籤，再推薦一樣好物和一個地方
import { STOPS } from '../../data/zine.js';
import { GOODS } from '../../data/goods.js';
import { S, save } from './store.js';
import { $, calm, io } from './util.js';
import { sfx } from './sound.js';
import { pick } from './map.js';
import { oneCat } from './kitty.js';
import { day } from './pass.js';
import { keepImage } from './mine.js';
// d 是茶葉排成的線（100 × 100 的格子）；good 是好物清單的代號，go 是哪一站
const SIGN = [
  { id: 'bud', name: '一片新芽', say: '今天學東西很快。看不懂的地方，直接開口問。', good: 'tea', go: 'p1', d: 'M50 88V46M50 62C30 60 20 44 24 26C42 30 50 44 50 62M50 50C52 30 62 18 78 14C80 34 70 48 50 54' },
  { id: 'bridge', name: '一座橋', say: '今天會遇到願意幫你的人。先跟對方說聲你好。', good: 'egg', go: 'p3', d: 'M8 66C26 26 74 26 92 66M8 66H92M28 66V46M50 66V37M72 66V46' },
  { id: 'fish', name: '一條魚', say: '今天慢慢來就好，事情會自己順起來。', good: 'noodle', go: 'p2', d: 'M12 50C28 26 56 26 72 50C56 74 28 74 12 50M72 50L90 32V68ZM28 46h3M46 40q7 10 0 20' },
  { id: 'bird', name: '一隻鳥', say: '會有好消息。記得看手機，也記得抬頭看樹上。', good: 'candy', go: 'p7', d: 'M10 40C26 26 40 34 50 54C60 34 74 26 90 40M50 54V64' },
  { id: 'hill', name: '兩座山', say: '想了很久的那件事，今天可以開始做。', good: 'mochi', go: 'p7', d: 'M6 78L34 28L52 60L68 38L94 78Z' },
  { id: 'lamp', name: '一盞燈籠', say: '今天適合找人一起吃飯。你先約，對方會說好。', good: 'chicken', go: 'p5', d: 'M50 8V22M36 22H64M36 22C14 34 14 64 36 76M64 22C86 34 86 64 64 76M36 76H64M50 22V76M50 76V92' },
  { id: 'cat', name: '一隻貓', say: '今天會有人特別疼你，也可能是一隻貓。', good: 'icecream', go: 'p4', d: 'M24 80V24L38 38H62L76 24V80ZM38 54v4M62 54v4M46 66q4 5 8 0' },
  { id: 'pot', name: '一個茶壺', say: '今天吃什麼都好吃，不用怕選錯。', good: 'kueh', go: 'p6', d: 'M28 42H70V66C70 80 28 80 28 66ZM40 42Q49 26 58 42M70 48Q90 44 84 60Q80 68 70 66M28 56L10 42' },
];
const N = 74, today = () => day(Date.now());
let cv, x, leaf = [], raf = 0, water = 0, spin = 0, turned = 0, state = 'dry', settle = 0, last = 0, sign = null, grab = null;
const mine = () => (S.play.tea?.d === today() ? SIGN.find(s => s.id === S.play.tea.id) : null);
// 沿著線取點，變成茶葉要去的地方
function spots(d) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const L = p.getTotalLength();
  return Array.from({ length: N }, (_, i) => { const a = p.getPointAtLength(L * i / N), b = p.getPointAtLength(Math.min(L, L * i / N + 1)); return [(a.x - 50) * 1.9, (a.y - 50) * 1.9, Math.atan2(b.y - a.y, b.x - a.x)]; });
}
function reset() { leaf = Array.from({ length: N }, () => { const r = Math.sqrt(Math.random()) * 46, a = Math.random() * 7; return { a, r, t: Math.random() * 7, w: 15 + Math.random() * 30, far: 20 + Math.random() * 84, z: .75 + Math.random() * .5, c: ['#2f4a2c', '#3f5f38', '#28402b', '#54693a'][Math.random() * 4 | 0] }; }); }
function paint(g = x, k = 1) {
  g.save(); g.scale(k, k); g.clearRect(0, 0, 320, 320); g.translate(160, 160);
  const disc = (r, c) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = c; g.fill(); };
  g.shadowColor = '#2b2d3344'; g.shadowBlur = 16; g.shadowOffsetY = 7; disc(148, '#fffdf7'); g.shadowColor = 'transparent';
  g.lineWidth = 2.5; g.strokeStyle = '#2b2d33'; g.beginPath(); g.arc(0, 0, 148, 0, 7); g.stroke();
  g.lineWidth = 5; g.strokeStyle = '#34526b'; g.beginPath(); g.arc(0, 0, 140, 0, 7); g.stroke();
  disc(128, '#f1ecdf'); g.lineWidth = 1.5; g.strokeStyle = '#2b2d3366'; g.stroke();
  if (water > 0) { g.globalAlpha = .9; disc(52 + 74 * water, '#e6d27a'); g.globalAlpha = .3; disc((52 + 74 * water) * .72, '#f6ecb4'); g.globalAlpha = 1; }
  const e = io(Math.min(1, settle));
  leaf.forEach((l, i) => {
    const X = Math.cos(l.a) * l.r, Y = Math.sin(l.a) * l.r, q = l.to, px = q ? X + (q[0] - X) * e : X, py = q ? Y + (q[1] - Y) * e : Y, t = q ? l.t + (q[2] - l.t) * e : l.t;
    g.save(); g.translate(px, py); g.rotate(t); g.fillStyle = l.c; g.beginPath(); const s = l.z * (state === 'dry' ? .8 : 1); g.ellipse(0, 0, 6.6 * s, 2.7 * s, 0, 0, 7); g.fill(); g.strokeStyle = '#1d2f1f66'; g.lineWidth = .7; g.stroke(); g.restore();
  });
  g.restore();
}
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  if (state === 'pour') { water = Math.min(1, water + dt / 1.7); spin = 1.1; if (water === 1) { state = 'swirl'; step(); } }
  if (state === 'pour' || state === 'swirl') {
    leaf.forEach(l => { l.r += (l.far * (.4 + .6 * water) - l.r) * dt * 1.6; l.a += spin * dt * (1.5 - l.r / 160); l.t += spin * dt * 1.4; });
    spin *= 1 - dt * .7;
    if (state === 'swirl' && turned > 11) finish();
  }
  if (state === 'settle') { settle += dt / 1.9; if (settle >= 1) { settle = 1; state = 'done'; result(); } }
  paint(); raf = state === 'dry' || state === 'done' ? 0 : requestAnimationFrame(tick);
}
const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
function finish() {
  sign = SIGN[Math.random() * SIGN.length | 0]; S.play.tea = { d: today(), id: sign.id }; save();
  const to = spots(sign.d); leaf.forEach((l, i) => { l.to = to[i]; l.t %= Math.PI; }); state = 'settle'; settle = calm ? 1 : 0; step();
}
function step() {
  const b = $('#teaGo'), t = $('#teaSay'); if (!b) return;
  const [say, go] = { dry: ['先想一件今天想做的事，想好了再倒水。', '倒水'], pour: ['茶葉遇到水，慢慢打開了。', '倒水中'], swirl: ['手指在杯子裡畫圈，把茶葉搖起來。', '幫我搖'], settle: ['等茶葉停下來。', '快好了'] }[state];
  t.textContent = say; b.textContent = go; b.disabled = state === 'pour' || state === 'settle';
}
function result() {
  const s = sign, g = GOODS.find(o => o.id === s.good), i = STOPS.findIndex(o => o.id === s.go), p = STOPS[i], el = $('#teaOut'); if (!el) return;
  cv.setAttribute('aria-label', `茶葉排成${s.name}`);
  el.innerHTML = `<div class="lb">${today()}　你的茶葉排成</div><h2 tabindex="-1">${s.name}</h2><p class="x">${s.say}</p><div class="lucky"><a href="#goods"><img src="img/zine/goods/${g.id}.webp" alt=""><small>今天吃喝</small><b>${g.zh}</b></a><button id="teaStop"><img src="img/zine/hand/s${p.art}.webp" alt=""><small>${S.done[p.id] ? '再去一次' : '今天去'}</small><b>${p.short || p.zh}</b></button></div>${oneCatHere()}<button class="btn" id="teaKeep">存成圖片，傳給朋友</button><p class="mut">一天一籤，明天再來。這是我們做的小遊戲，好玩就好。</p>`;
  $('#teaStop').onclick = () => { pick(i); location.hash = 'map'; };
  $('#teaKeep').onclick = card; if (!calm) sfx('stamp');
  $('.tea').scrollTo({ top: el.offsetTop - 210, behavior: calm ? 'auto' : 'smooth' });
}
const oneCatHere = () => `<button class="kitty wide ${S.cats.brew ? 'got' : ''}" data-cat="brew" aria-label="等茶的貓">${oneCat('brew')}</button>`;
// 直式圖片，傳到群組或限時動態都看得清楚
async function card() {
  const s = sign, g = GOODS.find(o => o.id === s.good), p = STOPS.find(o => o.id === s.go), c = Object.assign(document.createElement('canvas'), { width: 1080, height: 1620 }), k = c.getContext('2d'), F = '"Iansui","Klee One","Kaiti TC",cursive';
  try { await Promise.race([document.fonts.load('60px Iansui', s.name + s.say + g.zh + p.zh + '坪林茶葉占卜今天吃喝去：，。0123456789.'), new Promise(r => setTimeout(r, 3000))]); } catch {}
  k.fillStyle = '#fbf8f0'; k.fillRect(0, 0, 1080, 1620); k.strokeStyle = '#2b2d33'; k.lineWidth = 5; k.strokeRect(44, 44, 992, 1532);
  k.textAlign = 'center'; k.fillStyle = '#a5432c'; k.font = `58px ${F}`; k.fillText('坪林茶葉占卜', 540, 160); k.fillStyle = '#666a70'; k.font = `36px ${F}`; k.fillText(today(), 540, 216);
  const t = Object.assign(document.createElement('canvas'), { width: 800, height: 800 }); paint(t.getContext('2d'), 2.5); k.drawImage(t, 140, 250);
  k.fillStyle = '#2b2d33'; k.font = `104px ${F}`; k.fillText(s.name, 540, 1170);
  k.font = `46px ${F}`; const [a, b] = s.say.split(/(?<=。)/); let y = 1256; for (const l of [a, b].filter(Boolean)) for (let j = 0; j < l.length; j += 20) { k.fillText(l.slice(j, j + 20), 540, y); y += 64; }
  k.fillStyle = '#a5432c'; k.font = `44px ${F}`; k.fillText(`今天吃喝：${g.zh}　今天去：${p.short || p.zh}`, 540, 1500);
  c.toBlob(b2 => keepImage(new File([b2], '坪林茶葉占卜.jpg', { type: 'image/jpeg' })), 'image/jpeg', .92);
}
export function renderTea(sub, prev) {
  stopTea(); sign = mine(); water = sign ? 1 : 0; settle = sign ? 1 : 0; spin = turned = 0; state = sign ? 'done' : 'dry'; reset();
  if (sign) { const to = spots(sign.d); leaf.forEach((l, i) => { l.to = to[i]; }); }
  $('#tea').innerHTML = `<div class="top"><button id="teaBack">‹ 返回</button></div><h1>茶葉占卜</h1><canvas id="cup" width="640" height="640" role="img" aria-label="一杯茶，從上面往下看"></canvas><div id="teaOut" aria-live="polite"><p class="x" id="teaSay"></p><button class="btn" id="teaGo"></button></div>`;
  cv = $('#cup'); x = cv.getContext('2d'); x.scale(2, 2); paint();
  $('#teaBack').onclick = () => { if (prev) history.back(); else location.hash = 'zine'; };
  if (sign) return result();
  step();
  $('#teaGo').onclick = () => { if (state === 'dry') { state = 'pour'; if (calm) water = 1; sfx('pour'); step(); run(); } else if (state === 'swirl') { spin = 7; turned = 0; $('#teaGo').disabled = true; $('#teaSay').textContent = '轉起來了。'; setTimeout(() => { if (state === 'swirl') { turned = 99; run(); } }, calm ? 0 : 1300); } };
  const ang = e => { const r = cv.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
  cv.onpointerdown = e => { if (state === 'swirl') { grab = ang(e); try { cv.setPointerCapture(e.pointerId); } catch {} } };
  cv.onpointermove = e => { if (grab == null || state !== 'swirl') return; const a = ang(e); let d = a - grab; d = Math.atan2(Math.sin(d), Math.cos(d)); grab = a; turned += Math.abs(d); spin = Math.max(-7, Math.min(7, spin + d * 1.6)); };
  cv.onpointerup = cv.onpointercancel = () => { grab = null; };
}
export function stopTea() { cancelAnimationFrame(raf); raf = 0; if (state !== 'done') state = 'dry'; grab = null; }
