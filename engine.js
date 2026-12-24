// 파티 게임 규칙과 칩 계산. 화면·통신과 분리되어 있어 node로 검사할 수 있다.
(function (root) {
const E = { rnd: Math.random };
const rint = n => Math.floor(E.rnd() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rint(i + 1); [a[i], a[j]] = [a[j], a[i]] } return a };

const ANTE = 2, LIAR = 5, HORSE = 10, MAX = 6;
const BOX = [-4, -2, 0, 2, 4, 7, 12];
const DEER = ['루돌프', '번개', '눈송이', '방울이'];
const MIN = { liar: 3, auction: 2, race: 2, sutda: 2, ladder: 2, draw: 2, yut: 2, bomb: 2, wheel: 2, indian: 2, mugung: 2, sketch: 2, bingo: 2, pang: 2, fly: 2, run: 2, car: 2, pair: 2 };
const LADDER = { 2: [10, -10], 3: [10, 0, -10], 4: [15, 5, -5, -15], 5: [15, 5, 0, -5, -15], 6: [15, 10, 5, -5, -10, -15] }, ROWS = 12;
// 뽑기판 100장: 1등 1, 2등 4, 3등 10, 선물 5, 폭탄 8, 나머지 꽝
const TICKETS = [['1', 1], ['2', 4], ['3', 10], ['gift', 5], ['bomb', 8], ['x', 72]].flatMap(([k, n]) => Array(n).fill(k));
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
    put(S, G, i, o[d]); G.cur = Math.max(G.cur, G.bet[i]); G.raises++; tally(G, i, 'brave');
    G.say[i] = { bbing: '삥', ddadang: '따당', half: '하프' }[d];
  } else return false;
  if (G.live[i] && S.players[i].chips === 0) G.say[i] = '올인';
  G.acted[i] = true; advance(S, G, now); return true;
}

/* ---------- 사다리 ---------- */
function makeRungs(n) { // rungs[줄] = 가로줄이 시작되는 칸 번호들. 옆칸끼리 붙지 않게, 칸 사이마다 3~7개로 고르게
  for (;;) {
    const g = Array.from({ length: ROWS }, () => { const row = []; for (const c of shuffle(Array.from({ length: n - 1 }, (_, k) => k))) if (!row.includes(c - 1) && !row.includes(c + 1) && E.rnd() < .6) row.push(c); return row });
    if (Array.from({ length: n - 1 }, (_, c) => g.filter(x => x.includes(c)).length).every(k => k >= 3 && k <= 7)) return g;
  }
}
E.ladderPath = (rungs, c) => [c, ...rungs.map(row => c = row.includes(c) ? c + 1 : row.includes(c - 1) ? c - 1 : c)];
function startLadder(S, G, now) {
  const free = shuffle(G.seats.map((_, c) => c).filter(c => !Object.values(G.pick).includes(c)));
  for (const i of G.seats) if (G.pick[i] == null) G.pick[i] = free.pop();
  G.rungs = makeRungs(G.seats.length); G.ph = 'run'; G.until = now + 9500;
}
function endLadder(S, G) {
  G.end = {}; for (const i of G.seats) G.end[i] = E.ladderPath(G.rungs, G.pick[i]).pop();
  const v = i => G.prize[G.end[i]], win = G.seats.filter(i => v(i) > 0), want = win.reduce((s, i) => s + v(i), 0);
  let sum = 0; for (const i of G.seats) if (v(i) < 0) { const x = Math.min(-v(i), S.players[i].chips); S.players[i].chips -= x; sum += x }
  let left = sum; const got = win.map(i => { const x = Math.floor(sum * v(i) / want); left -= x; return x });
  win.forEach((i, k) => S.players[i].chips += got[k] + (k < left ? 1 : 0));
  const top = G.seats.find(i => v(i) === Math.max(...G.prize)), last = G.seats.find(i => v(i) === Math.min(...G.prize));
  finish(S, `${S.players[top].name} 대박!`, `${S.players[last].name} 님이 꼴찌예요.` + (sum < want ? ' 칩이 모자란 사람이 있어서 있는 만큼만 나눴어요.' : ''));
}
/* ---------- 100개 뽑기 ---------- */
function drawTurn(S, G, i, now) { G.turn = i; G.until = now + (S.players[i].on ? 20000 : 1500) }
function drawAct(S, G, i, n, now) {
  if (G.turn !== i || !Number.isInteger(n) || n < 1 || n > 100 || G.open[n]) return false;
  const p = S.players[i], k = G.box[n - 1], start = p.chips;
  const pay = x => { x = Math.min(x, p.chips); p.chips -= x; G.pot += x }, take = x => { x = Math.min(x, G.pot); p.chips += x; G.pot -= x };
  pay(1);
  if (k === '1') take(G.pot); else if (k === '2') take(Math.ceil(G.pot / 2)); else if (k === '3') take(3); else if (k === 'bomb') pay(3);
  else if (k === 'gift') takeEach(S, i, G.seats.filter(j => j !== i), 1);
  G.open[n] = [k, i]; G.count++; G.last = { n, k, i, d: p.chips - start };
  if (k === '1') { G.turn = -1; finish(S, `${p.name} 1등!`, `${n}번에서 1등이 나왔어요. 모두 ${G.count}장을 뽑았어요.`) }
  else drawTurn(S, G, G.seats[(G.seats.indexOf(i) + 1) % G.seats.length], now);
  return true;
}

