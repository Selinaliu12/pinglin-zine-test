// 進度存在這台手機的瀏覽器裡（和舊系統分開存，不會互相影響）
import { STOPS } from '../../data/zine.js';
const KEY = 'pinglin.zine';
const DEF = { cur: 0, at: {}, rd: {}, done: {}, food: {}, guide: 'none', sound: true, started: false, v: 4 };
// 頁碼搬家：zine.js 調過頁序的站，把看到一半的人帶回那一段的第一頁。[站, 從, 到]：停在「從」到「到」之間的人，回到「從」
// 第 2 版：第 1 站前面多了兩頁介紹，博物館由來搬到前面。頁碼往後挪，才會停在原本那一段
// 第 3 版：保坪宮改成先看腳、再公布龜和蛇、最後講原因
// 第 4 版：老街「各拜各的神」移到「換成了茶」後面；舊橋「老照片」移到兩頁大蛇後面；保坪宮「紅龜粿」移到「不只一個版本」後面
const BACK = { 3: [[5, 4, 6]], 4: [[3, 4, 7], [2, 8, 10], [5, 9, 13]] };
// v 是存檔時的版本；沒有版本的是最舊的進度
export const moved = (at, v = 1) => {
  const a = { ...at };
  if (!(v >= 2) && a[0]) a[0] += a[0] < 12 ? 3 : 2;
  for (const k in BACK) if (!(v >= k)) for (const [i, from, to] of BACK[k]) if (a[i] >= from && a[i] <= to) a[i] = from;
  return a;
};
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
if (saved.at) saved.at = moved(saved.at, saved.v);
saved.v = 4;
export const S = { ...DEF, ...saved };
S.food = { ...S.food }; // 好物清單：東西和勾選的時間，0 是取消勾選
if (!STOPS[S.cur]) S.cur = 0;
let after = () => {};
export const onSave = f => { after = f; };
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} after(); };
// 重新開始：只留聲音的設定
export const wipe = () => { const { sound } = S; for (const k in S) delete S[k]; Object.assign(S, DEF, { at: {}, rd: {}, done: {}, food: {}, sound }); save(); };
export const stop = () => STOPS[S.cur];
export const count = () => STOPS.filter(s => S.done[s.id]).length;
