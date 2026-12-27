// 設定：嚮導、聲音、護照碼、重新開始、照片與地圖來源
import { S, count, save, wipe } from './store.js';
import { $, toast } from './util.js';
import { sfx } from './sound.js';
import { LOCAL } from '../../data/local.js';
const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const head = (id, back, t) => `<div class="top"><button id="${id}">‹ ${back}</button><span>${t}</span></div>`;

export function renderSet() {
  const who = { turtle: '龜', snake: '蛇', none: '自己走' }[S.guide];
  $('#set').innerHTML = `${head('setBack', '護照', '設定')}
<section class="row"><div><h3>嚮導</h3><p>${who}</p></div><button class="lk" id="swap">看嚮導介紹</button></section>
<section class="row"><div><h3>聲音</h3><p>翻頁和蓋章的聲音。到保坪宮會自動安靜。</p></div><button class="sw" id="snd" role="switch" aria-checked="${S.sound}" aria-label="翻頁和蓋章的聲音">${S.sound ? '開' : '關'}</button></section>
<section class="row"><div><h3>重新開始</h3><p>清掉這台手機上的章、好物清單和貓貓冊，從第一站再走一次。</p></div><button class="lk" id="again0">重新開始</button></section>
<section class="row"><div><h3>照片與地圖來源</h3><p>誰拍的、用什麼授權。</p></div><button class="lk" id="toCred">看來源</button></section>`;
  $('#setBack').onclick = () => { location.hash = 'pass'; };
  $('#swap').onclick = () => { location.hash = 'guide'; };
  $('#toCred').onclick = () => { location.hash = 'credits'; };
  $('#snd').onclick = e => { S.sound = !S.sound; save(); e.target.setAttribute('aria-checked', S.sound); e.target.textContent = S.sound ? '開' : '關'; sfx('page'); };
  $('#again0').onclick = () => {
    $('#restartSay').textContent = `這台手機上的 ${count()} 個章、好物清單和貓貓冊會清掉，找不回來。`;
    $('#restart').showModal();
  };
  $('#restartNo').onclick = () => $('#restart').close();
  $('#restartYes').onclick = e => { e.target.disabled = true; wipe(); location.replace(location.pathname); };
}
const LIC = { 'CC0': 'publicdomain/zero/1.0', 'CC BY 2.0': 'licenses/by/2.0', 'CC BY 3.0': 'licenses/by/3.0', 'CC BY 4.0': 'licenses/by/4.0', 'CC BY-SA 3.0': 'licenses/by-sa/3.0', 'CC BY-SA 4.0': 'licenses/by-sa/4.0', 'CC BY-NC 3.0 TW': 'licenses/by-nc/3.0/tw' };
const link = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`;
let data = null;
// 在地人說用到的、別人拍的照片
const localPics = () => { const p = LOCAL.flatMap(e => e.pages).filter(x => x.credit?.type === 'licensed'); return p.length ? `<section><h3>在地人說</h3><ul>${p.map(x => `<li><img src="img/zine/local/${esc(x.img)}.webp" alt="" loading="lazy"><span>${link(x.credit.page, x.credit.title)}<small>${esc(x.credit.artist)}，${esc(x.credit.license)}</small></span></li>`).join('')}</ul></section>` : ''; };
export async function renderCredits() {
  const el = $('#credits'), top = head('credBack', '設定', '來源'), back = () => { $('#credBack').onclick = () => { location.hash = 'set'; }; };
  el.innerHTML = top + '<p>正在打開。</p>'; back();
  try { data ??= await fetch('data/zine-credits.json').then(r => { if (!r.ok) throw 0; return r.json(); }); } catch { el.innerHTML = top + '<p>來源沒有載入，連上網路再打開一次。</p>'; return back(); }
  el.innerHTML = `${top}<section><h3>地圖</h3><p>道路和建築：© ${link('https://www.openstreetmap.org/copyright', 'OpenStreetMap contributors')}（ODbL）。山的高低：${link('https://registry.opendata.aws/terrain-tiles/', 'AWS Terrain Tiles')}。底圖重新畫過。</p></section>
<section><h3>我們拍的</h3><p>${data.team} 張，2026 年 11 月 30 日在坪林拍的。人物和街景插畫也是我們做的。</p></section>
<section><h3>別人拍的</h3><p>大多來自維基共享資源，老照片來自國家文化記憶庫，都有裁切和縮小。標「有手繪」的，我們照著照片另外畫了一張；原照片是 CC BY-SA 的，那張手繪也用同樣的授權分享。</p></section>
${data.stops.filter(s => s.photos.length).map(s => `<section><h3>${s.no ? s.no + '　' : ''}${s.zh}</h3><ul>${s.photos.map(p => `<li><img src="img/zine/${esc(p.k)}.webp" alt="" loading="lazy"><span>${link(p.page, p.title)}<small>${esc(p.artist)}，${link('https://creativecommons.org/' + LIC[p.license] + '/', p.license)}${p.drawn ? '，有手繪' : ''}</small></span></li>`).join('')}</ul></section>`).join('')}
${localPics()}
<section><h3>相褒歌</h3><p>${link('https://www.youtube.com/watch?v=tah1tu1SjuU', '坪林王菊英女士演唱相褒歌')}，2016 年 10 月 12 日，teldapblog 上傳。我們只放 YouTube 的播放器，沒有另存錄音。按下播放才會連到 YouTube。</p></section>
<section><h3>字體</h3><p>${link('https://github.com/ButTaiwan/iansui', '芫荽')}，SIL Open Font License 1.1。</p></section>`;
  back();
}
