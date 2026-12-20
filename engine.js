// 파티 게임 규칙과 칩 계산. 화면·통신과 분리되어 있어 node로 검사할 수 있다.
(function (root) {
const E = { rnd: Math.random };
const rint = n => Math.floor(E.rnd() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rint(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a };

const ANTE = 2, LIAR = 5, HORSE = 10, MAX = 6;
const BOX = [-4, -2, 0, 2, 4, 7, 12];
const DEER = ['루돌프', '번개', '눈송이', '방울이'];
const MIN = { liar: 3, auction: 2, race: 2, sutda: 2 };
const WORDS = {
  '음식': ['김치찌개', '짜장면', '삼겹살', '떡볶이', '냉면', '치킨', '피자', '비빔밥', '김밥', '라면', '족발', '초밥'],
  '동물': ['강아지', '고양이', '코끼리', '기린', '펭귄', '호랑이', '토끼', '원숭이', '돼지', '악어', '캥거루', '독수리'],
  '장소': ['찜질방', '노래방', '병원', '공항', '놀이공원', '영화관', '은행', '학교', '편의점', '캠핑장', '고속도로 휴게소', '주유소'],
  '크리스마스': ['산타', '루돌프', '트리', '선물', '양말', '썰매', '눈사람', '케이크', '캐럴', '굴뚝', '장갑', '종'],
  '직업': ['의사', '소방관', '경찰', '요리사', '선생님', '택시기사', '가수', '농부', '미용사', '군인', '변호사', '어부'],
  '집 안 물건': ['냉장고', '세탁기', '선풍기', '텔레비전', '청소기', '베개', '거울', '칫솔', '우산', '가위', '시계', '리모컨'],
  '운동': ['축구', '야구', '볼링', '수영', '골프', '탁구', '스키', '등산', '낚시', '배드민턴', '줄넘기', '태권도'],
  '탈것': ['버스', '택시', '지하철', '비행기', '자전거', '오토바이', '트럭', '구급차', '배', '기차', '킥보드', '헬리콥터'],
  '과일·간식': ['수박', '바나나', '딸기', '귤', '포도', '붕어빵', '호떡', '아이스크림', '초콜릿', '팝콘', '군고구마', '찹쌀떡'],
  '몸에 걸치는 것': ['안경', '모자', '목도리', '반지', '양복', '한복', '슬리퍼', '장화', '마스크', '넥타이', '귀걸이', '잠옷']
};

/* ---------- 섯다 ---------- */
const DECK = [];
for (let m = 1; m <= 10; m++) {
  const first = [1, 3, 8].includes(m) ? '광' : '열';
  DECK.push({ m, k: first }, { m, k: m === 8 ? '열' : '띠' });
}
function hand(a, b) {
  if (a.m > b.m) [a, b] = [b, a];
  const key = a.m + '-' + b.m, both = k => a.k === k && b.k === k;
  if (key === '3-8' && both('광')) return { r: 50, name: '38광땡' };
  if ((key === '1-3' || key === '1-8') && both('광')) return { r: 40, name: (key === '1-3' ? '13' : '18') + '광땡' };
  if (a.m === b.m) return { r: 20 + a.m, name: (a.m === 10 ? '장' : a.m) + '땡' };
  if (key === '4-7' && both('열')) return { r: 1, name: '암행어사', sp: 'amhaeng' };
  if (key === '3-7' && a.k === '광' && b.k === '열') return { r: 0, name: '땡잡이', sp: 'ttaeng' };
  if (key === '4-9') return both('열') ? { r: 3, name: '멍텅구리 구사', sp: 'mung' } : { r: 3, name: '구사', sp: 'gusa' };
  const named = { '1-2': [15, '알리'], '1-4': [14, '독사'], '1-9': [13, '구삥'], '1-10': [12, '장삥'], '4-10': [11, '장사'], '4-6': [10, '세륙'] }[key];
  if (named) return { r: named[0], name: named[1] };
  const n = (a.m + b.m) % 10;
  return { r: n, name: n === 9 ? '갑오' : n === 0 ? '망통' : n + '끗' };
}
// hands: [{i, h}] → 이긴 사람 번호들
function winners(hands) {
  const top = Math.max(...hands.map(x => x.h.r));
  const power = h => h.sp === 'ttaeng' && top >= 21 && top <= 29 ? 29.5 : h.sp === 'amhaeng' && top === 40 ? 45 : h.r;
  const best = Math.max(...hands.map(x => power(x.h)));
  return hands.filter(x => power(x.h) === best).map(x => x.i);
}
function isRedo(hands) {
  const top = Math.max(...hands.map(x => x.h.r));
  return hands.some(x => (x.h.sp === 'gusa' && top <= 15) || (x.h.sp === 'mung' && top <= 29));
}
const live = G => G.seats.filter(i => G.live[i]);
const pot = G => G.seats.reduce((s, i) => s + G.put[i], 0);
const others = (S, G, i) => live(G).filter(j => j !== i && S.players[j].chips > 0).length;
function put(S, G, i, n) { n = Math.min(n, S.players[i].chips); S.players[i].chips -= n; G.put[i] += n; G.bet[i] += n }

function dealStreet(S, G, n, now) {
  G.street = n; G.cur = 0; G.raises = 0; G.ph = 'bet';
  for (const i of G.seats) { G.bet[i] = 0; G.acted[i] = false; G.say[i] = G.live[i] ? '' : '다이' }
  for (const i of live(G)) G.cards[i].push(G.deck.pop());
  G.turn = G.seats[(G.seats.indexOf(G.seon) + G.seats.length - 1) % G.seats.length];
  advance(S, G, now);
}
function advance(S, G, now) {
  const alive = live(G);
  if (alive.length === 1) return sutdaEnd(S, G, false);
  const at = G.seats.indexOf(G.turn);
  for (let k = 1; k <= G.seats.length; k++) {
    const i = G.seats[(at + k) % G.seats.length];
    if (G.live[i] && S.players[i].chips > 0 && (G.bet[i] < G.cur || (!G.acted[i] && others(S, G, i) > 0))) {
      G.turn = i; G.until = now + 40000; return;
    }
  }
  if (G.street === 1) return dealStreet(S, G, 2, now);
  const hands = alive.map(i => ({ i, h: hand(...G.cards[i]) }));
  if (isRedo(hands)) { G.ph = 'redo'; G.turn = -1; G.until = now + 7000; return }
  sutdaEnd(S, G, true);
}
function sutdaEnd(S, G, show) {
  const before = S.players.map(p => p.chips), alive = live(G), total = pot(G);
  // 올인한 사람은 자기가 낸 만큼까지만 가져간다
  const levels = [...new Set(alive.map(i => G.put[i]))].sort((a, b) => a - b);
  let prev = 0, paid = 0, main = null;
  levels.forEach((lv, n) => {
    const last = n === levels.length - 1;
    let sum = G.seats.reduce((s, i) => s + Math.max(0, (last ? G.put[i] : Math.min(G.put[i], lv)) - prev), 0);
    const el = alive.filter(i => G.put[i] >= lv);
    const win = el.length === 1 ? el : winners(el.map(i => ({ i, h: hand(...G.cards[i]) })));
    if (!main) main = win;
    win.forEach((i, k) => { S.players[i].chips += Math.floor(sum / win.length) + (k < sum % win.length ? 1 : 0) });
    paid += sum; prev = lv;
  });
  if (paid !== total) throw new Error('판돈 계산 오류 ' + paid + '/' + total);
  G.show = show; G.win = main; G.total = total; G.turn = -1;
  S.seon = main[0];
  const names = main.map(i => S.players[i].name).join(', ');
  finish(S, show ? `${names} 승리! ${hand(...G.cards[main[0]]).name}` : `${names} 승리!`,
    show ? (main.length > 1 ? `끗수가 같아서 판돈 ${total}개를 나눠 가졌어요.` : `판돈 ${total}개짜리 판이었어요.`) : '모두 다이해서 패를 보여 주지 않고 이겼어요.');
}
function sutdaOpts(S, G, i) {
  if (G.ph !== 'bet' || G.turn !== i) return null;
  const c = S.players[i].chips, need = Math.min(c, G.cur - G.bet[i]), o = { need, check: G.cur === G.bet[i] };
  const can = G.raises < 4 && others(S, G, i) > 0 && c > G.cur - G.bet[i];
  const cost = to => Math.min(c, to - G.bet[i]);
  if (can) {
    if (G.cur === 0) o.bbing = cost(ANTE); else o.ddadang = cost(G.cur * 2);
    o.half = cost(G.cur + Math.max(ANTE, Math.floor((pot(G) + need) / 2)));
  }
  return o;
}
function sutdaAct(S, G, i, d, now) {
  const o = sutdaOpts(S, G, i); if (!o) return false;
  if (d === 'die') { if (o.check) return false; G.live[i] = false; G.say[i] = '다이' }
  else if (d === 'call') { G.say[i] = o.check ? '체크' : '콜'; put(S, G, i, o.need) }
  else if (['bbing', 'ddadang', 'half'].includes(d) && o[d]) {
    put(S, G, i, o[d]); G.cur = Math.max(G.cur, G.bet[i]); G.raises++;
    G.say[i] = { bbing: '삥', ddadang: '따당', half: '하프' }[d];
  } else return false;
  if (G.live[i] && S.players[i].chips === 0) G.say[i] = '올인';
  G.acted[i] = true; advance(S, G, now); return true;
}

/* ---------- 공통 ---------- */
E.create = (start = 100, won = 50) => ({ players: [], start, won, round: 0, seon: 0, used: [], G: null });
E.join = (S, id, name) => {
  let i = S.players.findIndex(p => p.id === id);
  if (i >= 0) { S.players[i].on = true; return i }
  if (S.players.length >= MAX) return '자리가 꽉 찼어요 (최대 6명)';
  if (S.players.some(p => p.name === name)) return '같은 이름이 있어요. 다른 이름으로 해 주세요';
  S.players.push({ id, name, chips: S.start, on: true });
  return S.players.length - 1;
};
// 한 사람이 여러 명에게 똑같이 준다. 칩이 모자라면 있는 만큼만 고르게 나눈다.
function payEach(S, from, tos, n) {
  const p = S.players[from], all = Math.min(p.chips, n * tos.length);
  tos.forEach((t, k) => { const x = Math.floor(all / tos.length) + (k < all % tos.length ? 1 : 0); p.chips -= x; S.players[t].chips += x });
}
const takeEach = (S, to, froms, n) => froms.forEach(f => payEach(S, f, [to], n));
function finish(S, title, text) {
  const G = S.G; G.ph = 'result'; G.until = 0; G.title = title; G.text = text;
  G.delta = S.players.map((p, i) => p.chips - (G.before[i] ?? p.chips)); S.round++;
}
E.canStart = (S, type) => {
  const n = S.players.filter(p => p.on && (type !== 'sutda' || p.chips > 0)).length;
  return n >= MIN[type] ? '' : type === 'sutda' && S.players.filter(p => p.on).length >= 2 ? '칩이 있는 사람이 2명 이상이어야 해요' : `${MIN[type]}명부터 할 수 있어요`;
};
E.start = (S, type, now) => {
  if (!MIN[type] || E.canStart(S, type)) return false;
  let seats = S.players.map((p, i) => i).filter(i => S.players[i].on && (type !== 'sutda' || S.players[i].chips > 0));
  const G = S.G = { type, seats, id: S.round + '-' + rint(1e9), before: S.players.map(p => p.chips), until: 0 };
  if (type === 'liar') {
    let pool = Object.entries(WORDS).flatMap(([c, ws]) => ws.map(w => [c, w])).filter(([c, w]) => !S.used.includes(c + w));
    const [c, w] = pool[rint(pool.length)];
    S.used.push(c + w); if (S.used.length > 80) S.used.shift();
    Object.assign(G, { ph: 'talk', cat: c, word: w, liar: seats[rint(seats.length)], seats: shuffle(seats), at: 0, votes: {},
      choices: shuffle([w, ...shuffle(WORDS[c].filter(x => x !== w)).slice(0, 7)]) });
  } else if (type === 'auction') {
    const b = shuffle(BOX); G.ph = 'bid'; G.box = b[0]; G.hint = {}; G.bids = {};
    seats.forEach((i, k) => G.hint[i] = b[k + 1]); G.until = now + 60000;
  } else if (type === 'race') {
    G.ph = 'pick'; G.odds = shuffle([40, 30, 20, 10]); G.pick = {}; G.until = now + 45000;
  } else {
    if (!seats.includes(S.seon)) S.seon = seats[0];
    Object.assign(G, { seon: S.seon, deck: shuffle(DECK), cards: {}, live: {}, put: {}, bet: {}, acted: {}, say: {} });
    for (const i of seats) { G.cards[i] = []; G.live[i] = true; G.put[i] = 0; G.bet[i] = 0; put(S, G, i, ANTE) }
    dealStreet(S, G, 1, now);
  }
  return true;
};
function endVote(S, G, now) {
  const c = {}; Object.values(G.votes).forEach(v => c[v] = (c[v] || 0) + 1);
  const top = Math.max(0, ...Object.values(c)), who = Object.keys(c).filter(k => c[k] === top).map(Number);
  if (who.length === 1 && who[0] === G.liar) { G.ph = 'guess'; G.until = now + 40000; return }
  takeEach(S, G.liar, G.seats.filter(i => i !== G.liar), LIAR);
  finish(S, `라이어 ${S.players[G.liar].name} 승리!`, `들키지 않았어요. 제시어는 "${G.word}"였어요.`);
}
function endGuess(S, G, w) {
  const name = S.players[G.liar].name;
  if (w === G.word) return finish(S, '라이어가 제시어를 맞혔어요!', `${name} 님이 들켰지만 "${G.word}"를 맞혀서 비겼어요.`);
  payEach(S, G.liar, G.seats.filter(i => i !== G.liar), LIAR);
  finish(S, `라이어 ${name} 검거!`, `제시어는 "${G.word}"였어요.`);
}
function endBid(S, G) {
  const cnt = {}; G.seats.forEach(i => { const b = G.bids[i] || 0; if (b > 0) cnt[b] = (cnt[b] || 0) + 1 });
  const best = Math.max(0, ...Object.keys(cnt).filter(b => cnt[b] === 1).map(Number));
  if (!best) { G.win = -1; return finish(S, '낙찰된 사람이 없어요', '모두 포기했거나 금액이 겹쳤어요.') }
  const w = G.win = G.seats.find(i => G.bids[i] === best), o = G.seats.filter(i => i !== w);
  payEach(S, w, o, best);
  if (G.box >= 0) takeEach(S, w, o, G.box); else payEach(S, w, o, -G.box);
  finish(S, `${S.players[w].name} 낙찰!`, `한 사람에게 ${best}개씩 주고 상자를 열었어요.`);
}
function startRace(S, G, now) {
  G.stake = {};
  for (const i of G.seats) if (G.pick[i] != null) { const n = Math.min(HORSE, S.players[i].chips); S.players[i].chips -= n; G.stake[i] = n }
  let r = rint(100); G.first = G.odds.findIndex(o => (r -= o) < 0);
  G.run = DEER.map((_, d) => {
    const end = d === G.first ? 1 : .82 + E.rnd() * .14;
    return [0, ...Array.from({ length: 9 }, () => E.rnd() * end * .97).sort((a, b) => a - b), end].map(x => Math.round(x * 1000) / 1000);
  });
  G.ph = 'run'; G.until = now + 11500;
}
function endRace(S, G) {
  const ids = Object.keys(G.stake).map(Number), sum = ids.reduce((s, i) => s + G.stake[i], 0);
  const win = ids.filter(i => G.pick[i] === G.first), w = win.reduce((s, i) => s + G.stake[i], 0), title = `${DEER[G.first]} 1등!`;
  if (!w) {
    for (const i of ids) S.players[i].chips += G.stake[i];
    return finish(S, title, '맞힌 사람이 없어서 건 칩을 돌려드렸어요.');
  }
  let left = sum; const got = win.map(i => { const x = Math.floor(sum * G.stake[i] / w); left -= x; return x });
  win.forEach((i, k) => S.players[i].chips += got[k] + (k < left ? 1 : 0));
  finish(S, title, win.length === ids.length ? '모두 같은 순록을 골라서 본전이에요.' : `${win.map(i => S.players[i].name).join(', ')} 님이 ${sum}개를 가져갔어요.`);
}
E.act = (S, i, a, now) => {
  const G = S.G; if (!a || !S.players[i]) return false;
  if (i === 0) { // 방장만
    if (a.t === 'start' && (!G || G.ph === 'result')) return E.start(S, a.g, now);
    if (a.t === 'menu' && G && G.ph === 'result') { S.G = null; return true }
    if (a.t === 'cancel' && G && G.ph !== 'result') { S.players.forEach((p, k) => { if (G.before[k] != null) p.chips = G.before[k] }); S.G = null; return true }
    if (a.t === 'reset' && !G) { S.players = S.players.filter((p, k) => k === 0 || p.on); S.players.forEach(p => p.chips = S.start); S.round = 0; S.seon = 0; return true }
    if (a.t === 'won' && !G && S.round === 0 && [0, 10, 50, 100].includes(a.v)) { S.won = a.v; return true }
  }
  if (!G || !G.seats.includes(i)) return false;
  if (G.type === 'liar') {
    if (a.t === 'next' && G.ph === 'talk' && a.at === G.at && (i === 0 || G.seats[G.at % G.seats.length] === i)) {
      if (++G.at >= G.seats.length * 2) { G.ph = 'vote'; G.until = now + 120000 } return true;
    }
    if (a.t === 'vote' && G.ph === 'vote' && G.votes[i] == null && a.v !== i && G.seats.includes(a.v)) {
      G.votes[i] = a.v; if (Object.keys(G.votes).length === G.seats.length) endVote(S, G, now); return true;
    }
    if (a.t === 'guess' && G.ph === 'guess' && i === G.liar && G.choices.includes(a.v)) { endGuess(S, G, a.v); return true }
  }
  if (G.type === 'auction' && a.t === 'bid' && G.ph === 'bid' && G.bids[i] == null && Number.isInteger(a.v) && a.v >= 0 && a.v <= E.maxBid(S, i)) {
    G.bids[i] = a.v; if (Object.keys(G.bids).length === G.seats.length) endBid(S, G); return true;
  }
  if (G.type === 'race' && a.t === 'pick' && G.ph === 'pick' && G.pick[i] == null && Number.isInteger(a.v) && a.v >= 0 && a.v < 4) {
    G.pick[i] = a.v; if (Object.keys(G.pick).length === G.seats.length) startRace(S, G, now); return true;
  }
  if (G.type === 'sutda' && a.t === 'sutda') return sutdaAct(S, G, i, a.v, now);
  return false;
};
E.maxBid = (S, i) => Math.min(15, Math.floor(S.players[i].chips / (S.G.seats.length - 1)));
E.tick = (S, now) => {
  const G = S.G; if (!G || !G.until || now < G.until) return false;
  if (G.ph === 'vote') endVote(S, G, now);
  else if (G.ph === 'guess') endGuess(S, G, null);
  else if (G.ph === 'bid') endBid(S, G);
  else if (G.ph === 'pick') startRace(S, G, now);
  else if (G.ph === 'run') endRace(S, G);
  else if (G.ph === 'redo') { G.deck = shuffle(DECK); for (const i of G.seats) G.cards[i] = []; dealStreet(S, G, 1, now) }
  else if (G.ph === 'bet') sutdaAct(S, G, G.turn, G.cur === G.bet[G.turn] ? 'call' : 'die', now);
  return true;
};
E.settle = S => {
  const net = S.players.map(p => p.chips - S.start), out = [];
  const m = net.map((v, i) => ({ v, i })), lose = m.filter(x => x.v < 0).sort((a, b) => a.v - b.v), win = m.filter(x => x.v > 0).sort((a, b) => b.v - a.v);
  for (const l of lose) for (const w of win) { const n = Math.min(-l.v, w.v); if (n > 0) { out.push({ from: l.i, to: w.i, n }); l.v += n; w.v -= n } }
  return out;
};
// 각 핸드폰에는 그 사람이 봐도 되는 것만 보낸다
E.view = (S, me, now) => {
  const G = S.G, v = { me, start: S.start, won: S.won, round: S.round, players: S.players.map(p => ({ name: p.name, chips: p.chips, on: p.on })), settle: E.settle(S), G: null };
  if (!G) { v.can = Object.fromEntries(Object.keys(MIN).map(t => [t, E.canStart(S, t)])); return v }
  const done = G.ph === 'result', mine = G.seats.includes(me);
  const g = v.G = { type: G.type, id: G.id, ph: G.ph, seats: G.seats, mine, left: G.until ? Math.max(0, G.until - now) : 0, title: G.title, text: G.text, delta: G.delta };
  if (done) g.again = E.canStart(S, G.type);
  if (G.type === 'liar') {
    Object.assign(g, { cat: G.cat, at: G.at, voted: Object.keys(G.votes).map(Number), myVote: G.votes[me] });
    if (mine) { g.isLiar = me === G.liar; if (!g.isLiar) g.word = G.word }
    if (G.ph === 'guess' || done) { g.liar = G.liar; g.votes = G.votes }
    if (G.ph === 'guess' && g.isLiar) g.choices = G.choices;
    if (done) g.word = G.word;
  } else if (G.type === 'auction') {
    Object.assign(g, { boxes: BOX, sent: Object.keys(G.bids).map(Number), myBid: G.bids[me] });
    if (mine) { g.hint = G.hint[me]; g.max = E.maxBid(S, me) }
    if (done) { g.box = G.box; g.bids = G.bids; g.win = G.win }
  } else if (G.type === 'race') {
    Object.assign(g, { odds: G.odds, stake: HORSE, sent: Object.keys(G.pick).map(Number), myPick: G.pick[me] });
    if (G.ph !== 'pick') { g.pick = G.pick; g.run = G.run }
    if (done) g.first = G.first;
  } else {
    const open = G.ph === 'redo' || (done && G.show);
    Object.assign(g, { pot: done ? G.total : pot(G), street: G.street, turn: G.turn, live: G.live, put: G.put, say: G.say, seon: G.seon, win: G.win, opts: sutdaOpts(S, G, me), cards: {}, names: {} });
    for (const i of G.seats) {
      const see = i === me || (open && G.live[i]);
      g.cards[i] = G.cards[i].map(c => see ? c : 0);
      if (see && G.cards[i].length === 2) g.names[i] = hand(...G.cards[i]).name;
    }
  }
  return v;
};
Object.assign(E, { hand, winners, isRedo, DECK, DEER, BOX, ANTE, LIAR, HORSE });
if (typeof module !== 'undefined') module.exports = E; else root.E = E;
})(this);
