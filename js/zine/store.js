// 進度存在這台手機的瀏覽器裡（和舊系統分開存，不會互相影響）
import { STOPS } from '../../data/zine.js';
const KEY = 'pinglin.zine';
const DEF = { cur: 0, at: {}, rd: {}, done: {}, food: {}, cats: {}, play: {}, guide: 'none', sound: true, started: false, v: 6 };
// 頁碼搬家：zine.js 調過頁序的站，把看到一半的人帶回那一段的第一頁。[站, 從, 到]：停在「從」到「到」之間的人，回到「從」
// 第 2 版：第 1 站前面多了兩頁介紹，博物館由來搬到前面。頁碼往後挪，才會停在原本那一段
// 第 3 版：保坪宮改成先看腳、再公布龜和蛇、最後講原因
// 第 4 版：老街「各拜各的神」移到「換成了茶」後面；舊橋「老照片」移到兩頁大蛇後面；保坪宮「紅龜粿」移到「不只一個版本」後面
const BACK = { 3: [[5, 4, 6]], 4: [[3, 4, 7], [2, 8, 10], [5, 9, 13]] };
// 第 5 版：改成從老街開始走。at 和 cur 用站的順序記，舊的順序要換成新的
const ORDER = [4, 5, 6, 0, 1, 2, 3]; // 舊的第幾個 → 新的第幾個
export const movedCur = (cur, v = 1) => (v >= 5 ? cur : ORDER[cur] ?? 0);
// v 是存檔時的版本；沒有版本的是最舊的進度
export const moved = (at, v = 1) => {
  const a = { ...at };
  if (!(v >= 2) && a[0]) a[0] += a[0] < 12 ? 3 : 2;
  for (const k in BACK) if (!(v >= k)) for (const [i, from, to] of BACK[k]) if (a[i] >= from && a[i] <= to) a[i] = from;
  return v >= 5 ? a : Object.fromEntries(Object.entries(a).filter(([i]) => i in ORDER).map(([i, n]) => [ORDER[i], n]));
};
// 第 6 版：老街多了「養過豬」一頁，觀音台拿掉最後一頁，往觀魚步道的路上少了一個點。這裡用新的順序記
const six = z => {
  const n = id => STOPS.findIndex(s => s.id === id), pig = STOPS[n('p4')].pages.findIndex(p => p.spot === 'pig') + 1, end = STOPS[n('p7')].pages.length;
  if (z.at?.[n('p4')] >= pig) z.at[n('p4')]++;
  if (z.at?.[n('p7')] > end) z.at[n('p7')]--;
  if (z.rd?.p2 > 1) z.rd.p2--;
};
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
if (!(saved.v >= 5)) {
  if (saved.at) saved.at = moved(saved.at, saved.v);
  // 走到一半的人留在原本那一站；路上的東西換過，從這段路的開頭走。還沒走的人從老街開始
  const began = Object.values(saved.at || {}).some(n => n > 0) || Object.keys(saved.done || {}).length || Object.values(saved.rd || {}).some(n => n > 0);
  saved.cur = began ? movedCur(saved.cur, saved.v) : 0; saved.rd = {};
}
if (!(saved.v >= 6)) six(saved);
saved.v = 6;
export const S = { ...DEF, ...saved };
S.cats = { ...S.cats }; S.play = { ...S.play };
S.food = { ...S.food }; // 好物清單：東西和勾選的時間，0 是取消勾選
if (!STOPS[S.cur]) S.cur = 0;
let after = () => {};
export const onSave = f => { after = f; };
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} after(); };
// 重新開始：只留聲音的設定
export const wipe = () => { const { sound } = S; for (const k in S) delete S[k]; Object.assign(S, DEF, { at: {}, rd: {}, done: {}, food: {}, cats: {}, play: {}, sound }); save(); };
export const stop = () => STOPS[S.cur];
export const MAIN = STOPS.length; // 七站
export const count = () => STOPS.filter(s => S.done[s.id]).length;
