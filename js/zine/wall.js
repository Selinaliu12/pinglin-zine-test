// 分享牆：白邊照片用紙膠帶貼成兩欄，底下是手寫的話。可以看大家貼的，也可以回顧自己貼的
import { STOPS } from '../../data/zine.js';
import { stop } from './store.js';
import { $, $$, toast } from './util.js';
import { sfx } from './sound.js';
import { day, stamp } from './pass.js';
import { read } from './mine.js';
import { add, del, list, report, share, shared } from './wallstore.js';
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
// 牆還很空的時候，先放幾張我們自己拍的，標明是範例
const DEMO = [
  { id: 'd1', img: 'img/zine/story/ownMeal.webp', text: '走累了，先吃飯。', place: 'p4' },
  { id: 'd2', img: 'img/zine/road/dog.webp', text: '牠完全不理我們。', place: 'p6' },
  { id: 'd3', img: 'img/zine/story/ourStreet.webp', text: '老街三分鐘就能走完，慢慢走比較好玩。', place: 'p4' },
  { id: 'd4', img: 'img/zine/road/bird.webp', text: '找到拿茶匙的鳥了！', place: 'p7' },
].map(c => ({ ...c, demo: true, name: '坪林誌', created: 0 }));
const PAGE = 16;
let cards = [], shown = PAGE, pic = null, picUrl = '', busy = false, tab = 'wall', place = '', job = 0;
const where = c => STOPS.find(s => s.id === c.place)?.zh || '坪林';
const sign = c => (c.demo ? '範例' : [c.name, day(c.created)].filter(Boolean).join('，'));
// 同一張照片每次打開都歪同樣的角度、用同一種膠帶
const seed = c => [...String(c.id)].reduce((n, k) => (n * 31 + k.charCodeAt(0)) % 997, 7);
const piece = (c, i) => { const n = seed(c); return `<button class="pola n${n % 4}" data-c="${i}" style="--r:${((n % 7) - 3) * .5}deg" aria-label="打開這張：${esc(c.text)}"><img class="tp" src="img/zine/hand/tape${n % 3}.webp" alt=""><img class="ph" src="${esc(c.img)}" alt=""><span class="say2">${esc(c.text)}</span><span class="by2"><img src="img/zine/badge/${esc(STOPS.some(s => s.id === c.place) ? c.place : 'p4')}.webp" alt=""><small>${esc(where(c))}<br>${esc(sign(c))}</small></span>${c.mine && c.pub === false && tab === 'mine' ? '<em>只有我看得到</em>' : ''}</button>`; };
const visible = () => cards.filter(c => !place || c.place === place);
// 兩欄，下一張貼到比較短的那一欄。先等照片讀到大小再排，才不會貼上去以後又跳動
async function paint() {
  const me = ++job, el = $('#board'), all = visible(), L = all.slice(0, shown);
  const size = await Promise.all(L.map(c => (c.ratio ? c.ratio : Promise.race([new Promise(ok => { const i = new Image(); i.onload = () => ok(c.ratio = Math.max(.7, Math.min(1.5, i.naturalWidth / i.naturalHeight))); i.onerror = () => ok(1); i.src = c.img; }), new Promise(ok => setTimeout(ok, 2500, 1))]))));
  if (me !== job) return;
  const H = [0, 26], col = ['', '']; // 右邊那欄低一點，兩欄才不會整齊得像表格
  L.forEach((c, i) => { const k = H[0] <= H[1] ? 0 : 1; col[k] += piece(c, i); H[k] += 170 / size[i] + 92 + Math.ceil(c.text.length / 8) * 26; });
  el.innerHTML = L.length ? `<div>${col[0]}</div><div>${col[1]}</div>` : `<div class="none"><img src="img/zine/hand/${tab === 'mine' ? 'turtle' : 'snake'}.webp" alt=""><p>${place ? '這一站還沒有人貼。' : '你還沒貼過照片。'}</p><small>${tab === 'mine' ? '貼過的會收在這裡，不公開的也在。' : '你可以貼第一張。'}</small></div>`;
  $('#wallMore').hidden = all.length <= shown;
  $$('[data-c]', el).forEach(b => { b.onclick = () => look(L[+b.dataset.c]); $('.ph', b).style.aspectRatio = size[+b.dataset.c]; });
}
function chips() {
  $('#wChips').innerHTML = [['', '全部'], ...STOPS.map(s => [s.id, s.short || s.zh])].map(([id, t]) => `<button aria-pressed="${id === place}" data-p="${id}">${t}</button>`).join('');
  $$('#wChips button').forEach(b => { b.onclick = () => { place = b.dataset.p; shown = PAGE; $$('#wChips button').forEach(o => o.setAttribute('aria-pressed', o === b)); paint(); }; });
  $('#wAll').setAttribute('aria-selected', tab === 'wall'); $('#wMine').setAttribute('aria-selected', tab === 'mine');
}
async function load() {
  let bad = false; const t = tab, got = await list(t).catch(() => { bad = true; return []; }); if (t !== tab) return;
  cards = got; const real = cards.length; if (t === 'wall' && real < 3) cards = [...cards, ...DEMO];
  $('#wallNote').textContent = bad ? '現在讀不到照片，等一下再打開。' : !shared ? '測試版：你貼的照片只在這支手機上，別人還看不到。' : t === 'mine' ? (real ? `你貼了 ${real} 張` : '') : real ? `${real} 張照片` : '還沒有人貼，你可以當第一個。';
  await paint();
}
function look(c) {
  const i = Math.max(0, STOPS.findIndex(s => s.id === c.place)), d = $('#card');
  d.innerHTML = `<div class="front"><img src="${esc(c.img)}" alt="${esc(c.name || '旅人')}在${esc(where(c))}拍的照片"></div><div class="post"><div class="msg"><p>${esc(c.text)}</p></div><div class="adr">${stamp(STOPS[i], i)}<p>${esc(where(c))}</p><p>${esc(c.demo ? '範例' : day(c.created))}</p><p>${esc(c.name || '一位旅人')}</p></div></div><button class="btn" id="cardOk">放回牆上</button>${c.demo ? '' : c.mine ? `<button class="lk" id="cardPub">${c.pub === false ? '也讓大家看到' : '改成只有我看得到'}</button><button class="lk" id="cardDel">拿下這張</button>` : report ? '<button class="lk" id="cardRep">這張不適合，請幫忙檢查</button>' : ''}`;
  $('#cardOk').onclick = () => d.close();
  $('#cardPub')?.addEventListener('click', async e => { e.target.disabled = true; try { await share(c.id, c.pub === false); d.close(); toast(c.pub === false ? '貼到大家的牆上了' : '收起來了，只有你看得到'); load(); } catch { e.target.disabled = false; toast('沒有成功，等一下再試'); } });
  // 刪掉就回不來，要按兩次
  $('#cardDel')?.addEventListener('click', async e => {
    const b = e.target; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '拿下後就找不回來，確定拿下'; return; }
    b.disabled = true; try { await del(c.id); d.close(); toast('拿下來了'); load(); } catch { b.disabled = false; toast('沒有成功，等一下再試'); }
  });
  $('#cardRep')?.addEventListener('click', async e => { e.target.disabled = true; try { await report(c.id); e.target.textContent = '收到了，謝謝你'; } catch { e.target.disabled = false; toast('沒有送出，等一下再試'); } });
  d.showModal(); d.scrollTop = 0;
}

