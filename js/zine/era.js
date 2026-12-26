// 背景：站在同一個地方，看三個時代
import { $, $$ } from './util.js';
import { flip, hand, finishFlip, flipState } from './flip.js';
const ERAS = [
  ['1683–1895', 212, '清朝統治', '#34526b', '從中國福建來的人在山裡種大菁，用它把布染成藍色。過溪沒有橋，山丘上還是樹林。後來，茶慢慢取代了藍色。'],
  ['1895–1945', 50, '日本統治', '#a5432c', '清朝打了敗仗，把台灣交給日本。五十年裡，溪上蓋起大橋，山丘上有了日本人拜神的神社，山坡種滿了茶。'],
  ['1945–今天', 81, '中華民國政府', '#3f7a4e', '神社不見了，換成金色的觀音。1987 年下游蓋好水庫，坪林開始替台北守著水。2006 年隧道通車，小鎮安靜下來。'],
];
let at = 0;
const box = () => $('#eraBook');
function draw() {
  const [years, , rule, , text] = ERAS[at];
  box().innerHTML = `<div class="eraP"><div class="eraI"><img src="img/zine/hand/era${at}.webp" alt="${rule}時的坪林，想像圖"><button class="cover" id="skipEra">略過</button><span class="cap">想像圖</span></div><div class="eraT"><h2>${years}</h2><b>${rule}</b><p>${text}</p></div><div class="seg">${ERAS.map((e, i) => `<button data-e="${i}" class="${i === at ? 'on' : ''}" style="flex:${e[1]};--c:${e[3]}" aria-label="${e[0]}，${e[2]}" aria-current="${i === at}"></button>`).join('')}</div><button class="btn" id="eraNext">${at < 2 ? '後來呢？' : '選一個嚮導'}</button></div>`;
  $$('[data-e]', box()).forEach(b => { b.onclick = () => to(+b.dataset.e); });
  $('#skipEra').onclick = leave;
  $('#eraNext').onclick = () => (at < 2 ? to(at + 1) : leave());
}
const leave = () => { if (!flipState.swiped) location.hash = 'guide'; };
function to(i) { if (flipState.swiped) return; finishFlip(); if (i !== at) flip(box(), () => { const d = i; at = d; draw(); }, i > at ? 1 : -1); }
export function open() { at = 0; draw(); ERAS.forEach((_, i) => { new Image().src = `img/zine/hand/era${i}.webp`; }); }
export function init() {
  hand(box(), dir => { const n = at + dir; if (n < 0 || n > 2) return null; return { draw() { at = n; draw(); }, undo() { at = n - dir; draw(); } }; });
}
