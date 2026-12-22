// 효과음과 배경음악. 음원 파일 없이 핸드폰이 바로 연주한다.
// 캐럴(징글벨, 덱 더 홀스)과 윌리엄 텔 서곡은 저작권이 끝난 옛 곡, 나머지는 새로 만든 가락.
(function (root) {
const Snd = { fx: true, bgm: false };
let C = null, out, musicBus, fxBus, noiseBuf, song = null, want = '', timer = null;

function build(ctx) {
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.connect(ctx.destination);
  out = ctx.createGain(); out.gain.value = 1.9; out.connect(comp);
  musicBus = ctx.createGain(); musicBus.gain.value = .32; musicBus.connect(out);
  fxBus = ctx.createGain(); fxBus.gain.value = .9; fxBus.connect(out);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
Snd.unlock = () => {
  if (!C) { const A = root.AudioContext || root.webkitAudioContext; if (!A) return; C = new A(); build(C) }
  if (C.state !== 'running') C.resume().catch(() => {});
  if (Snd.bgm && want && !song) Snd.music(want);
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
Snd.play = (name, n, delay = 0) => { if (Snd.fx && C && C.state === 'running') FX[name](C.currentTime + .01 + delay, n) };

/* ---------- 배경음악: "음/박자" ---------- */
const CH = { C: 'c3 g3', F: 'f2 c3', G: 'g2 d3', Am: 'a2 e3', Dm: 'd3 a3', Em: 'e2 b2', E: 'e2 b2' };
const DECK = 'g5/1.5 f5/.5 e5 d5 c5 d5 e5 c5 d5/.5 e5/.5 f5/.5 d5/.5 e5/1.5 d5/.5 c5 b4 c5/2 ';
const JB = 'e5 e5 e5/2 e5 e5 e5/2 e5 g5 c5/1.5 d5/.5 e5/4 f5 f5 f5/1.5 f5/.5 f5 e5 e5 e5/.5 e5/.5 ';
const SONGS = {
  carol: { bpm: 176, inst: 'bell', vol: .34, drum: 'k.h.s.h.', bass: 'C C C C F C G G C C C C F C G C C C G C C C G C G C G G C C F C'.split(' '),
    mel: JB + 'e5 d5 d5 e5 d5/2 g5/2 ' + JB + 'g5 g5 f5 d5 c5/4 ' + DECK + DECK + 'd5/1.5 e5/.5 f5 d5 e5/1.5 f5/.5 g5 d5 e5/.5 f#5/.5 g5 a5/.5 b5/.5 c6 b5 a5 g5/2 g5/1.5 f5/.5 e5 d5 c5 d5 e5 c5 a5/.5 a5/.5 a5/.5 a5/.5 g5/1.5 f5/.5 e5 d5 c5/2' },
  sutda: { bpm: 108, inst: 'pluck', vol: .42, drum: 'k..tk.t.', bass: 'Am Am Dm Am Am G Em Am'.split(' '),
    mel: 'a4/1.5 c5/.5 d5 e5 g5/.5 e5/.5 d5/1 c5/2 d5/1.5 e5/.5 d5/.5 c5/.5 a4 e4 a4 a4/2 a4/1.5 c5/.5 e5 g5 a5/1.5 g5/.5 e5 d5 e5/.5 d5/.5 c5 a4 g4 a4/2 -/2' },
  liar: { bpm: 112, inst: 'pluck', vol: .34, drum: 'k.h.h.t.', bass: 'Am Am E Am Dm Am E Am'.split(' '),
    mel: 'a4/.5 -/.5 c5/.5 -/.5 e5/.5 eb5/.5 e5 -/1 d5/.5 -/.5 c5/.5 -/.5 b4 g#4/.5 -/.5 b4/.5 -/.5 d5/.5 c#5/.5 d5 -/1 c5/.5 b4/.5 a4 -/1 f5/.5 -/.5 d5/.5 -/.5 a5/.5 g#5/.5 a5 e5/.5 -/.5 c5/.5 -/.5 a4 -/1 b4/.5 c5/.5 d5/.5 eb5/.5 e5 g#4 a4 -/1 a4 -/1' },
  auction: { bpm: 126, inst: 'bell', vol: .32, drum: 'h.h.h.h.', bass: 'C Am F G C Am F G'.split(' '),
    mel: 'e5/.5 g5/.5 c6 b5/.5 g5/.5 e5 a5/.5 c6/.5 e6 d6/.5 c6/.5 a5 f5/.5 a5/.5 c6 b5/.5 a5/.5 f5 g5/.5 b5/.5 d6 g5/2 e5/.5 g5/.5 c6 e6/.5 d6/.5 c6 c6/.5 b5/.5 a5 e5/2 f5/.5 a5/.5 c6 a5 f5 g5 b5 c6/2' },
  race: { bpm: 152, inst: 'brass', vol: .34, drum: 'ktskktsk', bass: 'F C F F'.split(' '),
    mel: 'c5/.25 c5/.25 c5/.5 c5/.25 c5/.25 c5/.5 c5/.25 c5/.25 f5/.5 g5/.5 a5/.5 c5/.25 c5/.25 c5/.5 c5/.25 c5/.25 c5/.5 f5/.25 a5/.25 a5/.5 g5/.5 e5/.5 c5/.25 c5/.25 c5/.5 c5/.25 c5/.25 c5/.5 c5/.25 c5/.25 f5/.5 g5/.5 a5/.5 f5/.25 a5/.25 c6/1.5 bb5/.25 a5/.25 g5/.5 f5 ' }
};
for (const s of Object.values(SONGS)) {
  let at = 0; s.ev = [];
  s.mel.trim().split(/\s+/).forEach(x => { const [n, d = 1] = x.split('/'); if (n !== '-') s.ev.push([at, n, +d]); at += +d });
  s.len = Math.ceil(at / 4) * 4;
  for (let bar = 0; bar * 4 < s.len; bar++) {
    const [lo, hi] = CH[s.bass[bar % s.bass.length]].split(' ');
    [lo, hi, lo, hi].forEach((n, i) => s.ev.push([bar * 4 + i, n, 1, 'bass']));
    [...s.drum].forEach((d, i) => { if (d !== '.') s.ev.push([bar * 4 + i / 2, d, 0, 'drum']) });
  }
  s.ev.sort((a, b) => a[0] - b[0]);
}
Snd.songs = SONGS;
function put(s, [, n, d, kind], t) {
  if (kind === 'drum') DRUM[n](song.bus, t, .42);
  else if (kind === 'bass') INST.bass(song.bus, hz(n), t, 60 / s.bpm, .42);
  else INST[s.inst](song.bus, hz(n), t, d * 60 / s.bpm, s.vol);
}
function pump() {
  if (!song || C.state !== 'running') return;
  const s = SONGS[song.name], beat = 60 / s.bpm;
  if (song.t0 + song.loop * s.len * beat + s.ev[song.i][0] * beat < C.currentTime - .5) song.t0 = C.currentTime + .1 - (song.loop * s.len + s.ev[song.i][0]) * beat; // 화면이 꺼졌다 켜진 뒤 몰아치지 않게
  for (;;) {
    const t = song.t0 + (song.loop * s.len + s.ev[song.i][0]) * beat;
    if (t > C.currentTime + 1.2) break;
    put(s, s.ev[song.i], Math.max(t, C.currentTime)); if (++song.i >= s.ev.length) { song.i = 0; song.loop++ }
  }
}
function stop() { if (song) { const b = song.bus; b.gain.setTargetAtTime(0, C.currentTime, .12); setTimeout(() => b.disconnect(), 900); song = null } clearInterval(timer) }
Snd.music = name => {
  want = name;
  if (!Snd.bgm || !SONGS[name]) return stop();
  if (!C || C.state !== 'running' || (song && song.name === name)) return;
  stop(); const bus = C.createGain(); bus.connect(musicBus);
  song = { name, i: 0, loop: 0, t0: C.currentTime + .15, bus }; pump(); timer = setInterval(pump, 250);
};
Snd.playing = () => song && song.name;
if (root.document) document.addEventListener('visibilitychange', () => { if (C) document.hidden ? C.suspend() : C.resume().then(() => { if (want) Snd.music(want) }).catch(() => {}) });

// 검사용: 소리를 파일처럼 만들어 크기를 잰다
Snd.render = async (kind, name, sec) => {
  const keep = [C, out, musicBus, fxBus, noiseBuf, song], O = new OfflineAudioContext(1, 22050 * sec, 22050);
  C = O; build(O);
  if (kind === 'fx') FX[name](.01, name === 'deal' ? 4 : undefined);
  else { const s = SONGS[name]; song = { bus: musicBus }; for (let l = 0; l * s.len * 60 / s.bpm < sec; l++) s.ev.forEach(e => { const t = (l * s.len + e[0]) * 60 / s.bpm; if (t < sec) put(s, e, t) }) }
  [C, out, musicBus, fxBus, noiseBuf, song] = keep;
  return (await O.startRendering()).getChannelData(0);
};
root.Snd = Snd;
})(this);
