import * as T from './lib/three-188.min.js';
const RB = T.RoundedBoxGeometry, RoomEnvironment = T.RoomEnvironment;

const $ = i => document.getElementById(i), root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t), span = (x, a, b) => ease(clamp((x - a) / (b - a)));
const INK = '#1b0a12';

/* ---------- chapters: paper colour, text colour, camera ---------- */
const CH = [
  { id: 'hero',   bg: '#ff6a13', b2: '#ff2f74', c: INK,    cam: [0, 2.9, 19],     at: [0, 2.35, 0], side: 0 },
  { id: 'tap',    bg: '#ff4f7b', b2: '#ff8a2b', c: INK,    cam: [-1.5, 4.7, 7.2], at: [0, 4.35, 0], side: 1 },
  { id: 'count',  bg: '#ffc21a', b2: '#ff7a1f', c: INK,    cam: [2.6, 3.4, 11],   at: [0, 3.5, 0],  side: -1 },
  { id: 'print',  bg: '#5a1240', b2: '#c01a58', c: '#fff', cam: [-2.4, 2.7, 6.4], at: [0, 1.75, .3], side: 1 },
  { id: 'frames', bg: '#8fd3ff', b2: '#b7a2ff', c: INK,    cam: [0, 3.2, 13],     at: [0, 3, 0],    side: -1.65 },
  { id: 'event',  bg: '#b3122e', b2: '#7a0f3a', c: '#fff', cam: [-2.2, 3.4, 15],  at: [0, 2.9, 0],  side: 1 },
  { id: 'tv',     bg: '#2a1038', b2: '#7b2ff0', c: '#fff', cam: [3.6, 3, 15.2],   at: [0, 2.6, 0],  side: -1.1 },
  { id: 'phone',  bg: '#ffc21a', b2: '#ff7d52', c: INK,    cam: [-1.6, 3.2, 12.2],  at: [.3, 2.6, 0],  side: 1 },
  { id: 'usb',    bg: '#ff6a13', b2: '#ffc21a', c: INK,    cam: [1.6, 3.4, 13],   at: [0, 2.7, 0],  side: -1 },
  { id: 'pass',   bg: '#8fd3ff', b2: '#ffc4e4', c: INK,    cam: [-1.2, 3, 13.4],  at: [0, 2.6, 0],  side: 1.1 },
  { id: 'lock',   bg: '#ff4f7b', b2: '#ff9a3c', c: INK,    cam: [1.4, 3, 11],     at: [0, 2.6, 0],  side: -1 },
  { id: 'play',   bg: '#5a1240', b2: '#b81a5e', c: '#fff', cam: [-.8, 3.3, 12.2], at: [0, 2.95, 0], side: 1 },
  { id: 'earn',   bg: '#ffc21a', b2: '#ff7a3c', c: INK,    cam: [2.4, 5, 11],     at: [0, 1.3, 0],  side: -1 }
];
CH.forEach(c => { c.el = $(c.id); c.el.style.setProperty('--c', c.c); c.col = new T.Color(c.bg); c.col2 = new T.Color(c.b2); });

/* ---------- big words that stand behind the booth ---------- */
const word = $('word'), W = {};
const addW = (k, t, size) => { const s = document.createElement('span'); s.textContent = t; if (size) s.style.fontSize = size; if (k[0] === 'l') s.style.letterSpacing = 0; word.append(s); W[k] = s; };
['smile', 'சிரி', 'నవ్వు', 'ನಗು', 'ചിരി', 'हँसो'].forEach((t, i) => addW('l' + i, t, 'min(24vw,46vh)'));
[3, 2, 1].forEach(n => addW('n' + n, n, 'min(120vw,112vh)'));
['wedding', 'birthday', 'office'].forEach((t, i) => addW('e' + i, t, 'min(20.5vw,44vh)'));
const showW = (k, o, y = 0, s = 1, x = 0) => { const e = W[k]; if (e._o === o && !o) return; e._o = o; e.style.opacity = o; e.style.setProperty('--y', y + 'px'); e.style.setProperty('--s', s); e.style.setProperty('--x', x + 'px'); };

