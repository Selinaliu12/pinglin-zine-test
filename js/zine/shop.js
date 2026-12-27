// 路上的店、《走水》：小卡片和整頁文章。文章放在坪林誌裡，由 zine.js 翻頁
import { SHOPS, SHOP_CHECKED, ZOU } from '../../data/shops.js';
import { STOPS } from '../../data/zine.js';
import { S } from './store.js';
import { inShop, realPhoto } from './kitty.js';
export const shopOf = id => SHOPS.find(x => x.id === id);
export const isExtra = id => id === ZOU.id || !!shopOf(id); // 坪林誌裡，不是七站的那幾篇
export const EXTRA = [...SHOPS.map(x => x.id), ZOU.id];
export const art = x => `img/zine/shop/${x.img}.${x.img === 'soap' ? 'svg' : 'webp'}`;
const link = ([t, u]) => (u ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : t);
// 走到附近時跳出來的小卡
export const shopCard = x => `<a class="near" href="#zine-${x.id}"><img src="${art(x)}" alt=""><span><small>${x.kind}</small><b>${x.name}</b><em>${x.brief}</em></span></a>`;
export const zouCard = stop => ZOU.issues.filter(i => i.stop === stop).map(i => `<a class="near zou" href="#zine-${ZOU.id}"><img src="img/zine/shop/zoushui.svg" alt=""><span><small>地方誌</small><b>《走水》第${i.no}期</b><em>坪林的年輕人，也寫過這裡</em></span></a>`).join('');
export const playCard = (hash, name, say, img) => `<a class="near play1" href="#${hash}"><img src="${img}" alt=""><span><small>好玩的</small><b>${name}</b><em>${say}</em></span></a>`;

export function shopPage(id, back) {
  const x = shopOf(id), [addr, time, tel] = x.where;
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`坪林 ${x.id === 'paper' ? addr + ' 糊紙店' : x.name + ' ' + addr}`)}`;
  return `<div class="scr art shopA" tabindex="0"><div class="top"><button id="toToc">‹ ${back}</button></div>
<figure class="cov"><img src="${art(x)}" alt="${x.cap}"><figcaption>${x.cap}</figcaption></figure><p class="kd">${x.kind}</p><h2>${x.title.replace('，', '，<br>')}</h2><p class="when">${x.name}　${x.at}</p>
${x.story.map(([h, t]) => `<h3>${h}</h3><p>${t}</p>`).join('')}${x.real ? realPhoto() : ''}
${x.play ? `<a class="gate" href="#tea"><b>${x.play}</b><span>${x.pitch}</span><i>來玩一次</i></a>` : ''}
<h3>${x.id === 'paper' ? '他們做的東西' : '可以帶走什麼'}</h3><ul class="gds">${x.goods.map(([n, t]) => `<li><b>${n}</b><span>${t}</span></li>`).join('')}</ul>${inShop(id)}
<div class="info"><h3>${x.id === 'paper' ? '經過的時候' : '去之前看一下'}</h3><dl><dt>在哪</dt><dd>${addr}</dd><dt>${x.id === 'paper' ? '提醒' : '時間'}</dt><dd>${time}</dd>${tel ? `<dt>電話</dt><dd><a href="tel:${tel.replace(/\D/g, '')}">${tel}</a></dd>` : ''}</dl>${x.id === 'paper' ? '' : `<a class="gm" href="${map}" target="_blank" rel="noopener">用 Google 地圖找這家店</a>`}</div>
<p class="src">${x.sure ? '' : '這一頁依公開資料整理，還沒有請店家看過。'}資料查於 ${SHOP_CHECKED}，介紹沒有收店家的錢。來源：${x.src.map(link).join('、')}</p></div>`;
}
export function zouPage(back) {
  const zh = id => STOPS.find(s => s.id === id).zh;
  return `<div class="scr art shopA" tabindex="0"><div class="top"><button id="toToc">‹ ${back}</button></div>
<div class="zouC"><img src="img/zine/shop/zoushui.svg" alt="示意插圖，不是《走水》的封面"><div><p class="kd">坪林的地方誌</p><h2>${ZOU.title}</h2></div></div>${ZOU.intro.map(t => `<p>${t}</p>`).join('')}
<h3>四期寫了什麼</h3><p class="when">走過對得上的那一站，就會打開下面的介紹。</p><ol class="iss">${ZOU.issues.map(i => { const on = S.done[i.stop]; return `<li class="${on ? 'on' : ''}"><b>第${i.no}期</b><div><strong>${i.about}</strong>${on ? `<p>${i.more}</p>` : `<p class="blur" aria-hidden="true">${'走水流過山谷和茶園的那些日子'.repeat(3)}</p><small>走過${zh(i.stop)}就會打開</small>`}</div></li>`; }).join('')}</ol>
<div class="info"><h3>想買一本</h3><p>${ZOU.where}</p><a class="gm" href="${ZOU.src.at(-1)[1]}" target="_blank" rel="noopener">看他們的粉絲專頁</a></div>
<p class="src">${ZOU.note}來源：${ZOU.src.map(link).join('、')}</p></div>`;
}