// 重新畫一次照片：縮小，順便去掉照片裡藏的拍攝位置。太長或太寬才裁，盡量不切到人
function shrink(p) {
  const im = p.im, a = Math.max(.75, Math.min(4 / 3, p.a)), w = Math.min(im.width, im.height * a), h = w / a, k = Math.min(1, 1100 / Math.max(w, h));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) }), at = (f, full, part) => Math.max(0, Math.min(full - part, f * full - part / 2));
  c.getContext('2d').drawImage(im, at(p.fx, im.width, w), at(p.fy, im.height, h), w, h, 0, 0, c.width, c.height);
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .86));
}
const ready = () => { $('#pinOk').disabled = busy || !pic || !$('#pinText').value.trim() || !$('#pinYes').checked; };
async function choose(f) {
  if (!f) return;
  const p = await read(f), b = p && await shrink(p);
  if (!b) { toast('這張打不開，換 JPG 試試'); return; }
  pic = b; URL.revokeObjectURL(picUrl); picUrl = URL.createObjectURL(b);
  $('#pinPic').innerHTML = `<img src="${picUrl}" alt="選好的照片，按一下可以換">`; ready();
}
function write() {
  pic = null; $('#pinForm').reset(); $('#pinPic').innerHTML = '<span>＋<br>放一張照片</span>'; $('#pinPlace').value = stop().id; $('#pinErr').textContent = '';
  ready(); $('#pin').showModal();
}
async function post(e) {
  e.preventDefault(); if (busy || $('#pinOk').disabled) return;
  busy = true; ready(); $('#pinOk').textContent = '正在貼'; $('#pinErr').textContent = '';
  try {
    const r = await add(pic, { text: $('#pinText').value.trim(), name: $('#pinName').value.trim(), place: $('#pinPlace').value, pub: $('#pinPub').checked });
    $('#pin').close(); sfx('stamp'); toast(r.later ? '現在沒有網路，連上後會自動貼' : '貼好了'); if (!$('#pinPub').checked) tab = 'mine'; place = ''; chips(); await load(); $('.wall').scrollTop = 0; $('.pola')?.classList.add('new');
  } catch (x) { $('#pinErr').textContent = x?.status ? x.message + '。' : '沒有貼成功，照片還在，等一下再按一次。'; }
  busy = false; $('#pinOk').textContent = '貼上去'; ready();
}
export function open() { shown = PAGE; place = ''; chips(); load(); }
export function init() {
  $('#pinPlace').innerHTML = STOPS.map(s => `<option value="${s.id}">${s.short || s.zh}</option>`).join('');
  $('#pinSay').textContent = shared ? '不勾「也讓大家看到」，就只收在「我貼的」。照片裡的拍攝位置會先拿掉。' : '這是測試版，照片只會留在這支手機上，不會上傳。';
  $('#wallMore').onclick = () => { shown += PAGE; paint(); };
  for (const [b, t] of [['#wAll', 'wall'], ['#wMine', 'mine']]) $(b).onclick = () => { if (tab !== t) { tab = t; open(); } };
  $('#pinNew').onclick = write; $('#pinPic').onclick = () => $('#pinFile').click(); $('#pinNo').onclick = () => $('#pin').close();
  $('#pinFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; choose(f); };
  $('#pinForm').oninput = ready; $('#pinForm').onsubmit = post;
}
