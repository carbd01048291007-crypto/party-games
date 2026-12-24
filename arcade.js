// 손맛 게임 다섯 가지의 규칙. 화면과 분리되어 있어 node로 검사할 수 있다. 같은 씨앗이면 모두 같은 판에서 시작한다.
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
  auto() { if (this.ph === 'idle') this.swipe(...this.move()) }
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
/* ---------- 루돌프 달리기: 뛰고 숙이며 장애물을 넘는다. 길은 거리로 정해져 모두 같다 ---------- */
const OB = [{ w: .4, h: .82 }, { w: .36, h: 1 }, { w: .42, h: 2.4 }, { w: .55, lo: 1.02 }]; // 선물, 눈사람, 높은 선물 탑, 고드름 문
A.Run = class {
  constructor(seed, score = 0) { this.r = rng(seed); this.base = score; this.t = this.dist = this.pts = this.y = this.vy = this.jumps = this.inv = this.pow = this.combo = this.uid = this.n = 0; this.hp = 3; this.slide = this.dead = false; this.ob = []; this.item = []; this.ev = []; this.next = 11; this.powAt = 75; this.heartAt = 150 }
  get v0() { return Math.min(8.4, 5.4 + this.dist * .006) }
  get v() { return this.v0 * (this.pow > 0 ? 1.6 : 1) }
  get score() { return this.base + Math.floor(this.dist) * 10 + this.pts }
  get up() { return this.y > 0 || this.vy > 0 }
  star(x, y, k = 'star') { this.item.push({ id: ++this.uid, k, x, y }) }
  course() {
    const x = this.next, v = Math.min(8.4, 5.4 + x * .006), q = this.r(), hard = Math.min(1, x / 420), put = (k, d = 0) => this.ob.push({ id: ++this.uid, k, x: x + d }), arc = (h, n, s) => { for (let i = 0; i < n; i++) { const u = (i / (n - 1) - .5) * 2; this.star(x + u * s, .55 + h * (1 - u * u)) } }; let rest = 1.12 - hard * .2 + this.r() * (.6 - hard * .25); this.n++;
    if (this.n > 5 && q < .24) { put(2); arc(2.9, 7, v * .42); rest += .5 } else if (q < .5) { put(3); for (let i = -2; i < 3; i++) this.star(x + i * .75, .38) } else if (this.n > 3 && q < .68) { put(this.r() < .5 ? 1 : 0); put(this.r() < .5 ? 1 : 0, .95); arc(1.8, 5, v * .3); rest += .1 } else { put(q < .84 ? 0 : 1); arc(1.7, 5, v * .27) }
    this.next += rest * v; const mid = x + rest * v * .5 + .3, z = this.r(); if (x > this.powAt) { this.powAt = x + 105; this.star(mid, 1.3, 'pow') } else if (x > this.heartAt) { this.heartAt = x + 150; this.star(mid, 1.5, 'heart') } else if (z < .5) for (let i = -1; i < 2; i++) this.star(mid + i * .7, z < .25 ? .5 : 1.7);
  }
  jump() { if (this.dead || this.jumps > 1) return; this.vy = this.jumps ? 11.4 : 12.4; this.jumps++; this.slide = false; this.y = Math.max(.01, this.y); this.ev.push({ t: 'jump', n: this.jumps }) }
  duck(on) { if (on && !this.slide && !this.dead) { if (this.up) this.vy = Math.min(this.vy, -17); this.ev.push({ t: 'slide' }) } this.slide = on }
  step(dt) {
    if (this.dead) return; const v = this.v; this.t += dt; this.dist += v * dt; this.inv = Math.max(0, this.inv - dt); if (this.pow > 0 && (this.pow -= dt) <= 0) this.inv = 1;
    while (this.next < this.dist + 24) this.course(); if (this.up) { this.vy -= 36 * dt; this.y += this.vy * dt; if (this.y <= 0) { this.y = this.vy = this.jumps = 0; this.ev.push({ t: 'land' }) } }
    const low = this.slide && !this.up, top = this.y + (low ? .72 : 1.3);
    for (const o of this.ob) { const d = o.x - this.dist, f = OB[o.k]; if (!o.gone && Math.abs(d) < f.w + .26 && (f.lo ? top > f.lo + .06 : this.y < f.h - .14)) { if (this.pow > 0) { o.gone = 1; this.pts += 200; this.ev.push({ t: 'smash', x: d, y: f.lo ? 1.6 : f.h / 2, k: o.k }) } else this.hurt() } if (!o.by && d < -.8) { o.by = 1; if (!o.gone && !o.hit) { this.combo++; const g = 100 + Math.min(this.combo, 20) * 10; this.pts += g; this.ev.push({ t: 'over', n: this.combo, v: g }) } } }
    const cy = this.y + (low ? .35 : .65); for (const i of this.item) { const d = i.x - this.dist, e = Math.hypot(d, i.y - cy); if (this.pow > 0 && e < 3.6) { i.x -= d * dt * 11; i.y += (cy - i.y) * dt * 11 } if (e < .72) { i.got = 1; if (i.k === 'star') { this.pts += 50; this.ev.push({ t: 'star', x: d, y: i.y }) } else if (i.k === 'pow') { this.pow = 4.5; this.ev.push({ t: 'pow' }) } else { if (this.hp < 3) this.hp++; else this.pts += 500; this.ev.push({ t: 'heart' }) } } }
    this.ob = this.ob.filter(o => !o.gone && o.x > this.dist - 9); this.item = this.item.filter(i => !i.got && i.x > this.dist - 9);
  }
  hurt() { if (this.inv > 0 || this.dead) return; this.hp--; this.inv = 1.5; this.combo = 0; for (const o of this.ob) if (Math.abs(o.x - this.dist) < 1) o.hit = 1; this.ev.push({ t: 'hurt' }); if (this.hp <= 0) { this.dead = true; this.ev.push({ t: 'dead' }) } }
  auto() { const o = this.ob.find(o => o.x > this.dist - .8), v = this.v, d = o ? o.x - this.dist : 99, hi = o && o.k === 3 && d < v * .4 + .5; if (this.slide !== !!hi) this.duck(!!hi); if (!o || hi || o.k === 3) return; if (o.k === 2) { if (!this.up ? d < v * .62 : this.jumps === 1 && this.vy < 4) this.jump() } else if (!this.up && d < v * .33) this.jump() }
};

