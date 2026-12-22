// 3D 장면. three.js를 필요할 때만 불러온다. 안 되는 핸드폰에서는 2D 화면이 그대로 나온다.
(function (root) {
const URL3 = 'https://unpkg.com/three@0.170.0/build/three.module.min.js';
const G3 = { on: true, failed: false };
let T, R, canvas, lab, cur = null, raf = 0, loading = null, W = 0, Hh = 0, last = 0;
const BUILD = {}, texCache = {};
const HUE = [0xf4b82e, 0xff6b61, 0x6fc3ff, 0x8be08b, 0xe59bff, 0xffa45c];

G3.load = () => loading || (loading = import(URL3).then(m => {
  T = m; canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
  R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1.05;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); G3.failed = true; G3.off(); if (G3.onfail) G3.onfail() });
  lab = document.createElement('div'); lab.className = 'lab3';
}).catch(e => { G3.failed = true; throw e }));
G3.use = () => G3.on && !G3.failed && !!R;
G3.off = () => { cancelAnimationFrame(raf); raf = 0; if (cur) { free(cur.scene); cur = null; if (lab) lab.textContent = '' } };
G3.mount = (el, type, g, ctx) => {
  el.append(canvas, lab);
  const w = el.clientWidth, h = el.clientHeight; if (!w) return;
  if (w !== W || h !== Hh) { W = w; Hh = h; R.setSize(w, h, false) }
  if (!cur || cur.type !== type || cur.id !== g.id) { G3.off(); cur = make(type, g, ctx) }
  cur.cam.aspect = w / h; if (cur.fit) cur.fit(w / h); cur.cam.updateProjectionMatrix();
  cur.set(g, ctx); frame(performance.now(), true); if (!raf) raf = requestAnimationFrame(loop);
};
function loop(t) { raf = requestAnimationFrame(loop); if (!canvas.isConnected) { cancelAnimationFrame(raf); raf = 0; return } if (cur && !cur.anims.length && !cur.bits.length && !cur.busy && t - last < 30) return; if (cur && cur.busy) slow(t - last); frame(t) }
let slowN = 0, slowT = 0, eased = false;
function slow(ms) { // 느린 핸드폰이면 화질을 낮춰 끊김을 줄인다
  if (eased || ms > 400) return; slowT += ms; if (++slowN < 45) return;
  if (slowT / slowN > 45) { eased = true; R.setPixelRatio(1); R.setSize(W, Hh, false); cur.scene.traverse(x => { if (x.isLight) x.castShadow = false }); R.shadowMap.enabled = false; cur.scene.traverse(x => { for (const m of [].concat(x.material || [])) m.needsUpdate = true }) } slowN = slowT = 0;
}
function frame(t, now) {
  const dt = Math.min(.05, Math.max(0, (t - last) / 1000)); if (!now) last = t;
  if (!cur) return; cur.time += now ? 0 : dt;
  cur.anims = cur.anims.filter(a => { const k = (cur.time - a.t0) / a.d; if (k < 0) return true; a.f(a.e(Math.min(1, k))); if (k >= 1 && a.end) a.end(); return k < 1 });
  if (cur.bits.length && !now) flyBits(cur, dt);
  if (cur.tick) cur.tick(now ? 0 : dt, cur.time);
  R.render(cur.scene, cur.cam); place(cur);
}
const EASE = k => 1 - (1 - k) ** 3, LIN = k => k, BACK = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
function make(type, g, ctx) {
  const s = { type, id: g.id, scene: new T.Scene(), cam: new T.PerspectiveCamera(42, 1, .1, 120), anims: [], bits: [], labels: {}, time: 0 };
  s.go = (d, f, delay = 0, e = EASE, end) => s.anims.push({ t0: s.time + delay, d, f, e, end });
  lab.textContent = ''; Object.assign(s, BUILD[type](s, g, ctx)); return s;
}
function free(o) { o.traverse(x => { if (x.isLight && x.dispose) x.dispose(); if (x.geometry) x.geometry.dispose(); for (const m of [].concat(x.material || [])) { if (m.map && !m.map.keep) m.map.dispose(); m.dispose() } }) }
const mat = (c, r = .6, x) => new T.MeshStandardMaterial({ color: c, roughness: r, ...x });
function mesh(p, geo, m, x = 0, y = 0, z = 0) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }
function lights(s, size, pos = [4, 10, 5], power = 2.6) {
  s.scene.add(new T.HemisphereLight(0xfff4e0, 0x35504a, 1.5));
  const d = new T.DirectionalLight(0xffffff, power); d.position.set(...pos); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); d.shadow.bias = -.0006; d.shadow.normalBias = .02;
  Object.assign(d.shadow.camera, { left: -size, right: size, top: size, bottom: -size, far: 40 }); s.scene.add(d, d.target); return d;
}
function drawTex(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t }
const FONT = 'Jua, "Malgun Gothic", sans-serif';
const textTex = (txt, color, size = 150, w = 512, h = 256) => drawTex(w, h, x => { x.font = `${size}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 18; x.lineJoin = 'round'; x.strokeStyle = '#26160f'; x.strokeText(txt, w / 2, h / 2); x.fillStyle = color; x.fillText(txt, w / 2, h / 2) });
function sprite(p, txt, color, w, size) { const o = new T.Sprite(new T.SpriteMaterial({ map: textTex(txt, color, size), transparent: true, depthWrite: false })); o.scale.set(w, w / 2, 1); p.add(o); return o }
// 장면 위 글자표
function label(s, k, html, pos, cls = '') { let l = s.labels[k]; if (!l) { l = s.labels[k] = { el: document.createElement('div'), pos }; lab.append(l.el) } l.pos = pos; if (l.html !== html) l.el.innerHTML = l.html = html; l.el.className = cls }
const v3 = { v: null };
function place(s) {
  v3.v = v3.v || new T.Vector3(); const put = [];
  for (const l of Object.values(s.labels)) {
    const v = v3.v.copy(l.pos.isVector3 ? l.pos : l.pos()).project(s.cam), w = l.el.offsetWidth, h = l.el.offsetHeight, x = Math.min(W - w / 2 - 2, Math.max(w / 2 + 2, (v.x + 1) / 2 * W)); let y = Math.max(h / 2 + 2, (1 - v.y) / 2 * Hh);
    if (s.spread) { // 겹치면 위로 비켜 세운다
      const y0 = y; for (const p of put) if (Math.abs(p.x - x) < (p.w + w) / 2 + 3 && Math.abs(p.y - y) < (p.h + h) / 2 + 2) y = p.y - (p.h + h) / 2 - 3;
      if (y < h / 2 + 2) { y = y0; for (const p of put) if (Math.abs(p.x - x) < (p.w + w) / 2 + 3 && Math.abs(p.y - y) < (p.h + h) / 2 + 2) y = p.y + (p.h + h) / 2 + 3 }
      put.push({ x, y, w, h }); l.off = (l.off || 0) + (y - y0 - (l.off || 0)) * .25; y = y0 + l.off;
    }
    l.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; l.el.style.visibility = v.z < 1 ? '' : 'hidden';
  }
}
// 색종이·동전·석탄 튀기기
function burst(s, at, n, colors, kind = 'paper', up = 5) {
  const geo = kind === 'coal' ? new T.DodecahedronGeometry(.17) : kind === 'coin' ? new T.CylinderGeometry(.15, .15, .04, 16) : new T.PlaneGeometry(.13, .2);
  for (let i = 0; i < n; i++) {
    const o = new T.Mesh(geo, mat(colors[i % colors.length], kind === 'coin' ? .3 : .7, { side: T.DoubleSide, metalness: kind === 'coin' ? .5 : 0 }));
    o.position.copy(at); const a = Math.random() * 6.28, r = .6 + Math.random() * 2.2; o.castShadow = kind !== 'paper';
    s.bits.push({ o, v: new T.Vector3(Math.cos(a) * r, up * (.6 + Math.random() * .6), Math.sin(a) * r), w: new T.Vector3(Math.random() * 9, Math.random() * 9, Math.random() * 9), life: 3.6, drag: kind === 'paper' ? 1.6 : .1, kind }); s.scene.add(o);
  }
}
function flyBits(s, dt) {
  s.bits = s.bits.filter(b => {
    b.life -= dt; b.v.y -= (b.kind === 'paper' ? 5 : 11) * dt; b.v.multiplyScalar(1 - b.drag * dt); b.o.position.addScaledVector(b.v, dt);
    if (b.o.position.y < .1) { b.o.position.y = .1; if (b.kind === 'paper') b.v.set(0, 0, 0), b.w.set(0, 0, 0); else { b.v.y *= -.35; b.v.x *= .7; b.v.z *= .7; b.w.multiplyScalar(.6) } }
    b.o.rotation.x += b.w.x * dt; b.o.rotation.y += b.w.y * dt; b.o.rotation.z += b.w.z * dt;
    if (b.life < .5) b.o.scale.setScalar(Math.max(.01, b.life * 2)); if (b.life > 0) return true; s.scene.remove(b.o); b.o.material.dispose(); return false;
  });
}
const PARTY = [0xf4b82e, 0xd3222f, 0xfff3d9, 0x3fae6b, 0x6fc3ff];
function snow(s, w, h, d, n = 260) {
  const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - .5) * w; p[i * 3 + 1] = Math.random() * h; p[i * 3 + 2] = (Math.random() - .5) * d }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const o = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: .09, transparent: true, opacity: .85 })); o.frustumCulled = false; s.scene.add(o);
  return dt => { for (let i = 0; i < n; i++) { p[i * 3 + 1] -= dt * (.6 + i % 5 * .15); p[i * 3] += Math.sin(i + p[i * 3 + 1]) * dt * .25; if (p[i * 3 + 1] < 0) p[i * 3 + 1] = h } g.attributes.position.needsUpdate = true; return o };
}
function tree(p, x, z, k = 1) {
  const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(k); p.add(g); mesh(g, new T.CylinderGeometry(.13, .17, .5, 8), mat(0x6b4326), 0, .25);
  [[.95, 1.1, .85], [.75, 1, 1.45], [.5, .9, 2]].forEach(([r, h, y], i) => { mesh(g, new T.ConeGeometry(r, h, 9), mat(0x1f6b47, .9), 0, y); mesh(g, new T.ConeGeometry(r * .62, h * .5, 9), mat(0xffffff, .95), 0, y + h * .27) }); return g;
}

/* ---------- 섯다 ---------- */
const CW = 1, CH = 1.64;
function rounded(w, h, r) { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s }
let cardGeo;
function cardTex(src) {
  if (texCache[src]) return texCache[src];
  const c = document.createElement('canvas'); c.width = 384; c.height = 629; const x = c.getContext('2d'); x.fillStyle = '#d3222f'; x.fillRect(0, 0, 384, 629);
  const t = texCache[src] = new T.CanvasTexture(c); t.keep = true; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const i = new Image(); i.onload = () => { x.drawImage(i, 0, 0, 384, 629); t.needsUpdate = true }; i.src = src; return t;
}
function newCard() {
  if (!cardGeo) {
    const sh = rounded(CW, CH, .07), face = new T.ShapeGeometry(sh, 6), p = face.attributes.position, uv = face.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / CW + .5, p.getY(i) / CH + .5);
    cardGeo = { body: new T.ExtrudeGeometry(sh, { depth: .06, bevelEnabled: false, curveSegments: 6 }), face };
  }
  const g = new T.Group(), body = mesh(g, cardGeo.body.clone(), mat(0xb3151f, .45), 0, 0, -.03), front = mesh(g, cardGeo.face.clone(), mat(0xffffff, .55), 0, 0, .033), back = mesh(g, cardGeo.face.clone(), mat(0xc8202b, .35), 0, 0, -.033);
  back.rotation.y = Math.PI; front.castShadow = back.castShadow = false; g.userData = { body, front, back }; return g;
}
BUILD.sutda = (s, g0, ctx0) => {
  s.scene.background = new T.Color(0x0b271d); lights(s, 6, [3, 9, 3]); s.cam.position.set(0, 8.4, 6.4); s.cam.lookAt(0, 0, .4);
  const felt = drawTex(512, 512, (x, w) => { x.fillStyle = '#1c6a4b'; x.fillRect(0, 0, w, w); for (let i = 0; i < 9000; i++) { x.fillStyle = Math.random() < .5 ? '#ffffff09' : '#00000012'; x.fillRect(Math.random() * w, Math.random() * w, 2, 2) } });
  const table = mesh(s.scene, new T.CylinderGeometry(4.35, 4.35, .3, 64), [mat(0x5a3218), new T.MeshStandardMaterial({ map: felt, roughness: .95 }), mat(0x5a3218)], 0, -.15); table.castShadow = false;
  const rim = mesh(s.scene, new T.TorusGeometry(4.4, .2, 14, 72), mat(0x7a4522, .4), 0, 0); rim.rotation.x = Math.PI / 2;
  const deck = new T.Group(); deck.position.set(-.05, 0, -.75); s.scene.add(deck);
  for (let i = 0; i < 6; i++) { const c = newCard(); c.scale.setScalar(.62); c.rotation.set(-Math.PI / 2, Math.PI, 0); c.position.set(0, .04 + i * .045, 0); c.rotation.z = (Math.random() - .5) * .08; deck.add(c) }
  const glow = new T.PointLight(0xffd36b, 0, 5); s.scene.add(glow);
  const X90 = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2), FLIP = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI);
  const UP = X90.clone(), DOWN = X90.clone().multiply(FLIP), hands = {}, chips = []; let paid = false, putWas = {};
  const seat = (g, me, i) => {
    if (i === me) return { x: 0, z: 2.75, k: .92 };
    const o = g.seats.filter(x => x !== me), n = o.length, at = g.seats.indexOf(me), k = at < 0 ? o.indexOf(i) : (g.seats.indexOf(i) - at + g.seats.length) % g.seats.length - 1, a = n > 3 ? .16 + (Math.PI - .32) * k / (n - 1) : Math.PI * (k + 1) / (n + 1);
    return { x: -Math.cos(a) * (n > 3 ? 3 : 3.15), z: -Math.sin(a) * 2.75 + (n > 3 ? .3 : .35), k: n > 3 ? .56 : .84 };
  };
  const n3 = (g, me) => g.seats.filter(x => x !== me).length;
  const chipAt = k => { const st = Math.floor(k / 8), a = st * 2.4, r = st ? .42 : 0; return new T.Vector3(Math.cos(a) * r + (k * 7 % 5 - 2) * .012, .05 + k % 8 * .085, 1 + Math.sin(a) * r) };
  const addChip = from => {
    const k = chips.length; if (k >= 56) return; const c = new T.Group(), col = [0xd3222f, 0xf4b82e, 0xfff3d9, 0x2f6fe4][k % 4];
    mesh(c, new T.CylinderGeometry(.23, .23, .075, 24), mat(col, .4)); const top = mesh(c, new T.RingGeometry(.12, .17, 24), mat(k % 4 === 2 ? 0xd3222f : 0xffffff, .5), 0, .039); top.rotation.x = -Math.PI / 2; top.castShadow = false;
    s.scene.add(c); chips.push(c); const a = new T.Vector3(from.x, .4, from.z), b = chipAt(k); c.position.copy(a); c.visible = false;
    s.go(.45, t => { c.visible = true; c.position.lerpVectors(a, b, t); c.position.y += Math.sin(t * Math.PI) * 1.1; c.rotation.x = (1 - t) * 5 }, (k % 10) * .045);
  };
  return {
    fit(a) { s.cam.fov = a < 1 ? 47 : 44 },
    set(g, { me, players, peek, esc }) {
      let fresh = 0; const end = g.ph === 'result';
      for (const i of g.seats) {
        const st = seat(g, me, i), cs = g.cards[i]; let h = hands[i] || (hands[i] = []);
        if (cs.length < h.length) { h.forEach(c => s.scene.remove(c)); h = hands[i] = [] }
        while (h.length < cs.length) { const c = newCard(); c.position.set(0, .4, -.75); c.quaternion.copy(DOWN); c.scale.setScalar(.6); c.userData.born = fresh++; s.scene.add(c); h.push(c) }
        h.forEach((c, j) => {
          const u = c.userData, face = cs[j], dead = !g.live[i], lift = i === me && peek && g.ph === 'bet' && face, up = lift || (g.ph !== 'bet' && face && !dead);
          if (face && u.face !== face.m + face.k) { u.face = face.m + face.k; u.front.material.map = cardTex(ctx0.src(face)); u.front.material.needsUpdate = true }
          const win = end && g.win && g.win.includes(i), key = [lift ? 1 : 0, up ? 1 : 0, dead ? 1 : 0, win ? 1 : 0].join(); if (u.key === key) return; u.key = key;
          const off = (j - .5) * 1.12 * st.k * (lift ? 1.75 : 1), p1 = new T.Vector3(st.x + off, .05 + (win ? .25 : 0), st.z), q1 = (up ? UP : DOWN).clone(), k1 = st.k * (lift ? 1.6 : win ? 1.08 : 1);
          if (lift) { p1.set(off, 1.9, 2.35); q1.copy(s.cam.quaternion) } if (dead) { p1.x *= .84; p1.z = p1.z * .8 + .1; p1.y = .04 + j * .05 }
          const p0 = c.position.clone(), q0 = c.quaternion.clone(), k0 = c.scale.x, delay = u.born != null ? .12 + u.born * .16 : up && g.ph !== 'bet' ? .15 + g.seats.indexOf(i) * .12 : 0, first = u.born != null; u.born = null;
          for (const m of [u.body, u.front, u.back]) m.material.color.set(m === u.front ? 0xffffff : m === u.body ? 0xb3151f : 0xc8202b).multiplyScalar(dead ? .4 : 1);
          u.run = (u.run || 0) + 1; const run = u.run;
          s.go(first ? .42 : .45, t => { if (u.run !== run) return; c.position.lerpVectors(p0, p1, t); c.position.y += Math.sin(t * Math.PI) * (lift ? .2 : .9); c.quaternion.slerpQuaternions(q0, q1, t); if (first) c.rotateZ((1 - t) * 4); c.scale.setScalar(k0 + (k1 - k0) * t) }, delay);
        });
        const add = g.put[i] - (putWas[i] || 0); putWas[i] = g.put[i];
        for (let k = 0; k < add; k++) addChip(st);
        const nm = (end || g.ph === 'redo') && g.live[i] ? g.names[i] || (end ? '승리' : '') : g.say[i] || (g.turn === i ? '고민 중' : '');
        label(s, 'p' + i, `<b>${esc(players[i].name)}${g.seon === i ? ' · 선' : ''}</b>${n3(g, me) > 3 && i !== me ? nm ? `<span><em>${esc(nm)}</em></span>` : '' : `<span>${nm ? `<em>${esc(nm)}</em> ` : ''}낸 칩 ${g.put[i]}</span>`}`, new T.Vector3(st.x, .1, i === me ? st.z + 1.25 : st.z - CH * st.k * .5 - (n3(g, me) > 3 ? .75 : .95)), `${g.turn === i ? 'turn' : ''} ${g.live[i] ? '' : 'dead'} ${end && g.win && g.win.includes(i) ? 'win' : ''}`);
      }
      if (end && !paid && g.win) {
        paid = true; const w = seat(g, me, g.win[0]); glow.position.set(w.x, 1.6, w.z);
        chips.forEach((c, k) => { const st = seat(g, me, g.win[k % g.win.length]), a = chipAt(k), b = new T.Vector3(st.x + (Math.random() - .5) * 1.3, .05 + k % 5 * .08, st.z + (st.z > 0 ? -1.05 : 1.05) + (Math.random() - .5) * .3); s.go(.6, t => { c.position.lerpVectors(a, b, t); c.position.y += Math.sin(t * Math.PI) * 1.2 }, 1 + k * .02) });
        s.go(.6, t => glow.intensity = 14 * t, .9); s.go(.1, () => {}, 1, LIN, () => burst(s, new T.Vector3(w.x, .8, w.z), 46, PARTY));
      }
    },
    tick(dt, t) { if (paid) glow.intensity *= 1 + Math.sin(t * 6) * .012 }
  };
};

/* ---------- 산타 경마 ---------- */
function deer(p, scarf, nose, body) {
  const g = new T.Group(); p.add(g); const fur = mat(body, .85), dark = mat(0x4a2d18, .8), cream = mat(0xf1dcc0, .9), b = new T.Group(); g.add(b);
  const torso = mesh(b, new T.CapsuleGeometry(.33, .72, 6, 16), fur, 0, 1.02); torso.rotation.z = Math.PI / 2; torso.scale.set(1, 1, .9);
  const belly = mesh(b, new T.CapsuleGeometry(.27, .6, 6, 14), cream, 0, .93); belly.rotation.z = Math.PI / 2;
  const neck = mesh(b, new T.CapsuleGeometry(.17, .5, 5, 12), fur, .62, 1.42); neck.rotation.z = -.55;
  const wrap = mesh(b, new T.TorusGeometry(.2, .085, 10, 20), mat(scarf, .8), .6, 1.36); wrap.rotation.set(Math.PI / 2, -.55, 0); const tail2 = mesh(b, new T.BoxGeometry(.34, .06, .13), mat(scarf, .8), .3, 1.3, .2);
  const head = new T.Group(); head.position.set(.86, 1.82, 0); b.add(head);
  mesh(head, new T.SphereGeometry(.235, 18, 14), fur).scale.set(1.1, 1, .92); mesh(head, new T.SphereGeometry(.155, 16, 12), cream, .26, -.07).scale.set(1.25, .9, 1);
  mesh(head, new T.SphereGeometry(nose ? .085 : .06, 14, 10), nose ? mat(0xff2a2a, .3, { emissive: 0xff1010, emissiveIntensity: 1.1 }) : mat(0x20130c, .4), .45, -.02);
  for (const z of [-1, 1]) {
    mesh(head, new T.SphereGeometry(.042, 10, 8), mat(0x120a06, .2), .16, .07, z * .19); const ear = mesh(head, new T.SphereGeometry(.1, 10, 8), fur, -.08, .16, z * .27); ear.scale.set(.55, .5, 1.4);
    const pts = [[-.04, .2, .1], [-.12, .45, .24], [-.05, .7, .34], [.08, .88, .36]].map(a => new T.Vector3(a[0], a[1], a[2] * z)); mesh(head, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 12, .034, 7), dark);
    for (const [q, dx, dy] of [[1, .2, .16], [2, -.17, .18]]) { const a = pts[q], e = new T.Vector3(a.x + dx, a.y + dy, a.z + z * .05); mesh(head, new T.TubeGeometry(new T.LineCurve3(a, e), 2, .027, 6), dark) }
  }
  const tail = mesh(b, new T.SphereGeometry(.12, 10, 8), cream, -.72, 1.2); tail.scale.set(1.3, .8, .8);
  const legs = [[.42, .19], [.42, -.19], [-.42, .19], [-.42, -.19]].map(([x, z]) => { const l = new T.Group(); l.position.set(x, .95, z); b.add(l); mesh(l, new T.CylinderGeometry(.095, .07, .5, 10), fur, 0, -.22); const k = new T.Group(); k.position.y = -.46; l.add(k); mesh(k, new T.CylinderGeometry(.06, .05, .42, 9), fur, 0, -.2); mesh(k, new T.CylinderGeometry(.075, .085, .12, 10), dark, 0, -.42); return { l, k } });
  g.userData = { b, legs, head, tail2, wrap }; return g;
}
BUILD.race = (s, g0, ctx0) => {
  const L = 34; s.scene.background = new T.Color(0x20406b); s.scene.fog = new T.Fog(0x20406b, 16, 42); s.scene.add(new T.AmbientLight(0x9dc0ff, .55)); const sun = lights(s, 9, [4, 9, 6], 2.4);
  const ground = mesh(s.scene, new T.PlaneGeometry(140, 60), mat(0xe8f1fb, 1), 15); ground.rotation.x = -Math.PI / 2;
  const LZ = i => (i - 1.5) * 1.55, track = mesh(s.scene, new T.PlaneGeometry(L + 14, 6.5), mat(0xcfe0f2, 1), L / 2, .01); track.rotation.x = -Math.PI / 2;
  for (let i = 0; i <= 4; i++) for (let x = -3; x < L + 5; x += 1.7) { const d = mesh(s.scene, new T.BoxGeometry(.85, .02, .06), mat(i % 4 ? 0x8fb0d4 : 0xd3222f, .9), x, .025, LZ(i - .5)); d.castShadow = false }
  for (let i = 0; i < 26; i++) tree(s.scene, -5 + i * 1.9 + Math.random(), -5.2 - Math.random() * 6, .9 + Math.random() * .9);
  for (let i = 0; i < 7; i++) tree(s.scene, -2 + i * 6.5, 6.4 + Math.random(), .5);
  // 결승선
  const chk = drawTex(256, 64, x => { for (let a = 0; a < 16; a++) for (let b = 0; b < 4; b++) { x.fillStyle = (a + b) % 2 ? '#111' : '#fff'; x.fillRect(a * 16, b * 16, 16, 16) } }), line = mesh(s.scene, new T.PlaneGeometry(6.4, .9), new T.MeshStandardMaterial({ map: chk }), L + .9, .035); line.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  for (const z of [-3.5, 3.5]) for (let k = 0; k < 10; k++) mesh(s.scene, new T.CylinderGeometry(.17, .17, .4, 14), mat(k % 2 ? 0xffffff : 0xd3222f, .4), L + .9, .2 + k * .4, z);
  const flag = mesh(s.scene, new T.BoxGeometry(.12, .95, 7.2), [0, 0, 0, 0, 0, 0].map((_, i) => i < 2 ? new T.MeshStandardMaterial({ map: drawTex(1024, 136, (x, w, h) => { x.fillStyle = '#d3222f'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff3d9'; x.font = `100px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('★  결 승 선  ★', w / 2, h / 2 + 4) }) }) : mat(0xa81822)), L + .9, 4.1);
  const herd = [0, 1, 2, 3].map(i => { const d = deer(s.scene, [0xd3222f, 0xf4b82e, 0x2f8fe4, 0x2fae62][i], i === 0, [0xa86a3a, 0x8b5430, 0xc99b6b, 0x9b6a48][i]); d.position.set(0, 0, LZ(i)); return d });
  const flakes = snow(s, 26, 9, 16); let g = g0, ctx = ctx0, camX = null, party = false, px = [0, 0, 0, 0]; const look = new T.Vector3();
  s.spread = true;
  return {
    set(a, b) {
      g = a; ctx = b;
      ctx.deer.forEach((n, i) => { const who = g.pick ? g.seats.filter(x => g.pick[x] === i).map(x => ctx.esc(ctx.players[x].name)).join(', ') : ''; label(s, 'd' + i, `<b>${n}${g.first === i ? ' 🏆' : ''}</b>${who ? `<span>${who}</span>` : g.ph === 'pick' ? `<span>${g.odds[i]}%</span>` : ''}`, () => herd[i].position.clone().setY(3.05), g.first === i ? 'win' : g.myPick === i ? 'turn' : '') });
    },
    tick(dt, t) {
      const on = s.busy = g.ph === 'run', e = on ? Math.min(10, Math.max(0, ctx.elapsed(11500) / 1.05)) : g.ph === 'pick' ? 0 : 10, k = Math.min(9, Math.floor(e)); let lead = 0;
      herd.forEach((d, i) => {
        // 구간 사이를 부드럽게 이어서 달리는 느낌을 살린다
        let x = 0; if (g.run) { const r = g.run[i], f = e - k, m = q => q <= 0 || q >= 10 ? 0 : (r[q + 1] - r[q - 1]) / 2, h1 = f * f * (3 - 2 * f), a0 = m(k), a1 = m(k + 1); x = (r[k] * (1 - h1) + r[k + 1] * h1 + (f ** 3 - 2 * f * f + f) * a0 + (f ** 3 - f * f) * a1) * L; x = Math.max(px[i], x) }
        const v = dt ? (x - px[i]) / dt : 0; px[i] = x; if (g.first === i && !on) x += 1.6; d.position.x += (x - d.position.x) * (on ? 1 : Math.min(1, dt * 3)); if (!on && !dt) d.position.x = x; lead = Math.max(lead, x);
        const u = d.userData, run = on && e > .05 && e < 9.98, p = t * 13 + i * 1.7, sp = run ? Math.min(1, .5 + v / 9) : 0, joy = g.first === i && !on;
        u.legs.forEach(({ l, k }, n) => { const o = n < 2 ? n * .5 : 2.6 + (n - 2) * .5; l.rotation.z = Math.sin(p + o) * .85 * sp; k.rotation.z = -Math.max(0, Math.cos(p + o)) * 1.1 * sp });
        u.b.position.y = run ? Math.abs(Math.sin(p * .5 + .4)) * .22 : joy ? Math.abs(Math.sin(t * 5)) * .55 : Math.sin(t * 2 + i) * .015; u.b.rotation.z = run ? Math.sin(p) * .09 : 0; u.head.rotation.z = run ? Math.sin(p + 1) * .12 : Math.sin(t * 1.3 + i * 2) * .1; u.tail2.rotation.z = run ? Math.sin(p) * .4 - .2 : -1;
        if (run && dt && Math.random() < .12 && s.bits.length < 70) burst(s, new T.Vector3(x - .5, .15, LZ(i)), 1, [0xffffff], 'paper', 1.6);
      });
      const goal = on ? lead - .7 : g.ph === 'pick' ? .4 : L + 1; if (camX == null) camX = goal; camX += (goal - camX) * Math.min(1, dt * 3);
      const fin = !on && g.ph !== 'pick', far = s.cam.aspect < 1.2 ? 1.25 : 1; if (g.ph === 'pick') { s.cam.position.set(7.4, 3.5, 1.6 + Math.sin(t * .4) * .7); look.set(0, 1.75, 0) } else { s.cam.position.set(camX + (fin ? 5 : 4.4), 4.3 * far, 7.6 * far); look.set(camX - (on ? .3 : 0), 1.75, -.1) } s.cam.lookAt(look);
      sun.position.set(camX + 4, 9, 6); sun.target.position.set(camX, 0, 0); flakes(dt).position.x = camX;
      if (fin && !party && g.first != null) { party = true; for (const z of [-2, 0, 2]) burst(s, new T.Vector3(L + 1.4, 2.4, z), 40, PARTY) }
    }
  };
};