/* ---------- 윷놀이 ---------- */
// 칸 번호: 0 참먹이(출발·도착), 1~19 바깥길, 5·10 지름길 모서리, 22 가운데, 20·21·23·24 첫째 지름길, 25·26·27·28 둘째 지름길. -1 아직 안 나옴, 99 다 돈 말
const YUT = { '-1': '빽도', 1: '도', 2: '개', 3: '걸', 4: '윷', 5: '모' }, YUT_BET = 10, YUT_N = 2;
function yutNext(n, from, first) {
  if (n === -1) return 1; if (n === 0) return 99;
  if (first && n === 5) return 20; if (first && n === 10) return 25;
  if (n === 22) return first || from === 26 ? 27 : 23;
  return { 19: 0, 21: 22, 24: 15, 26: 22, 28: 0 }[n] ?? n + 1;
}
function yutPath(piece, k) { // 지나가는 칸들
  if (k < 0) return piece.n === -1 || piece.n === 99 ? [] : [piece.tr.length ? piece.tr[piece.tr.length - 1] : piece.n === 1 ? 0 : 19];
  const out = []; let n = piece.n, from = piece.tr[piece.tr.length - 1]; for (let j = 0; j < k && n !== 99; j++) { const x = yutNext(n, from, j === 0); from = n; n = x; out.push(n) } return out;
}
function yutOpts(G, i) { // 지금 둘 수 있는 수
  const out = [], mine = G.pos[i]; G.q.forEach((k, q) => {
    if (G.q.indexOf(k) !== q) return; const seen = {};
    mine.forEach((p, x) => {
      if (p.n === 99 || seen[p.n]) return; const path = yutPath(p, k); if (!path.length) return; seen[p.n] = 1; const to = path[path.length - 1];
      out.push({ p: x, q, k, to, n: p.n === -1 ? 1 : mine.filter(y => y.n === p.n).length, home: p.n === -1, done: to === 99, stack: to !== 99 && mine.some((y, z) => y.n === to && z !== x), eat: to === 99 ? [] : G.seats.filter(j => j !== i && G.pos[j].some(y => y.n === to)) });
    });
  }); return out;
}
const yutWait = (S, G, ms) => S.players[G.turn].on ? ms : 1200;
function yutGo(S, G, now) { // 다음에 할 일
  if (G.pos[G.turn].every(p => p.n === 99)) { const p = S.players[G.turn], got = G.pot; p.chips += got; G.pot = 0; G.win = G.turn; return finish(S, `${p.name} 승리!`, `말 ${YUT_N}개가 모두 들어와서 칩 ${got}개를 가져갔어요.`) }
  if (G.more > 0) { G.st = 'throw'; G.until = now + yutWait(S, G, 20000); return }
  if (G.q.length && yutOpts(G, G.turn).length) { G.st = 'move'; G.until = now + yutWait(S, G, 30000); return }
  G.q = []; G.turn = G.seats[(G.seats.indexOf(G.turn) + 1) % G.seats.length]; G.more = 1; G.st = 'throw'; G.until = now + yutWait(S, G, 20000);
}
function yutThrow(S, G, now) {
  const s = Array.from({ length: 4 }, () => E.rnd() < .53), f = s.filter(Boolean).length, k = f === 0 ? 5 : f === 1 && s[0] ? -1 : f; // 배가 위로 온 개수. 첫 가락에 빽도 표시
  G.more--; if (k > 3) G.more++; G.q.push(k); G.roll = { n: (G.roll ? G.roll.n : 0) + 1, s, k, i: G.turn }; G.st = 'roll'; G.until = now + 2300;
}
function yutMove(S, G, o, now) {
  const i = G.turn, me = G.pos[i], p = me[o.p], path = yutPath(p, o.k), from = p.n, ps = from === -1 ? [o.p] : me.map((y, z) => z).filter(z => me[z].n === from);
  const tr = o.k < 0 ? p.tr.slice(0, -1) : [...p.tr, ...(from === -1 ? [] : [from]), ...path.slice(0, -1)]; for (const z of ps) me[z] = { n: o.to, tr: [...tr] };
  const ate = []; if (o.to !== 99) for (const j of G.seats) if (j !== i) G.pos[j].forEach((y, z) => { if (y.n === o.to) { ate.push([j, z]); G.pos[j][z] = { n: -1, tr: [] } } });
  if (ate.length) { G.more++; tally(G, i, 'eat', ate.length) } G.q.splice(o.q, 1); G.walk = { n: (G.walk ? G.walk.n : 0) + 1, i, ps, from, path, ate, k: o.k }; G.st = 'walk'; G.until = now + path.length * 330 + (ate.length ? 1300 : 700);
}
function yutBest(G, i) { const v = o => o.eat.length * 50 + (o.done ? 40 : 0) + (o.stack ? 8 : 0) + ([5, 10, 22].includes(o.to) ? 14 : 0) + Math.abs(o.k) + (o.home ? 1 : 3) - (o.k < 0 ? 4 : 0); return yutOpts(G, i).sort((a, b) => v(b) - v(a))[0] }

/* ---------- 폭탄 선물 돌리기 ---------- */
const BOOMS = 3, BOOM_PAY = 3, HOLD = 700;
const PENALTY = ['징글벨 한 소절 부르기', '산타처럼 "호호호!" 크게 웃기', '루돌프 흉내 내기', '오른쪽 사람 칭찬 세 가지 하기', '10초 동안 신나게 춤추기', '가장 웃긴 표정으로 사진 찍기', '모두와 하이파이브 하기', '올해 가장 고마웠던 일 말하기', '강아지 흉내로 인사하기', '다음 판까지 존댓말 쓰기', '한 발로 서서 새해 소원 말하기', '왼쪽 사람 어깨 주물러 주기', '좋아하는 노래 콧노래로 맞히게 하기', '눈사람처럼 10초 동안 멈춰 있기'];
function bombLight(S, G, now) { const d = 13000 + rint(17000); Object.assign(G, { ph: 'bomb', got: now, from: -1, heat: 0, at: [now + d * (.38 + E.rnd() * .1), now + d * (.66 + E.rnd() * .1), now + d * (.86 + E.rnd() * .06), now + d] }); bombNext(S, G) }
function bombNext(S, G) { G.until = S.players[G.turn].on ? G.at[G.heat] : Math.min(G.at[G.heat], G.got + 1800) }
const bombTo = (G, i) => G.seats.filter(j => j !== i && (G.seats.length < 3 || j !== G.from));
function bombPass(S, G, to, now) { G.from = G.turn; G.turn = to; G.got = now; G.passes++; bombNext(S, G) }
function bombTick(S, G, now) {
  if (G.ph === 'boom') return G.booms >= BOOMS ? bombEnd(S, G) : bombLight(S, G, now);
  if (now < G.at[G.heat]) { const t = bombTo(G, G.turn); return bombPass(S, G, t[rint(t.length)], now) }
  if (G.heat < 3) { G.heat++; return bombNext(S, G) }
  payEach(S, G.turn, G.seats.filter(j => j !== G.turn), BOOM_PAY); G.booms++; G.hit[G.turn] = (G.hit[G.turn] || 0) + 1; G.pen = G.pens[G.booms - 1]; G.ph = 'boom'; G.until = now + (S.solo ? 9000 : 60000);
}
function bombEnd(S, G) { const m = Math.max(...Object.values(G.hit)), w = Object.keys(G.hit).filter(k => G.hit[k] === m).map(k => S.players[k].name); finish(S, m > 1 ? `${w[0]} 오늘의 폭탄왕!` : '폭탄 끝!', `선물이 ${G.passes}번 오갔고 ${BOOMS}번 터졌어요.`) }