/* ---------- 선물 배달차: 차선을 바꿔 앞차를 추월한다. 부딪히면 잠깐 느려질 뿐 끝나지 않는다 ---------- */
const ROAD = 46;
A.Car = class {
  constructor(seed, score = 0) { this.r = rng(seed); this.base = score; this.t = this.dist = this.pts = this.rel = this.n = this.combo = this.gauge = this.boost = this.stun = this.inv = this.uid = 0; this.x = this.l = 1; this.gap = 1; this.row = 4; this.car = []; this.item = []; this.ev = []; this.v = 13 }
  get score() { return this.base + Math.floor(this.dist) * 10 + this.pts }
  line() { // 줄마다 지나갈 차선이 하나는 있고, 그 차선은 옆으로 한 칸씩만 옮겨 간다
    const n = ++this.n, g = this.gap = Math.max(0, Math.min(3, this.gap + Math.floor(this.r() * 3) - 1)), full = Math.min(.8, .38 + n * .007), got = []; for (let l = 0; l < 4; l++) { const q = this.r(), k = Math.floor(this.r() * 4); if (l !== g && q < full) got.push({ id: ++this.uid, l, x: l, y: ROAD, k, to: l }) } const z = this.r(), w = this.r();
    if (!got.length) { const l = g > 1 ? g - 1 : g + 1; got.push({ id: ++this.uid, l, x: l, y: ROAD, k: n % 4, to: l }) } if (n > 10 && z < .3) for (const c of got) { const to = [c.l - 1, c.l + 1].find(l => l >= 0 && l < 4 && l !== g && !got.some(d => d.l === l)); if (to != null) { c.to = to; break } } this.car.push(...got); if (w < .5) this.item.push({ id: ++this.uid, x: g, y: ROAD + (w < .25 ? 0 : 3.6) });
  }
  go(d) { const l = Math.max(0, Math.min(3, this.l + d)); if (l === this.l || this.stun > .45) return; this.l = l; this.ev.push({ t: 'lane', d }) }
  fill(g) { if (this.boost > 0) return; this.gauge += g; if (this.gauge >= 1) { this.gauge = 0; this.boost = 3.6; this.ev.push({ t: 'boost' }) } }
  step(dt) {
    this.t += dt; const want = this.stun > 0 ? 4 : 13 + Math.min(this.t, 60) * .11 + (this.boost > 0 ? 11 : 0); this.v += (want - this.v) * Math.min(1, dt * (this.stun > 0 ? 9 : 3)); const u = this.v - 6; this.dist += this.v * dt; this.rel += u * dt; this.stun = Math.max(0, this.stun - dt); this.inv = Math.max(0, this.inv - dt); if (this.boost > 0 && (this.boost -= dt) <= 0) this.inv = 1.1;
    this.x += Math.max(-9 * dt, Math.min(9 * dt, this.l - this.x)); while (this.rel >= this.row) { this.line(); this.row += Math.max(8, 10.5 - this.n * .04) }
    for (const c of this.car) {
      c.y -= u * dt; if (c.fly) { c.fly += dt; continue } if (c.to !== c.l && c.y < 19) c.x += Math.max(-2.4 * dt, Math.min(2.4 * dt, c.to - c.x)); const d = Math.abs(c.x - this.x); if (d < .45 && c.y < 8 && c.y > 1.6) c.near = 1;
      if (d < .62 && Math.abs(c.y) < 1.75) { if (this.boost > 0) { c.fly = .01; c.dir = Math.sign(c.x - this.x) || 1; this.pts += 300; this.ev.push({ t: 'smash', x: c.x, y: c.y, k: c.k }) } else if (!this.inv) { c.fly = .01; c.dir = Math.sign(c.x - this.x) || 1; this.stun = .85; this.inv = 1.9; this.combo = 0; this.gauge *= .5; this.ev.push({ t: 'crash', x: c.x, y: c.y }) } }
      if (!c.by && c.y < -1.8) { c.by = 1; this.combo++; const g = (c.near ? 300 : 100) + Math.min(this.combo, 30) * 10; this.pts += g; this.ev.push({ t: c.near ? 'near' : 'pass', x: c.x, y: c.y, v: g, n: this.combo }); this.fill(c.near ? .13 : .055) }
    }
    for (const i of this.item) { i.y -= this.v * dt * .55 + u * dt * .45; if (Math.abs(i.x - this.x) < .6 && Math.abs(i.y) < 1.3) { i.got = 1; this.pts += 200; this.ev.push({ t: 'gift', x: i.x, y: i.y }); this.fill(.1) } }
    this.car = this.car.filter(c => c.y > -9 && !(c.fly > 1.4)); this.item = this.item.filter(i => !i.got && i.y > -5);
  }
  auto() { if (Math.abs(this.l - this.x) > .05) return; const see = l => Math.min(99, ...this.car.filter(c => !c.fly && (Math.abs(c.x - l) < .7 || (c.to === l && c.y < 22)) && c.y > -2.2).map(c => c.y)); let best = see(this.l) + 2, b = 0; for (const d of [-1, 1]) { const l = this.l + d; if (l < 0 || l > 3 || see(l) < 3.4) continue; const q = see(l) + (this.item.some(i => i.x === l && i.y < 20 && i.y > 2) ? 4 : 0); if (q > best) best = q, b = d } if (b) this.go(b) }
};

