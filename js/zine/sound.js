// 紙聲和蓋章聲，全部用程式合成。打開保坪宮時自動安靜
import { S, stop } from './store.js';
let AC, rubG;
const quiet = () => !S.sound || stop().id === 'p6';
const ac = () => { AC ??= new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); return AC; };
function noise(t, len, f0, f1, q, g, at = .25) {
  const n = AC.sampleRate * len | 0, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); let c = 1;
  for (let i = 0; i < n; i++) { if (Math.random() < .004) c = .35 + Math.random() * 1.3; d[i] = (Math.random() * 2 - 1) * c; }
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), v = AC.createGain();
  s.buffer = b; f.type = 'bandpass'; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(g, t + len * at); v.gain.exponentialRampToValueAtTime(.0001, t + len);
  s.connect(f).connect(v).connect(AC.destination); s.start(t);
}
const KINDS = {
  page: t => { noise(t, .42, 1700, 5200, .7, .16, .4); noise(t + .06, .3, 5200, 2600, 1.1, .07, .3); noise(t + .46, .11, 900, 420, .8, .15, .08); },
  land: t => { noise(t, .12, 900, 380, .8, .16, .08); noise(t, .16, 3600, 2200, 1, .05, .1); },
  lift: t => noise(t, .16, 2400, 5200, 1, .07, .4),
  // 貓叫：兩段音高滑動
  meow: t => { const o = AC.createOscillator(), f = AC.createBiquadFilter(), v = AC.createGain(); o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 2.2; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(820, t + .13); o.frequency.exponentialRampToValueAtTime(430, t + .46); f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(1900, t + .15); f.frequency.exponentialRampToValueAtTime(800, t + .46); v.gain.setValueAtTime(.0001, t); v.gain.exponentialRampToValueAtTime(.09, t + .06); v.gain.exponentialRampToValueAtTime(.0001, t + .48); o.connect(f).connect(v).connect(AC.destination); o.start(t); o.stop(t + .5); },
  pour: t => { noise(t, 1.7, 900, 1700, 1.4, .1, .15); },
  stamp: t => { noise(t, .1, 420, 140, .8, .7, .05); noise(t + .02, .05, 2600, 1400, 1, .12, .1); },
};
export function sfx(k) { if (quiet()) return; try { ac(); KINDS[k](AC.currentTime + .01); } catch {} }
// 手拉得越快，紙的摩擦聲越大；停手就安靜
export function rub(v) {
  if (quiet()) { rubG?.gain.setTargetAtTime(0, AC.currentTime, .03); return; }
  try {
    ac();
    if (!rubG) {
      const n = AC.sampleRate, b = AC.createBuffer(1, n, n), d = b.getChannelData(0); let c = 1;
      for (let i = 0; i < n; i++) { if (Math.random() < .003) c = .3 + Math.random() * 1.4; d[i] = (Math.random() * 2 - 1) * c; }
      const s = AC.createBufferSource(), f = AC.createBiquadFilter(); rubG = AC.createGain();
      s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 3300; f.Q.value = .7; rubG.gain.value = 0;
      s.connect(f).connect(rubG).connect(AC.destination); s.start();
    }
    const t = AC.currentTime; rubG.gain.cancelScheduledValues(t);
    rubG.gain.setTargetAtTime(Math.min(.11, v * .075), t, .03); rubG.gain.setTargetAtTime(0, t + .07, .05);
  } catch {}
}
