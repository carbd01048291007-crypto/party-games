// 손맛 게임 두 가지의 규칙. 화면과 분리되어 있어 node로 검사할 수 있다. 같은 씨앗이면 모두 같은 판에서 시작한다.
(function (root) {
const A = {};
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };

/* ---------- 선물 팡팡: 옆 칸과 바꿔 같은 것 3개를 잇는다 ---------- */
const N = 7, KIND = 6, BOMB = 6, STAR = 7;
A.Pang = class {
  constructor(seed, score = 0) { this.r = rng(seed); this.score = score; this.combo = 0; this.best = 0; this.ct = 0; this.ev = []; this.ph = 'idle'; this.t = 0; this.idle = 0; this.q = null; this.sel = null; this.uid = 0; this.fever = 0; this.fill() }
  tile(k, c, r) { return { id: ++this.uid, k, fx: c, fy: r, v: 0, pop: 0 } }
  k(c, r) { const t = c >= 0 && c < N && r >= 0 && r < N && this.b[c][r]; return t ? t.k : -1 }
  fill() {
    do { this.b = Array.from({ length: N }, () => []); for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) { let k; do k = Math.floor(this.r() * KIND); while ((this.k(c - 1, r) === k && this.k(c - 2, r) === k) || (this.k(c, r - 1) === k && this.k(c, r - 2) === k)); this.b[c][r] = this.tile(k, c, r) } } while (!this.move());
  }
  runs() {
    const out = []; for (const h of [0, 1]) for (let a = 0; a < N; a++) for (let s = 0; s < N;) { const at = i => h ? [i, a] : [a, i], k = this.k(...at(s)); let e = s + 1; while (e < N && this.k(...at(e)) === k) e++; if (k >= 0 && k < KIND && e - s > 2) out.push(Array.from({ length: e - s }, (_, i) => at(s + i))); s = e } return out;
  }
  flip(c, r, c2, r2) { const a = this.b[c][r]; this.b[c][r] = this.b[c2][r2]; this.b[c2][r2] = a }
  move() { // 놓을 수 있는 수 하나
    for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) for (const [x, y] of [[1, 0], [0, 1]]) { if (c + x >= N || r + y >= N) continue; if (this.k(c, r) >= KIND) return [c, r, x, y]; this.flip(c, r, c + x, r + y); const ok = this.runs().length; this.flip(c, r, c + x, r + y); if (ok) return [c, r, x, y] } return this.k(N - 1, N - 1) >= KIND ? [N - 1, N - 1, -1, 0] : null;
  }
  swipe(c, r, x, y) {
    if (this.ph !== 'idle') { this.q = [c, r, x, y]; return }
    const c2 = c + x, r2 = r + y; if (this.k(c, r) < 0 || this.k(c2, r2) < 0) return; this.sel = null; this.idle = 0; this.flip(c, r, c2, r2);
    const sp = [[c2, r2], [c, r]].filter(p => this.k(...p) >= KIND); this.sw = [[c2, r2], [c, r]]; this.sp = sp; this.back = !sp.length && !this.runs().length; this.ph = 'swap'; this.t = 0; this.ev.push({ t: 'swap', bad: this.back });
  }
  tap(c, r) { // 폭탄·별은 누르면 터지고, 보통 칸은 고른 뒤 옆 칸을 누르면 바뀐다
    const k = this.k(c, r); if (k < 0) return; if (k >= KIND) { if (this.ph === 'idle') { this.sel = null; this.idle = 0; this.blast([[c, r]]) } else this.q = [c, r, 0, 0]; return }
    const s = this.sel; if (s && Math.abs(s[0] - c) + Math.abs(s[1] - r) === 1) return this.swipe(s[0], s[1], c - s[0], r - s[1]); this.sel = s && s[0] === c && s[1] === r ? null : [c, r]; this.ev.push({ t: 'sel' });
  }
  clear(cells, make = []) {
    const set = new Set(cells.map(p => p.join())), keep = new Set(make.map(m => m.at.join())); this.combo++; this.best = Math.max(this.best, this.combo); this.ct = 2.3; if (this.combo % 10 === 0) { this.fever = 6; this.ev.push({ t: 'fever' }) }
    const v = Math.round(set.size * 100 * (1 + Math.min(this.combo - 1, 20) * .1) * (set.size > 3 ? 1.25 : 1) * (this.fever > 0 ? 2 : 1) / 10) * 10; this.score += v; let x = 0, y = 0;
    for (const s of set) { const [c, r] = s.split(',').map(Number), t = this.b[c][r]; x += c; y += r; this.ev.push({ t: 'pop', x: c, y: r, k: t.k }); if (!keep.has(s)) t.pop = 1e-6 }
    for (const m of make) { const [c, r] = m.at; this.b[c][r].k = m.k; this.ev.push({ t: 'make', x: c, y: r, k: m.k }) }
    this.ev.push({ t: 'gain', v, x: x / set.size, y: y / set.size, n: this.combo }); this.ph = 'pop'; this.t = 0;
  }
  blast(list, near = -1) {
    const got = new Set(), todo = [...list]; while (todo.length) {
      const [c, r] = todo.pop(), s = c + ',' + r; if (got.has(s) || this.k(c, r) < 0) continue; got.add(s); const k = this.k(c, r), more = [];
      if (k === BOMB) { for (let i = 0; i < N; i++) more.push([i, r], [c, i]); this.ev.push({ t: 'cross', x: c, y: r }) }
      if (k === STAR) { const n = Array(KIND).fill(0); for (const a of this.b) for (const t of a) if (t.k < KIND) n[t.k]++; const w = near >= 0 && near < KIND ? near : n.indexOf(Math.max(...n)); near = -1; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (this.k(i, j) === w) more.push([i, j]); this.ev.push({ t: 'nova', x: c, y: r }) }
      todo.push(...more);
    } this.clear([...got].map(s => s.split(',').map(Number)));
  }
  match() {
    const R = this.runs(); if (!R.length) return false; const make = [], used = new Set(); for (const run of R) if (run.length > 3) { const at = (this.sw || []).find(p => run.some(q => q[0] === p[0] && q[1] === p[1])) || run[run.length >> 1]; if (used.has(at.join())) continue; used.add(at.join()); make.push({ at, k: run.length > 4 ? STAR : BOMB }) }
    this.sw = null; this.clear(R.flat(), make); return true;
  }
  step(dt) {
    this.t += dt; if (this.fever > 0) this.fever -= dt; if (this.ph === 'idle') { this.idle += dt; this.ct -= dt; if (this.ct <= 0) this.combo = 0 }
    if (this.ph === 'swap') {
      const k = Math.min(1, this.t / .13), [a, b] = this.sw, A1 = this.b[a[0]][a[1]], B1 = this.b[b[0]][b[1]], u = this.back ? this.t < .13 ? k : Math.max(0, 2 - this.t / .13) : k;
      A1.fx = b[0] + (a[0] - b[0]) * u; A1.fy = b[1] + (a[1] - b[1]) * u; B1.fx = a[0] + (b[0] - a[0]) * u; B1.fy = a[1] + (b[1] - a[1]) * u;
      if (this.back) { if (this.t >= .26) { this.flip(a[0], a[1], b[0], b[1]); this.snap(); this.ph = 'idle' } }
      else if (k >= 1) { this.snap(); if (this.sp.length) { const o = this.sw.find(p => !this.sp.includes(p)); this.blast(this.sp, o ? this.k(...o) : -1); this.sw = null } else this.match() }
    } else if (this.ph === 'pop') {
      for (const a of this.b) for (const t of a) if (t.pop) t.pop = Math.min(1, this.t / .17);
      if (this.t >= .17) { this.b = this.b.map((a, c) => { const l = a.filter(t => !t.pop); for (let i = 0; l.length < N; i++) l.push(this.tile(Math.floor(this.r() * KIND), c, N + i + .4)); return l }); this.ph = 'fall'; this.t = 0 }
    } else if (this.ph === 'fall') {
      let busy = false; this.b.forEach((a, c) => a.forEach((t, r) => { t.fx = c; if (t.fy > r) { t.v += 46 * dt; t.fy = Math.max(r, t.fy - t.v * dt - .02); if (t.fy > r) busy = true; else { t.v = 0; t.land = .16 } } }));
      if (!busy && !this.match()) { this.ph = 'idle'; this.idle = 0; if (!this.move()) { this.fill(); this.b.forEach((a, c) => a.forEach((t, r) => { t.fy = r + N + 1 })); this.ph = 'fall'; this.ev.push({ t: 'mix' }) } }
    }
    for (const a of this.b) for (const t of a) if (t.land > 0) t.land -= dt;
    if (this.ph === 'idle' && this.q) { const [c, r, x, y] = this.q; this.q = null; x || y ? this.swipe(c, r, x, y) : this.k(c, r) >= KIND && this.tap(c, r) }
  }
  snap() { this.b.forEach((a, c) => a.forEach((t, r) => { t.fx = c; t.fy = r })) }
};

