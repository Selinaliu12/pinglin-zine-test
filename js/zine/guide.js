// 選嚮導：兩張郵票，選了誰就蓋郵戳
import { S, save } from './store.js';
import { $, $$ } from './util.js';
import { sfx } from './sound.js';
const mark = '<svg class="pm" viewBox="0 0 100 100" aria-hidden="true"><g filter="url(#rough)" fill="none" stroke="#a5432c" stroke-width="3"><circle cx="50" cy="50" r="44" fill="#fbf8f0"/><circle cx="50" cy="50" r="33"/><text x="50" y="56.5" text-anchor="middle" font-size="18" fill="#a5432c" stroke="none">一起走</text></g></svg>';
const card = (id, name, about) => `<div class="wrap ${id}" data-wrap="${id}"><button class="stp" data-g="${id}" aria-label="選${name}，${about}"><img src="img/zine/hand/stamp-${id}.webp" alt=""></button><span class="n">${name}<small>${about}</small></span>${mark}</div>`;
export function renderGuide() {
  $('#guide').innerHTML = `<h2>誰陪你走？</h2><p>兩位走的路一樣。每一站，牠會多講一段自己知道的事。</p>${card('turtle', '龜，講看得見的', '房子、山和溪、以前的日子')}${card('snake', '蛇，講看不見的', '神明、傳說、廟裡的規矩')}<p class="mut">走到一半想換，按右上角的龜或蛇。</p><button class="btn" id="setOut"></button><button class="lk" id="alone">我想自己走</button>`;
  const paint = () => {
    $('#guide').classList.toggle('chosen', S.guide !== 'none');
    $$('[data-wrap]').forEach(w => { const on = w.dataset.wrap === S.guide; w.classList.toggle('on', on); $('button', w).setAttribute('aria-pressed', on); });
    $('#setOut').textContent = S.guide === 'none' ? '先選一位' : '出發'; $('#setOut').disabled = S.guide === 'none';
  };
  $$('[data-g]').forEach(b => { b.onclick = () => { if (S.guide !== b.dataset.g) sfx('stamp'); S.guide = b.dataset.g; save(); paint(); }; });
  $('#setOut').onclick = () => { location.hash = 'map'; };
  $('#alone').onclick = () => { S.guide = 'none'; save(); location.hash = 'map'; };
  paint();
}
