// 규칙 검사: node 검사.js [씨앗 숫자]  (숫자를 바꿔 여러 개 동시에 돌리면 더 많이 검사)
const E = require('./engine.js'), assert = require('assert');
const c = (m, k) => { const x = E.DECK.find(x => x.m === m && x.k === k); assert(x, m + k); return x };
const H = (...a) => E.hand(c(a[0], a[1]), c(a[2], a[3]));
const win = (...hs) => E.winners(hs.map((h, i) => ({ i, h }))).join();
const redo = (...hs) => E.isRedo(hs.map((h, i) => ({ i, h })));

assert.equal(E.DECK.length, 20);
const g38 = H(3, '광', 8, '광'), g13 = H(1, '광', 3, '광'), g18 = H(1, '광', 8, '광'), jang = H(10, '열', 10, '띠'), d9 = H(9, '열', 9, '띠'), d1 = H(1, '광', 1, '띠');
const ali = H(1, '띠', 2, '열'), doksa = H(1, '띠', 4, '열'), gupp = H(1, '광', 9, '띠'), jpp = H(1, '광', 10, '띠'), jsa = H(4, '띠', 10, '열'), se = H(4, '열', 6, '띠'), gabo = H(4, '띠', 5, '띠'), mang = H(2, '띠', 8, '열');
const order = [g38, g13, jang, d9, d1, ali, doksa, gupp, jpp, jsa, se, gabo, H(3, '띠', 5, '띠'), mang];
for (let i = 1; i < order.length; i++) assert(order[i - 1].r > order[i].r, order[i - 1].name + ' > ' + order[i].name);
assert.equal(g18.r, g13.r); assert.equal(mang.name, '망통'); assert.equal(gabo.name, '갑오');
assert.equal(H(3, '띠', 8, '광').name, '1끗');             // 광 두 장이 아니면 광땡 아님
const tj = H(3, '광', 7, '열'), am = H(4, '열', 7, '열'), gs = H(4, '띠', 9, '열'), mg = H(4, '열', 9, '열');
assert.equal(win(tj, d9), '0'); assert.equal(win(tj, jang), '1'); assert.equal(win(tj, ali), '1'); assert.equal(win(tj, H(5, '열', 6, '띠')), '1');
assert.equal(win(am, g13), '0'); assert.equal(win(am, g18), '0'); assert.equal(win(am, g38), '1'); assert.equal(win(am, d1), '1'); assert.equal(win(am, mang), '0');
assert.equal(win(gabo, H(1, '띠', 8, '열')), '0,1');
assert(redo(gs, ali)); assert(!redo(gs, d1)); assert(redo(mg, d9)); assert(!redo(mg, jang)); assert(!redo(ali, d1));

// 윷놀이 길: 모서리에 서면 지름길, 지나치면 바깥길
const P = (n, k, tr = []) => E.yutPath({ n, tr }, k).join();
assert.equal(P(-1, 5), '1,2,3,4,5'); assert.equal(P(5, 3), '20,21,22'); assert.equal(P(4, 2), '5,6'); assert.equal(P(10, 3), '25,26,22'); assert.equal(P(9, 2), '10,11'); assert.equal(P(22, 3), '27,28,0');
assert.equal(P(21, 5), '22,23,24,15,16'); assert.equal(P(26, 4), '22,27,28,0'); assert.equal(P(19, 1), '0'); assert.equal(P(19, 3), '0,99'); assert.equal(P(0, 1), '99'); assert.equal(P(1, -1), '0'); assert.equal(P(15, -1, [21, 22, 23, 24]), '24'); assert.equal(P(-1, -1), '');

