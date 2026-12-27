// 走路：出發前看走法 → 路上一個一個遇 → 快到了。故事聽完蓋章後，直接接到下一段路
import { doors } from './local.js';
import { SHOPS } from '../../data/shops.js';
import { playCard, shopCard, shopOf, zouCard } from './shop.js';
import { hide } from './kitty.js';
import { START, STOPS } from '../../data/zine.js';
import { ROAD } from '../../data/zine-road.js';
import { BUS, LEGS } from '../../data/zine-legs.js';
import { S, MAIN, count, save, stop } from './store.js';
import { $, toast } from './util.js';
import { photo, watch } from './reveal.js';
import { warm } from './warm.js';
import { closeup, mins, nextStop, pick } from './map.js';
let heard = ''; // 哪一個點的介紹已經打開：看完店家回來、換嚮導，都不用再按一次
import { stamp } from './pass.js';
import { askFirst, MUTE } from './story.js';
const WHO = { turtle: '龜', snake: '蛇' };
// 嚮導本人站在上面，話放在對話框裡。故事裡的嚮導頁也用同一個對話框
const teller = m => (WHO[S.guide] ? `<div class="who"><img src="img/zine/hand/${S.guide}.webp" alt="${WHO[S.guide]}"><button class="lk" id="hear">用聽的</button></div><p class="x bub">${m.text}</p>` : `<div class="lb">${m.name}<button class="lk" id="hear">用聽的</button></div><p class="x">${m.text}</p>`);
const meetsOf = s => ROAD[s.id]?.meets || [];
const far = m => `約 ${Math.max(10, Math.round(m / 10) * 10)} 公尺`;
const shot = m => (m.img ? `<figure class="shot"><img src="img/zine/road/${m.img}.webp" alt="${m.cap}"><figcaption>${m.cap}</figcaption></figure>` : '');
// 坪林誌的文章裡，也收進來的路上遇到的東西
export const roadNotes = s => { const M = meetsOf(s); return M.length ? `<h3>來的路上</h3>${M.map(m => `${shot(m)}<p><b>${m.name}</b><br>${m.text}</p>`).join('')}` : ''; };
export const roadSrc = s => (ROAD[s.id] ? '；路上：' + ROAD[s.id].src : '');

const quiet = () => { try { speechSynthesis.cancel(); } catch {} };
function say(t, b) {
  if (!('speechSynthesis' in window)) { b.hidden = true; return; }
  if (speechSynthesis.speaking) { quiet(); b.textContent = '用聽的'; return; }
  askFirst(() => { const u = new SpeechSynthesisUtterance(t); u.lang = 'zh-TW'; u.rate = .85; const t0 = performance.now(); u.onend = () => { b.textContent = '用聽的'; if (performance.now() - t0 < 300) toast(MUTE); }; u.onerror = e => { b.textContent = '用聽的'; if (!['interrupted', 'canceled'].includes(e.error)) toast(MUTE); }; b.textContent = '停止'; speechSynthesis.speak(u); });
}
const step = () => Math.min(S.rd[stop().id] || 0, meetsOf(stop()).length + 1);
function to(n) { quiet(); S.rd[stop().id] = n; save(); renderWay(); $('.wayIn').focus({ preventScroll: true }); }

