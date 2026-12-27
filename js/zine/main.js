// 坪林誌：畫面切換。每個畫面對應網址後面的 #名稱，手機的「返回」就能回上一個畫面
import { S, save, stop } from './store.js';
import { $, $$ } from './util.js';
import { finishFlip, flipState } from './flip.js';
import { sfx } from './sound.js';
import * as home from './home.js';
import { nextStop, pick, renderMap } from './map.js';
import { renderNext, renderWay } from './road.js';
import * as story from './story.js';
import { renderPass, stampNow } from './pass.js';
import * as era from './era.js';
import { renderGuide } from './guide.js';
import * as zine from './zine.js';
import * as mine from './mine.js';
import * as wall from './wall.js';
import { renderGoods } from './goods.js';
import * as local from './local.js';
import { renderSet, renderCredits } from './set.js';
// 手寫字型最後才抓，不擋畫面
document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Iansui&display=swap' }));
let fresh = null, homeReady = false;
const DRAW = {
  home() { if (!homeReady) { homeReady = true; home.init(); } },
  era: era.open,
  guide: renderGuide,
  zine: zine.open,
  map: renderMap,
  way: renderWay,
  mine: mine.open,
  wall: wall.open,
  goods: renderGoods,
  local: local.open,
  set: renderSet,
  credits: renderCredits,
  story() { story.open(stamped); },
  next() { renderNext(fresh); if (fresh) setTimeout(() => sfx('stamp'), 250); fresh = null; },
  pass: renderPass,
};
function stamped() { const id = stop().id; if (stampNow(id)) fresh = id; location.hash = 'next'; }
function show() {
  let [n, sub] = location.hash.slice(1).split('-'); if (!DRAW[n]) n = 'home';
  finishFlip(); story.stopReading(); local.hushLocal(); $$('dialog[open]').forEach(d => d.close());
  $$('.screen').forEach(s => s.classList.toggle('on', s.id === 's-' + n));
  const tabs = ['map', 'pass', 'zine', 'goods', 'wall'].includes(n); $('#tabs').classList.toggle('on', tabs);
  $$('[data-tab]').forEach(b => b.setAttribute('aria-current', b.dataset.tab === n ? 'page' : 'false'));
  if (!['home', 'mine', 'set', 'credits', 'local'].includes(n) && (!S.started || S.last !== n)) { S.started = true; S.last = n; save(); }
  DRAW[n](n === 'pass' ? undefined : sub);
}
// 剛蓋完章就按「地圖」，要看到的是下一站，不是走過的那一站
const goOn = () => { if (S.done[stop().id] && nextStop() >= 0) pick(nextStop()); };
$$('[data-tab]').forEach(b => { b.onclick = () => { if (b.dataset.tab === 'map' && location.hash !== '#map') goOn(); location.hash = b.dataset.tab; }; });
$('#cover').onclick = () => { location.hash = 'home'; };
story.init(); era.init(); zine.init(); mine.init(); wall.init(); local.init();
addEventListener('hashchange', show);
// 第二次打開，直接回到上次的地方
if (!location.hash && S.started && S.last) { if (S.last === 'map') goOn(); history.replaceState(null, '', '#' + S.last); }
show();