let seed = +process.argv[2] || 7; E.rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648 };
const ri = n => Math.floor(E.rnd() * n), stat = { liar: 0, auction: 0, race: 0, sutda: 0, ladder: 0, draw: 0, yut: 0, bomb: 0, wheel: 0, indian: 0, mugung: 0, sketch: 0, bingo: 0, pang: 0, fly: 0, run: 0, car: 0, pair: 0, snow: 0, marble: 0, ice: 0, award: 0, eat: 0, redo: 0, allin: 0, bust: 0, show: 0 };
for (let t = 0; t < 400; t++) {
  const n = 2 + ri(5), S = E.create(); let now = 1;
  for (let i = 0; i < n; i++) assert.equal(E.join(S, 'id' + i, 'p' + i), i);
  for (let k = 0; k < 25; k++) {
    const type = ['liar', 'auction', 'race', 'sutda', 'sutda', 'ladder', 'draw', 'yut', 'bomb', 'wheel', 'indian', 'mugung', 'sketch', 'bingo', 'pang', 'fly', 'run', 'car', 'pair', 'snow', 'marble', 'ice'][ri(22)];
    if (!E.act(S, 0, { t: 'start', g: type }, now)) continue;
    stat[type]++;
    for (let step = 0; S.G.ph !== 'result'; step++) {
      assert(step < 3000, '끝나지 않음 ' + type);
      const G = S.G;
      if (G.ph === 'redo') stat.redo++;
      for (let i = 0; i < n; i++) { // 다른 사람 비밀이 새지 않는지
        const g = E.view(S, i, now).G;
        if (type === 'liar' && i === G.liar && G.ph !== 'result') assert(g.word === undefined);
        if (type === 'liar' && G.ph !== 'guess') assert(g.liar === undefined);
        if (type === 'auction') assert(g.box === undefined && g.bids === undefined);
        if (type === 'race' && G.ph === 'pick') assert(g.pick === undefined);
        if (type === 'sutda' && G.ph === 'bet') for (const j of G.seats) if (j !== i) assert(g.cards[j].every(x => x === 0) && !g.names[j]);
      }
      if (type === 'draw') for (let i = 0; i < n; i++) { const g = E.view(S, i, now).G; assert(!g.box && Object.keys(g.open).length === G.count); assert.equal(S.players.reduce((s, p) => s + p.chips, 0) + G.pot, n * 100) }
      if (type === 'ladder' && G.ph === 'pick') assert(!E.view(S, 0, now).G.rungs);
      if (['yut', 'wheel', 'indian', 'mugung', 'sketch', 'bingo', 'pang', 'fly', 'run', 'car', 'pair', 'snow', 'marble', 'ice'].includes(type)) assert.equal(S.players.reduce((s, p) => s + p.chips, 0) + (type === 'indian' ? E.view(S, 0, now).G.pot : G.pot), n * 100, type + ' 모은 칩');
      if (['indian', 'sketch', 'bingo'].includes(type)) for (let i = 0; i < n; i++) { const g = E.view(S, i, now).G; if (type === 'indian' && G.seats.includes(i)) assert(g.cards[i] === 0); if (type === 'sketch' && G.st === 'draw' && i !== G.turn) assert(g.word === null && !JSON.stringify(g).includes('"' + G.word + '"')); if (type === 'bingo') assert(g.cards === null) }
      if (type === 'bomb') for (let i = 0; i < n; i++) { const g = E.view(S, i, now).G; assert(g.left === undefined && g.at === undefined && g.until === undefined && g.pens === undefined) }
      if (type === 'yut') { for (const j of G.seats) for (const q of G.seats) if (j !== q) for (const a of G.pos[j]) if (a.n >= 0 && a.n < 99) assert(!G.pos[q].some(b => b.n === a.n), '다른 사람 말이 한 칸에') ; if (G.walk && G.walk.ate.length && G.st === 'walk') stat.eat++ }
      if (type === 'ice' && G.st === 'aim') for (let i = 0; i < n; i++) { const g = E.view(S, i, now).G; assert(g.play === null && !('dash' in g), '돌진 방향이 샘') }
      if (type === 'marble') { let sum = G.fund; for (const j of G.seats) { sum += G.cash[j]; assert(G.cash[j] >= 0) } for (const q in G.own) assert(!G.out[G.own[q][0]] && G.own[q][1] > 0 && G.own[q][1] < 5 && E.CITY[q][1]) }
      if (type === 'snow') assert(G.h.length === 85 && G.h.every(q => Number.isInteger(q) && q >= 35 && q <= 480) && G.seats.every(j => G.hp[j] >= 0 && Math.abs(G.x[j]) < 6.9));
      const r = ri(20), i = ['sutda', 'draw', 'yut', 'bomb', 'indian', 'bingo', 'snow', 'marble'].includes(type) || (type === 'wheel' && G.st !== 'mission') && G.turn >= 0 ? G.turn : ri(n);
      if (r === 0 || ['run', 'redo', 'boom'].includes(G.ph) || ['roll', 'walk', 'spin', 'show', 'wait', 'fly', 'boom', 'storm', 'move', 'note', 'slide'].includes(G.st)) { now = G.until ? G.until + 1 : now; E.tick(S, now) }
      else if (type === 'liar') E.act(S, i, G.ph === 'talk' ? { t: 'next', at: G.at } : G.ph === 'vote' ? { t: 'vote', v: ri(n) } : { t: 'guess', v: G.choices[ri(8)] }, now);
      else if (type === 'auction') E.act(S, i, { t: 'bid', v: ri(16) }, now);
      else if (type === 'ladder') E.act(S, i, { t: 'pick', v: ri(n) }, now);
      else if (type === 'draw') { E.act(S, i, { t: 'draw', v: 1 + ri(100) }, now); assert(!E.act(S, (G.turn + 1) % n === G.turn ? 99 : (G.turn + 1) % n, { t: 'draw', v: 1 }, now) || S.G.ph === 'result') }
      else if (type === 'yut') { assert(!E.act(S, (G.seats.find(j => j !== G.turn)), { t: 'throw' }, now)); const o = (E.view(S, i, now).G.opts || [])[0]; E.act(S, i, G.st === 'throw' ? { t: 'throw' } : ri(4) ? { t: 'move', p: o.p, q: o.q } : { t: 'move', p: ri(3), q: ri(4) }, now) }
      else if (type === 'bomb') { now += 300 + ri(1500); if (now >= G.until) E.tick(S, now); else E.act(S, i, { t: 'pass', v: ri(n) }, now) }
      else if (type === 'indian') E.act(S, i, { t: 'ind', v: ['call', 'call', 'up', 'up', 'die'][ri(5)] }, now);
      else if (type === 'mugung') { now += 200; if (now >= G.until) E.tick(S, now); else E.act(S, i, ri(9) ? { t: 'run', v: 1 + ri(9), k: G.k } : { t: 'caught', k: G.k }, now) }
      else if (G.ph === 'arc') { now += 1500; const v0 = G.sc[i]; assert(!E.act(S, i, { t: 'sc', id: '딴판', v: 9e5 }, now)); if (now >= G.until) E.tick(S, now); else { E.act(S, i, { t: 'sc', id: G.id, v: ri(3000), end: ri(12) === 0 }, now); assert(G.sc[i] >= v0) } }
      else if (type === 'sketch') E.act(S, i, i === G.turn ? [{ t: 'ink', v: 'abcd ', cl: G.cl }, { t: 'clear' }, { t: 'other' }][ri(3)] : { t: 'say', v: ri(6) ? '틀린말' : G.word }, now);
      else if (type === 'bingo') E.act(S, i, { t: 'call', v: ri(27) }, now);
      else if (type === 'wheel') E.act(S, i, G.st === 'ready' ? { t: 'spin' } : { t: 'judge', v: ri(2) === 1 }, now);
      else if (type === 'snow') { const q = { t: 'shot', n: G.sn, k: ['n', 'big', 'tri'][ri(3)], a: ri(181), p: 10 + ri(91) }; assert(!E.act(S, G.seats.find(j => j !== i), q, now) && !E.act(S, i, { ...q, n: -1 }, now) && !E.act(S, i, { ...q, p: 200 }, now)); E.act(S, i, q, now) }
      else if (type === 'marble') { const o = E.view(S, i, now).G.opts || []; assert(!E.act(S, i, { t: 'mb', n: -1, v: 0 }, now)); E.act(S, i, { t: 'mb', n: G.sn, v: G.st === 'trip' ? ri(21) : G.st === 'ask' ? o.length && ri(5) ? o[ri(o.length)].k + o[ri(o.length)].lv : 'no' : 0 }, now) }
      else if (type === 'ice') { const a = E.rnd() * 6.283, k = ri(101); E.act(S, i, { t: 'dash', n: G.sn, x: Math.round(Math.cos(a) * k), y: Math.round(Math.sin(a) * k) }, now) }
      else if (type === 'race') E.act(S, i, { t: 'pick', v: ri(4) }, now);
      else E.act(S, i, { t: 'sutda', v: ['call', 'call', 'die', 'bbing', 'ddadang', 'half', 'half'][ri(7)] }, now);
      if (type === 'sutda' && Object.values(G.say).includes('올인')) stat.allin++;
      const sum = S.players.reduce((s, p) => s + p.chips, 0);
      assert(S.players.every(p => p.chips >= 0 && Number.isInteger(p.chips)));
      if (S.G.ph === 'result') assert.equal(sum, n * 100, type + ' 칩 합계');
    }
    if (S.G.show) stat.show++;
    if (type === 'ladder') assert.equal(new Set(Object.values(S.G.end)).size, S.G.seats.length, '사다리 도착 칸 겹침');
    if (type === 'draw') assert.equal(S.G.pot, 0);
    assert.equal(S.G.delta.reduce((a, b) => a + b, 0), 0);
    const net = S.players.map(p => p.chips - 100); E.settle(S).forEach(x => { net[x.from] += x.n; net[x.to] -= x.n }); assert(net.every(x => x === 0));
  }
  if (S.G) E.act(S, 0, { t: 'menu' }, now);
  if (S.round && E.act(S, 0, { t: 'award' }, now)) { // 시상식: 끝까지 가고, 발표 전에는 이름이 새지 않고, 모두 상을 하나씩
    stat.award++; const ch = S.players.map(p => p.chips).join(), got = new Set(); assert(!E.act(S, 1, { t: 'an', n: -1 }, now));
    for (let q = 0; S.G.st !== 'end'; q++) { assert(q < 30); assert(E.act(S, 0, { t: 'an', n: S.G.at }, now)); if (S.G.st === 'end') break; assert(E.view(S, 1, now).G.now.who === undefined); now = S.G.until + 1; E.tick(S, now); E.view(S, 1, now).G.now.who.forEach(i => got.add(i)) }
    assert(E.act(S, 1, { t: 'msg', v: '메리 크리스마스' }, now)); assert.equal(got.size, E.view(S, 0, now).G.seats.length); assert(E.act(S, 0, { t: 'cancel' }, now)); assert.equal(ch, S.players.map(p => p.chips).join());
  }
  if (S.players.some(p => p.chips === 0)) stat.bust++;
}
// 연습 상대끼리 끝까지: 규칙에 어긋난 수를 두거나 멈추지 않는지
const len = {}, wins = {}, steps = []; let yms = 0;
for (let t = 0; t < 400; t++) {
  const S = E.create(); S.solo = true; for (let i = 0; i < 4; i++) E.join(S, 'b' + i, 'b' + i);
  for (const type of ['auction', 'race', 'ladder', 'draw', 'yut', 'bomb', 'wheel', 'indian', 'mugung', 'sketch', 'bingo', 'pang', 'fly', 'run', 'car', 'pair', 'snow', 'marble', 'ice', 'sutda', 'sutda', 'sutda']) {
    let now = 1; if (!E.start(S, type, now)) continue; const L = len[type] = len[type] || { n: 0, ms: 0, max: 0, moves: 0 };
    for (let k = 0; S.G.ph !== 'result'; k++) {
      assert(k < 1500, '연습 상대 멈춤 ' + type); let did = false; if (type === 'yut') steps.push(0); if (type === 'bomb') { now += 900; if (now >= S.G.until) { E.tick(S, now); continue } }
      for (let i = 0; i < 4 && S.G.ph !== 'result'; i++) { const a = E.bot(S, i, now); if (a) { assert(E.act(S, i, a, now), '연습 상대가 못 두는 수 ' + JSON.stringify(a)); did = true } }
      if (type === 'snow' && S.G.st === 'aim' && !did) { now += 2100; continue } if (type === 'mugung' || S.G.ph === 'arc') { now += 700; if (now >= S.G.until) E.tick(S, now); continue } if (type === 'sketch') { if (S.G.st === 'draw' && E.rnd() < .5) E.act(S, 0, { t: 'ink', v: 'a'.repeat(80), cl: S.G.cl }, now); now += 1500; if (now >= S.G.until) E.tick(S, now); continue }
      if (!did && S.G.ph !== 'result') { assert(['run', 'redo', 'boom', 'bomb'].includes(S.G.ph) || ['roll', 'walk', 'spin', 'show', 'fly', 'boom', 'storm', 'move', 'note', 'slide', 'aim'].includes(S.G.st), type + S.G.st); if (type === 'yut') yms += S.G.until - now; now = S.G.until + 1; E.tick(S, now) }
    }
    L.n++; L.ms += now; L.max = Math.max(L.max, now);
    if (type === 'sutda') { const k = S.G.show ? '패 까기' : '모두 다이'; wins[k] = (wins[k] || 0) + 1 }
    assert.equal(S.players.reduce((a, p) => a + p.chips, 0), 400);
  }
  assert(!E.start(S, 'liar', 1));
}
for (const t of ['snow', 'marble', 'ice']) console.log(t, '연습 한 판 평균 ' + Math.round(len[t].ms / len[t].n / 1000) + '초, 가장 긴 판 ' + Math.round(len[t].max / 1000) + '초 (고르는 시간 빼고)');
console.log('모두 통과', stat, wins, '윷놀이 한 판 평균 ' + (yms / 400 / 60000).toFixed(1) + '분 + 고르는 시간');