/* ---------- 눈치 경매 ---------- */
function gift(p, size, c, r) {
  const g = new T.Group(); p.add(g); const red = mat(c, .45), gold = mat(r, .3, { metalness: .25 }), h = size * .72;
  const wall = [[0, size / 2, size, .06], [0, -size / 2, size, .06], [size / 2, 0, .06, size], [-size / 2, 0, .06, size]]; for (const [x, z, w, d] of wall) mesh(g, new T.BoxGeometry(w, h, d), red, x, h / 2, z);
  mesh(g, new T.BoxGeometry(size, .05, size), mat(0x3b0a10), 0, .03); for (const [x, z, a] of [[0, size / 2 + .035, 0], [0, -size / 2 - .035, 0], [size / 2 + .035, 0, 1], [-size / 2 - .035, 0, 1]]) mesh(g, new T.BoxGeometry(a ? .02 : size * .16, h, a ? size * .16 : .02), gold, x, h / 2, z);
  const lid = new T.Group(); lid.position.y = h; g.add(lid); mesh(lid, new T.BoxGeometry(size * 1.1, size * .16, size * 1.1), red, 0, size * .08); mesh(lid, new T.BoxGeometry(size * .16, size * .165, size * 1.115), gold, 0, size * .083); mesh(lid, new T.BoxGeometry(size * 1.115, size * .165, size * .16), gold, 0, size * .083);
  for (const k of [0, 1, 2, 3]) { const b = mesh(lid, new T.TorusGeometry(size * .15, size * .045, 10, 24), gold, Math.cos(k * 1.57 + .78) * size * .13, size * .27, Math.sin(k * 1.57 + .78) * size * .13); b.rotation.y = -k * 1.57 - .78; b.scale.y = .75 } mesh(lid, new T.SphereGeometry(size * .075, 14, 10), gold, 0, size * .22);
  g.userData = { lid, h }; return g;
}
BUILD.auction = (s, g0) => {
  s.scene.background = new T.Color(0x14392c); lights(s, 5, [3, 8, 5]); s.cam.position.set(0, 3.5, 7.4); s.cam.lookAt(0, 1.55, 0);
  const fl = mesh(s.scene, new T.CylinderGeometry(4.6, 4.8, .3, 56), mat(0xeaf2fa, 1), 0, -.15); fl.castShadow = false; tree(s.scene, -2.7, -1.7, 1.15); tree(s.scene, 2.9, -1.9, 1.35);
  for (const [x, z, k, a, b, r] of [[-2, .8, .6, 0x2f7d4f, 0xfff3d9, .4], [2.1, .7, .7, 0x2f6fe4, 0xf4b82e, -.5], [1.7, 1.7, .42, 0xf4b82e, 0xd3222f, .2]]) { const o = gift(s.scene, k, a, b); o.position.set(x, 0, z); o.rotation.y = r }
  const box = gift(s.scene, 1.9, 0xd3222f, 0xf4b82e), { lid, h } = box.userData, glow = new T.PointLight(0xffe08a, 0, 7); glow.position.y = 1.2; s.scene.add(glow); box.rotation.y = .45; const flakes = snow(s, 9, 6, 6, 120); let opened = false, sent = 0, hop = 0;
  return {
    set(g) {
      if (g.sent.length > sent) { sent = g.sent.length; hop = 1 }
      if (g.ph === 'result' && !opened) {
        opened = true; const b = g.box; s.go(.8, k => { box.rotation.z = Math.sin(k * 40) * .06 * (1 - k * .3); box.position.y = Math.abs(Math.sin(k * 14)) * .12 }, 0, LIN, () => { box.rotation.z = 0; box.position.y = 0 });
        const p0 = lid.position.clone(); s.go(1.1, k => { lid.position.set(k * 2.1, p0.y + Math.sin(k * Math.PI) * 2.6 - k * p0.y * .93, -k * 1.1); lid.rotation.set(-k * 2.4, 0, -k * 4 + (k > .99 ? 0 : 0)) }, .8, LIN);
        const num = sprite(s.scene, (b > 0 ? '+' : '') + b, b > 0 ? '#f4b82e' : b < 0 ? '#ff9c92' : '#ffffff', 3.4, 190); num.position.y = .8; num.material.opacity = 0;
        s.go(.9, k => { num.material.opacity = Math.min(1, k * 2); num.position.y = .8 + k * 2.35; num.scale.set(3.4 * k + .01, 1.7 * k + .01, 1) }, .95, BACK); s.go(.5, k => glow.intensity = (b > 0 ? 40 : 6) * k, .8);
        s.go(.05, () => {}, .95, LIN, () => { const at = new T.Vector3(0, 1.5, 0); if (b > 0) { burst(s, at, 20 + b * 3, [0xf4b82e, 0xffd76a], 'coin', 7); burst(s, at, 60, PARTY, 'paper', 7) } else if (b < 0) burst(s, at, 22, [0x1b1b1e, 0x2c2c31, 0x3a3a40], 'coal', 6); else burst(s, at, 14, [0xffffff], 'paper', 4) });
      }
    },
    tick(dt, t) { flakes(dt); if (opened) return; hop = Math.max(0, hop - dt * 2.2); const w = Math.max(0, Math.sin(t * 1.4) - .82) * 5; box.rotation.z = Math.sin(t * 26) * .035 * w; box.position.y = Math.abs(Math.sin(hop * Math.PI)) * .5; lid.position.y = h + w * .05 + Math.sin(hop * Math.PI) * .22; box.rotation.y = .45 + Math.sin(t * .5) * .22 }
  };
};

