// 首頁：每次打開都從這裡開始。左右滑一整條街，點人物聽一句話，找到整晚沒睡的人
import { START, STOPS } from '../../data/zine.js';
import { S, count, stop } from './store.js';
import { $, $$ } from './util.js';
import { nextStop, pick } from './map.js';
import { meet } from './kitty.js';
// 每個人在街景圖上的位置（圖是 1500 × 815）
// at 是腳底 [x, y]；hit 是點得到的範圍、box 是動作圖的範圍 [左, 上, 寬, 高]，都從腳底算起。box 要和 tools/make_people.py 一樣
// sec 是一輪動作幾秒；go 是 [走幾格, 來回一趟幾秒]
const PEOPLE = {
  cat: { at: [214, 439], hit: [-34, -52, 60, 78], box: [-38, -46, 58, 74], sec: 2.8, name: '貓', words: '（牠也沒睡，可是你要找的是人。）' },
  boots: { at: [76, 773], hit: [-28, -118, 58, 122], box: [-38, -128, 74, 136], sec: 1.3, name: '穿雨鞋的人', words: '我要上山清水管。昨天下大雨，我家又沒水了。' },
  tourist: { at: [200, 789], hit: [-28, -118, 58, 122], box: [-34, -124, 78, 132], sec: 3.6, name: '拍照的旅客', words: '我以為這裡從以前就種茶，結果不是。' },
  carrier: { at: [312, 783], hit: [-42, -160, 84, 164], box: [-54, -172, 108, 180], sec: 1.2, go: [120, 11], name: '扛竹篩的人', words: '借過一下，這個有二、三十公斤，我要扛過橋。' },
  sleepy: { at: [520, 771], hit: [-32, -118, 60, 122], box: [-50, -124, 82, 132], sec: 2.4, name: '做茶的人', words: '找到了。我每隔一個多小時就要起來搖一次葉子，一整晚沒睡。' },
  ama: { at: [684, 783], hit: [-26, -118, 90, 122], box: [-34, -124, 122, 132], sec: 1.5, name: '賣粿的阿嬤', words: '我很早就睡了。要不要吃一塊鼠麴粿？' },
  pray: { at: [882, 767], hit: [-28, -118, 58, 122], box: [-32, -146, 72, 154], sec: 3.2, name: '來拜拜的人', words: '我在跟神明講一件事，等我一下。' },
  kid: { at: [968, 789], hit: [-26, -100, 70, 104], box: [-26, -100, 74, 108], sec: 1.1, go: [84, 9], name: '提燈籠的小孩', words: '今天元宵節，我可以晚一點睡。' },
  actor: { at: [1196, 651], hit: [-34, -118, 68, 122], box: [-50, -134, 100, 140], sec: 2.6, name: '演戲的人', words: '台下沒有人？沒關係，我不是演給你看的。' },
  bike: { at: [846, 801], hit: [-48, -118, 100, 122], box: [-56, -122, 112, 130], sec: 1.3, go: [350, 17], name: '騎車的人', words: '那座山丘上，以前不是觀音。' },
  dog: { at: [590, 805], hit: [-42, -32, 84, 40], box: [-42, -54, 102, 62], sec: 3.6, name: '狗', words: '（睡得很熟，不是牠。）' },
};
const toEra = () => { location.hash = 'era'; };
// 走過一段的人：故事看到一半，或已經蓋過章
const going = () => count() > 0 || Object.values(S.at).some(n => n > 0) || Object.values(S.rd).some(n => n > 0);

