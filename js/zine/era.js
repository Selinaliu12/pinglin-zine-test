// 背景：第 0 頁先看台灣歷史分期，後面三頁站在坪林同一個地方，看三個時期
import { $, $$ } from './util.js';
import { flip, hand, finishFlip, flipState } from './flip.js';
// 台灣的時期：[年代, 名稱, 一句話, 顏色, 小圖]。鄭氏時期就是「明鄭」，從荷蘭人 1662 年投降算起
const TIMES = [
  ['1624 以前', '原住民族時期', '原住民族在台灣生活已有數千年。', '#7a6a4f', '<path class="f" d="M7 21 20 7l13 14Z"/><path d="M10 21v12h20V21M17 33v-8h6v8"/>'],
  ['1624–1662', '荷蘭、西班牙時期', '荷蘭統治南部，西班牙一度占領北部。', '#b9772e', '<path d="M20 5v22"/><path class="f" d="M18 8Q6 14 9 24h9ZM22 8q11 5 9 16h-9Z"/><path d="M5 27h30l-5 8H10Z"/>'],
  ['1662–1683', '鄭氏時期', '鄭成功擊退荷蘭，奉明朝為正統，又稱「明鄭時期」。', '#6b4f7a', '<path d="M11 36V5"/><path class="f" d="M11 6h21l-5 8 5 8H11Z"/><path d="M6 36h11"/>'],
  ['1683–1895', '清領時期', '清朝擊敗鄭氏政權，統治台灣 212 年。', '#34526b', '<path d="M4 9q16 3 32 0"/><path class="f" d="M8 10h10v20q-5-3-10 0ZM22 10h10v20q-5-3-10 0Z"/>'],
  ['1895–1945', '日治時期', '清朝於甲午戰爭戰敗，將台灣割讓給日本。', '#a5432c', '<path class="f" d="M4 8q16 4 32 0l-1 5q-15 3-30 0Z"/><path d="M11 14v22M29 14v22M8 21h24"/>'],
  ['1945–今天', '中華民國時期', '日本於二戰戰敗，中華民國政府接管台灣。', '#3f7a4e', '<path class="f" d="M8 17h20v8q0 9-10 9T8 25Z"/><path d="M28 19q7 0 6 5t-7 5M14 12q-3-4 0-7M21 12q-3-4 0-7"/>'],
];
const ERAS = [
  ['1683–1895', 212, '清領時期', '#34526b', '從中國福建來的人在這裡開墾，種一種叫大菁的植物，用葉子做藍色染料來賣。那時候溪上還沒有橋。後來大家改種茶，坪林才變成產茶的地方。'],
  ['1895–1945', 50, '日治時期', '#a5432c', '清朝打了敗仗，把台灣交給日本。五十年裡，溪上蓋起大橋，山丘上有了日本人拜神的神社，山坡種滿了茶。'],
  ['1945–今天', 81, '中華民國時期', '#3f7a4e', '神社不見了，換成金色的觀音。1987 年下游蓋好水庫，坪林開始替台北守著水。以前從台北開車去宜蘭，大家會停在坪林休息。2006 年雪山隧道通車，車子直接開過去，街上的客人就少了很多。'],
];
const LAST = ERAS.length;
let at = 0;
const box = () => $('#eraBook');
// 下方時間軸：第一格是台灣的時期（1624–1683，59 年），後面三格的寬度照年數
const seg = () => `<div class="seg">${[['台灣的時期', 59, '', '#6b4f7a'], ...ERAS].map((e, i) => `<button data-e="${i}" class="${i === at ? 'on' : ''}" style="flex:${e[1]};--c:${e[3]}" aria-label="${i ? `${e[0]}，${e[2]}` : e[0]}" aria-current="${i === at}"></button>`).join('')}</div>`;
const first = () => `<div class="eraP"><button class="cover" id="skipEra">略過</button><div class="words tw"><h2>台灣歷史分期</h2><ol class="times">${TIMES.map(([y, n, s, c, d]) => `<li style="--c:${c}"><svg viewBox="0 0 40 40" aria-hidden="true">${d}</svg><div><b>${n}</b><span>${y}</span><p>${s}</p></div></li>`).join('')}</ol></div>${seg()}<button class="btn" id="eraNext">看坪林的變化</button></div>`;
function page() {
  const [years, , rule, , text] = ERAS[at - 1];
  return `<div class="eraP"><div class="eraI"><img src="img/zine/hand/era${at - 1}.webp" alt="${rule}的坪林，想像圖"><button class="cover" id="skipEra">略過</button><span class="cap">想像圖</span></div><div class="eraT"><h2>${years}</h2><b>${rule}的坪林</b><p>${text}</p></div>${seg()}<button class="btn" id="eraNext">${at < LAST ? '後來呢？' : '選你想聽的故事'}</button></div>`;
}
function draw() {
  box().innerHTML = at ? page() : first();
  $$('[data-e]', box()).forEach(b => { b.onclick = () => to(+b.dataset.e); });
  $('#skipEra').onclick = leave;
  $('#eraNext').onclick = () => (at < LAST ? to(at + 1) : leave());
}
const leave = () => { if (!flipState.swiped) location.hash = 'guide'; };
function to(i) { if (flipState.swiped) return; finishFlip(); if (i !== at) flip(box(), () => { const d = i; at = d; draw(); }, i > at ? 1 : -1); }
export function open() { at = 0; draw(); ERAS.forEach((_, i) => { new Image().src = `img/zine/hand/era${i}.webp`; }); }
export function init() {
  hand(box(), dir => { const n = at + dir; if (n < 0 || n > LAST) return null; return { draw() { at = n; draw(); }, undo() { at = n - dir; draw(); } }; });
}