/* ---------- renderer ---------- */
let R;
try { R = new T.WebGLRenderer({ canvas: $('gl'), alpha: true, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { document.body.classList.add('nogl'); $('hero').querySelector('i').textContent = 'i'; $('hero').querySelector('i').style.width = 'auto'; }

calc(); form();
words();
if (R) start();

function calc() {
  const f = n => '₹' + n.toLocaleString('en-IN');
  const go = () => { const p = +$('rP').value, r = +$('rR').value, d = +$('rD').value; $('vP').textContent = p; $('vR').textContent = f(r); $('vD').textContent = d; $('oM').textContent = f(p * r * d); $('oN').textContent = (p * d).toLocaleString('en-IN'); calc.layers = Math.max(1, Math.round(p * d / 20)); };
  ['rP', 'rR', 'rD'].forEach(i => $(i).addEventListener('input', go)); go();
}
function form() {
  const SB='https://njvffbjizgadxknvsapb.supabase.co',KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qdmZmYmppemdhZHhrbnZzYXBiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM3Njg1ODcsImV4cCI6MjEwOTM0NDU4N30.0jqgfRBPNWMiWLOMk4ip7TsuXe9JlInkMNoqjkxOMCk';
  $('f').addEventListener('submit', e => {
    e.preventDefault(); const m = $('fm'), name = $('fn').value.trim().slice(0, 60), raw = $('fp').value.trim(), city = $('fc').value.trim().slice(0, 40);
    if (!name || !/^[0-9+ ]{10,14}$/.test(raw)) { m.textContent = 'Please type your name and a 10-digit mobile number.'; $(name ? 'fp' : 'fn').focus(); return; }
    const phone = raw.replace(/[^0-9]/g, '').slice(-10), text = 'Hi Footo Booth, I would like a demo.\nName: ' + name + '\nMobile: ' + phone + '\nFor: ' + $('fk').value + (city ? '\nCity: ' + city : '');
    try { fetch(SB + '/rest/v1/site_bookings', { method: 'POST', keepalive: true, headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify({ kind: 'enquiry', name, phone, details: { text } }) }).catch(() => {}); } catch (x) {}
    m.textContent = 'Thank you! WhatsApp opens now. Press send there so we get your message.';
    setTimeout(() => window.open('https://wa.me/918438259287?text=' + encodeURIComponent(text), '_blank', 'noopener'), 500);
  });
}

/* ---------- headlines rise word by word ---------- */
function words() {
  if (still || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(l => l.forEach(e => e.target.classList.toggle('in', e.isIntersecting)), { threshold: .2 });
  document.querySelectorAll('.copy,#faq>div,#book>div').forEach(c => {
    const t = c.querySelector('h2'); let n = 0;
    t.setAttribute('aria-label', t.textContent); t.innerHTML = t.textContent.split(' ').map(w => `<span aria-hidden="true" style="--i:${n++}">${w.replace(/&/g, '&amp;')}</span>`).join(' ');
    c.classList.add('rise'); io.observe(c);
  });
}

function start() {
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 80);
  R.toneMapping = T.NeutralToneMapping; R.toneMappingExposure = .92;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const pm = new T.PMREMGenerator(R); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .5;
  const hemi = new T.HemisphereLight('#ffffff', '#ff6a13', .75); scene.add(hemi);
  const key = new T.DirectionalLight('#fff9f0', 2.3); key.position.set(-5, 10, 8); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.bias = -.0006; key.shadow.normalBias = .03;
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 9, bottom: -4, near: 1, far: 28 }); scene.add(key);
  const pop = new T.PointLight('#fff', 0, 14, 1.6); pop.position.set(0, 4.4, 2.2); scene.add(pop);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ color: '#2a0014', opacity: .3, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  /* helpers */
  const TL = new T.TextureLoader(), cache = {};
  const tex = f => cache[f] ||= (() => { const t = TL.load('m/' + f); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; })();
  const mat = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .38, metalness: 0, ...o });
  const flat = o => new T.MeshBasicMaterial({ toneMapped: false, ...o });
  const mesh = (g, m, x = 0, y = 0, z = 0, p) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = !m.isMeshBasicMaterial; p && p.add(o); return o; };
  const box = (w, h, d, r, m, x, y, z, p) => mesh(new RB(w, h, d, 5, r), m, x, y, z, p);
  const group = () => { const g = new T.Group(); scene.add(g); return g; };
  const cvTex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return { c, x: c.getContext('2d'), t }; };
  const pics = {}; const pic = f => pics[f] ||= new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = 'm/' + f; });

  const white = mat('#fffdfa', { roughness: .3 }), dark = mat('#17090f', { roughness: .28 }), orange = mat('#ff6a13', { roughness: .32 }), steel = mat('#d9d4d0', { metalness: .95, roughness: .22 });

  /* a rounded screen plane with proper 0..1 texture coordinates */
  const screenGeo = (w, h, r) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y).lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); const g = new T.ShapeGeometry(s, 6), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + w / 2) / w, (p.getY(i) + h / 2) / h); return g; };

  /* paper that feeds out of a slot: out, over, and down */
  function paper(w, len, map, r = .16) {
    const N = 40, g = new T.PlaneGeometry(w, len, 1, N), pos = g.attributes.position, o = new T.Group();
    const front = new T.MeshStandardMaterial({ map, roughness: .55, side: T.FrontSide }), back = new T.MeshStandardMaterial({ color: '#fffdf8', roughness: .7, side: T.BackSide });
    const a = mesh(g, front, 0, 0, 0, o), b = mesh(g, back, 0, 0, 0, o); a.frustumCulled = b.frustumCulled = false; b.castShadow = false;
    o.feed = p => {
      const arc = r * Math.PI / 2;
      for (let j = 0; j <= N; j++) {
        const s = p * len - (j / N) * len; let y = 0, z = 0; /* j=0 is the bottom edge: it comes out first */
        if (s <= 0) z = -.02; else if (s < arc) { const t = s / r; z = r * Math.sin(t); y = -r * (1 - Math.cos(t)); } else { const d = s - arc; y = -r - d; z = r + .1 * d * d; }
        const k = (N - j) * 2;
        pos.setXYZ(k, -w / 2, y, z); pos.setXYZ(k + 1, w / 2, y, z);
      }
      pos.needsUpdate = true; g.computeVertexNormals(); o.visible = p > .002;
    };
    o.mat = front; o.feed(0); return o;
  }

  /* ---------- the booth ---------- */
  const booth = group(); const HY = 4.42;
  mesh(new T.CylinderGeometry(1.02, 1.08, .14, 64), white, 0, .07, 0, booth);
  box(.92, 3.05, .62, .2, white, 0, 1.6, 0, booth);
  box(.94, .5, .66, .1, dark, 0, 1.98, .02, booth);                       /* printer */
  box(.62, .05, .05, .02, mat('#000', { roughness: .9 }), 0, 1.99, .335, booth);
  const led = mesh(new T.SphereGeometry(.026, 16, 12), flat({ color: '#6dff9c' }), .37, 2.13, .345, booth);
  mesh(new T.CylinderGeometry(.13, .13, .3, 32), steel, 0, 3.2, 0, booth);
  mesh(new T.PlaneGeometry(.62, .42), new T.MeshStandardMaterial({ map: tex('logo.png'), transparent: true, roughness: .5 }), 0, 2.62, .313, booth).castShadow = false;
  const head = new T.Group(); head.position.y = HY; booth.add(head);
  mesh(new T.TorusGeometry(1.1, .15, 28, 96), white, 0, 0, 0, head);
  const ringM = flat({ color: '#fff' }); const ring = mesh(new T.TorusGeometry(1.1, .1, 20, 96), ringM, 0, 0, .075, head);
  box(.86, 1.8, .12, .1, dark, 0, 0, .06, head);
  box(1.95, .1, .06, .03, dark, 0, 0, -.06, head);
  const scr = flat({ map: tex('s-style.webp') }), scrMesh = mesh(screenGeo(.78, 1.688, .07), scr, 0, 0, .125, head); void scrMesh;
  const roll = paper(.5, 1.216, tex('strip-wedding.webp')); roll.position.set(0, 1.99, .35); booth.add(roll);

  /* marigold garland for the wedding */
  const wed = new T.Group(); booth.add(wed);
  { const g = new T.IcosahedronGeometry(.135, 4), p = g.attributes.position, v = new T.Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(), k = 1 + .2 * Math.sin(n.x * 19 + 1) * Math.sin(n.y * 21) * Math.sin(n.z * 17 + 2) + .07 * Math.sin(n.y * 40); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
    const pts = []; for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283; pts.push([Math.cos(a) * 1.3, HY + Math.sin(a) * 1.3, .08]); }
    [-1, 1].forEach(s => { for (let i = 0; i < 11; i++) pts.push([s * (1.12 - .0 * i), HY - 1.0 - i * .22, .16 + .02 * Math.sin(i)]); });
    for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; pts.push([Math.cos(a) * 1.14, .2, Math.sin(a) * 1.14]); }
    const im = new T.InstancedMesh(g, mat('#fff', { roughness: .75 }), pts.length), m = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color();
    pts.forEach((t, i) => { q.setFromEuler(new T.Euler(i, i * 2, i * 3)); m.compose(v.set(...t), q, new T.Vector3(1, 1, 1).multiplyScalar(.9 + .22 * ((i * 7) % 5) / 5)); im.setMatrixAt(i, m); im.setColorAt(i, c.set(i % 4 === 3 ? '#fff2d8' : i % 2 ? '#ff8a00' : '#ffb800')); });
    im.castShadow = true; wed.add(im); }

  /* balloons for the birthday */
  const bday = new T.Group(); booth.add(bday); const balls = [];
  { const g = new T.SphereGeometry(.5, 40, 32), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { const k = 1 + y * .32; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y * 1.22); } } g.computeVertexNormals();
    const cols = ['#ff3f6e', '#ffc21a', '#2f6bff', '#ff6a13', '#ffffff', '#16b8a6', '#ff3f6e', '#ffc21a', '#2f6bff', '#ff6a13'];
    [[-1.9, 3.5, -.5], [-2.35, 4.6, -.9], [-1.55, 5.5, -.7], [-2.7, 3.3, -1.3], [1.9, 3.7, -.5], [2.4, 4.8, -.9], [1.55, 5.7, -.8], [2.75, 3.6, -1.4], [-.55, 6.15, -.9], [.7, 6.35, -1.1]].forEach((q, i) => {
      const b = new T.Group(); b.position.set(...q); b.home = q; mesh(g, mat(cols[i], { roughness: .12 }), 0, 0, 0, b); mesh(new T.ConeGeometry(.06, .09, 12), mat(cols[i]), 0, -.65, 0, b);
      const sx = q[0] < 0 ? -.4 : .4, cv = new T.QuadraticBezierCurve3(new T.Vector3(0, -.68, 0), new T.Vector3(-q[0] * .1, -1.6, 0), new T.Vector3(sx - q[0], 1.2 - q[1], -q[2]));
      mesh(new T.TubeGeometry(cv, 14, .008, 5), mat('#fff'), 0, 0, 0, b).castShadow = false; bday.add(b); balls.push(b); }); }

  /* logo wall for the office */
  const corp = new T.Group(); booth.add(corp);
  { const { c, x, t } = cvTex(1024, 1024); x.fillStyle = '#fff'; x.fillRect(0, 0, 1024, 1024); pic('logo.png').then(l => { if (!l) return; for (let r = 0; r < 6; r++) for (let k = -1; k < 5; k++) x.drawImage(l, k * 240 + (r % 2) * 120 + 24, r * 172 + 26, 170, 116); t.needsUpdate = true; }); void c;
    box(6, 5.6, .12, .05, white, 0, 2.95, -1.5, corp); mesh(new T.PlaneGeometry(5.9, 5.5), new T.MeshStandardMaterial({ map: t, roughness: .7 }), 0, 2.95, -1.435, corp).castShadow = false;
    [-2.7, 2.7].forEach(s => box(.14, .14, 1.4, .05, dark, s, .07, -1.5, corp)); }

  /* ---------- frame gallery ---------- */
  const gal = group(), rows = [];
  { const files = ['strip-wedding', 'strip-party', 'strip-birthday', 'strip-festive', 'strip-college', 'strip-sangeet', 'thermal'], w = .98, h = 2.36, Rr = 3.1, n = 14, g = new T.PlaneGeometry(w, h, 8, 10), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, -.55 * p.getX(i) ** 2 + .05 * p.getY(i) ** 2); g.computeVertexNormals();
    const back = new T.MeshStandardMaterial({ color: '#fffaf2', roughness: .7, side: T.BackSide }), fm = files.map(f => new T.MeshStandardMaterial({ map: tex(f + '.webp'), roughness: .5 }));
    for (let r = 0; r < 3; r++) { const G = new T.Group(); G.position.y = 3 + (r - 1) * 2.62; for (let i = 0; i < n; i++) { const a = i / n * 6.283, o = new T.Group(); mesh(g, fm[(i + r * 3) % 7], 0, 0, 0, o); mesh(g, back, 0, 0, 0, o).castShadow = false; o.position.set(Math.sin(a) * Rr, 0, Math.cos(a) * Rr); o.rotation.set(0, a, .05 * Math.sin(i * 5 + r)); G.add(o); } gal.add(G); rows.push(G); } }

  /* ---------- TV ---------- */
  const tv = group();
  box(5.7, 3.35, .16, .1, dark, 0, 3, 0, tv); box(.24, 1.2, .2, .06, dark, 0, .8, -.1, tv); box(2.6, .12, 1.1, .06, dark, 0, .06, 0, tv);
  const tvc = cvTex(1024, 592), tvs = ['p1.webp', 'p4.webp', 'p2.webp', 'p5.webp', 'p3.webp']; mesh(screenGeo(5.46, 3.12, .06), flat({ map: tvc.t }), 0, 3, .085, tv); let tvLast = '';
  tvs.forEach(f => pic(f).then(i => pics['_' + f] = i));
  function drawTV(q) {
    const f = q * tvs.length * .999, i = Math.floor(f), k = ease(clamp((f - i) / .3)), id = i + ':' + k.toFixed(2) + !!pics['_' + tvs[i]]; if (id === tvLast) return; tvLast = id;
    const x = tvc.x, put = (im, dx) => { if (!im) return; const s = Math.max(1024 / im.width, 592 / im.height); x.drawImage(im, dx + (1024 - im.width * s) / 2, (592 - im.height * s) / 2, im.width * s, im.height * s); };
    x.fillStyle = '#17090f'; x.fillRect(0, 0, 1024, 592); x.save(); x.beginPath(); x.rect(0, 0, 1024, 592); x.clip(); if (i) put(pics['_' + tvs[i - 1]], -1024 * k); put(pics['_' + tvs[i]], i ? 1024 * (1 - k) : 0); x.restore(); tvc.t.needsUpdate = true;
  }

  /* ---------- guest phone and QR card ---------- */
  const ph = group(), phB = new T.Group(); ph.add(phB); phB.position.y = 2.75;
  box(1.9, 4, .2, .16, dark, 0, 0, 0, phB); box(1.94, 3.96, .14, .14, steel, 0, 0, -.01, phB);
  { const { c, x, t } = cvTex(560, 1200); mesh(screenGeo(1.76, 3.86, .16), flat({ map: t }), 0, 0, .106, phB); x.fillStyle = '#ffe9d2'; x.fillRect(0, 0, 560, 1200); void c;
    Promise.all([pic('strip-party.webp'), document.fonts.load('800 40px Archivo')]).then(([s]) => { if (s) { x.shadowColor = 'rgba(60,10,30,.35)'; x.shadowBlur = 30; x.shadowOffsetY = 12; x.drawImage(s, 95, 110, 370, 890); x.shadowColor = 'transparent'; } x.fillStyle = '#ff6a13'; x.beginPath(); x.roundRect(60, 1050, 440, 90, 45); x.fill(); x.fillStyle = INK; x.font = '800 38px Archivo,sans-serif'; x.textAlign = 'center'; x.fillText('Save photo', 280, 1108); t.needsUpdate = true; }); }
  const qr = new T.Group(); ph.add(qr); box(1.7, 1.7, .08, .08, white, 0, 0, 0, qr); mesh(new T.PlaneGeometry(1.5, 1.5), flat({ map: tex('qr.png') }), 0, 0, .045, qr);

  /* ---------- pendrive swallowing photos ---------- */
  const usb = group(), uB = new T.Group(); usb.add(uB); uB.position.y = 2;
  box(1.35, 2.5, .5, .2, orange, 0, -.6, 0, uB); box(.92, 1.1, .3, .03, steel, 0, 1.1, 0, uB); [-.22, .22].forEach(s => mesh(new T.BoxGeometry(.17, .17, .32), dark, s, 1.3, 0, uB)); box(.98, .14, .36, .04, dark, 0, .66, 0, uB);
  mesh(new T.PlaneGeometry(.95, .65), new T.MeshStandardMaterial({ map: tex('logo.png'), transparent: true }), 0, -.55, .255, uB).castShadow = false;
  const fly = [1, 2, 3, 4, 5].map(i => { const o = new T.Group(); box(1.1, .86, .03, .012, white, 0, 0, 0, o); mesh(new T.PlaneGeometry(1, .75), new T.MeshStandardMaterial({ map: tex('p' + i + '.webp'), roughness: .5 }), 0, .01, .018, o); usb.add(o); return o; });

  /* ---------- passport sheet: eight tiles from one photo ---------- */
  const ps = group(), psB = new T.Group(), tiles = []; ps.add(psB); psB.position.y = 2.75; box(4.7, 3.2, .05, .02, white, 0, 0, 0, psB);
  { const t = tex('p6.webp').clone(); t.repeat.set(.235, .392); t.offset.set(.545, .5); t.needsUpdate = true; pic('p6.webp').then(() => t.needsUpdate = true); const m = new T.MeshStandardMaterial({ map: t, roughness: .45 });
    for (let i = 0; i < 8; i++) { const o = new T.Group(); box(1.04, 1.34, .03, .01, white, 0, 0, 0, o); mesh(new T.PlaneGeometry(.98, 1.27), m, 0, 0, .018, o); o.home = [(i % 4 - 1.5) * 1.12, (i < 4 ? .72 : -.72), .04]; psB.add(o); tiles.push(o); } }

  /* ---------- padlock ---------- */
  const lk = group(), lkB = new T.Group(); lk.add(lkB); lkB.position.y = 1.75; box(2.9, 2.5, 1, .34, white, 0, 0, 0, lkB);
  const sh = new T.Group(); lkB.add(sh); { const m = steel; const a = mesh(new T.TorusGeometry(.88, .19, 24, 48, Math.PI), m, 0, 1.75, 0, sh); void a; [-1, 1].forEach(s => mesh(new T.CylinderGeometry(.19, .19, 1.1, 24), m, s * .88, 1.2, 0, sh)); }
  const pinM = [0, 1, 2, 3].map(i => { const m = mat('#e9d9c6'); const d = mesh(new T.SphereGeometry(.17, 28, 20), m, (i - 1.5) * .55, .08, .5, lkB); d.scale.z = .5; return m; });

  /* ---------- stack of strips for the calculator ---------- */
  const st = group(), MAXL = 262, stack = new T.InstancedMesh(new T.BoxGeometry(1.7, .02, 3.6), mat('#fff8ec', { roughness: .8 }), MAXL); stack.castShadow = stack.receiveShadow = true; st.add(stack);
  { const m = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(); for (let i = 0; i < MAXL; i++) { q.setFromEuler(new T.Euler(0, .035 * Math.sin(i * 12.9) + .02 * Math.sin(i * 3.1), 0)); m.compose(new T.Vector3(.03 * Math.sin(i * 7.7), .012 + i * .0225, .03 * Math.sin(i * 5.3)), q, new T.Vector3(1, 1, 1)); stack.setMatrixAt(i, m); stack.setColorAt(i, c.set(i % 5 === 4 ? '#ffb27d' : '#fff')); } }
  const topS = mesh(new T.PlaneGeometry(1.7, 4.0), new T.MeshStandardMaterial({ map: tex('strip-birthday.webp'), roughness: .55 }), 0, 0, 0, st); topS.rotation.x = -Math.PI / 2; topS.scale.y = .9; st.rotation.y = .5; let layers = calc.layers;

  /* ---------- play: pose, count, flash, print ---------- */
  const live = cvTex(390, 844), strip = cvTex(560, 1362), PF = { wedding: ['#7a1022', '#f6cf7c', 'Wedding Day'], party: ['#2b1366', '#ffd83d', 'Party Night'], birthday: ['#ff86b0', '#1b0a12', 'Happy Birthday'] };
  const play = { frame: 'wedding', busy: false, pose: 0, n: 0, video: null, stream: null, feed: 0, shots: [], flash: 0 };
  ['p2.webp', 'p4.webp', 'p5.webp'].forEach((f, i) => pic(f).then(im => (play.p ||= [])[i] = im));
  const cover = (x, im, X, Y, Wd, H, flip) => { if (!im) return; const iw = im.videoWidth || im.width, ih = im.videoHeight || im.height; if (!iw) return; const s = Math.max(Wd / iw, H / ih), w = Wd / s, h = H / s; x.save(); if (flip) { x.translate(X * 2 + Wd, 0); x.scale(-1, 1); } x.drawImage(im, (iw - w) / 2, (ih - h) / 2, w, h, X, Y, Wd, H); x.restore(); };
  function drawLive() { const x = live.x; x.fillStyle = '#17090f'; x.fillRect(0, 0, 390, 844); const src = play.video || (play.p || [])[play.pose]; if (play.video) cover(x, src, 0, 0, 390, 844, true); else { cover(x, src, 0, 0, 390, 844); } x.fillStyle = 'rgba(23,9,15,.72)'; x.beginPath(); x.roundRect(75, 742, 240, 62, 31); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '750 27px Archivo,sans-serif'; x.fillText(play.busy ? 'Photo ' + (Math.min(play.shots.length + 1, 3)) + ' of 3' : 'Tap to start', 195, 783); if (play.n) { x.font = '900 300px Archivo,sans-serif'; x.fillStyle = '#fff'; x.fillText(play.n, 195, 500); } live.t.needsUpdate = true; }
  function drawStrip() {
    const x = strip.x, [b, a, t] = PF[play.frame]; x.fillStyle = b; x.fillRect(0, 0, 560, 1362); x.strokeStyle = a; x.lineWidth = 4; x.strokeRect(16, 16, 528, 1330);
    if (play.frame !== 'wedding') for (let i = 0; i < 70; i++) { x.fillStyle = [a, '#ff6a13', '#fff', '#36c5ff'][i % 4]; x.beginPath(); x.arc((i * 137) % 540 + 10, (i * 211) % 1340 + 10, 4 + i % 4 * 2, 0, 7); x.fill(); }
    pics.logo_ && x.drawImage(pics.logo_, 205, 34, 150, 102); for (let i = 0; i < 3; i++) { x.fillStyle = '#fff'; x.fillRect(40, 158 + i * 352, 480, 336); play.shots[i] && x.drawImage(play.shots[i], 48, 166 + i * 352, 464, 320); }
    x.fillStyle = a; x.textAlign = 'center'; x.font = '800 54px Archivo,sans-serif'; x.fillText(t, 280, 1276); strip.t.needsUpdate = true;
  }
  pic('logo.png').then(i => pics.logo_ = i);
  const wait = ms => new Promise(r => setTimeout(r, still ? ms / 2 : ms)), say = t => $('msg').textContent = t;
  $('fr').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || play.busy) return; [...$('fr').children].forEach(x => x.setAttribute('aria-pressed', x === b)); play.frame = b.dataset.f; if (play.shots.length === 3) { drawStrip(); print(); } });
  async function print() { play.busy = true; $('shoot').disabled = true; roll.mat.map = strip.t; say('Printing your strip…'); for (let i = 0; i <= 60; i++) { play.feed = i / 60; await wait(38); } burst = performance.now(); say(play.stream ? 'Done. Your photos stay on this device and are not uploaded.' : 'Done. Try another frame.'); play.busy = false; $('shoot').disabled = false; $('shoot').textContent = 'Take another'; }
  $('shoot').addEventListener('click', async () => {
    if (play.busy) return; play.busy = true; $('shoot').disabled = true; play.shots = []; play.feed = 0; say('Look at the booth and smile.');
    for (let k = 0; k < 3; k++) { play.pose = k; for (play.n = 3; play.n > 0; play.n--) await wait(k ? 420 : 650); const c = document.createElement('canvas'); c.width = 464; c.height = 320; cover(c.getContext('2d'), play.video || (play.p || [])[k], 0, 0, 464, 320, !!play.video); play.shots.push(c); play.flash = 1; await wait(520); }
    drawStrip(); await print();
  });
  const pol = document.permissionsPolicy || document.featurePolicy, camOK = navigator.mediaDevices?.getUserMedia && (pol ? pol.allowsFeature('camera') : window === top);
  const camOff = () => { play.stream?.getTracks().forEach(t => t.stop()); play.stream = play.video = null; $('cam').setAttribute('aria-pressed', false); $('cam').textContent = 'Use my camera'; };
  if (camOK) { $('cam').hidden = false; $('cam').addEventListener('click', async () => { if (play.busy) return; if (play.stream) { camOff(); say('Camera is off.'); return; } try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false }), v = document.createElement('video'); v.muted = v.playsInline = true; v.srcObject = s; await v.play(); play.stream = s; play.video = v; $('cam').setAttribute('aria-pressed', true); $('cam').textContent = 'Turn camera off'; say('Camera is on. Nothing is uploaded.'); } catch (e) { say('Camera did not open. The sample guests will pose instead.'); } }); addEventListener('pagehide', camOff); document.addEventListener('visibilitychange', () => document.hidden && camOff()); }

  /* ---------- soft light: halo behind the ring, string lights, screen glow ---------- */
  const glowT = (() => { const { c, x, t } = cvTex(256, 256); void c; const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.28, 'rgba(255,255,255,.55)'); gr.addColorStop(.6, 'rgba(255,255,255,.14)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 256, 256); return t; })();
  const glow = (color, s, x, y, z, p, o = 1) => { const g = new T.Mesh(new T.PlaneGeometry(s, s), new T.MeshBasicMaterial({ map: glowT, color, transparent: true, opacity: o, depthWrite: false, toneMapped: false })); g.position.set(x, y, z); g.renderOrder = -1; p.add(g); return g; };
  const halo = glow('#fff6e6', 7.4, 0, 0, -.9, head, .5);
  const tvGlow = glow('#a96bff', 13, 0, 3.1, -1.6, tv, .5);
  const bulbs = group(), bulbG = [];
  [[-8.2, 7.1, 8.2, 6.7, 1.5, -2.6], [-8.4, 6.2, 8.6, 7.4, 1.9, -3.6]].forEach(([x0, y0, x1, y1, sag, z], k) => {
    const at = u => new T.Vector3(mix(x0, x1, u), mix(y0, y1, u) - sag * 4 * u * (1 - u), z), N = 15;
    mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(x0, y0, z), new T.Vector3((x0 + x1) / 2, (y0 + y1) / 2 - sag * 2, z), new T.Vector3(x1, y1, z)), 60, .014, 5), dark, 0, 0, 0, bulbs).castShadow = false;
    for (let i = 0; i < N; i++) { const p = at((i + .5) / N); mesh(new T.SphereGeometry(.095, 14, 10), flat({ color: '#fff1c9' }), p.x, p.y - .13, p.z, bulbs); bulbG.push(glow(['#ffc65c', '#ff9d6b'][(i + k) % 2], 1.25, p.x, p.y - .13, p.z + .02, bulbs, .7)); }
  });

  /* ---------- prints that burst out of the booth and float around it ---------- */
  const cloud = group(), stripG = new T.PlaneGeometry(.92, 2.236, 6, 12), prints = []; { const p = stripG.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .16 * Math.sin(p.getY(i) * 1.5) - .25 * p.getX(i) ** 2); stripG.computeVertexNormals(); }
  const backM = new T.MeshStandardMaterial({ color: '#fffaf2', roughness: .7, side: T.BackSide });
  /* x, y as a share of the screen; z towards the viewer; turn; [file, kind]; last number: phones too */
  [[.075, .33, -1, .5, -.22, 'strip-party', 1], [.215, .19, -2.6, -.45, .16, 'p4', 0], [.335, .31, 1.4, .35, -.12, 'strip-birthday', 0], [.455, .17, -3, .5, .2, 'p3', 0], [.745, .22, -1.6, -.4, -.14, 'strip-wedding', 0], [.865, .3, 1.8, -.55, .17, 'p1', 0], [.955, .24, -1.2, -.5, .2, 'strip-festive', 0]].forEach(([x, y, z, ry, rz, f, tall], i) => prints.push({ d: [x, y, z], ry, rz, f, i, on: true, tall }));
  [[.12, .2, -1.4, .5, -.18, 'strip-party'], [.27, .335, .8, .35, .14, 'p4'], [.93, .16, -2, -.5, .16, 'strip-birthday'], [.95, .385, .6, -.45, -.14, 'p1']].forEach(([x, y, z, ry, rz, f], i) => prints.push({ m: [x, y, z], ry, rz, f, i, on: true }));
  prints.forEach(o => { const g = o.g = new T.Group(); if (o.f[0] === 's') { mesh(stripG, new T.MeshStandardMaterial({ map: tex(o.f + '.webp'), roughness: .5 }), 0, 0, 0, g); mesh(stripG, backM, 0, 0, 0, g); } else { box(1.5, 1.42, .03, .012, white, 0, 0, 0, g); mesh(new T.PlaneGeometry(1.36, 1.06), new T.MeshStandardMaterial({ map: tex(o.f + '.webp'), roughness: .5 }), 0, .1, .018, g); } g.traverse(n => n.castShadow = false); cloud.add(g); o.home = new T.Vector3(); });

  /* ---------- paper confetti ---------- */
  const NC = 130, conf = new T.InstancedMesh(new T.PlaneGeometry(.12, .19), new T.MeshStandardMaterial({ side: 2, roughness: .5 }), NC), cs = []; conf.frustumCulled = false; scene.add(conf);
  { const c = new T.Color(), rnd = i => { const s = Math.sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); }; for (let i = 0; i < NC; i++) { cs.push([rnd(i), rnd(i + 500), rnd(i + 900), .55 + rnd(i + 1300) * .8]); conf.setColorAt(i, c.set(['#ffffff', '#ffc21a', '#ff3f7a', '#36c5ff', '#5a1240', '#ff8a2b'][i % 6])); } }
  const cM = new T.Matrix4(), cQ = new T.Quaternion(), cE = new T.Euler(), cP = new T.Vector3(), cS = new T.Vector3(); let burst = 0, t0 = 0;

  /* ---------- layout ---------- */
  let vw = 0, vh = 0, svh = 0, mob = false, tops = [], heroX = 0, dpr = 1;
  const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;top:0;height:100lvh;width:0;visibility:hidden'; document.body.append(probe);
  function size() {
    vw = root.clientWidth; vh = probe.offsetHeight || innerHeight; svh = document.querySelector('.pin').offsetHeight; mob = vw <= 820; dpr = Math.min(devicePixelRatio || 1, mob ? 1.75 : 2);
    R.setPixelRatio(dpr); R.setSize(vw, vh, false); $('gl').style.height = vh + 'px'; cam.aspect = vw / vh;
    CH.forEach((c, i) => { tops[i] = [c.el.offsetTop, c.el.offsetHeight]; const k = c.el.querySelector('.copy'); c.cut = mob && k ? k.offsetTop + 6 : vh * 1.3; });
    if (mob) CH[0].cut = svh * .95;
    /* the booth stands in for the letter i: measure the gap in the headline */
    const D = heroD(), ppu = vh / (2 * D * Math.tan(cam.fov * Math.PI / 360)), h = $('hero').querySelector('h1'), gap = ppu * (mob ? 1.12 : 1.2), room = vw * (mob ? .97 : .9) - gap;
    h.style.setProperty('--gap', gap + 'px'); h.style.setProperty('--hs', mob ? '66%' : '112%'); h.style.setProperty('--hf', '100px'); const w0 = [...h.childNodes].filter(n => n.nodeType === 3).reduce((s, n) => { const r = document.createRange(); r.selectNodeContents(n); return s + r.getBoundingClientRect().width; }, 0);
    h.style.setProperty('--hf', Math.min(room / w0 * 100, svh * .62) + 'px'); const r = h.querySelector('i').getBoundingClientRect(); heroX = r.left + r.width / 2 - vw / 2;
    h.style.setProperty('--floor', heroFloor() + 'px');
    prints.forEach(o => { const p = mob ? o.m : o.d; o.g.visible = !!p; if (!p) return; const f = (D - p[2]) / D; o.home.set((p[0] * vw - vw / 2 - heroX) / ppu * f, 2.35 + ((heroFloor() - p[1] * svh) / ppu - 2.35) * f, p[2]); });
  }
  const heroD = () => mob ? 21 : 19.5, heroFloor = () => svh * (mob ? .7 : .77);
  addEventListener('resize', () => { if (root.clientWidth !== vw || Math.abs(innerHeight - vh) > 160) size(); }); document.fonts.ready.then(size); addEventListener('load', size);

  /* ---------- drag the gallery ---------- */
  let spin = 0, vel = 0, down = null; const fe = $('frames').querySelector('.pin'); fe.style.touchAction = 'pan-y'; fe.style.cursor = 'grab';
  fe.addEventListener('pointerdown', e => down = e.clientX); addEventListener('pointermove', e => { if (down === null) return; vel = (e.clientX - down) * .0045; spin += vel; down = e.clientX; }); ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => down = null));
  let mx = 0, my = 0, smx = 0, smy = 0; if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => { mx = e.clientX / vw - .5; my = e.clientY / vh - .5; });

  /* ---------- frame loop ---------- */
  const A = new T.Vector3(), B = new T.Vector3(), C1 = new T.Color(), C2 = new T.Color(), EV = ['#7a0f3a', '#ffb37a', '#6a2cf0'].map(x => new T.Color(x)), bgE = $('bg'), bar = $('bar'), look = new T.Vector3(), nav = document.querySelector('nav');
  const inBooth = { hero: 1, tap: 1, count: 1, print: 1, event: 1, play: 1 }, solo = { frames: gal, tv, phone: ph, usb, pass: ps, lock: lk, earn: st };
  let sc = scrollY, last = 0, slow = 0, lastInk = '', lastBg = '', lastCut = 0;
  const camOf = (c, out) => { out.set(...c.cam); const k = c.id === 'hero' ? 0 : mob ? 1.32 : 1; if (c.id === 'hero') { out.z = heroD(); } else { const at = A.set(...c.at); out.sub(at).multiplyScalar(c.id === 'tap' || c.id === 'print' ? (mob ? 1.45 : 1) : c.id === 'tv' && mob ? 1.75 : (c.id === 'pass' || c.id === 'earn') && mob ? 1.6 : k).add(at); } return out; };
  const shift = c => c.id === 'hero' ? [heroX, null] : mob ? [0, -vh * (c.id === 'earn' ? .25 : .17)] : [c.side * vw * .2, 0];

  function frame(ms) {
    requestAnimationFrame(frame); if (document.hidden) return; const dt = Math.min(.05, (ms - last) / 1000 || .016); last = ms; const t = still ? 0 : ms / 1000;
    const endY = tops[CH.length - 1][0] + tops[CH.length - 1][1]; if (scrollY > endY + 60) return; /* covered by the sections below */
    sc = still ? scrollY : mix(sc, scrollY, 1 - Math.exp(-dt * 11)); if (Math.abs(sc - scrollY) < .4) sc = scrollY;
    let i = 0; while (i < CH.length - 1 && sc >= tops[i + 1][0]) i++;
    const [tp, hh] = tops[i], raw = clamp((sc - (tp + hh - svh)) / svh), b = i < CH.length - 1 ? raw : 0, e = ease(b), a = CH[i], n = CH[Math.min(i + 1, CH.length - 1)];
    const q = id => { const k = CH.findIndex(c => c.id === id); return clamp((sc - tops[k][0] + svh * .15) / (tops[k][1] - svh)); }, w = id => a.id === id ? 1 - b : n.id === id ? b : 0;
    const out = x => span(x, .12, .88), away = (k, coming) => (1 - k) ** 1.5 * (coming ? -11 : 11); /* old one lifts out, new one rises in */

    /* paper colour and ink */
    const ce = span(b, .32, .68); C1.copy(a.col).lerp(n.col, ce);
    const ev = q('event'), wE = w('event'); if (wE) { const c2 = new T.Color('#b3122e').lerp(new T.Color('#ff9ac0'), span(ev, .3, .4)).lerp(new T.Color('#2f55ff'), span(ev, .64, .74)); if (a.id === 'event') C1.copy(c2).lerp(n.col, ce); $('event').style.setProperty('--c', ev > .35 && ev < .69 ? INK : '#fff'); }
    const bg = '#' + C1.getHexString(); if (bg !== lastBg) { root.style.setProperty('--bg', bg); root.style.setProperty('--bg2', '#' + C2.copy(a.id === 'event' ? EV[ev < .35 ? 0 : ev < .69 ? 1 : 2] : a.col2).lerp(n.col2, ce).getHexString()); hemi.groundColor.copy(C1); lastBg = bg; }
    const ink = (.299 * C1.r + .587 * C1.g + .114 * C1.b) < .13 ? '#fff' : INK; if (ink !== lastInk) { nav.style.setProperty('--fg', ink); lastInk = ink; }

    bgE.style.setProperty('--gx', (50 + 34 * Math.sin(sc / svh * .55 + t * .12)).toFixed(1) + '%'); bgE.style.setProperty('--gy', (46 + 30 * Math.cos(sc / svh * .4 + t * .09)).toFixed(1) + '%');
    bar.style.transform = `scaleX(${clamp(sc / (endY - svh)).toFixed(4)})`;

    /* camera */
    camOf(a, B); const p2 = camOf(n, new T.Vector3()); cam.position.copy(B).lerp(p2, e); look.set(...a.at).lerp(A.set(...n.at), e);
    if (a.id === 'tap') { const k = q('tap'); cam.position.x += k * 1.6 * (1 - e); cam.position.z -= k * 1.1 * (1 - e); }
    if (a.id === 'print') { const k = q('print'); cam.position.x += k * 1.5 * (1 - e); cam.position.y -= k * .5 * (1 - e); }
    if (a.id === 'event') cam.position.x += Math.sin(ev * 3.14 * 2) * 2.2 * (1 - e);
    smx = mix(smx, mx, .06); smy = mix(smy, my, .06); if (!still) { cam.position.x += smx * .9; cam.position.y -= smy * .5; }
    cam.lookAt(look);
    const s1 = shift(a), s2 = shift(n), heroY = () => { const D = heroD(), ppu = vh / (2 * D * Math.tan(cam.fov * Math.PI / 360)); return heroFloor() - (vh / 2 + 2.35 * ppu); };
    const y1 = s1[1] ?? heroY(), y2 = s2[1] ?? heroY(); cam.setViewOffset(vw, vh, -mix(s1[0], s2[0], e), -mix(y1, y2, e), vw, vh);

    /* on phones the picture melts away just above the words */
    if (mob) { const m = Math.round(mix(a.cut, n.cut, e)); if (m !== lastCut) { const v = `linear-gradient(#000 ${m - 90}px,transparent ${m}px)`; $('gl').style.webkitMaskImage = $('gl').style.maskImage = v; lastCut = m; } } else if (lastCut) { $('gl').style.webkitMaskImage = $('gl').style.maskImage = 'none'; lastCut = 0; }

    /* booth: present for its chapters, lifts away for the others */
    const sum = Object.keys(inBooth).reduce((s, k) => s + w(k), 0), bo = out(sum); booth.visible = bo > .001; booth.position.y = away(bo, !inBooth[a.id]); booth.rotation.y = (1 - bo) * 2 + (still ? 0 : .06 * Math.sin(t * .6)) * (1 - w('hero') * .6);
    if (a.id === 'count') booth.rotation.y += (q('count') - .5) * .5;
    head.rotation.z = 0; head.rotation.x = -.02 + .02 * Math.sin(t * .8);

    /* screen */
    let s = tex('s-style.webp'); const qt = q('tap'), qc = q('count'), qp = q('print');
    if (w('play') > .3) { s = live.t; drawLive(); } else if (a.id === 'tap') s = tex(['s-style.webp', 's-library.webp', 's-check.webp'][Math.min(2, Math.floor(qt * 3))]); else if (a.id === 'count') s = tex(qc < .82 ? 's-countdown.webp' : 's-sparkle.webp'); else if (a.id === 'print') s = tex('s-printing.webp');
    if (scr.map !== s) { scr.map = s; scr.needsUpdate = true; }

    /* flash */
    const fl = a.id === 'count' ? Math.max(0, 1 - Math.abs(qc - .84) / .07) : 0; play.flash = Math.max(0, play.flash - dt * 2.6); const F = Math.max(fl, play.flash);
    $('flash').style.opacity = still ? 0 : (F * .92).toFixed(3); pop.intensity = 2 + F * 160; const g = a.id === 'count' ? mix(.86, 1, qc) : .97; ringM.color.setRGB(g, g * .98, g * .93); led.visible = !(w('print') || play.busy) || Math.sin(ms / 90) > 0;

    /* paper */
    if (w('play') > .3) { if (roll.mat.map !== strip.t && play.shots.length === 3) roll.mat.map = strip.t; roll.feed(play.shots.length === 3 ? play.feed : 0); } else { const m = tex('strip-wedding.webp'); if (roll.mat.map !== m) { roll.mat.map = m; } roll.feed(a.id === 'print' ? span(qp, .08, .85) : i === 0 ? 1 : 0); }

    /* event dressing */
    const pe = w('event') ? out(w('event')) : 0, e0 = pe * (1 - span(ev, .28, .36)), e1 = pe * span(ev, .32, .42) * (1 - span(ev, .62, .7)), e2 = pe * span(ev, .66, .77);
    [[wed, e0], [bday, e1], [corp, e2]].forEach(([o, k]) => { o.visible = k > .01; }); wed.scale.setScalar(Math.max(.01, mix(.6, 1, e0))); wed.position.y = (1 - e0) * 7; bday.position.y = (1 - e1) * -6 * (ev < .5 ? 1 : -1.4); corp.position.y = (1 - e2) * 8;
    balls.forEach((o, k) => { o.position.y = o.home[1] + .09 * Math.sin(t * 1.3 + k * 1.7); o.rotation.z = .05 * Math.sin(t + k); });

    /* one object per feature */
    for (const id in solo) { const o = solo[id], k = out(w(id)); o.visible = k > .001; o.position.y = away(k, a.id !== id); }
    if (gal.visible) { vel *= .95; if (down === null) spin += vel; rows.forEach((r, k) => r.rotation.y = (k % 2 ? -1 : 1) * (q('frames') * 1.9 + t * .05) + spin * (k % 2 ? .8 : 1)); gal.rotation.z = -.1; }
    if (tv.visible) { drawTV(q('tv')); tv.rotation.y = -.12 + .05 * Math.sin(t * .5); }
    if (ph.visible) { const k = q('phone'); phB.rotation.set(-.05, .5 - k * .8, .06); phB.position.y = 2.75 + .07 * Math.sin(t); qr.position.set(mob ? 1.1 : 1.45, 1.25 + k * .7 + .08 * Math.sin(t * 1.2 + 1), 1.1); qr.rotation.set(0, -.3 + .1 * Math.sin(t * .7), -.1); }
    if (usb.visible) { const k = q('usb'); uB.rotation.set(-.18, -.5 + k * .7, .12); fly.forEach((o, j) => { const f = ((k * 1.7 + t * .13 + j / 5) % 1 + 1) % 1, z = 1 - ease(f); o.position.set(-.28 + Math.sin(j * 2.4 + f * 3) * 2.1 * z, 3.55 + z * 2.9, .2 + z * .8); o.rotation.set(z * .5, z * (j % 2 ? 1 : -1), z * .8 * Math.sin(j * 3)); o.scale.setScalar(clamp(f * 6) * mix(.28, 1, clamp(z * 2.2)) * (f > .95 ? (1 - f) * 20 : 1) + .001); }); }
    if (ps.visible) { const k = q('pass'); psB.rotation.set(-.12, .42 - k * .55, .03); psB.position.y = 2.75 + .05 * Math.sin(t); tiles.forEach((o, j) => { const f = span(k, .2 + j * .05, .5 + j * .05); o.position.set(o.home[0], o.home[1], o.home[2] + f * (.45 + .12 * (j % 3))); o.rotation.set(f * -.1, f * .16 * (j % 2 ? 1 : -1), f * .05 * (j % 3 - 1)); }); }
    if (lk.visible) { const k = q('lock'); sh.position.y = .55 * (1 - span(k, .62, .76)); sh.rotation.y = .5 * (1 - span(k, .55, .72)); lkB.rotation.set(0, .45 - k * .75, .02 * Math.sin(t)); pinM.forEach((m, j) => m.color.set(k > .15 + j * .11 ? '#ff6a13' : '#e9d9c6')); }
    if (st.visible) { layers = mix(layers, calc.layers, 1 - Math.exp(-dt * 7)); stack.count = clamp(Math.round(layers), 1, MAXL); topS.position.y = .03 + stack.count * .0225; st.rotation.y = .5 + .12 * Math.sin(t * .4); const f = 1 + Math.max(0, stack.count - 100) / 260; if (a.id === 'earn' && !b) { cam.position.sub(look).multiplyScalar(f).add(look); cam.position.y += (f - 1) * 2; } }

    /* prints, confetti and lights */
    if (!t0) { t0 = ms; } const age = still ? 9 : (ms - t0) / 1000 - .35, wh = w('hero'); cloud.visible = wh > .02;
    if (age > 0 && age < .1 && wh === 1 && !still) play.flash = .8;
    if (cloud.visible) prints.forEach((o, k) => { if (!(mob ? o.m : o.d)) return; const f = clamp((age - .1 - o.i * .07) / 1.25), z = 1 - (1 - f) ** 4, u = 1 - wh; o.g.position.set(mix(0, o.home.x, z) * (1 + u * .7), mix(2, o.home.y, z) + (1 + u * 3) * .1 * Math.sin(t * .9 + k * 1.9) + u * u * 5, mix(.6, o.home.z, z) + u * 5); o.g.rotation.set(.12 * Math.sin(t * .7 + k), o.ry + (1 - z) * 7 + .22 * Math.sin(t * .6 + k * 2) + u * 2.5, o.rz + .06 * Math.sin(t * .8 + k)); o.g.scale.setScalar(Math.max(.001, z) * (mob ? .82 : 1)); });
    const since = (ms - burst) / 1000, boom = burst && since < 3.2 && w('play') > .3 && !still, kc = Math.max(wh * clamp(age), e1); conf.visible = boom || (kc > .02 && !still);
    if (conf.visible) { for (let k = 0; k < NC; k++) { const [r1, r2, r3, v] = cs[k]; if (boom) { const g = r1 * 6.283, sp = 1.4 + r2 * 3.2; cP.set(Math.cos(g) * sp * (1 - Math.exp(-since * 2)), 2 + (2.6 + r3 * 4.6) * since - 2.6 * since * since, .8 + Math.sin(g) * sp * .6 * (1 - Math.exp(-since * 2))); cS.setScalar(clamp((3.2 - since) * 2)); } else { const fy = (r2 + t * v * .085) % 1; cP.set((r1 - .5) * (mob ? 8 : 19) + .5 * Math.sin(t * v + k), 8.4 - fy * 9, -4 + r3 * 7); cS.setScalar(kc * (.7 + .5 * r3) * clamp((1 - fy) * 8)); } cE.set(t * v * 1.8 + k, t * v * 1.1 + k * 2, k); cM.compose(cP, cQ.setFromEuler(cE), cS); conf.setMatrixAt(k, cM); } conf.instanceMatrix.needsUpdate = true; }
    halo.material.opacity = .34 + .05 * Math.sin(t * 1.4) + F * .6; halo.scale.setScalar(1 + F * .5); tvGlow.material.opacity = .42 + .06 * Math.sin(t * 2.1);
    const wl = Math.max(out(w('tv')), out(w('play'))); bulbs.visible = wl > .01; if (bulbs.visible) { bulbs.position.y = (1 - wl) * 6; bulbG.forEach((o, k) => o.material.opacity = .5 + .3 * Math.sin(t * 2.2 + k * 1.3)); }

    /* words */
    const wt = span(w('tap'), .6, 1), li = qt * 6; for (let k = 0; k < 6; k++) { const d = Math.abs(li - k - .5); showW('l' + k, wt * clamp((.5 - d) * 9), (k + .5 - li) * 60 + (mob ? -vh * .3 : vh * .24), 1, mob ? 0 : -vw * .22); }
    const wc = a.id === 'count' ? 1 - e : 0; [3, 2, 1].forEach((v, k) => { const f = qc * 3.7 - k; showW('n' + v, wc * (f > 0 && f < 1 ? 1 : 0), mob ? -vh * .12 : 0, 1 + .18 * clamp(f)); });
    const ww = [e0, e1, e2]; ww.forEach((k, j) => showW('e' + j, span(k, .4, 1), (1 - k) * 80 + (mob ? -vh * .17 : vh * .27)));
    if (play.n && w('play') > .5) [3, 2, 1].forEach(v => showW('n' + v, play.n === v ? .22 : 0, mob ? -vh * .12 : 0, 1.05));

    R.render(scene, cam);
    /* phones that struggle get a softer image, not a slower one */
    if (dt > .03) slow++; else slow = Math.max(0, slow - 1); if (slow > 50 && dpr > 1) { dpr = Math.max(1, dpr - .35); R.setPixelRatio(dpr); R.setSize(vw, vh, false); slow = 0; }
  }
  size(); document.fonts.load('900 100px Archivo').then(size); requestAnimationFrame(frame);
  window.__fb = { ready: true, info: R.info };
}