function foot() {
  $$('.talk').forEach(b => b.classList.remove('talk')); $('#words').hidden = true; $('.home .hd').classList.remove('hush'); $('#say').style.minHeight = '';
  if (!going()) {
    $('#say').innerHTML = '<p>跟著地圖走 6 站，每站聽一個故事、蓋一個章。</p><button class="btn">先看 2 分鐘的背景</button>';
    $('#say .btn').onclick = toEra; return;
  }
  const all = nextStop() < 0 && (S.done[stop().id] || !stop().extra), i = S.done[stop().id] ? nextStop() : S.cur, s = STOPS[i];
  $('#say').innerHTML = `<p>${all ? '六站都走完了。走過的故事，都收在坪林誌裡。' : s.extra ? `上次走到加碼站，${s.zh}。` : `上次走到第 ${s.no} 站，${s.zh}。`}</p><div class="two"><button class="btn l" id="reEra">2 分鐘看背景</button><button class="btn" id="goNow">${all ? '翻開坪林誌' : '接著走'}</button></div>`;
  $('#reEra').onclick = toEra;
  $('#goNow').onclick = () => { if (all) { location.hash = 'zine'; return; } pick(i); location.hash = S.at[i] > 0 ? 'story' : 'way'; };
}
// 話出現在那個人頭上；頭上放不下就放腳邊
function say(id) {
  const again = $(`[data-who=${id}]`).classList.contains('talk'), found = id === 'sleepy';
  foot(); if (again) return; // 再點一次就收起來
  const { name, words } = PEOPLE[id], who = $(`[data-who=${id}]`), v = $('#words');
  who.classList.add('talk'); // 說話的時候先停下來
  v.innerHTML = `<b>${name}</b><p>${words}</p>`; v.hidden = false;
  const s = $('#street').getBoundingClientRect(), p = $('#people').getBoundingClientRect(), w = who.getBoundingClientRect();
  const mid = w.left + w.width / 2, x = Math.max(s.left + 10, Math.min(mid - v.offsetWidth / 2, s.right - 10 - v.offsetWidth));
  const up = w.top - v.offsetHeight - 14, hit = up < $('.home .hd').getBoundingClientRect().bottom, low = hit && w.bottom + 14 + v.offsetHeight < s.bottom;
  $('.home .hd').classList.toggle('hush', hit && !low); // 小手機放不下，標題下面那兩行先讓開
  v.classList.toggle('low', low);
  v.style.left = x - p.left + 'px'; v.style.top = (low ? w.bottom + 14 : up) - p.top + 'px';
  v.style.setProperty('--tail', Math.max(14, Math.min(mid - x - 8, v.offsetWidth - 34)) + 'px');
  if (id === 'cat') setTimeout(() => meet('roof'), 700);
  if (!found) return;
  const old = going();
  $('#say').style.minHeight = $('#say').offsetHeight + 'px'; // 街景才不會忽然變大
  $('#say').innerHTML = '<p>找到了，就是他。為什麼不能睡，走到茶業博物館就知道。</p><button class="btn">先看 2 分鐘的背景</button>';
  $('#say .btn').onclick = () => { foot(); if (!old) pick(0); toEra(); };
}

const pc = (n, of) => (n / of * 100).toFixed(3) + '%';
$('#people').innerHTML = `<img class="cl" src="img/zine/home/cloud.webp" alt="">${Object.entries(PEOPLE).map(([id, { at: [x, y], hit: [a, b, w, h], box: [p, q, m, n], sec, go, name }]) =>
  `<button data-who="${id}" class="${go ? 'go' : ''}" aria-label="${name}" style="left:${pc(x + a, 1500)};top:${pc(y + b, 815)};width:${pc(w, 1500)};height:${pc(h, 815)};transform-origin:${pc(-a, w)} 50%;${go ? `--d:${pc(go[0], w)};--g:${go[1]}s` : ''}"><i style="left:${pc(p - a, w)};top:${pc(q - b, h)};width:${pc(m, w)};height:${pc(n, h)};background-image:url(img/zine/home/${id}.webp);--s:${sec}s"></i></button>`).join('')}<div class="bub" id="words" role="status" hidden></div>`;

// 電腦上可以用滑鼠拖著看；拖過的那一下不算點人
const st = $('#street'); let drag = null, moved = 0;
st.addEventListener('pointerdown', e => { moved = 0; if (e.pointerType === 'mouse') drag = [e.clientX, st.scrollLeft]; });
addEventListener('pointermove', e => { if (!drag) return; moved = Math.max(moved, Math.abs(e.clientX - drag[0])); st.scrollLeft = drag[1] - (e.clientX - drag[0]); });
addEventListener('pointerup', () => { drag = null; });
$$('[data-who]').forEach(b => { b.onclick = () => { if (moved <= 6) say(b.dataset.who); }; });

// 還沒出發的人，下一頁就是「坪林」：首頁自己的圖都到了，再先抓那一頁的圖。手機開了「省流量」就不先抓
let held = [];
function ahead() {
  if (S.cur || navigator.connection?.saveData) return;
  held = [`story/${START.img.k}`, ...START.say.map(s => 'spot/' + s.spot), 'story/askBridge'].map(f => { const i = new Image(); i.fetchPriority = 'low'; i.src = `img/zine/${f}.webp`; return i; });
}
if (document.readyState === 'complete') ahead(); else addEventListener('load', ahead, { once: true });

export const open = foot;
export function init() { foot(); st.scrollLeft = $('#people').offsetWidth * .19; }
