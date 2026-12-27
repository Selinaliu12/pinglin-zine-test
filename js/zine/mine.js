// 我的那一頁：放照片、寫幾句話，自動排成拼貼（排版方法移植自第十版構想稿）。照片只在這個網頁裡，不會上傳
import { S } from './store.js';
import { $, $$, toast } from './util.js';
import { plan, CW, CH } from './layout.js';
const K = 4, FONT = '"Iansui","Klee One","Kaiti TC",cursive', MAX = 6; // 存出來的圖是 1248 × 2144
let pics = [], words = [], plans = [], pi = 0, deco = null, file = null, url = '', job = 0;
const load = u => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; });
const day = d => `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`;
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

// 縮小照片，再找出重點在哪裡、清不清楚，裁切時才不會切掉主角
export async function read(f) {
  const u = URL.createObjectURL(f), im = await load(u); URL.revokeObjectURL(u);
  if (!im?.naturalWidth) return null;
  const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight)), c = canvas(Math.max(1, Math.round(im.naturalWidth * k)), Math.max(1, Math.round(im.naturalHeight * k))), x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
  const q = 64 / Math.max(c.width, c.height), W = Math.max(8, Math.round(c.width * q)), H = Math.max(8, Math.round(c.height * q)), t = canvas(W, H), y = t.getContext('2d', { willReadFrequently: true });
  y.drawImage(c, 0, 0, W, H); const d = y.getImageData(0, 0, W, H).data; let s = 0, sx = 0, sy = 0;
  for (let b = 1; b < H - 1; b++) for (let a = 1; a < W - 1; a++) {
    const i = (b * W + a) * 4, p = [d[i], d[i + 1], d[i + 2]]; let e = 0;
    for (let n = 0; n < 3; n++) e += Math.abs(p[n] - d[i + 4 + n]) + Math.abs(p[n] - d[i + W * 4 + n]);
    const m = (e + (Math.max(...p) - Math.min(...p)) * .5) ** 1.5 * Math.exp(-(((a / W - .5) ** 2 + (b / H - .5) ** 2) * 2));
    s += m; sx += m * a / W; sy += m * b / H;
  }
  const th = canvas(160, 160), k2 = 160 / Math.min(c.width, c.height);
  th.getContext('2d').drawImage(c, 80 - c.width * k2 / 2, 80 - c.height * k2 / 2, c.width * k2, c.height * k2);
  return { im: c, a: c.width / c.height, fx: s ? sx / s : .5, fy: s ? sy / s : .5, sharp: s / (W * H), thumb: th.toDataURL('image/jpeg', .7) };
}

