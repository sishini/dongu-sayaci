// Maykıl'ın yolu: arkadan ve tepeden bakılan yol. Her sayım bir taş, hatalı taşta duba durur.
// yol = Yol(canvas); yol.set(sayı, hatalıNumaralar, hedef, sonuncuHataMı); yol.fit(üstBoşluk, altBoşluk)
const YOL_GUNDUZ = {"h": 0.12, "font": "'Baloo 2', system-ui, sans-serif", "ground": ["#8fd06a", "#86c862"], "road": ["#e9d7a8", "#c9b27a"], "todo": ["#fffaf0", "#cbb98f", "#7a6a45"], "done": ["#3b5bdb", "#24399a", "#dfe6ff"], "ten": ["#ffd23f", "#c99a12", "#4d3900"], "leaf": ["#2f8f4e", "#43ab62"], "shade": "rgba(20,70,30,.25)", "rock": "#b9c2b4", "houses": [["#fff", "#fff4df", "#e2d3b4"], ["#fff", "#ffe3dc", "#dcb8ae"]], "cap": ["#ffd23f", "#d9a50f"], "haze": "#d9f1ff"};
const YOL_AKSAM = { ...YOL_GUNDUZ, "ground": ["#2c5b4a", "#285343"], "road": ["#8d8266", "#6d6449"], "todo": ["#d9d2bf", "#968c70", "#4d432c"], "done": ["#5d7cf0", "#34499f", "#ffffff"], "leaf": ["#1c4a38", "#275f47"], "shade": "rgba(0,0,0,.28)", "rock": "#6f7f78", "houses": [["#cfc9ba", "#bfb7a4", "#8f8875"], ["#cfc9ba", "#c2a79f", "#94796f"]], "haze": "#16243a", "dim": 0.3 };
function Yol(cv) {
  let T = YOL_GUNDUZ;
  let c = cv.getContext('2d');
  let W = 390, H = 844, k = 1, F = 470, CY = 300, sky = 165, floor = 600;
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
  // Yol kenarındaki arabalar (modelleri arabalar.js'te). Işık soldan, yukarıdan ve önden gelir.
  const rgb = {}, tone = (h, m) => { const q = rgb[h] || (rgb[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), d = T.dim || 0, n = [22, 36, 58]; return 'rgb(' + q.map((v, i) => Math.round(Math.min(255, v * m) * (1 - d) + n[i] * d)) + ')'; };
  function paintCar(kind, x, z, yaw, K = .74) {
    const sn = Math.sin(yaw), cs = Math.cos(yaw), at = v => P(x + (v[0] * cs + v[2] * sn) * K, v[1] * K, z + (v[0] * sn - v[2] * cs) * K);
    const base = P(x, 0, z), u = base[2]; if (base[0] < -u * 1.7 || base[0] > W + u * 1.7 || base[1] < sky * .72 || base[1] - u * 2.4 > floor) return false;
    poly([[-1.05, 2.25], [1.05, 2.25], [1.05, -2.25], [-1.05, -2.25]].map(([a, l]) => at([a, 0, l])), T.shade);
    c.lineJoin = 'round'; c.lineCap = 'round';
    // görünen yüzleri seç, aynı renkte art arda gelenleri tek seferde boya
    const seen = [];
    for (const o of Araba(kind)) {
      if (o.min && u < o.min) continue;
      const q = o.p.map(at);
      if (o.w) { seen.push({ q, f: tone(o.f, 1), w: o.w * K * u }); continue; }
      let A = 0; for (let i = 0; i < q.length; i++) { const n = q[(i + 1) % q.length]; A += q[i][0] * n[1] - n[0] * q[i][1]; } if (A >= 0) continue;
      let f; if (o.lamp && T.dim) f = '#ffe9a0'; else if (o.n) { const nx = o.n[0] * cs + o.n[2] * sn, nz = o.n[2] * cs - o.n[0] * sn, d = Math.max(0, -nx * .3 + o.n[1] * .72 + nz * .5); f = tone(o.f, .74 + Math.round(d * 24) / 24 * .34); } else f = tone(o.f, 1);
      seen.push({ q, f, body: o.n && o.f });
    }
    const trace = q => { q.forEach((v, i) => i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])); };
    for (let i = 0; i < seen.length;) {
      const o = seen[i]; c.beginPath();
      if (o.w) { trace(o.q); c.strokeStyle = o.f; c.lineWidth = o.w; c.stroke(); i++; continue; }
      if (o.body && (!i || seen[i - 1].body !== o.body)) { for (let j = i; j < seen.length && seen[j].body === o.body; j++) { trace(seen[j].q); c.closePath(); } c.fillStyle = tone(o.body, .95); c.fill(); c.beginPath(); } // astar: yüzlerin arasından arka plan sızmasın
      for (; i < seen.length && seen[i].f === o.f && !seen[i].w && seen[i].body === o.body; i++) { trace(seen[i].q); c.closePath(); }
      c.fillStyle = o.f; c.fill();
    }
    return true;
  }
  // her on taşta bir solda, bir sağda; model her onlukta yer değiştirir
  const carAt = (i, s) => { const m = ((i % 10) + 10) % 10; return m === (s < 0 ? 3 : 6) && i > 0 ? (Math.floor(i / 10) % 2 ? s > 0 : s < 0) ? 'van' : 'suv' : ''; };
  // Araba çizimi ağır olduğu için her taştan görünüşü bir kez resme çizilir; zıplarken iki komşu resim arasında geçilir.
  const pics = new Map();
  const camAt = p => { const i = Math.floor(p), f = p - i, sm = j => (px(j - 1) + px(j) * 2 + px(j + 1)) / 4; return { x: (sm(i) * (1 - f) + sm(i + 1) * f) * .75, z: p * G }; };
  const spot = (i, s) => { const near = [px(i - 1), px(i), px(i + 1)]; return s < 0 ? Math.min(...near) - 2.3 : Math.max(...near) + 2.3; };
  function pic(i, s, p) {
    const key = i + '|' + s + '|' + p; if (pics.has(key)) return pics.get(key);
    const cam0 = cam, c0 = c, x = spot(i, s), z = i * G; cam = camAt(p); const b = P(x, 0, z), u = b[2];
    const X = Math.floor((b[0] - u * 2.1) * k), Y = Math.floor((b[1] - u * 2.2) * k), im = document.createElement('canvas'); im.width = Math.ceil(u * 4.2 * k); im.height = Math.ceil(u * 4.4 * k);
    c = im.getContext('2d'); c.setTransform(k, 0, 0, k, -X, -Y); const ok = paintCar(carAt(i, s), x, z, s * .42); cam = cam0; c = c0;
    const o = ok ? { im, u, dx: X / k - b[0], dy: Y / k - b[1] } : null; if (pics.size > 40) pics.delete(pics.keys().next().value); pics.set(key, o); return o;
  }
  function car(i, s) {
    const j = Math.floor(pos), f = pos - j, b = P(spot(i, s), 0, i * G), put = (o, a) => { if (!o) return; const q = b[2] / o.u; c.globalAlpha = a; c.drawImage(o.im, b[0] + o.dx * q, b[1] + o.dy * q, o.im.width / k * q, o.im.height / k * q); c.globalAlpha = 1; };
    const A = pic(i, s, j), B = f > .001 ? pic(i, s, j + 1) : null; put(A || B, 1); if (A && B) put(B, f);
  }
  // sıradaki taşın resimlerini boş vakitte hazırla ki basınca takılmasın
  let wt = 0; const warm = () => { clearTimeout(wt); wt = setTimeout(() => { const p = to + 1, q = []; for (let i = p - 6; i < p + 26; i++) for (const s of [-1, 1]) if (carAt(i, s)) q.push([i, s]); const step = () => { const v = q.pop(); if (!v || raf) return; pic(...v, p); wt = setTimeout(step, 0); }; step(); }, 60); };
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
    cam = camAt(pos); const a = Math.max(0, Math.floor(pos) - 6), b = Math.floor(pos) + 26;
    for (let i = b; i >= Math.floor(pos) - 7; i--) if (((i % 4) + 4) % 4 < 2) { poly([P(cam.x - 14, 0, i * G), P(cam.x + 14, 0, i * G), P(cam.x + 14, 0, i * G + G), P(cam.x - 14, 0, i * G + G)], T.ground[1]); }
    for (const [w, f] of [[1.35, T.road[1]], [1.17, T.road[0]]]) { const L = [], R = []; for (let i = Math.floor(pos) - 7; i <= b; i += .5) { const x = px(i), z = i * G; L.push(P(x - w, 0, z)); R.unshift(P(x + w, 0, z)); } poly(L.concat(R), f); }
    const cur = Math.round(to), I = Math.floor(pos + .35);
    for (let i = b; i >= Math.floor(pos) - 6; i--) {
      for (const s of [-1, 1]) { const r = rnd(i * 9.1 + s), x = px(i) + s * (2.6 + r * 1.2), z = i * G + .3; if (i % 10 === 0) { if (s > 0 && i > 0 && i !== goal) { sign(px(i) + 1.75, z, i); } continue; }
        const kind = carAt(i, s);
        if (kind) car(i, s);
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
    raf = t < 1 || bad > 0 || now - t0 - dur < 180 ? requestAnimationFrame(tick) : 0; if (!raf) warm();
  }
  return {
    set(n, es, tg, isErr) {
      const first = !t0; errs = new Set(es); goal = tg;
      if (n === to && !first) { if (!raf) draw(0, 0, 0); return; }
      if (first || still.matches || Math.abs(n - to) > 3) { cancelAnimationFrame(raf); raf = 0; t0 = 1; pos = from = to = n; bad = 0; draw(0, 0, 0); if (!still.matches) warm(); return; }
      from = pos; bad = isErr && n > to ? 1 : 0; to = n; t0 = performance.now(); dur = 430;
      if (!raf) raf = requestAnimationFrame(tick);
    },
    // üstteki yazıların ve alttaki düğmelerin arasına yerleş
    fit(top, bottom) {
      W = cv.clientWidth; H = cv.clientHeight; k = Math.min(2, window.devicePixelRatio || 1); cv.width = W * k; cv.height = H * k; pics.clear();
      const room = H - top - bottom; F = Math.max(250, Math.min(620, 470 * Math.min(W / 390, room / 440))); sky = top; floor = H - bottom;
      CY = top + room * .62 - F * (6.1 * C - 4.6 * S) / (4.6 * C + 6.1 * S); // Maykıl'ın bastığı yer
      if (t0 && !raf) draw(0, 0, 0);
    },
    dark(on) { T = on ? YOL_AKSAM : YOL_GUNDUZ; pics.clear(); if (t0 && !raf) draw(0, 0, 0); },
    draw() { if (t0 && !raf) draw(0, 0, 0); }
  };
}
