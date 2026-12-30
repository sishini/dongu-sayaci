// Maykıl'ın yolu: arkadan ve tepeden bakılan yol. Her sayım bir taş, hatalı taşta duba durur.
// yol = Yol(canvas); yol.set(sayı, hatalıNumaralar, hedef, sonuncuHataMı); yol.fit(üstBoşluk, altBoşluk)
const YOL_GUNDUZ = {"h": 0.12, "font": "'Baloo 2', system-ui, sans-serif", "ground": ["#8fd06a", "#86c862"], "road": ["#e9d7a8", "#c9b27a"], "todo": ["#fffaf0", "#cbb98f", "#7a6a45"], "done": ["#3b5bdb", "#24399a", "#dfe6ff"], "ten": ["#ffd23f", "#c99a12", "#4d3900"], "leaf": ["#2f8f4e", "#43ab62"], "shade": "rgba(20,70,30,.25)", "rock": "#b9c2b4", "houses": [["#fff", "#fff4df", "#e2d3b4"], ["#fff", "#ffe3dc", "#dcb8ae"]], "cap": ["#ffd23f", "#d9a50f"], "haze": "#d9f1ff"};
const YOL_AKSAM = { ...YOL_GUNDUZ, "ground": ["#2c5b4a", "#285343"], "road": ["#8d8266", "#6d6449"], "todo": ["#d9d2bf", "#968c70", "#4d432c"], "done": ["#5d7cf0", "#34499f", "#ffffff"], "leaf": ["#1c4a38", "#275f47"], "shade": "rgba(0,0,0,.28)", "rock": "#6f7f78", "houses": [["#cfc9ba", "#bfb7a4", "#8f8875"], ["#cfc9ba", "#c2a79f", "#94796f"]], "haze": "#16243a", "dim": 0.3 };
function Yol(cv) {
  let T = YOL_GUNDUZ;
  const c = cv.getContext('2d');
  let W = 390, H = 844, k = 1, F = 470, CY = 300, sky = 165;
  const TH = 40 * Math.PI / 180, S = Math.sin(TH), C = Math.cos(TH), G = 1.25;
  const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5; return x - Math.floor(x); };
  const px = i => (Math.sin(i * .42) * 1.0 + Math.sin(i * .17 + 1) * .9);
  let cam = { x: 0, z: 0 }, pos = 0, from = 0, to = 0, t0 = 0, dur = 1, hop = 0, bad = 0, errs = new Set(), raf = 0, goal = 600;
  const P = (x, y, z) => { const dy = y - 6.1, dz = z - cam.z + 4.6, d = Math.max(.3, dz * C - dy * S), v = dy * C + dz * S; return [W / 2 + F * (x - cam.x) / d, CY - F * v / d, F / d]; };
  const poly = (pts, f) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fillStyle = f; c.fill(); };
  const el = (x, y, rx, ry, f, r) => { c.beginPath(); c.ellipse(x, y, rx, ry, r || 0, 0, 7); c.fillStyle = f; c.fill(); };
  const rr = (x, y, w, h, r, f) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fillStyle = f; c.fill(); };
  const slab = (x, z, w, d, h, top, side) => { const a = P(x - w, h, z - d), b = P(x + w, h, z - d), e = P(x + w, h, z + d), g = P(x - w, h, z + d); poly([a, b, P(x + w, 0, z - d), P(x - w, 0, z - d)], side); poly([a, b, e, g], top); };
  function box(x, z, w, d, h, top, front, sideC) {
    const y = h; const s = x > cam.x ? -1 : 1;
    poly([P(x + s * w, 0, z - d), P(x + s * w, y, z - d), P(x + s * w, y, z + d), P(x + s * w, 0, z + d)], sideC);
    poly([P(x - w, 0, z - d), P(x + w, 0, z - d), P(x + w, y, z - d), P(x - w, y, z - d)], front);
    poly([P(x - w, y, z - d), P(x + w, y, z - d), P(x + w, y, z + d), P(x - w, y, z + d)], top);
  }
  function tree(x, z, s, r) {
    const b = P(x, 0, z), u = b[2] * s; el(b[0] + u * .25, b[1], u * .62, u * .3, T.shade);
    c.fillStyle = '#7a4a2a'; c.fillRect(b[0] - u * .09, b[1] - u * .6, u * .18, u * .62);
    if (r < .5) { const q = P(x, 1.15 * s, z); el(q[0], q[1], u * .62, u * .58, T.leaf[0]); el(q[0] - u * .14, q[1] - u * .14, u * .42, u * .36, T.leaf[1]); }
    else for (let i = 0; i < 3; i++) { const y0 = b[1] - u * (.45 + i * .42), w = u * (.62 - i * .14); c.beginPath(); c.moveTo(b[0] - w, y0); c.quadraticCurveTo(b[0], y0 + u * .22, b[0] + w, y0); c.lineTo(b[0], y0 - u * .72); c.fillStyle = i % 2 ? T.leaf[1] : T.leaf[0]; c.fill(); }
  }
  function house(i, x, z) {
    const r = rnd(i * 3.3), col = T.houses[Math.floor(r * T.houses.length)], h = 1.05, w = .85, d = .8;
    box(x, z, w, d, h, col[0], col[1], col[2]);
    { const R = '#c94f3a', q = 1.75; poly([P(x - w - .1, h, z - d - .1), P(x + w + .1, h, z - d - .1), P(x + w + .1, q, z), P(x - w - .1, q, z)], R); poly([P(x - w - .1, q, z), P(x + w + .1, q, z), P(x + w + .1, h, z + d), P(x - w - .1, h, z + d)], '#a53d2b'); const A = P(x - .2, 0, z - d), B = P(x + .2, .65, z - d); c.fillStyle = '#6b3b22'; c.fillRect(A[0], B[1], B[0] - A[0], A[1] - B[1]); }
  }
  // Yol kenarındaki arabalar: burnu bize dönük, köşeleri [en, yükseklik, boy] ile verilen yüzeyler. Marka ve plaka yazısı yok.
  const mix = h => { if (!T.dim) return h; const n = parseInt(h.slice(1), 16), m = [22, 36, 58]; return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map((v, i) => Math.round(v * (1 - T.dim) + m[i] * T.dim)) + ')'; };
  function car(kind, x, z, yaw) {
    const sn = Math.sin(yaw), cs = Math.cos(yaw), K = .86, at = (a, y, l) => P(x + (a * cs + l * sn) * K, y * K, z + (a * sn - l * cs) * K);
    const face = (pts, f, lamp) => { const q = pts.map(v => at(...v)); let A = 0; q.forEach((v, i) => { const n = q[(i + 1) % q.length]; A += v[0] * n[1] - n[0] * v[1]; }); if (A < 0) poly(q, lamp ? f : mix(f)); };
    const front = (a0, a1, y0, l0, y1, l1, f, lamp, b0 = a0, b1 = a1) => face([[a0, y0, l0], [a1, y0, l0], [b1, y1, l1], [b0, y1, l1]], f, lamp); // öne ya da yukarı bakan
    const pair = (a0, a1, ...v) => { front(a0, a1, ...v); front(-a1, -a0, ...v); };
    const sides = (w, pts, f) => { const g = pts.map(([l, y]) => [typeof w === 'function' ? w(y) : w, y, l]); face(g, f); face(g.map(([a, y, l]) => [-a, y, l]).reverse(), f); };
    const disc = (w, l, y, rad, f, from = 0, to = 6.283) => sides(w, Array.from({ length: 15 }, (_, i) => { const t = from + (to - from) * i / 14; return [l - Math.cos(t) * rad, y - Math.sin(t) * rad]; }).reverse(), f);
    const lamp = T.dim ? '#ffe9a0' : '#eef6fb', dark = '#23272e', glass = '#2c3742';
    poly([[-1.02, 1.9], [1.02, 1.9], [1.02, -1.9], [-1.02, -1.9]].map(([a, l]) => at(a, 0, l)), T.shade);
    if (kind === 'van') {
      const w = .82, up = y => w - .13 * (y - 1.05) / .65;
      sides(w, [[1.7, .2], [-1.7, .2], [-1.7, 1.05], [.95, 1.05], [1.55, .84], [1.7, .52]], '#dfe3e6');
      sides(w + .005, [[1.0, .5], [-1.0, .5], [-1.0, .6], [1.0, .6]], dark);
      sides(w + .004, [[.12, .3], [.09, .3], [.09, 1.05], [.12, 1.05]], '#b4babf'); sides(w + .004, [[.03, .82], [-.13, .82], [-.13, .88], [.03, .88]], dark);
      for (const l of [1.1, -1.1]) { disc(w + .004, l, .36, .4, '#c3c9ce'); disc(w + .01, l, .33, .33, '#1d2025'); disc(w + .015, l, .33, .21, '#c9ced3'); disc(w + .02, l, .33, .07, '#7d848b'); }
      front(-w, w, .2, 1.7, .52, 1.7, '#f4f6f7'); front(-w, w, .52, 1.7, .84, 1.55, '#f4f6f7'); front(-w, w, .84, 1.55, 1.05, .95, '#ffffff');
      pair(.4, .82, .24, 1.705, .54, 1.7, dark); front(-.38, .38, .24, 1.705, .33, 1.705, dark);
      front(-.24, .24, .37, 1.71, .47, 1.71, '#ffffff'); front(-.3, .3, .58, 1.68, .78, 1.585, dark); front(-.3, .3, .67, 1.64, .69, 1.63, '#8d949b');
      front(.38, .8, .57, 1.685, .8, 1.575, lamp, 1, .42, .78); front(-.8, -.38, .57, 1.685, .8, 1.575, lamp, 1, -.78, -.42);
      sides(up, [[.95, 1.05], [-1.7, 1.05], [-1.62, 1.7], [.35, 1.7]], '#e6eaed');
      sides(y => up(y) + .006, [[.72, 1.1], [.14, 1.1], [.14, 1.58], [.38, 1.58]], glass); sides(y => up(y) + .006, [[.04, 1.1], [-.72, 1.1], [-.72, 1.58], [.04, 1.58]], glass); sides(y => up(y) + .006, [[-.84, 1.1], [-1.5, 1.1], [-1.46, 1.58], [-.84, 1.58]], glass);
      front(-w, w, 1.05, .95, 1.7, .35, '#e9edef', 0, -.69, .69); front(-.74, .74, 1.09, .92, 1.64, .41, glass, 0, -.63, .63); front(-.6, -.2, 1.12, .895, 1.6, .45, '#4d5c69', 0, -.4, -.1);
      front(-.69, .69, 1.7, .35, 1.72, -1.62, '#ffffff'); pair(.56, .61, 1.73, .1, 1.74, -1.4, '#8d949b');
      for (const a of [-.95, .95]) { const m = at(a, 1.16, .74); el(m[0], m[1], m[2] * .1, m[2] * .12, mix('#eceff1')); }
    } else {
      const w = .88, up = y => w - .17 * (y - 1) / .5;
      sides(w, [[1.75, .24], [-1.75, .24], [-1.78, 1], [.8, 1], [1.7, .92]], '#6c82c6');
      sides(w + .005, [[1.75, .22], [-1.75, .22], [-1.75, .4], [1.75, .4]], dark);
      sides(w + .004, [[-.02, .4], [-.05, .4], [-.05, 1], [-.02, 1]], '#4d609e'); sides(w + .004, [[-.12, .8], [-.3, .8], [-.3, .85], [-.12, .85]], dark);
      for (const l of [1.12, -1.12]) { disc(w + .008, l, .37, .47, dark); disc(w + .014, l, .36, .36, '#14161a'); disc(w + .018, l, .36, .25, '#8c93a0'); for (const t of [.785, 2.356]) { const X = Math.cos(t), Y = Math.sin(t); sides(w + .022, [[l + X * .25 + Y * .06, .36 - Y * .25 + X * .06], [l + X * .25 - Y * .06, .36 - Y * .25 - X * .06], [l - X * .25 - Y * .06, .36 + Y * .25 - X * .06], [l - X * .25 + Y * .06, .36 + Y * .25 + X * .06]].reverse(), '#14161a'); } }
      front(-w, w, .22, 1.75, .92, 1.7, '#8299dd'); front(-w, w, .92, 1.7, 1, .8, '#9db0ee'); pair(.5, .54, .925, 1.6, .998, .85, '#8299dd');
      front(-w, w, .22, 1.756, .3, 1.75, '#c9ced6'); front(-.72, .72, .33, 1.755, .47, 1.745, dark); front(-.72, .72, .395, 1.757, .41, 1.757, '#a9b0bb');
      front(-.55, .55, .565, 1.745, .63, 1.742, dark); front(-.2, .2, .49, 1.75, .6, 1.748, '#ffffff'); front(-w, w, .72, 1.725, .87, 1.715, '#171a20');
      pair(.52, .84, .75, 1.73, .84, 1.722, lamp, 1); for (const a of [-.4, -.26, -.12, .06, .2, .34]) front(a, a + .07, .78, 1.73, .81, 1.728, lamp, 1);
      sides(up, [[.8, 1], [-1.78, 1], [-1.4, 1.5], [.15, 1.5]], '#5f74b6');
      sides(y => up(y) + .006, [[.58, 1.05], [-.06, 1.05], [-.06, 1.44], [.16, 1.44]], glass); sides(y => up(y) + .006, [[-.14, 1.05], [-.86, 1.05], [-.8, 1.44], [-.14, 1.44]], glass); sides(y => up(y) + .006, [[-.96, 1.05], [-1.5, 1.05], [-1.3, 1.4], [-.9, 1.44]], dark);
      front(-w, w, 1, .8, 1.5, .15, dark, 0, -.71, .71); front(-.8, .8, 1.03, .77, 1.46, .21, glass, 0, -.66, .66); front(-.62, -.2, 1.06, .73, 1.43, .25, '#4d5c69', 0, -.44, -.12);
      front(-.71, .71, 1.5, .15, 1.52, -1.4, '#9db0ee'); front(-.5, .5, 1.515, -.05, 1.525, -.75, glass); pair(.6, .66, 1.53, .1, 1.54, -1.3, '#c9ced6');
      for (const a of [-1.02, 1.02]) { const m = at(a, 1.08, .56); el(m[0], m[1], m[2] * .11, m[2] * .08, mix(dark)); }
    }
  }
  // her on taşta bir solda, bir sağda; model her onlukta yer değiştirir
  const carAt = (i, s) => { const m = ((i % 10) + 10) % 10; return m === (s < 0 ? 3 : 6) && i > 0 ? (Math.floor(i / 10) % 2 ? s > 0 : s < 0) ? 'van' : 'suv' : ''; };
  const nearCar = (i, s) => { for (let q = -2; q <= 3; q++) if (carAt(i + q, s)) return true; return false; };
  function cone(x, z) { const b = P(x, .1, z), u = b[2] * .42; el(b[0], b[1], u * .62, u * .26, '#8f1d10'); c.beginPath(); c.moveTo(b[0] - u * .42, b[1]); c.quadraticCurveTo(b[0], b[1] + u * .25, b[0] + u * .42, b[1]); c.lineTo(b[0] + u * .08, b[1] - u * 1.15); c.lineTo(b[0] - u * .08, b[1] - u * 1.15); c.fillStyle = '#ff5a2c'; c.fill(); c.beginPath(); c.moveTo(b[0] - u * .29, b[1] - u * .4); c.lineTo(b[0] + u * .29, b[1] - u * .4); c.lineTo(b[0] + u * .19, b[1] - u * .7); c.lineTo(b[0] - u * .19, b[1] - u * .7); c.fillStyle = '#fff'; c.fill(); }
  function sign(x, z, n) { const a = P(x, 0, z), b = P(x, 1.25, z), u = a[2]; c.fillStyle = '#5a4634'; c.fillRect(a[0] - u * .05, b[1], u * .1, a[1] - b[1]); rr(b[0] - u * .55, b[1] - u * .3, u * 1.1, u * .58, u * .1, '#fff'); c.fillStyle = '#14212b'; c.font = '800 ' + u * .42 * Math.min(1, 3 / String(n).length) + 'px ' + T.font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(n, b[0], b[1] + u * .01); }
  // Maykıl, arkadan
  function man(x, z, y, sq, tilt) {
    const g = P(x, T.h, z), a = P(x, T.h + y, z), u = a[2] * .98; el(g[0], g[1], u * .42 * (1 - y * .25), u * .2 * (1 - y * .25), 'rgba(0,0,0,.28)');
    c.save(); c.translate(a[0], a[1]); c.rotate(tilt); c.scale(1 + sq * .22, 1 - sq * .22); c.lineCap = 'round'; const up = Math.min(1, y * 1.5);
    // iş kıyafeti: açık gri kargo pantolon, gri gövde, beyaz omuz, lacivert biye ve yaka
    const foot = s => [s * u * (.16 + up * .1), -u * (.06 + (s > 0 ? up * .16 : 0))];
    c.lineCap = 'butt'; for (const s of [-1, 1]) { const [fx, fy] = foot(s); el(fx, fy + u * .02, u * .15, u * .09, '#2b2f36'); c.strokeStyle = '#d6d3cf'; c.lineWidth = u * .25; c.beginPath(); c.moveTo(s * u * .145, -u * .48); c.lineTo(fx, fy - u * .03); c.stroke(); rr(s * u * .235 - u * .055, -u * .33, u * .11, u * .13, u * .02, '#bbb7b2'); }
    c.lineCap = 'round'; for (const s of [-1, 1]) { const hx = s * u * (.45 + up * .12), hy = -u * (.5 + up * .75), sx = s * u * .28, sy = -u * .88, mx = sx + (hx - sx) * .42, my = sy + (hy - sy) * .42; el(hx, hy, u * .1, u * .1, '#e8b088'); c.lineWidth = u * .18; c.strokeStyle = '#7d7a7c'; c.beginPath(); c.moveTo(mx, my); c.lineTo(sx + (hx - sx) * .84, sy + (hy - sy) * .84); c.stroke(); c.lineWidth = u * .2; c.strokeStyle = '#33406e'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + (hx - sx) * .47, sy + (hy - sy) * .47); c.stroke(); c.strokeStyle = '#f3f1ec'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(mx, my); c.stroke(); }
    rr(-u * .34, -u * 1.04, u * .68, u * .64, u * .14, '#8a8789'); c.save(); c.beginPath(); c.rect(-u * .4, -u * 1.1, u * .8, u * .37); c.clip(); rr(-u * .34, -u * 1.04, u * .68, u * .64, u * .14, '#f6f4ef'); c.restore(); c.fillStyle = '#33406e'; c.fillRect(-u * .34, -u * .745, u * .68, u * .035);
    c.fillStyle = '#767375'; c.fillRect(-u * .012, -u * .7, u * .024, u * .28); rr(-u * .24, -u * 1.09, u * .48, u * .12, u * .05, '#4a5a94');
    el(0, -u * 1.3, u * .36, u * .35, '#e8b088'); el(-u * .36, -u * 1.27, u * .07, u * .09, '#d99c74'); el(u * .36, -u * 1.27, u * .07, u * .09, '#d99c74');
    c.beginPath(); c.ellipse(0, -u * 1.33, u * .365, u * .34, 0, 0, 7); c.fillStyle = '#3a2418'; c.fill();
    c.beginPath(); c.ellipse(0, -u * 1.42, u * .39, u * .33, 0, Math.PI, 0); c.fillStyle = T.cap[0]; c.fill(); c.beginPath(); c.ellipse(0, -u * 1.41, u * .39, u * .13, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, -u * 1.34, u * .27, u * .13, 0, 0, Math.PI); c.fillStyle = T.cap[1]; c.fill(); el(0, -u * 1.75, u * .06, u * .04, T.cap[1]);
    if (bad > 0) for (let i = 0; i < 3; i++) { const q = i * 2.1 + performance.now() / 180; c.fillStyle = '#ffd43b'; c.font = '700 ' + u * .3 + 'px sans-serif'; c.textAlign = 'center'; c.fillText('★', Math.cos(q) * u * .5, -u * 1.95 + Math.sin(q) * u * .14); }
    c.restore();
  }
  function draw(y, sq, tilt) {
    c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = T.ground[0]; c.fillRect(0, 0, W, H);
    cam.z = pos * G; const a = Math.max(0, Math.floor(pos) - 6), b = Math.floor(pos) + 26;
    { const i = Math.floor(pos), f = pos - i; const sm = j => (px(j - 1) + px(j) * 2 + px(j + 1)) / 4; cam.x = (sm(i) * (1 - f) + sm(i + 1) * f) * .75; }
    for (let i = b; i >= Math.floor(pos) - 7; i--) if (((i % 4) + 4) % 4 < 2) { poly([P(cam.x - 14, 0, i * G), P(cam.x + 14, 0, i * G), P(cam.x + 14, 0, i * G + G), P(cam.x - 14, 0, i * G + G)], T.ground[1]); }
    for (const [w, f] of [[1.35, T.road[1]], [1.17, T.road[0]]]) { const L = [], R = []; for (let i = Math.floor(pos) - 7; i <= b; i += .5) { const x = px(i), z = i * G; L.push(P(x - w, 0, z)); R.unshift(P(x + w, 0, z)); } poly(L.concat(R), f); }
    const cur = Math.round(to), I = Math.floor(pos + .35);
    for (let i = b; i >= Math.floor(pos) - 6; i--) {
      for (const s of [-1, 1]) { const r = rnd(i * 9.1 + s), x = px(i) + s * (2.6 + r * 1.2), z = i * G + .3; if (i % 10 === 0) { if (s > 0 && i > 0 && i !== goal) { sign(px(i) + 1.75, z, i); } continue; }
        const kind = carAt(i, s);
        if (kind) { const near = [px(i - 1), px(i), px(i + 1)]; car(kind, s < 0 ? Math.min(...near) - 2.3 : Math.max(...near) + 2.3, i * G, s * .42); }
        else if (nearCar(i, s)) continue;
        else if (i % 7 === 3 && s < 0) house(i, x - .5, z); else if (r > .3) tree(x, z, .8 + rnd(i * 4 + s) * .5, rnd(i * 2.3 + s)); else { const q = P(x - s * .5, 0, z); el(q[0], q[1] - q[2] * .06, q[2] * .22, q[2] * .16, T.rock); } }
      if (i >= 0 && i <= Math.max(goal, cur)) {
        const x = px(i), z = i * G, e = errs.has(i), done = i <= cur, col = e ? ['#e2371f', '#9c1f0e'] : i % 10 === 0 && !done ? T.ten : done ? T.done : T.todo;
        slab(x, z, .72, .45, T.h, col[0], col[1]);
        if (i !== cur && !e) { const q = P(x, T.h, z); c.save(); c.translate(q[0], q[1]); c.scale(1, .68); c.fillStyle = col[2]; c.font = '800 ' + q[2] * .56 * Math.min(1, 3.4 / String(i).length) + 'px ' + T.font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(i, 0, 0); c.restore(); }
        if (e) cone(x + (i === cur ? .52 : 0), z);
        if (i === goal) { const A = P(x - 1.3, 0, z), B = P(x - 1.3, 2.4, z), D = P(x + 1.3, 2.4, z), u = A[2]; c.fillStyle = '#fff'; c.fillRect(A[0], B[1], u * .12, A[1] - B[1]); c.fillRect(D[0], B[1], u * .12, A[1] - B[1]); for (let q = 0; q < 16; q++) { c.fillStyle = (q + (q >> 3)) % 2 ? '#111' : '#fff'; c.fillRect(B[0] + (q % 8) * (D[0] - B[0]) / 8, B[1] + (q >> 3) * u * .25, (D[0] - B[0]) / 8, u * .25); } }
      }
      if (i === I) { const f = pos - Math.floor(pos), j = Math.floor(pos), x = px(j) * (1 - f) + px(j + 1) * f; man(x, pos * G, y, sq, tilt); }
    }
    const g = c.createLinearGradient(0, 0, 0, sky + 85); g.addColorStop(0, T.haze); g.addColorStop(.5, T.haze + 'e6'); g.addColorStop(1, T.haze + '00'); c.fillStyle = g; c.fillRect(0, 0, W, sky + 85);
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  function tick(now) {
    let t = Math.min(1, (now - t0) / dur), y = 0, sq = 0, tilt = 0;
    if (t < 1) { const e = t * t * (3 - 2 * t); pos = from + (to - from) * e; y = Math.sin(Math.PI * t) * 1.0; sq = t < .12 ? (1 - t / .12) * .6 : -.25 * Math.sin(Math.PI * t); }
    else { pos = to; const l = (now - t0 - dur) / 170; if (l < 1) sq = Math.sin(Math.PI * l) * .9; if (bad > 0) { bad = Math.max(0, 1 - (now - t0 - dur) / 1100); tilt = Math.sin(now / 70) * .16 * bad; } }
    draw(y, sq, tilt);
    raf = t < 1 || bad > 0 || now - t0 - dur < 180 ? requestAnimationFrame(tick) : 0;
  }
  return {
    set(n, es, tg, isErr) {
      const first = !t0; errs = new Set(es); goal = tg;
      if (n === to && !first) { if (!raf) draw(0, 0, 0); return; }
      if (first || still.matches || Math.abs(n - to) > 3) { cancelAnimationFrame(raf); raf = 0; t0 = 1; pos = from = to = n; bad = 0; draw(0, 0, 0); return; }
      from = pos; bad = isErr && n > to ? 1 : 0; to = n; t0 = performance.now(); dur = 430;
      if (!raf) raf = requestAnimationFrame(tick);
    },
    // üstteki yazıların ve alttaki düğmelerin arasına yerleş
    fit(top, bottom) {
      W = cv.clientWidth; H = cv.clientHeight; k = Math.min(3, window.devicePixelRatio || 1); cv.width = W * k; cv.height = H * k;
      const room = H - top - bottom; F = Math.max(250, Math.min(620, 470 * Math.min(W / 390, room / 440))); sky = top;
      CY = top + room * .62 - F * (6.1 * C - 4.6 * S) / (4.6 * C + 6.1 * S); // Maykıl'ın bastığı yer
      if (t0 && !raf) draw(0, 0, 0);
    },
    dark(on) { T = on ? YOL_AKSAM : YOL_GUNDUZ; if (t0 && !raf) draw(0, 0, 0); },
    draw() { if (t0 && !raf) draw(0, 0, 0); }
  };
}