/* ---------- 산타 룰렛 ---------- */
const WHEEL = ['jack', 'pay', 'mis', 'get', 'in', 'mis', 'half', 'again', 'pay', 'mis', 'get', 'x'], TURNS = 2;
const MISSION = ['오른쪽 사람을 10초 동안 칭찬하기', '캐럴 한 소절 부르기', '산타 목소리로 자기소개하기', '눈 감고 한 발로 10초 버티기', '모두를 웃겨 보기 (15초)', '올해 최고의 순간 말하기', '옆 사람과 하트 만들기', '크리스마스 낱말 5개를 10초 안에 말하기', '루돌프 춤 추기', '가족에게 사랑한다고 말하기', '모두와 단체 사진 찍기', '새해 다짐 한 가지 외치기', '물건 하나를 10초 동안 팔아 보기', '아무 동물 흉내 내서 맞히게 하기', '끝말잇기로 왼쪽 사람 이기기', '가장 예쁜 표정 짓기'];
function wheelTurn(S, G, now) {
  if (G.left0 <= 0) { const n = G.seats.length, all = G.pot; G.seats.forEach((i, k) => S.players[i].chips += Math.floor(all / n) + (k < all % n ? 1 : 0)); G.pot = 0; const d = i => S.players[i].chips - G.before[i], w = [...G.seats].sort((a, b) => d(b) - d(a))[0]; return finish(S, d(w) > 0 ? `${S.players[w].name} 오늘의 행운왕!` : '룰렛 끝!', all ? `남은 칩 ${all}개는 똑같이 나눴어요.` : '모은 칩이 모두 나갔어요.') }
  G.st = 'ready'; G.until = now + (S.players[G.turn].on ? 20000 : 1200);
}
function wheelSpin(S, G, now) { G.res = rint(12); G.spins++; G.off = E.rnd() * .7 - .35; G.st = 'spin'; G.until = now + 5600 }
const wheelNext = (S, G, now) => { if (!G.keep) { G.left0--; G.turn = G.seats[(G.seats.indexOf(G.turn) + 1) % G.seats.length] } G.keep = false; wheelTurn(S, G, now) };
function wheelPay(S, G) {
  const i = G.turn, p = S.players[i], o = G.seats.filter(j => j !== i), k = WHEEL[G.res], a = p.chips; const take = x => { x = Math.min(x, G.pot); p.chips += x; G.pot -= x }, pay = x => { x = Math.min(x, p.chips); p.chips -= x; G.pot += x };
  if (k === 'jack') take(G.pot); else if (k === 'half') take(Math.ceil(G.pot / 2)); else if (k === 'get') takeEach(S, i, o, 2); else if (k === 'pay') payEach(S, i, o, 1); else if (k === 'in') pay(3); else if (k === 'again') G.keep = true; else if (k === 'ok') take(3); else if (k === 'no') pay(2);
  return p.chips - a;
}
function wheelStop(S, G, now) {
  if (WHEEL[G.res] === 'mis') { G.st = 'mission'; G.mis = G.miss[G.mi++ % G.miss.length]; G.votes = {}; G.until = now + 60000; return }
  G.d = wheelPay(S, G); G.st = 'show'; G.until = now + 3200;
}
function wheelJudge(S, G, now) { const v = Object.values(G.votes), ok = v.filter(Boolean).length * 2 >= v.length, p = S.players[G.turn], a = p.chips; const x = Math.min(ok ? 3 : 2, ok ? G.pot : p.chips); p.chips += ok ? x : -x; G.pot += ok ? -x : x; G.ok = ok; if (ok) tally(G, G.turn, 'mis'); G.d = p.chips - a; G.st = 'show'; G.until = now + 3200 }

/* ---------- 인디언 포커: 내 카드만 못 본다 ---------- */
const IND_ANTE = 2, IND_UP = 3, IND_FINE = 5;
function indOpts(S, G, i) { if (G.ph !== 'ind' || G.turn !== i) return null; const c = S.players[i].chips, need = Math.min(G.cur - G.put[i], c); return { need, check: need === 0, up: c > need && G.raises < 4 ? Math.min(IND_UP, c - need) : 0 } }
const indPut = (S, G, i, x) => { x = Math.min(x, S.players[i].chips); S.players[i].chips -= x; G.put[i] += x };
function indGo(S, G, now) {
  const live = G.seats.filter(i => G.live[i]); if (live.length < 2) return indEnd(S, G, live);
  for (let k = 1, a = G.seats.indexOf(G.turn); k <= G.seats.length; k++) { const i = G.seats[(a + k) % G.seats.length]; if (G.live[i] && S.players[i].chips > 0 && (!G.acted[i] || G.put[i] < G.cur)) { G.turn = i; G.until = now + (S.players[i].on ? 30000 : 1200); return } }
  indEnd(S, G, live);
}
function indAct(S, G, i, d, now) {
  const o = indOpts(S, G, i); if (!o) return false;
  if (d === 'die') { if (o.check) return false; G.live[i] = false; G.say[i] = '다이'; if (G.cards[i] === 10) { const x = Math.min(IND_FINE, S.players[i].chips); S.players[i].chips -= x; G.fine += x; G.ten = i } }
  else if (d === 'call') { indPut(S, G, i, o.need); G.say[i] = o.check ? '체크' : '콜' }
  else if (d === 'up' && o.up) { indPut(S, G, i, o.need + o.up); G.cur = G.put[i]; G.raises++; G.acted = {}; G.say[i] = '올려!'; tally(G, i, 'brave') } else return false;
  if (G.live[i] && !S.players[i].chips) G.say[i] = '올인'; G.acted[i] = true; indGo(S, G, now); return true;
}
function indEnd(S, G, live) { // 덜 낸 사람은 낸 만큼만 가져간다
  const best = a => { const m = Math.max(...a.map(i => G.cards[i])); return a.filter(i => G.cards[i] === m) }, give = (a, x) => a.forEach((i, k) => { S.players[i].chips += Math.floor(x / a.length) + (k < x % a.length ? 1 : 0) }), top = best(live);
  let prev = 0; for (const L of [...new Set(G.seats.map(i => G.put[i]))].sort((a, b) => a - b)) { const x = G.seats.reduce((n, i) => n + Math.min(G.put[i], L) - Math.min(G.put[i], prev), 0), can = live.filter(i => G.put[i] >= L); give(can.length ? best(can) : top, x); prev = L }
  give(top, G.fine); G.total = indPot(G); G.win = top; G.show = live.length > 1; const nm = top.map(i => S.players[i].name).join(', ');
  finish(S, `${nm} 승리!`, (G.show ? `숫자 ${G.cards[top[0]]}로 이겼어요.` : `모두 포기했어요. ${nm} 님 숫자는 ${G.cards[top[0]]}이었어요.`) + (G.ten != null ? ` ${S.players[G.ten].name} 님은 10을 버려서 벌금 ${IND_FINE}개!` : ''));
}
const indPot = G => Object.values(G.put).reduce((a, b) => a + b, 0) + G.fine;

