// 효과음과 배경음악. 실제 악기 녹음(VSCO 2 CE, VCSL / CC0)으로 만든 파일을 틀고, 효과음 파일을 못 받으면 핸드폰이 바로 소리를 만든다.
// 배경음악은 모두 저작권이 끝난 옛 곡을 새로 편곡한 것.
(function (root) {
const Snd = { fx: true, bgm: false };
const MV = .5;
let C = null, out, musicBus, fxBus, noiseBuf, song = null, want = '', timer = null;

function build(ctx) {
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.connect(ctx.destination);
  out = ctx.createGain(); out.gain.value = 1.9; out.connect(comp);
  musicBus = ctx.createGain(); musicBus.gain.value = MV; musicBus.connect(out);
  fxBus = ctx.createGain(); fxBus.gain.value = .9; fxBus.connect(out);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
Snd.unlock = () => {
  if (!C) { const A = root.AudioContext || root.webkitAudioContext; if (!A) return; C = new A(); build(C) }
  if (C.state !== 'running') C.resume().catch(() => {});
  sprite(); if (Snd.bgm && want && !song) Snd.music(want);
};
const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const hz = n => { const m = /^([a-g])(#|b)?(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12) };
function tone(bus, f, t, dur, vol, type = 'sine', to) {
  const o = C.createOscillator(), g = C.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(bus); o.start(t); o.stop(t + dur + .02);
}
function noise(bus, t, dur, vol, freq, q = 1, type = 'bandpass', to) {
  const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = noiseBuf;
  b.type = type; b.frequency.setValueAtTime(freq, t); b.Q.value = q; if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(b).connect(g).connect(bus); s.start(t, Math.random() * .4); s.stop(t + dur + .02);
}
const INST = {
  bell(b, f, t, d, v) { tone(b, f, t, Math.max(.5, d * 1.6), v, 'sine'); tone(b, f * 3, t, .25, v * .3, 'sine'); tone(b, f * 5.4, t, .1, v * .12, 'sine') },
  pluck(b, f, t, d, v) { tone(b, f, t, Math.max(.35, d * 1.2), v, 'triangle'); tone(b, f * 2, t, .16, v * .35, 'triangle'); noise(b, t, .02, v * .3, 2500) },
  bass(b, f, t, d, v) { tone(b, f, t, Math.max(.22, d * .8), v, 'triangle') },
  brass(b, f, t, d, v) { tone(b, f, t, Math.max(.12, d * .85), v * .5, 'sawtooth'); tone(b, f, t, Math.max(.14, d), v * .6, 'triangle') }
};
const DRUM = {
  k(b, t, v) { tone(b, 130, t, .28, v, 'sine', 48); noise(b, t, .03, v * .3, 300) },          // 쿵
  t(b, t, v) { tone(b, 420, t, .09, v * .45, 'triangle', 260); noise(b, t, .07, v * .6, 1900, 1.5) }, // 덕
  h(b, t, v) { noise(b, t, .05, v * .35, 7000, 1) },                                             // 방울
  s(b, t, v) { noise(b, t, .09, v * .5, 3200, .8) }
};

/* ---------- 효과음 ---------- */
const slap = (t, v = 1) => { noise(fxBus, t, .05, .9 * v, 2600, .7); noise(fxBus, t, .025, .6 * v, 6500, .7); tone(fxBus, 210, t, .07, .55 * v, 'triangle', 90) };
const clink = (t, v = 1) => { for (const f of [3100, 4650, 6200]) tone(fxBus, f * (1 + Math.random() * .04), t, .09, .16 * v, 'sine'); noise(fxBus, t, .015, .25 * v, 5200, 2) };
const run = (notes, gap, inst, v, t) => notes.split(' ').forEach((n, i) => INST[inst](fxBus, hz(n), t + i * gap, gap * 1.6, v));
const FX = {
  tap: t => tone(fxBus, 620, t, .07, .5, 'triangle', 420),
  join: t => run('g5 c6 e6', .09, 'bell', .3, t),
  start: t => run('c5 e5 g5 c6', .08, 'bell', .32, t),
  deal: (t, n = 1) => { for (let i = 0; i < n; i++) { noise(fxBus, t + i * .16, .1, .28, 1200, .6, 'bandpass', 4200); slap(t + i * .16 + .09, .7) } },
  flip: t => { noise(fxBus, t, .07, .25, 1500, .7, 'bandpass', 5000); slap(t + .05, 1) },
  chip: (t, n = 3) => { for (let i = 0; i < n; i++) clink(t + i * .055 + Math.random() * .015, 1) },
  allin: t => { for (let i = 0; i < 14; i++) clink(t + i * .045, 1); tone(fxBus, 90, t, .7, .6, 'triangle', 45) },
  check: t => { tone(fxBus, 190, t, .08, .6, 'triangle', 120); tone(fxBus, 190, t + .13, .08, .6, 'triangle', 120) },
  fold: t => { noise(fxBus, t, .25, .9, 2600, .6, 'bandpass', 500); tone(fxBus, 240, t + .05, .25, .6, 'triangle', 110) },
  turn: t => run('e6 a6', .12, 'bell', .4, t),
  pop: t => tone(fxBus, 480, t, .12, .9, 'sine', 980),
  next: t => run('g5 d5', .09, 'pluck', .35, t),
  tick: t => { tone(fxBus, 1500, t, .05, .6, 'square'); noise(fxBus, t, .03, .8, 4000) },
  reveal: t => { for (let i = 0; i < 12; i++) DRUM.s(fxBus, t + i * .055, .2 + i * .03); DRUM.k(fxBus, t + .68, .4); run('c5 f#5', .001, 'brass', .24, t + .68) },
  redo: t => { run('a5 f5 d5 a5 d6', .1, 'pluck', .4, t); slap(t + .55) },
  horn: t => { const s = 'g4 c5 e5 g5 g5 e5 g5'.split(' '), d = [.12, .12, .12, .22, .12, .12, .4]; let x = t; s.forEach((n, i) => { INST.brass(fxBus, hz(n), x, d[i], .45); x += d[i] }) },
  hoof: t => { [0, .09, .2].forEach((x, i) => { tone(fxBus, 330 - i * 50, t + x, .07, .7, 'triangle', 170); noise(fxBus, t + x, .04, .6, 900, 2) }) },
  rip: t => { noise(fxBus, t, .2, .9, 1400, .5, 'bandpass', 6000); for (let i = 0; i < 6; i++) noise(fxBus, t + i * .03, .02, .6, 3500 + i * 400, 1) },
  bomb: t => { tone(fxBus, 120, t, .7, .55, 'triangle', 34); noise(fxBus, t, .6, .8, 900, .4, 'lowpass', 90) },
  step: (t, n = 0) => { const f = 900 - 500 * n; tone(fxBus, f, t, .16, .4, 'triangle', f * .8); tone(fxBus, f * .8, t + .14, .14, .3, 'triangle', f * .66) },
  box: t => { for (let i = 0; i < 14; i++) tone(fxBus, 500 * 1.1 ** i, t + i * .045, .12, .16, 'sine'); run('c6 e6 g6 c7', .05, 'bell', .28, t + .65) },
  win: t => { run('c5 e5 g5 c6 g5 c6', .11, 'brass', .42, t); run('e6 g6 c7', .09, 'bell', .28, t + .66); for (let i = 0; i < 8; i++) clink(t + .7 + i * .06, .9) },
  lose: t => { [['e4', 0], ['eb4', .25], ['d4', .5], ['c#4', .75]].forEach(([n, d], i) => tone(fxBus, hz(n), t + d, i === 3 ? .8 : .28, .4, 'triangle', i === 3 ? hz('a3') : 0)) },
  yut: t => { noise(fxBus, t, .5, .3, 700, .6, 'bandpass', 2600); [.98, 1.02, 1.07, 1.1, 1.2, 1.29].forEach((x, i) => { tone(fxBus, 900 - i * 60, t + x, .06, .8, 'triangle', 480); noise(fxBus, t + x, .035, .8, 2200, 2) }) },
  hop: (t, n = 1) => { for (let i = 0; i < n; i++) { tone(fxBus, 420 + i * 40, t + (i + 1) * .33 - .04, .09, .6, 'triangle', 760 + i * 50); noise(fxBus, t + (i + 1) * .33, .03, .35, 1600, 2) } },
  peg: t => { tone(fxBus, 1150, t, .035, .5, 'square', 700); noise(fxBus, t, .02, .6, 3200, 2) },
  tock: (t, n = 0) => { tone(fxBus, 700 + n * 260, t, .05, .5 + n * .08, 'square', 500); noise(fxBus, t, .025, .7, 3000 + n * 700, 1.5) },
  drum: t => { for (let x = 0, i = 0; x < 2.55; x += .058 - x * .009, i++) { const v = .12 + x / 2.55 * .5; noise(fxBus, t + x, .07, v, 1700, .8); tone(fxBus, 175, t + x, .05, v * .7, 'triangle', 120) } noise(fxBus, t + 2.64, 1.1, .8, 6500, .4, 'highpass'); DRUM.k(fxBus, t + 2.64, 1) },
  note: (t, n = 0) => INST.bell(fxBus, hz('a4 a4 g4 g4 a4 g4 g4 e4 g4 a4 a4 g4'.split(' ')[n % 12]), t, .22, .5),
  foot: (t, n = 0) => { tone(fxBus, n % 2 ? 300 : 260, t, .05, .5, 'triangle', 130); noise(fxBus, t, .035, .3, 1400, 1) },
  halt: t => { run('d5 g#4 d4', .001, 'brass', .5, t); tone(fxBus, 85, t, .55, .7, 'triangle', 45); noise(fxBus, t, .12, .8, 1500, .5) },
  draw: t => run('g5 g5', .16, 'pluck', .35, t)
};
Snd.names = Object.keys(FX);
/* ---------- 실제 소리 파일 ---------- */
const AT = {"slap": [0.3, 0.47], "swish": [0.85, 0.47], "chip0": [1.4, 0.55], "chip1": [2.03, 0.55], "chip2": [2.66, 0.55], "chip3": [3.29, 0.55], "knock": [3.92, 0.5], "fold": [4.5, 0.7], "rip": [5.28, 0.6], "snow": [5.96, 0.45], "hoof": [6.49, 0.45], "bomb": [7.02, 2.45], "tap": [9.55, 0.25], "join": [9.88, 1.4], "start": [11.3599, 1.8], "turn": [13.2399, 1.3], "pop": [14.6199, 0.5], "next": [15.1999, 0.6], "tick": [15.8799, 0.3], "peg": [16.2599, 0.12], "reveal": [16.4599, 2.2], "redo": [18.7399, 1.2], "horn": [20.0199, 2.2], "allin": [22.2999, 1.8], "box": [24.1799, 2.2], "win": [26.4599, 3.2], "lose": [29.7399, 2.0], "yut": [31.8199, 1.9], "hop": [33.7999, 0.35], "tock": [34.2299, 0.3], "drum": [34.6099, 4.2], "n_a4": [38.8899, 0.9], "n_g4": [39.8699, 0.9], "n_e4": [40.8499, 0.9], "halt": [41.8299, 1.4], "draw": [43.3099, 0.8], "step": [44.1899, 0.3]};
let spr = null, sprOff = 0, getting = false;
const decode = b => new Promise((ok, no) => { const p = C.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no) });
const file = async n => { const r = await fetch('snd/' + n + '.mp3?v=18'); if (!r.ok) throw Error(n); return decode(await r.arrayBuffer()) };
function sprite() {
  if (spr || getting) return; getting = true;
  file('sfx').then(b => { const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .3) i++; sprOff = i / b.sampleRate - .1; spr = b }).catch(() => { setTimeout(() => getting = false, 8000) }); // 앞의 신호음으로 압축 때 생긴 밀림을 잰다
}
function smp(k, t, vol = 1, rate = 1) { const [o, d] = AT[k], s = C.createBufferSource(), g = C.createGain(); s.buffer = spr; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(fxBus); s.start(t, Math.max(0, o + sprOff), d) }
const vary = (a = .06) => 1 + (Math.random() - .5) * a, chipAt = t => smp('chip' + Math.floor(Math.random() * 4), t, .55 + Math.random() * .3, vary(.1));
const REAL = {
  deal: (t, n = 1) => { for (let i = 0; i < n; i++) { smp('swish', t + i * .16, .8, vary(.15)); smp('slap', t + i * .16 + .1, .8, vary(.12)) } },
  flip: t => { smp('swish', t, .8, 1.2); smp('slap', t + .08, 1, vary()) },
  chip: (t, n = 3) => { for (let i = 0; i < n; i++) chipAt(t + i * .055 + Math.random() * .02) },
  allin: t => { smp('allin', t); for (let i = 0; i < 14; i++) chipAt(t + .08 + i * .05) },
  check: t => { smp('knock', t, 1); smp('knock', t + .14, .8, 1.04) },
  win: t => { smp('win', t); for (let i = 0; i < 8; i++) chipAt(t + 1 + i * .07) },
  hop: (t, n = 1) => { for (let i = 0; i < n; i++) smp('hop', t + (i + 1) * .33 - .02, 1, 1.0595 ** [0, 2, 4, 5, 7, 9][i % 6]) },
  hoof: t => [0, .09, .2].forEach((x, i) => smp('hoof', t + x, 1 - i * .15, vary(.2))),
  tock: (t, n = 0) => smp('tock', t, .7 + n * .1, 1 + n * .12),
  step: (t, n = 0) => smp('step', t, 1, 1.5 - .75 * n),
  pang: (t, n = 1) => { const r = 1.0595 ** [0, 2, 4, 5, 7, 9, 11, 12, 14, 16][Math.min(9, n - 1)]; smp('pop', t, .8, r); smp('n_g4', t, .5, r) }, coin: t => smp('chip' + Math.floor(Math.random() * 4), t, .5, 1.5), zap: (t, n) => { smp('bomb', t, .5, n ? 1.7 : 1.4); if (n) smp('join', t, .7, 1.2) },
  jump: (t, n) => smp('swish', t, .55, n > 1 ? 1.9 : 1.5), slide: t => smp('snow', t, .9, .8), lane: t => smp('swish', t, .4, 1.25), smash: t => { smp('bomb', t, .45, 1.9); smp('pop', t, .7, .8) }, crash: t => { smp('bomb', t, .7, 1.2); smp('fold', t, .8) }, boost: t => { smp('horn', t, .6, 1.2); smp('join', t, .8, 1.3) },
  foot: t => smp('snow', t, .8, vary(.3)),
  note: (t, n = 0) => smp('n_' + 'a4 a4 g4 g4 a4 g4 g4 e4 g4 a4 a4 g4'.split(' ')[n % 12], t)
}, DUCK = { win: 2.6, lose: 1.6, horn: 1.6, bomb: 1.8, reveal: 1.6, drum: 3.6, allin: 1.2, box: 1.4, halt: 1 };
Snd.play = (name, n, delay = 0) => {
  if (!Snd.fx || !C || C.state !== 'running') return; const t = Math.max(C.currentTime + .01, C.currentTime + .01 + delay);
  if (!spr) return (FX[name] || FX.pop)(t, n);
  REAL[name] ? REAL[name](t, n) : smp(name, t);
  if (DUCK[name]) { const g = musicBus.gain; g.cancelScheduledValues(t); g.setTargetAtTime(MV * .35, t, .06); g.setTargetAtTime(MV, t + DUCK[name], .5) } // 중요한 순간에는 음악을 잠깐 줄인다
};

/* ---------- 배경음악: 곡 길이(초)마다 끝 울림을 겹쳐 이어 튼다 ---------- */
const LEN = { carol: 66.9767, poker: 76.1905, sugar: 41.7391, king: 80, race: 51.8919, wish: 51.4286, joy: 48.9796 }, bufs = {};
Snd.songs = LEN;
function pump() { if (!song || !song.buf || C.state !== 'running') return; while (song.next < C.currentTime + 4) { const s = C.createBufferSource(); s.buffer = song.buf; s.connect(song.bus); s.start(Math.max(song.next, C.currentTime)); song.src.push(s); if (song.src.length > 2) song.src.shift(); song.next += LEN[song.name] } }
function stop() { if (song) { const { bus: b, src } = song; b.gain.cancelScheduledValues(C.currentTime); b.gain.setTargetAtTime(0, C.currentTime, .22); setTimeout(() => { src.forEach(x => { try { x.stop() } catch (e) {} }); b.disconnect() }, 1400); song = null } clearInterval(timer) }
Snd.music = name => {
  want = name;
  if (!Snd.bgm || !LEN[name]) return stop();
  if (!C || C.state !== 'running' || (song && song.name === name)) return;
  stop(); const bus = C.createGain(), me = song = { name, bus, src: [], next: 0 }; bus.gain.value = 0; bus.connect(musicBus);
  const go = b => { for (const k in bufs) if (k !== name) delete bufs[k]; bufs[name] = b; if (song !== me) return; me.buf = b; me.next = C.currentTime + .1; bus.gain.setTargetAtTime(1, C.currentTime + .1, .12); pump(); timer = setInterval(pump, 1000) };
  bufs[name] ? go(bufs[name]) : file(name).then(go).catch(() => { if (song === me) { song = null; setTimeout(() => { if (want === name && !song) Snd.music(name) }, 6000) } });
};
Snd.playing = () => song && song.buf && song.name;
if (root.document) document.addEventListener('visibilitychange', () => { if (C) document.hidden ? C.suspend() : C.resume().then(() => { if (want) Snd.music(want) }).catch(() => {}) });

root.Snd = Snd;
})(this);
