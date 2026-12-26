// 拼貼排版：隨機試 900 種排法，照片大、清楚的照片最大、不擠的分數高，留下最好的 8 種
export const CW = 312, CH = 536;
const rnd = s => () => (s = Math.imul(s ^ s >>> 15, 2246822507) + 0x6D2B79F5 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
export function plan(pics, words) {
  const M = 14, T = 52, g = 11, UW = CW - M * 2, UH = CH - T - 16, R = rnd(77 + pics.length * 13 + words.join('').length), out = new Map();
  const hero = pics.length ? pics.reduce((a, b) => (b.sharp > a.sharp ? b : a)) : null, total = pics.length + words.length;
  if (!total) return [];
  const tall = total < 3 ? 400 : 250; // 東西少的時候，照片可以放大一點
  for (let n = 0; n < 900; n++) {
    const it = [...pics.map((p, i) => ({ p, i, a: Math.min(1.7, Math.max(.68, p.a)) })), ...words.map((t, i) => ({ t, i, a: t.length > 14 ? 1.15 : .95 }))].map(x => [R(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    const rows = []; for (let i = 0; i < it.length;) { const k = 1 + Math.floor(R() * 3); rows.push(it.slice(i, i + k)); i += k; }
    if (rows.some(r => r.filter(x => x.t).length > 1 || (r.length === 3 && r.every(x => x.a > 1.2)))) continue;
    const H = rows.map(r => Math.min(r.length === 1 && r[0].t ? 58 : tall, (UW - g * (r.length - 1)) / r.reduce((s, x) => s + x.a, 0)));
    const tot = H.reduce((a, b) => a + b, 0) + g * (rows.length - 1), z = Math.min(1, UH / tot), ex = (UH - tot * z) / (rows.length + 1) * .2, B = [];
    let y = T + (UH - tot * z) / 2 * .8, area = 0, bad = 0, hs = 0;
    rows.forEach((r, j) => {
      const h = H[j] * z, solo = r.length === 1 && !!r[0].t, ws = r.map(x => (solo ? UW : x.a * h)), tw = ws.reduce((a, b) => a + b, 0) + g * (r.length - 1);
      let x = M + (UW - tw) * (solo ? 0 : [0, 1, .5][(j + n) % 3]);
      r.forEach((q, i) => {
        const w = ws[i];
        if (q.p) { area += w * h; if (q.p === hero) hs = w * h; if (Math.min(w, h) < 62) bad += 2; } else if (solo ? h < 40 : w < 84 || h < 74) bad += 3;
        B.push({ ...q, x, y, w, h, solo, r: (R() - .5) * (q.t ? 5 : 6), dy: q.t ? 0 : (R() - .5) * 7 }); x += w + g;
      });
      y += h + g * z + ex;
    });
    const sc = area / (UW * UH) + hs / (UW * UH) * .7 - bad * .5 - Math.abs(tot * z - UH) / UH * .5, key = rows.map(r => r.map(q => (q.t ? 't' : 'p')).join('')).join('/');
    if (!out.has(key) || out.get(key).sc < sc) out.set(key, { sc, B });
  }
  return [...out.values()].sort((a, b) => b.sc - a.sc).slice(0, 8);
}