/* ---------- 무궁화 꽃이 피었습니다 ---------- */
const GOAL = 150, BACK_N = 25;
function mugGreen(G, now) { G.k++; G.st = 'green'; G.dur = 2200 + rint(3600); G.since = now; G.hit = []; G.until = now + G.dur }
function mugTick(S, G, now) {
  if (now > G.stop) { const m = Math.max(...G.seats.map(i => G.pos[i])); return mugEnd(S, G, G.seats.filter(i => G.pos[i] === m), '시간이 다 돼서 가장 앞선 사람이 이겼어요.') }
  if (G.st === 'green') { G.st = 'red'; G.since = now; G.until = now + 2200 + rint(1500) } else mugGreen(G, now);
}
function mugEnd(S, G, w, t) { const all = G.pot; w.forEach((i, k) => { S.players[i].chips += Math.floor(all / w.length) + (k < all % w.length ? 1 : 0); tally(G, i, 'fast') }); G.pot = 0; G.win = w; finish(S, `${w.map(i => S.players[i].name).join(', ')} 도착!`, t || `산타를 터치하고 칩 ${all}개를 가져갔어요.`) }

/* ---------- 그림 맞히기 ---------- */
const PICS = '눈사람 루돌프 산타 썰매 트리 양말 선물 종 촛불 케이크 눈꽃 장갑 목도리 굴뚝 별 달 해 구름 우산 무지개 자동차 버스 기차 비행기 배 자전거 헬리콥터 로켓 집 학교 다리 등대 나무 꽃 선인장 버섯 수박 바나나 포도 사과 딸기 당근 피자 햄버거 아이스크림 치킨 라면 김밥 붕어빵 달걀 강아지 고양이 토끼 코끼리 기린 돼지 펭귄 거북이 물고기 문어 상어 나비 벌 거미 달팽이 뱀 공룡 안경 모자 신발 가방 시계 열쇠 가위 우체통 전화기 컴퓨터 텔레비전 냉장고 선풍기 침대 의자 기타 피아노 축구공 야구 낚시 수영 스키 왕관 유령 로봇 천사 하트 풍선 텐트 사다리'.split(' '), INK_MAX = 9000;
function sketchTurn(S, G, now) {
  if (G.idx >= G.order.length) { const n = G.seats.length, all = G.pot; G.seats.forEach((i, k) => S.players[i].chips += Math.floor(all / n) + (k < all % n ? 1 : 0)); G.pot = 0; const d = i => S.players[i].chips - G.before[i], m = Math.max(...G.seats.map(d)), w = G.seats.filter(i => d(i) === m); G.win = m > 0 ? w : []; return finish(S, m > 0 ? `${w.map(i => S.players[i].name).join(', ')} 최고의 화가!` : '그림 맞히기 끝!', '맞힌 사람과 그린 사람이 칩을 2개씩 가져갔어요.') }
  const left = PICS.filter(w => !S.used.includes('g' + w)); G.word = left[rint(left.length)]; S.used.push('g' + G.word); if (S.used.length > 80) S.used.shift();
  G.turn = G.order[G.idx]; Object.assign(G, { st: 'draw', ink: '', cl: G.cl + 1, log: [], ok: null, swap: 1 }); G.until = now + (S.players[G.turn].on ? 80000 : 1500);
}
const flat = w => String(w).replace(/\s/g, '');
function sketchAct(S, G, i, a, now) {
  if (G.st !== 'draw') return false;
  if (i === G.turn) {
    if (a.t === 'ink' && a.cl === G.cl && typeof a.v === 'string' && /^[ -~]{1,3000}$/.test(a.v) && G.ink.length + a.v.length <= INK_MAX) { G.ink += a.v; return 'soft' }
    if (a.t === 'clear') { G.ink = ''; G.cl++; return true }
    if (a.t === 'other' && G.swap && !G.ink) { const left = PICS.filter(w => w !== G.word); G.word = left[rint(left.length)]; G.swap = 0; return true } return false;
  }
  if (a.t !== 'say' || typeof a.v !== 'string') return false; const v = flat(a.v).slice(0, 12); if (!v) return false; G.log.push([i, v]); if (G.log.length > 6) G.log.shift();
  if (v === G.word) { for (const j of [i, G.turn]) { const x = Math.min(2, G.pot); S.players[j].chips += x; G.pot -= x; tally(G, j, 'art') } G.ok = i; G.st = 'show'; G.until = now + 5000 } return true;
}