// 손맛 게임: 판이 늘 꽉 차고 놓을 수가 있는지, 같은 씨앗은 같은 판인지, 지나갈 길이 있는지
const A = require('./arcade.js');
for (let s = 1; s <= 40; s++) {
  const g = new A.Pang(s * 7919), h = new A.Pang(s * 7919); assert.equal(JSON.stringify(g.b), JSON.stringify(h.b)); assert(!g.runs().length && g.move()); let last = 0;
  for (let t = 0, w = 0; t < 60; t += 1 / 60) { g.step(1 / 60); g.ev = []; assert(g.score >= last); last = g.score; for (const a of g.b) assert(a.length === 7 && a.every(x => x.k >= 0 && x.k < 8)); if (ri(20) === 0) g.swipe(ri(7), ri(7), ...[[1, 0], [0, 1], [-1, 0], [0, -1]][ri(4)]); if (ri(30) === 0) g.tap(ri(7), ri(7)); if (g.ph === 'idle') { assert(!g.runs().length, '맞은 줄이 남음'); const m = g.move(); assert(m, '막힌 판'); if ((w -= 1 / 60) < 0) { w = .8; g.swipe(...m) } } }
  assert(g.score > 5000);
  const f = new A.Fly(s * 7919); let p = 0; while (f.t < 75 && !f.dead) { f.step(1 / 60); f.ev = []; if (Math.floor(f.t * 5) !== p) { p = Math.floor(f.t * 5); f.auto() } assert(f.foe.length < 60 && f.item.length < 80 && f.hp <= 3 && Math.abs(f.x) < 2.3) } assert(f.t > 8);
}
// 달리기: 코스가 같고 끝까지 갈 만한지, 배달차: 줄마다 빈 차선이 있는지, 짝 맞추기: 막히지 않고 이은 길이 규칙에 맞는지
for (let s = 1; s <= 40; s++) {
  const a = new A.Run(s * 7919), b = new A.Run(s * 7919), way = []; b.pow = 5; for (let i = 0; i < 600; i++) { a.step(1 / 60); b.step(1 / 60); b.hp = a.hp = 3 } while (a.next < 200) a.course(); while (b.next < 200) b.course(); const last = g => g.ob.filter(o => o.x > 100 && o.x < 190).map(o => o.k + ':' + o.x.toFixed(4)).join(); assert.equal(last(a), last(b), '달리기 길이 다름');
  const f = new A.Run(s * 7919); let p = 0; while (f.t < 75 && !f.dead) { const y = f.score; f.step(1 / 60); f.ev = []; assert(f.score >= y); if (f.t - p > .06) { p = f.t; f.auto() } assert(f.ob.length < 40 && f.item.length < 90 && f.y >= 0 && f.y < 4.6 && f.hp <= 3) } assert(f.t > 12);
  const c = new A.Car(s * 7919); p = 0; while (c.t < 60) { const y = c.score; c.step(1 / 60); c.ev = []; assert(c.score >= y && c.car.length < 40 && c.x > -.01 && c.x < 3.01); const top = c.car.filter(q => q.y > 44); assert(new Set(top.map(q => q.l)).size < 4, '막힌 줄'); if (c.t - p > .15) { p = c.t; ri(12) ? c.auto() : c.go(ri(2) * 2 - 1) } } assert(c.score > 12000);
  const g = new A.Pair(s * 7919), h = new A.Pair(s * 7919); assert.equal(JSON.stringify(g.b), JSON.stringify(h.b)); for (let i = 0; i < 90; i++) { const cnt = Array(A.PK).fill(0); g.b.flat().forEach(t => t && cnt[t.k]++); assert(cnt.every(n => n % 2 === 0)); const m = g.move(); assert(m, '막힌 짝판'); const w = g.path(...m); assert(w.length < 5 && w.every((q, j) => !j || q[0] === w[j - 1][0] || q[1] === w[j - 1][1])); g.tap(ri(6), ri(8)); g.step(.3); g.ev = []; const y = g.score; g.auto(); assert(g.score > y) } assert(g.lv > 2);
}
console.log('손맛 게임 검사 통과');
