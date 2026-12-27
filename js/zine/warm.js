// 先把這一站的圖抓好：人還在看走法、走路的時候就開始，走到了不用等
import { ROAD } from '../../data/zine-road.js';
import { S } from './store.js';
import { files } from './reveal.js';
let held = new Map(), queue = [], busy = 0; // held 留著圖，換頁時瀏覽器不用再問一次伺服器
const hand = f => `img/zine/hand/${f}.webp`;
const list = (s, from) => {
  const road = (ROAD[s.id]?.meets || []).flatMap(m => [m.img && `road/${m.img}`, m.more && `road/${m.more[0]}`, m.spot && `spot/${m.spot}`]).filter(Boolean).map(f => `img/zine/${f}.webp`);
  const way = [`img/zine/way/${s.way.img}-draw.webp`, `img/zine/way/${s.way.img}.webp`];
  const page = s.pages.map(p => (p.spot ? [`img/zine/spot/${p.spot}.webp`] : p.img ? files(p.img) : []));
  // 從正在看的那一頁往後抓，前面的排最後
  const story = [...page.slice(from), ...page.slice(0, from)].flat();
  const small = [hand('s' + s.art), ...[0, 1, 2].map(n => hand('tape' + n)), ...(S.guide === 'none' ? [] : [hand(S.guide)])];
  return [...new Set(from ? [...small, ...story, ...way] : [...road, ...way, ...small, ...story])];
};
function pump() {
  while (busy < 3 && queue.length) {
    const u = queue.shift(); if (held.has(u)) continue;
    const i = new Image(); busy++; held.set(u, i);
    i.onload = () => { busy--; pump(); };
    i.onerror = () => { busy--; held.delete(u); pump(); }; // 沒抓到就算了，翻到那一頁會再抓
    i.fetchPriority = 'low'; i.src = u; // 讓畫面上正在等的圖先走
  }
}
// 手機開了「省流量」就不先抓
export function warm(s, from = 0) {
  if (navigator.connection?.saveData) return;
  const l = list(s, from), keep = new Set(l);
  held = new Map([...held].filter(([u]) => keep.has(u)));
  queue = l; pump();
}