/* ---------- 빙고 ---------- */
const BLINES = [0, 1, 2, 3, 4].flatMap(a => [[0, 1, 2, 3, 4].map(b => a * 5 + b), [0, 1, 2, 3, 4].map(b => b * 5 + a)]).concat([[0, 6, 12, 18, 24], [4, 8, 12, 16, 20]]), BNEED = 3;
const bLines = (G, i) => BLINES.filter(l => l.every(k => G.called.includes(G.cards[i][k]))).length;
function bingoCall(S, G, i, n, now) {
  if (G.turn !== i || !Number.isInteger(n) || n < 1 || n > 25 || G.called.includes(n)) return false; G.called.push(n); G.by = i;
  const w = G.seats.filter(j => bLines(G, j) >= BNEED); if (w.length) { const all = G.pot; w.forEach((j, k) => S.players[j].chips += Math.floor(all / w.length) + (k < all % w.length ? 1 : 0)); G.pot = 0; G.win = w; finish(S, `${w.map(j => S.players[j].name).join(', ')} 빙고!`, `${G.called.length}번 만에 ${BNEED}줄을 완성해서 칩 ${all}개를 ${w.length > 1 ? '나눠 ' : ''}가져갔어요.`); return true }
  G.turn = G.seats[(G.seats.indexOf(i) + 1) % G.seats.length]; G.until = now + (S.players[G.turn].on ? 25000 : 1200); return true;
}
function bingoBest(G, i) { const c = G.cards[i], v = n => { const k = c.indexOf(n); return BLINES.filter(l => l.includes(k)).reduce((s, l) => s + 4 ** l.filter(q => G.called.includes(c[q])).length, 0) }; return c.filter(n => !G.called.includes(n)).map(n => [v(n) + E.rnd(), n]).sort((a, b) => b[0] - a[0])[0][1] }

/* ---------- 손맛 대결 다섯 가지: 각자 핸드폰에서 동시에 하고 점수만 모은다 ---------- */
const ARC = { pang: 60000, fly: 75000, run: 75000, car: 60000, pair: 75000 };
const BOTS = { pang: [16000, 20000, 1], fly: [28000, 0, 1.35, 1], run: [34000, 0, 1.15, 1], car: [34000, 26000, 1.5], pair: [8000, 6500, 1] }; // 연습 상대: 기본 점수, 차이, 오르는 모양, 중간에 끝날 수 있는지
function arcTick(S, G, now) { if (G.st === 'ready') { G.st = 'play'; G.until = now + ARC[G.type] } else if (G.st === 'play') { G.st = 'over'; G.until = now + 3000 } else arcEnd(S, G) }
function arcAct(S, G, i, a, now) {
  if (a.t !== 'sc' || a.id !== G.id || G.out[i] || !['play', 'over'].includes(G.st) || !Number.isInteger(a.v) || a.v < 0 || a.v > 3e6) return false; G.sc[i] = Math.max(G.sc[i], a.v);
  if (!a.end) return 'soft'; G.out[i] = true; if (G.seats.every(j => G.out[j] || !S.players[j].on)) arcEnd(S, G); return true;
}
function arcEnd(S, G) {
  const m = Math.max(...G.seats.map(i => G.sc[i])), w = G.win = G.seats.filter(i => G.sc[i] === m), all = G.pot; w.forEach((i, k) => { S.players[i].chips += Math.floor(all / w.length) + (k < all % w.length ? 1 : 0); if (m) tally(G, i, 'ace') }); G.pot = 0;
  finish(S, `${w.map(i => S.players[i].name).join(', ')} 1등!`, `${m.toLocaleString('ko-KR')}점으로 칩 ${all}개를 ${w.length > 1 ? '나눠 ' : ''}가져갔어요.`);
}

/* ---------- 마지막 시상식 ---------- */
const tally = (G, i, k, n = 1) => { const c = G.cnt = G.cnt || {}; (c[i] = c[i] || {})[k] = (c[i][k] || 0) + n };
const AW = [['best', '대박왕'], ['brave', '배짱왕'], ['win', '승리왕'], ['boom', '폭탄왕'], ['eat', '사냥왕'], ['fast', '번개왕'], ['art', '그림왕'], ['ace', '손맛왕'], ['mis', '미션왕'], ['lie', '거짓말왕']];
E.awards = S => {
  const st = S.st || {}, played = S.players.map((p, i) => i).filter(i => st[i] && st[i].play), ids = played.length > 1 ? played : S.players.map((p, i) => i), list = [], net = i => S.players[i].chips - S.start;
  for (const [k, n] of AW) { const v = i => (st[i] || {})[k] || 0, m = Math.max(...ids.map(v)), who = ids.filter(i => v(i) === m); if (m > 0 && who.length < 3 && who.length < ids.length && list.length < 5) list.push({ k, n, who, v: m }) }
  const low = Math.min(...ids.map(net)), top = Math.max(...ids.map(net)), champ = ids.filter(i => net(i) === top); list.reverse(); if (low < 0) list.unshift({ k: 'santa', n: '산타왕', who: ids.filter(i => net(i) === low), v: -low });
  const none = ids.filter(i => !champ.includes(i) && !list.some(a => a.who.includes(i))); if (none.length) list.unshift({ k: 'mood', n: '분위기왕', who: none, v: 0 });
  list.push({ k: 'champ', n: '챔피언', who: champ, v: S.players[champ[0]].chips }); return { ids, list, rank: [...ids].sort((a, b) => net(b) - net(a)) };
};