// 這一段路的小地圖：一條線、會遇到的點、你走到哪
function trail(s, n, k) {
  const M = meetsOf(s), x = m => m / s.metres * 100, here = k > M.length ? 100 : x(M[k - 1].at);
  return `<div class="trail" role="img" aria-label="這段路 ${s.metres} 公尺，走了${far(here / 100 * s.metres)}"><div class="ln"><i class="gone" style="width:${here}%"></i>${M.map((m, i) => `<i class="dot ${i < k ? 'on' : ''}" style="left:${x(m.at)}%"></i>`).join('')}${S.guide === 'none' ? `<i class="me" style="left:${here}%"></i>` : `<img src="img/zine/hand/${S.guide}.webp" alt="" style="left:${here}%">`}</div><div class="ends"><span>${STOPS[n - 1].short || STOPS[n - 1].zh}</span><span>${s.short || s.zh}</span></div></div>`;
}
const mark = d => `<path class="dr" pathLength="1" d="${d}"/>`;
const arrive = (s, n) => `<div class="pic">${photo('way', s.way.img, 'way' + s.id, s.way.hint)}<img class="t" src="img/zine/hand/tape${n % 3}.webp" alt=""><svg viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#fff" stroke-width="9">${mark(s.way.ring)}${mark(s.way.arrow)}</g><g stroke="#cf3f26" stroke-width="5">${mark(s.way.ring)}${mark(s.way.arrow)}</g></g></svg></div><p class="do">${s.way.say}。<br><span class="hi">${s.way.hint}</span></p>`;

// 這一小段怎麼走：一句是段落，兩句以上編號
const how = t => (t.length > 1 ? `<ol class="go how">${t.map(x => `<li>${x}</li>`).join('')}</ol>` : `<p class="how">${t[0]}</p>`);
const leg = n => `<details class="leg"><summary>看這段路的地圖</summary><div class="close">${closeup(n)}</div></details>`;
const visit = v => (v ? `<div class="visit"><h3>${v.ask}</h3>${v.text.map(t => `<p>${t}</p>`).join('')}<p class="d">${v.src}</p>${v.links.map(([t, u]) => `<a class="gm" href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}</div>` : '');

// 下車後：先認識坪林、帶上一個問題，再走到第 1 站。排成雜誌開頭的樣子
const ticket = b => `<details class="leg bus" name="bus"><summary><b class="${b.k}">${b.name}</b><span>${b.stop}下車<small>走 ${b.m} 公尺到老街，約 ${mins(b.m)} 分鐘（推估）</small></span></summary><div class="close">${closeup(0, BUS[b.k], b.stop)}</div><ol class="go">${b.go.map(t => `<li>${t}</li>`).join('')}</ol></details>`;
function renderStart() {
  const { img, say, q, tail, bus, src } = START;
  $('#way').innerHTML = `<div class="top"><button id="wayBack">‹ 地圖</button><span>下車後</span></div><div class="wayIn open1" tabindex="-1">
