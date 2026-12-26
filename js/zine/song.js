// 頁面裡的歌：放的是 YouTube 播放器，沒有下載別人的錄音。按了才連線，離開這一頁就停
import { $$ } from './util.js';
import { flipState } from './flip.js';
const link = s => `<a href="https://www.youtube.com/watch?v=${s.yt}" target="_blank" rel="noopener">改到 YouTube 聽</a>`;
const poster = s => `<button class="play" data-yt="${s.yt}"><i aria-hidden="true"></i><span>${s.say}</span></button>`;
export const song = s => `<div class="song"><div class="tv">${poster(s)}</div><p>${s.cap}。${link(s)}</p></div>`;
export const stopSong = () => $$('.tv iframe').forEach(f => f.replaceWith(f.poster));
document.addEventListener('click', e => {
  const b = e.target.closest?.('.play'); if (!b || flipState.swiped) return;
  const f = document.createElement('iframe'); f.poster = b;
  f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.yt}?autoplay=1&playsinline=1&rel=0`;
  f.title = b.textContent; f.allow = 'autoplay; encrypted-media; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin';
  stopSong(); b.replaceWith(f);
});
