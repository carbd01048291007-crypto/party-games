// 3D 장면. three.js를 필요할 때만 불러온다. 안 되는 핸드폰에서는 2D 화면이 그대로 나온다.
(function (root) {
const ADD = 'three/addons/';
const G3 = { on: true, failed: false, icons: {} };
const TX = {}, SHELL = [9, 5, 0, 0];
let T, X = {}, R, comp, rpass, env, canvas, lab, cur = null, raf = 0, loading = null, W = 0, Hh = 0, last = 0, level = 0;
const BUILD = {}, texCache = {}, texReady = {};
const HUE = [0xffb840, 0xe8384a, 0x3f8fe8, 0x35c98a, 0x9a62e8, 0xff8a3a];
const XMAS = [0xffc566, 0xff3040, 0xffe3ae, 0x2fd98a, 0xffb340], PARTY = [0xffd27a, 0xc9182f, 0xfff3d9, 0x12804a, 0xf0b040];

G3.load = () => loading || (loading = (async () => {
  T = await import('three'); try { await Promise.race([document.fonts.load('900 40px "Noto Serif KR"', '가뽑기꽝결승선번호쉿!+-0123456789★?도개걸윷모빽잡았다골인출발펑대박나눠주기미션받칩질쿵내절반한더왕배짱승리폭탄사냥번개그림손맛거짓말산타분위기챔피언올해의시상식메크스마멈춰걸렸림빙고눈보라명중칸랜드마크파감옥면제돌진얼음이깨풍덩통금화제부울도쿄시드니홍콩프하파리런던욕을썰여잔치람물카얼부자싸움작전땅따먹'), new Promise(ok => setTimeout(ok, 2500))]) } catch (e) {}
  canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
  R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = 1;
  try { // 빛 번짐과 반사. 못 불러와도 장면은 나온다
    const [a, b, c, d, e, f, h, hd] = await Promise.all(['postprocessing/EffectComposer.js', 'postprocessing/RenderPass.js', 'postprocessing/UnrealBloomPass.js', 'postprocessing/OutputPass.js', 'environments/RoomEnvironment.js', 'geometries/RoundedBoxGeometry.js', 'postprocessing/ShaderPass.js', 'loaders/RGBELoader.js'].map(u => import(ADD + u)));
    X.Box = f.RoundedBoxGeometry; const pm = new T.PMREMGenerator(R); try { const q = await new hd.RGBELoader().loadAsync('tex/room.hdr'); q.mapping = T.EquirectangularReflectionMapping; env = pm.fromEquirectangular(q).texture; q.dispose() } catch (e2) { env = pm.fromScene(new e.RoomEnvironment(), .03).texture } pm.dispose(); // 실제 크리스마스 방에서 찍은 조명
    await Promise.all(['velvet_d', 'velvet_n', 'wood_d', 'wood_n', 'brick_d', 'brick_n', 'snow_n'].map(n => new T.TextureLoader().loadAsync('tex/' + n + '.jpg').then(t => { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; if (n.endsWith('_d')) t.colorSpace = T.SRGBColorSpace; t.keep = true; TX[n] = t }).catch(() => {})));
    comp = new a.EffectComposer(R, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 })); rpass = new b.RenderPass(new T.Scene(), new T.PerspectiveCamera());
    comp.addPass(rpass); comp.addPass(new c.UnrealBloomPass(new T.Vector2(256, 256), .4, .6, 1)); comp.addPass(new d.OutputPass());
    comp.addPass(new h.ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', // 영화 같은 색감: 어두운 곳은 깊게, 가장자리는 은은하게
      fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 u; void main(){ vec4 t = texture2D(tDiffuse, u); vec3 c = t.rgb; c = mix(c, c * c * (3. - 2. * c), .38); float l = dot(c, vec3(.299, .587, .114)); c = mix(vec3(l), c, 1.04); c += vec3(.018, .006, -.012) * (1. - l); vec2 q = u - .5; c *= 1. - dot(q, q) * .62; gl_FragColor = vec4(c, t.a); }' }));
  } catch (e) { comp = null; console.warn('빛 번짐 효과 없이 그립니다', e) }
  if ((navigator.deviceMemory || 8) <= 2) level = 1;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); G3.failed = true; G3.off(); if (G3.onfail) G3.onfail() });
  lab = document.createElement('div'); lab.className = 'lab3';
})().catch(e => { G3.failed = true; throw e }));
G3.use = () => G3.on && !G3.failed && !!lab;
G3.off = () => { cancelAnimationFrame(raf); raf = 0; if (cur) { free(cur.scene); cur = null; if (lab) lab.textContent = '' } };
const ratio = () => Math.min(devicePixelRatio || 1, [1.75, 1.35, 1, 1.2][level]);
function size(w, h) { W = w; Hh = h; R.setPixelRatio(ratio()); R.setSize(w, h, false); if (comp) { comp.setPixelRatio(ratio()); comp.setSize(w, h) } }
G3.mount = (el, type, g, ctx) => {
  el.append(canvas, lab);
  const w = el.clientWidth, h = el.clientHeight; if (!w) return;
  if (w !== W || h !== Hh) size(w, h);
  if (!cur || cur.type !== type || cur.id !== g.id) { G3.off(); cur = make(type, g, ctx) }
  cur.cam.aspect = w / h; if (cur.fit) cur.fit(w / h); cur.cam.updateProjectionMatrix();
  if (cur.set) cur.set(g, ctx); frame(performance.now(), true); if (!raf) raf = requestAnimationFrame(loop);
};
function loop(t) {
  raf = requestAnimationFrame(loop); if (!canvas.isConnected) { cancelAnimationFrame(raf); raf = 0; return }
  if (cur && !cur.anims.length && !cur.bits.length && !cur.busy && t - last < 30) return;
  slow(t - last); frame(t);
}
let slowN = 0, slowT = 0;
function slow(ms) { // 느린 핸드폰이면 화질을 한 단계씩 낮춰 끊김을 줄인다
  if (level > 2 || ms > 400 || !cur || cur.time < 1.5) return; if (ms > 45) slowT++; if (++slowN < 50) return;
  if (slowT > 28) { level++; if (level === 3) { R.shadowMap.enabled = false; cur.scene.traverse(x => { for (const m of [].concat(x.material || [])) m.needsUpdate = true }) } cur.scene.traverse(x => { if (x.userData.shell) { x.count = SHELL[level] || 1; x.visible = !!SHELL[level] } }); size(W, Hh) } slowN = slowT = 0;
}
function frame(t, now) {
  const real = Math.min(.4, Math.max(0, (t - last) / 1000)), dt = Math.min(.05, real); if (!now) last = t;
  if (!cur) return; const s = cur; s.real = real; s.time += now ? 0 : real;
  const now0 = s.anims; s.anims = []; const keep0 = now0.filter(a => { const k = (s.time - a.t0) / a.d; if (k < 0) return true; a.f(a.e(Math.min(1, k))); if (k >= 1 && a.end) a.end(); return k < 1 }); s.anims = keep0.concat(s.anims);
  if (!now) { if (s.bits.length) flyBits(s, dt); sparkle(s, dt); twinkle(s); show(s) }
  if (s.tick) s.tick(now ? 0 : dt, s.time); for (const f of s.also) f(now ? 0 : dt, s.time);
  if (comp && level < 3) { rpass.scene = s.scene; rpass.camera = s.cam; comp.render(dt) } else R.render(s.scene, s.cam);
  place(s);
}
const EASE = k => 1 - (1 - k) ** 3, LIN = k => k, BACK = k => 1 + 2.4 * (k - 1) ** 3 + 1.4 * (k - 1) ** 2;
function make(type, g, ctx) {
  const s = { type, id: g.id, scene: new T.Scene(), cam: new T.PerspectiveCamera(42, 1, .1, 160), anims: [], bits: [], labels: {}, also: [], tw: [], time: 0 };
  if (env) { s.scene.environment = env; s.scene.environmentIntensity = .32 }
  s.go = (d, f, delay = 0, e = EASE, end) => s.anims.push({ t0: s.time + delay, d, f, e, end });
  s.after = (d, f) => s.go(.01, () => {}, d, LIN, f);
  lab.textContent = ''; Object.assign(s, BUILD[type](s, g, ctx)); return s;
}
function free(o) { o.traverse(x => { if ((x.isLight || x.isInstancedMesh) && x.dispose) x.dispose(); if (x.geometry && !x.geometry.keep) x.geometry.dispose(); for (const m of [].concat(x.material || [])) { if (x.userData.shell) { m.dispose(); continue } if (m.map && !m.map.keep) m.map.dispose(); m.dispose() } }) }

/* ---------- 재료 ---------- */
const V = (x, y, z) => new T.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), any = a => a[Math.floor(Math.random() * a.length)];
const hot = (c, i) => new T.Color(c).multiplyScalar(i);
const mat = (c, r = .6, x) => new T.MeshStandardMaterial({ color: c, roughness: r, ...x });
const gold = (r = .24) => mat(0xffc969, r * .85, { metalness: 1, emissive: 0x4a2600, emissiveIntensity: .35, ...(env ? { envMap: env, envMapIntensity: 1.15 } : {}) });
const shiny = (c, r = .16) => mat(c, r, { metalness: .55, emissive: c, emissiveIntensity: .12 });
const tx = (n, a, b = a) => { const t = TX[n]; if (!t) return null; const k = n + a + '/' + b; return texCache[k] || (texCache[k] = Object.assign(t.clone(), { keep: true }), texCache[k].repeat.set(a, b), texCache[k].needsUpdate = true, texCache[k]) };
const n2 = k => new T.Vector2(k, k);
const velvet = (c, a = 2, b = a, x) => new T.MeshPhysicalMaterial({ color: c, map: tx('velvet_d', a, b), normalMap: tx('velvet_n', a, b), normalScale: n2(.7), roughness: .82, sheen: 1, sheenColor: new T.Color(c).lerp(new T.Color(0xffd9c0), .35), sheenRoughness: .38, ...x });
const wood = (c, a = 2, b = a, x) => new T.MeshPhysicalMaterial({ color: c, map: tx('wood_d', a, b), normalMap: tx('wood_n', a, b), normalScale: n2(.35), roughness: .42, clearcoat: 1, clearcoatRoughness: .09, ...x });
const lacquer = (c, x) => new T.MeshPhysicalMaterial({ color: c, roughness: .38, metalness: .25, clearcoat: 1, clearcoatRoughness: .05, ...x });
const fur = (c, len = .055, x) => { const m = mat(c, .85, x); m.userData.fur = len; return m };
// 털: 같은 모양을 여러 겹 부풀려 올 하나하나가 서 있는 것처럼 보이게 한다
function furMat(m, len, den) {
  const f = m.clone(); f.userData = {}; f.alphaToCoverage = true; f.roughness = .9; f.customProgramCacheKey = () => 'fur';
  f.onBeforeCompile = q => {
    q.uniforms.fL = { value: len }; q.uniforms.fD = { value: den };
    q.vertexShader = 'uniform float fL, fD; varying float vS; varying vec3 vF;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvS = (float(gl_InstanceID) + 1.) / 9.; vF = position * fD; transformed += normalize(objectNormal) * fL * vS + vec3(0., -.35, 0.) * fL * vS * vS;');
    q.fragmentShader = 'varying float vS; varying vec3 vF;\nfloat fH(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\n' + q.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nvec3 fp = vF + sin(vF.yzx * 1.9) * .38 + sin(vF.zxy * .7 + 2.) * .5; vec3 fc = floor(fp), ff = fract(fp) - .5; ff += (vec3(fH(fc + 1.), fH(fc + 2.), fH(fc + 3.)) - .5) * .34; float fh = .45 + .55 * fH(fc), fr = length(ff); float fa = smoothstep(0., .22, (1. - vS / fh) * .62 - fr + .12); if (fa < .06) discard; diffuseColor.a = fa; diffuseColor.rgb *= mix(.62, 1.12, vS) * (.9 + .2 * fH(fc + 7.));');
  }; return f;
}
function shells(o, len, den) { const n = SHELL[level]; if (!n || !comp) return; const i = new T.InstancedMesh(o.geometry, furMat(o.material, len, den), 9), I = new T.Matrix4(); for (let k = 0; k < 9; k++) i.setMatrixAt(k, I); i.count = n; i.frustumCulled = false; i.receiveShadow = true; i.userData.shell = true; o.add(i) }
const glow = (c, i = 2.4, x) => new T.MeshBasicMaterial({ color: hot(c, i), ...x });
function mesh(p, geo, m, x = 0, y = 0, z = 0, shadow = true) { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = shadow; p.add(o); if (m.userData && m.userData.fur && LO === 1) shells(o, m.userData.fur, 27); return o }
let LO = 1; const ball = (r, a = 24) => new T.SphereGeometry(r, Math.max(8, Math.round(a * LO)), Math.max(6, Math.round(a * .7 * LO))), rbox = (w, h, d, r = .06) => X.Box ? new X.Box(w, h, d, 3, r) : new T.BoxGeometry(w, h, d);
function lights(s, size, pos = [4, 10, 5], power = 2.6, sky = 0xfff0dc, ground = 0x40243a, amb = 1) {
  s.scene.add(new T.HemisphereLight(sky, ground, amb));
  const d = new T.DirectionalLight(0xffe9c9, power); d.position.set(...pos); d.castShadow = true; d.shadow.mapSize.set(1024, 1024); d.shadow.bias = -.0006; d.shadow.normalBias = .02; d.shadow.radius = 4;
  Object.assign(d.shadow.camera, { left: -size, right: size, top: size, bottom: -size, far: 45 }); s.scene.add(d, d.target); return d;
}
function lamp(p, c, i, dist, x, y, z) { const l = new T.PointLight(c, i, dist, 1.8); l.position.set(x, y, z); p.add(l); return l }
function drawTex(w, h, f, key) { if (key && texCache[key]) return texCache[key]; const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; if (key) { texCache[key] = t; t.keep = true } return t }
const dot = () => drawTex(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64) }, 'dot');
const disc = () => drawTex(128, 128, x => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(.82, 'rgba(255,255,255,.62)'); g.addColorStop(.92, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128) }, 'disc');
const rayTex = () => drawTex(512, 512, (x, w) => { x.translate(w / 2, w / 2); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283, d = .05 + (i * 7 % 5) * .018, g = x.createRadialGradient(0, 0, 10, 0, 0, w / 2); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, w / 2, a - d, a + d); x.fill() } }, 'ray');
const beamTex = () => drawTex(8, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h) }, 'beam');
const candy = (n, a = '#e3142c', b = '#ffffff') => { const t = drawTex(128, 128, x => { x.fillStyle = b; x.fillRect(0, 0, 128, 128); x.fillStyle = a; for (const o of [-128, 0, 128]) { x.beginPath(); x.moveTo(o, 0); x.lineTo(o + 64, 0); x.lineTo(o + 192, 128); x.lineTo(o + 128, 128); x.fill() } }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(1, n); return new T.MeshPhysicalMaterial({ map: t, roughness: .3, clearcoat: 1, clearcoatRoughness: .04 }) };
const add = x => ({ transparent: true, blending: T.AdditiveBlending, depthWrite: false, ...x });
function halo(p, c, w, i, x = 0, y = 0, z = 0) { const o = new T.Sprite(new T.SpriteMaterial(add({ map: dot(), color: hot(c, i * .34) }))); o.scale.setScalar(w); o.position.set(x, y, z); p.add(o); return o }
function rays(s, p, c, w, i, x = 0, y = 0, z = 0) { const o = mesh(p, new T.PlaneGeometry(w, w), new T.MeshBasicMaterial(add({ map: rayTex(), color: hot(c, i * .6) })), x, y, z, false); s.also.push((dt, t) => o.rotation.z = t * .16); return o }
function beam(p, c, r, h, i, x, y, z) { const o = mesh(p, new T.CylinderGeometry(r * .12, r, h, 40, 1, true), new T.MeshBasicMaterial(add({ map: beamTex(), color: hot(c, i * .7), side: T.DoubleSide })), 0, -h / 2, 0, false), g = new T.Group(); g.position.set(x, y, z); g.add(o); p.add(g); return g }
// 같은 모양 여러 개를 한 번에
const M4 = {};
function inst(p, geo, m, list, shadow = false) {
  const o = new T.InstancedMesh(geo, m, list.length), M = M4.m = M4.m || new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), S = V(1, 1, 1), P = V(0, 0, 0), col = new T.Color();
  list.forEach((a, i) => { a.q ? q.copy(a.q) : q.setFromEuler(e.set(...(a.r || [0, 0, 0]))); Array.isArray(a.s) ? S.set(...a.s) : S.setScalar(a.s || 1); o.setMatrixAt(i, M.compose(P.set(...a.p), q, S)); if (a.c != null) o.setColorAt(i, a.c.isColor ? a.c : col.set(a.c)) });
  o.castShadow = o.receiveShadow = shadow; o.frustumCulled = false; p.add(o); return o;
}
// 반짝이는 전구 줄
function bulbs(s, p, pts, r = .06, i = 3.2, colors = XMAS) {
  const base = pts.map((_, k) => hot(colors[k % colors.length], i)), o = inst(p, ball(r, 10), new T.MeshBasicMaterial({ color: 0xffffff }), pts.map((a, k) => ({ p: a, c: base[k] }))); s.tw.push({ o, base }); return o;
}
function twinkle(s) { if (s.time < (s.twAt || 0)) return; s.twAt = s.time + .07; const c = M4.c = M4.c || new T.Color(); for (const { o, base } of s.tw) { base.forEach((b, i) => o.setColorAt(i, c.copy(b).multiplyScalar(.3 + .7 * Math.max(0, Math.sin(s.time * 3.2 + i * 1.9)) ** .6))); o.instanceColor.needsUpdate = true } }
const FONT = '"Noto Serif KR", "Black Han Sans", "Malgun Gothic", sans-serif', INK = { gold: ['#fffbe0', '#ffd34d', '#c97a06', '#5a1206'], red: ['#ffd9d2', '#ff5a5f', '#a80f22', '#2a0408'], white: ['#ffffff', '#e6f2ff', '#a9c4e6', '#12203c'] };
const textTex = (txt, ink, size = 150, w = 512, h = 256) => drawTex(w, h, x => {
  const [a, b, c, d] = INK[ink]; x.font = `900 ${size}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = size * .17; x.strokeStyle = d; x.strokeText(txt, w / 2, h / 2 + 4); x.lineWidth = size * .07; x.strokeStyle = '#fff2c0'; x.strokeText(txt, w / 2, h / 2);
  const g = x.createLinearGradient(0, h / 2 - size * .5, 0, h / 2 + size * .5); g.addColorStop(0, a); g.addColorStop(.42, b); g.addColorStop(.55, c); g.addColorStop(1, b); x.fillStyle = g; x.fillText(txt, w / 2, h / 2);
});
function sprite(p, txt, ink, w, size) { const o = new T.Sprite(new T.SpriteMaterial({ map: textTex(txt, ink, size), color: hot(0xffffff, .98), transparent: true, depthWrite: false })); o.scale.set(w, w / 2, 1); p.add(o); return o }

/* ---------- 장면 위 글자표 ---------- */
function label(s, k, html, pos, cls = '') { let l = s.labels[k]; if (!l) { l = s.labels[k] = { el: document.createElement('div'), pos }; lab.append(l.el) } l.pos = pos; if (l.html !== html) l.el.innerHTML = l.html = html; l.el.className = cls }
const v3 = { v: null };
function place(s) {
  v3.v = v3.v || new T.Vector3(); const put = [];
  for (const l of Object.values(s.labels)) {
    const v = v3.v.copy(l.pos.isVector3 ? l.pos : l.pos()).project(s.cam), w = l.el.offsetWidth, h = l.el.offsetHeight, x = Math.min(W - w / 2 - 4, Math.max(w / 2 + 4, (v.x + 1) / 2 * W)); let y = Math.min(Hh - h / 2 - 4, Math.max(h / 2 + 4, (1 - v.y) / 2 * Hh));
    if (s.spread) { // 겹치면 위로 비켜 세운다
      const y0 = y; for (const p of put) if (Math.abs(p.x - x) < (p.w + w) / 2 + 3 && Math.abs(p.y - y) < (p.h + h) / 2 + 2) y = p.y - (p.h + h) / 2 - 3;
      if (y < h / 2 + 2) { y = y0; for (const p of put) if (Math.abs(p.x - x) < (p.w + w) / 2 + 3 && Math.abs(p.y - y) < (p.h + h) / 2 + 2) y = p.y + (p.h + h) / 2 + 3 }
      put.push({ x, y, w, h }); l.off = (l.off || 0) + (y - y0 - (l.off || 0)) * .25; y = y0 + l.off;
    }
    l.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`; l.el.style.visibility = v.z < 1 ? '' : 'hidden';
  }
}

/* ---------- 불꽃·반짝이·금화 ---------- */
const NS = 900;
function pool(s) {
  if (s.sp) return s.sp; const pos = new Float32Array(NS * 3).fill(-999), col = new Float32Array(NS * 3), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
  const o = new T.Points(g, new T.PointsMaterial(add({ map: dot(), size: s.dotSize || .26, vertexColors: true }))); o.frustumCulled = false; s.scene.add(o); return s.sp = { pos, col, g, i: 0, a: Array(NS).fill(null) };
}
function spark(s, x, y, z, c, vx, vy, vz, life = 1, grav = 2, drag = 1, i = 2.2) { const p = pool(s), k = p.i = (p.i + 1) % NS; p.a[k] = { vx, vy, vz, life, max: life, grav, drag, c: hot(c, i) }; p.pos[k * 3] = x; p.pos[k * 3 + 1] = y; p.pos[k * 3 + 2] = z }
function sparkle(s, dt) {
  const p = s.sp; if (!p) return; let any = false;
  for (let k = 0; k < NS; k++) {
    const a = p.a[k]; if (!a) continue; any = true; const j = k * 3; a.life -= dt; if (a.life <= 0) { p.a[k] = null; p.pos[j + 1] = -999; p.col[j] = p.col[j + 1] = p.col[j + 2] = 0; continue }
    const d = 1 - a.drag * dt; a.vx *= d; a.vy = a.vy * d - a.grav * dt; a.vz *= d; p.pos[j] += a.vx * dt; p.pos[j + 1] += a.vy * dt; p.pos[j + 2] += a.vz * dt; const f = Math.min(1, a.life / a.max * 1.6) * (.75 + Math.random() * .4); p.col[j] = a.c.r * f; p.col[j + 1] = a.c.g * f; p.col[j + 2] = a.c.b * f;
  }
  if (any) p.g.attributes.position.needsUpdate = p.g.attributes.color.needsUpdate = true;
}
function firework(s, x, y, z, c = any(XMAS), k = 1) { const n = 75, c2 = Math.random() < .5 ? 0xfff0c0 : any(XMAS); for (let i = 0; i < n; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, q = Math.sqrt(1 - u * u), v = k * (i % 3 ? rnd(4.6, 5.6) : rnd(1.5, 3)); spark(s, x, y, z, i % 3 ? c : c2, Math.cos(a) * q * v, u * v, Math.sin(a) * q * v, rnd(1, 1.7), 1.7 * k, 1.5, 3) } }
function fountain(s, x, y, z, n = 60, c = 0xffc13a, up = 6) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = rnd(.2, 1.7); spark(s, x, y, z, Math.random() < .3 ? 0xffffff : c, Math.cos(a) * r, up * rnd(.55, 1.1), Math.sin(a) * r, rnd(.7, 1.5), 7, .5, 2.4) } }
function party(s, n, box, k = 1, gap = .42) { s.fw = { n, box, k, gap }; s.fwAt = s.time }
function show(s) { const f = s.fw; if (!f || !f.n || s.time < s.fwAt) return; f.n--; s.fwAt = s.time + f.gap * rnd(.6, 1.4); const [a, b, c, d, e, g] = f.box; firework(s, rnd(a, b), rnd(c, d), rnd(e, g), any(XMAS), f.k) }
function burst(s, at, n, colors, kind = 'paper', up = 5, k = 1) {
  const geo = kind === 'coal' ? new T.DodecahedronGeometry(.17 * k) : kind === 'coin' ? new T.CylinderGeometry(.17 * k, .17 * k, .045 * k, 20) : new T.PlaneGeometry(.13 * k, .2 * k);
  for (let i = 0; i < n; i++) {
    const o = new T.Mesh(geo, kind === 'coin' ? mat(0xffc23a, .2, { metalness: .75, emissive: 0xc87a08, emissiveIntensity: .75 }) : mat(colors[i % colors.length], kind === 'coal' ? .35 : .3, { side: T.DoubleSide, metalness: kind === 'paper' ? .5 : .1, emissive: kind === 'paper' ? colors[i % colors.length] : 0, emissiveIntensity: .35 }));
    o.position.copy(at); const a = Math.random() * 6.28, r = .6 + Math.random() * 2.2; o.castShadow = kind !== 'paper';
    s.bits.push({ o, v: V(Math.cos(a) * r, up * (.6 + Math.random() * .6), Math.sin(a) * r), w: V(rnd(0, 9), rnd(0, 9), rnd(0, 9)), life: 4, drag: kind === 'paper' ? 1.6 : .1, kind }); s.scene.add(o);
  }
}
function flyBits(s, dt) {
  const fl = s.floor || 0; s.bits = s.bits.filter(b => {
    b.life -= dt; b.v.y -= (b.kind === 'paper' ? 5 : 11) * dt; b.v.multiplyScalar(1 - b.drag * dt); b.o.position.addScaledVector(b.v, dt);
    if (b.o.position.y < fl + .1) { b.o.position.y = fl + .1; if (b.kind === 'paper') b.v.set(0, 0, 0), b.w.set(0, 0, 0); else { b.v.y *= -.4; b.v.x *= .7; b.v.z *= .7; b.w.multiplyScalar(.6) } }
    b.o.rotation.x += b.w.x * dt; b.o.rotation.y += b.w.y * dt; b.o.rotation.z += b.w.z * dt;
    if (b.life < .5) b.o.scale.setScalar(Math.max(.01, b.life * 2)); if (b.life > 0) return true; s.scene.remove(b.o); b.o.material.dispose(); return false;
  });
}
function snow(s, w, h, d, n = 300, y0 = 0) {
  const p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = rnd(-w / 2, w / 2); p[i * 3 + 1] = Math.random() * h; p[i * 3 + 2] = rnd(-d / 2, d / 2) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); const o = new T.Points(g, new T.PointsMaterial({ map: dot(), color: 0xffffff, size: .17, transparent: true, opacity: .9, depthWrite: false })); o.position.y = y0; o.frustumCulled = false; s.scene.add(o);
  s.also.push(dt => { for (let i = 0; i < n; i++) { p[i * 3 + 1] -= dt * (.55 + i % 5 * .16); p[i * 3] += Math.sin(i + p[i * 3 + 1]) * dt * .3; if (p[i * 3 + 1] < 0) p[i * 3 + 1] = h } g.attributes.position.needsUpdate = true }); return o;
}
// 초점이 나간 전구 불빛 배경
function bokeh(s, n, w, h, z, y = 0, size = 1.5, colors = [0xffb52e, 0xff4a3c, 0xffd98a, 0x35c46a, 0xff8a2e]) {
  const p = [], c = []; for (let i = 0; i < n; i++) { p.push(rnd(-w / 2, w / 2), y + rnd(-h / 2, h / 2), z + rnd(-1.5, 1.5)); const k = hot(any(colors), rnd(.12, .5)); c.push(k.r, k.g, k.b) }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const o = new T.Points(g, new T.PointsMaterial(add({ map: disc(), size, vertexColors: true }))); s.scene.add(o); s.also.push((dt, t) => { o.position.x = Math.sin(t * .13) * .5; o.material.opacity = .85 + Math.sin(t * 1.1) * .15 }); return o;
}
// 별·오로라 밤하늘
function sky(s, low = 0x3a4fa0, top = 0x070b2c, aurora = 1) {
  const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: 0 }, a: { value: new T.Color(low) }, b: { value: new T.Color(top) }, k: { value: aurora } }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float t,k;uniform vec3 a,b;varying vec3 p;float h3(vec3 q){return fract(sin(dot(q,vec3(12.98,78.23,37.71)))*43758.5);}
    void main(){vec3 d=normalize(p);float h=d.y;vec3 c=mix(a,b,smoothstep(-.02,.55,h));vec3 q=d*85.;vec3 f=floor(q);float r=h3(f);float st=step(.985,r)*smoothstep(.42,.05,length(fract(q)-.5));c+=st*(1.1+.9*sin(t*2.+r*900.))*smoothstep(.02,.2,h);
    float x=atan(d.x,-d.z)*2.;for(int i=0;i<2;i++){float o=float(i);float w=sin(x*1.7+t*.16+o*2.)*.09+sin(x*4.1-t*.23+o)*.035;float y=h-.27-o*.14-w;float g=exp(-y*y*(y<0.?260.:26.));g*=.62+.2*sin(x*6.+t*.5)+.18*sin(x*23.+t*.9+sin(x*5.)*3.);c+=k*max(g,0.)*mix(vec3(.08,1.,.55),vec3(.62,.2,1.),clamp(y*5.+.25*o,0.,1.))*(.42-.14*o);}
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }` });
  const o = new T.Mesh(new T.SphereGeometry(90, 40, 24), m); s.scene.add(o); s.also.push((dt, t) => { m.uniforms.t.value = t; o.position.copy(s.cam.position) }); return o;
}
function moon(s, x, y, z, r) { const g = new T.Group(); g.position.set(x, y, z); s.scene.add(g); mesh(g, ball(r, 40), new T.MeshBasicMaterial({ fog: false, color: hot(0xfff0cf, 1.25), map: drawTex(256, 128, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(190,170,130,${rnd(.1, .35)})`; c.beginPath(); c.arc(rnd(0, w), rnd(10, h - 10), rnd(3, 14), 0, 7); c.fill() } }) }), 0, 0, 0, false); const a = halo(g, 0xffe2a8, r * 6, .55); a.material.fog = false; return g }

/* ---------- 나무·집·선물 ---------- */
const UPV = () => M4.up = M4.up || V(0, 1, 0);
function forest(p, trees, L = 8, dense = 1, frost = .55) { // 가지를 하나하나 심은 트리
  const green = [], white = [], trunk = [];
  for (const [x, z, k = 1, y0 = 0] of trees) {
    trunk.push({ p: [x, y0 + .35 * k, z], s: k });
    for (let l = 0; l < L; l++) {
      const u = l / (L - 1), r = (1 - u) * 1.05 + .1, y = .55 + u * 2.35, n = Math.max(4, Math.round((5 + (1 - u) * 11) * dense));
      for (let j = 0; j < n; j++) {
        const a = j / n * 6.283 + l * .7 + rnd(-.1, .1), q = new T.Quaternion().setFromUnitVectors(UPV(), V(Math.cos(a), -.42 + rnd(-.08, .08), Math.sin(a)).normalize()), sc = k * (.5 + r * .62);
        const P = [x + Math.cos(a) * r * .55 * k, y0 + (y - r * .1) * k, z + Math.sin(a) * r * .55 * k]; green.push({ p: P, q, s: [sc * 1.15, sc * (.55 + r * .55), sc * .8], c: new T.Color().setHSL(.4 + rnd(-.025, .025), .72, rnd(.12, .24)) });
        if (Math.random() < frost) white.push({ p: [P[0] + Math.cos(a) * r * .1 * k, P[1] + .07 * k, P[2] + Math.sin(a) * r * .1 * k], q, s: [sc * .85, sc * (.42 + r * .4), sc * .55] });
      }
    }
    green.push({ p: [x, y0 + 3.05 * k, z], s: [k * .9, k * .9, k * .9], c: 0x1b6b45 });
  }
  const geo = new T.ConeGeometry(.17, .95, 6); inst(p, new T.CylinderGeometry(.13, .18, .8, 8), mat(0x4a2b18, .9), trunk, true); inst(p, geo, mat(0xffffff, .75), green, true); if (white.length) inst(p, geo.clone(), mat(0xf4f9ff, .6, { emissive: 0x8fb4e8, emissiveIntensity: .12 }), white);
}
function starGeo(r, d = .12) { const h = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 + 1.5708, q = i % 2 ? r * .45 : r; h[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q) } const g = new T.ExtrudeGeometry(h, { depth: d, bevelSize: r * .06, bevelThickness: r * .08, bevelSegments: 2 }); g.translate(0, 0, -d / 2); return g }
function bigTree(s, p, x, z, k, y0 = 0) { // 장식 가득한 대형 트리
  forest(p, [[x, z, k, y0]], 13, 1.7, .3); const orn = [], pts = [], cap = [], surf = (u, a, o = 1) => [x + Math.cos(a) * ((1 - u) * 1.16 + .1) * k * o, y0 + (.42 + u * 2.4) * k, z + Math.sin(a) * ((1 - u) * 1.16 + .1) * k * o];
  for (let i = 0; i < 52; i++) { const u = (i + .5) / 56, a = i * 2.399, q = surf(u, a, 1.04); orn.push({ p: q, s: k * rnd(.8, 1.25) * (1 - u * .35), c: any([0xe8142c, 0xffb52e, 0xffc861, 0x2f7dff, 0xd21fa0, 0xf4f4ff]) }); cap.push({ p: [q[0], q[1] + .1 * k, q[2]], s: k }) }
  inst(p, ball(.085, 16), mat(0xffffff, .1, { metalness: .85 }), orn, true); inst(p, new T.CylinderGeometry(.025, .025, .04, 8), gold(), cap);
  for (let i = 0; i < 150; i++) { const u = i / 150; pts.push(surf(u, u * 6.283 * 7, 1.07)) } bulbs(s, p, pts, .034 * k, 4);
  const gar = new T.CatmullRomCurve3(Array.from({ length: 80 }, (_, i) => V(...surf(i / 80, i / 80 * 6.283 * 5 + 2, 1.05)))); mesh(p, new T.TubeGeometry(gar, 260, .02 * k, 6), gold(.3));
  const st = mesh(p, starGeo(.3 * k), mat(0xffc13a, .2, { metalness: .8, emissive: 0xffa51f, emissiveIntensity: 1.7 }), x, y0 + 3.52 * k, z); halo(p, 0xffb84a, 2.1 * k, .9, x, y0 + 3.52 * k, z); s.also.push((dt, t) => st.rotation.y = t * .9); return st;
}
const satin = (c, d) => { const t = drawTex(128, 128, x => { x.fillStyle = c; x.fillRect(0, 0, 128, 128); x.fillStyle = d; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const X0 = i * 32 + (j % 2) * 16 + 8, Y0 = j * 32 + 16; x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 - 1.57, r = k % 2 ? 3 : 7.5; x.lineTo(X0 + Math.cos(a) * r, Y0 + Math.sin(a) * r) } x.fill() } }); return new T.MeshPhysicalMaterial({ map: t, roughness: .4, metalness: .15, clearcoat: .8, clearcoatRoughness: .12 }) };
function bow(p, k, m, y = 0) { const g = new T.Group(); g.position.y = y; p.add(g); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, up = i % 2, o = mesh(g, new T.TorusGeometry(k * .17, k * .05, 8, 26), m, Math.cos(a) * k * .15, k * (.1 + up * .07), Math.sin(a) * k * .15); o.rotation.set(0, -a, up ? .5 : .15); o.scale.set(1.15, .72, 1.5) } mesh(g, ball(k * .085), m, 0, k * .16); return g }
function gift(p, size, c, d, r = 0xffb938) {
  const g = new T.Group(); p.add(g); const wrap = satin(c, d), rib = mat(r, .22, { metalness: r === 0xffb938 ? 1 : .4 }), h = size * .74, t = .05 * size;
  for (const [x, z, w, dd] of [[0, size / 2, size, t], [0, -size / 2, size, t], [size / 2, 0, t, size], [-size / 2, 0, t, size]]) mesh(g, rbox(w + t, h, dd + t * .2, t * .3), wrap, x, h / 2, z);
  mesh(g, new T.BoxGeometry(size, .03, size), mat(0x3b0a10), 0, .02); for (const [x, z, a] of [[0, size / 2 + t * .7, 0], [0, -size / 2 - t * .7, 0], [size / 2 + t * .7, 0, 1], [-size / 2 - t * .7, 0, 1]]) mesh(g, new T.BoxGeometry(a ? .02 : size * .17, h, a ? size * .17 : .02), rib, x, h / 2, z);
  const lid = new T.Group(); lid.position.y = h; g.add(lid); mesh(lid, rbox(size * 1.12, size * .17, size * 1.12, size * .03), wrap, 0, size * .085); mesh(lid, new T.BoxGeometry(size * .17, size * .18, size * 1.135), rib, 0, size * .087); mesh(lid, new T.BoxGeometry(size * 1.135, size * .18, size * .17), rib, 0, size * .087); bow(lid, size * 1.05, rib, size * .14);
  g.userData = { lid, h }; return g;
}
const GIFTS = [['#d3142b', '#ffcf5a'], ['#0f7a45', '#ffe08a', 0xe8142c], ['#1f4fd0', '#ffffff', 0xf2f2ff], ['#7a1fa8', '#ffcf5a'], ['#fff4dc', '#e3142c', 0xe8142c]];
function gifts(p, list) { list.forEach(([x, z, k, i, r = 0, y = 0]) => { const g = gift(p, k, ...GIFTS[i % 5]); g.position.set(x, y, z); g.rotation.y = r }) }
function cabin(s, p, x, z, k, ry) {
  const g = new T.Group(); g.position.set(x, 0, z); g.scale.setScalar(k); g.rotation.y = ry; p.add(g);
  const log = drawTex(128, 128, c => { for (let i = 0; i < 8; i++) { const q = c.createLinearGradient(0, i * 16, 0, i * 16 + 16); q.addColorStop(0, '#5b321b'); q.addColorStop(.45, '#a8683a'); q.addColorStop(1, '#3f210f'); c.fillStyle = q; c.fillRect(0, i * 16, 128, 16) } });
  const w = new T.MeshStandardMaterial({ map: log, roughness: .8 }); mesh(g, new T.BoxGeometry(2.6, 1.5, 2), w, 0, .75); const h = new T.Shape(); h.moveTo(-1, 0); h.lineTo(1, 0); h.lineTo(0, 1.05); const gb = mesh(g, new T.ExtrudeGeometry(h, { depth: 2.6, bevelEnabled: false }), w, -1.3, 1.5, 0); gb.rotation.y = Math.PI / 2; gb.material.map.wrapS = gb.material.map.wrapT = T.RepeatWrapping;
  for (const q of [-1, 1]) { const r = mesh(g, rbox(3.1, .24, 1.75, .11), mat(0xf6fbff, .7), 0, 2.02, q * .62); r.rotation.x = q * .81 } mesh(g, new T.BoxGeometry(.4, 1, .4), mat(0x8a3b2c, .9), .75, 2.5, -.3); mesh(g, rbox(.52, .16, .52), mat(0xffffff), .75, 3.02, -.3);
  for (const q of [-.78, .78]) { mesh(g, new T.PlaneGeometry(.55, .55), glow(0xffa83a, 1.35), q, .85, 1.012, false); for (const [a, b] of [[.05, .62], [.62, .05]]) mesh(g, new T.BoxGeometry(a, b, .05), mat(0xfff3d9), q, .85, 1.03, false) } mesh(g, new T.BoxGeometry(.5, .95, .06), mat(0xb3172a, .4), 0, .48, 1.02); const wr = mesh(g, new T.TorusGeometry(.14, .05, 8, 20), mat(0x1c7a48), 0, .68, 1.07); wr.scale.setScalar(1);
  bulbs(s, g, Array.from({ length: 17 }, (_, i) => [-1.45 + i * .181, 1.42 - Math.abs(Math.sin(i * .785)) * .09, 1.33]), .05, 3.4); lamp(g, 0xffa040, 2.4, 5, 0, .9, 2.2); s.also.push(() => { if (Math.random() < .03) spark(s, x + .75 * k, 3.2 * k, z, 0x8899bb, .1, .7, 0, 2.5, -.1, .2, .25) }); return g;
}
function ground(p, c = 0xdfeaff, w = 90, d = 60, amp = .5, z0 = 0) { const g = new T.PlaneGeometry(w, d, 60, 40); g.rotateX(-Math.PI / 2); const a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i); a.setY(i, -.02 + Math.max(0, (-z - 4) * .05) * amp * 2 + Math.sin(x * .35) * Math.sin(z * .4) * amp * Math.min(1, Math.max(0, (Math.abs(z) - 3) * .3))) } g.computeVertexNormals(); const o = mesh(p, g, mat(c, .72, { normalMap: tx('snow_n', 16, 11), normalScale: n2(.9) }), 0, 0, z0); o.castShadow = false; return o }
const swag = (x0, x1, y, z, n, dip, cnt) => Array.from({ length: cnt }, (_, i) => { const u = i / (cnt - 1), f = u * n % 1; return [x0 + (x1 - x0) * u, y - Math.sin((u === 1 ? 1 : f) * Math.PI) * dip, z] });
function garland(s, p, pts, r = .16) { // 솔잎 줄 + 전구 + 방울
  const l = []; pts.forEach((a, i) => { for (let j = 0; j < 5; j++) l.push({ p: [a[0], a[1], a[2]], r: [rnd(0, 6), rnd(0, 6), rnd(0, 6)], s: r * 6 * rnd(.7, 1.1), c: new T.Color().setHSL(.39, .75, rnd(.13, .24)) }) }); inst(p, new T.ConeGeometry(.055, .36, 5), mat(0xffffff, .7), l);
  bulbs(s, p, pts.filter((_, i) => i % 2 === 0).map(a => [a[0], a[1] - r * .4, a[2] + r * .9]), r * .4, 3.6); inst(p, ball(r * .62, 16), mat(0xffffff, .1, { metalness: .85 }), pts.filter((_, i) => i % 5 === 2).map((a, i) => ({ p: [a[0], a[1] - r * .9, a[2] + r * .7], c: [0xe8142c, 0xffb52e][i % 2] })), true);
}

/* ---------- 순록·산타·썰매·눈사람 ---------- */
function hat(p, k, x, y, z, rz = 0) { const g = new T.Group(); g.position.set(x, y, z); g.rotation.z = rz; g.scale.setScalar(k); p.add(g); const red = velvet(0xd5122a, 2), w = fur(0xffffff, .07); mesh(g, new T.TorusGeometry(.3, .095, 10, 26), w).rotation.x = Math.PI / 2; mesh(g, new T.ConeGeometry(.3, .5, 22), red, 0, .24); const t = mesh(g, new T.ConeGeometry(.15, .45, 16), red, -.13, .5); t.rotation.z = 1; mesh(g, ball(.11, 14), w, -.36, .56); return g }
function deer(p, scarf, red, fur0, num, santa) {
  const g = new T.Group(); p.add(g); const fr = fur(fur0, .05), cream = fur(0xffeed6, .06), hoof = gold(.3), gd = gold(.2), b = new T.Group(), M = (o, geo, m, x, y, z, a) => { const q = mesh(o, geo, m, x, y, z); if (a) q.scale.set(...a); return q }; g.add(b);
  M(b, ball(.5, 30), fr, 0, 1.08, 0, [1.35, .86, .82]); M(b, ball(.4, 24), fr, -.42, 1.12, 0, [1, 1, .95]); M(b, ball(.36, 24), cream, .5, 1.02, 0, [.85, 1, .92]); M(b, ball(.42), cream, 0, .92, 0, [1.3, .75, .78]);
  const nk = mesh(b, new T.CapsuleGeometry(.21, .42, 6, 18), fr, .62, 1.5); nk.rotation.z = -.42;
  const bl = mesh(b, new T.CylinderGeometry(.47, .47, .66, 30, 1, true, -.35, Math.PI + .7), velvet(scarf, 3, 2, { side: T.DoubleSide }), -.08, 1.1); bl.rotation.z = Math.PI / 2; bl.scale.z = .93; for (const q of [-.33, .33]) { const e = mesh(b, new T.TorusGeometry(.475, .035, 8, 30, Math.PI + .7), gd, -.08 + q, 1.1); e.rotation.set(0, Math.PI / 2, 0); e.scale.x = .93; e.rotation.order = 'YXZ'; e.rotateZ(-.35) }
  if (num) for (const q of [1, -1]) { const d = mesh(b, new T.CircleGeometry(.23, 28), new T.MeshStandardMaterial({ map: drawTex(128, 128, c => { c.fillStyle = '#ffc13a'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#fff8e6'; c.beginPath(); c.arc(64, 64, 54, 0, 7); c.fill(); c.fillStyle = '#8a0f20'; c.font = `900 88px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(num, 64, 70) }), roughness: .4 }), -.08, 1.15, q * .455); d.rotation.y = q > 0 ? 0 : Math.PI }
  const wrap = mesh(b, new T.TorusGeometry(.235, .095, 12, 26), velvet(scarf, 3), .57, 1.36); wrap.rotation.set(Math.PI / 2, -.42, 0); const tail2 = mesh(b, rbox(.5, .07, .17, .03), velvet(scarf, 3), .28, 1.36, .24); for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; mesh(b, ball(.05, 12), gd, .6 + Math.cos(a) * .27, 1.24 + Math.cos(a) * -.1, Math.sin(a) * .29) }
  const head = new T.Group(); head.position.set(.86, 1.98, 0); b.add(head); M(head, ball(.35, 32), fr, 0, 0, 0, [1.06, 1, .94]); M(head, ball(.23, 26), cream, .27, -.12, 0, [1.15, .82, 1.02]);
  mesh(head, ball(red ? .115 : .085, 20), red ? mat(0xff1a24, .2, { emissive: 0xff1018, emissiveIntensity: 2.2 }) : mat(0x24140d, .2), .52, -.05); if (red) halo(head, 0xff2a2a, .9, .8, .56, -.05, 0);
  for (const z of [-1, 1]) {
    M(head, ball(.088, 20), lacquer(0x0c0605), .235, .075, z * .222, [.8, 1.15, .8]); mesh(head, ball(.028, 10), glow(0xffffff, 1.3), .295, .125, z * .245, false); M(head, ball(.07, 14), mat(0xff8f86, .8), .2, -.095, z * .285, [.8, .55, .45]);
    const ear = M(head, ball(.13, 16), fr, -.1, .15, z * .37, [.5, .55, 1.35]); ear.rotation.x = z * -.35; M(head, ball(.08, 12), mat(0xffb9a8, .8), -.055, .15, z * .39, [.4, .45, 1.3]);
    const pts = [[-.04, .28, .13], [-.16, .56, .28], [-.08, .86, .4], [.08, 1.06, .4]].map(a => V(a[0], a[1], a[2] * z)); mesh(head, new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, .042, 8), gd);
    for (const [q, dx, dy] of [[1, .25, .2], [2, -.2, .2], [2, .22, .1]]) { const a = pts[q], e = V(a.x + dx, a.y + dy, a.z + z * .06); mesh(head, new T.TubeGeometry(new T.LineCurve3(a, e), 2, .032, 7), gd); mesh(head, ball(.045, 10), glow([0xff3a3a, 0xffd23a, 0x3aff7a][q % 3], 3), e.x, e.y, e.z, false) } mesh(head, ball(.045, 10), glow(0x5ab8ff, 3), pts[3].x, pts[3].y, pts[3].z, false);
  }
  M(head, ball(.1, 12), fr, .02, .35, 0, [1, .9, .8]); if (santa) hat(head, .72, -.02, .33, 0, .12); M(b, ball(.15, 14), cream, -.84, 1.3, 0, [1.2, .85, .8]);
  const legs = [[.4, .2], [.4, -.2], [-.44, .2], [-.44, -.2]].map(([x, z]) => { const l = new T.Group(); l.position.set(x, .95, z); b.add(l); mesh(l, new T.CapsuleGeometry(.1, .36, 5, 12), fr, 0, -.22); const k = new T.Group(); k.position.y = -.46; l.add(k); mesh(k, new T.CapsuleGeometry(.068, .3, 5, 12), fr, 0, -.18); mesh(k, new T.CylinderGeometry(.08, .1, .13, 14), hoof, 0, -.42); return { l, k } });
  g.userData = { b, legs, head, tail2 }; return g;
}
function gallop(u, p, sp) { u.legs.forEach(({ l, k }, n) => { const o = n < 2 ? n * .5 : 2.6 + (n - 2) * .5; l.rotation.z = Math.sin(p + o) * .9 * sp; k.rotation.z = -Math.max(0, Math.cos(p + o)) * 1.15 * sp }) }
function santa(p) {
  const g = new T.Group(); p.add(g); const red = velvet(0xd01028, 3), w = fur(0xffffff, .075), skin = mat(0xffcba6, .6), blk = lacquer(0x15100f), M = (geo, m, x, y, z, a) => { const q = mesh(g, geo, m, x, y, z); if (a) q.scale.set(...a); return q };
  M(ball(.72, 32), red, 0, .72, 0, [1, 1.02, .92]); const f = M(new T.TorusGeometry(.6, .12, 10, 34), w, 0, .24, 0, [1, .92, 1]); f.rotation.x = Math.PI / 2; const bt = M(new T.TorusGeometry(.7, .075, 10, 40), blk, 0, .66, 0, [1, .92, 1.4]); bt.rotation.x = Math.PI / 2; M(rbox(.26, .22, .08, .03), gold(), 0, .66, .69); M(rbox(.14, .11, .09, .02), blk, 0, .66, .7); M(new T.CylinderGeometry(.09, .09, .5, 10), w, 0, 1.05, .6).rotation.x = -.42;
  M(ball(.42, 30), skin, 0, 1.68, 0); for (const [x, y, z, r] of [[0, 1.4, .24, .3], [-.24, 1.45, .2, .22], [.24, 1.45, .2, .22], [-.36, 1.6, .1, .15], [.36, 1.6, .1, .15], [0, 1.2, .3, .2], [-.15, 1.28, .32, .17], [.15, 1.28, .32, .17]]) M(ball(r, 18), w, x, y, z);
  for (const q of [-1, 1]) { M(ball(.06, 18), lacquer(0x120a08), q * .15, 1.76, .385); M(ball(.018, 8), glow(0xffffff, 1.3), q * .15 + .02, 1.785, .43); M(ball(.085, 14), mat(0xff7d72, .7), q * .24, 1.64, .33, [1, .8, .5]); const e = M(new T.CapsuleGeometry(.03, .1, 4, 8), w, q * .15, 1.88, .37); e.rotation.z = Math.PI / 2 + q * .25; const m = M(new T.CapsuleGeometry(.06, .13, 4, 10), w, q * .1, 1.555, .44); m.rotation.z = Math.PI / 2 + q * -.35 } M(ball(.075, 16), mat(0xff9a80, .5), 0, 1.665, .44);
  const h = hat(g, 1.38, 0, 1.94, -.03, .08), arms = [-1, 1].map(q => { const a = new T.Group(); a.position.set(q * .58, 1.12, 0); g.add(a); const c = mesh(a, new T.CapsuleGeometry(.17, .42, 6, 14), red, q * .16, -.2, .1); c.rotation.z = q * .5; mesh(a, new T.TorusGeometry(.15, .07, 8, 18), w, q * .3, -.44, .12).rotation.x = 1.4; mesh(a, ball(.16, 16), mat(0x14633c, .6), q * .33, -.55, .13); return a }); g.userData = { arms, h }; return g;
}
function sleigh(s, p) {
  const g = new T.Group(); p.add(g); const h = new T.Shape(); h.moveTo(-1.1, .25); h.lineTo(.8, .25); h.bezierCurveTo(1.35, .25, 1.5, .8, 1.15, 1.15); h.bezierCurveTo(1.05, .75, .75, .62, .3, .72); h.lineTo(-.55, .72); h.bezierCurveTo(-.7, 1.2, -1, 1.5, -1.45, 1.6); h.bezierCurveTo(-1.35, 1, -1.35, .5, -1.1, .25);
  const e = new T.ExtrudeGeometry(h, { depth: 1, bevelSize: .06, bevelThickness: .06, bevelSegments: 3, curveSegments: 14 }); e.translate(0, 0, -.5); mesh(g, e, lacquer(0xb80d24));
  for (const z of [-.56, .56]) { mesh(g, new T.TubeGeometry(new T.CatmullRomCurve3([V(-1.5, .02, z), V(-.6, -.06, z), V(.9, -.06, z), V(1.6, .15, z), V(1.72, .55, z), V(1.45, .7, z)]), 40, .05, 8), gold()); for (const x of [-.8, .6]) mesh(g, new T.CylinderGeometry(.035, .035, .35, 8), gold(), x, .1, z); mesh(g, new T.TubeGeometry(new T.CatmullRomCurve3([V(1.17, 1.17, z), V(.75, .68, z), V(.3, .76, z), V(-.55, .76, z), V(-.8, 1.25, z), V(-1.46, 1.64, z)]), 40, .035, 7), gold()) }
  bulbs(s, g, Array.from({ length: 11 }, (_, i) => [-1 + i * .19, .5, .58]), .04, 4); const n = santa(g); n.scale.setScalar(.72); n.position.set(.05, .5, 0); n.rotation.y = Math.PI / 2; const sk = mesh(g, ball(.55, 20), mat(0x8a5a2c, .9), -.75, 1.05, 0); sk.scale.set(.9, 1.05, .85); gifts(g, [[-.6, .05, .42, 1, .4, 1.4], [-1, .1, .34, 2, .1, 1.45]]); g.userData = { santa: n }; return g;
}
function team(s, p) { // 썰매 + 순록 네 마리
  const g = new T.Group(); p.add(g); const sl = sleigh(s, g); sl.position.x = -2.6; const d = [[1, .5, true], [1, -.5], [2.9, .5], [2.9, -.5]].map(([x, z, r], i) => { const o = deer(g, [0xd3142b, 0x0f7a45, 0xd3142b, 0x0f7a45][i], i === 2, [0xa86a3a, 0x8b5430][i % 2]); o.scale.setScalar(.72); o.position.set(x, -.1, z); return o });
  for (const z of [-.5, .5]) mesh(g, new T.TubeGeometry(new T.QuadraticBezierCurve3(V(-1.2, .5, z), V(.4, .35, z), V(3.3, .85, z)), 20, .02, 5), gold()); g.userData = { d }; return g;
}
function snowmen(s, p, list) {
  const mk = () => ({ b: [], h: [], hat: [], brim: [], nose: [], eye: [], sc: [] }), o = mk(); list.forEach(([x, z, k = 1, y = 0], i) => { const c = XMAS[i % 5]; o.b.push({ p: [x, y + .42 * k, z], s: k * .48 }, { p: [x, y + 1.05 * k, z], s: k * .33 }); o.sc.push({ p: [x, y + .8 * k, z], r: [Math.PI / 2, 0, 0], s: k, c }); o.hat.push({ p: [x, y + 1.5 * k, z], s: k, c }); o.brim.push({ p: [x, y + 1.33 * k, z], s: k, c }); o.nose.push({ p: [x + .06 * k, y + 1.04 * k, z + .4 * k], r: [Math.PI / 2, 0, 0], s: k }); for (const q of [-1, 1]) o.eye.push({ p: [x + q * .11 * k, y + 1.14 * k, z + .295 * k], s: k }) });
  const g = new T.Group(); p.add(g); inst(g, ball(1, 20), mat(0xf6faff, .6, { emissive: 0x6f8fd0, emissiveIntensity: .1, normalMap: tx('snow_n', 2), normalScale: n2(.55) }), o.b, true); inst(g, new T.TorusGeometry(.27, .08, 8, 20), mat(0xffffff, .6), o.sc); inst(g, new T.CylinderGeometry(.2, .22, .34, 18), mat(0xffffff, .4), o.hat); inst(g, new T.CylinderGeometry(.34, .34, .05, 20), mat(0xffffff, .4), o.brim); inst(g, new T.ConeGeometry(.05, .26, 8), mat(0xff7a1a), o.nose); inst(g, ball(.035, 8), mat(0x111111, .2), o.eye); return g;
}

/* ---------- 첫 화면: 눈 덮인 마을 ---------- */
BUILD.lobby = s => {
  sky(s); s.scene.fog = new T.Fog(0x33458f, 26, 70); lights(s, 11, [-7, 13, 9], .75, 0x8aa4ff, 0x1a1c4a, .5); moon(s, 9.5, 14.5, -34, 2.5); ground(s.scene, 0x9db4ea); s.scene.environmentIntensity = .2; s.dotSize = .3;
  const st = bigTree(s, s.scene, 0, 0, 1.75); lamp(s.scene, 0xffb050, 11, 11, 0, 2.6, 4.6); lamp(s.scene, 0xff7a3a, 5, 9, -2.8, 1.6, 3.4);
  cabin(s, s.scene, -5, -1.6, 1.05, .5); cabin(s, s.scene, 5.1, -2.2, 1.1, -.55); const f = []; for (let i = 0; i < 24; i++) { const x = -21 + i * 1.85 + rnd(-.4, .4); f.push([x, -7 - Math.random() * 6, rnd(1.1, 2), .4]) } forest(s.scene, f, 7, .75, .8);
  gifts(s.scene, [[-1.5, 1.75, .85, 0, .3], [1.45, 1.9, .75, 2, -.4], [.35, 2.5, .6, 1, .2], [-.6, 2.6, .5, 3, -.5], [2.3, 1.3, .6, 4, .6], [-2.4, 1.2, .55, 1, .1]]); snowmen(s, s.scene, [[-3.4, 2.4, 1], [3.5, 2.5, .95]]);
  const tm = team(s, s.scene); tm.scale.setScalar(.62); snow(s, 26, 14, 18, 420); s.busy = false; let next = 1.5;
  return {
    fit(a) { s.cam.fov = a < 1.25 ? 46 : 40 },
    tick(dt, t) {
      s.cam.position.set(Math.sin(t * .17) * 1.3, 3.1, 14.2); s.cam.lookAt(0, 4, 0); const a = t * .42, P = q => V(Math.cos(q) * 6.6, 6.3 + Math.sin(q * 2) * .55, Math.sin(q) * 3.6), p = P(a), n = P(a - .03); tm.position.copy(p); tm.rotation.y = Math.atan2(-(p.z - n.z), p.x - n.x); tm.rotation.z = Math.cos(a * 2) * .1;
      for (const [i, d] of tm.userData.d.entries()) gallop(d.userData, t * 9 + i, .75); if (dt) for (let i = 0; i < 3; i++) { const q = P(a - rnd(.35, .5)); spark(s, q.x + rnd(-.3, .3), q.y + rnd(-.2, .3), q.z + rnd(-.3, .3), any([0xffc13a, 0xffffff, 0xffa0e0]), rnd(-.2, .2), rnd(-.3, .1), rnd(-.2, .2), rnd(.9, 2.1), .25, .3, 2) }
      if (t > next && dt) { next = t + rnd(1.6, 3.4); firework(s, rnd(-8, 8), rnd(8, 11.5), -9, any(XMAS), 1) }
    }
  };
};

/* ---------- 라이어 게임: 비밀을 아는 산타 ---------- */
BUILD.liar = (s, g0) => {
  s.scene.background = new T.Color(0x2a0615); bokeh(s, 60, 17, 8, -7, 2); lights(s, 5, [3, 7, 6], 1.45, 0xffd9b0, 0x4a1030, .75); s.cam.position.set(0, 2, 7.4); s.cam.lookAt(0, 1.45, 0);
  const fl = mesh(s.scene, new T.CylinderGeometry(4.6, 4.7, .3, 60), mat(0x7a0f22, .5), 0, -.15); fl.castShadow = false; mesh(s.scene, new T.TorusGeometry(4.62, .08, 10, 80), gold(), 0, 0).rotation.x = Math.PI / 2; const n = santa(s.scene), d = deer(s.scene, 0x0f7a45, true, 0xa86a3a), e = deer(s.scene, 0x1f4fd0, false, 0xc99b6b); d.position.set(-2.6, 0, -.3); d.rotation.y = -.55; e.position.set(2.6, 0, -.3); e.rotation.y = Math.PI + .55; e.scale.setScalar(.95);
  const bm = beam(s.scene, 0xffd98a, 2, 7, .22, 0, 7, -.9), qs = [[-1.5, 2.9, .3], [1.55, 3, .2], [0, 3.3, .5]].map(([x, y, z], i) => { const q = sprite(s.scene, i === 2 ? '쉿!' : '?', i === 2 ? 'red' : 'gold', i === 2 ? 1.9 : 2.1, i === 2 ? 130 : 200); q.position.set(x, y, z); return q }); let g = g0, won = false;
  return { set(a) { g = a; if (g.ph === 'result' && !won) { won = true; party(s, 6, [-3, 3, 2.4, 3.8, -2, -1], .5); burst(s, V(0, 2.5, 1), 60, PARTY) } }, tick(dt, t) { n.rotation.y = Math.sin(t * .8) * .35; n.position.y = Math.abs(Math.sin(t * 2.2)) * .06; n.userData.arms[1].rotation.z = 1.5 + Math.sin(t * 3) * .2; d.userData.head.rotation.z = Math.sin(t * 1.4) * .12; e.userData.head.rotation.z = Math.sin(t * 1.1 + 2) * .12; bm.rotation.z = Math.sin(t * .6) * .1; qs.forEach((q, i) => q.position.y += Math.sin(t * 2 + i * 2) * .0035) } };
};

/* ---------- 섯다: 벽난로 앞 황금 상 ---------- */
const CW = 1, CH = 1.64;
function rounded(w, h, r) { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s }
let cardGeo;
function cardTex(src) {
  if (texCache[src]) return texCache[src];
  const c = document.createElement('canvas'); c.width = 384; c.height = 629; const x = c.getContext('2d'); x.fillStyle = '#d3222f'; x.fillRect(0, 0, 384, 629);
  const t = texCache[src] = new T.CanvasTexture(c); t.keep = true; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  texReady[src] = new Promise(ok => { const i = new Image(); i.onload = () => { x.drawImage(i, 0, 0, 384, 629); t.needsUpdate = true; ok() }; i.onerror = ok; i.src = src }); return t;
}
function flake(x, X0, Y0, r) { x.save(); x.translate(X0, Y0); for (let i = 0; i < 6; i++) { x.rotate(Math.PI / 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, r); for (const q of [.45, .7]) { x.moveTo(0, r * q); x.lineTo(r * .22, r * (q + .2)); x.moveTo(0, r * q); x.lineTo(-r * .22, r * (q + .2)) } x.stroke() } x.restore() }
const backTex = () => drawTex(256, 420, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#e0182f'); g.addColorStop(1, '#8a0a1c'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffcf5a'; x.lineWidth = 7; x.strokeRect(14, 14, w - 28, h - 28); x.lineWidth = 2.5; x.strokeRect(25, 25, w - 50, h - 50); x.lineWidth = 6; x.lineCap = 'round'; flake(x, w / 2, h / 2, 74); x.lineWidth = 3; for (const [a, b] of [[64, 74], [192, 74], [64, 346], [192, 346]]) flake(x, a, b, 28) }, 'back');
function newCard() {
  if (!cardGeo) {
    const sh = rounded(CW, CH, .07), face = new T.ShapeGeometry(sh, 6), p = face.attributes.position, uv = face.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / CW + .5, p.getY(i) / CH + .5);
    cardGeo = { body: new T.ExtrudeGeometry(sh, { depth: .06, bevelEnabled: false, curveSegments: 6 }), face }; cardGeo.body.keep = cardGeo.face.keep = true;
  }
  const g = new T.Group(), body = mesh(g, cardGeo.body, gold(.25), 0, 0, -.03), front = mesh(g, cardGeo.face, new T.MeshBasicMaterial({ color: 0xe9e9e9 }), 0, 0, .033), back = mesh(g, cardGeo.face, new T.MeshStandardMaterial({ map: backTex(), roughness: .32, metalness: .15 }), 0, 0, -.033);
  back.rotation.y = Math.PI; front.castShadow = back.castShadow = false; g.userData = { body, front, back }; return g;
}
const chipSide = c => drawTex(256, 32, x => { x.fillStyle = c; x.fillRect(0, 0, 256, 32); x.fillStyle = '#fff'; for (let i = 0; i < 8; i++) x.fillRect(i * 32 + 9, 0, 14, 32) }, 'side' + c), chipTop = c => drawTex(128, 128, x => { x.fillStyle = c; x.fillRect(0, 0, 128, 128); x.translate(64, 64); x.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * .7854); x.fillRect(-9, 46, 18, 20); x.restore() } x.strokeStyle = '#ffcf5a'; x.lineWidth = 5; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 5; flake(x, 0, 0, 28) }, 'top' + c);
function chip(p) { const c = any(['#c9142a', '#0f8a4a', '#1f4fd0', '#1b1b22', '#d99a12']), t = new T.MeshStandardMaterial({ map: chipTop(c), roughness: .3 }); return mesh(p, new T.CylinderGeometry(.25, .25, .08, 30), [new T.MeshStandardMaterial({ map: chipSide(c), roughness: .3 }), t, t]) }
function fireplace(s, p, x, y, z, k) {
  const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(k); p.add(g); const brick = drawTex(256, 256, c => { c.fillStyle = '#4a1a14'; c.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { c.fillStyle = `hsl(${rnd(4, 14)},${rnd(45, 60)}%,${rnd(24, 36)}%)`; c.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28) } }), m = TX.brick_d ? new T.MeshStandardMaterial({ map: tx('brick_d', .7), normalMap: tx('brick_n', .7), normalScale: n2(1.3), roughness: .85, color: 0xffc8b8 }) : new T.MeshStandardMaterial({ map: brick, roughness: .9 });
  mesh(g, new T.BoxGeometry(.8, 2.4, .9), m, -1.35, 1.2); mesh(g, new T.BoxGeometry(.8, 2.4, .9), m, 1.35, 1.2); mesh(g, new T.BoxGeometry(3.5, .7, .9), m, 0, 2.4); mesh(g, new T.PlaneGeometry(2, 2.2), mat(0x1a0805), 0, 1.1, -.3); mesh(g, rbox(3.9, .2, 1.2), wood(0xd8a890, 2, 1), 0, 2.85, .1); garland(s, g, swag(-1.9, 1.9, 2.8, .72, 3, .3, 34), .13);
  for (const q of [-.35, .3, 0]) { const l = mesh(g, new T.CylinderGeometry(.12, .12, 1.2, 10), mat(0x3a1d0c), 0, .15 + (q === 0 ? .2 : 0), q * .5); l.rotation.set(0, q, Math.PI / 2) }
  const fm = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', // 일렁이는 진짜 같은 불꽃
    fragmentShader: `uniform float t;varying vec2 u;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 p=vec2(u.x*2.-1.,u.y);float q=n(vec2(p.x*3.,p.y*2.6-t*2.3))*.6+n(vec2(p.x*7.,p.y*5.-t*4.1))*.4;float w=(1.-p.y)*.95*(1.-.25*abs(sin(p.x*5.+t)));float f=smoothstep(0.,.55,w-abs(p.x+(q-.5)*.55*p.y)-p.y*.35+(q-.5)*.75);f*=smoothstep(0.,.08,p.y);vec3 c=mix(vec3(.9,.1,.01),vec3(1.5,.5,.06),smoothstep(.15,.6,f));c=mix(c,vec3(1.9,1.35,.55),smoothstep(.6,1.,f));gl_FragColor=vec4(c*f,1.);}` });
  mesh(g, new T.PlaneGeometry(1.9, 1.75), fm, 0, 1.1, .18, false); mesh(g, new T.PlaneGeometry(1.5, 1.35), fm, .12, .9, .32, false).scale.x = -1; const l = lamp(g, 0xff7a2a, 40 * k, 13, 0, 1, 1.4); halo(g, 0xff7a20, 4, .5, 0, .9, .5);
  s.also.push((dt, t) => { fm.uniforms.t.value = t; l.intensity = 40 * k * (.85 + Math.sin(t * 11) * .08 + Math.sin(t * 23) * .06); if (dt && Math.random() < .25) spark(s, x + rnd(-.6, .6) * k, y + .7 * k, z + .4, 0xff8a2a, rnd(-.2, .2), rnd(1, 2), rnd(0, .4), rnd(.5, 1.2), -.4, .4, 2) }); return g;
}
function candle(s, p, x, y, z, h) { mesh(p, new T.CylinderGeometry(.15, .15, h, 18), mat(0xfff0d8, .5, { emissive: 0xff9a40, emissiveIntensity: .25 }), x, y + h / 2, z); mesh(p, new T.CylinderGeometry(.26, .2, .1, 20), gold(), x, y + .05, z); const f = mesh(p, ball(.075, 12), glow(0xffb040, 4), x, y + h + .13, z, false), a = halo(p, 0xff9a30, 1.5, .55, x, y + h + .14, z); f.scale.y = 1.9; s.also.push((dt, t) => { const k = 1 + Math.sin(t * 13 + x * 5) * .12; f.scale.y = 1.9 * k; a.scale.setScalar(1.5 * k) }) }
BUILD.sutda = (s, g0, ctx0) => {
  s.scene.background = new T.Color(0x1f0710); s.scene.fog = new T.Fog(0x1f0710, 15, 30); lights(s, 6, [3.4, 9, 4], 2.3, 0xffdcb8, 0x3a1420, .95); s.cam.position.set(0, 7.9, 7.1); s.cam.lookAt(0, 0, .15); s.dotSize = .24;
  const fl = mesh(s.scene, new T.PlaneGeometry(40, 30), wood(0xb58a78, 7, 5), 0, -1.5, -4); fl.rotation.x = -Math.PI / 2;
  bigTree(s, s.scene, -4.3, -7.6, 1.45, -1.5); fireplace(s, s.scene, 1.4, -1.5, -8.4, 1.15); gifts(s.scene, [[-2.6, -6, .85, 0, .3, -1.5], [-3.9, -5.4, .7, 2, -.3, -1.5], [4.2, -6.2, .95, 1, .5, -1.5], [5, -5.2, .7, 3, .1, -1.5]]);
  const felt = drawTex(1024, 1024, (x, w) => {
    const g = x.createRadialGradient(512, 512, 60, 512, 512, 512); g.addColorStop(0, '#14804e'); g.addColorStop(.6, '#0a5534'); g.addColorStop(1, '#04301d'); x.fillStyle = g; x.fillRect(0, 0, w, w); for (let i = 0; i < 16000; i++) { x.fillStyle = Math.random() < .5 ? '#ffffff08' : '#00000016'; x.fillRect(Math.random() * w, Math.random() * w, 2, 2) }
    x.strokeStyle = '#e8b64a'; x.lineCap = 'round'; for (const [r, l] of [[486, 9], [468, 3], [250, 5], [238, 2]]) { x.lineWidth = l; x.beginPath(); x.arc(512, 512, r, 0, 7); x.stroke() } x.lineWidth = 5; flake(x, 512, 512, 205); x.lineWidth = 3; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; flake(x, 512 + Math.cos(a) * 412, 512 + Math.sin(a) * 412, i % 2 ? 26 : 40) } });
  const table = mesh(s.scene, new T.CylinderGeometry(4.35, 4.35, .3, 80), [wood(0x8a5a40), new T.MeshPhysicalMaterial({ map: felt, roughness: .9, normalMap: tx('velvet_n', 7), normalScale: n2(.8), sheen: 1, sheenColor: new T.Color(0x3fae78), sheenRoughness: .5 }), wood(0x8a5a40)], 0, -.15); table.castShadow = false;
  const rim = mesh(s.scene, new T.TorusGeometry(4.55, .27, 18, 96), wood(0xc98a78, 5), 0, -.02); rim.rotation.x = Math.PI / 2; for (const r of [4.33, 4.78]) mesh(s.scene, new T.TorusGeometry(r, .05, 8, 96), gold(), 0, .1).rotation.x = Math.PI / 2; mesh(s.scene, new T.CylinderGeometry(1.2, 1.8, 1.4, 30), mat(0x4a180e, .3), 0, -.9);
  bulbs(s, s.scene, Array.from({ length: 56 }, (_, i) => [Math.cos(i / 56 * 6.283) * 4.56, .27, Math.sin(i / 56 * 6.283) * 4.56]), .06, 3.4); for (const [a, h] of [[-2.62, .75], [-.52, .75], [-2.32, .5], [-.82, .5]]) candle(s, s.scene, Math.cos(a) * 4.05, 0, Math.sin(a) * 4.05, h);
  const deck = new T.Group(); deck.position.set(-.05, 0, -.72); s.scene.add(deck); for (let i = 0; i < 7; i++) { const c = newCard(); c.scale.setScalar(.6); c.rotation.set(-Math.PI / 2, Math.PI, 0); c.position.set(0, .04 + i * .045, 0); c.rotation.z = (Math.random() - .5) * .08; deck.add(c) }
  const spot = lamp(s.scene, 0xffd36b, 0, 6, 0, 1.6, 0), bm = beam(s.scene, 0xffd070, 1.7, 7, 0, 0, 7, 0), X90 = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2), FLIP = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), Math.PI);
  const UP = X90.clone(), DOWN = X90.clone().multiply(FLIP), hands = {}, chips = []; let paid = false, putWas = {}; const beamC = hot(0xffd070, .3);
  const seat = (g, me, i) => {
    if (i === me) return { x: 0, z: 2.75, k: .92 };
    const o = g.seats.filter(x => x !== me), n = o.length, at = g.seats.indexOf(me), k = at < 0 ? o.indexOf(i) : (g.seats.indexOf(i) - at + g.seats.length) % g.seats.length - 1, a = n > 3 ? .16 + (Math.PI - .32) * k / (n - 1) : Math.PI * (k + 1) / (n + 1);
    return { x: -Math.cos(a) * (n > 3 ? 3 : 3.15), z: -Math.sin(a) * 2.75 + (n > 3 ? .3 : .35), k: n > 3 ? .56 : .84 };
  };
  const n3 = (g, me) => g.seats.filter(x => x !== me).length, chipAt = k => { const st = Math.floor(k / 8), a = st * 2.4, r = st ? .5 : 0; return V(Math.cos(a) * r + (k * 7 % 5 - 2) * .014, .05 + k % 8 * .088, 1 + Math.sin(a) * r) };
  const addChip = from => { const k = chips.length; if (k >= 56) return; const c = chip(s.scene); chips.push(c); const a = V(from.x, .4, from.z), b = chipAt(k); c.position.copy(a); c.visible = false; s.go(.45, t => { c.visible = true; c.position.lerpVectors(a, b, t); c.position.y += Math.sin(t * Math.PI) * 1.3; c.rotation.x = (1 - t) * 6 }, (k % 10) * .045, EASE, () => fountain(s, b.x, b.y + .1, b.z, 4, 0xffc13a, 1.6)) };
  return {
    fit(a) { s.cam.fov = a < 1 ? 47 : a < 1.25 ? 44 : 37 },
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
          const off = (j - .5) * 1.12 * st.k * (lift ? 1.75 : 1), p1 = V(st.x + off, .05 + (win ? .3 : 0), st.z), q1 = (up ? UP : DOWN).clone(), k1 = st.k * (lift ? 1.6 : win ? 1.1 : 1);
          if (lift) { p1.set(off, 1.9, 2.35); q1.copy(s.cam.quaternion) } if (dead) { p1.x *= .84; p1.z = p1.z * .8 + .1; p1.y = .04 + j * .05 }
          const p0 = c.position.clone(), q0 = c.quaternion.clone(), k0 = c.scale.x, delay = u.born != null ? .12 + u.born * .16 : up && g.ph !== 'bet' ? .15 + g.seats.indexOf(i) * .12 : 0, first = u.born != null; u.born = null;
          u.front.material.color.set(0xe9e9e9).multiplyScalar(dead ? .35 : 1); u.back.material.color.set(0xffffff).multiplyScalar(dead ? .35 : 1); u.body.material.color.set(0xffb938).multiplyScalar(dead ? .35 : 1);
          u.run = (u.run || 0) + 1; const run = u.run;
          s.go(first ? .42 : .45, t => { if (u.run !== run) return; c.position.lerpVectors(p0, p1, t); c.position.y += Math.sin(t * Math.PI) * (lift ? .2 : 1); c.quaternion.slerpQuaternions(q0, q1, t); if (first) c.rotateZ((1 - t) * 4); c.scale.setScalar(k0 + (k1 - k0) * t) }, delay, EASE, up && !lift ? () => fountain(s, p1.x, .2, p1.z, 9, 0xffd98a, 2.4) : null);
        });
        const more = g.put[i] - (putWas[i] || 0); putWas[i] = g.put[i]; for (let k = 0; k < more; k++) addChip(st);
        const nm = (end || g.ph === 'redo') && g.live[i] ? g.names[i] || (end ? '승리' : '') : g.say[i] || (g.turn === i ? '고민 중' : '');
        label(s, 'p' + i, `<b>${esc(players[i].name)}${g.seon === i ? ' · 선' : ''}</b>${n3(g, me) > 3 && i !== me ? nm ? `<span><em>${esc(nm)}</em></span>` : '' : `<span>${nm ? `<em>${esc(nm)}</em> ` : ''}낸 칩 ${g.put[i]}</span>`}`, V(st.x, .1, i === me ? st.z + 1.25 : st.z - CH * st.k * .5 - (n3(g, me) > 3 ? .75 : .95)), `${g.turn === i ? 'turn' : ''} ${g.live[i] ? '' : 'dead'} ${end && g.win && g.win.includes(i) ? 'win' : ''}`);
      }
      if (end && !paid && g.win) {
        paid = true; const w = seat(g, me, g.win[0]); spot.position.set(w.x, 1.8, w.z); bm.position.set(w.x, 7, w.z);
        chips.forEach((c, k) => { const st = seat(g, me, g.win[k % g.win.length]), a = chipAt(k), b = V(st.x + rnd(-.65, .65), .05 + k % 5 * .088, st.z + (st.z > 0 ? -1.15 : 1.1) + rnd(-.15, .15)); s.go(.6, t => { c.position.lerpVectors(a, b, t); c.position.y += Math.sin(t * Math.PI) * 1.4 }, 1 + k * .02) });
        s.go(.6, t => { spot.intensity = 11 * t; bm.children[0].material.color.copy(beamC).multiplyScalar(t) }, .85); s.after(1, () => { burst(s, V(w.x, .8, w.z), 60, PARTY); burst(s, V(w.x, .8, w.z), 26, [], 'coin', 6); fountain(s, w.x, .4, w.z, 120, 0xffc13a, 7); party(s, 7, [-3.5, 3.5, 2, 3.6, -5, -3], .55, .35) });
      }
    },
    tick(dt, t) { bm.rotation.z = Math.sin(t * 1.3) * .04; if (paid && dt && Math.random() < .5) spark(s, spot.position.x + rnd(-1, 1), rnd(.2, 2.5), spot.position.z + rnd(-.9, .9), 0xffd070, 0, rnd(.2, .7), 0, 1.1, -.2, .2, 2) }
  };
};

/* ---------- 산타 경마: 오로라 불꽃 경기장 ---------- */
BUILD.race = (s, g0, ctx0) => {
  const L = 34, LZ = i => (i - 1.5) * 1.55; sky(s, 0x4a4aa8, 0x080b34, 1.2); s.scene.fog = new T.Fog(0x3d459c, 24, 62); const sun = lights(s, 9, [4, 9, 6], 1.35, 0xa9c0ff, 0x2a2a6a, .7); s.scene.environmentIntensity = .24; const mn = moon(s, 0, 15, -40, 3.2); ground(s.scene, 0x9fb4ea, 150, 60, .6).position.x = 15; s.dotSize = .3;
  const ice = drawTex(256, 256, x => { const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#7fb6f2'); g.addColorStop(.5, '#b9defc'); g.addColorStop(1, '#7fb6f2'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#ffffff66'; for (let i = 0; i < 26; i++) { x.lineWidth = rnd(.5, 2); x.beginPath(); const a = rnd(0, 256), b = rnd(0, 256); x.moveTo(a, b); x.lineTo(a + rnd(-60, 60), b + rnd(-14, 14)); x.stroke() } }); ice.wrapS = T.RepeatWrapping; ice.repeat.set(8, 1);
  const track = mesh(s.scene, new T.PlaneGeometry(L + 22, 6.5), new T.MeshStandardMaterial({ map: ice, roughness: .22, metalness: .25 }), L / 2, .03); track.rotation.x = -Math.PI / 2; for (const z of [-3.25, 3.25]) mesh(s.scene, new T.CylinderGeometry(.11, .11, L + 22, 12), candy(40), L / 2, .1, z).rotation.z = Math.PI / 2;
  const LC = [0xff2f45, 0xffb52e, 0x3aa0ff, 0x36e07a], dash = []; for (let i = 1; i < 4; i++) for (let x = -8; x < L + 9; x += 1.1) dash.push({ p: [x, .05, LZ(i - .5)], c: hot(0xffffff, 1.25) }); inst(s.scene, new T.BoxGeometry(.5, .02, .05), new T.MeshBasicMaterial({ color: 0xffffff }), dash);
  const f = [], sm = []; for (let i = 0; i < 30; i++) f.push([-9 + i * 1.85 + rnd(-.4, .4), rnd(-13, -7.4), rnd(1.1, 2.1), .25]); forest(s.scene, f, 7, .8, .75); const tb = []; f.forEach(([x, z, k]) => { for (let j = 0; j < 12; j++) { const u = j / 12, a = u * 14; tb.push([x + Math.cos(a) * (1 - u) * 1.15 * k, .25 + (.45 + u * 2.4) * k, z + Math.sin(a) * (1 - u) * 1.15 * k]) } }); bulbs(s, s.scene, tb, .075, 3.4);
  for (let i = 0; i < 26; i++) sm.push([-7 + i * 1.85, i % 2 ? -4.35 : -5.5, i % 2 ? .95 : 1.05]); const crowd = [0, 1].map(k => snowmen(s, s.scene, sm.filter((_, i) => i % 2 === k)));
  for (let i = 0; i < 6; i++) { const x = -3 + i * 6.6, a = mesh(s.scene, new T.TorusGeometry(4.1, .09, 10, 60, Math.PI), gold(), x, .05, 0); a.rotation.y = Math.PI / 2; bulbs(s, s.scene, Array.from({ length: 27 }, (_, j) => { const q = (j + .5) / 27 * Math.PI; return [x + .12, .05 + Math.sin(q) * 4.1, Math.cos(q) * 4.1] }), .085, 3.6) }
  for (let i = 0; i < 6; i++) { cabin(s, s.scene, -6 + i * 9.5, -9.6, 1, rnd(-.3, .3)) }
  // 결승선
  const FX = L + .9, chk = drawTex(256, 64, x => { for (let a = 0; a < 16; a++) for (let b = 0; b < 4; b++) { x.fillStyle = (a + b) % 2 ? '#111' : '#fff'; x.fillRect(a * 16, b * 16, 16, 16) } }), line = mesh(s.scene, new T.PlaneGeometry(6.4, 1), new T.MeshStandardMaterial({ map: chk, roughness: .3 }), FX, .06); line.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
  for (const z of [-3.7, 3.7]) { mesh(s.scene, new T.CylinderGeometry(.24, .24, 4.7, 18), candy(6), FX, 2.35, z); mesh(s.scene, ball(.38), gold(), FX, 4.85, z); halo(s.scene, 0xffc13a, 2, .6, FX, 4.85, z) }
  const sign = new T.MeshStandardMaterial({ roughness: .3, map: drawTex(1024, 160, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f0203a'); g.addColorStop(1, '#8a0a1c'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffcf5a'; x.lineWidth = 12; x.strokeRect(8, 8, w - 16, h - 16); x.font = `900 112px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffe9a8'; x.fillText('★ 결 승 선 ★', w / 2, h / 2 + 6) }), emissive: 0xffffff, emissiveIntensity: .55, color: 0x777777, fog: false }); sign.emissiveMap = sign.map;
  mesh(s.scene, new T.BoxGeometry(.2, 1.15, 7.5), [0, 1, 2, 3, 4, 5].map(i => i < 2 ? sign : gold()), FX, 4.2); for (const q of [.13, -.13]) bulbs(s, s.scene, Array.from({ length: 30 }, (_, i) => [FX + q, i % 2 ? 4.84 : 3.56, -3.6 + (i >> 1) * .514]), .075, 4, [0xffd070, 0xffffff]);
  const herd = [0, 1, 2, 3].map(i => { const d = deer(s.scene, [0xe0122a, 0xf0a010, 0x1f6fe4, 0x12964a][i], i === 0, [0xb06c38, 0x7f4a2a, 0xd0a372, 0x9b6540][i], i + 1, i === 0); d.position.set(0, 0, LZ(i)); return d }), flakes = snow(s, 28, 11, 18, 340), key = lamp(s.scene, 0xffc890, 12, 14, 0, 4, 5); s.spread = true;
  let g = g0, ctx = ctx0, camX = null, finAt = null, done = false, px = [0, 0, 0, 0], boom = 0; const look = V(0, 0, 0);
  return {
    set(a, b) {
      g = a; ctx = b;
      ctx.deer.forEach((n, i) => { const who = g.pick ? g.seats.filter(x => g.pick[x] === i).map(x => ctx.esc(ctx.players[x].name)).join(', ') : ''; label(s, 'd' + i, `<b>${n}${g.first === i ? ' 🏆' : ''}</b>${who ? `<span>${who}</span>` : g.ph === 'pick' ? `<span>${g.odds[i]}%</span>` : ''}`, () => herd[i].position.clone().setY(g.ph === 'result' ? -.55 : 3.45), g.first === i ? 'win' : g.myPick === i ? 'turn' : '') });
    },
    tick(dt, t) {
      const on = s.busy = g.ph === 'run', e = on ? Math.min(10, Math.max(0, ctx.elapsed(11500) / 1.05)) : g.ph === 'pick' ? 0 : 10, k = Math.min(9, Math.floor(e)); let lead = 0;
      herd.forEach((d, i) => {
        // 구간 사이를 부드럽게 이어서 달리는 느낌을 살린다
        let x = 0; if (g.run) { const r = g.run[i], f = e - k, m = q => q <= 0 || q >= 10 ? 0 : (r[q + 1] - r[q - 1]) / 2, h1 = f * f * (3 - 2 * f), a0 = m(k), a1 = m(k + 1); x = (r[k] * (1 - h1) + r[k + 1] * h1 + (f ** 3 - 2 * f * f + f) * a0 + (f ** 3 - f * f) * a1) * L; x = Math.max(px[i], x) }
        const v = dt ? (x - px[i]) / dt : 0; px[i] = x; if (g.first === i && !on) x += 1.6; d.position.x += (x - d.position.x) * (on ? 1 : Math.min(1, dt * 3)); if (!on && !dt) d.position.x = x; lead = Math.max(lead, x);
        const u = d.userData, run = on && e > .05 && e < 9.98, p = t * 13 + i * 1.7, sp = run ? Math.min(1, .5 + v / 9) : 0, joy = g.first === i && !on;
        gallop(u, p, sp); u.b.position.y = run ? Math.abs(Math.sin(p * .5 + .4)) * .26 : joy ? Math.abs(Math.sin(t * 5)) * .6 : Math.abs(Math.sin(t * 2.4 + i)) * .03; u.b.rotation.z = run ? Math.sin(p) * .09 : 0; u.head.rotation.z = run ? Math.sin(p + 1) * .12 : Math.sin(t * 1.3 + i * 2) * .12; u.tail2.rotation.z = run ? Math.sin(p) * .4 - .2 : -1; u.tail2.position.y = run ? 1.36 : 1.22;
        if (run && dt) { spark(s, x - .8, rnd(.5, 1.5), LZ(i) + rnd(-.25, .25), LC[i], -v * .15, rnd(-.2, .5), rnd(-.2, .2), rnd(.6, 1.1), .4, .6, 2.6); if (Math.random() < .5) spark(s, x - .4, .1, LZ(i) + rnd(-.2, .2), 0xe8f2ff, -1 - v * .1, rnd(1, 2.4), rnd(-.5, .5), .6, 6, .5, .9) }
      });
      crowd.forEach((c, i) => c.position.y = Math.abs(Math.sin(t * (on ? 7 : 3) + i * 1.57)) * (on ? .3 : .1)); const goal = on ? lead - .1 : g.ph === 'pick' ? .4 : L + 1; if (camX == null) camX = goal; camX += (goal - camX) * Math.min(1, s.real * 6);
      const fin = !on && g.ph !== 'pick', far = s.cam.aspect < 1.2 ? 1.22 : 1; if (g.ph === 'pick') { s.cam.position.set(7.7, 2.7, 1.8 + Math.sin(t * .4) * .8); look.set(0, 1.85, 0) } else if (fin) { const sw = Math.sin(t * .5) * .8; if (finAt == null) finAt = g.run && px[0] && t > 1 ? t : t - 9; const q = EASE(Math.min(1, (t - finAt) / 1.6)); s.cam.position.set(camX + 4.4 + (L + 12.5 - camX - 4.4) * q, 3.7 * far + (3.3 - 3.7 * far) * q, 7.8 * far + (sw - 7.8 * far) * q); look.set(camX + (L + 1 - camX) * q, 2.35 + .1 * q, -.1) } else { s.cam.position.set(camX + 4.4, 3.7 * far, 8.2 * far); look.set(camX - .3, 2.35, -.1) } s.cam.lookAt(look);
      if (g.ph === 'pick') mn.position.set(-40, 12, -10); else if (fin) mn.position.set(L - 40, 13, 5); else mn.position.set(camX + 3, 14, -42); sun.position.set(camX + 4, 9, 6); sun.target.position.set(camX, 0, 0); flakes.position.x = camX; key.position.set(camX + 2, 4.5, 4.5);
      if (on && dt && e > 6 && t > boom) { boom = t + .5; firework(s, camX + rnd(-9, 6), rnd(6, 9), -11) }
      if (fin && !done && g.first != null) { done = true; for (const z of [-2, 0, 2]) burst(s, V(FX + .5, 2.6, z), 34, PARTY, 'paper', 5, 1.2); for (const z of [-3.4, 3.4]) fountain(s, FX, .3, z, 70, 0xffc13a, 9); party(s, 16, [L - 12, L - 7, 5, 8.5, -5, 5], 1.05, .3) }
    }
  };
};

/* ---------- 눈치 경매: 벨벳 커튼 무대 ---------- */
BUILD.auction = (s, g0) => {
  s.scene.background = new T.Color(0x1c040c); lights(s, 5, [3, 8, 6], 2.1, 0xffd9b0, 0x4a1020, .9); s.cam.position.set(0, 2.9, 8.2); s.cam.lookAt(0, 1.75, 0); s.dotSize = .24;
  const cg = new T.PlaneGeometry(16, 9, 160, 1), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) { const x = cp.getX(i); cp.setZ(i, Math.sin(x * 5.2) * .22 + Math.sin(x * 2.1) * .12) } cg.computeVertexNormals(); mesh(s.scene, cg, velvet(0xb30d26, 9, 5, { side: T.DoubleSide, emissive: 0x200208 }), 0, 3.5, -3.3).castShadow = false;
  garland(s, s.scene, swag(-6, 6, 4.75, -1.9, 4, .55, 70), .2); const hang = [[-2.5, 3.3, 0xffb52e], [2.4, 3.5, 0xe8142c], [-3.3, 2.6, 0x2f7dff], [3.3, 2.7, 0x12b45a]].map(([x, y, c], i) => { const h = new T.Group(); h.position.set(x, 5.2, -1.4); s.scene.add(h); mesh(h, new T.CylinderGeometry(.012, .012, 5.2 - y, 5), gold(), 0, -(5.2 - y) / 2); mesh(h, ball(.36, 32), shiny(c, .1), 0, -(5.2 - y) - .3); mesh(h, new T.CylinderGeometry(.09, .09, .12, 12), gold(), 0, y - 5.2 + .07); return h });
  const fl = mesh(s.scene, new T.CylinderGeometry(6, 6, .3, 70), wood(0xc98a78, 5), 0, -.85); fl.castShadow = false; const pod = new T.Group(); s.scene.add(pod); mesh(pod, new T.CylinderGeometry(1.95, 2.15, .55, 60), mat(0x8a0d1f, .3), 0, -.35); mesh(pod, new T.CylinderGeometry(1.75, 1.75, .1, 60), gold(.3), 0, -.05); for (const [r, y] of [[1.97, -.09], [2.16, -.62]]) mesh(pod, new T.TorusGeometry(r, .06, 10, 70), gold(), 0, y).rotation.x = Math.PI / 2; bulbs(s, pod, Array.from({ length: 34 }, (_, i) => [Math.cos(i / 34 * 6.283) * 2.1, -.35, Math.sin(i / 34 * 6.283) * 2.1]), .07, 4, [0xffd070, 0xffffff, 0xff5a4a]);
  bigTree(s, s.scene, -3.5, -.9, .98, -.7); bigTree(s, s.scene, 3.6, -1, 1.02, -.7); gifts(s.scene, [[-2.5, 1.2, .62, 1, .4, -.7], [2.5, 1.3, .66, 2, -.5, -.7], [3.2, 1, .45, 4, .2, -.7], [-3.2, .9, .5, 3, 0, -.7]]);
  const ry = rays(s, s.scene, 0xffb84a, 9, .26, 0, 1.6, -2.4), bs = [-1, 1].map(q => beam(s.scene, q < 0 ? 0xffd98a : 0xffb0a0, 1.5, 8, .15, q * 3.4, 6.5, -.9)), box = gift(s.scene, 1.75, ...GIFTS[0]), { lid, h } = box.userData, light = lamp(s.scene, 0xffd36b, 0, 9, 0, 1.4, 0), core = halo(box, 0xffd070, 3.4, 0, 0, 1.1, 0); box.rotation.y = .45; let opened = false, sent = 0, hop = 0;
  return {
    fit(a) { s.cam.fov = a > 1.5 ? 36 : 44 },
    set(g) {
      if (g.sent.length > sent) { sent = g.sent.length; hop = 1; fountain(s, 0, 1.6, 0, 26, 0xffd070, 4) }
      if (g.ph === 'result' && !opened) {
        opened = true; const b = g.box, good = b > 0; s.go(.8, k => { box.rotation.z = Math.sin(k * 40) * .07 * (1 - k * .3); box.position.y = Math.abs(Math.sin(k * 14)) * .14 }, 0, LIN, () => { box.rotation.z = 0; box.position.y = 0 });
        const p0 = lid.position.clone(); s.go(1.1, k => { lid.position.set(k * 2.1, p0.y + Math.sin(k * Math.PI) * 2.8 - k * p0.y * 1.35, -k * 1.1); lid.rotation.set(-k * 2.4, 0, -k * 4) }, .8, LIN);
        const num = sprite(s.scene, (good ? '+' : '') + b, good ? 'gold' : b < 0 ? 'red' : 'white', 4, 190); num.position.set(0, .8, .6); num.material.opacity = 0;
        s.go(.9, k => { num.material.opacity = Math.min(1, k * 2); num.position.y = .8 + k * 2.4; num.scale.set(4 * k + .01, 2 * k + .01, 1) }, .95, BACK); s.go(.5, k => { light.intensity = (good ? 13 : 3) * k; light.color.set(b < 0 ? 0xff3a2a : 0xffd36b); core.material.color.copy(hot(b < 0 ? 0xff3a1a : 0xffd070, k * (good ? .4 : .12))); ry.material.color.copy(hot(b < 0 ? 0xff2a1a : 0xffc04a, (.16 + k * (good ? .22 : 0)))) }, .8);
        s.after(.95, () => { const at = V(0, 1.5, 0); if (good) { burst(s, at, 24 + b * 3, [], 'coin', 8, 1.1); burst(s, at, 70, PARTY, 'paper', 8); fountain(s, 0, 1.3, 0, 200, 0xffc13a, 9); party(s, 10, [-3.6, 3.6, 3, 4.6, -1.5, -.5], .6, .28) } else if (b < 0) { burst(s, at, 26, [0x1b1b1e, 0x2c2c31, 0x3a3a40], 'coal', 7); fountain(s, 0, 1.3, 0, 70, 0xff4a1a, 6) } else { burst(s, at, 24, [0xffffff], 'paper', 5); fountain(s, 0, 1.3, 0, 50, 0xcfe4ff, 4) } });
      }
    },
    tick(dt, t) { s.floor = -.75; bs.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * (.5 + Math.sin(t * .7 + i * 2) * .14) }); hang.forEach((q, i) => q.rotation.z = Math.sin(t * .9 + i) * .04); if (dt && Math.random() < .35) spark(s, rnd(-2.2, 2.2), rnd(-.1, .4), rnd(-1.5, 1.8), 0xffd070, 0, rnd(.3, .9), 0, rnd(1.2, 2.4), -.1, .1, 1.8); if (opened) return; hop = Math.max(0, hop - dt * 2.2); const w = Math.max(0, Math.sin(t * 1.4) - .82) * 5; box.rotation.z = Math.sin(t * 26) * .035 * w; box.position.y = Math.abs(Math.sin(hop * Math.PI)) * .5; lid.position.y = h + w * .05 + Math.sin(hop * Math.PI) * .22; box.rotation.y = .45 + Math.sin(t * .5) * .25 }
  };
};

/* ---------- 100개 뽑기: 보물이 나오는 황금 종이 ---------- */
function prize(p, k) {
  const g = new T.Group(); p.add(g); const gd = gold(.16);
  if (k === '1') { mesh(g, new T.CylinderGeometry(.72, .62, .42, 44, 1, true), Object.assign(gold(.16), { side: T.DoubleSide }), 0, -.3); for (const y of [-.52, -.1]) mesh(g, new T.TorusGeometry(y < -.3 ? .63 : .72, .06, 10, 50), gd, 0, y).rotation.x = Math.PI / 2; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, o = mesh(g, new T.ConeGeometry(.2, .62, 4), gd, Math.cos(a) * .72, .18, Math.sin(a) * .72); o.rotation.y = -a; mesh(g, ball(.085, 16), glow([0xff2a3c, 0x3aa0ff, 0x2fe06a, 0xffffff][i % 4], 1.7), Math.cos(a) * .72, .53, Math.sin(a) * .72); mesh(g, new T.OctahedronGeometry(.11), mat([0xff1a30, 0x1a7aff][i % 2], .05, { metalness: .3, emissive: [0xff1a30, 0x1a7aff][i % 2], emissiveIntensity: .7 }), Math.cos(a + .39) * .7, -.3, Math.sin(a + .39) * .7) } const c = mesh(g, ball(.6, 30), mat(0xa00d22, .7), 0, -.1); c.scale.y = .7 }
  else if (k === '2') { mesh(g, starGeo(.85, .22), mat(0xffc13a, .15, { metalness: .9, emissive: 0xff9a1a, emissiveIntensity: .55 })) }
  else if (k === '3') { const b = gift(g, 1.05, ...GIFTS[1]); b.position.y = -.6 }
  else if (k === 'gift') { mesh(g, rbox(1.5, 1, .16, .05), mat(0xd3142b, .3, { metalness: .2 })); const f = new T.Shape(); f.moveTo(-.74, .5); f.lineTo(.74, .5); f.lineTo(0, -.12); mesh(g, new T.ExtrudeGeometry(f, { depth: .04, bevelSize: .01, bevelThickness: .01 }), mat(0xa80d20, .3), 0, 0, .08); mesh(g, new T.CylinderGeometry(.17, .17, .06, 28), gd, 0, -.06, .14).rotation.x = Math.PI / 2; for (let i = 0; i < 4; i++) { const c = mesh(g, new T.CylinderGeometry(.24, .24, .05, 28), gd, -.45 + i * .3, .62 + (i % 2) * .12, 0); c.rotation.x = 1.4 } }
  else if (k === 'bomb') { mesh(g, ball(.68, 36), mat(0x17171f, .14, { metalness: .6 }), 0, -.1); mesh(g, new T.CylinderGeometry(.18, .2, .2, 20), mat(0x3a3a46, .3, { metalness: .7 }), .3, .52).rotation.z = -.5; mesh(g, new T.TubeGeometry(new T.CatmullRomCurve3([V(.34, .6, 0), V(.5, .85, 0), V(.75, .85, 0)]), 14, .035, 7), mat(0xd8b070)); mesh(g, ball(.09, 12), glow(0xffa030, 5), .78, .86, 0, false); halo(g, 0xff7a1a, 1.4, 1, .78, .86, 0) }
  else { const o = mesh(g, new T.DodecahedronGeometry(.42), mat(0x3a4256, .35, { metalness: .3 }), 0, -.25); o.scale.set(1.3, .8, 1); const t = sprite(g, '꽝', 'white', 2.1, 170); t.position.set(0, .45, .5) }
  return g;
}
BUILD.draw = s => {
  s.scene.background = new T.Color(0x2a0718); bokeh(s, 60, 16, 8, -6, 1.5, 1.3); lights(s, 4, [2, 6, 6], 2.4, 0xffdcb8, 0x4a1430, 1); s.cam.position.set(0, 1.5, 5.9); s.cam.lookAt(0, 1.05, 0); s.dotSize = .2;
  mesh(s.scene, new T.CylinderGeometry(1.7, 1.95, .34, 56), mat(0x9a0f24, .25), 0, -.22); for (const [r, y] of [[1.72, -.05], [1.96, -.38]]) mesh(s.scene, new T.TorusGeometry(r, .05, 10, 64), gold(), 0, y).rotation.x = Math.PI / 2; bulbs(s, s.scene, Array.from({ length: 30 }, (_, i) => [Math.cos(i / 30 * 6.283) * 1.88, -.2, Math.sin(i / 30 * 6.283) * 1.88]), .055, 4, [0xffd070, 0xffffff]); gifts(s.scene, [[-2.6, -.6, .8, 0, .4, -.4], [2.7, -.5, .75, 2, -.4, -.4], [-3.3, .3, .5, 1, .1, -.4], [3.3, .4, .5, 3, .3, -.4]]); garland(s, s.scene, swag(-4.6, 4.6, 2.95, -.8, 3, .4, 50), .14);
  const ry = rays(s, s.scene, 0xffb84a, 6.5, .4, 0, 1.05, -1.6), holder = new T.Group(); s.scene.add(holder); let seen = -1, pz = null;
  const paper = n => drawTex(512, 384, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#fff0b8'); g.addColorStop(.35, '#f0b63a'); g.addColorStop(.5, '#fff6d0'); g.addColorStop(.7, '#e0a02a'); g.addColorStop(1, '#ffe08a'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#a80f22'; x.lineWidth = 14; x.strokeRect(20, 20, w - 40, h - 40); x.lineWidth = 4; x.strokeRect(36, 36, w - 72, h - 72); x.fillStyle = '#a80f22'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 180px ${FONT}`; x.fillText(n, w / 2, h / 2 + 12); x.lineWidth = 4; for (const [a, b] of [[74, 74], [438, 74], [74, 310], [438, 310]]) flake(x, a, b, 24) });
  const half = (tex, side) => { const g = new T.Group(), geo = new T.BoxGeometry(1.25, 1.85, .05), uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) / 2 + (side > 0 ? .5 : 0)); const e = gold(.3); mesh(g, geo, [e, e, e, e, new T.MeshStandardMaterial({ map: tex, roughness: .25, metalness: .45, emissive: 0x4a2a00 }), e]); g.position.set(side * .625, 0, .06); return g }, COL = { 1: 0xffc13a, 2: 0xffa52e, 3: 0x3ae07a, gift: 0xff4a4a, bomb: 0xff4a1a, x: 0x7a9ad8 };
  function show(n, k, quick) {
    free(holder); holder.clear(); pz = null; const tk = new T.Group(); tk.position.y = 1.1; holder.add(tk); const tex = paper(n), a = half(tex, -1), b = half(tex, 1); tk.add(a, b); if (!k) return;
    pz = prize(tk, k); pz.visible = false; const good = k !== 'x' && k !== 'bomb', d = quick ? 0 : .3; s.go(.3, q => { tk.position.set(0, 1.1 + (1 - q) * 1.6, (1 - q) * 1.5); tk.rotation.y = (1 - q) * 3.1 }, 0);
    s.go(.75, q => { for (const [o, m] of [[a, -1], [b, 1]]) { o.position.set(m * (.6 + q * 2.4), -q * q * 1.1 + Math.sin(q * 3.1) * .55, .06 + q * 1.1); o.rotation.set(q * 1.1, m * q * 2.3, -m * q * 1.4); o.scale.setScalar(1 - q * .45) } }, d + .05, LIN, () => { a.visible = b.visible = false });
    s.go(.5, q => { if (!pz) return; pz.visible = true; pz.scale.setScalar(Math.max(.01, q)); ry.material.color.copy(hot(COL[k], .22 + q * (good ? .34 : .04))) }, d + .1, BACK);
    s.after(d + .15, () => { const at = V(0, 1.2, .4); fountain(s, 0, 1.1, .3, k === 'x' ? 26 : 90, COL[k], 5); if (k === '1') { burst(s, at, 90, PARTY, 'paper', 6); burst(s, at, 50, [], 'coin', 7); party(s, 12, [-2.6, 2.6, 1.6, 2.6, -2, -1], .5, .25) } else if (k === '2') { burst(s, at, 50, PARTY, 'paper', 5); burst(s, at, 16, [], 'coin', 5); party(s, 4, [-2.4, 2.4, 1.6, 2.5, -2, -1], .45, .2) } else if (k === '3' || k === 'gift') burst(s, at, 18, [], 'coin', 5); else if (k === 'bomb') { burst(s, at, 24, [0xff7a2b, 0xffc02b, 0x2b2b2b], 'coal', 5); firework(s, 0, 1.2, .5, 0xff6a1a, .9); s.go(.5, q => { s.cam.position.x = Math.sin(q * 50) * .14 * (1 - q) }, 0, LIN) } });
  }
  return { fit(a) { s.cam.fov = a > 1.5 ? 36 : 42 }, set(g) { if (g.count === seen) return; const quick = seen < 0; seen = g.count; g.last ? show(g.last.n + '번', g.last.k, quick) : show('뽑기', null) }, tick(dt, t) { holder.position.y = Math.sin(t * 1.8) * .05; if (pz) pz.rotation.y = Math.sin(t * 1.3) * .6; else holder.rotation.y = Math.sin(t * .9) * .25; if (dt && Math.random() < .3) spark(s, rnd(-2, 2), rnd(0, .4), rnd(-.8, 1), 0xffd070, 0, rnd(.3, .8), 0, rnd(1, 2), -.1, .1, 1.7) } };
};

/* ---------- 사다리: 사탕 지팡이와 유리 방울 ---------- */
BUILD.ladder = (s, g0, ctx0) => {
  const n = g0.seats.length, GAP = 7.2 / n, X0 = c => (c - (n - 1) / 2) * GAP, ROW = 12, TOP = 3.4, STEP = .5, Y = k => TOP - .35 - k * STEP, BOT = Y(ROW) - .15; s.dotSize = .3;
  s.scene.background = new T.Color(0x0b1240); lights(s, 6, [3, 6, 9], 2, 0xbcd0ff, 0x3a2a6a, 1.1);
  const wall = drawTex(512, 640, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d1450'); g.addColorStop(.55, '#2a2f8a'); g.addColorStop(1, '#6a4aa8'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffffff30'; x.lineCap = 'round'; for (let i = 0; i < 34; i++) { x.lineWidth = rnd(1, 3); flake(x, rnd(0, w), rnd(0, h), rnd(10, 38)) } for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,255,255,${rnd(.2, .9)})`; x.beginPath(); x.arc(rnd(0, w), rnd(0, h), rnd(.5, 1.8), 0, 7); x.fill() } });
  mesh(s.scene, new T.PlaneGeometry(13, 16), new T.MeshStandardMaterial({ map: wall, roughness: .7, emissive: 0x141a4a }), 0, 0, -1).castShadow = false; bokeh(s, 34, 11, 11, -.4, 0, .9, [0xffb52e, 0x6fa8ff, 0xff6fb0, 0xffffff]); snow(s, 10, 12, 1.6, 150, -6); garland(s, s.scene, swag(-4.2, 4.2, TOP + 1.05, -.3, n, .3, 54), .16);
  for (let c = 0; c < n; c++) { mesh(s.scene, new T.CylinderGeometry(.12, .12, TOP - BOT + .1, 18), candy(9), X0(c), (TOP + BOT) / 2); mesh(s.scene, ball(.17, 18), gold(), X0(c), TOP + .08) }
  g0.prize.forEach((p, c) => { const good = p > 0, b = gift(s.scene, Math.min(.86, GAP * .62), ...(good ? GIFTS[0] : p < 0 ? ['#23263a', '#4a5070', 0x8a90a8] : GIFTS[4])); b.userData.lid.visible = false; b.position.set(X0(c), BOT - .72, .1); if (p === Math.max(...g0.prize)) halo(s.scene, 0xffc13a, 2.6, .5, X0(c), BOT - .3, .2); const t = sprite(s.scene, (p > 0 ? '+' : '') + p, good ? 'gold' : p < 0 ? 'red' : 'white', Math.min(2, GAP * 1.35), 150); t.position.set(X0(c), BOT - .98, .9) });
  const cover = new T.Group(); s.scene.add(cover); const cw = satin('#c9142b', '#ffcf5a'); cw.map.wrapS = cw.map.wrapT = T.RepeatWrapping; cw.map.repeat.set(4, 2.4); mesh(cover, rbox(7.5, 4.3, .3, .1), cw, 0, (TOP + BOT) / 2 + .1, .4); for (const [w, h] of [[7.6, .5], [.5, 4.4]]) mesh(cover, rbox(w, h, .36, .04), gold(.25), 0, (TOP + BOT) / 2 + .1, .4); const bw = bow(cover, 2.6, gold(.22), 0); bw.position.set(0, (TOP + BOT) / 2 + .1, .6); bw.rotation.x = Math.PI / 2; const q = sprite(cover, '?', 'gold', 4.6, 220); q.position.set(0, (TOP + BOT) / 2 + .1, 1.7);
  const balls = {}, paths = {}; let g = g0, ctx = ctx0, built = false, ended = false; const D = 15;
  const orb = i => { const o = new T.Group(), c = HUE[g.seats.indexOf(i)]; o.position.set(X0(g.pick[i]), TOP + 2, .2); s.scene.add(o); mesh(o, ball(.29, 30), shiny(c, .08)); mesh(o, new T.CylinderGeometry(.08, .08, .1, 12), gold(), 0, .31); halo(o, c, 1.3, .7); return balls[i] = o };
  return {
    fit(a) { s.cam.fov = 2 * Math.atan(Math.max(7.4 / a, 10.3) / 2 / D) * 180 / Math.PI },
    set(a, b) {
      g = a; ctx = b; for (const i of g.seats) if (g.pick[i] != null && !balls[i]) { const o = orb(i); s.go(.6, k => o.position.y = TOP + .42 + (1 - k) * 2, 0, k => { const m = 1 - k; return 1 - Math.abs(Math.cos(k * 4.7)) * m }); s.after(.25, () => fountain(s, o.position.x, TOP + .3, .4, 24, HUE[g.seats.indexOf(i)], 3)) }
      if (g.rungs && !built) {
        built = true; s.go(.7, k => { cover.position.y = k * 11; cover.rotation.x = -k * .5 }, 0, k => k * k, () => cover.visible = false); s.after(.2, () => { for (let i = 0; i < 90; i++) spark(s, rnd(-3.6, 3.6), rnd(-2, 3), .7, any([0xffc13a, 0xffffff]), 0, rnd(-1, 1), rnd(0, 1), rnd(.5, 1.2), 1, .5, 2.4) });
        g.rungs.forEach((row, k) => row.forEach(c => { const r = mesh(s.scene, new T.CylinderGeometry(.075, .075, GAP, 14), mat(0xd8f0ff, .08, { metalness: .2, emissive: 0x5aa8ff, emissiveIntensity: .55 }), (X0(c) + X0(c + 1)) / 2, Y(k + .5)); r.rotation.z = Math.PI / 2 }));
        g.seats.forEach((i, z) => {
          let c = g.pick[i], y = TOP + .3; const pts = [[X0(c), y]]; ctx.path(g.rungs, c).slice(1).forEach((x, k) => { if (x !== c) { pts.push([X0(c), Y(k + .5)], [X0(x), Y(k + .5)]); c = x } }); pts.push([X0(c), BOT - .3]);
          const seg = []; let len = 0; for (let k = 1; k < pts.length; k++) { const l = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]), o = mesh(s.scene, new T.CylinderGeometry(.055, .055, 1, 10), glow(HUE[z], 1.9), 0, 0, 0, false), zz = .14 + z * .035; o.visible = false; if (pts[k][1] === pts[k - 1][1]) o.rotation.z = Math.PI / 2; seg.push({ a: pts[k - 1], b: pts[k], s: len, l, o, zz }); len += l } paths[i] = { seg, len };
        });
      }
      if (g.end) for (const i of g.seats) label(s, 'e' + i, `<b>${ctx.esc(ctx.players[i].name)}</b>`, V(X0(g.end[i]), BOT - 1.98, .5), g.prize[g.end[i]] === Math.max(...g.prize) ? 'win' : '');
    },
    tick(dt, t) {
      s.floor = -9; s.cam.position.set(Math.sin(t * .5) * .7, -.3 + Math.sin(t * .37) * .3, D); s.cam.lookAt(0, -.55, 0); if (!built) { q.position.y = (TOP + BOT) / 2 + .1 + Math.sin(t * 2.4) * .14; return }
      s.busy = g.ph === 'run'; const k = g.ph === 'run' ? Math.min(1, Math.max(0, (ctx.elapsed(9500) - .6) / 8.2)) : 1;
      for (const [z, i] of g.seats.entries()) {
        const p = paths[i], at = k * p.len, o = balls[i]; if (!o) continue;
        for (const e of p.seg) { const f = Math.min(1, Math.max(0, (at - e.s) / e.l)); e.o.visible = f > 0; if (f <= 0) continue; const x = e.a[0] + (e.b[0] - e.a[0]) * f, y = e.a[1] + (e.b[1] - e.a[1]) * f; e.o.scale.y = Math.max(.001, e.l * f); e.o.position.set((e.a[0] + x) / 2, (e.a[1] + y) / 2, e.zz); if (k > 0) o.position.set(x, y, .3) }
        if (k > 0) o.rotation.z = Math.sin(at * 3) * .4; if (s.busy && dt && k > 0) for (let j = 0; j < 2; j++) spark(s, o.position.x + rnd(-.12, .12), o.position.y + rnd(0, .3), .45, j ? HUE[z] : 0xffffff, rnd(-.6, .6), rnd(.1, 1), rnd(0, .4), rnd(.4, .9), 1.5, .5, 2.3);
      }
      if (k >= 1 && !ended && g.end) { ended = true; const w = g.prize.indexOf(Math.max(...g.prize)); burst(s, V(X0(w), BOT + .2, .9), 60, PARTY, 'paper', 6, 1.3); burst(s, V(X0(w), BOT, .9), 24, [], 'coin', 7, 1.1); fountain(s, X0(w), BOT, .8, 130, 0xffc13a, 9); party(s, 9, [-3.2, 3.2, 0, 3.6, .6, 1.2], .55, .28) }
    }
  };
};

/* ---------- 작은 캐릭터: 한 덩어리로 구워서 가볍게 ---------- */
const baked = {};
function bake(k, build) {
  if (baked[k]) return baked[k];
  const top = new T.Group(); LO = .55; build(top); LO = 1; top.updateMatrixWorld(true);
  const all = [[], [], []], hair = [[], [], []], v = V(0, 0, 0), nm = new T.Matrix3(), im = new T.Matrix4(), m = new T.Matrix4(), c = new T.Color(), ic = new T.Color();
  top.traverse(o => {
    if (!o.isMesh || !o.geometry.attributes.normal) return; const [pos, nor, col] = o.material.userData.fur ? hair : all; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.attributes.position, n = g.attributes.normal;
    for (let q = 0; q < (o.isInstancedMesh ? o.count : 1); q++) {
      m.copy(o.matrixWorld); c.copy(o.material.color); if (o.isInstancedMesh) { o.getMatrixAt(q, im); m.multiply(im); if (o.instanceColor) { o.getColorAt(q, ic); c.multiply(ic) } }
      nm.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b) }
    }
    if (g !== o.geometry) g.dispose();
  });
  const mk = ([a, b, d]) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b, 3)); g.setAttribute('color', new T.Float32BufferAttribute(d, 3)); g.keep = true; return g }; free(top); return baked[k] = { body: mk(all), hair: hair[0].length ? mk(hair) : null };
}
const FOLK = [p => santa(p), p => { deer(p, 0xe0122a, true, 0xb06c38).rotation.y = -1.57 }, p => snowmen({ tw: [] }, p, [[0, 0, 1.5]]), p => { deer(p, 0x1f6fe4, false, 0xd0a372, 0, true).rotation.y = -1.57 }, p => { const g = snowmen({ tw: [] }, p, [[9, 0, .01], [0, 0, 1.5]]); return g }, p => { deer(p, 0x12964a, false, 0x7f4a2a).rotation.y = -1.57 }];
const folk = (p, i) => { const b = bake('f' + i % 6, FOLK[i % 6]), o = mesh(p, b.body, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, metalness: .06, clearcoat: .35, clearcoatRoughness: .3 })); if (b.hair) { const h = mesh(o, b.hair, new T.MeshStandardMaterial({ vertexColors: true, roughness: .85 })); shells(h, .05, 28) } return o };
function drop(s, k) { const l = s.labels[k]; if (l) { l.el.remove(); delete s.labels[k] } }
function pop(s, txt, ink, w, at, d = 1.2, size = 190) { const o = sprite(s.scene, txt, ink, w, size), c = s.cam; at = at.clone(); { // 글자가 화면 밖으로 잘리지 않게 안쪽으로 민다
    const v = at.clone().applyMatrix4(c.matrixWorldInverse), H = Math.tan(c.fov * Math.PI / 360) * -v.z, W = H * c.aspect, mx = Math.max(0, W - w * .47), my = Math.max(0, H - w * .24); if (v.z < 0 && H > 0) { v.x = Math.max(-mx, Math.min(mx, v.x)); v.y = Math.max(-my, Math.min(my, v.y)); at.copy(v.applyMatrix4(c.matrixWorld)) } } o.position.copy(at); o.material.color.set(0xe2e2e2); o.material.depthTest = false; o.renderOrder = 9; s.go(.35, k => o.scale.set(w * k + .01, w / 2 * k + .01, 1), 0, BACK); s.go(.3, k => { o.material.opacity = 1 - k; o.position.y = at.y + k * .5 }, d, LIN, () => { s.scene.remove(o); o.material.map.dispose(); o.material.dispose() }); return o }

/* ---------- 윷놀이: 눈 마을 한가운데 윷판 ---------- */
const YR = 2.7, yutAt = n => {
  const C = [[YR, YR], [YR, -YR], [-YR, -YR], [-YR, YR]], mix = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  if (n < 20) return mix(C[Math.floor(n / 5)], C[(Math.floor(n / 5) + 1) % 4], n % 5 / 5); if (n === 22) return [0, 0];
  return n < 22 ? mix(C[1], [0, 0], (n - 19) / 3) : n < 25 ? mix([0, 0], C[3], (n - 22) / 3) : n < 27 ? mix(C[2], [0, 0], (n - 24) / 3) : mix([0, 0], C[0], (n - 26) / 3);
};
G3.yutAt = yutAt;
function stick(p, back) {
  const g = new T.Group(), L = 2, r = .23, geo = new T.CylinderGeometry(r, r, L, 22, 1, false, 0, Math.PI); geo.rotateZ(-Math.PI / 2); geo.rotateY(Math.PI / 2); p.add(g); mesh(g, geo, mat(0x5a2a12, .35));
  const f = new T.PlaneGeometry(r * 2, L); f.rotateX(-Math.PI / 2); mesh(g, f, new T.MeshStandardMaterial({ roughness: .4, map: drawTex(96, 420, (x, w, h) => { x.fillStyle = '#ffe9bd'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c9142b'; x.lineWidth = 6; x.strokeRect(7, 7, w - 14, h - 14); x.lineWidth = 5; x.lineCap = 'round'; flake(x, 48, 80, 26); flake(x, 48, h - 80, 26); if (back) { x.fillStyle = '#c9142b'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 56px ${FONT}`; x.fillText('빽', 48, 180); x.fillText('도', 48, 242) } else flake(x, 48, h / 2, 34) }) }), 0, .004);
  for (const z of [-.62, 0, .62]) for (const q of [-1, 1]) { const b = mesh(g, new T.CapsuleGeometry(.022, .24, 3, 6), gold(.3), 0, -r - .003, z, false); b.rotation.set(Math.PI / 2, 0, q * .7) } return g;
}
BUILD.yut = (s, g0, ctx0) => {
  s.scene.background = new T.Color(0x1a2560); s.scene.fog = new T.Fog(0x24327a, 15, 32); lights(s, 7, [4, 11, 6], .95, 0x9fb4ff, 0x1c1c5a, .42); s.scene.environmentIntensity = .2; s.cam.position.set(0, 8.8, 7.6); s.dotSize = .26; ground(s.scene, 0x6f88cc, 60, 50).position.y = -.55;
  const f = []; for (let i = 0; i < 14; i++) f.push([-10 + i * 1.6 + rnd(-.3, .3), rnd(-10, -7.4), rnd(.9, 1.5), -.5]); for (const [x, z] of [[-5.2, -3.4], [5.3, -3.2], [-5.6, -.6], [5.7, -.4], [-5.7, 2.2], [5.8, 2.4]]) f.push([x, z, rnd(.7, 1), -.5]); forest(s.scene, f, 7, .75, .8);
  bigTree(s, s.scene, -2.9, -5.9, 1.05, -.5); const cb = cabin(s, s.scene, 2.9, -6.3, 1, -.25); cb.position.y = -.5; snowmen(s, s.scene, [[-4.4, -4.6, .9, -.5], [4.9, -4.9, .9, -.5]]); gifts(s.scene, [[-1.5, -5, .6, 0, .3, -.5], [-3.9, -5, .5, 2, -.3, -.5], [1.1, -5.2, .5, 1, .5, -.5]]); snow(s, 14, 9, 14, 170, -.5); lamp(s.scene, 0xffb866, 9, 11, 0, 3.6, 1); lamp(s.scene, 0xffc890, 6, 7, 0, 2.6, 5.4);
  const B = YR * 2 + 1.25, tex = drawTex(1024, 1024, (x, w) => {
    const g = x.createRadialGradient(512, 512, 40, 512, 512, 720); g.addColorStop(0, '#a8142c'); g.addColorStop(.6, '#6e0a20'); g.addColorStop(1, '#3a0414'); x.fillStyle = g; x.fillRect(0, 0, w, w); const P = n => yutAt(n).map(q => (q / B + .5) * w);
    x.strokeStyle = '#ffffff14'; x.lineWidth = 4; x.lineCap = 'round'; for (const [a, b] of [[512, 250], [512, 774], [250, 512], [774, 512]]) flake(x, a, b, 92); x.strokeStyle = '#f0c050'; x.lineWidth = 7; x.strokeRect(22, 22, w - 44, w - 44); x.lineWidth = 2; x.strokeRect(36, 36, w - 72, w - 72);
    for (const [c, l] of [['#5a1c06', 16], ['#ffd56b', 9]]) { x.strokeStyle = c; x.lineWidth = l; x.beginPath(); for (const n of [0, 5, 10, 15, 0]) x.lineTo(...P(n)); x.moveTo(...P(5)); x.lineTo(...P(15)); x.moveTo(...P(10)); x.lineTo(...P(0)); x.stroke() }
    for (let n = 0; n < 29; n++) if (n < 20 || n !== 22 || true) { const [a, b] = P(n), big = [0, 5, 10, 15, 22].includes(n), r = big ? 62 : 38; x.fillStyle = '#5a1c06'; x.beginPath(); x.arc(a, b, r + 7, 0, 7); x.fill(); const q = x.createRadialGradient(a, b - r * .3, 3, a, b, r); q.addColorStop(0, big ? '#fff6cf' : '#ffffff'); q.addColorStop(1, big ? '#f0ae2e' : '#c4d8f4'); x.fillStyle = q; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.strokeStyle = big ? '#b3122a' : '#6f93cc'; x.lineWidth = big ? 5 : 3; if (n) flake(x, a, b, r * .66); else { x.fillStyle = '#b3122a'; x.font = `900 46px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('출발', a, b + 3) } }
  });
  mesh(s.scene, rbox(B + .35, .45, B + .35, .16), mat(0x6a3216, .3), 0, -.25); const tp = mesh(s.scene, new T.PlaneGeometry(B, B), new T.MeshStandardMaterial({ map: tex, roughness: .4 }), 0, .005, 0); tp.rotation.x = -Math.PI / 2; tp.castShadow = false; const E2 = B / 2 + .1; for (const q of [-1, 1]) { mesh(s.scene, new T.CylinderGeometry(.09, .09, B + .2, 12), candy(18), q * E2, .02, 0).rotation.x = Math.PI / 2; mesh(s.scene, new T.CylinderGeometry(.09, .09, B + .2, 12), candy(18), 0, .02, q * E2).rotation.z = Math.PI / 2; for (const r of [-1, 1]) mesh(s.scene, ball(.19), gold(), q * E2, .06, r * E2) }
  bulbs(s, s.scene, Array.from({ length: 48 }, (_, i) => { const u = i % 12 / 12 * 2 - 1, k = Math.floor(i / 12), a = [[u, -1], [1, u], [-u, 1], [-1, -u]][k]; return [a[0] * (E2 + .13), -.06, a[1] * (E2 + .13)] }), .06, 3.4);
  const seats = [...g0.seats].sort((a, b) => a - b), N = seats.length, SW = 7 / N, home = (i, j) => V((seats.indexOf(i) - (N - 1) / 2) * SW + (j - .5) * Math.min(.72, SW * .44), -.02, E2 + .85), KH = N > 4 ? .27 : .34, bits = {}, hue = i => HUE[g0.seats.indexOf(i)];
  mesh(s.scene, rbox(7.4, .24, 1.1, .1), mat(0x7a1226, .4), 0, -.16, E2 + .85);
  for (const i of g0.seats) bits[i] = [0, 1].map(j => { const g = new T.Group(), m = folk(g, i), r = mesh(g, new T.TorusGeometry(1, .15, 8, 30), glow(hue(i), .95), 0, .1, 0, false); r.rotation.x = Math.PI / 2; g.scale.setScalar(KH); s.scene.add(g); return { g, m, r, key: '' } });
  const tray = new T.Group(); tray.position.set(0, 1.55, .3); tray.visible = false; s.scene.add(tray); mesh(tray, new T.CylinderGeometry(1.75, 1.6, .16, 50), mat(0x0c5a36, .6), 0, -.1); mesh(tray, new T.TorusGeometry(1.75, .09, 10, 60), gold(), 0, 0).rotation.x = Math.PI / 2;
  const st = [0, 1, 2, 3].map(i => stick(s.scene, i === 0)), rest = i => V((i - 1.5) * .62, .1, -E2 - .75); st.forEach((o, i) => { o.position.copy(rest(i)); o.scale.setScalar(.62) }); const marks = new T.Group(); s.scene.add(marks);
  let g = g0, first = true, rollN = 0, walkN = 0, won = false, busy = 0;
  const spot = (i, j) => { const n = g.pos[i][j]; if (n < 0 || n === 99) return home(i, j); const [x, z] = yutAt(n), two = g.pos[i][1 - j] === n; return V(x + (two ? (j - .5) * .46 : 0), .02, z + (two ? (j - .5) * .12 : 0)) };
  const move = (b, pts, d, delay, end) => { const run = b.run = (b.run || 0) + 1; let from = null; pts.forEach((p, k) => s.go(d, t => { if (b.run !== run) return; if (t === 0 || from == null || from.k !== k) from = { k, p: k ? pts[k - 1] : b.g.position.clone() }; b.g.position.lerpVectors(from.p, p, t); b.g.position.y += Math.sin(t * Math.PI) * .6; if (Math.hypot(p.x - from.p.x, p.z - from.p.z) > .1) b.m.rotation.y = Math.atan2(p.x - from.p.x, p.z - from.p.z) }, delay + k * d, LIN, () => { if (b.run !== run) return; spark(s, p.x, .1, p.z, 0xffffff, 0, 1, .4, .5, 3); if (k === pts.length - 1) { b.m.rotation.y = 0; if (end) end() } })) };
  function toss(r) {
    tray.visible = true; s.go(.25, k => tray.scale.setScalar(Math.max(.01, k)), 0, BACK); st.forEach((o, i) => { const a = o.position.clone(), b = V((i - 1.5) * .68, tray.position.y + (r.s[i] ? .24 : .02), .3 + rnd(-.12, .12)), yaw = rnd(-.14, .14), sp = 2 + i % 2, k0 = o.scale.x; s.go(1, t => { o.position.lerpVectors(a, b, t); o.position.y += Math.sin(t * Math.PI) * 2.6; const q = 1 - t; o.rotation.set(q * sp * 6.283, yaw + q * 3, (r.s[i] ? 0 : Math.PI) + q * 6.283); o.scale.setScalar(k0 + (1.12 - k0) * Math.min(1, t * 2)) }, i * .03, LIN) });
    s.after(1.05, () => { const big = r.k > 3; fountain(s, 0, 2, .3, big ? 140 : 40, r.k < 0 ? 0xff5a4a : 0xffc13a, big ? 7 : 4); if (big) burst(s, V(0, 2.4, .3), 50, PARTY, 'paper', 5); pop(s, ({ '-1': '빽도', 1: '도', 2: '개', 3: '걸', 4: '윷!', 5: '모!' })[r.k], r.k < 0 ? 'red' : 'gold', 4.6, V(0, 3.6, 1.4), .85, 200) });
    s.go(.35, k => { tray.scale.setScalar(Math.max(.01, 1 - k)); st.forEach((o, i) => { o.position.lerp(rest(i), k); o.scale.setScalar(1.12 - .5 * k) }) }, 2.05, EASE, () => { tray.visible = false });
  }
  return {
    fit(a) { s.cam.fov = a < .95 ? 50 : a < 1.2 ? 47 : 41 },
    set(a, { me, players, esc }) {
      g = a; const wk = g.walk && g.walk.n !== walkN && !first ? g.walk : null; if (g.walk) walkN = g.walk.n; const skip = {};
      if (g.roll && g.roll.n !== rollN) { rollN = g.roll.n; if (!first) toss(g.roll) }
      if (wk) {
        const d = .33, T0 = wk.path.length * d; for (const j of wk.ps) {
          const b = bits[wk.i][j], fin = wk.path[wk.path.length - 1] === 99, pts = wk.path.filter(n => n !== 99).map(n => { const [x, z] = yutAt(n); return V(x + (wk.ps.length > 1 ? (j - .5) * .46 : 0), .02, z) }); if (!fin) pts[pts.length - 1] = spot(wk.i, j); skip[wk.i + '-' + j] = 1; b.key = g.pos[wk.i][j] + ':' + spot(wk.i, j).x;
          if (pts.length) move(b, pts, d, 0); if (fin) { const p = pts.length ? pts[pts.length - 1] : b.g.position.clone(); s.go(.9, k => { b.g.position.set(p.x, k * 3.4, p.z); b.g.rotation.y = k * 12; b.g.scale.setScalar(Math.max(.01, KH * (1 - k * k))) }, pts.length * d + .02, LIN, () => { b.g.visible = false; firework(s, p.x * .6, 3, p.z * .5, hue(wk.i), .6) }); s.after(pts.length * d, () => { fountain(s, p.x, .2, p.z, 90, 0xffc13a, 6); pop(s, '골인!', 'gold', 3.6, V(p.x * .5, 2.4, 1.6), .9, 170) }) }
        }
        for (const [i, j] of wk.ate) { const b = bits[i][j]; skip[i + '-' + j] = 1; b.key = '-1:' + home(i, j).x; const p = b.g.position.clone(), h = home(i, j), run = b.run = (b.run || 0) + 1; s.go(.75, k => { if (b.run !== run) return; b.g.position.lerpVectors(p, h, k); b.g.position.y += Math.sin(k * Math.PI) * 3; b.g.rotation.set(k * 12.566, 0, k * 6.283) }, T0, LIN, () => b.g.rotation.set(0, 0, 0)) }
        if (wk.ate.length) { const [x, z] = yutAt(wk.path[wk.path.length - 1]); s.after(T0, () => { fountain(s, x, .5, z, 90, 0xff6a3a, 5); burst(s, V(x, .6, z), 34, PARTY, 'paper', 5); pop(s, '잡았다!', 'red', 4.6, V(x * .3, 2.6, 1.4), .95, 150) }) }
      }
      for (const i of g.seats) {
        g.pos[i].forEach((n, j) => { const b = bits[i][j], to = spot(i, j), key = n + ':' + to.x; if (skip[i + '-' + j] || b.key === key) return; b.key = key; if (n === 99) { b.g.visible = false; return } b.g.visible = true; if (first) b.g.position.copy(to); else move(b, [to], .3, 0) });
        const dn = g.pos[i].filter(n => n === 99).length; label(s, 'h' + i, `<b>${esc(players[i].name.slice(0, N > 4 ? 3 : 8))}${dn ? ' ' + '⭐'.repeat(dn) : ''}</b>`, V(home(i, .5).x, -.1, E2 + 1.95), `${g.turn === i && g.ph !== 'result' ? 'turn' : ''} ${g.win === i ? 'win' : ''}`);
      }
      marks.children.slice().forEach(o => { o.geometry.dispose(); o.material.dispose(); marks.remove(o) }); for (const k of Object.keys(s.labels)) if (k[0] === 't') drop(s, k); const seen = {};
      for (const o of g.opts || []) { if (seen[o.to]) continue; seen[o.to] = 1; const [x, z] = o.to === 99 ? [YR + .1, YR + .55] : yutAt(o.to), c = o.eat.length ? 0xff4a3a : o.to === 99 ? 0xffc13a : 0x5affa0; if (o.to !== 99) mesh(marks, new T.TorusGeometry(.36, .055, 8, 34), glow(c, 2.4), x, .08, z, false).rotation.x = Math.PI / 2; label(s, 't' + o.to, `<button data-mv="${o.p},${o.q}">${ctx0.yut[o.k]}</button>`, V(x, .75, z), 'go') }
      if (g.ph === 'result' && !won && g.win != null) { won = true; const x = home(g.win, .5).x; if (!first) { bits[g.win].forEach((b, j) => { b.g.visible = true; b.g.rotation.set(0, 0, 0); b.g.position.set((j - .5) * 1.5, .02, .4); s.go(.7, k => b.g.scale.setScalar(Math.max(.01, k * .62)), j * .15, BACK) }); burst(s, V(0, 1.4, .6), 80, PARTY, 'paper', 7); burst(s, V(0, 1, .6), 34, [], 'coin', 7); fountain(s, 0, .4, .5, 140, 0xffc13a, 8) } party(s, 12, [-4, 4, 1.5, 3.4, -5, -2], .6, .3) }
      first = false;
    },
    tick(dt, t) { const p = 1 + Math.sin(t * 6) * .13; for (const o of marks.children) o.scale.setScalar(p); for (const i of g.seats) { const on = g.turn === i && g.ph !== 'result'; bits[i].forEach((b, j) => { b.r.scale.setScalar(on ? 1 + Math.sin(t * 5) * .14 : 1); b.m.position.y = won && g.win === i ? Math.abs(Math.sin(t * 5 + j)) * 1 : on ? Math.abs(Math.sin(t * 4 + j)) * .22 : 0 }) } s.cam.position.x = Math.sin(t * .3) * .35; s.cam.lookAt(0, 0, .55) }
  };
};

/* ---------- 폭탄 선물 돌리기 ---------- */
function bombGift(s, p) {
  const g = gift(p, 1.1, ...GIFTS[0]), c = mesh(g, new T.CylinderGeometry(.36, .36, .09, 32), gold(), 0, .4, .63); c.rotation.x = Math.PI / 2; const face = mesh(g, new T.CircleGeometry(.31, 30), new T.MeshBasicMaterial({ map: drawTex(128, 128, x => { x.fillStyle = '#fffdf2'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#c9142b'; x.beginPath(); x.moveTo(64, 64); x.arc(64, 64, 60, -1.57, -.6); x.fill(); x.strokeStyle = '#2a1008'; x.lineWidth = 6; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; x.beginPath(); x.moveTo(64 + Math.cos(a) * 48, 64 + Math.sin(a) * 48); x.lineTo(64 + Math.cos(a) * 58, 64 + Math.sin(a) * 58); x.stroke() } }) }), 0, .4, .68, false), hand = new T.Group(); hand.position.set(0, .4, .7); g.add(hand); mesh(hand, new T.BoxGeometry(.05, .24, .02), mat(0x1a0a08, .3), 0, .1, 0, false);
  mesh(g, new T.TubeGeometry(new T.CatmullRomCurve3([V(.2, .95, 0), V(.38, 1.25, 0), V(.62, 1.3, 0)]), 14, .04, 7), mat(0xe8c890)); const tip = mesh(g, ball(.09, 12), glow(0xffb040, 4), .64, 1.31, 0, false), fire = halo(g, 0xff7a1a, 1.5, 1, .64, 1.31, 0); return { g, hand, tip, fire, face };
}
BUILD.bomb = (s, g0) => {
  s.scene.background = new T.Color(0x240512); bokeh(s, 70, 18, 9, -7.5, 2.4); const sun = lights(s, 6, [3, 9, 6], 1.7, 0xffd9b0, 0x4a1030, .8); s.dotSize = .26; const fl = mesh(s.scene, new T.CylinderGeometry(4.5, 4.6, .3, 70), [wood(0xb57068), new T.MeshPhysicalMaterial({ roughness: .9, normalMap: tx('velvet_n', 7), normalScale: n2(.8), sheen: 1, sheenColor: new T.Color(0x6a8f78), sheenRoughness: .5, map: drawTex(512, 512, x => { const g = x.createRadialGradient(256, 256, 20, 256, 256, 256); g.addColorStop(0, '#1a8a55'); g.addColorStop(1, '#04351f'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.strokeStyle = '#ffd56b'; x.lineCap = 'round'; x.lineWidth = 5; x.beginPath(); x.arc(256, 256, 236, 0, 7); x.stroke(); flake(x, 256, 256, 120) }) }), mat(0x6a0d1e)], 0, -.15); fl.castShadow = false; mesh(s.scene, new T.TorusGeometry(4.55, .1, 10, 90), gold(), 0, 0).rotation.x = Math.PI / 2; bulbs(s, s.scene, Array.from({ length: 54 }, (_, i) => [Math.cos(i / 54 * 6.283) * 4.62, -.12, Math.sin(i / 54 * 6.283) * 4.62]), .07, 3.6);
  bigTree(s, s.scene, -4.1, -4.2, 1.15, -.2); bigTree(s, s.scene, 4.2, -4.3, 1.1, -.2); garland(s, s.scene, swag(-6, 6, 5.2, -4.6, 4, .6, 60), .2); gifts(s.scene, [[-2.7, -4, .7, 1, .3], [2.8, -4, .7, 2, -.3], [0, -4.6, .8, 3, .1]]);
  const seat = (g, me, i) => { const o = g.seats.filter(x => x !== me), n = o.length; if (i === me) return V(0, 0, 3.05); const at = g.seats.indexOf(me), k = at < 0 ? o.indexOf(i) : (g.seats.indexOf(i) - at + g.seats.length) % g.seats.length - 1, a = n > 3 ? .1 + (Math.PI - .2) * k / (n - 1) : Math.PI * (k + 1) / (n + 1); return V(-Math.cos(a) * 3, 0, -Math.sin(a) * 2.3 + (n > 3 ? .2 : .6)) };
  const who = {}, bm = bombGift(s, s.scene), hotL = lamp(s.scene, 0xff5a1a, 6, 7, 0, 3, 0), ring = mesh(s.scene, new T.TorusGeometry(.8, .07, 8, 44), glow(0xffc13a, 2), 0, .04, 0, false); ring.rotation.x = Math.PI / 2; bm.g.scale.setScalar(.82);
  let g = g0, first = true, passN = -1, boomN = 0, at = V(0, 0, 0), shake = 0, hidden = false, won = false; const over = i => who[i].p.clone().setY(who[i].h);
  return {
    fit(a) { s.cam.fov = a < 1 ? 50 : a < 1.3 ? 45 : 38 },
    set(a, { me, players, esc }) {
      g = a; for (const i of g.seats) { if (!who[i]) { const p = seat(g, me, i), o = new T.Group(), m = folk(o, i), k = g.seats.length > 4 ? .56 : i === me ? .56 : .88; o.scale.setScalar(k); o.position.copy(p); o.rotation.y = i === me ? .35 : Math.atan2(-p.x * .5, 6); s.scene.add(o); who[i] = { o, m, p, h: 3.05 * k + .12 } } label(s, 'p' + i, `<b>${esc(players[i].name)}${g.hit[i] ? ' 💥' + g.hit[i] : ''}</b>`, who[i].p.clone().add(V(0, i === me ? -.05 : -.1, i === me ? .6 : .95)), g.turn === i ? 'turn' : '') }
      if (first) { at = over(g.turn); boomN = g.booms; hidden = g.ph !== 'bomb'; passN = g.passes }
      if (g.ph === 'bomb' && hidden && !first) { hidden = false; for (const i of g.seats) who[i].m.material.color.set(0xffffff); at = over(g.turn); s.go(.6, k => { bm.g.scale.setScalar(Math.max(.01, k * .82)); at.y = who[g.turn].h + (1 - k) * 3 }, 0, BACK) }
      if (g.passes !== passN) { passN = g.passes; const p = at.clone(), q = over(g.turn); s.run = (s.run || 0) + 1; const run = s.run; s.go(.36, k => { if (s.run !== run) return; at.lerpVectors(p, q, k); at.y += Math.sin(k * Math.PI) * 1.5; bm.g.rotation.z = Math.sin(k * Math.PI) * 1.2 }, 0, LIN, () => fountain(s, q.x, q.y, q.z, 14, 0xffc13a, 2.4)) }
      if (g.booms > boomN && g.ph !== 'bomb') { boomN = g.booms; hidden = true; const w = who[g.turn], p = over(g.turn); shake = 1; firework(s, p.x, p.y, p.z, 0xff7a1a, 1.5); firework(s, p.x, p.y + .3, p.z, 0xffe08a, 1); fountain(s, p.x, p.y, p.z, 170, 0xff5a1a, 8); burst(s, p, 46, [0xe8142c, 0xffb52e, 0x1fb75a], 'paper', 7, 1.3); burst(s, p, 16, [0x2a2a30, 0x44444c], 'coal', 6); for (let i = 0; i < 40; i++) spark(s, p.x, p.y, p.z, 0x8a8a9a, rnd(-1.4, 1.4), rnd(.4, 2.2), rnd(-1, 1), rnd(1.4, 2.8), -.5, 1, .3); pop(s, '펑!', 'red', 6, V(p.x * .4, 3.4, 2), 1.3, 220); w.m.material.color.set(0x2c2430); s.go(1, k => { w.o.position.y = Math.sin(k * Math.PI) * 1.9; w.m.rotation.y = k * 12.566 }, .05, LIN, () => { w.o.position.y = 0; w.m.rotation.y = 0 }) }
      if (g.ph === 'result' && !won) { won = true; hidden = true; for (const i of g.seats) who[i].m.material.color.set(0xffffff); party(s, 10, [-4, 4, 3, 4.6, -4, -2], .7, .3); burst(s, V(0, 1.6, 0), 60, PARTY, 'paper', 7) }
      first = false;
    },
    tick(dt, t) {
      const h = g.heat || 0, on = g.ph === 'bomb'; shake = Math.max(0, shake - dt * 1.1); s.cam.position.set(Math.sin(t * .4) * .3 + Math.sin(t * 61) * .22 * shake, 7.9 + Math.sin(t * 47) * .2 * shake, 7.3); s.cam.lookAt(0, .95, .1); bm.g.visible = on; ring.visible = on; const sp = [5, 8, 13, 24][h], w = Math.sin(t * sp), W0 = who[g.turn];
      if (on) { bm.g.position.copy(at); bm.g.position.x += Math.sin(t * 40) * .018 * h; const k = .82 * (1 + Math.max(0, w) * .045 * (h + 1)); if (!s.anims.length) { bm.g.scale.setScalar(k); bm.g.rotation.z = Math.sin(t * 30) * .03 * h } bm.g.rotation.y = Math.sin(t * .9) * .4; bm.hand.rotation.z = -t * (1 + h * 2); bm.fire.scale.setScalar(1.3 + Math.sin(t * 25) * .25 + h * .3); ring.position.set(W0.p.x, .04, W0.p.z); ring.scale.setScalar(1 + w * .08); ring.material.color.copy(hot([0xffc13a, 0xff9a1a, 0xff5a1a, 0xff1a1a][h], 2.2)); if (dt) for (let i = 0; i < 1 + h; i++) spark(s, at.x + .5, at.y + 1.08, at.z, 0xffb040, rnd(-1, 1), rnd(.4, 2), rnd(-.6, .9), rnd(.2, .6), 4, .5, 3) }
      hotL.position.set(at.x, at.y + .8, at.z + 1); hotL.intensity = on ? 5 + h * 5 * (1 + w * .6) : shake * 60; sun.intensity = 1.7 - (on ? h * .28 : 0);
      for (const i of g.seats) { const q = who[i]; q.m.position.y = won ? Math.abs(Math.sin(t * 4.5 + i)) * .5 : on && g.turn === i ? Math.abs(Math.sin(t * (6 + h * 3))) * .16 : 0; q.m.rotation.z = on && g.turn === i ? Math.sin(t * (9 + h * 6)) * .05 : Math.sin(t * 1.6 + i) * .03 }
    }
  };
};

/* ---------- 산타 룰렛 ---------- */
const WT = { jack: ['대박', '#f2c865', '#b87a1c', '#5a0c18'], pay: ['나눠주기', '#4a2a78', '#2a1248', '#f6e6c0'], mis: ['미션', '#1f4f8f', '#0c2a55', '#f6ecd4'], get: ['선물받기', '#14704a', '#073f28', '#f6ecd4'], in: ['칩 내기', '#a8501f', '#642808', '#f9e9c8'], half: ['절반', '#a81a34', '#620a1a', '#f9e9c8'], again: ['한번더', '#f6e8c8', '#cfae72', '#7c0b19'], x: ['꽝', '#34343f', '#17171f', '#cfc6b4'] };
const wheelTex = W12 => drawTex(1024, 1024, (x, w) => {
  x.translate(512, 512); W12.forEach((k, i) => { const [t, a, b, c] = WT[k], m = i * Math.PI / 6 - Math.PI / 2, g = x.createRadialGradient(0, 0, 90, 0, 0, 505); g.addColorStop(0, b); g.addColorStop(.75, a); g.addColorStop(1, b); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 508, m - Math.PI / 12, m + Math.PI / 12); x.fill(); x.strokeStyle = '#ffe08a'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(m - Math.PI / 12) * 508, Math.sin(m - Math.PI / 12) * 508); x.stroke();
    x.save(); x.rotate(m + Math.PI / 2); x.textAlign = 'center'; x.textBaseline = 'middle'; const L = [...t.replace(' ', '')], z = L.length < 3 ? 104 : L.length < 4 ? 80 : 66; x.font = `900 ${z}px ${FONT}`; x.lineJoin = 'round'; L.forEach((ch, j) => { const y = -440 + j * z * 1.02; x.strokeStyle = c === '#7a0a1c' || c === '#a80f22' ? '#fff6cf' : '#1a0414cc'; x.lineWidth = 9; x.strokeText(ch, 0, y); x.fillStyle = c; x.fillText(ch, 0, y) }); x.restore() });
  x.strokeStyle = '#ffe08a'; x.lineWidth = 12; x.beginPath(); x.arc(0, 0, 500, 0, 7); x.stroke();
});
function wheelModel(s, p, W12, R0) {
  const g = new T.Group(); p.add(g); const w = new T.Group(); g.add(w); mesh(w, new T.CircleGeometry(R0, 80), new T.MeshStandardMaterial({ map: wheelTex(W12), roughness: .35, metalness: .1, emissive: 0xffffff, emissiveIntensity: .16 }), 0, 0, .06, false); w.children[0].material.emissiveMap = w.children[0].material.map; mesh(w, new T.CylinderGeometry(R0, R0, .1, 60), mat(0x5a1c10), 0, 0, 0).rotation.x = Math.PI / 2;
  inst(w, ball(.065 * R0 / 2.3, 12), gold(.15), W12.map((_, i) => { const a = (i + .5) * Math.PI / 6; return { p: [Math.sin(a) * R0 * .97, Math.cos(a) * R0 * .97, .13] } })); mesh(w, new T.CylinderGeometry(R0 * .2, R0 * .23, .22, 40), gold(), 0, 0, .12).rotation.x = Math.PI / 2; mesh(w, starGeo(R0 * .15, .1), mat(0xe8142c, .2, { metalness: .4, emissive: 0xc0101c, emissiveIntensity: .5 }), 0, 0, .3);
  mesh(g, new T.TorusGeometry(R0 * 1.06, R0 * .075, 16, 90), mat(0xb00f26, .18, { metalness: .35 })); for (const r of [.985, 1.135]) mesh(g, new T.TorusGeometry(R0 * r, R0 * .018, 8, 90), gold(), 0, 0, .06); bulbs(s, g, Array.from({ length: 36 }, (_, i) => [Math.cos(i / 36 * 6.283) * R0 * 1.06, Math.sin(i / 36 * 6.283) * R0 * 1.06, R0 * .085]), R0 * .032, 4, [0xffd070, 0xffffff, 0xff5a4a]); return { g, w };
}
BUILD.wheel = (s, g0, ctx0) => {
  s.scene.background = new T.Color(0x1c040c); lights(s, 5, [3, 8, 7], 1.9, 0xffd9b0, 0x4a1020, .9); s.dotSize = .24; const R0 = 2.15, CY = 2.75, SEG = Math.PI / 6;
  const cg = new T.PlaneGeometry(18, 10, 170, 1), cp = cg.attributes.position; for (let i = 0; i < cp.count; i++) { const x = cp.getX(i); cp.setZ(i, Math.sin(x * 5.2) * .22 + Math.sin(x * 2.1) * .12) } cg.computeVertexNormals(); mesh(s.scene, cg, velvet(0x3a1a8a, 9, 5, { side: T.DoubleSide, emissive: 0x0c032a }), 0, 3.5, -3).castShadow = false; garland(s, s.scene, swag(-6, 6, 6.1, -1.9, 4, .5, 70), .2); const fl = mesh(s.scene, new T.CylinderGeometry(6, 6, .3, 70), wood(0xc98a78, 5), 0, -.15); fl.castShadow = false;
  const ry = rays(s, s.scene, 0xffb84a, 11, .3, 0, CY, -2.2), { g: wg, w } = wheelModel(s, s.scene, ctx0.wheel, R0); wg.position.set(0, CY, 0); for (const q of [-1, 1]) { const l = mesh(s.scene, new T.CylinderGeometry(.13, .13, 3.2, 16), candy(6), q * .95, 1.3, -.35); l.rotation.z = q * .42 } mesh(s.scene, rbox(3.6, .3, 1.1, .1), gold(.3), 0, .12, -.2);
  const ptr = new T.Group(); ptr.position.set(0, CY + R0 * 1.16, .3); s.scene.add(ptr); const pc = mesh(ptr, new T.ConeGeometry(.24, .72, 4), mat(0xff2a3c, .15, { metalness: .4, emissive: 0xd0101c, emissiveIntensity: .7 }), 0, -.3); pc.rotation.x = Math.PI; mesh(ptr, ball(.2), gold(), 0, .06); halo(ptr, 0xffc13a, 1.4, .6, 0, 0, .1);
  const n = santa(s.scene), d = deer(s.scene, 0x0f7a45, true, 0xb06c38, 0, true); n.scale.setScalar(.74); n.position.set(-2.35, 0, 1.5); n.rotation.y = .45; d.scale.setScalar(.6); d.position.set(2.45, 0, 1.4); d.rotation.y = -2.1; gifts(s.scene, [[-1.25, 1.7, .5, 1, .3], [1.3, 1.8, .46, 2, -.4], [-3.2, .5, .6, 3, .2], [3.3, .4, .62, 0, -.2]]);
  const wedge = mesh(wg, new T.CircleGeometry(R0 * .97, 14, Math.PI / 2 - SEG / 2, SEG), new T.MeshBasicMaterial(add({ color: hot(0xfff0b0, .55) })), 0, 0, .2, false); wedge.visible = false; let g = g0, ctx = ctx0, a0 = 0, a1 = 0, spinN = 0, key = '', peg = 0, kick = 0, first = true, won = false, zoom = 0;
  return {
    fit(a) { s.cam.fov = 2 * Math.atan(Math.max(6.1 / a, 6.3) / 2 / 9.6) * 180 / Math.PI },
    set(a, b) {
      g = a; ctx = b; if (g.spins !== spinN) { spinN = g.spins; a0 = w.rotation.z % 6.2832; const to = (g.res + g.off) * SEG; a1 = to + Math.ceil((a0 + 34 - to) / 6.2832) * 6.2832; if (first && g.st !== 'spin') a0 = a1 }
      const k = g.spins + g.st; if (k !== key) {
        key = k; const r = ctx.wheel[g.res], at = V(0, CY, 1); if (!first && g.ph !== 'result') {
          if (g.st === 'mission') { pop(s, '미션!', 'white', 4.6, V(0, CY + .2, 1.6), 1.5, 180); fountain(s, 0, CY, 1, 110, 0x5ab8ff, 6) }
          if (g.st === 'show') { const up = g.d > 0; if (r !== 'again') pop(s, g.d ? (up ? '+' : '') + g.d : r === 'x' ? '꽝' : '0', up ? 'gold' : g.d < 0 ? 'red' : 'white', 5, V(0, CY + .2, 1.6), 1.7, 200); else pop(s, '한번더!', 'gold', 5, V(0, CY + .2, 1.6), 1.7, 150); if (up) { burst(s, at, r === 'jack' ? 60 : 16 + g.d * 2, [], 'coin', 7); burst(s, at, r === 'jack' ? 90 : 30, PARTY, 'paper', 6); fountain(s, 0, CY, .8, r === 'jack' ? 220 : 90, 0xffc13a, 7); if (r === 'jack') party(s, 12, [-3, 3, 2.5, 5, -1.6, -1], .7, .22) } else fountain(s, 0, CY, .8, 40, g.d < 0 ? 0xff4a1a : 0x9ab4ff, 4) }
        }
      }
      if (g.ph === 'result' && !won) { won = true; party(s, 12, [-3, 3, 2.5, 5, -1.6, -1], .7, .3); burst(s, V(0, 4, 1), 80, PARTY, 'paper', 5); burst(s, V(0, 4, 1), 30, [], 'coin', 5) } first = false;
    },
    tick(dt, t) {
      const on = s.busy = g.st === 'spin' && g.ph !== 'result', q = on ? Math.min(1, Math.max(0, ctx.elapsed(5600) / 5.15)) : 1, e = 1 - (1 - q) ** 3.4, z = spinN ? a0 + (a1 - a0) * e : Math.sin(t * .4) * .1; w.rotation.z = z; const p = Math.floor(z / SEG + .5); if (p !== peg) { peg = p; if (on) { kick = 1; if (ctx.tick) ctx.tick() } } kick = Math.max(0, kick - dt * 9); ptr.rotation.z = -kick * .4;
      wedge.visible = !!spinN && (!on || q >= 1) && g.st !== 'ready'; wedge.rotation.z = g.off * SEG; wedge.material.opacity = .5 + Math.sin(t * 9) * .5; ry.material.color.copy(hot(0xffb84a, on ? .2 + e * .4 : .3)); const zt = on && q > .45 && q < 1 ? 1 : 0; zoom += (zt - zoom) * Math.min(1, s.real * 1.6); s.cam.position.set(Math.sin(t * .4) * .3 * (1 - zoom), 2.9 + zoom * 1.1, 9.6 - zoom * 3.2); s.cam.lookAt(0, 2.72 + zoom * 1, 0);
      if (on && dt) for (let i = 0; i < 2; i++) { const r = rnd(0, 6.283), v = (1 - q) * 3; spark(s, Math.cos(r) * R0 * 1.1, CY + Math.sin(r) * R0 * 1.1, .2, any([0xffc13a, 0xff5a4a, 0xffffff]), -Math.sin(r) * v, Math.cos(r) * v, .3, .7, .6, .6, 2.2) }
      n.position.y = Math.abs(Math.sin(t * 2.4)) * (on ? .16 : .05); n.userData.arms[1].rotation.z = 1.7 + Math.sin(t * (on ? 9 : 3)) * .35; d.userData.head.rotation.z = Math.sin(t * (on ? 5 : 1.4)) * .14; d.userData.b.position.y = on ? Math.abs(Math.sin(t * 5)) * .12 : 0
    }
  };
};

/* ---------- 시상식과 새 게임이 함께 쓰는 소품 ---------- */
function curtain(s, c, e, z = -3) { const g = new T.PlaneGeometry(20, 12, 180, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 5.2) * .22 + Math.sin(x * 2.1) * .12) } g.computeVertexNormals(); mesh(s.scene, g, velvet(c, 11, 6, { side: T.DoubleSide, emissive: e, emissiveIntensity: .6 }), 0, 4.4, z).castShadow = false }
function trophy(p, k = 1) {
  const g = new T.Group(); g.scale.setScalar(k); p.add(g); const m = Object.assign(gold(.13), { side: T.DoubleSide }), pts = [[0, 0], [.5, 0], [.52, .09], [.34, .17], [.13, .28], [.1, .6], [.2, .72], [.46, .9], [.62, 1.25], [.68, 1.7], [.73, 1.75], [.66, 1.73], [.57, 1.3], [.4, .98], [0, .88]].map(a => new T.Vector2(...a));
  mesh(g, new T.LatheGeometry(pts, 48), m, 0, .3); mesh(g, rbox(1.15, .3, 1.15, .06), mat(0x7a0f22, .2), 0, .15); mesh(g, rbox(.62, .13, .04, .02), gold(), 0, .15, .59);
  for (const q of [-1, 1]) { const h = mesh(g, new T.TorusGeometry(.33, .06, 10, 34), gold(.15), q * .72, 1.62, 0); h.scale.set(.85, 1.1, 1) } mesh(g, starGeo(.27, .08), mat(0xe8142c, .15, { metalness: .4, emissive: 0xc0101c, emissiveIntensity: .7 }), 0, 1.62, .67); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; mesh(g, ball(.045, 10), glow([0xff2a3c, 0x3aa0ff, 0xffffff][i % 3], 1.8), Math.cos(a) * .71, 2.04, Math.sin(a) * .71, false) } return g;
}
function crown(p, k) { const g = prize(p, '1'); g.scale.setScalar(k); return g }
function roundTable(s, a, b) { // 자수 놓은 둥근 상
  const f = mesh(s.scene, new T.CylinderGeometry(4.5, 4.6, .3, 70), [wood(0xb57068), new T.MeshPhysicalMaterial({ roughness: .9, normalMap: tx('velvet_n', 7), normalScale: n2(.8), sheen: 1, sheenColor: new T.Color(0x6a8f78), sheenRoughness: .5, map: drawTex(512, 512, x => { const g = x.createRadialGradient(256, 256, 20, 256, 256, 256); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.strokeStyle = '#ffd56b'; x.lineCap = 'round'; x.lineWidth = 5; x.beginPath(); x.arc(256, 256, 236, 0, 7); x.stroke(); flake(x, 256, 256, 120); x.lineWidth = 3; for (let i = 0; i < 12; i++) flake(x, 256 + Math.cos(i * .5236) * 190, 256 + Math.sin(i * .5236) * 190, 18) }) }), mat(0x6a0d1e)], 0, -.15); f.castShadow = false;
  mesh(s.scene, new T.TorusGeometry(4.55, .1, 10, 90), gold(), 0, 0).rotation.x = Math.PI / 2; bulbs(s, s.scene, Array.from({ length: 54 }, (_, i) => [Math.cos(i / 54 * 6.283) * 4.62, -.12, Math.sin(i / 54 * 6.283) * 4.62]), .07, 3.6);
}
function around(g, me, i, z = 2.55) { const o = g.seats.filter(x => x !== me), n = o.length; if (i === me) return V(0, 0, z); const at = g.seats.indexOf(me), k = at < 0 ? o.indexOf(i) : (g.seats.indexOf(i) - at + g.seats.length) % g.seats.length - 1, a = n > 3 ? .1 + (Math.PI - .2) * k / (n - 1) : Math.PI * (k + 1) / (n + 1); return V(-Math.cos(a) * 3, 0, -Math.sin(a) * 2.3 + (n > 3 ? .2 : .6)) }
const aim = (b, x, y0 = 0) => Math.asin(Math.max(-.9, Math.min(.9, (x - b.position.x) / (b.position.y - y0))));

/* ---------- 마지막 시상식 ---------- */
BUILD.award = (s, g0, ctx0) => {
  s.scene.background = new T.Color(0x14041a); const sun = lights(s, 7, [3, 9, 8], 1.7, 0xffd9b0, 0x4a1030, .75); s.dotSize = .28; curtain(s, 0xa00d28, 0x34040f, -3.7); garland(s, s.scene, swag(-7, 7, 7.5, -2.6, 4, .7, 80), .24);
  const fl = mesh(s.scene, new T.CylinderGeometry(7.4, 7.4, .3, 80), wood(0xc98a78, 5), 0, -.15); fl.castShadow = false; mesh(s.scene, new T.BoxGeometry(2.5, .03, 8), velvet(0xc50f27, 2, 6), 0, .01, 3.4).castShadow = false; for (const q of [-1.2, 1.2]) mesh(s.scene, new T.BoxGeometry(.07, .035, 8), gold(.3), q, .015, 3.4).castShadow = false;
  bigTree(s, s.scene, -4.9, -1.7, 1.35); bigTree(s, s.scene, 4.9, -1.7, 1.35); gifts(s.scene, [[-3.9, -.9, .7, 1, .3], [3.9, -.9, .7, 2, -.3], [-5.3, -.1, .6, 3, .1], [5.3, -.1, .6, 4, .4]]);
  const pod = new T.Group(); s.scene.add(pod); mesh(pod, new T.CylinderGeometry(1.55, 1.75, .6, 60), mat(0x8a0d1f, .25), 0, .3); mesh(pod, new T.CylinderGeometry(1.4, 1.4, .06, 60), gold(.25), 0, .62); for (const [r, y] of [[1.56, .58], [1.77, .04]]) mesh(pod, new T.TorusGeometry(r, .055, 10, 70), gold(), 0, y).rotation.x = Math.PI / 2; bulbs(s, pod, Array.from({ length: 30 }, (_, i) => [Math.cos(i / 30 * 6.283) * 1.7, .32, Math.sin(i / 30 * 6.283) * 1.7]), .07, 4, [0xffd070, 0xffffff, 0xff5a4a]);
  const steps = [[0, 1.5], [-1.95, .95], [1.95, .6]].map(([x, h], i) => { const g = new T.Group(); g.position.set(x, -2.6, 0); s.scene.add(g); mesh(g, rbox(1.85, h, 1.7, .07), mat([0xc50f27, 0x1f5fd0, 0x12803f][i], .22), 0, h / 2); mesh(g, rbox(1.95, .1, 1.8, .04), gold(.2), 0, h); const t = sprite(g, String(i + 1), 'gold', 1.5, 200); t.position.set(0, h * .5, .95); g.visible = false; return { g, h, x } });
  const ry = rays(s, s.scene, 0xffb84a, 13, .28, 0, 2.7, -3), bs = [-4.8, -1.8, 1.8, 4.8].map((x, i) => beam(s.scene, [0xffd98a, 0xff9ab0, 0x9ac8ff, 0xffd98a][i], 1.35, 9.4, .2, x, 8.4, -.6)), spot = lamp(s.scene, 0xffd98a, 0, 9, 0, 4.6, 2.6), cup = trophy(s.scene, 1.25); cup.position.y = .62; const cupH = halo(cup, 0xffc13a, 5, .4, 0, 1.5, -.3);
  const ids = g0.seats, n = ids.length, who = {}, crowns = []; let g = g0, key = '', first = true, title = null, zoom = 0;
  const side = i => { const j = ids.indexOf(i), q = j % 2 ? 1 : -1, r = j >> 1; return [V(q * (2.35 + r * 1.02), 0, .1 + r * .55), .6] };
  for (const i of ids) { const o = new T.Group(), m = folk(o, i), [p, k] = side(i); o.position.copy(p); o.scale.setScalar(k); s.scene.add(o); who[i] = { o, m, joy: 0, k } }
  const go = (i, p, k, delay = 0, up = 1.6) => { const w = who[i], a = w.o.position.clone(), k0 = w.o.scale.x, run = w.run = (w.run || 0) + 1; w.k = k; if (a.distanceTo(p) < .02 && Math.abs(k - k0) < .01) return; s.go(.75, t => { if (w.run !== run) return; w.o.position.lerpVectors(a, p, t); w.o.position.y += Math.sin(t * Math.PI) * up; w.o.scale.setScalar(k0 + (k - k0) * t); w.m.rotation.y = (1 - t) * 6.283 }, delay) };
  const name = (txt, w = 5.4, size = txt.length > 3 ? 118 : 165) => { if (title) { s.scene.remove(title); title.material.map.dispose(); title.material.dispose() } title = sprite(s.scene, txt, 'gold', w, size); title.position.set(0, 5.95, .6); title.material.color.set(0xe2e2e2); const o = title; s.go(.4, k => o.scale.set(w * k + .01, w / 2 * k + .01, 1), 0, BACK) };
  const hats = list => { crowns.splice(0).forEach(c => { free(c); c.removeFromParent() }); list.forEach(([i, p, k], j) => { const c = crown(s.scene, .62 * k + .1), y = p.y + 3.1 * k + .35; c.position.set(p.x, 9, p.z); s.go(.7, q => c.position.y = y + (1 - q) * 5, .7 + j * .1, k2 => { const m = 1 - k2; return 1 - Math.abs(Math.cos(k2 * 4.7)) * m }); crowns.push(c) }) };
  return {
    fit(a) { const half = n > 4 ? 5.1 : n > 2 ? 4.5 : 3.5; s.cam.fov = 2 * Math.atan(Math.max(half * 2 / a, 7.9) / 2 / 11) * 180 / Math.PI },
    set(a, { esc, players }) {
      g = a; const k = g.st + g.at; if (k === key) return; key = k; for (const i of ids) { drop(s, 'p' + i); who[i].joy = 0 }
      if (g.st === 'intro') { name('시상식', 6, 180); if (!first) return; s.after(.6, () => { fountain(s, 0, 2.4, 0, 130, 0xffc13a, 7); party(s, 6, [-4, 4, 4.5, 7, -2.6, -2], .7, .4) }) }
      if (g.st === 'drum') { cup.visible = false; hats([]); for (const i of ids) go(i, ...side(i)); name(g.now.n) }
      if (g.st === 'show') {
        cup.visible = false; const w = g.now.who, m = w.length, K = m > 2 ? .62 : m > 1 ? .72 : .98; if (first) name(g.now.n); const at = w.map((_, j) => V((j - (m - 1) / 2) * (m > 2 ? 1.05 : 1.45), .65, 0)); w.forEach((i, j) => { go(i, at[j], K, j * .08, 2.6); who[i].joy = 1; label(s, 'p' + i, `<b>${esc(players[i].name)}</b>`, V(at[j].x, .1, 1.7), 'win') }); hats(w.map((i, j) => [i, at[j], K])); for (const i of ids) if (!w.includes(i)) { go(i, ...side(i)); who[i].joy = .35 }
        const big = g.now.k === 'champ'; s.after(.75, () => { burst(s, V(0, 3.4, -1.6), big ? 130 : 70, PARTY, 'paper', 6, 1.2); burst(s, V(0, 3, -1.6), big ? 60 : 24, [], 'coin', 7, 1.1); for (const x of [-2.6, 2.6]) fountain(s, x, .2, .6, big ? 170 : 80, 0xffc13a, 9); party(s, big ? 16 : 7, [-4.2, 4.2, 4, 7, -2.8, -2], big ? .9 : .7, .28) });
      }
      if (g.st === 'end') {
        cup.visible = false; name('메리 크리스마스', 7.4, 70); const list = []; s.go(.8, q => pod.position.y = -q * 1.2, 0, EASE, () => pod.visible = false); steps.forEach((t, j) => { if (j >= n) return; t.g.visible = true; s.go(.9, q => t.g.position.y = -2.6 * (1 - q), .1 + j * .12) });
        g.rank.forEach((i, j) => { if (j < 3) { const t = steps[j], p = V(t.x, t.h + .05, 0), K = [.86, .72, .66][j]; go(i, p, K, .55 + j * .12, 2.4); who[i].joy = [1, .7, .5][j]; label(s, 'p' + i, `<b>${esc(players[i].name)}</b>`, V(t.x, .05, 1.5), j ? '' : 'win'); if (!j) list.push([i, p, K]) } else { const x = (j % 2 ? -1 : 1) * (j > 4 ? 2.1 : 3.4); go(i, V(j > 4 ? 0 : x, 0, j > 4 ? 2.2 : 1.5), .52, .5, 1.4); who[i].joy = .5; label(s, 'p' + i, `<b>${esc(players[i].name)}</b>`, V(j > 4 ? 0 : x, -.1, j > 4 ? 3 : 2.3)) } }); hats(list);
        s.after(1.1, () => { for (const x of [-3, 0, 3]) fountain(s, x, .3, .8, 120, 0xffc13a, 9); burst(s, V(0, 5, -1.6), 120, PARTY, 'paper', 4, 1.2); burst(s, V(0, 4, -1.6), 50, [], 'coin', 6); party(s, 60, [-4.4, 4.4, 4, 7.4, -2.8, -2], .85, .55) });
      } first = false;
    },
    tick(dt, t) {
      const d = s.busy = g.st === 'drum', sh = g.st === 'show'; bs.forEach((b, i) => { const to = sh ? aim(b, 0, .6) : d ? Math.sin(t * 5.5 + i * 1.7) * .6 : Math.sin(t * .8 + i * 1.5) * .32; b.rotation.z += (to - b.rotation.z) * Math.min(1, s.real * (d ? 9 : 5)) }); ry.material.color.copy(hot(0xffb84a, d ? .12 + Math.sin(t * 22) * .05 : sh ? .55 : .3)); spot.intensity += ((sh ? 20 : d ? 4 : 11) - spot.intensity) * Math.min(1, s.real * 5); sun.intensity = d ? .65 : 1.7;
      cup.rotation.y = t * .9; cup.position.y = .72 + Math.sin(t * 1.8) * .08; for (const c of crowns) c.rotation.y = t * 1.6; if (title) title.position.y = 5.95 + Math.sin(t * 2) * .06 + (d ? Math.sin(t * 40) * .03 : 0);
      if (d && dt) for (let i = 0; i < 3; i++) { const a = rnd(0, 6.283); spark(s, Math.cos(a) * 1.5, .7, Math.sin(a) * 1.5, any([0xffc13a, 0xffffff]), 0, rnd(1.4, 4.5), 0, rnd(.5, 1), .6, .4, 2.4) }
      for (const i of ids) { const w = who[i]; w.m.position.y = Math.abs(Math.sin(t * (w.joy > .9 ? 5 : 6.5) + i * 1.3)) * w.joy * .55 + (d ? Math.abs(Math.sin(t * 9 + i)) * .06 : 0); w.m.rotation.z = Math.sin(t * 2 + i) * .04 }
      zoom += ((d ? 1 : sh ? .6 : 0) - zoom) * Math.min(1, s.real * 1.4); s.cam.position.set(Math.sin(t * .35) * .5, 3.5, 11 - zoom * .6); s.cam.lookAt(0, 3.15 - zoom * .05, 0)
    }
  };
};

/* ---------- 인디언 포커 ---------- */
const numTex = n => drawTex(320, 524, (x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h), top = n === 10; g.addColorStop(0, top ? '#ffe9a0' : '#fffdf4'); g.addColorStop(1, top ? '#f3b02e' : '#ffe6bd'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = '#b3122a'; x.lineWidth = 12; x.strokeRect(17, 17, w - 34, h - 34); x.lineWidth = 3; x.strokeRect(31, 31, w - 62, h - 62); x.lineCap = 'round'; x.strokeStyle = '#1f8a55'; x.lineWidth = 6; for (const [a, b] of [[72, 78], [w - 72, 78], [72, h - 78], [w - 72, h - 78]]) flake(x, a, b, 30);
  x.font = `900 ${top ? 270 : 330}px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.strokeStyle = '#4a0a14'; x.lineWidth = 16; x.strokeText(n, w / 2, h / 2 + 12); x.fillStyle = n > 7 ? '#e0142e' : n > 4 ? '#1f8a55' : '#1f5fd0'; x.fillText(n, w / 2, h / 2 + 12);
}, 'ind' + n);
BUILD.indian = (s, g0, ctx0) => {
  s.scene.background = new T.Color(0x1a0616); bokeh(s, 70, 19, 10, -7.5, 2.6); lights(s, 6, [3, 9, 6], 1.7, 0xffd9b0, 0x4a1030, .85); s.dotSize = .26; roundTable(s, '#3a3ab0', '#120a4a'); bigTree(s, s.scene, -4.2, -4.6, 1.2, -.2); bigTree(s, s.scene, 4.3, -4.7, 1.15, -.2); garland(s, s.scene, swag(-6, 6, 5.9, -4.8, 4, .6, 60), .2); gifts(s.scene, [[-2.7, -4.5, .7, 1, .3], [2.8, -4.5, .7, 2, -.3], [0, -5, .8, 3, .1]]);
  const N = g0.seats.length, who = {}, chips = [], putWas = {}, spot = lamp(s.scene, 0xffd36b, 0, 6, 0, 3, 0), ring = mesh(s.scene, new T.TorusGeometry(.85, .07, 8, 44), glow(0xffc13a, 2), 0, .05, 0, false); ring.rotation.x = Math.PI / 2; let g = g0, won = false, first = true;
  const pile = k => { const st = Math.floor(k / 8), a = st * 2.4, r = st ? .55 : 0; return V(Math.cos(a) * r + (k * 7 % 5 - 2) * .014, .06 + k % 8 * .088, .25 + Math.sin(a) * r) };
  return {
    fit(a) { s.cam.fov = a < .95 ? 50 : a < 1.2 ? 45 : 39 },
    set(a, { me, players, esc }) {
      g = a; const end = g.ph === 'result';
      for (const i of g.seats) {
        let w = who[i]; if (!w) { const p = around(g, me, i, 3.1), K = N > 4 ? .5 : i === me ? .5 : .72, o = new T.Group(), m = folk(o, i), c = newCard(), cg = new T.Group(); o.scale.setScalar(K); o.position.copy(p); o.rotation.y = i === me ? .3 : Math.atan2(-p.x * .5, 6); s.scene.add(o, cg); cg.add(c); cg.rotation.x = -.55; cg.scale.setScalar(N > 4 ? .72 : i === me ? .62 : .92); c.rotation.y = g.cards[i] ? 0 : Math.PI; w = who[i] = { p, o, m, c, cg, y: 3.05 * K + (i === me ? .5 : .82), open: !!g.cards[i], q: null }; cg.position.set(p.x, w.y, p.z); if (!g.cards[i]) { w.q = sprite(cg, '?', 'gold', 1.7, 200); w.q.position.z = .3 } if (first && !end) { s.go(.5, t => { cg.position.set(p.x * t, w.y + (1 - t) * 3, p.z * t); cg.rotation.z = (1 - t) * 5 }, .15 + g.seats.indexOf(i) * .16) } }
        const n = g.cards[i], u = w.c.userData; if (n && u.n !== n) { u.n = n; u.front.material.map = numTex(n); u.front.material.needsUpdate = true }
        if (n && !w.open) { w.open = true; s.go(.7, t => { w.c.rotation.y = Math.PI * (1 - t); w.cg.position.y = w.y + Math.sin(t * Math.PI) * .7; if (w.q) w.q.material.opacity = 1 - t }, .35, EASE, () => { if (w.q) w.q.visible = false; fountain(s, w.p.x, w.y, w.p.z, 40, 0xffc13a, 3.5) }) }
        const dim = g.live[i] || (end && i === me) ? 1 : .3; u.front.material.color.set(0xe9e9e9).multiplyScalar(dim); u.back.material.color.set(0xffffff).multiplyScalar(dim); w.m.material.color.set(0xffffff).multiplyScalar(g.live[i] ? 1 : .35);
        for (let more = g.put[i] - (putWas[i] || 0); more > 0 && chips.length < 60; more--) { const k = chips.length, c = chip(s.scene), b = pile(k), f = w.p.clone().setY(.6); chips.push(c); c.visible = false; s.go(.45, t => { c.visible = true; c.position.lerpVectors(f, b, t); c.position.y += Math.sin(t * Math.PI) * 1.2; c.rotation.x = (1 - t) * 6 }, more * .06) } putWas[i] = g.put[i];
        const say = end ? g.win.includes(i) ? '승리' : g.live[i] ? '' : '다이' : g.say[i] || (g.turn === i ? '고민 중' : ''), W0 = end && g.win.includes(i); label(s, 'p' + i, `<b>${esc(players[i].name)}</b><span>${say ? `<em>${say}</em> ` : ''}${(N > 4 || W < 350) && say ? '' : '낸 칩 ' + g.put[i]}</span>`, w.p.clone().add(V(0, -.1, i === me ? .8 : .9)), `${g.turn === i && !end ? 'turn' : ''} ${g.live[i] ? '' : 'dead'} ${W0 ? 'win' : ''}`);
      }
      if (end && !won) { won = true; const w = who[g.win[0]]; s.after(first ? 0 : 1.15, () => { chips.forEach((c, k) => { const a0 = c.position.clone(), t0 = who[g.win[k % g.win.length]].p, b = V(t0.x * .72 + rnd(-.5, .5), .06 + k % 5 * .088, t0.z * .62 + rnd(-.3, .3)); s.go(.6, t => { c.position.lerpVectors(a0, b, t); c.position.y += Math.sin(t * Math.PI) * 1.3 }, k * .015) }); spot.position.set(w.p.x, 3.4, w.p.z + 1); spot.intensity = 14; burst(s, V(w.p.x, 2.4, w.p.z), 60, PARTY, 'paper', 6); burst(s, V(w.p.x, 2, w.p.z), 24, [], 'coin', 6); fountain(s, w.p.x, .5, w.p.z, 110, 0xffc13a, 7); party(s, 7, [-4, 4, 3.4, 5, -4.6, -3], .65, .35) }) } first = false;
    },
    tick(dt, t) { const on = g.ph !== 'result'; ring.visible = on; const T0 = who[g.turn]; if (T0) { ring.position.set(T0.p.x, .05, T0.p.z); ring.scale.setScalar(1 + Math.sin(t * 5) * .08) } for (const i of g.seats) { const w = who[i], j = !on && g.win.includes(i); w.m.position.y = j ? Math.abs(Math.sin(t * 5 + i)) * .6 : on && g.turn === i ? Math.abs(Math.sin(t * 4)) * .14 : 0; w.m.rotation.z = Math.sin(t * 1.6 + i) * .03; w.c.position.y = Math.sin(t * 1.9 + i) * .05 + (j ? Math.abs(Math.sin(t * 5 + i)) * .4 : 0) } s.cam.position.set(Math.sin(t * .4) * .3, 8.6, 7.9); s.cam.lookAt(0, .85, .25) }
  };
};

/* ---------- 무궁화 꽃이 피었습니다 ---------- */
BUILD.mugung = (s, g0, ctx0) => {
  sky(s, 0x4a4aa8, 0x080b34, 1.1); s.scene.fog = new T.Fog(0x33458f, 20, 52); const sun = lights(s, 9, [-5, 12, 8], 1.15, 0x9fb4ff, 0x1c1c5a, .55); s.scene.environmentIntensity = .22; ground(s.scene, 0x8fa6e4, 90, 60, .12).position.y = -.03; moon(s, -8, 15, -34, 2.4); s.dotSize = .3; const N = g0.seats.length, K = N > 4 ? .56 : .7, GAPX = Math.min(1.75, 7.2 / N), LX = i => (g0.seats.indexOf(i) - (N - 1) / 2) * GAPX, Z = p => 4.7 - p * .098, HW = GAPX * N / 2 + .25;
  const lane = mesh(s.scene, new T.PlaneGeometry(HW * 2, 12), mat(0xb8d2ff, .25, { metalness: .15 }), 0, .035, -.4); lane.rotation.x = -Math.PI / 2; lane.castShadow = false; for (const q of [-1, 1]) mesh(s.scene, new T.CylinderGeometry(.1, .1, 12, 12), candy(24), q * HW, .1, -.4).rotation.x = Math.PI / 2; const ds = []; for (let i = 1; i < N; i++) for (let z = -5; z < 5; z += .8) ds.push({ p: [(i - N / 2) * GAPX, .05, z], c: hot(0xffffff, 1.2) }); if (ds.length) inst(s.scene, new T.BoxGeometry(.05, .02, .4), new T.MeshBasicMaterial({ color: 0xffffff }), ds);
  const goal = mesh(s.scene, new T.BoxGeometry(HW * 2, .04, .3), glow(0xffc13a, 1.7), 0, .06, Z(100) - .2, false), f = []; for (let i = 0; i < 9; i++) for (const q of [-1, 1]) f.push([q * (HW + 1.5 + i % 3 * 1.2), 5 - i * 1.7, rnd(.8, 1.4)]); for (let i = 0; i < 12; i++) f.push([-12 + i * 2.2, rnd(-15, -11.5), rnd(1.3, 2.2), .3]); forest(s.scene, f, 7, .75, .8); bigTree(s, s.scene, 0, -9.4, 2.1); cabin(s, s.scene, -5.2, -8.6, 1.1, .45); cabin(s, s.scene, 5.3, -8.8, 1.1, -.45); gifts(s.scene, [[-1.9, -7.2, .8, 0, .3], [2, -7.3, .75, 2, -.3], [-2.8, -6.8, .55, 3, .1], [2.9, -6.8, .55, 1, .5]]); snow(s, 18, 11, 18, 260); lamp(s.scene, 0xffb866, 6, 12, 0, 4, -4.4); lamp(s.scene, 0xffc890, 7, 10, 0, 3.6, 5.5);
  const san = santa(s.scene); san.scale.setScalar(1.55); san.position.set(0, .05, -6.7); san.rotation.y = Math.PI; const red = lamp(s.scene, 0xff1a1a, 0, 22, 0, 6, 1), eyes = [-1, 1].map(q => { const b = beam(s.scene, 0xff2a1a, 1.5, 12.5, .34, q * .24, 2.8, -6.05); b.rotation.order = 'YXZ'; b.rotation.x = -1.32; b.visible = false; return b }), eh = [-1, 1].map(q => halo(s.scene, 0xff2a1a, .9, 1.4, q * .24, 2.8, -6)); eh.forEach(e => e.visible = false);
  const who = {}; for (const i of g0.seats) { const o = new T.Group(), m = folk(o, i), r = mesh(o, new T.TorusGeometry(.95, .12, 8, 34), glow(HUE[g0.seats.indexOf(i)], 1.2), 0, .06, 0, false); r.rotation.x = Math.PI / 2; m.rotation.y = Math.PI; o.scale.setScalar(K); o.position.set(LX(i), .04, Z(0)); s.scene.add(o); who[i] = { o, m, z: Z(ctx0.pos(i)), v: 0, fall: 0 } }
  let g = g0, ctx = ctx0, hits = g0.hit.length ? g0.k : -1, seen = {}, st = '', turn = Math.PI, won = false, first = true, zoom = 0, shake = 0;
  return {
    fit(a) { s.cam.fov = a < .85 ? 56 : a < 1.1 ? 50 : 42 },
    set(a, b) {
      g = a; ctx = b; if (g.k !== hits) { hits = g.k; seen = {} }
      for (const i of g.hit) if (!seen[i]) { seen[i] = 1; if (!first) { const w = who[i]; w.fall = 1; fountain(s, w.o.position.x, .8, w.z, 60, 0xff3a2a, 5); pop(s, i === ctx.me ? '걸렸다!' : '걸림!', 'red', i === ctx.me ? 4.6 : 2.6, V(w.o.position.x * .7, 3, w.z + .5), .8, i === ctx.me ? 140 : 170) } }
      if (g.st !== st) { st = g.st; if (st === 'red' && !first && g.ph !== 'result') shake = 1 }
      for (const i of g.seats) label(s, 'p' + i, `<b>${ctx.esc(ctx.players[i].name.slice(0, N > 4 ? 3 : 8))}</b>`, () => who[i].o.position.clone().add(V(0, 3.3 * K, 0)), i === ctx.me ? 'turn' : '');
      if (g.ph === 'result' && !won) { won = true; drop(s, 'song'); for (const i of g.seats) if (!g.win.includes(i)) { who[i].o.visible = false; drop(s, 'p' + i) } g.win.forEach((i, j) => { const w = who[i], p = w.o.position.clone(), q = V((j % 2 ? 1 : -1) * (1.7 + (j >> 1) * 1.1), .04, -5.3); w.done = true; s.go(.8, t => { w.o.position.lerpVectors(p, q, t); w.o.position.y += Math.sin(t * Math.PI) * 1.6; w.m.rotation.y = Math.PI * (1 - t) }) }); s.after(.7, () => { burst(s, V(0, 3, -4.6), 90, PARTY, 'paper', 6, 1.2); burst(s, V(0, 2.4, -4.6), 40, [], 'coin', 7); for (const x of [-2.6, 2.6]) fountain(s, x, .2, -5, 140, 0xffc13a, 9); party(s, 14, [-5, 5, 5, 9, -11, -8], 1, .3) }) } first = false;
    },
    tick(dt, t) {
      const end = g.ph === 'result', R0 = g.st === 'red' && !end; s.busy = !end; turn += ((R0 || end ? 0 : Math.PI) - turn) * Math.min(1, s.real * 16); san.rotation.y = turn + (R0 ? Math.sin(t * 2.2) * .28 : 0); san.userData.arms[1].rotation.z = R0 ? 1.9 : end ? 1.6 + Math.sin(t * 5) * .4 : .1; san.userData.arms[0].rotation.z = end ? -1.6 - Math.sin(t * 5) * .4 : 0;
      red.intensity += ((R0 ? 90 : 0) - red.intensity) * Math.min(1, s.real * 14); sun.intensity = R0 ? .45 : 1.15; eyes.forEach((b, j) => { b.visible = R0 && turn < .5; b.rotation.y = Math.sin(t * 2.2) * .3 + (j ? .07 : -.07) }); eh.forEach(e => e.visible = R0 && turn < .5); goal.material.color.copy(hot(0xffc13a, 1.5 + Math.sin(t * 5) * .5));
      if (!end) { const x = ctx.song(); label(s, 'song', x ? `<b>${x}</b>` : '<b>&nbsp;</b>', V(0, 7.1, -6.7), 'song ' + (R0 ? 'stop' : '')) }
      for (const i of g.seats) { const w = who[i]; if (w.done) { w.m.position.y = Math.abs(Math.sin(t * 5 + i)) * .5; continue } const to = Z(ctx.pos(i)), d = to - w.z; w.z += d * Math.min(1, s.real * 7); const run = Math.min(1, Math.abs(d) * 2.2); w.v += (run - w.v) * Math.min(1, s.real * 8); w.fall = Math.max(0, w.fall - s.real * 1.1); w.o.position.set(LX(i), .04, w.z); w.m.position.y = Math.abs(Math.sin(t * 13 + i)) * .3 * w.v; w.m.rotation.set(w.fall ? Math.sin(w.fall * Math.PI) * 1.2 : -.14 * w.v, Math.PI + (w.fall ? w.fall * 6.283 : 0), Math.sin(t * 13 + i) * .1 * w.v + (R0 ? Math.sin(t * 38 + i) * .012 : 0)); if (dt && w.v > .4) spark(s, LX(i) + rnd(-.3, .3), .15, w.z + .3, 0xe8f2ff, rnd(-.6, .6), rnd(.8, 2), rnd(.3, 1.4), .6, 5, .5, 1) }
      shake = Math.max(0, shake - s.real * 2.4); zoom += ((end ? 1 : 0) - zoom) * Math.min(1, s.real * 1.6); s.cam.position.set(Math.sin(t * .3) * .25 * (1 - zoom) + Math.sin(t * 70) * .12 * shake, 6.6 - zoom * 3, 11.4 - zoom * 8.6); s.cam.lookAt(0, 1.75 + zoom * .55, -2 - zoom * 4)
    }
  };
};

/* ---------- 그림 맞히기 결과: 전시회 ---------- */
BUILD.sketch = (s, g0, ctx0) => {
  s.scene.background = new T.Color(0x140826); lights(s, 5, [3, 8, 7], 1.9, 0xffe2c0, 0x3a1a50, .9); s.dotSize = .25; curtain(s, 0x0d6a48, 0x02301c, -2.8); garland(s, s.scene, swag(-6, 6, 5.6, -1.9, 4, .5, 70), .2); const fl = mesh(s.scene, new T.CylinderGeometry(6, 6, .3, 70), wood(0xc98a78, 5), 0, -.15); fl.castShadow = false; const ry = rays(s, s.scene, 0xffb84a, 10, .3, 0, 2.7, -2.2);
  const ea = new T.Group(); ea.position.set(0, .2, -.6); s.scene.add(ea); for (const q of [-1, 1]) mesh(ea, new T.CylinderGeometry(.07, .09, 4.6, 12), mat(0x8a5220, .4), q * .95, 2, -.2).rotation.z = q * .17; mesh(ea, rbox(3, .16, .4, .04), mat(0x8a5220, .4), 0, 1, .1); const fr = new T.Group(); fr.position.set(0, 2.6, .12); ea.add(fr); mesh(fr, rbox(3.2, 3.2, .16, .06), gold(.18)); const art = ctx0.art && ctx0.art(), tx = art ? new T.CanvasTexture(art) : null; if (tx) tx.colorSpace = T.SRGBColorSpace; mesh(fr, new T.PlaneGeometry(2.72, 2.72), new T.MeshBasicMaterial({ color: 0xdcdcdc, map: tx }), 0, 0, .1, false); bulbs(s, fr, Array.from({ length: 40 }, (_, i) => { const u = i % 10 / 10 * 2 - 1, a = [[u, -1], [1, u], [-u, 1], [-1, -u]][i / 10 | 0]; return [a[0] * 1.5, a[1] * 1.5, .13] }), .05, 3.6); bow(fr, 1, mat(0xe8142c, .25), 1.6);
  bigTree(s, s.scene, -4.3, -1.3, 1.1); bigTree(s, s.scene, 4.3, -1.3, 1.1); const w = g0.win.length ? g0.win : g0.seats, who = w.map((i, j) => { const o = new T.Group(), m = folk(o, i), q = j % 2 ? 1 : -1; o.scale.setScalar(.7); o.position.set(q * (2.15 + (j >> 1) * .9), 0, 1.1 + (j >> 1) * .5); o.rotation.y = -q * .3; s.scene.add(o); label(s, 'p' + i, `<b>${ctx0.esc(ctx0.players[i].name)}</b>`, V(o.position.x, -.1, o.position.z + .9), 'win'); return m }); gifts(s.scene, [[-.8, 1.7, .5, 1, .3], [.8, 1.8, .46, 2, -.4]]); let won = false;
  return { fit(a) { s.cam.fov = 2 * Math.atan(Math.max(7.2 / a, 6) / 2 / 9.6) * 180 / Math.PI }, set() { if (won) return; won = true; s.after(.3, () => { burst(s, V(0, 4, 1), 90, PARTY, 'paper', 5); burst(s, V(0, 3, 1), 30, [], 'coin', 6); for (const x of [-2.2, 2.2]) fountain(s, x, .2, .8, 110, 0xffc13a, 8); party(s, 12, [-3.6, 3.6, 3.4, 5.4, -2, -1.4], .7, .3) }) }, tick(dt, t) { fr.rotation.z = Math.sin(t * 1.3) * .02; who.forEach((m, j) => { m.position.y = Math.abs(Math.sin(t * 5 + j)) * .5 }); ry.material.color.copy(hot(0xffb84a, .35 + Math.sin(t * 2) * .08)); s.cam.position.set(Math.sin(t * .4) * .5, 3, 9.6); s.cam.lookAt(0, 2.45, 0) } };
};

/* ---------- 크리스마스 빙고: 유리 추첨통 ---------- */
const ballTex = (n, c) => drawTex(512, 256, x => { x.fillStyle = c; x.fillRect(0, 0, 512, 256); x.fillStyle = '#ffffffb0'; for (let i = 0; i < 6; i++) flakeDot(x, i * 86 + 20, i % 2 ? 40 : 216); for (const u of [128, 384]) { x.fillStyle = '#fffdf2'; x.beginPath(); x.arc(u, 128, 62, 0, 7); x.fill(); x.strokeStyle = '#ffcf5a'; x.lineWidth = 7; x.stroke(); x.fillStyle = '#4a0a14'; x.font = `900 88px ${FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, u, 134) } });
function flakeDot(x, a, b) { x.strokeStyle = '#ffffffc0'; x.lineWidth = 4; x.lineCap = 'round'; flake(x, a, b, 22) }
const BC = ['#d8152d', '#0f8a4a', '#1f5fd0', '#d98a0a', '#8a34c8'];
function numBall(p, n, r) { return mesh(p, ball(r, 44), new T.MeshStandardMaterial({ map: ballTex(n, BC[(n - 1) / 5 | 0]), roughness: .12, metalness: .1 })) }
BUILD.bingo = (s, g0, ctx0) => {
  s.scene.background = new T.Color(0x12062a); bokeh(s, 60, 18, 8, -5, 2); lights(s, 5, [3, 7, 7], 1.9, 0xffe2c0, 0x3a1a50, .9); s.dotSize = .22; const fl = mesh(s.scene, new T.CylinderGeometry(6, 6, .3, 70), wood(0xc98a78, 5), 0, -.15); fl.castShadow = false; const ry = rays(s, s.scene, 0xffb84a, 9, .26, 0, 1.9, -2.4); bigTree(s, s.scene, -4.3, -1.6, .95); bigTree(s, s.scene, 4.4, -1.6, .95); gifts(s.scene, [[-2.6, .2, .6, 1, .3], [-3.3, .8, .45, 3, .1], [3.4, .6, .5, 2, -.3]]);
  const gl = new T.Group(); gl.position.set(-.95, 1.95, -.2); s.scene.add(gl); const glass = mesh(gl, ball(1.4, 48), new T.MeshStandardMaterial({ color: 0xcfe6ff, transparent: true, opacity: .17, roughness: .03, metalness: .3, depthWrite: false }), 0, 0, 0, false); glass.renderOrder = 3; const hoop = new T.Group(); gl.add(hoop); for (const a of [0, 1.05, 2.1]) mesh(hoop, new T.TorusGeometry(1.42, .028, 8, 80), gold(.2)).rotation.y = a; mesh(gl, new T.TorusGeometry(1.5, .07, 10, 80), gold(.2)); for (const q of [-1, 1]) { mesh(s.scene, new T.CylinderGeometry(.09, .13, 2, 16), gold(.2), -.95 + q * 1.56, .95, -.2); mesh(gl, ball(.16), glow(0xff4a3c, 1.5), q * 1.56, 0, 0) } mesh(s.scene, rbox(3.7, .22, 1.5, .08), mat(0x8a0d1f, .25), -.95, .1, -.2); bulbs(s, s.scene, Array.from({ length: 16 }, (_, i) => [-2.6 + i * .22, .12, .58]), .05, 4, [0xffd070, 0xffffff]);
  const im = inst(gl, ball(.2, 18), mat(0xffffff, .15, { metalness: .15 }), Array.from({ length: 25 }, (_, i) => ({ p: [0, 0, 0], c: BC[i / 5 | 0] })), true), M = new T.Matrix4(), hold = new T.Group(); hold.position.set(1.75, 1.6, 1.1); s.scene.add(hold); const cup = mesh(s.scene, new T.CylinderGeometry(.75, .6, .35, 40), gold(.18), 1.75, .35, 1.1), hh = halo(s.scene, 0xffc13a, 4, .35, 1.75, 1.6, .4); let g = g0, seen = -1, big = null, won = false, spin = 0, who = [];
  return {
    fit(a) { s.cam.fov = 2 * Math.atan(Math.max(6.2 / a, 4.3) / 2 / 8.6) * 180 / Math.PI },
    set(a, { players, esc }) {
      g = a; const n = g.called.length; if (n !== seen) {
        const quick = seen < 0; seen = n; if (big) { free(big); big.removeFromParent(); big = null } if (n) { const v = g.called[n - 1], o = big = numBall(hold, v, .92); spin = 1; o.rotation.y = 0; if (!quick) { const from = V(-2.7, .3, -1.1); s.go(.55, k => { o.position.lerpVectors(from, V(0, 0, 0), k); o.position.y += Math.sin(k * Math.PI) * 1.3; o.scale.setScalar(.2 + .8 * k); o.rotation.y = (1 - k) * 9 }, 0, EASE, () => fountain(s, 1.75, 1.3, 1.4, 46, 0xffc13a, 4)) } label(s, 'by', `<b>${esc(players[g.by].name)}: ${v}</b>`, V(1.75, .3, 1.9), 'win') } else label(s, 'by', '<b>숫자를 불러 주세요</b>', V(1.75, .8, 1.5)) }
      if (g.ph === 'result' && !won) { won = true; drop(s, 'by'); hold.visible = cup.visible = hh.visible = false; who = g.win.map((i, j) => { const o = new T.Group(), m = folk(o, i); o.scale.setScalar(.7); o.position.set(1.6 + (j % 2) * 1.3, 0, 1.1 - (j >> 1) * .8 + (j % 2) * -.5); o.rotation.y = -.2; s.scene.add(o); label(s, 'p' + i, `<b>${esc(players[i].name)}</b>`, V(o.position.x, -.1, o.position.z + .9), 'win'); return m }); pop(s, '빙고!', 'gold', 3.9, V(0, 2.35, 2), 1.7, 190); burst(s, V(0, 2.6, 1.4), 100, PARTY, 'paper', 6); burst(s, V(0, 2, 1.4), 40, [], 'coin', 6); for (const x of [-2.4, 2.8]) fountain(s, x, .2, 1, 120, 0xffc13a, 7); party(s, 12, [-3.4, 3.4, 2.6, 4, -2.6, -1.8], .6, .3) }
    },
    tick(dt, t) { spin = Math.max(0, spin - s.real * .7); const w = .7 + spin * 2.4; s.ph = (s.ph || 0) + s.real * w; const p = s.ph; hoop.rotation.x = p * 1.4; for (let i = 0; i < 25; i++) { const on = !g.called.includes(i + 1), a = p * (1.3 + i % 5 * .17) + i * 2.4, r = .35 + (i * 7 % 10) / 10 * .75; M.makeScale(on ? 1 : 0, on ? 1 : 0, on ? 1 : 0); M.setPosition(Math.cos(a) * r, Math.sin(a * 1.1 + i) * r * .85 - .2 * (1 - spin), Math.sin(a) * r * .9); im.setMatrixAt(i, M) } im.instanceMatrix.needsUpdate = true; hold.position.y = 1.6 + Math.sin(t * 2.2) * .06; if (big && !s.anims.length) big.rotation.y = Math.sin(t * 1.1) * .35; who.forEach((m, j) => m.position.y = Math.abs(Math.sin(t * 5 + j)) * .55); ry.material.color.copy(hot(0xffb84a, .28 + spin * .3)); s.cam.position.set(Math.sin(t * .4) * .4, 2.7, 8.6); s.cam.lookAt(0, 1.75, 0) }
  };
};
function pencil(p) { const g = new T.Group(); p.add(g); mesh(g, new T.CylinderGeometry(.24, .24, 1.7, 6), mat(0xffb81f, .3)); mesh(g, new T.CylinderGeometry(.25, .25, .16, 20), mat(0xd8dce8, .2, { metalness: .8 }), 0, .92); mesh(g, new T.CylinderGeometry(.24, .24, .26, 20), mat(0xff6a8a, .6), 0, 1.12); mesh(g, new T.ConeGeometry(.24, .5, 6), mat(0xffe0b0, .6), 0, -1.1).rotation.x = Math.PI; mesh(g, new T.ConeGeometry(.09, .19, 12), mat(0xe0122a, .3), 0, -1.26).rotation.x = Math.PI; return g }

/* ---------- 게임 고르기 그림 ---------- */
/* ---------- 손맛 대결 공통: 시상대와 숫자 세기 ---------- */
function podium(s, g, ctx) { // 1등을 금색 단상에 올린다
  const p = new T.Group(); s.scene.add(p); const n = g.win.length, r = 1.35 + (n - 1) * .5; mesh(p, new T.CylinderGeometry(r, r + .2, .6, 60), lacquer(0x8a0d1f), 0, .3); mesh(p, new T.CylinderGeometry(r - .12, r - .12, .06, 60), gold(.25), 0, .62); for (const [q, y] of [[r, .58], [r + .22, .04]]) mesh(p, new T.TorusGeometry(q, .055, 10, 70), gold(), 0, y).rotation.x = Math.PI / 2; bulbs(s, p, Array.from({ length: 30 }, (_, i) => [Math.cos(i / 30 * 6.283) * (r + .13), .32, Math.sin(i / 30 * 6.283) * (r + .13)]), .06, 4, [0xffd070, 0xffffff, 0xff5a4a]);
  const w = g.win.map((i, k) => { const o = new T.Group(), m = folk(o, i), x = (k - (n - 1) / 2) * 1.25; o.position.set(x, .64, 0); o.scale.setScalar(n > 2 ? .6 : .85); p.add(o); return m }), t = trophy(p, .8); t.position.set(n > 1 ? r + .8 : 1.95, 0, .5); gifts(p, [[-r - .75, .5, .8, 1, .3], [-r - 1.3, -.2, .6, 2, -.3]]); return { p, w };
}
function counting(s, at, w) { let last = 9; return (g, ctx) => { if (g.st === 'ready') { const n = Math.ceil(ctx.left() / 1000); if (n !== last && n > 0 && n < 4) { pop(s, String(n), 'gold', w, at, .45, 200); ctx.fx('tock', 2) } last = n } else if (last !== 'go') { if (g.st === 'play' && last !== 9) pop(s, '출발!', 'gold', w, at, .5, 170); last = 'go' } } }
function crowd(p, geo, n, x) { const m = new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .26, metalness: .08, clearcoat: 1, clearcoatRoughness: .1, ...x }), o = new T.InstancedMesh(geo, m, n); o.count = 0; o.frustumCulled = false; o.castShadow = true; o.setColorAt(0, new T.Color(1, 1, 1)); p.add(o); return o }

/* ---------- 선물 팡팡 ---------- */
const PANG = [
  p => { const w = mat(0xd80f2c), r = mat(0xffc648); mesh(p, rbox(.66, .52, .5, .05), w, 0, -.08); mesh(p, rbox(.74, .16, .56, .04), mat(0xf0203c), 0, .2); mesh(p, rbox(.15, .7, .57, .02), r, 0, -.02); mesh(p, rbox(.15, .17, .6, .02), r, 0, .2); for (const q of [-1, 1]) { const b = mesh(p, new T.TorusGeometry(.12, .05, 8, 18), r, q * .14, .36, .02); b.rotation.z = q * .5; b.scale.set(1.2, .75, 1.2) } mesh(p, ball(.07), r, 0, .32, .04) },
  p => { mesh(p, starGeo(.45, .2), mat(0xffb400)); mesh(p, starGeo(.25, .1), mat(0xffe27a), 0, 0, .13) },
  p => { [[.42, .38, -.22], [.34, .36, .02], [.24, .34, .24]].forEach(([r, h, y], i) => { mesh(p, new T.ConeGeometry(r, h, 24), mat([0x0a7a3c, 0x10924a, 0x18aa58][i]), 0, y); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + i; mesh(p, ball(.045), mat([0xff3348, 0xffd24a, 0xffffff][k % 3]), Math.cos(a) * r * .86, y - h * .36, Math.sin(a) * r * .86) } }); mesh(p, new T.CylinderGeometry(.08, .1, .14, 12), mat(0x6b3a1c), 0, -.45); mesh(p, starGeo(.12, .06), mat(0xffd24a), 0, .46) },
  p => { mesh(p, ball(.38, 40), mat(0x1464f0)); const b = mesh(p, new T.TorusGeometry(.375, .035, 8, 40), mat(0xffffff), 0, .02); b.rotation.x = Math.PI / 2 - .12; for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283; mesh(p, ball(.035), mat(0xbfe2ff), Math.cos(a) * .345, .17, Math.sin(a) * .345) } mesh(p, new T.CylinderGeometry(.1, .11, .1, 18), mat(0xffc648), 0, .4); mesh(p, new T.TorusGeometry(.06, .02, 8, 18), mat(0xffc648), 0, .48) },
  p => { mesh(p, ball(.36, 36), mat(0xffffff), 0, -.06); mesh(p, new T.CylinderGeometry(.33, .33, .05, 28), mat(0x17171f), 0, .2); mesh(p, new T.CylinderGeometry(.21, .22, .27, 28), mat(0x17171f), 0, .33); mesh(p, new T.CylinderGeometry(.225, .225, .07, 28), mat(0xe0142e), 0, .25); const n = mesh(p, new T.ConeGeometry(.055, .24, 12), mat(0xff7a14), 0, -.08, .42); n.rotation.x = Math.PI / 2; for (const q of [-1, 1]) { mesh(p, ball(.045), mat(0x101014), q * .13, .03, .31); mesh(p, ball(.05), mat(0xff9aa4), q * .22, -.11, .27) } for (let k = -2; k < 3; k++) mesh(p, ball(.022), mat(0x101014), k * .065, -.24 + k * k * .014, .29) },
  p => { const v = mat(0xa52be0), l = mat(0xe9b8ff); mesh(p, ball(.28, 32), v); for (let k = 0; k < 3; k++) { const t = mesh(p, new T.TorusGeometry(.272, .032, 8, 36), l); t.rotation.y = k * Math.PI / 3 + .4 } for (const q of [-1, 1]) { const c = mesh(p, new T.ConeGeometry(.2, .24, 10), v, q * .36, 0); c.rotation.z = q * Math.PI / 2; const e = mesh(p, new T.TorusGeometry(.16, .035, 8, 18), l, q * .46, 0); e.rotation.y = Math.PI / 2 } p.children[0].parent.rotation.z = .5 },
  p => { mesh(p, ball(.36, 36), mat(0x20202c), 0, -.04); for (const [w, h] of [[.5, .1], [.1, .5]]) mesh(p, rbox(w, h, .08, .03), mat(0xffc648), 0, -.04, .35); mesh(p, new T.CylinderGeometry(.1, .12, .12, 16), mat(0xffc648), 0, .34); const f = mesh(p, new T.TorusGeometry(.12, .03, 8, 14, 2.2), mat(0xf4e2c0), .1, .4); f.rotation.z = .6; mesh(p, ball(.075), mat(0xff5a1a), .16, .52) },
  p => { mesh(p, starGeo(.4, .22), mat(0xffffff)); const r = mesh(p, new T.TorusGeometry(.46, .035, 8, 44), mat(0xffffff)); r.rotation.x = .35 }];
BUILD.pang = (s, g0, ctx0) => {
  s.scene.background = new T.Color(0x16040c); lights(s, 6, [-3, 6, 9], 2.7, 0xffeedd, 0x6a3048, 1.35); s.scene.environmentIntensity = .6; s.dotSize = .3; curtain(s, 0x8f0c26, 0x2a030c, -3.2); s.scene.children[s.scene.children.length - 1].position.y = 0; s.scene.children[s.scene.children.length - 1].scale.y = 1.5; bokeh(s, 24, 14, 12, -2.4, 0, .9);
  const B = new T.Group(); s.scene.add(B); const F = 3.72, fr = lacquer(0x6a0c1c); for (const q of [-1, 1]) { mesh(B, rbox(.34, F * 2 + .34, .5, .12), fr, q * F, 0, -.1); mesh(B, rbox(F * 2 + .34, .34, .5, .12), fr, 0, q * F, -.1); mesh(B, new T.BoxGeometry(.045, F * 2 - .3, .05), gold(.2), q * (F - .19), 0, .14); mesh(B, new T.BoxGeometry(F * 2 - .34, .045, .05), gold(.2), 0, q * (F - .19), .14) } for (const x of [-1, 1]) for (const y of [-1, 1]) mesh(B, starGeo(.26, .1), gold(.15), x * F, y * F, .22);
  mesh(B, new T.PlaneGeometry(F * 2, F * 2), new T.MeshStandardMaterial({ color: 0x1b0a2c, roughness: .5 }), 0, 0, -.42, false).receiveShadow = true; const cells = []; for (let c = 0; c < 7; c++) for (let r = 0; r < 7; r++) cells.push({ p: [c - 3, r - 3, -.38], c: (c + r) % 2 ? 0x43225e : 0x321648 }); inst(B, rbox(.95, .95, .07, .06), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .32, clearcoat: 1, clearcoatRoughness: .12 }), cells).receiveShadow = true;
  const edge = []; for (let i = 0; i < 15; i++) { const u = -F + i / 14 * F * 2; edge.push([u, F, .2], [u, -F, .2]); if (i && i < 14) edge.push([F, u, .2], [-F, u, .2]) } bulbs(s, B, edge, .06, 3.4); garland(s, s.scene, swag(-4.6, 4.6, 5.1, .1, 3, .35, 46), .19);
  const kinds = PANG.map((f, k) => crowd(B, bake('pg' + k, f).body, 49, k === 1 ? { metalness: .55, roughness: .2 } : k === 7 ? { emissive: 0xffffff, emissiveIntensity: .25 } : {})), ring = mesh(B, new T.TorusGeometry(.47, .035, 8, 40), glow(0xffd24a, 2), 0, 0, .1, false), clip = new T.Plane(V(0, -1, 0), 3.52); for (const o of kinds) o.material.clippingPlanes = [clip]; R.localClippingEnabled = true;
  const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), P = V(0, 0, 0), S = V(1, 1, 1), C = new T.Color(), HU = [0xff3a4a, 0xffc13a, 0x2fe07a, 0x4a9aff, 0xffffff, 0xc86aff, 0xffa03a, 0xffffff], bars = [0, 1, 2, 3].map(() => { const o = mesh(B, new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial(add({ map: dot(), color: hot(0xffc86a, 2) })), 0, 0, .5, false); o.visible = false; return o }); let bi = 0, g = g0, ctx = ctx0, won = false, w = null, shake = 0, fev = 0; const count = counting(s, V(0, .2, 2), 6), ray = new T.Raycaster(), PL = new T.Plane(V(0, 0, 1), 0);
  const bar = (x, y, h) => { const o = bars[bi++ % 4]; o.visible = true; o.position.set(x, y, .5); s.go(.32, k => { h ? o.scale.set(16 * k + 1, .9 * (1 - k) + .05, 1) : o.scale.set(.9 * (1 - k) + .05, 16 * k + 1, 1); if (k >= 1) o.visible = false }, 0, LIN) };
  return {
    fit(a) { s.cam.fov = 2 * Math.atan(Math.max(8 / a, 8.9) / 2 / 13) * 180 / Math.PI },
    pick(x, y) { ray.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), s.cam); const p = ray.ray.intersectPlane(PL, V(0, 0, 0)); return p && [p.x + 3, p.y + 3] },
    arc(ev) {
      let n = 0; for (const e of ev) {
        const x = e.x - 3, y = e.y - 3; if (e.t === 'pop' && n++ < 26) for (let i = 0; i < 7; i++) { const q = rnd(0, 6.283), v = rnd(1, 3.4); spark(s, x, y, .4, i % 3 ? HU[e.k] : 0xffffff, Math.cos(q) * v, Math.sin(q) * v, rnd(0, 1.5), rnd(.3, .6), 3, 1.5, 1.7) }
        if (e.t === 'gain') { const o = pop(s, String(e.v), e.n > 4 ? 'red' : 'gold', 2.5 + Math.min(1.8, e.v / 2200), V(Math.max(-2, Math.min(2, x)), y + .3, 1.4), .5, 150); o.renderOrder = 20; if (e.v > 1500) shake = Math.max(shake, .5) }
        if (e.t === 'cross') { bar(x, y, true); bar(x, y, false); shake = 1 } if (e.t === 'nova') { shake = 1; for (let i = 0; i < 60; i++) { const q = i / 60 * 6.283; spark(s, x, y, .5, any(HU), Math.cos(q) * 7, Math.sin(q) * 7, 0, .7, 0, 1, 2) } } if (e.t === 'make') for (let i = 0; i < 14; i++) { const q = i / 14 * 6.283; spark(s, x + Math.cos(q) * .8, y + Math.sin(q) * .8, .5, 0xffe08a, -Math.cos(q) * 2, -Math.sin(q) * 2, 0, .4, 0, 0, 2) }
        if (e.t === 'fever') { pop(s, '대박!', 'red', 6, V(0, 0, 2), .7, 190); burst(s, V(0, 0, 1), 40, PARTY, 'paper', 5) }
      }
    },
    set(a, b) {
      g = a; ctx = b; if (g.ph === 'result' && !won) { won = true; B.visible = false; s.floor = -2.6; w = podium(s, g, ctx); w.p.position.set(0, -2.6, .5); w.p.scale.setScalar(1.35); party(s, 12, [-4, 4, 0, 4, -2, -1], .7, .3); burst(s, V(0, 1, 1), 80, PARTY, 'paper', 6); burst(s, V(0, 0, 1), 30, [], 'coin', 6); g.win.forEach((i, k) => label(s, 'w' + i, `<b>${ctx.esc(ctx.players[i].name)}</b>`, V((k - (g.win.length - 1) / 2) * 1.7, -2.75 - k % 2 * .5, 2.8), 'win')) }
    },
    tick(dt, t) {
      s.busy = !won; if (w) { w.w.forEach((m, k) => { m.position.y = Math.abs(Math.sin(t * 5 + k)) * .4; m.rotation.y = Math.sin(t * 1.6 + k) * .4 }); s.cam.position.set(Math.sin(t * .4) * .5, .6, 13); s.cam.lookAt(0, .1, 0); return }
      const a = ctx.arc(); count(g, ctx); shake = Math.max(0, shake - s.real * 3); s.cam.position.set(Math.sin(t * .35) * .22 + Math.sin(t * 73) * .07 * shake, .25 + Math.sin(t * 61) * .07 * shake, 13); s.cam.lookAt(0, .12, 0); if (!a) return;
      const n = Array(8).fill(0), hint = g.st === 'play' && a.ph === 'idle' && a.idle > 4 ? a.move() : null, off = g.st === 'play' ? 0 : g.st === 'ready' ? 1 : 0; ring.visible = !!a.sel && a.ph === 'idle'; if (a.sel) { ring.position.set(a.sel[0] - 3, a.sel[1] - 3, .12); ring.scale.setScalar(1 + Math.sin(t * 8) * .05) } fev += ((a.fever > 0 ? 1 : 0) - fev) * Math.min(1, s.real * 5);
      a.b.forEach((l, c) => l.forEach((q, r) => {
        const o = kinds[q.k], i = n[q.k]++, pk = q.pop ? q.pop < .35 ? 1 + q.pop * .7 : Math.max(.001, (1 - q.pop) * 1.9) : 1, on = a.sel && a.sel[0] === c && a.sel[1] === r, hh = hint && ((hint[0] === c && hint[1] === r) || (hint[0] + hint[2] === c && hint[1] + hint[3] === r)), ld = q.land > 0 ? Math.sin(q.land / .16 * Math.PI) * .16 : 0, z = q.k > 5 ? 1 + Math.sin(t * 6 + c) * .07 : 1, sp = off ? Math.max(0, Math.min(1, (s.time - .3 - (c + r) * .05) * 3)) : 1;
        Eu.set(.12 + (on ? .2 : 0), Math.sin(t * 1.3 + c * .7 + r * .4) * .22 + (on ? t * 3 : 0) + q.pop * 3, q.k === 5 ? .5 : hh ? Math.sin(t * 13) * .16 : 0); M.compose(P.set(q.fx - 3, q.fy - 3 - ld * .3, on ? .3 : 0), Q.setFromEuler(Eu), S.set((1 + ld) * pk * z * sp + .001, (1 - ld) * pk * z * sp + .001, pk * z * sp + .001).multiplyScalar(on ? 1.12 : 1.02)); o.setMatrixAt(i, M);
        q.k === 7 ? C.setHSL((t * .5 + c * .1) % 1, .75, .62) : C.setScalar(q.pop ? 1.6 : 1 + (hh ? .3 + Math.sin(t * 13) * .3 : 0) + fev * .15); o.setColorAt(i, C)
      })); kinds.forEach((o, k) => { o.count = n[k]; o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true });
      if (dt && a.fever > 0) for (let i = 0; i < 2; i++) spark(s, any([-1, 1]) * F, rnd(-F, F), .4, any([0xffc13a, 0xff5a2a]), 0, rnd(1, 3), .4, .8, -1, .5, 2);
    }
  };
};

/* ---------- 산타 하늘길 ---------- */
const imp = (c, d, h) => p => { // 심술 눈도깨비
  mesh(p, ball(.42, 36), mat(c)); const m = mesh(p, ball(.3, 30), mat(d), 0, -.12, .17); m.scale.set(1, .8, .9);
  for (const q of [-1, 1]) { const o = mesh(p, new T.ConeGeometry(.1, .36, 12), mat(h), q * .24, .42, 0); o.rotation.z = q * -.45; mesh(p, ball(.115), mat(0xffffff), q * .16, .1, .34); mesh(p, ball(.06), mat(0x140a18), q * .145, .08, .435); const b = mesh(p, rbox(.24, .065, .08, .02), mat(0x1a0c20), q * .17, .23, .39); b.rotation.z = q * .42; const f = mesh(p, new T.ConeGeometry(.04, .12, 8), mat(0xffffff), q * .1, -.2, .42); f.rotation.x = Math.PI; for (let i = 0; i < 3; i++) { const w = mesh(p, new T.ConeGeometry(.1, .5 - i * .1, 4), mat(h), q * (.52 + i * .06), .12 - i * .15, -.1); w.rotation.z = q * (-1.1 - i * .35); w.scale.z = .35 } mesh(p, ball(.1), mat(c), q * .16, -.42, .05) } const mo = mesh(p, rbox(.3, .06, .05, .02), mat(0x3a0a1c), 0, -.14, .44); mo.rotation.x = -.1 };
const IMPS = [imp(0x6cc4ff, 0xe6f6ff, 0xf2fbff), imp(0x25b860, 0xc8f5c8, 0xffe08a), imp(0x9a3ce8, 0xe8c8ff, 0xffb040), imp(0xe01830, 0xffb8a0, 0xffc648)];
const ITEMS = [PANG[1], PANG[0], p => { for (const q of [-1, 1]) mesh(p, ball(.24, 28), mat(0xff2a4a), q * .16, .12); const c = mesh(p, new T.ConeGeometry(.37, .5, 28), mat(0xff2a4a), 0, -.18); c.rotation.x = Math.PI; c.scale.z = .62 }];
BUILD.fly = (s, g0, ctx0) => {
  sky(s, 0x3a3f98, 0x0a0c3a, 1.2); s.scene.fog = new T.Fog(0x3a3f98, 14, 40); const sun = lights(s, 7, [-4, 12, 5], 1.9, 0xbfcfff, 0x33306a, .8); s.scene.environmentIntensity = .35; moon(s, 6.5, 11, -38, 2.6); s.dotSize = .3; snow(s, 14, 12, 22, 240, -4);
  const X = x => x * 1.16, Z = y => -y * 1.35, GY = -4.6, LEN = 26, gr = ground(s.scene, 0x9db2ee, 90, 110, .12, -20); gr.position.y = GY; const land = [0, 1, 2].map(j => { const o = new T.Group(), f = []; for (let i = 0; i < 16; i++) f.push([(i % 2 ? 1 : -1) * rnd(3.3, 12), rnd(-13, 13), rnd(.8, 1.3), 0]); forest(o, f, 6, .7, .9); cabin(s, o, j % 2 ? 4.4 : -4.4, rnd(-6, 6), 1.2, j % 2 ? -.5 : .5); if (j === 1) snowmen(s, o, [[-3.4, 4, 1.4], [3.2, -8, 1.3]]); const lamps = []; for (let i = 0; i < 10; i++) for (const q of [-2.1, 2.1]) lamps.push([q, .35, -12 + i * 2.6]); bulbs(s, o, lamps, .13, 3.4); o.position.set(0, GY, -LEN * j); s.scene.add(o); return o });
  const road = mesh(s.scene, new T.PlaneGeometry(3.6, 90), mat(0xcfdcff, .3, { metalness: .1 }), 0, GY + .06, -26, false); road.rotation.x = -Math.PI / 2; road.receiveShadow = true;
  const cl = []; for (let i = 0; i < 9; i++) { const o = new T.Sprite(new T.SpriteMaterial({ map: dot(), color: 0xc4ceff, transparent: true, opacity: .2, depthWrite: false, fog: true })); o.scale.set(rnd(5, 9), rnd(1.6, 2.6), 1); o.position.set((i % 2 ? 1 : -1) * rnd(3.5, 8), rnd(-3, -1), rnd(-34, 4)); s.scene.add(o); cl.push(o) }
  const me = new T.Group(); s.scene.add(me); const sl = sleigh(s, me); sl.rotation.y = Math.PI / 2; sl.scale.setScalar(.56); sl.position.set(0, -.2, .55); const rd = deer(me, 0xd3142b, true, 0xb06c38, 0, true); rd.rotation.y = Math.PI / 2; rd.scale.setScalar(.36); rd.position.set(0, -.25, -.75); for (const q of [-.13, .13]) mesh(me, new T.TubeGeometry(new T.QuadraticBezierCurve3(V(q * 1.6, .1, .2), V(q, .02, -.2), V(q, .2, -.7)), 12, .014, 5), gold()); const aura = halo(me, 0x8ad4ff, 3, .5, 0, .2, 0), hl = lamp(me, 0xffd9a0, 7, 7, 0, 1.6, 1.4);
  const foes = IMPS.map((f, k) => crowd(s.scene, bake('im' + k, f).body, 40, { roughness: .4, emissive: 0x1a1030, emissiveIntensity: .5 })), items = ITEMS.map((f, k) => crowd(s.scene, bake('it' + k, f).body, 60, { metalness: k ? .1 : .6, emissive: [0xffa010, 0x500810, 0xff1a3a][k], emissiveIntensity: .35 })), shots = new T.InstancedMesh(ball(.11, 10), glow(0xbfeaff, 1.7), 90); shots.frustumCulled = false; s.scene.add(shots);
  const rocks = [0, 1, 2, 3].map(() => { const o = new T.Group(), c = mesh(o, new T.DodecahedronGeometry(.5, 1), new T.MeshStandardMaterial({ color: 0x5a1408, emissive: 0xff4a0a, emissiveIntensity: 1.5, roughness: .7 })); halo(o, 0xff6a1a, 3, 1.1); o.visible = false; o.userData.c = c; s.scene.add(o); return o }), warn = [0, 1, 2, 3].map(() => { const o = mesh(s.scene, new T.PlaneGeometry(1.25, 22), new T.MeshBasicMaterial(add({ map: beamTex(), color: hot(0xff1a2a, .9) })), 0, -.3, -9, false); o.rotation.x = -Math.PI / 2; o.visible = false; return o });
  const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), P = V(0, 0, 0), S = V(1, 1, 1), C = new T.Color(), put = (o, i, x, y, z, k, a, b, c, l) => { if (i >= o.instanceMatrix.count) return; o.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(Eu.set(a, b, c)), S.setScalar(k))); if (l != null) o.setColorAt(i, C.setScalar(l)) }, end = (o, n) => { o.count = Math.min(n, o.instanceMatrix.count); o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true };
  let g = g0, ctx = ctx0, won = false, w = null, shake = 0, bank = 0, px = 0, gone = 0, out = false; const count = counting(s, V(0, 1.6, -1), 5), KC = [0x8ad4ff, 0x3ae07a, 0xb86aff, 0xff4a3a];
  return {
    fit(a) { s.cam.fov = a < .72 ? 67 : a < .95 ? 57 : a < 1.3 ? 46 : 40 },
    arc(ev) {
      for (const e of ev) { const x = X(e.x || 0), z = Z(e.y || 0); if (e.t === 'kill') { for (let i = 0; i < 16; i++) { const q = rnd(0, 6.283), v = rnd(1.5, 4.5); spark(s, x, .1, z, i % 3 ? KC[e.k] : 0xffffff, Math.cos(q) * v, Math.sin(q) * v, rnd(0, 3), rnd(.3, .7), 3, 1.4, 2) } if (e.k > 1) { pop(s, '+' + [100, 200, 400, 1000][e.k], 'gold', 1.6 + e.k * .3, V(x, .8, z), .3, 130); shake = Math.max(shake, .35) } }
        if (e.t === 'star') for (let i = 0; i < 4; i++) spark(s, x, .2, z, 0xffd24a, rnd(-1.4, 1.4), rnd(.5, 2.4), rnd(-1, 1), .4, 3, 1, 2); if (e.t === 'pow') { pop(s, '+2', 'gold', 2.4, V(me.position.x, 1.6, .2), .5, 180); fountain(s, me.position.x, 0, 0, 50, 0x8ad4ff, 4) } if (e.t === 'heart') { pop(s, '+1', 'red', 2.4, V(me.position.x, 1.6, .2), .5, 180); fountain(s, me.position.x, 0, 0, 50, 0xff4a6a, 4) } if (e.t === 'hurt') { shake = 1.4; fountain(s, me.position.x, 0, 0, 80, 0xff4a2a, 5) } if (e.t === 'rock') shake = Math.max(shake, .7); if (e.t === 'dead') { out = true; pop(s, '펑!', 'red', 5, V(0, 1.7, -1), 1.1, 190); firework(s, me.position.x, .3, 0, 0xff7a1a, .8) } }
    },
    set(a, b) {
      g = a; ctx = b; if (g.ph === 'result' && !won) { won = true; for (const o of [...foes, ...items, shots]) o.count = 0; for (const o of [...rocks, ...warn]) o.visible = false; me.visible = false; s.floor = -1.2; w = podium(s, g, ctx); w.p.position.set(0, -1.2, 0); w.p.scale.setScalar(.92); party(s, 14, [-4, 4, 2, 5.5, -7, -4], .8, .28); burst(s, V(0, 2, 0), 80, PARTY, 'paper', 5); burst(s, V(0, 1, 0), 30, [], 'coin', 5); g.win.forEach((i, k) => label(s, 'w' + i, `<b>${ctx.esc(ctx.players[i].name)}</b>`, V((k - (g.win.length - 1) / 2) * 1.15, -1.25 - k % 2 * .35, 1.9), 'win')) }
    },
    tick(dt, t) {
      s.busy = true; const a = w ? null : ctx.arc(), run = a && g.st === 'play' && !a.dead ? a.v : g.st === 'ready' ? 3 : 1.4, mv = run * 1.35 * s.real; for (const o of land) { o.position.z += mv; if (o.position.z > LEN * .9) o.position.z -= LEN * 3 } for (const o of cl) { o.position.z += mv * 1.3; if (o.position.z > 7) o.position.z -= 42 } shake = Math.max(0, shake - s.real * 2.6);
      if (w) { w.w.forEach((m, k) => { m.position.y = Math.abs(Math.sin(t * 5 + k)) * .4; m.rotation.y = Math.sin(t * 1.6 + k) * .4 }); s.cam.position.set(Math.sin(t * .4) * .5, 1.9, 7.6); s.cam.lookAt(0, .75, 0); return }
      s.cam.position.set(px * .22 + Math.sin(t * 71) * .1 * shake, 5.1 + Math.sin(t * 59) * .1 * shake, 5.6); s.cam.lookAt(px * .12, 0, -4.1); count(g, ctx); if (!a) { me.visible = false; return }
      const x = X(a.x); bank += ((x - px) / Math.max(.004, s.real || 1) * .07 - bank) * Math.min(1, s.real * 9); px = x; if (a.dead) gone += s.real; me.position.set(x, Math.sin(t * 2.2) * .07 - gone * gone * 2.4, gone * .8); me.rotation.set(-gone * .5, 0, Math.max(-.5, Math.min(.5, -bank))); me.visible = gone < 1.6 && !(a.inv > 0 && !a.dead && Math.sin(t * 34) > .2); aura.visible = a.pow > 0; gallop(rd.userData, t * 13, .75);
      if (dt && me.visible) for (let i = 0; i < 2; i++) spark(s, x + rnd(-.35, .35), me.position.y - .2, 1.1, any([0xffd24a, 0xffffff, 0xffa04a]), rnd(-.3, .3), rnd(-.4, .2), rnd(1.5, 3.4), .5, .4, 1, 1.5);
      const n = [0, 0, 0, 0], m = [0, 0, 0]; for (const f of a.foe) put(foes[f.k], n[f.k]++, X(f.x), Math.sin(t * 4 + f.id) * .09, Z(f.y), (1.02 + f.k * .06) * Math.min(1, (Arc.FAR - f.y) * .8 + .05) * (f.hit ? 1.1 : 1), -.42, Math.sin(t * 2 + f.id) * .16, Math.sin(t * 5 + f.id) * .06, f.hit ? 2.2 : 1); foes.forEach((o, k) => end(o, n[k]));
      for (const i of a.item) { const k = i.k === 'star' ? 0 : i.k === 'pow' ? 1 : 2; put(items[k], m[k]++, X(i.x), .05, Z(i.y), k ? .95 : .62, -.3, t * 4 + i.id, 0, 1) } items.forEach((o, k) => end(o, m[k])); a.shot.forEach((b, i) => put(shots, i, X(b.x), .02, Z(b.y), 1, 0, 0, 0)); end(shots, a.shot.length);
      rocks.forEach((o, i) => { const q = a.rock[i], fall = q && q.w <= 0; o.visible = !!fall; warn[i].visible = !!q && q.w > 0; if (fall) { o.position.set(X(q.x), .15, Z(q.y)); o.userData.c.rotation.set(t * 9, t * 5, 0); if (dt) for (let j = 0; j < 5; j++) spark(s, X(q.x) + rnd(-.3, .3), .2, Z(q.y) - .3, any([0xff5a1a, 0xffb040]), rnd(-.6, .6), rnd(0, 1), -rnd(3, 7), .5, 0, 1, 2) } else if (q) { warn[i].position.x = X(q.x); warn[i].material.opacity = .45 + .5 * Math.abs(Math.sin(t * 11)) } });
    }
  };
};

/* ---------- 손맛 대결 공통: 같은 모양 옮겨 놓기와 결과 화면 ---------- */
function putter() { const M = new T.Matrix4(), Q = new T.Quaternion(), Eu = new T.Euler(), P = V(0, 0, 0), S = V(1, 1, 1), C = new T.Color(); return { put(o, i, x, y, z, k = 1, a = 0, b = 0, c = 0, l) { if (i >= o.instanceMatrix.count) return; Array.isArray(k) ? S.set(...k) : S.setScalar(k); o.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(Eu.set(a, b, c)), S)); if (l != null) o.setColorAt(i, C.setScalar(l)) }, end(o, n) { o.count = Math.min(n, o.instanceMatrix.count); o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true } } }
function finale(s, g, ctx, y, k, box) { s.floor = y; const w = podium(s, g, ctx); w.p.position.set(0, y, 0); w.p.scale.setScalar(k); party(s, 14, box, .8, .28); burst(s, V(0, y + 3, 0), 80, PARTY, 'paper', 5); burst(s, V(0, y + 2, 0), 30, [], 'coin', 5); g.win.forEach((i, n) => label(s, 'w' + i, `<b>${ctx.esc(ctx.players[i].name)}</b>`, V((n - (g.win.length - 1) / 2) * 1.25 * k, y - .05 - n % 2 * .35, 2 * k), 'win')); return w }
const flat = (o, f) => { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) if (f(a.getX(i) + o.position.x, a.getZ(i) + o.position.z)) a.setY(i, -.12); o.geometry.computeVertexNormals(); return o }; // 길 옆 눈밭이 길 위로 올라오지 않게 눌러 둔다
const cheer = (w, t) => w.w.forEach((m, k) => { m.position.y = Math.abs(Math.sin(t * 5 + k)) * .4; m.rotation.y = Math.sin(t * 1.6 + k) * .4 });

/* ---------- 루돌프 달리기 ---------- */
const box1 = (p, w, h, y, c, d, r = 0) => { const g = new T.Group(); g.position.y = y; g.rotation.y = r; p.add(g); mesh(g, rbox(w, h, w, .05), mat(c), 0, h / 2); mesh(g, rbox(w * 1.1, h * .24, w * 1.1, .04), mat(c), 0, h * .9); for (const [a, b] of [[w * .2, w * 1.14], [w * 1.14, w * .2]]) mesh(g, rbox(a, h * 1.04, b, .02), mat(d), 0, h * .53); for (const q of [-1, 1]) { const b = mesh(g, new T.TorusGeometry(w * .16, w * .06, 8, 18), mat(d), q * w * .17, h * 1.13, 0); b.rotation.z = q * .5 } mesh(g, ball(w * .09), mat(d), 0, h * 1.12) };
const HURDLE = [
  p => box1(p, .82, .72, 0, 0xe0142e, 0xffc648),
  p => { mesh(p, ball(.4, 28), mat(0xffffff), 0, .36); mesh(p, ball(.27, 26), mat(0xffffff), 0, .84); const n = mesh(p, new T.ConeGeometry(.05, .26, 10), mat(0xff7a14), -.36, .85); n.rotation.z = Math.PI / 2; for (const q of [-1, 1]) mesh(p, ball(.04), mat(0x101014), -.23, .93, q * .1); const r = mesh(p, new T.TorusGeometry(.22, .075, 8, 22), mat(0x12a050), 0, .64); r.rotation.x = Math.PI / 2; mesh(p, new T.CylinderGeometry(.27, .27, .04, 22), mat(0x20202c), 0, 1.05); mesh(p, new T.CylinderGeometry(.17, .18, .2, 22), mat(0x20202c), 0, 1.15); mesh(p, new T.CylinderGeometry(.185, .185, .06, 22), mat(0xe0142e), 0, 1.08) },
  p => { box1(p, .96, .84, 0, 0x1448c8, 0xffffff, .2); box1(p, .84, .74, .84, 0xe0142e, 0xffc648, -.25); box1(p, .72, .62, 1.6, 0x0f8a48, 0xffc648, .15) },
  p => { for (const q of [-1, 1]) for (let i = 0; i < 9; i++) mesh(p, new T.CylinderGeometry(.13, .13, .4, 16), mat(i % 2 ? 0xffffff : 0xe0142e), 0, .2 + i * .4, q * 1.25); mesh(p, rbox(.62, .5, 3, .1), mat(0xf4faff), 0, 3.6); mesh(p, rbox(.5, .7, 2.3, .1), mat(0x9ad8ff), 0, 3.05); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const h = 1.75 - (i + j) % 3 * .22, c = mesh(p, new T.ConeGeometry(.17, h, 9), mat((i + j) % 2 ? 0xc8ecff : 0x7cc8ff), (j - 1) * .24, 2.8 - h / 2, (i - 1.5) * .56); c.rotation.x = Math.PI } }];
BUILD.run = (s, g0, ctx0) => {
  sky(s, 0x4a4aa8, 0x090c36, 1.3); s.scene.fog = new T.Fog(0x4248a0, 20, 58); lights(s, 8, [-4, 10, 7], 2, 0xc8d4ff, 0x3a346e, .9); s.scene.environmentIntensity = .35; moon(s, 14, 12.5, -36, 3.2); s.dotSize = .26; snow(s, 26, 12, 14, 240, -1);
  const LEN = 24, lands = [0, 1, 2, 3].map(j => {
    const o = new T.Group(), f = []; for (let i = 0; i < 11; i++) f.push([-12 + i * 2.2 + rnd(-.5, .5), rnd(-12, -5.2), rnd(1, 1.9), .1]); forest(o, f, 6, .7, .85); cabin(s, o, j % 2 ? 5 : -5, -5.2, 1.15, rnd(-.25, .25)); snowmen(s, o, [[-10, -2.7, 1.1], [1.4, -3, 1.2], [9.6, -2.6, 1]]); gifts(o, [[-1.6, -2.5, .6, j, .4], [-1, -2.2, .4, j + 1, .1]]);
    for (const x of [-8, 0, 8]) { mesh(o, new T.CylinderGeometry(.07, .09, 2.7, 12), candy(4), x, 1.35, -1.75); mesh(o, ball(.2, 18), glow(0xffc870, 2.2), x, 2.8, -1.75, false); halo(o, 0xffb050, 2, .7, x, 2.8, -1.7) }
    bulbs(s, o, swag(-12, 12, 2.75, -1.75, 3, .7, 40), .07, 3.6); bulbs(s, o, Array.from({ length: 24 }, (_, i) => [-11.5 + i, .1, 1.5]), .07, 3); o.position.x = (j - 1) * LEN; s.scene.add(o); return o });
  const gr = ground(s.scene, 0xa9bcf0, 130, 70, .5, -16); gr.position.x = 18; flat(gr, (x, z) => Math.abs(z) < 3.6); const path = mesh(s.scene, new T.PlaneGeometry(130, 3), new T.MeshPhysicalMaterial({ color: 0xe4eeff, roughness: .38, clearcoat: .6, normalMap: tx('snow_n', 30, 1), normalScale: n2(.6) }), 18, .03, -.05, false); path.rotation.x = -Math.PI / 2; path.receiveShadow = true;
  const me = deer(s.scene, 0xd3142b, true, 0xb06c38, 0, true); me.scale.setScalar(.6); const aura = halo(s.scene, 0xffc24a, 4, .7, 0, .8, 0); lamp(s.scene, 0xffd9a0, 9, 9, .6, 3, 3);
  const hur = HURDLE.map((f, k) => crowd(s.scene, bake('hd' + k, f).body, 12, k === 3 ? { roughness: .12, emissive: 0x1a5080, emissiveIntensity: .35 } : {})), items = ITEMS.map((f, k) => crowd(s.scene, bake('it' + k, f).body, 90, { metalness: k ? .1 : .6, emissive: [0xffa010, 0x500810, 0xff1a3a][k], emissiveIntensity: .35 })), { put, end } = putter();
  let g = g0, ctx = ctx0, w = null, shake = 0, foot = 0, duck = 0, roll = 0, gone = 0, fov = 40; const count = counting(s, V(1.8, 3.2, 0), 5);
  return {
    fit(a) { fov = Math.min(62, 2 * Math.atan(.42 / Math.min(a, 1.3)) * 180 / Math.PI); s.cam.fov = fov },
    arc(ev) {
      for (const e of ev) {
        if (e.t === 'star') for (let i = 0; i < 4; i++) spark(s, e.x, e.y, .2, 0xffd24a, rnd(-2, 1), rnd(-.5, 2), rnd(0, 1.5), .4, 2, 1, 2); if (e.t === 'land' || e.t === 'slide') for (let i = 0; i < 12; i++) spark(s, rnd(-.4, .3), .1, rnd(-.2, .4), 0xdfeaff, rnd(-3, -.5), rnd(.4, 1.8), rnd(-.6, .9), .45, 4, 1, .9); if (e.t === 'jump') { for (let i = 0; i < 14; i++) spark(s, rnd(-.3, .3), Math.max(.1, me.position.y), rnd(-.2, .3), e.n > 1 ? 0xffd24a : 0xdfeaff, rnd(-2, .6), rnd(-1, .6), rnd(-1, 1), .45, 2, 1, 1.5); if (e.n > 1) roll = 1 }
        if (e.t === 'over' && e.n % 5 === 0) pop(s, String(e.n), 'gold', 3, V(.4, 3.4, 0), .5, 170); if (e.t === 'smash') { shake = .8; pop(s, '+200', 'gold', 2.4, V(1, 2.8, 0), .3, 140); for (let i = 0; i < 34; i++) spark(s, e.x, e.y, 0, any(e.k === 3 ? [0xbfeaff, 0xffffff] : PARTY), rnd(-1, 7), rnd(-1, 6), rnd(-3, 4), rnd(.4, .9), 7, 1, 2) }
        if (e.t === 'pow') { fountain(s, 0, .6, 0, 60, 0xffc13a, 5); pop(s, '질주!', 'gold', 4.4, V(.8, 3.6, 0), .7, 180) } if (e.t === 'heart') { fountain(s, 0, .6, 0, 50, 0xff4a6a, 4); pop(s, '+1', 'red', 2.6, V(.4, 3.2, 0), .5, 180) } if (e.t === 'hurt') { shake = 1.5; fountain(s, .3, .6, .2, 60, 0xff4a2a, 4) } if (e.t === 'dead') pop(s, '꽝!', 'red', 5, V(1.2, 3.4, 0), 1.1, 190)
      }
    },
    set(a, b) { g = a; ctx = b; if (g.ph === 'result' && !w) { for (const o of [...hur, ...items]) o.count = 0; me.visible = aura.visible = false; w = finale(s, g, ctx, 0, .95, [-4, 4, 3.5, 7, -7, -4]) } },
    tick(dt, t) {
      s.busy = true; const a = w ? null : ctx.arc(), live = a && g.st === 'play' && !a.dead, v = live ? a.v : g.st === 'ready' ? 3 : 0, mv = v * s.real; for (const o of lands) { o.position.x -= w ? 0 : mv; if (o.position.x < -LEN * 1.4) o.position.x += LEN * 4 } shake = Math.max(0, shake - s.real * 3);
      if (w) { cheer(w, t); s.cam.position.set(Math.sin(t * .4) * .5, 2.7, 8); s.cam.lookAt(0, 1.6, 0); return }
      const f = fov + (a && a.pow > 0 ? 7 : 0); if (Math.abs(s.cam.fov - f) > .05) { s.cam.fov += (f - s.cam.fov) * Math.min(1, s.real * 5); s.cam.updateProjectionMatrix() }
      s.cam.position.set(-4.3 + Math.sin(t * 71) * .09 * shake, 3.1 + Math.sin(t * 59) * .09 * shake, 6.1); s.cam.lookAt(3.2, 2.2, -1.2); count(g, ctx); if (!a) { me.visible = aura.visible = false; return }
      const low = a.slide && !a.up; duck += ((low ? 1 : 0) - duck) * Math.min(1, s.real * 20); roll = Math.max(0, roll - s.real * 2.2); if (a.dead) gone = Math.min(1, gone + s.real * 2.5); foot += v * s.real * 2.1; me.position.set(0, a.y + (a.up || !live ? 0 : Math.abs(Math.sin(foot)) * .07) - duck * .12, 0); me.scale.set(.6 * (1 + duck * .12), .6 * (1 - duck * .38), .6); me.rotation.set(gone * 1.4, 0, a.up ? Math.max(-.4, Math.min(.35, a.vy * .03)) - roll * 6.283 * (roll < 1 ? 1 : 0) : 0); me.visible = !(a.inv > 0 && !a.dead && a.pow <= 0 && Math.sin(t * 34) > .2); gallop(me.userData, a.up ? 1 : foot, live || g.st === 'ready' ? a.up ? .8 : 1 : 0); aura.visible = a.pow > 0; aura.position.set(0, a.y + .8, 0);
      if (dt && live) { if (!a.up) spark(s, -.4, .08, rnd(-.2, .3), 0xdfeaff, -rnd(1, 3), rnd(.3, 1.3), rnd(-.3, .5), .4, 4, 1, .8); if (a.pow > 0) for (let i = 0; i < 4; i++) spark(s, rnd(-.8, -.2), a.y + rnd(.2, 1.3), rnd(-.3, .3), any([0xffd24a, 0xff7a2a, 0xffffff]), -rnd(3, 8), rnd(-.4, .6), 0, .5, 0, 1, 2) }
      const n = [0, 0, 0, 0], m = [0, 0, 0]; for (const o of a.ob) put(hur[o.k], n[o.k]++, o.x - a.dist, 0, 0, 1, 0, o.k > 1 ? 0 : -.25, 0, 1); hur.forEach((o, k) => end(o, n[k])); for (const i of a.item) { const k = i.k === 'star' ? 0 : i.k === 'pow' ? 1 : 2; put(items[k], m[k]++, i.x - a.dist, i.y + Math.sin(t * 4 + i.id) * .05, 0, k ? .95 : .55, 0, t * 3.4 + i.id * .5, 0, 1) } items.forEach((o, k) => end(o, m[k]));
    }
  };
};

/* ---------- 선물 배달차 ---------- */
const wheels = (p, w, l) => { for (const x of [-1, 1]) for (const z of [-1, 1]) { const o = mesh(p, new T.CylinderGeometry(.21, .21, .16, 20), mat(0x15151b), x * w, .21, z * l); o.rotation.z = Math.PI / 2; const h = mesh(p, new T.CylinderGeometry(.11, .11, .18, 14), mat(0xd8dce6), x * w, .21, z * l); h.rotation.z = Math.PI / 2 } };
const TRUCK = p => { // 뒤에서 보이는 빨간 배달차. 짐칸에 선물이 가득하다
  wheels(p, .52, .78); const r = mat(0xd80f2c), gd = mat(0xffc648), w = mat(0xfff6e4); mesh(p, rbox(1.14, .3, 2.4, .1), r, 0, .4); mesh(p, rbox(1.08, .82, .86, .16), r, 0, .92, -.7); mesh(p, rbox(.86, .36, .1, .04), mat(0x9ad4ff), 0, 1.06, -.27); mesh(p, rbox(1.12, .3, .5, .08), mat(0x9ad4ff), 0, 1.06, -.78); mesh(p, rbox(1.16, .1, .96, .05), w, 0, 1.36, -.7);
  for (const q of [-1, 1]) { mesh(p, rbox(.08, .34, 1.4, .03), w, q * .55, .7, .45); mesh(p, rbox(.1, .05, 1.42, .02), gd, q * .55, .88, .45) } mesh(p, rbox(1.14, .34, .08, .03), w, 0, .7, 1.16); mesh(p, starGeo(.15, .05), gd, 0, .7, 1.23); mesh(p, rbox(1.18, .12, .1, .04), mat(0xc8ccd8), 0, .32, 1.2);
  const at = (x, y, z, k, c, d, a) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); box1(g, k, k * .84, 0, c, d, a) }; at(-.24, .56, .1, .5, 0x0f8a48, 0xffc648, .2); at(.27, .56, .2, .46, 0x1448c8, 0xffffff, -.15); at(-.22, .56, .75, .44, 0x8a2bd0, 0xffc648, -.2); at(.25, .56, .78, .5, 0xfff0d0, 0xe0142e, .1); at(0, .98, .45, .46, 0xf0203c, 0xffc648, .35) };
const sedan = (c, k) => p => { wheels(p, .5, .7); const m = mat(c), gl = mat(0x24344c); mesh(p, rbox(1.08, .42, 2.2, .16), m, 0, .46); if (k === 0 || k === 3) { mesh(p, rbox(.94, .42, 1.15, .18), gl, 0, .8, -.05); mesh(p, rbox(.9, .1, .96, .05), m, 0, 1.02, -.05); mesh(p, rbox(.92, .08, .7, .04), mat(0xffffff), 0, 1.09, -.05) } else { const h = k === 2 ? 1.3 : .95; mesh(p, rbox(1.08, h, 2.1, .14), m, 0, .5 + h / 2); mesh(p, rbox(.86, .34, .06, .04), gl, 0, .3 + h, 1.04); mesh(p, rbox(1.11, .3, 1.7, .04), gl, 0, .3 + h, -.05); mesh(p, rbox(1.06, .08, 2.04, .04), mat(0xffffff), 0, .53 + h) } if (k === 3) mesh(p, rbox(.4, .16, .2, .05), mat(0xfff0a0), 0, 1.2); mesh(p, rbox(.4, .13, .05, .02), mat(0xf2f2f2), 0, .4, 1.11); mesh(p, rbox(1.1, .1, .1, .04), mat(0xb8bcc8), 0, .28, 1.09); if (k < 2) { const t = mesh(p, new T.TorusGeometry(.2, .065, 8, 22), mat(0x12a050), 0, k ? .72 : .62, 1.13); t.scale.z = .7; mesh(p, ball(.06), mat(0xff2a3a), 0, k ? .54 : .44, 1.18) } };
const CARS = [sedan(0x2f7dff, 0), sedan(0xf4efe4, 1), sedan(0x18a058, 2), sedan(0xffb71e, 3)];
BUILD.car = (s, g0, ctx0) => {
  sky(s, 0x4a3f98, 0x0a0a34, 1.2); s.scene.fog = new T.Fog(0x3a3488, 18, 52); lights(s, 8, [-4, 12, 5], 1.9, 0xc4ccff, 0x3a2e66, .85); s.scene.environmentIntensity = .4; moon(s, 5, 12, -44, 3); s.dotSize = .3; snow(s, 16, 11, 24, 240, 0);
  const LW = 1.5, X = l => (l - 1.5) * LW, LEN = 32, gr = flat(ground(s.scene, 0x9db2ee, 90, 120, .3, -30), x => Math.abs(x) < 4.9); const road = mesh(s.scene, new T.PlaneGeometry(LW * 4 + .5, 120), new T.MeshPhysicalMaterial({ color: 0x2a2540, roughness: .34, metalness: .2, clearcoat: .7, clearcoatRoughness: .22 }), 0, .02, -40, false); road.rotation.x = -Math.PI / 2; road.receiveShadow = true;
  const lands = [0, 1, 2].map(j => {
    const o = new T.Group(), f = [], dash = [], lp = []; for (let i = 0; i < 16; i++) f.push([(i % 2 ? 1 : -1) * rnd(5.4, 12), -15 + i * 2 + rnd(-.6, .6), rnd(1, 1.8), 0]); forest(o, f, 6, .7, .9); for (const q of [-1, 1]) cabin(s, o, q * 5.9, q * 7 - 2 + j, 1.15, q * -.7); snowmen(s, o, [[-4.2, -9, 1.2], [4.2, 3, 1.3]]); for (let i = 0; i < 8; i++) for (const l of [.5, 1.5, 2.5]) dash.push({ p: [X(l), .04, -14 + i * 4], c: hot(0xffffff, 1.1) }); inst(o, new T.BoxGeometry(.09, .02, 1.7), new T.MeshBasicMaterial({ color: 0xffffff }), dash);
    for (let i = 0; i < 16; i++) for (const q of [-1, 1]) lp.push([q * (LW * 2 + .34), .16, -15 + i * 2]); bulbs(s, o, lp, .1, 3.4); const A0 = 5.1; mesh(o, new T.TorusGeometry(A0, .09, 10, 60, Math.PI), gold(), 0, 0, -8); bulbs(s, o, Array.from({ length: 31 }, (_, i) => { const q = (i + .5) / 31 * Math.PI; return [Math.cos(q) * A0, Math.sin(q) * A0, -7.88] }), .1, 3.8); const st = mesh(o, starGeo(.34, .12), mat(0xffc13a, .2, { metalness: .8, emissive: 0xffa51f, emissiveIntensity: 1.4 }), 0, A0 + .15, -7.85); halo(o, 0xffb84a, 2.4, .7, 0, A0, -7.7); o.position.z = -LEN * j; s.scene.add(o); return o });
  const me = new T.Group(); s.scene.add(me); const tr = mesh(me, bake('truck', TRUCK).body, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .26, metalness: .1, clearcoat: 1, clearcoatRoughness: .08 })); for (const q of [-.46, .46]) { mesh(me, rbox(.16, .12, .05, .02), glow(0xff1a22, 2.4), q, .5, 1.23, false); halo(me, 0xff2020, .7, .7, q, .5, 1.3); const b = mesh(me, new T.PlaneGeometry(1.1, 6), new T.MeshBasicMaterial(add({ map: beamTex(), color: hot(0xffe0a0, .55) })), q, .06, -4.2, false); b.rotation.x = -Math.PI / 2; b.rotation.z = Math.PI } lamp(me, 0xffd9a0, 9, 9, 0, 2.6, 2); const fire = [-.35, .35].map(q => halo(me, 0xff8a2a, 1.6, 1.6, q, .35, 1.5));
  const cars = CARS.map((f, k) => crowd(s.scene, bake('car' + k, f).body, 24, { roughness: .2 })), gf = crowd(s.scene, bake('it1', ITEMS[1]).body, 14, { emissive: 0x500810, emissiveIntensity: .4 }), tail = new T.InstancedMesh(rbox(.18, .11, .05, .02), new T.MeshBasicMaterial({ color: 0xffffff }), 150); tail.frustumCulled = false; tail.setColorAt(0, new T.Color(1, 1, 1)); tail.count = 0; s.scene.add(tail); const CR = hot(0xff1420, 2), CO = hot(0xffa010, 3), CD = hot(0x502008, .6), { put, end } = putter();
  let g = g0, ctx = ctx0, w = null, shake = 0, px = 0, bank = 0, spin = 0, fov = 60; const count = counting(s, V(0, 2.4, -2), 5);
  return {
    fit(a) { fov = Math.max(40, Math.min(70, 2 * Math.atan(.46 / a) * 180 / Math.PI)); s.cam.fov = fov },
    arc(ev) {
      for (const e of ev) {
        const x = X(e.x || 0); if (e.t === 'near') { pop(s, '+' + e.v, 'gold', 2.7, V(me.position.x + (x > me.position.x ? -.3 : .3), 2.4, -.6), .4, 150); for (let i = 0; i < 16; i++) spark(s, (x + me.position.x) / 2, .5, rnd(-1, 1), 0xffd24a, rnd(-2, 2), rnd(1, 4), rnd(1, 5), .5, 5, 1, 2.2) } if (e.t === 'pass' && e.n % 10 === 0) pop(s, String(e.n), 'gold', 3, V(0, 2.9, -2), .5, 170);
        if (e.t === 'crash' || e.t === 'smash') { const c = e.t === 'crash'; shake = c ? 1.6 : .8; if (c) spin = 1; else pop(s, '+300', 'gold', 2.6, V(x, 2.2, -1), .3, 150); for (let i = 0; i < 44; i++) spark(s, x, .6, -e.y, any(c ? [0xff5a1a, 0xffffff, 0xffb040] : PARTY), rnd(-5, 5), rnd(1, 7), rnd(-4, 4), rnd(.4, 1), 8, 1, 2.2); if (c) pop(s, '쿵!', 'red', 4, V(me.position.x, 2.6, -1), .5, 190) }
        if (e.t === 'boost') { fountain(s, me.position.x, .5, 1, 60, 0xffa03a, 5); pop(s, '질주!', 'red', 4, V(0, 4.3, -3), .7, 190); shake = .7 } if (e.t === 'gift') { pop(s, '+200', 'gold', 2, V(x, 2, -.4), .25, 140); for (let i = 0; i < 12; i++) spark(s, x, .8, -e.y, any(PARTY), rnd(-2, 2), rnd(1, 4), rnd(-1, 3), .5, 5, 1, 2) }
      }
    },
    set(a, b) { g = a; ctx = b; if (g.ph === 'result' && !w) { for (const o of [...cars, gf, tail]) o.count = 0; me.visible = false; w = finale(s, g, ctx, 0, .95, [-4, 4, 3.5, 7, -8, -5]) } },
    tick(dt, t) {
      s.busy = true; const a = w ? null : ctx.arc(), v = w ? 0 : a && g.st === 'play' ? a.v : g.st === 'ready' ? 7 : 4, mv = v * s.real; for (const o of lands) { o.position.z += mv; if (o.position.z > LEN * .75) o.position.z -= LEN * 3 } shake = Math.max(0, shake - s.real * 2.8); if (w) { cheer(w, t); s.cam.position.set(Math.sin(t * .4) * .5, 2.7, 7.6); s.cam.lookAt(0, 1.45, 0); return }
      const f = fov + (a && a.boost > 0 ? 13 : 0); if (Math.abs(s.cam.fov - f) > .05) { s.cam.fov += (f - s.cam.fov) * Math.min(1, s.real * 4); s.cam.updateProjectionMatrix() } s.cam.position.set(px * .3 + Math.sin(t * 71) * .1 * shake, 4.5 + Math.sin(t * 59) * .1 * shake, 6.4); s.cam.lookAt(px * .2, .35, -5); count(g, ctx); if (!a) { me.visible = false; return }
      const x = X(a.x); bank += ((x - px) / Math.max(.004, s.real || 1) * .035 - bank) * Math.min(1, s.real * 12); px = x; spin = Math.max(0, spin - s.real * 1.3); me.position.set(x, Math.abs(Math.sin(t * 19)) * .02, 0); me.rotation.set(a.boost > 0 ? .05 : 0, -bank * .8 + Math.sin(spin * 12) * spin * .5, bank * .35); me.visible = !(a.inv > 0 && a.boost <= 0 && a.stun <= 0 && Math.sin(t * 34) > .7); for (const o of fire) { o.visible = a.boost > 0; o.scale.setScalar(1.4 + Math.sin(t * 40) * .3) }
      if (dt && a.boost > 0) for (let i = 0; i < 4; i++) { spark(s, x + any([-.35, .35]), .35, 1.4, any([0xff8a2a, 0xffd24a, 0xff4a1a]), rnd(-.5, .5), rnd(-.1, .9), rnd(4, 9), .4, 0, 1, 2.4); spark(s, any([-1, 1]) * rnd(3.2, 6), rnd(.3, 4), -22, 0xbfd8ff, 0, 0, 34, .9, 0, 0, 1.3) } else if (dt) spark(s, x + rnd(-.5, .5), .1, 1.3, 0xb8c4ea, rnd(-.4, .4), rnd(.2, .8), rnd(2, 4), .4, 1, 1, .5);
      const n = [0, 0, 0, 0]; let q = 0; for (const c of a.car) { const k = c.fly || 0, cx = X(c.x) + (c.dir || 0) * k * 9, cy = k ? k * 9 - k * k * 9 : 0, z = -c.y - k * 6; put(cars[c.k], n[c.k]++, cx, cy, z, 1, k * 4, k * 5, (c.dir || 0) * k * -6, 1); if (!k && q < 148) { const on = c.to !== c.l && c.y < 30 && Math.sin(t * 16) > 0; for (const e of [-1, 1]) { put(tail, q, cx + e * .42, .56, z + 1.13); tail.setColorAt(q++, on && Math.sign(c.to - c.l) === e ? CO : c.to !== c.l && c.y < 30 && Math.sign(c.to - c.l) === e ? CD : CR) } } } cars.forEach((o, k) => end(o, n[k])); end(tail, q);
      a.item.forEach((i, k) => put(gf, k, X(i.x), .75 + Math.sin(t * 4 + i.id) * .1, -i.y, 1.05, .2, t * 2.4 + i.id, 0, 1)); end(gf, a.item.length);
    }
  };
};

/* ---------- 선물 짝 맞추기 ---------- */
const PAIRS = [...PANG.slice(0, 6),
  p => { const g = mat(0xffb71e); mesh(p, new T.LatheGeometry([[.02, .34], [.13, .32], [.2, .16], [.24, -.08], [.36, -.24], [.36, -.3], [.02, -.3]].map(a => new T.Vector2(...a)), 28), g); mesh(p, ball(.09), mat(0xb86a08), 0, -.35); for (const q of [-1, 1]) { const b = mesh(p, new T.TorusGeometry(.11, .045, 8, 18), mat(0xe0142e), q * .13, .38, .06); b.rotation.z = q * .5 } mesh(p, ball(.06), mat(0xe0142e), 0, .37, .1) }, // 종
  p => { mesh(p, new T.CylinderGeometry(.16, .16, .5, 24), mat(0xfff4dc), 0, -.06); mesh(p, new T.CylinderGeometry(.33, .36, .08, 28), mat(0xffb71e), 0, -.36); const f = mesh(p, ball(.12), mat(0xff7a14), 0, .33); f.scale.y = 1.6; const h = mesh(p, ball(.065), mat(0xffe27a), 0, .3, .08); h.scale.y = 1.6; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; mesh(p, ball(.075), mat(i % 2 ? 0x12a050 : 0xe0142e), Math.cos(a) * .24, -.29, Math.sin(a) * .24) } }, // 초
  p => { const m = mat(0xf0203c); const a = mesh(p, ball(.27, 26), m, .03, .1); a.scale.set(.95, 1.15, .6); const t = mesh(p, ball(.13, 18), m, -.27, .02); t.scale.set(.8, 1.3, .7); t.rotation.z = .7; mesh(p, rbox(.46, .2, .34, .08), mat(0xffffff), .03, -.3); mesh(p, starGeo(.13, .05), mat(0xffffff), .04, .12, .17) }, // 장갑
  p => { const m = mat(0x35c4ff); for (let i = 0; i < 3; i++) { const g = new T.Group(); g.rotation.z = i * Math.PI / 3; p.add(g); mesh(g, rbox(.1, .86, .1, .03), m); for (const q of [-1, 1]) for (const e of [-1, 1]) { const b = mesh(g, rbox(.07, .24, .09, .02), m, e * .08, q * .29); b.rotation.z = q * e * -.8 } } mesh(p, ball(.11), mat(0xffffff), 0, 0, .04) }, // 눈송이
  p => { const m = mat(0xb4682a), w = mat(0xffffff); mesh(p, ball(.21, 24), m, 0, .25).scale.z = .5; mesh(p, rbox(.3, .4, .18, .09), m, 0, -.08); for (const q of [-1, 1]) { const a = mesh(p, new T.CapsuleGeometry(.085, .2, 4, 12), m, q * .24, .02); a.rotation.z = q * 1.1; const l = mesh(p, new T.CapsuleGeometry(.095, .16, 4, 12), m, q * .13, -.34); l.rotation.z = q * .3; mesh(p, ball(.03), w, q * .08, .29, .1) } for (const y of [.02, -.12]) mesh(p, ball(.04), mat(0xe0142e), 0, y, .1); const s = mesh(p, new T.TorusGeometry(.08, .02, 6, 16, Math.PI), w, 0, .22, .1); s.rotation.z = Math.PI }, // 생강 쿠키
  p => { const m = mat(0x12944a), w = mat(0xffffff); mesh(p, rbox(.3, .5, .24, .1), m, -.06, .04); const f = mesh(p, rbox(.5, .26, .24, .11), m, .06, -.27); f.rotation.z = .1; mesh(p, rbox(.4, .18, .32, .07), w, -.06, .33); mesh(p, ball(.12), mat(0xffc648), .26, -.24, .05); for (const y of [.12, -.04]) mesh(p, rbox(.31, .05, .25, .02), mat(0xffc648), -.06, y) }]; // 양말
BUILD.pair = (s, g0, ctx0) => {
  s.scene.background = new T.Color(0x04140c); lights(s, 7, [-3, 6, 9], 2.6, 0xfff2e0, 0x2c5040, 1.35); s.scene.environmentIntensity = .55; s.dotSize = .3; curtain(s, 0x0c5a34, 0x02200f, -3.2); const cu = s.scene.children[s.scene.children.length - 1]; cu.position.y = 0; cu.scale.y = 1.7; bokeh(s, 24, 14, 14, -2.4, 0, .9);
  const B = new T.Group(); s.scene.add(B); const FX = 3.62, FY = 4.62, fr = wood(0x7a3a1c, 1, 5); for (const q of [-1, 1]) { mesh(B, rbox(.34, FY * 2 + .34, .5, .12), fr, q * FX, 0, -.1); mesh(B, rbox(FX * 2 + .34, .34, .5, .12), fr, 0, q * FY, -.1); mesh(B, new T.BoxGeometry(.045, FY * 2 - .3, .05), gold(.2), q * (FX - .19), 0, .14); mesh(B, new T.BoxGeometry(FX * 2 - .34, .045, .05), gold(.2), 0, q * (FY - .19), .14); for (const y of [-1, 1]) mesh(B, starGeo(.26, .1), gold(.15), q * FX, y * FY, .22) } mesh(B, new T.PlaneGeometry(FX * 2, FY * 2), velvet(0x0f6a3e, 3, 4), 0, 0, -.34, false).receiveShadow = true;
  const edge = []; for (let i = 0; i < 15; i++) { const u = i / 14 * 2 - 1; edge.push([u * FX, FY, .2], [u * FX, -FY, .2]); if (i && i < 14) edge.push([FX, u * FY, .2], [-FX, u * FY, .2]) } bulbs(s, B, edge, .06, 3.4);
  const tiles = new T.InstancedMesh(rbox(.94, .94, .34, .11), new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: .24, clearcoat: 1, clearcoatRoughness: .08 }), 56), back = new T.InstancedMesh(rbox(.95, .95, .2, .09), new T.MeshPhysicalMaterial({ color: 0xc01028, roughness: .3, clearcoat: 1 }), 56); for (const o of [tiles, back]) { o.frustumCulled = false; o.castShadow = o.receiveShadow = true; o.count = 0; B.add(o) } tiles.setColorAt(0, new T.Color(1, 1, 1));
  const kinds = PAIRS.map((f, k) => crowd(B, bake('pr' + k, f).body, 12, {})), bars = Array.from({ length: 9 }, () => { const o = mesh(B, rbox(1, .1, .1, .04), glow(0xffc83a, 2.6), 0, 0, .55, false); o.visible = false; return o }), ring = mesh(B, new T.TorusGeometry(.56, .05, 8, 4), glow(0xffd24a, 2.4), 0, 0, .2, false); ring.rotation.z = Math.PI / 4;
  const { put, end } = putter(), C = new T.Color(), ray = new T.Raycaster(), PL = new T.Plane(V(0, 0, 1), -.2), X = c => c - 2.5, Y = r => r - 3.5, cl = (v, m) => Math.max(-.72, Math.min(m - .28, v)); let g = g0, ctx = ctx0, w = null, shake = 0, bad = null; const count = counting(s, V(0, .2, 2), 6);
  return {
    fit(a) { s.cam.fov = 2 * Math.atan(Math.max(7.8 / a, 9.9) / 2 / 14) * 180 / Math.PI },
    pick(x, y) { ray.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), s.cam); const p = ray.ray.intersectPlane(PL, V(0, 0, 0)); return p && [p.x + 2.5, p.y + 3.5] },
    arc(ev) {
      for (const e of ev) {
        if (e.t === 'link') { for (const [c, r] of [[e.x, e.y], [e.x0, e.y0]]) for (let i = 0; i < 18; i++) { const q = rnd(0, 6.283), v = rnd(1, 4); spark(s, X(c), Y(r), .5, any([0xffd24a, 0xffffff, 0xff4a5a]), Math.cos(q) * v, Math.sin(q) * v, rnd(0, 2), rnd(.3, .7), 3, 1.5, 2) } const o = pop(s, String(e.v), e.n > 4 ? 'red' : 'gold', 2.6 + Math.min(1.4, e.n * .12), V(Math.max(-2, Math.min(2, X(e.x))), Y(e.y) + .3, 1.5), .4, 150); o.renderOrder = 20 }
        if (e.t === 'miss') bad = { c: e.x, r: e.y, t: s.time }; if (e.t === 'clear') { shake = 1; pop(s, '대박!', 'red', 6, V(0, 0, 2), .8, 190); burst(s, V(0, 0, 1), 60, PARTY, 'paper', 5); party(s, 5, [-3, 3, -2, 4, -1, 0], .7, .15) } if (e.t === 'mix') shake = .6
      }
    },
    set(a, b) { g = a; ctx = b; if (g.ph === 'result' && !w) { B.visible = false; w = finale(s, g, ctx, -2.6, 1.35, [-4, 4, 0, 4, -2, -1]) } },
    tick(dt, t) {
      s.busy = true; if (w) { cheer(w, t); s.cam.position.set(Math.sin(t * .4) * .5, .6, 13); s.cam.lookAt(0, .1, 0); return }
      const a = ctx.arc(); count(g, ctx); shake = Math.max(0, shake - s.real * 3); s.cam.position.set(Math.sin(t * .35) * .22 + Math.sin(t * 73) * .07 * shake, Math.sin(t * 61) * .07 * shake, 14); s.cam.lookAt(0, 0, 0); if (!a) { ring.visible = false; return }
      const hint = g.st === 'play' && a.idle > 6 ? a.move() : null, n = Array(12).fill(0); let q = 0; ring.visible = !!a.sel; if (a.sel) { ring.position.set(X(a.sel[0]), Y(a.sel[1]), .3); ring.scale.setScalar(1.12 + Math.sin(t * 8) * .04) }
      const T0 = g.st === 'ready' ? s.time - .3 : a.t + 9 * (a.lv ? 0 : 1); a.b.forEach((l, c) => l.forEach((o, r) => {
        if (!o) return; const on = a.sel && a.sel[0] === c && a.sel[1] === r, hh = hint && hint.some(p => p[0] === c && p[1] === r), u = Math.max(0, Math.min(1, (T0 - o.born) * 4)), k = u * u * (3 - 2 * u) + .001, sh = bad && bad.c === c && bad.r === r && t - bad.t < .35 ? Math.sin((t - bad.t) * 50) * .08 : 0, x = X(c) + sh, y = Y(r), z = on ? .22 : hh ? .08 + Math.sin(t * 9) * .08 : 0, ry = (1 - u) * 3;
        put(tiles, q, x, y, z - .02, k, 0, ry, 0); tiles.setColorAt(q, C.set(on ? 0xffe08a : hh ? 0xffedc0 : 0xf6e9cf)); put(back, q++, x, y, z - .2, k, 0, ry, 0); put(kinds[o.k], n[o.k]++, x, y - (o.k === 2 ? .02 : 0), z + .34, k * .78 * (on ? 1.1 : 1), .22, (on ? Math.sin(t * 5) * .5 : Math.sin(t * 1.2 + c * .7 + r * .4) * .16) + ry, o.k === 5 ? .5 : 0, 1)
      })); end(tiles, q); end(back, q); kinds.forEach((o, k) => end(o, n[k])); let b = 0; for (const f of a.fx) for (let i = 1; i < f.p.length && b < 9; i++) { const [x0, y0] = f.p[i - 1].map((v, j) => cl(v, j ? 8 : 6)), [x1, y1] = f.p[i].map((v, j) => cl(v, j ? 8 : 6)), o = bars[b++], h = 1 - f.t / .42; o.visible = true; o.position.set(X((x0 + x1) / 2), Y((y0 + y1) / 2), .55); o.scale.set(Math.max(.1, Math.abs(x1 - x0)) + .1, Math.max(1.2 * h, Math.abs(y1 - y0) * 10 + (y1 !== y0 ? 1 : 0)), 1.2 * h + .01); if (x0 === x1) o.scale.x = .12 * h + .01 } for (; b < 9; b++) bars[b].visible = false;
    }
  };
};

/* ---------- 눈싸움 대작전: 하늘에 뜬 눈섬에서 대포로 겨룬다 ---------- */
const barrel = (p, c) => { const b = new T.Group(); b.position.set(0, .62, .72); p.add(b); const t = mesh(b, new T.CylinderGeometry(.2, .29, 1, 24), lacquer(c), .34); t.rotation.z = -Math.PI / 2; mesh(b, ball(.29), lacquer(c), -.14); for (const [x, r] of [[.84, .215], [.4, .26], [-.1, .3]]) mesh(b, new T.TorusGeometry(r, .05, 10, 26), gold(), x).rotation.y = Math.PI / 2; const h = mesh(b, new T.CircleGeometry(.16, 20), mat(0x0a0508, 1), .851, 0, 0, false); h.rotation.y = Math.PI / 2; const w = mesh(p, new T.TorusGeometry(.27, .06, 10, 26), wood(0x9a5a30, 1), 0, .3, 1.02); for (let i = 0; i < 3; i++) mesh(w, new T.BoxGeometry(.5, .05, .05), gold(), 0, 0).rotation.z = i * 1.047; return b };
function snowland(p) { // 높이가 바뀌는 눈섬
  const X = Array.from({ length: 88 }, (_, k) => -7.25 + k / 6), rows = [[-1.7, -.5, 0xd8e6ff], [-1.4, -.05, 0xffffff], [-.6, .04, 0xffffff], [.3, .02, 0xffffff], [1, -.03, 0xffffff], [1.25, -.2, 0xf4f8ff], [1.32, -.55, 0xa8d4ff], [1.28, .35, 0x5a9cec], [1.1, .7, 0x3a62c0], [.7, 1, 0x232a70]], m = rows.length, n = X.length, pos = new Float32Array(n * m * 3), uv = [], col = [], ix = [], C = new T.Color();
  X.forEach((x, i) => rows.forEach(([z, , c], j) => { uv.push(x * .22, j * .16); C.set(c); if (j > 5) C.multiplyScalar(.85 + .3 * Math.abs(Math.sin(x * 2.3 + j))); col.push(C.r, C.g, C.b); if (i && j) { const a = (i - 1) * m + j - 1, b = a + 1, d = i * m + j - 1, e = d + 1; ix.push(a, b, d, d, b, e) } }));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(ix); const o = mesh(p, g, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .5, clearcoat: .5, clearcoatRoughness: .3, side: T.DoubleSide, normalMap: tx('snow_n', 1), normalScale: n2(.55), emissive: 0x20406a, emissiveIntensity: .18 })); o.frustumCulled = false;
  return (h, Y) => { X.forEach((x, i) => { const y = Y(h, x) - (Math.abs(x) > 7.05 ? .12 : 0), bot = -1.5 - Math.cos(x / 7.25 * 1.5) * 1.5 - Math.abs(Math.sin(x * 1.7)) * .45, tilt = Math.max(-1, Math.min(1, x / 7.25)); rows.forEach(([z, d], j) => { const k = (i * m + j) * 3, in1 = j > 6 ? d * .07 * tilt * -1 : 0; pos[k] = x + in1 * 4; pos[k + 1] = j < 7 ? y + d : y - .55 + (bot - y + .55) * d; pos[k + 2] = z + (j > 6 ? Math.sin(x * 3.1 + j) * .12 : 0) }) }); g.attributes.position.needsUpdate = true; g.computeVertexNormals() };
}
BUILD.snow = (s, g0, ctx0) => {
  sky(s, 0x4a55b8, 0x080b34, 1.5); s.scene.fog = new T.Fog(0x3c489c, 30, 80); lights(s, 11, [-6, 14, 11], 1.75, 0xb4c8ff, 0x34347a, .85); s.scene.environmentIntensity = .34; moon(s, 11, 17, -40, 3.4); s.dotSize = .34; snow(s, 22, 20, 8, 300, -4); const N = g0.seats.length, K = N > 4 ? .5 : .6;
  ground(s.scene, 0x9fb4ee, 120, 60, .6, -14).position.y = -3.4; const f = []; for (let i = 0; i < 22; i++) f.push([-24 + i * 2.3 + rnd(-.5, .5), rnd(-22, -11), rnd(1.6, 2.9), -3.4]); forest(s.scene, f, 7, .7, .85); bigTree(s, s.scene, 6.4, -11, 2, -3.4); for (const [x, z, r] of [[-7.5, -9.5, .4], [-1.6, -12, .1], [12, -13, -.4]]) cabin(s, s.scene, x, z, 1.7, r).position.y = -3.4; for (let i = 0; i < 6; i++) { const o = mesh(s.scene, new T.ConeGeometry(rnd(7, 10), rnd(9, 14), 6), mat(0x8fa2e4, .8), -32 + i * 13, 0, -36, false); o.rotation.y = i } lamp(s.scene, 0xffc070, 26, 20, 0, 5, 7);
  const land = snowland(s.scene), set = land, who = {}; let h = g0.h.slice(), to = null, from = null;
  for (const i of g0.seats) { const o = new T.Group(), m = folk(o, i), b = new T.Group(), hue = HUE[i % 6]; m.scale.setScalar(K); b.scale.setScalar(K * 1.2); o.add(b); const bar = barrel(b, hue), heap = mesh(o, ball(.75), mat(0xffffff, .7, { normalMap: tx('snow_n', 2) }), 0, 0, .1), ring = mesh(o, new T.TorusGeometry(.6, .07, 8, 30), glow(0xffc13a, 1.8), 0, .08, .1, false); ring.rotation.x = Math.PI / 2; heap.scale.set(1, .6, .8); heap.visible = false; o.position.set(g0.x[i], 0, 0); s.scene.add(o); who[i] = { o, m, b, bar, heap, ring, a: g0.x[i] < 0 ? 50 : 130, jolt: 0, dead: g0.hp[i] <= 0, kick: 0 } }
  const balls = [0, 1, 2].map(() => { const o = mesh(s.scene, ball(.24, 26), mat(0xffffff, .6, { emissive: 0x9fd0ff, emissiveIntensity: .55, normalMap: tx('snow_n', 1) })); halo(o, 0x9fd8ff, 1.5, 1); o.visible = false; return o }), dots = Array.from({ length: 13 }, (_, i) => { const o = mesh(s.scene, ball(.11 - i * .004, 12), glow(0xffd24a, 2.2), 0, 0, .9, false); o.visible = false; return o });
  let g = g0, ctx = ctx0, shot = 0, done = [], hurtN = g0.sn + g0.st, w = null, base = 9, D = 20, zoom = 1, fx = 0, fy = 4, shake = 0, aimKey = '', first = true;
  const boom = (q, kind) => { const k = kind === 'big' ? 1.7 : kind === 'tri' ? .75 : 1, [x, y] = [q[0] / 100, q[1] / 100]; shake = Math.max(shake, k); for (let i = 0; i < 85 * k; i++) { const a = rnd(0, 6.283), v = rnd(1.5, 7) * Math.sqrt(k); spark(s, x, y + .1, .5, any([0xffffff, 0xbfe4ff, 0x7fc0ff, 0xffe0a0]), Math.cos(a) * v, Math.abs(Math.sin(a)) * v + 1, rnd(-1, 2.5), rnd(.5, 1.3), 6, 1, 1.7) } burst(s, V(x, y + .2, .6), Math.round(14 * k), [0xffffff, 0xdcecff], 'coal', 5, 1.2); const r = mesh(s.scene, new T.TorusGeometry(1, .09, 8, 44), new T.MeshBasicMaterial(add({ color: hot(0xbfe8ff, 1.8) })), x, y, .9, false); s.go(.45, u => { r.scale.setScalar(.2 + u * 1.7 * k); r.material.opacity = 1 - u }, 0, EASE, () => { s.scene.remove(r); r.geometry.dispose(); r.material.dispose() }) };
  return {
    fit(a) { base = 7.7 / a; s.cam.fov = w ? 42 : 2 * Math.atan(base / D) * 180 / Math.PI },
    set(a, b) {
      g = a; ctx = b; if (first) { set(h, ctx.snY); shot = g.shot && g.st !== 'fly' ? g.shot.n : 0; done = [1, 1, 1] }
      if (g.ph === 'result') { if (!w) { for (const i in who) { who[i].o.visible = false; drop(s, 'p' + i) } balls.concat(dots).forEach(o => o.visible = false); s.scene.traverse(o => { if (o.geometry && o.geometry.attributes.uv && o.geometry.index && o.geometry.attributes.position.count === 880) o.visible = false }); w = finale(s, g, ctx, -3.3, .95, [-4, 4, 1, 5, -8, -4]) } return }
      if (g.shot && g.shot.n !== shot && g.st !== 'aim') { shot = g.shot.n; done = []; const q = who[g.shot.i]; q.a = g.shot.a; q.kick = 1 } if (g.st === 'boom' && g.shot) g.shot.balls.forEach((q, k) => { if (!done[k]) { done[k] = 1; if (q.hit) boom(q.hit, g.shot.k) } });
      if (g.h.some((y, k) => y !== h[k])) { const p = h.slice(), n = g.h.slice(); h = n; if (first) set(h, ctx.snY); else s.go(.3, u => set(p.map((y, k) => y + (n[k] - y) * u), ctx.snY)) }
      const key = g.sn + g.st; if (key !== hurtN) { hurtN = key; if (!first && (g.st === 'boom' || g.st === 'storm')) { for (const i in g.hurt) { const q = who[i]; q.jolt = 1; const y = ctx.snY(h, g.x[i]); pop(s, '-' + g.hurt[i], 'red', g.hurt[i] > 30 ? 3.8 : 2.8, V(g.x[i], y + 4.4, 1.6), 1.1, 170) } if (g.st === 'storm') { shake = .8; pop(s, '눈보라!', 'white', 9, V(0, 8.5, 1), 1.4, 130); for (let i = 0; i < 260; i++) spark(s, rnd(-9, 9), rnd(0, 13), rnd(-1, 2), 0xffffff, rnd(5, 11), rnd(-3, 0), 0, rnd(.8, 1.9), 1, .2, 1.3) } else if (Object.keys(g.hurt).some(i => +i !== g.shot.i && g.hurt[i] > 38)) pop(s, '명중!', 'gold', 7, V(0, 9, 1), 1, 170) } }
      for (const i of g.seats) { const q = who[i], hp = g.hp[i]; if (hp <= 0 && !q.dead) { q.dead = true; if (!first) { fountain(s, g.x[i], ctx.snY(h, g.x[i]) + .3, .6, 70, 0xffffff, 5); q.heap.visible = true; s.go(.4, k => q.heap.scale.set(k, .6 * k, .8 * k), 0, BACK) } } q.m.visible = q.b.visible = !q.dead; q.heap.visible = q.dead; const nm = `<b>${ctx.esc(ctx.players[i].name.slice(0, N > 4 ? 3 : 6))}</b><i class="hpb${hp < 35 ? ' low' : ''}"><i style="width:${hp}%"></i></i>`; label(s, 'p' + i, nm, () => q.o.position.clone().add(V(0, 3.3 * K + .45, .3)), (g.turn === i && g.st === 'aim' ? 'turn ' : '') + (q.dead ? 'dead' : '')) }
      first = false;
    },
    tick(dt, t) {
      s.busy = true; shake = Math.max(0, shake - s.real * 2.2); if (w) { cheer(w, t); if (s.cam.fov !== 42) { s.cam.fov = 42; s.cam.updateProjectionMatrix() } s.cam.position.set(Math.sin(t * .4) * .5, -.5, 8); s.cam.lookAt(0, -1.7, 0); return }
      const me = ctx.aim(), u = g.st === 'fly' ? ctx.elapsed(g.dur) : 9; let tx1 = 0, ty1 = 0, tz = 1;
      for (const i of g.seats) { const q = who[i], y = ctx.snY(h, g.x[i]), on = g.turn === i && g.st === 'aim'; q.o.position.y += ((y || 0) - q.o.position.y) * Math.min(1, s.real * 9); q.jolt = Math.max(0, q.jolt - s.real * 1.4); q.kick = Math.max(0, q.kick - s.real * 3); q.ring.visible = on; q.ring.scale.setScalar(1 + Math.sin(t * 5) * .12); if (me && i === ctx.me) q.a = me.a; let d = q.a * Math.PI / 180 - q.bar.rotation.z; q.bar.rotation.z += d * Math.min(1, s.real * 14); q.bar.position.x = -Math.cos(q.bar.rotation.z) * .3 * q.kick; { const c = Math.cos(q.bar.rotation.z); q.m.position.x = -c * .42; q.b.position.x = c * .22; q.b.rotation.y = 0 } q.m.rotation.set(0, (Math.PI / 2 - q.a * Math.PI / 180) * .55, Math.sin(q.jolt * 22) * .3 * q.jolt); q.m.position.y = on ? Math.abs(Math.sin(t * 4)) * .1 : 0 }
      balls.forEach((o, k) => { const b = g.st === 'fly' && g.shot.balls[k]; o.visible = !!b && u * 1000 < b.T && u >= 0; if (!b) return; if (!o.visible) { if (u * 1000 >= b.T && !done[k]) { done[k] = 1; if (b.hit) boom(b.hit, g.shot.k) } return } const e = Math.min(b.pts.length - 1.001, u * 15), j = Math.floor(e), v = e - j, A = b.pts[j], B = b.pts[j + 1]; o.position.set((A[0] + (B[0] - A[0]) * v) / 100, (A[1] + (B[1] - A[1]) * v) / 100, .72); o.scale.setScalar(g.shot.k === 'big' ? 1.9 : g.shot.k === 'tri' ? .85 : 1.15); o.rotation.z = -t * 9; if (dt) for (let q = 0; q < 3; q++) spark(s, o.position.x + rnd(-.12, .12), o.position.y + rnd(-.12, .12), .7, any([0xffffff, 0x9fd8ff, 0xffd88a]), rnd(-.4, .4), rnd(-.4, .4), 0, rnd(.4, .9), .6, 1, 1.4); if (k === (g.shot.balls.length > 1 ? 1 : 0)) { tx1 = o.position.x * .8; ty1 = o.position.y; tz = 1.18 } });
      if (g.st === 'boom' && g.shot) { const b = g.shot.balls.find(q => q.hit); if (b) { tx1 = b.hit[0] / 100; ty1 = b.hit[1] / 100 + 1; tz = 1.55 } } else if (g.st === 'aim' && !me) { tx1 = g.x[g.turn]; ty1 = 3; tz = 1.15 }
      const k = me ? me.a + '/' + me.p + '/' + g.sn : ''; if (k !== aimKey) { aimKey = k; const p = me ? ctx.snFly(h, [], g.x[ctx.me], me.a, me.p, 0).pts : []; dots.forEach((o, i) => { const q = p[i + 1]; o.visible = !!q && i + 2 < p.length; if (q) o.position.set(q[0] / 100, q[1] / 100, .9) }) } if (me) dots.forEach((o, i) => o.scale.setScalar(1 + Math.sin(t * 7 - i * .7) * .22));
      const e = Math.min(1, s.real * 3.2); zoom += (tz - zoom) * e; const HW = 7.7 / zoom, HH = base / zoom; fx += (Math.max(HW - 7.7, Math.min(7.7 - HW, tx1)) - fx) * e; fy += (Math.max(HH - 2.7, Math.min(base * 2 - 2.7 - HH, tz > 1 ? ty1 : base - 2.7)) - fy) * e; s.cam.position.set(fx + Math.sin(t * 71) * .14 * shake, fy + 1.4 + Math.sin(t * 59) * .14 * shake, D / zoom); s.cam.lookAt(fx, fy, 0);
    }
  };
};

/* ---------- 산타 땅따먹기 ---------- */
const MC = 1.12, cellAt = c => { const k = c % 5, q = [[2.5 - k, 2.5], [-2.5, 2.5 - k], [-2.5 + k, -2.5], [2.5, -2.5 + k]][c / 5 | 0]; return [q[0] * MC, q[1] * MC] };
const house = (lv, hue) => p => {
  const c = mat(hue, .35), wh = mat(0xfff6e4, .5), sn = mat(0xffffff, .6), lit = mat(0xffc24a, .4), roof = (w, h, d, y) => { const o = mesh(p, new T.ConeGeometry(w, h, 4), c, 0, y + h / 2); o.rotation.y = Math.PI / 4; o.scale.z = d; return o };
  if (lv === 1) { mesh(p, new T.CylinderGeometry(.2, .24, .07, 18), sn, 0, .035); mesh(p, new T.CylinderGeometry(.026, .026, .62, 8), mat(0xffc969, .3), -.08, .33); const h = new T.Shape(); h.moveTo(0, 0); h.lineTo(.36, .14); h.lineTo(0, .28); mesh(p, new T.ExtrudeGeometry(h, { depth: .04, bevelEnabled: false }), c, -.06, .36, -.02); return }
  const H = [0, 0, .26, .56, .5][lv], W = [0, 0, .42, .4, .56][lv]; mesh(p, rbox(W + .14, .05, W + .14, .02), sn, 0, .025); mesh(p, rbox(W, H, W, .03), wh, 0, H / 2 + .04); for (let y = .16; y < H; y += .17) for (const x of [-.1, .1]) for (const a of [0, 1]) mesh(p, new T.BoxGeometry(a ? .02 : .08, .09, a ? .08 : .02), lit, a ? W / 2 + .005 : x, y + .03, a ? x : W / 2 + .005);
  if (lv < 4) { roof(W * .86, .27, 1, H + .03); mesh(p, ball(.05, 10), sn, 0, H + .31) } else { for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { mesh(p, new T.CylinderGeometry(.09, .1, .74, 14), wh, x * .27, .4, z * .27); mesh(p, new T.ConeGeometry(.13, .24, 14), c, x * .27, .89, z * .27) } mesh(p, new T.CylinderGeometry(.16, .18, .56, 18), wh, 0, .8); mesh(p, new T.ConeGeometry(.23, .4, 18), c, 0, 1.27); mesh(p, starGeo(.17, .06), mat(0xffc13a, .3), 0, 1.58) }
};
const PIP = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }, DUP = { 1: [0, 0], 6: [Math.PI, 0], 2: [-Math.PI / 2, 0], 5: [Math.PI / 2, 0], 3: [0, Math.PI / 2], 4: [0, -Math.PI / 2] };
const dieMats = () => [3, 4, 1, 6, 2, 5].map(v => new T.MeshPhysicalMaterial({ roughness: .22, clearcoat: 1, map: drawTex(128, 128, x => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 128, 128); for (const q of PIP[v]) { x.fillStyle = v === 1 ? '#d3142b' : '#26101a'; x.beginPath(); x.arc(30 + q % 3 * 34, 30 + (q / 3 | 0) * 34, v === 1 ? 20 : 12, 0, 7); x.fill() } }, 'die' + v) }));
BUILD.marble = (s, g0, ctx0) => {
  s.scene.background = new T.Color(0x18225a); s.scene.fog = new T.Fog(0x202c72, 16, 34); lights(s, 7, [4, 11, 6], 1.15, 0xb0c0ff, 0x1c1c5a, .55); s.scene.environmentIntensity = .24; s.dotSize = .24; ground(s.scene, 0x6f88cc, 60, 50).position.y = -.55; const f = []; for (let i = 0; i < 14; i++) f.push([-10 + i * 1.6 + rnd(-.3, .3), rnd(-10.5, -7.6), rnd(.9, 1.6), -.5]); for (const [x, z] of [[-5.4, -3.6], [5.5, -3.4], [-5.8, -.6], [5.9, -.4], [-5.9, 2.4], [6, 2.6]]) f.push([x, z, rnd(.7, 1), -.5]); forest(s.scene, f, 7, .75, .8); cabin(s, s.scene, 3.1, -6.6, 1, -.25).position.y = -.5; cabin(s, s.scene, -3.2, -6.7, 1, .3).position.y = -.5; snowmen(s, s.scene, [[-5, -4.9, .9, -.5], [5, -5, .9, -.5]]); snow(s, 14, 9, 14, 170, -.5); lamp(s.scene, 0xffb866, 10, 11, 0, 4, .6); lamp(s.scene, 0xffc890, 7, 8, 0, 3, 5.6);
  const B = MC * 6, PX = 1344, U = PX / 6, bd = new T.Group(); s.scene.add(bd); const cv = document.createElement('canvas'); cv.width = cv.height = PX; const x2 = cv.getContext('2d'), tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8; const SIDE = ['#1f7f8f', '#7a3aa8', '#c26a14', '#b3172e'], css = i => '#' + HUE[i % 6].toString(16).padStart(6, '0');
  const paint = g => {
    const x = x2, w = PX; let q = x.createRadialGradient(w / 2, w / 2, 40, w / 2, w / 2, w * .7); q.addColorStop(0, '#a8142c'); q.addColorStop(.6, '#6e0a20'); q.addColorStop(1, '#3a0414'); x.fillStyle = q; x.fillRect(0, 0, w, w); x.strokeStyle = '#ffffff16'; x.lineWidth = 5; x.lineCap = 'round'; flake(x, w / 2, w / 2, 300); x.textAlign = 'center'; x.textBaseline = 'middle';
    ctx0.city.forEach(([n, P], c) => {
      const [a, b] = cellAt(c), X = (a / B + .5) * w - U / 2, Y = (b / B + .5) * w - U / 2, o = g.own[c], cr = c % 5 === 0; x.fillStyle = '#5a1c06'; x.fillRect(X, Y, U, U); q = x.createLinearGradient(X, Y, X, Y + U); const K = cr ? ['#ffe9a8', '#e8a72e'] : P ? ['#fffdf4', '#efe2c4'] : ['#c8f0d4', '#4fae78']; q.addColorStop(0, K[0]); q.addColorStop(1, K[1]); x.fillStyle = q; x.beginPath(); x.roundRect(X + 5, Y + 5, U - 10, U - 10, 20); x.fill();
      if (P) { x.save(); x.clip(); if (o) { x.globalAlpha = .42; x.fillStyle = css(o[0]); x.fillRect(X, Y, U, U); x.globalAlpha = 1 } x.fillStyle = SIDE[c / 5 | 0]; x.fillRect(X, Y, U, 24); x.fillStyle = o ? '#2a0a12' : '#fff3d0'; x.fillRect(X, Y + U - 62, U, 62); x.restore(); x.font = `900 ${n.length > 3 ? 48 : 58}px ${FONT}`; x.fillStyle = '#2a0a12'; x.fillText(n, X + U / 2, Y + U - 94); x.font = `900 40px ${FONT}`; x.fillStyle = o ? '#ffd85e' : '#8a4a10'; x.fillText(o ? '통행 ' + g.toll[c] : '금화 ' + P, X + U / 2, Y + U - 32) }
      else { x.font = `900 50px ${FONT}`; x.fillStyle = cr ? '#7a0f22' : '#0a3a22'; const L = n.split(' '); if (c === 10) L.push('금화 ' + g.fund); L.forEach((l, k) => x.fillText(l, X + U / 2, Y + U - 40 - (L.length - 1 - k) * 54)) }
      if (o) { x.strokeStyle = css(o[0]); x.lineWidth = 12; x.beginPath(); x.roundRect(X + 9, Y + 9, U - 18, U - 18, 16); x.stroke() }
    }); x.strokeStyle = '#f0c050'; x.lineWidth = 8; x.strokeRect(U + 6, U + 6, w - U * 2 - 12, w - U * 2 - 12); tex.needsUpdate = true;
  };
  mesh(bd, rbox(B + .35, .45, B + .35, .16), mat(0x6a3216, .3), 0, -.25); const tp = mesh(bd, new T.PlaneGeometry(B, B), new T.MeshStandardMaterial({ map: tex, roughness: .42 }), 0, .005, 0); tp.rotation.x = -Math.PI / 2; tp.castShadow = false; const E2 = B / 2 + .1; for (const q of [-1, 1]) { mesh(bd, new T.CylinderGeometry(.09, .09, B + .2, 12), candy(18), q * E2, .02).rotation.x = Math.PI / 2; mesh(bd, new T.CylinderGeometry(.09, .09, B + .2, 12), candy(18), 0, .02, q * E2).rotation.z = Math.PI / 2; for (const r of [-1, 1]) mesh(bd, ball(.19), gold(), q * E2, .06, r * E2) } bulbs(s, bd, Array.from({ length: 48 }, (_, i) => { const u = i % 12 / 12 * 2 - 1, a = [[u, -1], [1, u], [-u, 1], [-1, -u]][i / 12 | 0]; return [a[0] * (E2 + .13), -.06, a[1] * (E2 + .13)] }), .06, 3.4);
  bigTree(s, bd, 0, -.95, .5); gifts(bd, [[-.75, -.6, .3, 0, .3], [.75, -.65, .28, 2, -.3], [1.35, -1.2, .34, 3, .4], [-1.4, -1.2, .34, 1, -.4]]); snowmen(s, bd, [[cellAt(5)[0], cellAt(5)[1] - .3, .32]]); { const [a, b] = cellAt(15), o = sleigh(s, bd); o.scale.setScalar(.2); o.position.set(a, .02, b - .25); const [c, d] = cellAt(10), t = trophy(bd, .24); t.position.set(c, .02, d - .28) } for (const c of [3, 8, 13, 18]) { const [a, b] = cellAt(c), o = gift(bd, .26, ...GIFTS[c % 5]); o.position.set(a, .02, b - .28); o.rotation.y = .4 }
  const N = g0.seats.length, who = {}, TK3 = N > 4 ? .26 : .31, spot = (i, c) => { const z = g0.seats.indexOf(i), [a, b] = cellAt(c), n = N > 2 ? 2 : N, col = Math.ceil(N / n); return V(a + (N > 1 ? (z % col - (col - 1) / 2) * (col > 2 ? .33 : .46) : 0), .02, b + (z / col | 0) * .32 + .02) };
  for (const i of g0.seats) { const o = new T.Group(), m = folk(o, i), r = mesh(o, new T.TorusGeometry(1, .17, 8, 30), glow(HUE[i % 6], 1), 0, .1, 0, false); r.rotation.x = Math.PI / 2; o.scale.setScalar(TK3); o.position.copy(spot(i, g0.at[i])); bd.add(o); who[i] = { o, m, r, c: g0.at[i] } }
  const dice = [0, 1].map(k => { const o = mesh(bd, X.Box ? new X.Box(.62, .62, .62, 3, .09) : new T.BoxGeometry(.62, .62, .62), dieMats()); o.position.set(k ? .5 : -.5, .33, .85); return o }), homes = {}, sel = mesh(bd, new T.PlaneGeometry(MC * .98, MC * .98), new T.MeshBasicMaterial(add({ color: hot(0xffc13a, .55) })), 0, .03, 0, false); sel.rotation.x = -Math.PI / 2;
  let g = g0, ctx = ctx0, first = true, noteN = 0, rollN = 0, key = '', w = null, shown = 0; const face = (o, v, k) => o.rotation.set(DUP[v][0], 0, DUP[v][1]);
  return {
    fit(a) { s.cam.fov = w ? 42 : a < .95 ? 48 : a < 1.2 ? 44 : 38 },
    set(a, b) {
      g = a; ctx = b; if (g.ph === 'result') { if (!w) { bd.visible = false; drop(s, 'turn'); w = finale(s, g, ctx, -.5, .95, [-4, 4, 3, 6, -7, -4]) } return }
      const k2 = JSON.stringify([g.own, g.fund, g.toll]); if (k2 !== key) { key = k2; paint(g) }
      for (let c = 0; c < 20; c++) { const o = g.own[c], k = o ? o.join() : '', h = homes[c]; if ((h ? h.k : '') === k) continue; if (h) { bd.remove(h.o); h.o.material.dispose(); delete homes[c] } if (o) { const n = mesh(bd, bake('hs' + o[1] + HUE[o[0] % 6], house(o[1], HUE[o[0] % 6])).body, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .35, clearcoat: .7, emissive: 0x201008, emissiveIntensity: .4 })), [x, z] = cellAt(c); n.position.set(x, .02, z - .3); homes[c] = { k, o: n }; if (!first) { s.go(.55, u => n.scale.setScalar(Math.max(.01, u)), 0, BACK); fountain(s, x, .2, z - .2, o[1] > 3 ? 130 : 45, HUE[o[0] % 6], o[1] > 3 ? 6 : 3.5); if (o[1] > 3) { pop(s, '랜드마크!', 'gold', 6.4, V(0, 3.4, 1), 1.3, 120); party(s, 7, [-3, 3, 2.5, 4, -4, -1], .5, .25) } } } else if (!first) { const [x, z] = cellAt(c); burst(s, V(x, .4, z), 16, [0xdddddd, 0x9a6a4a], 'coal', 3, .6) } }
      if (g.roll && g.roll.n !== rollN) { rollN = g.roll.n; g.roll.d.forEach((v, k) => { const o = dice[k]; if (first || g.st !== 'move') return face(o, v); const x = k ? .5 : -.5, r = DUP[v], y = rnd(-.35, .35); s.go(1.05, u => { const q = 1 - u; o.position.set(x + q * (k ? 2.4 : -2.4), .33 + Math.abs(Math.cos(u * 7.85)) * 2.6 * q * q + (u < 1 ? .02 : 0), .85 + q * 2.6); o.rotation.set(r[0] + q * 17, y * u + q * 9, r[1] + q * 13); if (u === 1) o.rotation.set(r[0], 0, r[1]) }, k * .1, LIN) }); if (!first && g.st === 'move') { const [p, q] = g.roll.d; s.after(1.2, () => { if (g.ph === 'result') return; pop(s, p + q + '칸!', p === q ? 'gold' : 'white', 4.4, V(0, 2.6, 1.6), .7, 170); if (p === q) fountain(s, 0, .5, 1, 90, 0xffc13a, 5) }) } }
      if (g.note && g.note.n !== noteN) { noteN = g.note.n; if (!first && g.st === 'note') { const q = who[g.turn].o.position, d = g.note.d, at = V(q.x * .75, 3, q.z * .8 + .3); if (d) { pop(s, (d > 0 ? '+' : '') + d, d > 0 ? 'gold' : 'red', 3.4, at, 1.1, 190); burst(s, V(q.x, .6, q.z), Math.min(16, Math.abs(d) + 3), [], 'coin', 4, .6) } if (g.note.k === 'bust') { shown = 1; pop(s, '파산!', 'red', 6, V(0, 3, 1.4), 1.6, 180) } if (g.note.k === 'jail') pop(s, '감옥!', 'white', 4.6, at, 1, 180); if (g.note.k === 'free') pop(s, '면제!', 'gold', 4.6, at, 1, 180) } }
      for (const i of g.seats) { const q = who[i]; q.o.visible = !g.out[i]; if (g.st !== 'move' || !g.walk || g.walk.i !== i) { if (q.c !== g.at[i] || first) { q.c = g.at[i]; q.o.position.copy(spot(i, q.c)) } } }
      const c = g.at[g.turn], [x, z] = cellAt(c); sel.position.set(x, .03, z); sel.visible = g.st === 'ask' || g.st === 'note'; first = false; label(s, 'turn', `<b>${ctx.esc(ctx.players[g.turn].name)}</b>`, () => who[g.turn].o.position.clone().add(V(0, 3.6 * TK3, 0)), 'turn');
    },
    tick(dt, t) {
      s.busy = g.st === 'move'; if (w) { s.busy = true; cheer(w, t); if (s.cam.fov !== 42) { s.cam.fov = 42; s.cam.updateProjectionMatrix() } s.cam.position.set(Math.sin(t * .4) * .5, 2.2, 8); s.cam.lookAt(0, 1.1, 0); return }
      sel.material.opacity = .55 + Math.sin(t * 5) * .35; for (const i of g.seats) { const q = who[i], on = g.turn === i; q.r.scale.setScalar(on ? 1 + Math.sin(t * 5) * .16 : 1); q.m.position.y = on && g.st !== 'move' ? Math.abs(Math.sin(t * 4)) * .3 : 0; q.o.rotation.z = g.jail[i] ? Math.sin(t * 3) * .08 : 0 }
      if (g.st === 'move' && g.walk) { const k = g.walk, q = who[k.i], P = [k.from, ...k.path], fast = P.length > 2 || k.dice, seg = fast ? .25 : .9, u = Math.max(0, Math.min(k.path.length, (ctx.elapsed(g.dur) - (k.dice ? 1.7 : .2)) / seg)), j = Math.min(k.path.length - 1, Math.floor(u)), v = u - j, A = spot(k.i, P[j]), C = spot(k.i, P[j + 1]); q.o.position.lerpVectors(A, C, v); q.o.position.y += Math.sin(v * Math.PI) * (fast ? .38 : 2.4); q.m.rotation.y = v > 0 && v < 1 ? Math.atan2(C.x - A.x, C.z - A.z) : 0; if (dt && u > 0 && v < 1) spark(s, q.o.position.x, q.o.position.y + .1, q.o.position.z, 0xffd88a, rnd(-.4, .4), rnd(0, .6), rnd(-.4, .4), .5, 1, 1, 1.4); q.c = k.path[k.path.length - 1] } else for (const i of g.seats) who[i].m.rotation.y = 0;
      s.cam.position.set(Math.sin(t * .3) * .3, 9.3, 7.1); s.cam.lookAt(0, 0, .25)
    }
  };
};

/* ---------- 얼음판 밀치기 ---------- */
function iceRing(r0, r1) { // 조각조각 갈라진 얼음 고리
  const n = 9, list = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + .02, b = (i + 1) / n * 6.283 - .02, h = new T.Shape(); h.absarc(0, 0, r1 - .015, a, b, false); if (r0 > .05) h.absarc(0, 0, r0 + .015, b, a, true); else h.lineTo(0, 0); list.push(h) }
  const g = new T.ExtrudeGeometry(list, { depth: .5, bevelEnabled: true, bevelSize: .015, bevelThickness: .03, bevelSegments: 1, curveSegments: 8 }); g.rotateX(-Math.PI / 2); g.translate(0, -.53, 0); return g;
}
BUILD.ice = (s, g0, ctx0) => {
  sky(s, 0x4a4aa8, 0x080b34, 1.3); s.scene.fog = new T.Fog(0x2c3a88, 18, 46); lights(s, 7, [-4, 11, 6], 1.7, 0xb4c8ff, 0x203070, .75); s.scene.environmentIntensity = .4; s.dotSize = .26; snow(s, 16, 10, 16, 220, -.6); const wt = mesh(s.scene, new T.PlaneGeometry(80, 80), new T.MeshPhysicalMaterial({ color: 0x0a2f66, roughness: .16, metalness: .25, clearcoat: 1, clearcoatRoughness: .12, normalMap: tx('snow_n', 9), normalScale: n2(.35) }), 0, -.62, 0); wt.rotation.x = -Math.PI / 2; wt.castShadow = false;
  const bank = ground(s.scene, 0xb4c8f6, 70, 24, .5, -17); bank.position.y = -.4; const f = []; for (let i = 0; i < 16; i++) f.push([-14 + i * 1.9 + rnd(-.4, .4), rnd(-13, -8), rnd(1, 1.8), -.3]); forest(s.scene, f, 7, .75, .85); cabin(s, s.scene, -4.4, -7.6, 1.1, .35); cabin(s, s.scene, 4.6, -7.8, 1.1, -.35); bigTree(s, s.scene, 0, -8.3, 1.25, -.2); lamp(s.scene, 0xffb866, 12, 13, 0, 4.4, -4); lamp(s.scene, 0x9fd0ff, 8, 11, 0, 5, 3);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + .2, r = rnd(5.7, 7.6), k = rnd(.4, .95), o = mesh(s.scene, new T.DodecahedronGeometry(k, 0), new T.MeshPhysicalMaterial({ color: 0xcfe8ff, roughness: .25, clearcoat: 1, emissive: 0x3a70b0, emissiveIntensity: .25 }), Math.cos(a) * r, -.62, Math.sin(a) * r); o.scale.y = .55; o.rotation.y = i; s.also.push((dt, t) => { o.position.y = -.6 + Math.sin(t * 1.3 + i) * .07 }) }
  const top = drawTex(1024, 1024, (x, w) => { const q = x.createRadialGradient(512, 512, 30, 512, 512, 520); q.addColorStop(0, '#f4fbff'); q.addColorStop(.6, '#c4e6ff'); q.addColorStop(1, '#8fc8f6'); x.fillStyle = q; x.fillRect(0, 0, w, w); x.lineCap = 'round'; for (let i = 0; i < 70; i++) { x.strokeStyle = `rgba(255,255,255,${rnd(.2, .7)})`; x.lineWidth = rnd(1, 4); x.beginPath(); let a = rnd(0, w), b = rnd(0, w), d = rnd(0, 6.28); x.moveTo(a, b); for (let k = 0; k < 5; k++) { d += rnd(-.7, .7); a += Math.cos(d) * 40; b += Math.sin(d) * 40; x.lineTo(a, b) } x.stroke() } x.strokeStyle = '#ffffffb0'; x.lineWidth = 9; flake(x, 512, 512, 190) }), rings = [], R0 = ctx0.ice.R, cut = ctx0.ice.cut;
  for (let k = 0, r = R0; r > .01; k++, r = Math.round((r - cut) * 100) / 100) { const g = iceRing(Math.max(0, r - cut), r), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / (R0 * 2) + .5, .5 - p.getZ(i) / (R0 * 2)); const o = mesh(s.scene, g, new T.MeshPhysicalMaterial({ map: top, color: 0xffffff, roughness: .14, clearcoat: 1, clearcoatRoughness: .04, emissive: 0xff2a1a, emissiveIntensity: 0 })); rings.push({ o, r, gone: r > g0.R + .01 }); o.visible = r <= g0.R + .01 }
  const N = g0.seats.length, who = {}, KS = .46; for (const i of g0.seats) { const o = new T.Group(), m = folk(o, i), r = mesh(o, new T.TorusGeometry(1.15, .1, 8, 36), glow(HUE[i % 6], 1.5), 0, .09, 0, false); r.rotation.x = Math.PI / 2; o.scale.setScalar(KS); o.position.set(g0.pos[i][0], 0, g0.pos[i][1]); o.visible = !g0.out[i]; s.scene.add(o); who[i] = { o, m, r, vx: 0, vz: 1, sp: 0, wet: 0 } }
  const arrow = new T.Group(); s.scene.add(arrow); arrow.visible = false; const am = glow(0xffc13a, 2), shaft = mesh(arrow, new T.BoxGeometry(1, .06, .26), am, .5, .16, 0, false), tip = mesh(arrow, new T.ConeGeometry(.36, .6, 4), am, 1.2, .16, 0, false); tip.rotation.set(0, 0, -Math.PI / 2); tip.scale.z = .3; tip.rotation.order = 'ZYX';
  let g = g0, ctx = ctx0, w = null, play = 0, hitN = 0, wet = {}, crack = 0, first = true, shake = 0, zoom = 0;
  return {
    fit(a) { s.cam.fov = w ? 42 : a < .85 ? 56 : a < 1 ? 51 : a < 1.25 ? 45 : 38 },
    set(a, b) {
      g = a; ctx = b; if (g.ph === 'result') { if (!w) { for (const i in who) { who[i].o.visible = false; drop(s, 'p' + i) } arrow.visible = false; rings.forEach(q => q.o.visible = q === rings[rings.length - 1] || q === rings[rings.length - 2] || q === rings[rings.length - 3] || q === rings[rings.length - 4]); w = finale(s, g, ctx, 0, .95, [-4, 4, 3.5, 7, -7, -4]) } return }
      if (g.play && g.st === 'slide' && g.play.n !== play) { play = g.play.n; hitN = 0; wet = {}; crack = 0; if (!first) pop(s, '돌진!', 'gold', 5, V(0, 3, 1), .4, 180) }
      if (g.st === 'aim') { wet = {}; for (const q of rings) { q.gone = q.r > g.R + .01; q.o.visible = !q.gone } for (const i of g.seats) { const q = who[i]; if (g.out[i]) { q.o.visible = false; drop(s, 'p' + i); continue } const [x, z] = g.pos[i]; if (!q.o.visible || q.wet) { q.wet = 0; q.o.visible = true; q.o.rotation.set(0, 0, 0); s.go(.5, k => q.o.position.set(x, (1 - k) * 4, z), 0, EASE, () => spark(s, x, .1, z, 0xffffff, 0, 1, 0, .4)) } else q.o.position.set(x, 0, z) } }
      for (const i of g.seats) if (!g.out[i] || g.st === 'slide') label(s, 'p' + i, `<b>${ctx.esc(ctx.players[i].name.slice(0, 5))}</b>${g.st === 'aim' && g.sent.includes(i) ? '<em>준비!</em>' : ''}`, () => who[i].o.position.clone().add(V(0, 3.45 * KS, 0)), (i === ctx.me ? 'turn' : '') + (wet[i] ? ' dead' : '')); first = false;
    },
    tick(dt, t) {
      s.busy = true; shake = Math.max(0, shake - s.real * 3); wt.material.normalMap && (wt.rotation.z = Math.sin(t * .05) * .1); if (w) { cheer(w, t); if (s.cam.fov !== 42) { s.cam.fov = 42; s.cam.updateProjectionMatrix() } s.cam.position.set(Math.sin(t * .4) * .5, 2.7, 8); s.cam.lookAt(0, 1.6, 0); return }
      const a = ctx.aim(), q0 = a && who[ctx.me], L = a ? Math.hypot(a.x, a.y) : 0; arrow.visible = !!q0 && L > 4; if (arrow.visible) { const len = .7 + L / 100 * 2.6; arrow.position.set(q0.o.position.x, 0, q0.o.position.z); arrow.rotation.y = -Math.atan2(a.y, a.x); shaft.scale.x = len; shaft.position.x = .55 + len / 2; tip.position.x = .85 + len; am.color.copy(hot(L > 80 ? 0xff5a2a : 0xffc13a, 1.7 + Math.sin(t * 8) * .4)); q0.vx = a.x; q0.vz = a.y }
      const warn = rings.find(q => !q.gone && q.r === g.R); for (const q of rings) q.o.material.emissiveIntensity = q === warn && g.st === 'aim' ? .16 + Math.sin(t * 4.5) * .13 : 0;
      if (g.st === 'slide' && g.play) {
        const P = g.play, e = Math.max(0, ctx.elapsed(g.dur)) * 15; while (hitN < P.hits.length && P.hits[hitN][0] * .15 <= e) { const [, x, z, u] = P.hits[hitN++]; shake = Math.max(shake, Math.min(1, u / 8)); for (let k = 0; k < 12 + u * 4; k++) spark(s, x / 100, .5, z / 100, any([0xffffff, 0xffd24a, 0x9fd8ff]), rnd(-4, 4), rnd(0, 4), rnd(-4, 4), rnd(.3, .7), 5, 1, 2) }
        if (e > P.T + 4 && !crack) { crack = 1; shake = 1; const q = rings.find(x => !x.gone && Math.abs(x.r - P.R) < .01); if (q) { q.gone = true; for (let k = 0; k < 80; k++) { const v = rnd(0, 6.283); spark(s, Math.cos(v) * q.r, .05, Math.sin(v) * q.r, 0xdff2ff, rnd(-1, 1), rnd(1, 4), rnd(-1, 1), rnd(.5, 1), 6, .5, 1.3) } s.go(1.1, k => { q.o.position.y = -1.6 * k * k; q.o.rotation.x = k * .05 }, .12, LIN, () => q.o.visible = false); pop(s, '얼음이 깨진다!', 'white', 7.6, V(0, 3.4, .5), .7, 74) } }
        for (const i of g.seats) {
          const F = P.fr[i], q = who[i]; if (!F) continue; const end = P.fall[i], out = end != null, own = out && end < P.T, n = (own ? F.length - 4 : F.length) / 2, j = Math.min(n - 1, Math.floor(e)), k = Math.min(n - 1, j + 1), v = Math.min(1, e - j); let x = (F[j * 2] + (F[k * 2] - F[j * 2]) * v) / 100, z = (F[j * 2 + 1] + (F[k * 2 + 1] - F[j * 2 + 1]) * v) / 100, y = 0; const dx = F[k * 2] - F[j * 2], dz = F[k * 2 + 1] - F[j * 2 + 1], sp = Math.hypot(dx, dz) / 100; if (sp > .02) { q.vx = dx; q.vz = dz } q.sp = e < n - 1 ? sp : 0;
          if (out && e >= end) { const u = (e - end) / 15; if (own) { x = F[n * 2] / 100 + F[n * 2 + 2] / 100 * u * .7; z = F[n * 2 + 1] / 100 + F[n * 2 + 3] / 100 * u * .7 } y = -5.5 * u * u; if (y < -.5 && !wet[i]) { wet[i] = 1; q.wet = 1; for (let k = 0; k < 90; k++) spark(s, x + rnd(-.3, .3), -.5, z + rnd(-.3, .3), any([0xffffff, 0x9fd8ff, 0x4fb0ff]), rnd(-1.8, 1.8), rnd(2, 6.5), rnd(-1.8, 1.8), rnd(.6, 1.2), 9, .4, 1.6); pop(s, '풍덩!', i === ctx.me ? 'red' : 'white', 3.8, V(x * .8, 1.7, z * .8 + .5), .8, 180); ctx.fx('rip'); label(s, 'p' + i, `<b>${ctx.esc(ctx.players[i].name.slice(0, 5))}</b>`, s.labels['p' + i] ? s.labels['p' + i].pos : V(x, 0, z), 'dead') } q.o.rotation.z = u * 3; if (y < -2) q.o.visible = false } q.o.position.set(x, Math.max(-3, y), z); if (dt && q.sp > .12) spark(s, x + rnd(-.2, .2), .08, z + rnd(-.2, .2), 0xe8f6ff, rnd(-.6, .6), rnd(.3, 1.4), rnd(-.6, .6), .45, 4, .5, .9)
        }
      } else for (const i in who) who[i].sp = 0;
      for (const i of g.seats) { const q = who[i], to = Math.atan2(q.vx, q.vz); let d = to - q.m.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); q.m.rotation.y += d * Math.min(1, s.real * 10); q.m.rotation.x = Math.min(.35, q.sp * .7); q.m.position.y = g.st === 'aim' ? Math.abs(Math.sin(t * 3 + i)) * .12 : 0; q.r.visible = !wet[i] }
      zoom += ((g.st === 'slide' ? 1 : 0) - zoom) * Math.min(1, s.real * 2.5); s.cam.position.set(Math.sin(t * .3) * .3 + Math.sin(t * 71) * .1 * shake, 9.3 - zoom * 1.3, 8 - zoom * .5); s.cam.lookAt(0, -.1, .1)
    }
  };
};

G3.pick = (x, y) => cur && cur.pick ? cur.pick(x, y) : null; G3.arc = ev => { if (cur && cur.arc && ev.length) cur.arc(ev) };
G3.makeIcons = async src => {
  if (G3.icons.race) return; const card = m => src({ m, k: '광' }); cardTex(card(3)); cardTex(card(8)); await Promise.all([texReady[card(3)], texReady[card(8)]]); if (G3.failed || !G3.on) return;
  const keep = [W, Hh], S = 200, shot = (name, f, pos, look, fov = 30) => {
    const s = { scene: new T.Scene(), also: [], tw: [], time: 1, cam: new T.PerspectiveCamera(fov, 1, .1, 60) }; if (env) { s.scene.environment = env; s.scene.environmentIntensity = .7 } lights(s, 4, [3, 6, 6], 3, 0xffffff, 0x6a4a5a, 1.6); f(s); s.cam.position.set(...pos); s.cam.lookAt(...look); R.render(s.scene, s.cam); G3.icons[name] = canvas.toDataURL('image/png'); free(s.scene);
  };
  R.setPixelRatio(1); R.setSize(S, S, false); R.setClearColor(0, 0);
  shot('liar', s => { const n = santa(s.scene); n.rotation.y = -.2; n.userData.arms[1].rotation.z = 1.5 }, [0, 1.7, 5.6], [0, 1.3, 0], 32);
  shot('sutda', s => { [[3, -.42, .28], [8, .42, -.28]].forEach(([m, x, r], i) => { const c = newCard(); c.userData.front.material.map = cardTex(card(m)); c.position.set(x, .25, i * .12); c.rotation.z = r; s.scene.add(c) }); for (let i = 0; i < 5; i++) { const c = chip(s.scene); c.scale.setScalar(1.5); c.position.set(-.75 + i % 5 * .37, -.78 + (i % 2) * .1, .55); c.rotation.x = 1.1 } }, [0, 0, 5], [0, -.02, 0]);
  shot('auction', s => { gift(s.scene, 1.6, ...GIFTS[0]).rotation.y = .55 }, [0, 2.6, 5.4], [0, .78, 0]);
  shot('race', s => { deer(s.scene, 0xe0122a, true, 0xb06c38, 0, true).rotation.y = -.75 }, [.6, 2.3, 5.6], [.5, 2.05, 0], 24);
  shot('ladder', s => { for (const x of [-.6, .6]) mesh(s.scene, new T.CylinderGeometry(.13, .13, 2.5, 18), candy(3), x, 0); for (const y of [-.75, 0, .75]) mesh(s.scene, new T.CylinderGeometry(.09, .09, 1.2, 14), gold(), 0, y).rotation.z = Math.PI / 2; mesh(s.scene, ball(.36, 30), shiny(0x1f7dff, .1), .15, .3, .4); mesh(s.scene, new T.CylinderGeometry(.09, .09, .12, 12), gold(), .15, .7, .4); s.scene.rotation.z = -.2 }, [0, 0, 5.4], [0, 0, 0]);
  shot('draw', s => { prize(s.scene, '1').rotation.x = .1 }, [0, 1.4, 4.4], [0, -.02, 0]);
  shot('yut', s => { [[-.5, .32, 0], [.12, .1, 0], [.72, -.2, 1]].forEach(([x, z, f], i) => { const o = stick(s.scene, i === 1); o.position.set(x, 0, i * .05); o.rotation.set(Math.PI / 2 - .25, 0, 0); if (f) o.rotation.y = Math.PI; const g = new T.Group(); g.rotation.z = z; g.add(o); s.scene.add(g) }) }, [0, .2, 5], [.05, 0, 0]);
  shot('bomb', s => { bombGift(s, s.scene).g.rotation.y = .5 }, [0, 1.9, 4.4], [.05, .68, 0]);
  shot('wheel', s => { const o = wheelModel(s, s.scene, root.E.WHEEL, 1.05); o.g.rotation.y = -.35 }, [0, .2, 5], [0, 0, 0]);
  shot('indian', s => { const n = santa(s.scene); n.rotation.y = -.1; const c = newCard(); c.userData.front.material.map = numTex(10); c.scale.setScalar(.95); c.position.set(0, 3.05, .35); c.rotation.z = -.08; s.scene.add(c) }, [0, 2.3, 6.4], [0, 2.2, 0], 34);
  shot('mugung', s => { const n = santa(s.scene); n.position.x = .1; n.userData.arms[1].rotation.z = 1.9; for (const q of [-1, 1]) halo(s.scene, 0xff1a10, .62, 2.4, .1 + q * .15, 1.76, .55); const l = lamp(s.scene, 0xff2010, 30, 9, -1.4, 2.4, 2.4) }, [0, 1.75, 5], [0, 1.45, 0], 30);
  shot('sketch', s => { const f = mesh(s.scene, rbox(1.9, 1.9, .14, .05), gold(.2), -.2, .05, -.2); f.rotation.z = .1; const q = mesh(s.scene, new T.PlaneGeometry(1.6, 1.6), new T.MeshBasicMaterial({ map: drawTex(128, 128, x => { x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 128, 128); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#12803f'; x.lineWidth = 9; x.beginPath(); x.moveTo(64, 18); x.lineTo(26, 92); x.lineTo(102, 92); x.closePath(); x.stroke(); x.strokeStyle = '#8a4a1a'; x.beginPath(); x.moveTo(64, 94); x.lineTo(64, 114); x.stroke(); x.fillStyle = '#e0142e'; for (const [a, b] of [[62, 52], [48, 76], [80, 76]]) { x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill() } }) }), -.2, .05, -.1, false); q.rotation.z = .1; const p = pencil(s.scene); p.scale.setScalar(.8); p.position.set(.62, -.1, .5); p.rotation.z = -.55 }, [0, .1, 5], [0, 0, 0], 28);
  shot('bingo', s => { [[7, -.45, -.3, .3, .78], [12, .62, .1, -.3, .62], [25, .05, .82, -.6, .52]].forEach(([n, x, y, z, k]) => { const b = numBall(s.scene, n, k); b.position.set(x, y, z); b.rotation.y = -x * .4 }) }, [0, .3, 5], [0, .1, 0], 28);
  shot('pang', s => { [[0, -.42, -.32, .5, 1.25], [1, .52, .02, .3, 1.15], [5, -.3, .52, 0, 1.1], [2, .5, -.62, .7, .8]].forEach(([k, x, y, z, q]) => { const o = mesh(s.scene, bake('pg' + k, PANG[k]).body, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .26, clearcoat: 1, metalness: k === 1 ? .5 : .05 }), x, y, z); o.scale.setScalar(q * 1.2); o.rotation.set(.2, x * -.4, k === 5 ? .5 : 0) }) }, [0, .3, 5], [.02, -.02, 0], 26);
  shot('fly', s => { const o = sleigh(s, s.scene); o.rotation.set(0, -.75, .16); o.scale.setScalar(.82); o.position.set(0, -.55, 0) }, [0, 1.1, 5.2], [0, .12, 0], 32);
  shot('run', s => { const d = deer(s.scene, 0xd3142b, true, 0xb06c38, 0, true); d.rotation.set(0, -.45, .22); d.position.y = .1; gallop(d.userData, 1, .9); for (const [x, y] of [[-1.5, .5], [-1.65, 1.1], [1.75, .75]]) mesh(s.scene, starGeo(.24, .1), gold(.2), x, y, .3) }, [.2, 1.9, 6.4], [.1, 1.42, 0], 31);
  shot('car', s => { const o = mesh(s.scene, bake('truck', TRUCK).body, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .26, clearcoat: 1, metalness: .1 }), 0, -.7); o.rotation.y = .7 }, [0, 1.7, 5], [0, .08, 0], 30);
  shot('pair', s => { [[-.5, .22, -.12, 9], [.5, -.2, .14, 9]].forEach(([x, y, r, k]) => { const o = new T.Group(); o.position.set(x, y, x * .5); o.rotation.set(0, -.2, r); s.scene.add(o); mesh(o, rbox(1.1, 1.1, .3, .12), mat(0xf6e9cf, .25)); mesh(o, rbox(1.11, 1.11, .2, .09), mat(0xc01028, .3), 0, 0, -.18); mesh(o, bake('pr' + k, PAIRS[k]).body, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .26, clearcoat: 1 }), 0, 0, .26) }) }, [0, .3, 5], [0, 0, 0], 27);
  shot('snow', s => { const o = new T.Group(); s.scene.add(o); const b = barrel(o, 0xd3142b); b.position.set(-.35, .1, 0); b.scale.setScalar(1.75); b.rotation.z = .62; mesh(s.scene, ball(.42, 30), mat(0xffffff, .6, { normalMap: tx('snow_n', 1) }), 1.02, 1.02, .1); for (const [x, y, r] of [[-.75, -.85, .32], [-.15, -.95, .36], [.5, -.88, .33], [-.45, -.45, .28], [.2, -.5, .3]]) mesh(s.scene, ball(r, 24), mat(0xf6faff, .6, { normalMap: tx('snow_n', 1) }), x, y, .35) }, [0, .3, 5], [.05, .02, 0], 30);
  shot('marble', s => { const o = mesh(s.scene, X.Box ? new X.Box(1, 1, 1, 3, .14) : new T.BoxGeometry(1, 1, 1), dieMats(), -.62, -.4, .5); o.rotation.set(.35, .6, 0); const h = mesh(s.scene, bake('hsi', house(4, 0xd3142b)).body, new T.MeshPhysicalMaterial({ vertexColors: true, roughness: .35, clearcoat: .7 }), .42, -1, 0); h.scale.setScalar(1.35); h.rotation.y = -.4 }, [0, .8, 5], [0, .02, 0], 28);
  shot('ice', s => { mesh(s.scene, new T.CylinderGeometry(1.5, 1.35, .4, 40), new T.MeshPhysicalMaterial({ color: 0xa8dcff, roughness: .15, clearcoat: 1 }), 0, -.95); for (const [q, i] of [[-1, 0], [1, 1]]) { const g = new T.Group(); g.position.set(q * .62, -.75, 0); g.scale.setScalar(.62); g.rotation.z = q * .28; s.scene.add(g); folk(g, i).rotation.y = -q * .9 } mesh(s.scene, starGeo(.34, .1), gold(.2), 0, 1.15, .4) }, [0, .9, 5.2], [0, .05, 0], 32);
  shot('award', s => { trophy(s.scene).rotation.y = -.15 }, [0, 1.7, 5.2], [0, 1.05, 0], 30);
  [[0xe0122a, true, 0xb06c38, true], [0xf0a010, false, 0x7f4a2a], [0x1f6fe4, false, 0xd0a372], [0x12964a, false, 0x9b6540]].forEach(([c, n, f, h], i) => shot('d' + i, s => { deer(s.scene, c, n, f, 0, h).rotation.y = -1.05 }, [.3, 2.4, 4.6], [.4, h ? 2.2 : 2.1, .65], h ? 29 : 27));
  shot('a0', s => { santa(s.scene).rotation.y = .15 }, [0, 1.95, 3.6], [0, 1.72, 0], 30);
  shot('a1', s => { deer(s.scene, 0xe0122a, true, 0xb06c38).rotation.y = -1.15 }, [.3, 2.4, 4.4], [.38, 2.12, .7], 26);
  shot('a2', s => { snowmen(s, s.scene, [[0, 0, 1.5]]) }, [0, 1.9, 4.6], [0, 1.72, 0], 28);
  shot('a3', s => { deer(s.scene, 0x1f6fe4, false, 0xd0a372, 0, true).rotation.y = -1.15 }, [.3, 2.4, 4.4], [.38, 2.2, .7], 28);
  shot('a4', s => { snowmen(s, s.scene, [[9, 0, 1], [0, 0, 1.5]]) }, [0, 1.9, 4.6], [0, 1.72, 0], 28);
  shot('a5', s => { deer(s.scene, 0x12964a, false, 0x7f4a2a).rotation.y = -1.15 }, [.3, 2.4, 4.4], [.38, 2.12, .7], 26);
  R.setClearColor(0, 1); if (keep[0]) size(...keep); else W = Hh = 0; if (cur && canvas.isConnected) frame(performance.now(), true);
};
G3.shot = () => { if (!cur || !canvas.isConnected) return null; for (const b of cur.bits) b.o.visible = false; frame(performance.now(), true); for (const b of cur.bits) b.o.visible = true; return { src: canvas.toDataURL('image/jpeg', .92), w: canvas.width, h: canvas.height } };
G3.state = () => cur; G3.info = () => R.info; G3.level = () => level; root.G3 = G3;
})(this);