/* ---------- 산타 하늘길: 좌우로 움직여 눈도깨비를 피하고 맞힌다 ---------- */
const FAR = 13, HP = [1, 3, 6, 12], PT = [100, 200, 400, 1000];
A.Fly = class {
  constructor(seed, score = 0) { this.r = rng(seed); this.r2 = rng(seed + 9); this.base = score; this.t = this.dist = this.pts = 0; this.x = this.tx = 0; this.hp = 3; this.inv = 0; this.pow = 0; this.ev = []; this.foe = []; this.shot = []; this.item = []; this.rock = []; this.row = 6; this.cool = 0; this.rockAt = 9; this.dead = false; this.uid = 0; this.kill = 0 }
  get v() { return 4.4 + Math.min(this.t, 80) * .058 }
  get score() { return this.base + Math.floor(this.dist) * 10 + this.pts }
  wave() { // 어느 줄이든 지나갈 틈이나 약한 눈도깨비가 하나는 있다
    const t = this.t, weak = Math.floor(this.r() * 5), full = this.r() < .35 + t * .008; for (let i = 0; i < 5; i++) { const q = this.r(), z = this.r(); if (!full && q < .42 && i !== weak) continue; const k = i === weak ? (z < .25 + t * .006 ? 1 : 0) : Math.min(3, Math.floor(z * (1.3 + t * .038))); this.foe.push({ id: ++this.uid, x: i - 2, y: FAR, k, hp: HP[k], hit: 0 }) }
  }
  step(dt) {
    if (this.dead) return; const v = this.v; this.t += dt; this.dist += v * dt; this.inv = Math.max(0, this.inv - dt); this.pow = Math.max(0, this.pow - dt);
    this.tx = Math.max(-2.25, Math.min(2.25, this.tx)); this.x += (this.tx - this.x) * Math.min(1, dt * 22);
    if (this.dist >= this.row) { this.wave(); this.row += 5.4 + this.t * .012 }
    if ((this.cool -= dt) <= 0) { this.cool += .115; for (const d of this.pow ? [-.24, .24] : [0]) this.shot.push({ x: this.x + d, y: .7 }) }
    if (this.t >= this.rockAt) { this.rockAt = this.t + Math.max(2.6, 6.4 - this.t * .05) * (.8 + this.r2() * .5); this.rock.push({ x: this.x, y: FAR + 3, w: 1.05 }); if (this.t > 40 && this.r2() < .5) { const x = Math.round(this.r2() * 4) - 2; if (Math.abs(x - this.x) > 1) this.rock.push({ x, y: FAR + 3, w: 1.05 }) } this.ev.push({ t: 'warn' }) }
    for (const f of this.foe) { f.y -= v * dt; f.hit = Math.max(0, f.hit - dt) }
    for (const b of this.shot) { const y0 = b.y; b.y += 24 * dt; for (const f of this.foe) if (f.hp > 0 && Math.abs(f.x - b.x) < .52 && f.y > y0 - .5 && f.y < b.y + .35) { b.y = 99; f.hp--; f.hit = .09; if (f.hp <= 0) this.down(f); break } }
    for (const i of this.item) { i.v += dt * 5; i.y += (i.v < 0 ? 1.6 : -v * .8) * dt; const dx = this.x - i.x, d = Math.hypot(dx, i.y); if (d < 1.7) { i.x += dx * dt * 9; i.y -= i.y * dt * 6 } if (d < .62) { i.got = 1; if (i.k === 'star') { this.pts += 50; this.ev.push({ t: 'star', x: i.x, y: i.y }) } else if (i.k === 'pow') { this.pow = 7; this.ev.push({ t: 'pow' }) } else { this.hp = Math.min(3, this.hp + 1); this.ev.push({ t: 'heart' }) } } }
    for (const o of this.rock) if (o.w > 0) { o.w -= dt; if (o.w > .45) o.x += Math.max(-2.2 * dt, Math.min(2.2 * dt, this.x - o.x)); if (o.w <= 0) this.ev.push({ t: 'rock' }) } else { const y0 = o.y; o.y -= 21 * dt; for (const f of this.foe) if (f.hp > 0 && Math.abs(f.x - o.x) < .6 && Math.abs(f.y - o.y) < .7) { f.hp = 0; this.down(f, true) } if (Math.abs(o.x - this.x) < .72 && y0 > -.4 && o.y < .4) this.hurt() }
    for (const f of this.foe) if (f.hp > 0 && Math.abs(f.x - this.x) < .66 && Math.abs(f.y) < .5) { f.hp = 0; this.hurt(); this.ev.push({ t: 'kill', x: f.x, y: f.y, k: f.k }) }
    this.foe = this.foe.filter(f => f.hp > 0 && f.y > -3); this.shot = this.shot.filter(b => b.y < FAR); this.item = this.item.filter(i => !i.got && i.y > -2); this.rock = this.rock.filter(o => o.y > -4);
  }
  down(f, free) { this.kill++; if (!free) this.pts += PT[f.k]; this.ev.push({ t: 'kill', x: f.x, y: f.y, k: f.k }); const z = this.r2(), k = z < .05 && this.hp < 3 ? 'heart' : z < .13 && !this.pow ? 'pow' : 'star'; for (let i = 0; i < (k === 'star' ? 1 + f.k : 1); i++) this.item.push({ id: ++this.uid, k, x: Math.max(-2.2, Math.min(2.2, f.x + (i ? this.r2() - .5 : 0))), y: f.y, v: -1.2 - i * .3 }) }
  hurt() { if (this.inv > 0 || this.dead) return; this.hp--; this.inv = 1.7; this.pow = 0; this.ev.push({ t: 'hurt' }); if (this.hp <= 0) { this.dead = true; this.ev.push({ t: 'dead' }) } }
  auto() { // 검사용 조종: 가장 덜 위험한 줄로
    let best = 1e9, bx = 0; for (let x = -2; x <= 2; x += .5) { let c = Math.abs(x - this.x) * .5; for (const f of this.foe) if (Math.abs(f.x - x) < .75 && f.y > -.4 && f.y < 7) c += f.hp * 2 / Math.max(.5, f.y) + (f.y < 2 ? 40 : 0); for (const o of this.rock) if (Math.abs(o.x - x) < .95 && o.y > -1) c += 60; if (c < best) best = c, bx = x } this.tx = bx;
  }
};
Object.assign(A, { N, FAR, HP });
if (typeof module !== 'undefined') module.exports = A; else root.Arc = A;
})(this);
