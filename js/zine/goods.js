// 坪林好物：介紹坪林有名的吃的和茶，吃到一樣勾一樣
import { GOODS, KINDS, CHECKED } from '../../data/goods.js';
import { S, save } from './store.js';
import { $, $$, toast } from './util.js';
import { sfx } from './sound.js';
import { day } from './pass.js';
const got = g => S.food[g.id], total = () => GOODS.filter(got).length, find = id => GOODS.find(g => g.id === id);
// 稱號：[至少幾樣, 稱號]
const RANK = [[0, '剛到坪林'], [1, '開胃了'], [4, '坪林小吃貨'], [8, '半個坪林人'], [GOODS.length, '坪林好物全收集']];
const rank = n => RANK.filter(r => n >= r[0]).pop()[1];
const pic = g => `<img src="img/zine/goods/${g.id}.webp" alt="" width="180" height="180">`;
const said = g => (got(g) ? day(got(g)) : `${g.verb}過了`);

function top() {
  const n = total(), next = RANK.find(r => r[0] > n);
  $('#goodTop').innerHTML = `<div class="t"><h2>坪林好物</h2><span>${n} / ${GOODS.length}</span></div><div class="bar" aria-hidden="true">${GOODS.map((_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div><p class="id" role="status"><b>${rank(n)}</b>　${next ? `再 ${next[0] - n} 樣就是「${next[1]}」` : '下次帶朋友再來一次'}</p>`;
}
export function renderGoods() {
  const el = $('#goods');
  el.innerHTML = `<header id="goodTop"></header><p class="say">坪林的茶，除了喝，還能吃。點圖看介紹，吃到一樣就勾一樣。</p>${KINDS.map(k => `<h3>${k.zh}<small>${k.say}</small></h3><ul>${GOODS.filter(g => g.kind === k.id).map(g => `<li class="${got(g) ? 'on' : ''}" data-g="${g.id}"><button class="pk" data-look="${g.id}">${pic(g)}<b>${g.zh}</b><small>${g.one}</small></button><button class="ck" data-ck="${g.id}" role="checkbox" aria-checked="${!!got(g)}" aria-label="${g.zh}，${g.verb}過了"><i></i><span>${said(g)}</span></button></li>`).join('')}</ul>`).join('')}<p class="mut">店家資料查於 ${CHECKED}。小店常會臨時休息，專程去之前先打電話。介紹沒有收店家的錢。</p>`;
  top();
  $$('[data-look]', el).forEach(b => { b.onclick = () => look(find(b.dataset.look)); });
  $$('[data-ck]', el).forEach(b => { b.onclick = () => tick(find(b.dataset.ck)); });
}
function tick(g) {
  const was = rank(total()), on = !got(g);
  if (on) { S.food[g.id] = Date.now(); sfx('stamp'); } else S.food[g.id] = 0;
  save(); top();
  const li = $(`[data-g="${g.id}"]`), b = $('.ck', li);
  li.classList.toggle('on', on); li.classList.toggle('new', on); b.setAttribute('aria-checked', on); $('span', b).textContent = said(g);
  const now = rank(total()); if (on && now !== was) toast(`新稱號：${now}`);
}
const map = (a, n) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`新北市坪林區${a} ${n}`)}`;
function look(g) {
  const d = $('#good');
  d.innerHTML = `${pic(g)}<h2 id="goodT">${g.zh}</h2>${g.text.map(t => `<p>${t}</p>`).join('')}${g.photo ? `<figure><img src="img/zine/goods/${g.photo[0]}.webp" alt=""><figcaption>${g.photo[1]}</figcaption></figure>` : ''}<h3>哪裡有</h3><ul class="shops">${g.where.map(([n, a, w, tel]) => `<li><b>${n}</b>${w ? `<small>${w}</small>` : ''}${a ? `<a href="${map(a, n)}" target="_blank" rel="noopener">${a}</a>` : ''}${tel ? `<a href="tel:${tel.replace(/-/g, '')}">${tel}</a>` : ''}</li>`).join('')}</ul>${g.care ? `<p class="care">${g.care}</p>` : ''}<button class="btn ${got(g) ? 'l' : ''}" id="goodOk">${got(g) ? '取消勾選' : `我${g.verb}到了`}</button><button class="lk" id="goodNo">關起來</button><p class="mut">資料來源：${g.src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join('、')}</p>`;
  $('#goodOk').onclick = () => { d.close(); tick(g); };
  $('#goodNo').onclick = () => d.close();
  d.showModal(); d.scrollTop = 0;
}
