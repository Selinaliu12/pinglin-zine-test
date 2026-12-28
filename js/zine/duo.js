// 右上角的龜和蛇：點誰就換誰陪。路線不變。只在逛的時候出現，看坪林誌、店家、護照的時候不出現
import { STOPS } from '../../data/zine.js';
import { S, save } from './store.js';
import { $, $$ } from './util.js';
import { sfx } from './sound.js';
import { pages } from './story.js';
import { flipState } from './flip.js';
const WHO = { turtle: '龜', snake: '蛇' };
const ON = ['map', 'way', 'story', 'next', 'seal'] // 地圖、走路、聽故事、蓋章後；拓印要選龜或蛇，也留著;
export function showDuo(n) {
  const el = $('#duo'); el.hidden = !ON.includes(n); el.dataset.n = n;
  $$('button', el).forEach(b => b.setAttribute('aria-checked', b.dataset.d === S.guide));
}
export function initDuo(redraw) {
  $('#duo').innerHTML = Object.entries(WHO).map(([id, t]) => `<button role="radio" data-d="${id}" aria-label="聽${t}講的故事"><i style="background-image:url(img/zine/hand/${id}.webp)"></i></button>`).join('');
  $$('#duo button').forEach(b => { b.onclick = () => {
    const id = b.dataset.d; if (flipState.busy || S.guide === id) return;
    // 有的站多一頁嚮導說的話，換人以後頁數會變，停在最後兩頁的人要留在同一種頁
    const was = STOPS.map((s, i) => pages(s)[S.at[i]]?.kind);
    S.guide = id;
    was.forEach((k, i) => { if (k !== 'guide' && k !== 'act') return; const P = pages(STOPS[i]), n = P.findIndex(p => p.kind === k); S.at[i] = n < 0 ? P.length - 1 : n; });
    save(); sfx('stamp'); redraw();
  }; });
}
