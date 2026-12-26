// 分享牆：像雜誌跨頁，大家的照片錯落排著，旁邊是手寫的話。點開是照片和明信片
import { STOPS } from '../../data/zine.js';
import { stop } from './store.js';
import { $, $$, toast } from './util.js';
import { sfx } from './sound.js';
import { day, stamp } from './pass.js';
import { read } from './mine.js';
import { add, del, list, report, shared } from './wallstore.js';
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
// 牆還很空的時候，先放幾張我們自己拍的，標明是範例
const DEMO = [
  { id: 'd1', img: 'img/zine/story/ownMeal.webp', text: '走累了，先吃飯。', place: 'p4' },
  { id: 'd2', img: 'img/zine/road/dog.webp', text: '牠完全不理我們。', place: 'p6' },
  { id: 'd3', img: 'img/zine/story/ourStreet.webp', text: '老街三分鐘就能走完，慢慢走比較好玩。', place: 'p4' },
  { id: 'd4', img: 'img/zine/road/bird.webp', text: '找到拿茶匙的鳥了！', place: 'p7' },
].map(c => ({ ...c, demo: true, name: '坪林誌', created: 0 }));
const PAGE = 16;
let cards = [], shown = PAGE, pic = null, picUrl = '', busy = false;
const where = c => STOPS.find(s => s.id === c.place)?.zh || '坪林';
const sign = c => (c.demo ? '範例' : [c.name, day(c.created)].filter(Boolean).join('，'));
const piece = (c, i) => `<button class="shotB" data-c="${i}" aria-label="打開這張：${esc(c.text)}"><img src="${esc(c.img)}" alt=""></button><div class="shotN" data-n="${i}"><p>${esc(c.text)}</p><small>${esc(where(c))}　${esc(sign(c))}</small></div>`;

// 像雜誌跨頁：照片有大有小、邊角相疊，手寫的話放在旁邊的留白。先量每段字多高再排，字不會被照片蓋到
// 四張一輪，下一輪左右對調。p 是照片 [左邊, 寬]，n 是文字 [左邊, 寬]，都是佔整面牆寬的比例
const SPREAD = [{ p: [0, .6], n: [.65, .35] }, { p: [.55, .45], n: [.02, .47] }, { p: [.16, .84], n: [.46, .54] }, { p: [0, .4], n: [.46, .54] }];
function arrange() {
  const el = $('#board'), W = el.clientWidth; if (!W) return;
  let photo = 0, words = 0, all = 0; // 上一張照片的底、上一段字的底、目前所有東西的底
  $$('.shotB', el).forEach((b, i) => {
    const k = i % 4, flip = Math.floor(i / 4) % 2, { p, n } = SPREAD[k], im = $('img', b), note = $(`[data-n="${i}"]`, el);
    const a = im.naturalWidth ? Math.max(.7, Math.min(1.5, im.naturalWidth / im.naturalHeight)) : .75, w = p[1] * W, h = Math.min(w / a, k === 2 ? 330 : 270);
    const left = ([x, ww]) => (flip ? 1 - x - ww : x) * W;
    note.style.width = n[1] * W + 'px'; note.style.left = left(n) + 'px'; const nh = note.offsetHeight;
    // 第 2 張和第 4 張往上壓住前一張的角，但不能碰到前一段字
    const y = !i ? 0 : k === 1 ? Math.max(photo - 34, words + 16) : k === 3 ? photo - 30 : all + 34;
    const ny = k === 0 ? y + Math.max(6, h - nh - 40) : k === 1 ? Math.max(y + 10, photo + 16) : k === 2 ? y + h + 14 : Math.max(words + 22, y + 44);
    Object.assign(b.style, { left: left(p) + 'px', top: y + 'px', width: w + 'px', height: h + 'px', zIndex: k % 2 ? 2 : 1 }); note.style.top = ny + 'px';
    photo = y + h; words = ny + nh; all = Math.max(all, photo, words);
  });
  el.style.height = all + 'px';
}
function paint() {
  const el = $('#board');
  el.innerHTML = cards.slice(0, shown).map(piece).join(''); $('#wallMore').hidden = cards.length <= shown;
  $$('[data-c]', el).forEach(b => { b.onclick = () => look(cards[+b.dataset.c]); });
  $$('[data-n]', el).forEach(b => { b.onclick = () => look(cards[+b.dataset.n]); });
  $$('img', el).forEach(im => { im.onload = arrange; });
  arrange(); document.fonts.ready.then(arrange);
}
async function load() {
  let bad = false;
  try { cards = await list(); } catch { cards = []; bad = true; }
  const real = cards.length; if (real < 3) cards = [...cards, ...DEMO];
  paint();
  $('#wallNote').textContent = bad ? '現在讀不到大家的照片，等一下再打開。' : shared ? (real ? `${real} 張照片` : '還沒有人貼，你可以當第一個。') : '測試版：你貼的照片只在這支手機上，別人還看不到。';
}
function look(c) {
  const i = Math.max(0, STOPS.findIndex(s => s.id === c.place)), d = $('#card');
  d.innerHTML = `<div class="front"><img src="${esc(c.img)}" alt="${esc(c.name || '旅人')}在${esc(where(c))}拍的照片"></div><div class="post"><div class="msg"><p>${esc(c.text)}</p></div><div class="adr">${stamp(STOPS[i], i)}<p>${esc(where(c))}</p><p>${esc(c.demo ? '範例' : day(c.created))}</p><p>${esc(c.name || '一位旅人')}</p></div></div><button class="btn" id="cardOk">放回牆上</button>${c.demo ? '' : c.mine ? '<button class="lk" id="cardDel">拿下這張</button>' : report ? '<button class="lk" id="cardRep">這張不適合，請幫忙檢查</button>' : ''}`;
  $('#cardOk').onclick = () => d.close();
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
    const r = await add(pic, { text: $('#pinText').value.trim(), name: $('#pinName').value.trim(), place: $('#pinPlace').value });
    $('#pin').close(); sfx('stamp'); toast(r.later ? '現在沒有網路，連上後會自動貼' : '貼好了'); await load(); $('.wall').scrollTop = 0; $('.shotB')?.classList.add('new');
  } catch (x) { $('#pinErr').textContent = x?.status ? x.message + '。' : '沒有貼成功，照片還在，等一下再按一次。'; }
  busy = false; $('#pinOk').textContent = '貼上去'; ready();
}
export function open() { shown = PAGE; load(); }
export function init() {
  $('#pinPlace').innerHTML = STOPS.map(s => `<option value="${s.id}">${s.zh}</option>`).join('');
  $('#pinSay').textContent = shared ? '貼上去以後，打開坪林誌的人都看得到。照片裡的拍攝位置會先拿掉。' : '這是測試版，照片只會留在這支手機上，不會上傳。';
  $('#wallMore').onclick = () => { shown += PAGE; paint(); };
  addEventListener('resize', arrange);
  $('#pinNew').onclick = write; $('#pinPic').onclick = () => $('#pinFile').click(); $('#pinNo').onclick = () => $('#pin').close();
  $('#pinFile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; choose(f); };
  $('#pinForm').oninput = ready; $('#pinForm').onsubmit = post;
}