/* ---------- 선물 짝 맞추기: 같은 그림 두 개를 두 번 이하로 꺾어 잇는다 ---------- */
const PC = 6, PR = 8, PK = 12;
A.Pair = class {
  constructor(seed, score = 0) { this.r = rng(seed); this.score = score; this.t = this.combo = this.ct = this.idle = this.uid = this.lv = 0; this.sel = null; this.ev = []; this.fx = []; this.fill() }
  mix(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1));[a[i], a[j]] = [a[j], a[i]] } return a }
  lay(ks, at) { let n = 0; do { this.b = Array.from({ length: PC }, () => Array(PR).fill(null)); this.mix(ks); at.forEach(([c, r], i) => { this.b[c][r] = { id: ++this.uid, k: ks[i], born: this.t + (c + r) * .035 } }) } while (!this.move() && ++n < 60) }
  fill() { this.lay(Array.from({ length: PC * PR }, (_, i) => i % PK), Array.from({ length: PC * PR }, (_, i) => [i % PC, Math.floor(i / PC)])) }
  k(c, r) { const t = c >= 0 && c < PC && r >= 0 && r < PR && this.b[c][r]; return t ? t.k : -1 }
  path([a, b], [c, d]) { // 가장 짧은 길. 판 바깥으로 한 칸 돌아가도 된다
    const open = (x, y) => (x === a && y === b) || (x === c && y === d) || this.k(x, y) < 0, run = (x, y, z, w) => { const dx = Math.sign(z - x), dy = Math.sign(w - y); for (;;) { if (!open(x, y)) return false; if (x === z && y === w) return true; x += dx; y += dy } }; let best = null, bl = 1e9;
    const go = (...p) => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.abs(p[i][0] - p[i - 1][0]) + Math.abs(p[i][1] - p[i - 1][1]); if (l >= bl) return; for (let i = 1; i < p.length; i++) if (!run(...p[i - 1], ...p[i])) return; bl = l; best = p.filter((q, i) => !i || q[0] !== p[i - 1][0] || q[1] !== p[i - 1][1]) };
    for (let x = -1; x <= PC; x++) go([a, b], [x, b], [x, d], [c, d]); for (let y = -1; y <= PR; y++) go([a, b], [a, y], [c, y], [c, d]); return best;
  }
  move() { const by = {}; for (let c = 0; c < PC; c++) for (let r = 0; r < PR; r++) { const k = this.k(c, r); if (k < 0) continue; for (const p of by[k] || []) if (this.path(p, [c, r])) return [p, [c, r]]; (by[k] = by[k] || []).push([c, r]) } return null }
  tap(c, r) {
    const k = this.k(c, r), s = this.sel; if (k < 0) return; this.idle = 0; if (s && s[0] === c && s[1] === r) { this.sel = null; this.ev.push({ t: 'sel' }); return } if (!s || this.k(...s) !== k) { this.sel = [c, r]; this.ev.push({ t: 'sel' }); return }
    const p = this.path(s, [c, r]); if (!p) { this.sel = [c, r]; this.ev.push({ t: 'miss', x: c, y: r }); return } this.sel = null; this.b[s[0]][s[1]] = this.b[c][r] = null; this.combo++; this.ct = 3.6; const v = 200 + Math.min(this.combo - 1, 15) * 20; this.score += v; this.fx.push({ p, k, t: 0 }); this.ev.push({ t: 'link', x: c, y: r, x0: s[0], y0: s[1], k, v, n: this.combo });
    const left = []; this.b.forEach((a, x) => a.forEach((t, y) => t && left.push([x, y]))); if (!left.length) { this.lv++; this.score += 3000; this.ev.push({ t: 'clear' }); this.fill() } else if (!this.move()) { this.lay(left.map(q => this.k(...q)), left); this.ev.push({ t: 'mix' }) }
  }
  step(dt) { this.t += dt; this.idle += dt; if (this.combo && (this.ct -= dt) <= 0) this.combo = 0; for (const f of this.fx) f.t += dt; this.fx = this.fx.filter(f => f.t < .42) }
  auto() { const m = this.move(); if (m) { this.sel = null; this.tap(...m[0]); this.tap(...m[1]) } }
};
Object.assign(A, { N, FAR, HP, OB, ROAD, PC, PR, PK });
if (typeof module !== 'undefined') module.exports = A; else root.Arc = A;
})(this);