function drawPic(x, q, n) {
  const im = q.p.im, b = 5, w = q.w - b * 2, h = q.h - b * 2, k = Math.max(w / im.width, h / im.height), sw = w / k, sh = h / k, cl = (v, m) => Math.max(0, Math.min(m, v));
  x.save(); x.translate(q.x + q.w / 2, q.y + q.h / 2 + q.dy); x.rotate(q.r * Math.PI / 180);
  x.shadowColor = '#2b2d3355'; x.shadowBlur = 14; x.shadowOffsetY = 6; x.fillStyle = '#fff'; x.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); x.shadowColor = 'transparent';
  x.drawImage(im, cl(q.p.fx * im.width - sw / 2, im.width - sw), cl(q.p.fy * im.height - sh / 2, im.height - sh), sw, sh, -w / 2, -h / 2, w, h);
  const t = deco['tape' + n % 3]; if (t) { x.rotate(n % 2 ? -.12 : .09); x.drawImage(t, -28 + (n % 3 - 1) * q.w * .22, -q.h / 2 - 8, 56, 17); }
  x.restore();
}
function drawWords(x, q) {
  const w = q.w - 10; let z = q.solo ? 23 : 24, L;
  do { // 放不下就把字縮小一點
    z--; x.font = `${z}px ${FONT}`; L = []; let s = '';
    for (const ch of q.t.match(/[A-Za-z0-9'’]+|./gu) || []) { if (s && x.measureText(s + ch).width > w && !/^[，。！？、：；」）]$/.test(ch)) { L.push(s); s = ''; } s += ch; }
    if (s.trim()) L.push(s);
  } while (z > 10 && (L.length * z * 1.45 > q.h || L.some(l => x.measureText(l).width > w + 4)));
  x.save(); x.translate(q.x + q.w / 2, q.y + q.h / 2); x.rotate(q.r * Math.PI / 180);
  const wd = Math.max(...L.map(l => x.measureText(l).width));
  if (q.i % 3 === 0 && deco.hi) x.drawImage(deco.hi, -wd / 2 - 4, (L.length / 2 - 1) * z * 1.45 + z * .7, x.measureText(L.at(-1)).width + 8, z * .75);
  x.fillStyle = ['#2b2d33', '#34526b', '#a5432c'][q.i % 3];
  L.forEach((l, i) => x.fillText(l, -wd / 2, (i - L.length / 2) * z * 1.45 + z * 1.08)); x.restore();
}
async function paint() {
  const me = ++job;
  deco ??= Object.fromEntries(await Promise.all(['paper', 'hi', 'tape0', 'tape1', 'tape2', 'turtle', 'snake'].map(async k => [k, await load(`img/zine/hand/${k}.webp`)])));
  // 畫布不會自己等字體，要先載好這一頁用到的字；網路太慢就先用手機內建的
  try { await Promise.race([document.fonts.load(`22px Iansui`, '我的坪林.0123456789' + words.join('')), new Promise(r => setTimeout(r, 3000))]); } catch {}
  if (me !== job) return;
  const c = canvas(CW * K, CH * K), x = c.getContext('2d'), B = plans[pi]?.B || [];
  x.scale(K, K); x.fillStyle = '#fbf8f0'; x.fillRect(0, 0, CW, CH);
  if (deco.paper) for (let a = 0; a < CW; a += 140) for (let b = 0; b < CH; b += 140) x.drawImage(deco.paper, a, b, 140, 140);
  x.fillStyle = '#2b2d33'; x.font = `25px ${FONT}`; x.fillText('我的坪林', 15, 36);
  x.font = `14px ${FONT}`; x.textAlign = 'right'; x.fillText(day(new Date()), CW - 15, 35); x.textAlign = 'left';
  const g = deco[S.guide]; if (g) x.drawImage(g, 124, 14, 26 * g.width / g.height, 26);
  B.filter(q => q.p).forEach((q, n) => drawPic(x, q, n)); B.filter(q => q.t).forEach(q => drawWords(x, q));
  const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .92));
  if (me !== job || !blob) return;
  file = new File([blob], '我的坪林.jpg', { type: 'image/jpeg' });
  const old = url; url = URL.createObjectURL(blob); $('#pageImg').src = url; if (old) URL.revokeObjectURL(old);
  buttons();
}
function buttons() {
  const none = !pics.length && !words.length;
  $('#pageEmpty').hidden = !none; $('#savePage').disabled = none || !file; $('#again').disabled = plans.length < 2;
  $('#addPic').textContent = pics.length ? '改照片' : '放照片'; $('#addWords').textContent = words.length ? '改字' : '寫幾句話';
  $('#mineNote').textContent = none ? '照片不會上傳，只有你看得到。' : '關掉網頁，照片就不見了，記得先存。';
  $('#pageImg').alt = none ? '空白的一頁' : `排好的拼貼：${pics.length} 張照片${words.length ? '，寫著「' + words.join('」「') + '」' : ''}`;
}
function arrange() { file = null; plans = plan(pics, words); pi = 0; buttons(); paint(); }

function thumbs() {
  $('#thumbs').innerHTML = pics.map((p, i) => `<button data-x="${i}" aria-label="拿掉第 ${i + 1} 張"><img src="${p.thumb}" alt=""><i>×</i></button>`).join('') + (pics.length < MAX ? '<button id="more" aria-label="再放照片">＋</button>' : '');
  $$('[data-x]').forEach(b => { b.onclick = () => { pics.splice(+b.dataset.x, 1); thumbs(); arrange(); }; });
  $('#more')?.addEventListener('click', () => $('#files').click());
}
async function add(list) {
  const room = MAX - pics.length, take = list.slice(0, room), got = []; let bad = 0;
  if (take.length) toast('正在排版');
  for (const f of take) { const p = await read(f); if (p) got.push(p); else bad++; } // 一張一張來，舊手機才不會記憶體不夠
  pics = [...pics, ...got].slice(0, MAX); // 全部讀完才放進去，免得還沒排好就能存
  if (got.length) arrange();
  if ($('#pics').open) thumbs();
  if (bad) toast(`有 ${bad} 張打不開，換 JPG 試試`); else if (list.length > room) toast(`最多 ${MAX} 張，先放前面的`);
}
// 手機跳出分享選單，可以直接存到相簿；電腦或不支援的瀏覽器就下載。占卜和龜蛇印也用這個
export async function keepImage(f) {
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) {
    try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000); toast('存好了，在下載項目裡');
}
const keep = () => { if (file) keepImage(file); };

export function open() { arrange(); }
export function init() {
  $('#mineBack').onclick = () => { location.hash = 'zine'; };
  $('#addPic').onclick = () => { if (pics.length) { thumbs(); $('#pics').showModal(); } else $('#files').click(); };
  $('#files').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) add(f); };
  $('#picsOk').onclick = () => $('#pics').close();
  const slots = $$('#words input');
  $('#addWords').onclick = () => { slots.forEach((s, i) => { s.value = words[i] || ''; }); $('#words').showModal(); };
  $('#wordsForm').onsubmit = () => { words = slots.map(s => s.value.trim()).filter(Boolean); arrange(); };
  $('#again').onclick = () => { pi = (pi + 1) % plans.length; paint(); };
  $('#savePage').onclick = keep;
}