<figure class="hero"><img src="img/zine/story/${img.k}.webp" alt="${img.alt}"><h2>坪林</h2></figure>
<p class="by">${img.cap}<a href="${img.page}" target="_blank" rel="noopener">${img.by}</a></p>
${say.map(s => `<section class="fact"><img src="img/zine/spot/${s.spot}.webp" alt=""><div><h3>${s.head}</h3><p>${s.text}</p></div></section>`).join('')}
<section class="ask"><img src="img/zine/story/askBridge.webp" alt="北勢溪上的橋，溪水從橋下流過"><p class="bigq">${q.replace('一直', '<br>一直').replace('，', '，<br>')}</p><p>${tail}</p></section>
<h3>你搭哪一班車來？</h3><p class="d">點你搭的車，看下車後怎麼走。</p>${bus.map(ticket).join('')}<p class="d src">${src}走法是看地圖寫的，和現場不一樣時，以現場的路為準。</p></div><button class="btn" id="toOne">去第 1 站：${STOPS[0].zh}</button>`;
  $('#wayBack').onclick = () => { location.hash = 'map'; };
  $('#toOne').onclick = () => to(1);
}

export function renderWay() {
  warm(stop());
  if (!S.cur && !step()) return renderStart();
  const s = stop(), n = S.cur, M = meetsOf(s), k = step(), m = M[k - 1], end = k > M.length || !M.length;
  const top = (b, r) => `<div class="top"><button id="wayBack">${b}</button><span>${r}</span></div>`;
  let html;
  if (!k || !n) {
    const go = `https://www.google.com/maps/dir/?api=1&destination=${LEGS[n].geo.join(',')}&travelmode=${n ? 'walking' : 'transit'}`;
    html = `${top(n ? '‹ 地圖' : '‹ 下車後', n ? s.extra ? '回程加碼' : `第 ${n} 站 → 第 ${n + 1} 站` : '起點')}<div class="wayIn" tabindex="-1"><h2>${n ? `從${STOPS[n - 1].zh}走到${s.zh}` : `先到${s.zh}`}</h2><div class="d">${s.metres ? `${s.metres} 公尺，約 ${mins(s.metres)} 分鐘（推估）${M.length ? `，路上會遇到 ${M.length} 樣東西` : ''}` : '這裡是起點'}</div><div class="close">${closeup(n)}</div><ol class="go">${s.way.go.map(t => `<li>${t}</li>`).join('')}</ol><a class="gm" href="${go}" target="_blank" rel="noopener">不確定方向？用 Google 地圖帶路</a>${M.length ? '' : `<h3>到了會看到這個</h3>${arrive(s, n)}${visit(s.way.visit)}`}<p class="d">走法是看地圖寫的，和現場不一樣時，以現場的路為準。</p></div>${M.length ? '<button class="btn" id="onRoad">出發</button>' : '<button class="btn" id="arrived">我到了，聽故事</button>'}`;
  } else if (end) {
    html = `${top('‹ 上一個', '快到了')}<div class="wayIn" tabindex="-1">${trail(s, n, k)}<h2>再走${far(s.metres - M.at(-1).at)}，就是${s.zh}</h2>${how([ROAD[s.id].last])}${leg(n)}${arrive(s, n)}${visit(s.way.visit)}</div><button class="btn" id="arrived">我到了，聽故事</button>`;
  } else {
    const d = m.at - (M[k - 2]?.at || 0);
    html = `${top(k > 1 ? '‹ 上一個' : '‹ 走法', `路上 ${k} / ${M.length}`)}<div class="wayIn" tabindex="-1">${trail(s, n, k)}${how(m.go)}<p class="d walk">這一段${far(d)}，走到了停下來，再看手機。</p>${leg(n)}<p class="find">${m.find}</p>${shot(m)}<div class="told ${WHO[S.guide] ? 'by' : ''}" id="told" hidden>${teller(m)}${m.shop ? shopCard(shopOf(m.shop)) : ''}${hide('road', s.id, m.name)}</div></div><button class="btn" id="found">${/[？?]$/.test(m.find) ? '看好了，告訴我' : '找到了'}</button><button class="lk skip" id="skip">沒看到，先聽故事</button>`;
  }
  $('#way').innerHTML = html;
  $('#wayBack').onclick = () => { quiet(); if (k) to(k - 1); else location.hash = 'map'; };
  $('#onRoad')?.addEventListener('click', () => to(1));
  $('#arrived')?.addEventListener('click', () => { quiet(); location.hash = 'story'; });
  const tell = still => {
    heard = s.id + k;
    $('#told').hidden = false; $('#skip').remove(); const b = $('#found'); b.textContent = k < M.length ? '繼續走' : `往${s.zh}走`; b.onclick = () => to(k + 1);
    $('#hear').onclick = e => say(m.text, e.target);
    if (still === true) return;
    const v = $('.wayIn'), a = v.getBoundingClientRect(), r = $('#told').getBoundingClientRect(); if (r.bottom > a.bottom) v.scrollTo({ top: v.scrollTop + r.bottom - a.bottom + 14, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  };
  if (m) { $('#found').onclick = tell; $('#skip').onclick = tell; if (heard === s.id + k) tell(true); }
  watch($('#way'));
}

// 這一站學到什麼，坪林在這裡失去和留下什麼。蓋章後和坪林誌的文章共用
export const learned = s => `<div class="learn"><div class="lb">你現在知道了</div><p class="x">${s.know}</p><dl><dt>失去</dt><dd>${s.lost}</dd><dt>留下</dt><dd>${s.kept}</dd></dl></div>`;

// 這一站附近還有什麼：店家、好玩的、《走水》寫過的
function around(s) {
  const c = [s.id === 'p4' ? playCard('tea', '茶葉占卜', '倒水、搖一搖，看茶葉排成什麼', 'img/zine/goods/tea.webp') : '', s.id === 'p6' ? playCard('seal', '龜蛇印', '把龜或蛇拓下來，收進護照', `img/zine/hand/${S.guide === 'snake' ? 'snake' : 'turtle'}.webp`) : '', ...SHOPS.filter(x => x.next === s.id).map(shopCard), zouCard(s.id)].join('');
  return c ? `<div class="around"><div class="lb">這附近還有</div>${c}</div>` : '';
}

// 蓋完章：這一站結束，接下來往哪裡走、路上有什麼
export function renderNext(fresh) {
  const i = S.cur, s = stop(), n = nextStop();
  if (!S.done[s.id]) { location.replace('#map'); return; }
  const t = STOPS[n], M = t ? meetsOf(t) : [];
  $('#next').innerHTML = `<div class="got ${fresh ? 'new' : ''}">${stamp(s, i)}<p>${s.zh}，走完了</p><small>${s.extra ? '加碼章也有了' : n < 0 ? '六個章都有了' : `有 ${count()} 個章，還有 ${MAIN - count()} 站`}</small></div>${learned(s)}${doors(s.id)}${around(s)}${t ? `<div class="then2"><div class="lb">接下來</div>${n === i + 1 ? `<p class="x">${s.next}</p>` : ''}<h2>走到${t.zh}</h2><p class="d">${t.metres ? `${n - 1 === i ? '' : `從${STOPS[n - 1].zh}出發，`}${t.metres} 公尺，約 ${mins(t.metres)} 分鐘（推估）` : '回到坪林誌的第 1 站'}</p>${M.length ? `<p class="mt">路上會遇到</p><ul>${M.map(m => `<li>${m.name}</li>`).join('')}</ul>` : ''}</div><button class="btn" id="goOn">繼續走</button><div class="two"><button class="lk" id="rest">先休息，看護照</button><button class="lk" id="look">回頭看這一站</button></div>` : `<div class="then2"><div class="lb">下車時的問題</div><p class="bigq">${START.q.replace('，', '，<br>')}</p><p class="x">${START.ans}</p><h2>你走完坪林了</h2>${START.home[s.id] ? `<p class="d">${START.home[s.id]}</p>` : ''}${S.done.p3 ? '' : `<button class="near more" id="toBridge"><img src="img/zine/hand/s3.webp" alt=""><span><small>回程加碼</small><b>舊橋</b><em>走回公車站會經過，多一個故事和一個章</em></span></button>`}<p class="d">回去以前，可以放幾張今天的照片，做一頁自己的坪林。</p></div><button class="btn" id="goOn">做我的那一頁</button><div class="two"><button class="lk" id="rest">看護照</button><button class="lk" id="toWall">貼到分享牆</button><button class="lk" id="look">看走過的紀錄</button></div>`}`;
  $('#goOn').onclick = () => { if (t) { pick(n); S.rd[t.id] = 0; save(); location.hash = 'way'; } else location.hash = 'mine'; };
  $('#toBridge')?.addEventListener('click', () => { const b = STOPS.findIndex(x => x.id === 'p3'); pick(b); S.rd.p3 = 0; save(); location.hash = 'way'; });
  $('#toWall')?.addEventListener('click', () => { location.hash = 'wall'; });
  $('#rest').onclick = () => { location.hash = 'pass'; };
  $('#look').onclick = () => { location.hash = n < 0 ? 'zine' : 'zine-' + s.id; };
}
