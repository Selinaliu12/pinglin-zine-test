// 進度存在這台手機的瀏覽器裡（和舊系統分開存，不會互相影響）
import { STOPS } from '../../data/zine.js';
const KEY = 'pinglin.zine';
const DEF = { cur: 0, at: {}, rd: {}, done: {}, guide: 'none', sound: true, started: false, v: 3 };
// 第 2 版：第 1 站前面多了兩頁介紹，博物館由來搬到前面。舊進度的頁碼往後挪，才會停在原本那一段
export const moved = at => (at?.[0] ? { ...at, 0: at[0] + (at[0] < 12 ? 3 : 2) } : at || {});
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
if (saved.at && !(saved.v >= 2)) saved.at = moved(saved.at);
// 第 3 版：保坪宮改成先看腳、再公布龜和蛇、最後講原因。正看到這一段的人，從「看腳」那頁重新開始
if (saved.at && !(saved.v >= 3) && saved.at[5] >= 4 && saved.at[5] <= 6) saved.at = { ...saved.at, 5: 4 };
saved.v = 3;
export const S = { ...DEF, ...saved };
if (!STOPS[S.cur]) S.cur = 0;
let after = () => {};
export const onSave = f => { after = f; };
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} after(); };
// 重新開始：只留聲音的設定
export const wipe = () => { const { sound } = S; for (const k in S) delete S[k]; Object.assign(S, DEF, { at: {}, rd: {}, done: {}, sound }); save(); };
export const stop = () => STOPS[S.cur];
export const count = () => STOPS.filter(s => S.done[s.id]).length;
