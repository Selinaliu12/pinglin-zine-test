// 護照：七個章
import { STOPS } from '../../data/zine.js';
import { S, count, save } from './store.js';
import { $, $$ } from './util.js';
import { pick } from './map.js';
const TILT = [-7, 5, -3, 4, -5, 6, -2];
export const day = t => { const d = new Date(t); return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`; };
export const stamp = (s, i) => `<svg viewBox="0 0 100 100" style="rotate:${TILT[i]}deg" aria-hidden="true"><g fill="none" stroke="${s.stamp.color}" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round">${s.stamp.frame}${s.stamp.pic}</g><text x="50" y="${s.stamp.y}" text-anchor="middle" font-size="${s.stamp.text.length > 4 ? 10.5 : 16}" fill="${s.stamp.color}">${s.stamp.text}</text></svg>`;
export function renderPass() {
  const n = count(), who = { turtle: '同行的是龜', snake: '同行的是蛇', none: '自己走' }[S.guide];
  const next = STOPS.findIndex(s => !S.done[s.id]);
  $('#pass').innerHTML = `<div class="t"><h2>坪林護照</h2><span>${n} / 7</span><button class="lk" id="toSet">設定</button></div><p class="id">${who}。${n === 7 ? '七站都走完了' : n ? `還有 ${7 - n} 個章` : '聽完一站，蓋第一個章'}</p><div class="sts">${STOPS.map((s, i) => `<button class="${S.done[s.id] ? 'on' : ''}" data-s="${i}" aria-label="${s.zh}，${S.done[s.id] ? '已蓋章' : '還沒去'}">${stamp(s, i)}<span>${S.done[s.id] ? day(S.done[s.id]) : '還沒去'}</span></button>`).join('')}</div>${next >= 0 ? `<button class="btn" id="goNext">${n ? `去下一站：${STOPS[next].zh}` : `去第一站：${STOPS[next].zh}`}</button>` : ''}${n ? `<button class="btn ${next >= 0 ? 'l' : ''}" id="goZine">看走過的紀錄</button>` : ''}`;
  $$('[data-s]').forEach(b => { b.onclick = () => { pick(+b.dataset.s); location.hash = 'map'; }; });
  $('#toSet').onclick = () => { location.hash = 'set'; };
  $('#goNext')?.addEventListener('click', () => { pick(next); location.hash = 'way'; });
  $('#goZine')?.addEventListener('click', () => { location.hash = 'zine'; });
}
export function stampNow(id) { if (S.done[id]) return false; S.done[id] = Date.now(); save(); return true; }