/* ---------- 공통 ---------- */
const ante = (S, G, n) => { G.pot = 0; for (const i of G.seats) { const x = Math.min(n, S.players[i].chips); S.players[i].chips -= x; G.pot += x } };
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
  const st = S.st = S.st || {}; if (G.hit && G.type === 'bomb') for (const i in G.hit) tally(G, i, 'boom', G.hit[i]);
  for (const i of G.seats) { const x = st[i] = st[i] || { play: 0, win: 0, best: 0 }; x.play++; if (G.delta[i] > 0) x.win++; x.best = Math.max(x.best, G.delta[i]); for (const k in (G.cnt || {})[i] || {}) x[k] = (x[k] || 0) + G.cnt[i][k] }
}
const BETS = ['sutda', 'indian'];
E.canStart = (S, type) => {
  if (S.solo && type === 'liar') return '말로 하는 게임이라 사람끼리만 할 수 있어요';
  const n = S.players.filter(p => p.on && (!BETS.includes(type) || p.chips > 0)).length;
  return n >= MIN[type] ? '' : BETS.includes(type) && S.players.filter(p => p.on).length >= 2 ? '칩이 있는 사람이 2명 이상이어야 해요' : `${MIN[type]}명부터 할 수 있어요`;
};
E.start = (S, type, now) => {
  if (!MIN[type] || E.canStart(S, type)) return false;
  let seats = S.players.map((p, i) => i).filter(i => S.players[i].on && (!BETS.includes(type) || S.players[i].chips > 0));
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
  } else if (type === 'ladder') {
    G.ph = 'pick'; G.pick = {}; G.prize = shuffle(LADDER[seats.length]); G.until = now + 30000;
  } else if (type === 'draw') {
    Object.assign(G, { ph: 'draw', seats: shuffle(seats), box: shuffle(TICKETS), open: {}, pot: 0, count: 0 });
    for (const i of seats) { const x = Math.min(5, S.players[i].chips); S.players[i].chips -= x; G.pot += x } // 시작할 때 5개씩
    drawTurn(S, G, G.seats[0], now);
  } else if (type === 'yut') {
    G.seats = shuffle(seats); ante(S, G, YUT_BET); Object.assign(G, { ph: 'yut', st: 'throw', turn: G.seats[0], more: 1, q: [], pos: Object.fromEntries(seats.map(i => [i, Array.from({ length: YUT_N }, () => ({ n: -1, tr: [] }))])) }); G.until = now + yutWait(S, G, 20000);
  } else if (type === 'indian') {
    const deck = shuffle(Array.from({ length: 20 }, (_, k) => k % 10 + 1)); Object.assign(G, { ph: 'ind', turn: seats[rint(seats.length)], cards: {}, live: {}, put: {}, say: {}, acted: {}, raises: 0, cur: IND_ANTE, fine: 0 }); for (const i of seats) { G.cards[i] = deck.pop(); G.live[i] = true; G.put[i] = 0; indPut(S, G, i, IND_ANTE) } indGo(S, G, now);
  } else if (type === 'mugung') {
    ante(S, G, 5); Object.assign(G, { ph: 'mug', k: 0, pos: Object.fromEntries(seats.map(i => [i, 0])), stop: now + 124000, st: 'wait', hit: [], since: now }); G.until = now + 4000;
  } else if (type === 'sketch') {
    ante(S, G, 5); Object.assign(G, { ph: 'sketch', order: S.solo ? [0, 0] : shuffle(seats), idx: 0, cl: 0 }); sketchTurn(S, G, now);
  } else if (type === 'bingo') {
    G.seats = shuffle(seats); ante(S, G, 5); Object.assign(G, { ph: 'bingo', cards: Object.fromEntries(seats.map(i => [i, shuffle(Array.from({ length: 25 }, (_, k) => k + 1))])), called: [], turn: G.seats[0], until: now + (S.players[G.seats[0]].on ? 25000 : 1200) });
  } else if (ARC[type]) {
    ante(S, G, 5); Object.assign(G, { ph: 'arc', st: 'ready', seed: 1 + rint(1e9), sc: Object.fromEntries(seats.map(i => [i, 0])), out: {}, until: now + 4200 });
  } else if (type === 'bomb') {
    Object.assign(G, { turn: seats[rint(seats.length)], booms: 0, passes: 0, hit: {}, pens: shuffle(PENALTY).slice(0, BOOMS) }); bombLight(S, G, now);
  } else if (type === 'wheel') {
    G.seats = shuffle(seats); ante(S, G, 5); Object.assign(G, { ph: 'wheel', turn: G.seats[0], left0: seats.length * TURNS, spins: 0, res: 0, off: 0, miss: shuffle(MISSION), mi: 0, votes: {} }); wheelTurn(S, G, now);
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
  tally(G, G.liar, 'lie'); takeEach(S, G.liar, G.seats.filter(i => i !== G.liar), LIAR);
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
    if (a.t === 'reset' && !G) { S.players = S.players.filter((p, k) => k === 0 || p.on); S.players.forEach(p => p.chips = S.start); S.round = 0; S.seon = 0; S.st = {}; S.msg = {}; return true }
    if (a.t === 'won' && !G && S.round === 0 && [0, 10, 50, 100].includes(a.v)) { S.won = a.v; return true }
  }
  if (i === 0 && a.t === 'award' && !G && S.round > 0) { const w = E.awards(S); S.G = { type: 'award', ph: 'award', st: 'intro', at: -1, list: w.list, rank: w.rank, seats: w.ids, id: 'aw' + S.round + '-' + rint(1e9), before: S.players.map(p => p.chips), until: 0 }; return true }
  if (G && G.type === 'award') {
    if (a.t === 'msg' && typeof a.v === 'string') { const v = a.v.trim().slice(0, 24); if (!v) return false; (S.msg = S.msg || {})[i] = v; return true }
    if (i === 0 && a.t === 'an' && a.n === G.at && (G.st === 'intro' || G.st === 'show')) { if (G.at + 1 < G.list.length) { G.at++; G.st = 'drum'; G.until = now + 2700 } else G.st = 'end'; return true } return false;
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
  if (G.type === 'ladder' && a.t === 'pick' && G.ph === 'pick' && G.pick[i] == null && Number.isInteger(a.v) && a.v >= 0 && a.v < G.seats.length && !Object.values(G.pick).includes(a.v)) {
    G.pick[i] = a.v; if (Object.keys(G.pick).length === G.seats.length) startLadder(S, G, now); return true;
  }
  if (G.type === 'draw' && a.t === 'draw' && G.ph === 'draw') return drawAct(S, G, i, a.v, now);
  if (G.type === 'yut' && G.ph === 'yut' && G.turn === i) {
    if (a.t === 'throw' && G.st === 'throw') { yutThrow(S, G, now); return true }
    if (a.t === 'move' && G.st === 'move') { const o = yutOpts(G, i).find(o => o.p === a.p && o.q === a.q); if (!o) return false; yutMove(S, G, o, now); return true }
  }
  if (G.type === 'bomb' && a.t === 'go' && G.ph === 'boom' && a.n === G.booms && (i === 0 || i === G.turn)) { bombTick(S, G, now); return true }
  if (G.type === 'bomb' && a.t === 'pass' && G.ph === 'bomb' && G.turn === i && now - G.got >= HOLD && bombTo(G, i).includes(a.v)) { if (now >= G.at[G.heat]) return false; bombPass(S, G, a.v, now); return true }
  if (G.type === 'wheel' && G.ph === 'wheel') {
    if (a.t === 'spin' && G.st === 'ready' && G.turn === i) { wheelSpin(S, G, now); return true }
    if (a.t === 'judge' && G.st === 'mission' && G.turn !== i && G.votes[i] == null && typeof a.v === 'boolean') { G.votes[i] = a.v; if (G.seats.every(j => j === G.turn || G.votes[j] != null || !S.players[j].on)) wheelJudge(S, G, now); return true }
  }
  if (G.ph === 'arc') return arcAct(S, G, i, a, now);
  if (G.type === 'indian' && a.t === 'ind') return indAct(S, G, i, a.v, now);
  if (G.type === 'sketch' && G.ph === 'sketch') return sketchAct(S, G, i, a, now);
  if (G.type === 'bingo' && a.t === 'call' && G.ph === 'bingo') return bingoCall(S, G, i, a.v, now);
  if (G.type === 'mugung' && G.ph === 'mug' && a.k === G.k) {
    if (a.t === 'run' && Number.isInteger(a.v) && a.v > 0 && a.v <= 25 && !G.hit.includes(i) && (G.st === 'green' || (G.st === 'red' && now - G.since < 2000))) { G.pos[i] = Math.min(GOAL, G.pos[i] + a.v); if (G.pos[i] >= GOAL) { mugEnd(S, G, [i]); return true } return 'soft' }
    if (a.t === 'caught' && G.st === 'red' && !G.hit.includes(i)) { G.hit.push(i); G.pos[i] = Math.max(0, G.pos[i] - BACK_N); return true } return false;
  }
  if (G.type === 'sutda' && a.t === 'sutda') return sutdaAct(S, G, i, a.v, now);
  return false;
};
E.maxBid = (S, i) => Math.min(15, Math.floor(S.players[i].chips / (S.G.seats.length - 1)));
E.tick = (S, now) => {
  const G = S.G; if (!G || !G.until || now < G.until) return false;
  if (G.type === 'bomb') bombTick(S, G, now);
  else if (G.type === 'award') { G.st = 'show'; G.until = 0 }
  else if (G.type === 'indian') { const o = indOpts(S, G, G.turn); indAct(S, G, G.turn, o.check ? 'call' : 'die', now) }
  else if (G.ph === 'arc') arcTick(S, G, now);
  else if (G.type === 'mugung') mugTick(S, G, now);
  else if (G.type === 'sketch') { if (G.st === 'draw') { G.st = 'show'; G.until = now + 5000 } else { G.idx++; sketchTurn(S, G, now) } }
  else if (G.type === 'bingo') bingoCall(S, G, G.turn, bingoBest(G, G.turn), now);
  else if (G.type === 'yut') G.st === 'throw' ? yutThrow(S, G, now) : G.st === 'move' ? yutMove(S, G, yutBest(G, G.turn), now) : yutGo(S, G, now);
  else if (G.type === 'wheel') G.st === 'ready' ? wheelSpin(S, G, now) : G.st === 'spin' ? wheelStop(S, G, now) : G.st === 'mission' ? wheelJudge(S, G, now) : wheelNext(S, G, now);
  else if (G.ph === 'vote') endVote(S, G, now);
  else if (G.ph === 'guess') endGuess(S, G, null);
  else if (G.ph === 'bid') endBid(S, G);
  else if (G.ph === 'pick') (G.type === 'ladder' ? startLadder : startRace)(S, G, now);
  else if (G.ph === 'run') (G.type === 'ladder' ? endLadder : endRace)(S, G);
  else if (G.ph === 'draw') { const left = G.box.map((_, k) => k + 1).filter(n => !G.open[n]); drawAct(S, G, G.turn, left[rint(left.length)], now) }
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
  } else if (G.type === 'ladder') {
    Object.assign(g, { prize: G.prize, pick: G.pick, sent: Object.keys(G.pick).map(Number) });
    if (G.ph !== 'pick') g.rungs = G.rungs;
    if (done) g.end = G.end;
  } else if (G.type === 'draw') {
    Object.assign(g, { open: G.open, pot: G.pot, count: G.count, last: G.last, turn: G.turn });
    if (done) g.box = G.box;
  } else if (G.type === 'yut') {
    Object.assign(g, { st: G.st, turn: G.turn, pot: G.pot, q: G.q, more: G.more, roll: G.roll, walk: G.walk, win: G.win, pos: Object.fromEntries(G.seats.map(i => [i, G.pos[i].map(p => p.n)])), opts: G.st === 'move' && G.turn === me && !done ? yutOpts(G, me) : null });
  } else if (G.type === 'award') {
    const now1 = G.list[G.at]; Object.assign(g, { st: G.st, at: G.at, n: G.list.length, seats: G.seats, now: now1 ? G.st === 'drum' ? { k: now1.k, n: now1.n } : now1 : null, list: G.st === 'end' ? G.list : null, rank: G.st === 'end' ? G.rank : null, msg: S.msg || {} });
  } else if (G.type === 'indian') { // 내 숫자는 나에게만 숨긴다
    Object.assign(g, { turn: G.turn, live: G.live, put: G.put, say: G.say, pot: done ? G.total : indPot(G), win: G.win, opts: indOpts(S, G, me), cards: Object.fromEntries(G.seats.map(i => [i, i === me && !done ? 0 : G.cards[i]])) });
  } else if (G.type === 'mugung') {
    Object.assign(g, { st: G.st, k: G.k, pos: G.pos, hit: G.hit, dur: G.dur, pot: G.pot, goal: GOAL, win: G.win });
  } else if (G.type === 'sketch') {
    const see = done || G.st === 'show' || me === G.turn; Object.assign(g, { st: G.st, turn: G.turn, idx: G.idx, rounds: G.order.length, ink: done ? '' : G.ink, cl: G.cl, log: G.log, ok: G.ok, len: G.word.length, word: see ? G.word : null, swap: me === G.turn && G.swap, pot: G.pot, win: G.win });
  } else if (ARC[G.type]) {
    Object.assign(g, { st: G.st, seed: G.seed, pot: G.pot, sc: G.sc, out: G.out, win: G.win });
  } else if (G.type === 'bingo') {
    Object.assign(g, { turn: G.turn, by: G.by, called: G.called, pot: G.pot, need: BNEED, lines: Object.fromEntries(G.seats.map(i => [i, bLines(G, i)])), card: mine ? G.cards[me] : null, cards: done ? G.cards : null, win: G.win });
  } else if (G.type === 'bomb') { // 언제 터질지는 아무에게도 알리지 않는다
    delete g.left; Object.assign(g, { turn: G.turn, heat: G.heat, booms: G.booms, max: BOOMS, passes: G.passes, hit: G.hit, pay: BOOM_PAY, pen: G.ph === 'boom' ? G.pen : null, to: G.ph === 'bomb' && G.turn === me ? bombTo(G, me) : null, ready: now - G.got >= HOLD });
  } else if (G.type === 'wheel') {
    Object.assign(g, { st: G.st, turn: G.turn, pot: G.pot, spins: G.spins, res: G.res, off: G.off, d: G.d, ok: G.ok, mis: G.st === 'mission' || (G.st === 'show' && WHEEL[G.res] === 'mis') ? G.mis : null, voted: Object.keys(G.votes).map(Number), myVote: G.votes[me], rest: G.left0 });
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
// 연습 상대. 사람과 똑같이 자기 화면에 보이는 것만 보고 고른다. 할 일이 없으면 null
E.bot = (S, i, now) => {
  const g = E.view(S, i, now).G; if (!g || !g.mine) return null;
  if (g.ph === 'bid' && g.myBid == null) {
    const left = g.boxes.filter(b => b !== g.hint), avg = left.reduce((a, b) => a + b, 0) / left.length;
    return { t: 'bid', v: E.rnd() < .12 ? 0 : Math.min(g.max, Math.max(1, Math.round(avg * (.3 + E.rnd() * 1.3)))) };
  }
  if (g.type === 'race' && g.ph === 'pick' && g.myPick == null) { let r = rint(100); return { t: 'pick', v: g.odds.findIndex(o => (r -= o * .5 + 12.5) < 0) } }
  if (g.type === 'ladder' && g.ph === 'pick' && g.pick[i] == null) { const f = g.seats.map((_, c) => c).filter(c => !Object.values(g.pick).includes(c)); return { t: 'pick', v: f[rint(f.length)] } }
  if (g.ph === 'draw' && g.turn === i) { const f = Array.from({ length: 100 }, (_, k) => k + 1).filter(n => !g.open[n]); return { t: 'draw', v: f[rint(f.length)] } }
  if (g.type === 'yut' && g.ph === 'yut' && g.turn === i) { if (g.st === 'throw') return { t: 'throw' }; if (g.st === 'move') { const o = yutBest(S.G, i); return { t: 'move', p: o.p, q: o.q } } }
  if (g.type === 'indian' && g.opts) { const m = Math.max(...g.seats.filter(j => j !== i && g.live[j]).map(j => g.cards[j])), p = E.rnd(), o = g.opts; if (o.up && p < (m <= 4 ? .55 : m <= 7 ? .22 : .08)) return { t: 'ind', v: 'up' }; return { t: 'ind', v: o.check || p > (m >= 9 ? .62 : m >= 7 ? .25 : .06) ? 'call' : 'die' } }
  if (g.type === 'mugung' && g.ph === 'mug') return g.st === 'green' ? { t: 'run', v: 8 + rint(15), k: g.k } : g.st === 'red' && !g.hit.includes(i) && E.rnd() < .035 ? { t: 'caught', k: g.k } : null;
  if (g.type === 'sketch' && g.st === 'draw' && g.turn !== i && g.ink.length > 60) return E.rnd() < .5 ? null : { t: 'say', v: E.rnd() < .14 ? S.G.word : PICS[rint(PICS.length)] };
  if (g.type === 'bingo' && g.ph === 'bingo' && g.turn === i) return { t: 'call', v: bingoBest(S.G, i) };
  if (g.ph === 'arc') { // 연습 상대의 점수는 사람이 하는 만큼 천천히 오른다
    if (g.st !== 'play' || g.out[i]) return null; const u = 1 - g.left / ARC[g.type], q = (g.seed * (i * 7 + 3) % 997) / 997, [lo, more, pw, mort] = BOTS[g.type], die = mort ? .35 + q * .62 : 2, top = lo + q * more;
    return { t: 'sc', id: g.id, v: Math.max(g.sc[i], Math.round(top * Math.min(u, die) ** pw * (.9 + E.rnd() * .1) / 10) * 10), end: u >= die };
  }
  if (g.type === 'bomb' && g.to && g.ready) return { t: 'pass', v: g.to[rint(g.to.length)] };
  if (g.type === 'wheel' && g.ph === 'wheel') { if (g.st === 'ready' && g.turn === i) return { t: 'spin' }; if (g.st === 'mission' && g.turn !== i && g.myVote == null) return { t: 'judge', v: E.rnd() < .8 } }
  if (g.type === 'sutda' && g.opts) {
    const o = g.opts, c = g.cards[i], p = E.rnd();
    let q = c.length < 2 ? (c[0].k === '광' ? .6 : .42) : (h => h.sp ? .45 : h.r >= 21 ? .95 : h.r >= 10 ? .72 : h.r >= 7 ? .5 : h.r >= 4 ? .3 : .15)(hand(...c));
    if (p < .1) q = .9; // 가끔 허풍
    const price = o.need / (g.pot + o.need);
    const up = o.half && E.rnd() < .3 ? 'half' : o.bbing ? 'bbing' : o.ddadang ? 'ddadang' : null;
    if (up && E.rnd() < (q - .45) * 1.1) return { t: 'sutda', v: up };
    return { t: 'sutda', v: o.check || q + .12 > price * 1.5 || E.rnd() < .12 ? 'call' : 'die' };
  }
  return null;
};
Object.assign(E, { hand, winners, isRedo, DECK, DEER, BOX, ANTE, LIAR, HORSE, YUT, YUT_BET, WHEEL, yutPath, BLINES, AW, INK_MAX, ARC });
if (typeof module !== 'undefined') module.exports = E; else root.E = E;
})(this);
