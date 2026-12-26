export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const io = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
export const out = t => 1 - (1 - t) ** 3;
// 在 ms 毫秒內把 0 → 1 逐格交給 f；回傳一個可以中途停掉的函式
export function tween(ms, f, end) {
  const t0 = performance.now(); let on = true;
  const k = n => { if (!on) return; const t = Math.min(1, (n - t0) / ms); f(Math.max(0, t)); if (t < 1) requestAnimationFrame(k); else { on = false; end?.(); } };
  requestAnimationFrame(k);
  return () => { on = false; };
}
let timer;
export function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => e.classList.remove('on'), 2000); }