/* ---------- 100개 뽑기 ---------- */
BUILD.draw = (s, g0, ctx0) => {
  s.scene.background = new T.Color(0x0b271d); lights(s, 4, [2, 6, 6]); s.cam.position.set(0, 1.5, 5.7); s.cam.lookAt(0, .92, 0);
  const fl = mesh(s.scene, new T.CylinderGeometry(3.4, 3.5, .2, 48), mat(0x1c6a4b, .95), 0, -.1); fl.castShadow = false; const holder = new T.Group(); s.scene.add(holder); let seen = -1;
  const paper = (n, c) => drawTex(512, 384, (x, w, h) => { x.fillStyle = c; x.fillRect(0, 0, w, h); x.strokeStyle = '#d3222f'; x.lineWidth = 16; x.strokeRect(20, 20, w - 40, h - 40); x.fillStyle = '#d3222f'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `190px ${FONT}`; x.fillText(n, w / 2, h / 2 + 14) });
  const half = (tex, side) => { const g = new T.Group(), geo = new T.BoxGeometry(1.2, 1.8, .04), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (side > 0 ? .5 : 0)); mesh(g, geo, [mat(0xfff3d9), mat(0xfff3d9), mat(0xfff3d9), mat(0xfff3d9), new T.MeshStandardMaterial({ map: tex, roughness: .8 }), mat(0xf1e2c0)]); g.position.set(side * .6, 0, .06); return g };
  function show(n, k, quick) {
    free(holder); holder.clear(); const tk = new T.Group(); tk.position.y = 1.02; holder.add(tk); const tex = paper(n, '#fff3d9'), a = half(tex, -1), b = half(tex, 1); tk.add(a, b); if (!k) { tk.rotation.y = -.3; return }
    const [em, , col] = ctx0.tk[k], inner = mesh(tk, new T.BoxGeometry(2.3, 1.7, .05), mat(col, .7)), pic = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), new T.MeshBasicMaterial({ transparent: true, toneMapped: false, map: drawTex(256, 256, (x, w) => { x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = k === 'x' ? `150px ${FONT}` : '180px system-ui, "Segoe UI Emoji", "Apple Color Emoji", sans-serif'; x.fillStyle = '#fff3d9'; x.fillText(k === 'x' ? '꽝' : em, w / 2, w / 2 + 12) }) })); pic.position.z = .05; tk.add(pic); inner.receiveShadow = false;
    const d = quick ? 0 : .3; s.go(.3, q => { tk.position.set(0, 1.02 + (1 - q) * 1.6, (1 - q) * 1.5); tk.rotation.y = (1 - q) * 2.6 }, 0);
    s.go(.75, q => { for (const [o, m] of [[a, -1], [b, 1]]) { o.position.set(m * (.6 + q * 2.2), -q * q * 1.1 + Math.sin(q * 3.1) * .55, .06 + q * 1.1); o.rotation.set(q * 1.1, m * q * 2.3, -m * q * 1.4); o.scale.setScalar(1 - q * .45) } }, d + .05, LIN, () => { a.visible = b.visible = false });
    s.go(.45, q => { const z = 1 + Math.sin(q * Math.PI) * (k === 'x' ? .05 : .35); pic.scale.setScalar(z) }, d + .15, LIN);
    s.go(.05, () => {}, d + .2, LIN, () => { const at = new T.Vector3(0, 1.3, .4); if (k === '1') { burst(s, at, 90, PARTY, 'paper', 6); burst(s, at, 40, [0xf4b82e], 'coin', 6) } else if (k === '2' || k === '3' || k === 'gift') burst(s, at, k === '2' ? 50 : 22, k === '2' ? PARTY : [0xf4b82e], k === '2' ? 'paper' : 'coin', 4.5); else if (k === 'bomb') { burst(s, at, 26, [0xff7a2b, 0xffc02b, 0x2b2b2b], 'coal', 5); s.go(.5, q => { s.cam.position.x = Math.sin(q * 50) * .12 * (1 - q) }, 0, LIN) } });
  }
  return { set(g) { if (g.count === seen) return; const quick = seen < 0; seen = g.count; g.last ? show(g.last.n + '번', g.last.k, quick) : show('뽑기', null) }, tick(dt, t) { holder.position.y = Math.sin(t * 1.8) * .035; holder.rotation.y = Math.sin(t * .9) * .12 } };
};

