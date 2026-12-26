// 開場：左右滑一整條街，點人物聽一句話，找到整晚沒睡的人
import { $ } from './util.js';
import { pick } from './map.js';
// 每個人在街景圖上的位置（圖是 1500 × 815）：[左, 上, 寬, 高, 稱呼, 說的話]
const PEOPLE = {
  sleepy: [494, 653, 56, 122, '做茶的人', '找到了。我每隔一個多小時就要起來搖一次葉子，一整晚沒睡。'],
  boots: [50, 655, 56, 122, '穿雨鞋的人', '我要上山清水管。昨天下大雨，我家又沒水了。'],
  tourist: [174, 671, 56, 122, '拍照的旅客', '我以為這裡從以前就種茶，結果不是。'],
  carrier: [298, 623, 84, 164, '扛竹篩的人', '借過一下，這個有二、三十公斤，我要扛過橋。'],
  ama: [658, 665, 82, 122, '賣粿的阿嬤', '我很早就睡了。要不要吃一塊鼠麴粿？'],
  pray: [856, 649, 56, 122, '來拜拜的人', '我在跟神明講一件事，等我一下。'],
  kid: [986, 671, 56, 122, '提燈籠的小孩', '今天元宵節，我可以晚一點睡。'],
  bike: [1072, 683, 100, 122, '騎車的人', '那座山丘上，以前不是觀音。'],
  actor: [1170, 533, 56, 122, '演戲的人', '台下沒有人？沒關係，我不是演給你看的。'],
  cat: [186, 393, 48, 70, '貓', '（牠也沒睡，可是你要找的是人。）'],
  dog: [552, 777, 80, 36, '狗', '（睡得很熟，不是牠。）'],
};
const toMap = () => { location.hash = 'map'; }, toEra = () => { location.hash = 'era'; };

function foot() {
  $('#say').innerHTML = '<p>跟著地圖走 7 站，每站聽一個故事、蓋一個章。</p><button class="btn" data-to="era">先看 2 分鐘的背景</button><button class="btn l" data-to="map">直接看地圖</button>';
  $('[data-to=era]').onclick = toEra;
  $('[data-to=map]').onclick = toMap;
}
function say(id) {
  const [, , , , name, words] = PEOPLE[id], found = id === 'sleepy';
  $('#say').innerHTML = `<b>${name}</b><p>${words}</p><button class="btn ${found ? '' : 'l'}">${found ? '聽他的那一晚' : '再找找'}</button>`;
  $('#say .btn').onclick = () => { foot(); if (found) { pick(0); toEra(); } };
}

$('#people').innerHTML = Object.entries(PEOPLE).map(([id, [x, y, w, h, name]]) =>
  `<button data-who="${id}" aria-label="${name}" style="left:${x / 15}%;top:${y / 8.15}%;width:${w / 15}%;height:${h / 8.15}%"></button>`).join('');

// 電腦上可以用滑鼠拖著看；拖過的那一下不算點人
const st = $('#street'); let drag = null, moved = 0;
st.addEventListener('pointerdown', e => { moved = 0; if (e.pointerType === 'mouse') drag = [e.clientX, st.scrollLeft]; });
addEventListener('pointermove', e => { if (!drag) return; moved = Math.max(moved, Math.abs(e.clientX - drag[0])); st.scrollLeft = drag[1] - (e.clientX - drag[0]); });
addEventListener('pointerup', () => { drag = null; });
document.querySelectorAll('[data-who]').forEach(b => { b.onclick = () => { if (moved <= 6) say(b.dataset.who); }; });

export function init() { foot(); st.scrollLeft = $('#people').offsetWidth * .19; }