/* ---------- 사다리 ---------- */
BUILD.ladder = (s, g0, ctx0) => {
  const n = g0.seats.length, GAP = 7.2 / n, X = c => (c - (n - 1) / 2) * GAP, ROW = 12, TOP = 3.4, STEP = .5, Y = k => TOP - .35 - k * STEP, BOT = Y(ROW) - .15;
  s.scene.background = new T.Color(0x0b271d); lights(s, 6, [3, 5, 9]); const wood = mat(0xb9793f, .7), rung = mat(0xf0d9ae, .6), wall = mesh(s.scene, new T.PlaneGeometry(30, 20), mat(0x15402f, 1), 0, 0, -.7); wall.castShadow = false;
  for (let c = 0; c < n; c++) mesh(s.scene, new T.CylinderGeometry(.085, .085, TOP - BOT + .1, 14), wood, X(c), (TOP + BOT) / 2);
  const cups = g0.prize.map((p, c) => { const col = p > 0 ? 0xf4b82e : p < 0 ? 0xc23a3f : 0x6f8f80, k = mesh(s.scene, new T.CylinderGeometry(.42, .32, .5, 24, 1, true), mat(col, .4, { side: T.DoubleSide }), X(c), BOT - .32), t = sprite(s.scene, (p > 0 ? '+' : '') + p, p > 0 ? '#f4b82e' : p < 0 ? '#ff9c92' : '#ffffff', 1.7, 150); t.position.set(X(c), BOT - .98, .5); return k });
  const cover = new T.Group(); s.scene.add(cover); mesh(cover, new T.BoxGeometry(7.4, 4.2, .2), mat(0x1d5a41, .8), 0, (TOP + BOT) / 2 + .1, .35); const q = sprite(cover, '?', '#f4b82e', 5, 230); q.position.set(0, (TOP + BOT) / 2 + .1, .8);
  const balls = {}, paths = {}; let g = g0, ctx = ctx0, built = false, ended = false; const D = 15;
  const ball = i => balls[i] || (balls[i] = mesh(s.scene, new T.SphereGeometry(.25, 24, 18), mat(HUE[g.seats.indexOf(i)], .25), X(g.pick[i]), TOP + 2, .12));
  return {
    fit(a) { s.cam.fov = 2 * Math.atan(Math.max(7.2 / a, 9.1) / 2 / D) * 180 / Math.PI },
    set(a, b) {
      g = a; ctx = b; for (const i of g.seats) if (g.pick[i] != null && !balls[i]) { const o = ball(i); s.go(.6, k => o.position.y = TOP + .3 + (1 - k) * 2, 0, k => { const m = 1 - k; return 1 - Math.abs(Math.cos(k * 4.7)) * m }) }
      if (g.rungs && !built) {
        built = true; s.go(.7, k => { cover.position.y = k * 11; cover.rotation.x = -k * .5 }, 0, k => k * k, () => cover.visible = false);
        g.rungs.forEach((row, k) => row.forEach(c => { const r = mesh(s.scene, new T.CylinderGeometry(.065, .065, GAP, 12), rung, (X(c) + X(c + 1)) / 2, Y(k + .5)); r.rotation.z = Math.PI / 2 }));
        g.seats.forEach((i, z) => {
          let c = g.pick[i], y = TOP + .3; const pts = [[X(c), y]]; ctx.path(g.rungs, c).slice(1).forEach((x, k) => { if (x !== c) { pts.push([X(c), Y(k + .5)], [X(x), Y(k + .5)]); c = x } }); pts.push([X(c), BOT - .3]);
          const seg = []; let len = 0; for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]), o = mesh(s.scene, new T.CylinderGeometry(.05, .05, 1, 8), mat(HUE[z], .4, { emissive: HUE[z], emissiveIntensity: .25 })), zz = .11 + z * .035; o.castShadow = false; o.visible = false; if (pts[k][1] === pts[k - 1][1]) o.rotation.z = Math.PI / 2; seg.push({ a: pts[k - 1], b: pts[k], s: len, l, o, zz }); len += l } paths[i] = { seg, len };
        });
      }
      if (g.end) for (const i of g.seats) label(s, 'e' + i, `<b>${ctx.esc(ctx.players[i].name)}</b>`, new T.Vector3(X(g.end[i]), BOT - 1.5, .5), g.prize[g.end[i]] === Math.max(...g.prize) ? 'win' : '');
    },
    tick(dt, t) {
      s.cam.position.set(Math.sin(t * .5) * .5, -.4 + Math.sin(t * .37) * .25, D); s.cam.lookAt(0, -.5, 0); if (!built) { q.position.y = (TOP + BOT) / 2 + .1 + Math.sin(t * 2.4) * .12; return }
      s.busy = g.ph === 'run'; const k = g.ph === 'run' ? Math.min(1, Math.max(0, (ctx.elapsed(9500) - .6) / 8.2)) : 1;
      for (const i of g.seats) {
        const p = paths[i], at = k * p.len, o = balls[i]; if (!o) continue;
        for (const e of p.seg) { const f = Math.min(1, Math.max(0, (at - e.s) / e.l)); e.o.visible = f > 0; if (f <= 0) continue; const x = e.a[0] + (e.b[0] - e.a[0]) * f, y = e.a[1] + (e.b[1] - e.a[1]) * f; e.o.scale.y = Math.max(.001, e.l * f); e.o.position.set((e.a[0] + x) / 2, (e.a[1] + y) / 2, e.zz); if (k > 0) o.position.set(x, y, .2) }
        if (k > 0) o.rotation.x = at * 4;
      }
      if (k >= 1 && !ended && g.end) { ended = true; const w = g.prize.indexOf(Math.max(...g.prize)); burst(s, new T.Vector3(X(w), BOT + .2, .8), 50, PARTY, 'paper', 5) }
    }
  };
};
G3.state = () => cur; G3.info = () => R.info; root.G3 = G3;
})(this);
