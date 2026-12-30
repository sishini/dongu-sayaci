// Yol kenarındaki arabaların modeli: beyaz van ve mavi suv. Marka, logo ve plaka yazısı yok.
// Köşeler metre cinsinden [en, yükseklik, boy]; burun +boy yönünde. Araba(kind) sırayla çizilecek yüzeyleri verir:
// { p: köşeler, f: renk, n: ışık alan yüzeyin yönü (yoksa düz renk), w: çizgi kalınlığı (varsa çizgi), lamp: far }
const Araba = (() => {
  const mk = {};
  // Gövde, yükseklik katmanlarından oluşur. Katman: y, ön uç f, arka uç b, yarım en w, ön köşe yuvarlağı r, köşe sertliği p
  const lay = (L, y) => { let i = 0; while (i < L.length - 2 && y > L[i + 1][0]) i++; const A = L[i], B = L[i + 1], t = Math.max(0, Math.min(1, (y - A[0]) / (B[0] - A[0]))); return A.map((v, k) => v + (B[k] - v) * t); };
  const onF = (L, a, y) => { const [, f, , w, r, p] = lay(L, y), u = Math.min(1, Math.abs(a) / w); return f - r * (1 - Math.pow(1 - Math.pow(u, p), 1 / p)); };
  const onS = (L, l, y) => { const [, f, , w, r, p] = lay(L, y), t = Math.min(.72, (l - f + r) / r); return t <= 0 ? w : w * Math.pow(Math.max(0, 1 - Math.pow(t, p)), 1 / p); };
  function build(o) {
    const F = [], nrm = (A, B, C) => { const u = B.map((v, i) => v - A[i]), v = C.map((q, i) => q - A[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = Math.hypot(...n) || 1; return n.map(q => q / m); };
    const quad = (A, B, C, D, f) => { let n = nrm(A, B, D); if (!isFinite(n[0]) || Math.hypot(...n) < .5) n = nrm(B, C, D); F.push({ p: [A, B, C, D], f, n }); };
    const ring = q => { const [y, f, b, w, r, p] = q, R = []; for (let i = 0; i <= 8; i++) { const t = i / 8 * Math.PI / 2, u = Math.pow(Math.sin(t), 2 / p), v = Math.pow(Math.cos(t), 2 / p); R.push([w * u, y, f - r + r * v]); } R.push([w, y, 0]); for (let i = 0; i <= 4; i++) { const t = i / 4 * Math.PI / 2; R.push([w - .12 + .12 * Math.cos(t), y, b + .12 - .12 * Math.sin(t)]); } const M = R.slice(1).reverse().map(([a, h, l]) => [-a, h, l]); return [...M, ...R]; };
    const G = { F, quad,
      shell(L, f) { for (let i = 0; i < L.length - 1; i++) { const A = ring(L[i]), B = ring(L[i + 1]); for (let j = 0; j < A.length - 1; j++) quad(A[j], A[j + 1], B[j + 1], B[j], typeof f === 'function' ? f(L[i][0]) : f); } },
      cap(L, h, f) { const q = L[L.length - 1], A = ring(q), n = A.length; const B = A.map(([a, , l]) => [a * .9, h, (l - (q[1] + q[2]) / 2) * .97 + (q[1] + q[2]) / 2]); for (let j = 0; j < n - 1; j++) quad(A[j], A[j + 1], B[j + 1], B[j], f); F.push({ p: B, f, n: [0, 1, 0] }); },
      // önden bakılan (en, yükseklik) parçaları; m: aynalı ikizi de var
      front(L, pts, f, x = {}) { const d = dense(pts).map(([a, y]) => [a, y, onF(L, a, y) + (x.o || .008)]); F.push({ p: d, f, ...x }); if (x.m) F.push({ p: d.map(([a, y, l]) => [-a, y, l]).reverse(), f, ...x }); },
      // yandan bakılan (boy, yükseklik) parçaları, iki yana birden
      side(L, pts, f, x = {}) { const d = dense(pts).map(([l, y]) => { const q = lay(L, y); return [Math.min(l, q[1] - q[4] * .7), y]; }).map(([l, y]) => [onS(L, l, y) + (x.o || .008), y, l]); F.push({ p: d, f, ...x }); F.push({ p: d.map(([a, y, l]) => [-a, y, l]).reverse(), f, ...x }); },
      hood(L, y0, cow, crown, wc, f) { const N = 6, M = 10, g = []; const w0 = lay(L, y0)[3] * .985; for (let i = 0; i <= N; i++) { const s = i / N, R = []; for (let j = 0; j <= M; j++) { const e = -1 + 2 * j / M, a0 = e * w0, l0 = onF(L, a0, y0), a = e * (w0 + (wc - w0) * s), l = l0 + (cow[1] - .1 * e * e - l0) * s; R.push([a, y0 + (cow[0] - y0) * Math.pow(s, .8) + crown * Math.sin(Math.PI * Math.min(1, s * .9 + .1)) * (1 - e ** 4), l]); } g.push(R); }
        for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) quad(g[i][j], g[i][j + 1], g[i + 1][j + 1], g[i + 1][j], f);
        for (let j = 0; j < M; j++) { const lo = v => [v[0] * 1.012, y0 - .06, onF(L, v[0], y0 - .06)]; quad(lo(g[0][j]), lo(g[0][j + 1]), g[0][j + 1], g[0][j], f); }
        for (let i = 0; i < N; i++) for (const e of [M, 0]) { const A = g[i][e], B = g[i + 1][e], lo = v => { const s = Math.sign(v[0]); return [s * onS(L, v[2], y0), y0 - .01, v[2]]; }; e ? quad(lo(A), lo(B), B, A, f) : quad(lo(B), lo(A), A, B, f); }
        return (e, s) => { const i = Math.min(N - 1, Math.floor(s * N)), t = s * N - i, j = Math.min(M - 1, Math.floor((e + 1) / 2 * M)), q = (e + 1) / 2 * M - j, at = (r, k) => g[r][k].map((v, n) => v + (g[r][k + 1][n] - v) * q); const A = at(i, j), B = at(i + 1, j); return A.map((v, n) => v + (B[n] - v) * t + (n === 1 ? .008 : 0)); }; },
      disc(w, l, y, r, f, a0 = 0, a1 = Math.PI * 2, x = {}) { const p = Array.from({ length: 21 }, (_, i) => { const t = a0 + (a1 - a0) * i / 20; return [w, y + Math.sin(t) * r, l + Math.cos(t) * r]; }); F.push({ p: p.slice().reverse(), f, ...x }); F.push({ p: p.map(([a, h, q]) => [-a, h, q]), f, ...x }); },
      block(a, y, l, s, f) { const [A, H, D] = s, v = (i, j, k) => [a + i * A, y + j * H, l + k * D]; quad(v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1), f); quad(v(1, -1, 1), v(1, -1, -1), v(1, 1, -1), v(1, 1, 1), f); quad(v(-1, -1, -1), v(-1, -1, 1), v(-1, 1, 1), v(-1, 1, -1), f); quad(v(-1, 1, 1), v(1, 1, 1), v(1, 1, -1), v(-1, 1, -1), f); }
    };
    o(G);
    // uzaktaki küçük arabada görünmeyecek ayrıntıları işaretle: min = çizilmeye başladığı ölçek (px/metre)
    for (const f of F) if (!f.n && !f.w) { const d = [0, 1, 2].map(k => Math.max(...f.p.map(v => v[k])) - Math.min(...f.p.map(v => v[k]))).sort((a, b) => b - a); if (d[1] < .13) f.min = Math.min(38, 1.1 / Math.max(d[1], .02)); }
    return F;
  }
  const dense = p => { const o = []; p.forEach((A, i) => { const B = p[(i + 1) % p.length], n = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / .14)); for (let k = 0; k < n; k++) o.push([A[0] + (B[0] - A[0]) * k / n, A[1] + (B[1] - A[1]) * k / n]); }); return o; };
  const box = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];            // önden: sol-alt, sağ-alt, sağ-üst, sol-üst
  const sbox = (f, b, c, d) => [[f, c], [b, c], [b, d], [f, d]];           // yandan: ön-alt, arka-alt, arka-üst, ön-üst

  mk.van = G => {
    const W = '#f7f8f8', K = '#24272b', GL = '#27323a', SEAM = '#a9afb4';
    const L = [[.2, 2.0, -2.05, .79, .42, 2.5], [.3, 2.1, -2.11, .84, .46, 2.5], [.5, 2.13, -2.12, .86, .48, 2.5], [.6, 2.1, -2.12, .86, .48, 2.5], [.8, 2.02, -2.11, .86, .48, 2.4], [.94, 1.93, -2.1, .857, .48, 2.3], [1.02, 1.8, -2.09, .85, .44, 2.2]];
    const Cb = [[1.02, 1.12, -2.09, .85, .2, 2], [1.2, 1.02, -2.08, .84, .26, 2], [1.66, .3, -2.03, .72, .24, 2], [1.75, .1, -1.99, .66, .22, 2], [1.79, -.06, -1.93, .56, .2, 2]];
    G.shell(L, W);
    // yan: arka çamurluk çizgisi, kapı aralıkları, siyah şerit, kollar
    for (const l of [.98, .02, -.86]) G.side(L, sbox(l + .008, l - .008, .3, 1.02), SEAM);
    G.side(L, sbox(.86, -.84, .5, .6), K, { o: .02 }); G.side(L, sbox(-1.66, -2.0, .5, .6), K, { o: .02 });
    for (const l of [.16, -.13]) G.side(L, [[l + .1, .86], [l - .1, .86], [l - .1, .925], [l + .1, .925]], K, { o: .02 });
    G.side(L, sbox(.9, -.88, .2, .27), '#5d646a');
    for (const l of [1.33, -1.27]) { G.disc(.862, l, .36, .425, '#d3d7da', -.3, Math.PI + .3); G.disc(.866, l, .35, .385, '#15171a', -.3, Math.PI + .3); G.disc(.87, l, .31, .315, '#1f2226'); G.disc(.878, l, .31, .225, '#c6cbd0'); for (let i = 0; i < 9; i++) { const t = i / 9 * 6.283; G.disc(.882, l + Math.cos(t) * .145, .31 + Math.sin(t) * .145, .034, '#565d64'); } G.disc(.884, l, .31, .055, '#e9ecee'); G.disc(.886, l, .31, .025, '#8d949a'); }
    // tampon: iki yanda siyah köşeler, ortada gövde rengi peteğin altında siyah ağız
    G.front(L, [[.44, .25], [.84, .3], [.853, .52], [.82, .62], [.46, .6], [.4, .46]], K, { m: 1, o: .022 });
    G.front(L, [[-.42, .235], [.42, .235], [.38, .34], [-.38, .34]], K); G.front(L, box(-.3, .3, .27, .283), '#4a5056', { o: .014 });
    G.front(L, [[.52, .33], [.68, .345], [.68, .42], [.52, .41]], '#dfe5e8', { m: 1, o: .03, lamp: 1 });
    G.front(L, box(-.27, .27, .375, .475), '#ffffff', { o: .026 }); G.front(L, box(-.285, .285, .362, .375), '#8b9298', { o: .024 });
    for (const y of [.52, .565, .61]) G.front(L, [[-.36 - (y - .5) * .3, y], [.36 + (y - .5) * .3, y], [.37 + (y - .5) * .3, y + .02], [-.37 - (y - .5) * .3, y + .02]], '#b7bdc2');
    // ızgara: krom çerçeveli siyah, yuvarlak köşeli
    const gr = (e, y0, y1) => [[-.31 - e, y0 + .05], [-.25, y0], [.25, y0], [.31 + e, y0 + .05], [.36 + e, y1 - .03], [.3 + e, y1], [-.3 - e, y1], [-.36 - e, y1 - .03]];
    G.front(L, gr(.02, .665, .885), '#c9ced2', { o: .014 }); G.front(L, gr(0, .682, .868), '#1b1e21', { o: .02 });
    for (const y of [.725, .765, .805]) G.front(L, box(-.3, .3, y, y + .009), '#596067', { o: .026 }); G.front(L, box(-.34, .34, .835, .848), '#aeb4b9', { o: .027 });
    // farlar: dışa doğru yükselen iri damla, içinde iki yuvarlak
    const hl = [[.42, .66], [.62, .635], [.8, .665], [.845, .76], [.835, .9], [.76, .935], [.56, .9], [.43, .83]];
    G.front(L, hl, '#7c868d', { m: 1, o: .016 }); G.front(L, hl.map(([a, y]) => [.638 + (a - .638) * .92, .785 + (y - .785) * .9]), '#e4ebee', { m: 1, o: .022, lamp: 1 });
    const circ = (a, y, r) => Array.from({ length: 10 }, (_, i) => [a + Math.cos(i / 10 * 6.283) * r, y + Math.sin(i / 10 * 6.283) * r]);
    for (const [a, y, r] of [[.7, .8, .085], [.53, .765, .065]]) { G.front(L, circ(a, y, r), '#8a959c', { m: 1, o: .028 }); G.front(L, circ(a, y, r * .68), '#fbfdfd', { m: 1, o: .032, lamp: 1 }); }
    G.front(L, [[.76, .68], [.81, .69], [.832, .76], [.79, .76]], '#f0a24a', { m: 1, o: .03 });
    const H = G.hood(L, 1.02, [1.2, 1.08], .05, .8, W);
    for (const e of [-.5, .5]) G.F.push({ p: [[e * .92, .03], [e * 1.02, .4], [e * 1.12, .95]].map(([x, s]) => H(x, s)), f: '#c3c8cc', w: .014 });
    G.F.push({ p: [[-.95, .07], [-.5, .035], [0, .03], [.5, .035], [.95, .07]].map(([x, s]) => H(x, s)), f: SEAM, w: .012 });
    G.shell(Cb, W);
    // ön cam ve silecekler
    G.front(Cb, [[-.77, 1.205], [.77, 1.205], [.645, 1.675], [-.645, 1.675]], K); G.front(Cb, [[-.75, 1.235], [.75, 1.235], [.625, 1.655], [-.625, 1.655]], '#3b4a52', { o: .014 });
    G.front(Cb, [[-.6, 1.24], [-.26, 1.24], [-.12, 1.65], [-.4, 1.65]], '#5a6b74', { o: .018 }); G.front(Cb, box(-.055, .055, 1.6, 1.65), '#20262a', { o: .02 });
    for (const q of [-.66, .02]) G.front(Cb, [[q, 1.215], [q + .56, 1.235], [q + .56, 1.25], [q, 1.235]], '#101214', { o: .03 });
    // yan camlar: ön kapı camı öne doğru iner, sürgülü kapı ve bagaj camı ayrı
    G.side(Cb, [[.88, 1.1], [-.0, 1.1], [-.0, 1.64], [.3, 1.64], [.44, 1.58]], K); G.side(Cb, [[.7, 1.13], [.05, 1.13], [.05, 1.61], [.3, 1.61], [.4, 1.55]], GL, { o: .014 });
    G.side(Cb, [[-.07, 1.1], [-.86, 1.1], [-.86, 1.64], [-.07, 1.64]], K); G.side(Cb, sbox(-.11, -.82, 1.13, 1.61), GL, { o: .014 });
    G.side(Cb, [[-.95, 1.1], [-1.86, 1.1], [-1.82, 1.6], [-1.76, 1.64], [-.95, 1.64]], K); G.side(Cb, [[-.99, 1.13], [-1.8, 1.13], [-1.76, 1.6], [-.99, 1.61]], GL, { o: .014 });
    for (const [x, y] of [[.42, .22], [-.3, -.5], [-1.2, -1.4]]) G.side(Cb, [[x, 1.13], [y, 1.13], [y - .16, 1.6], [x - .16, 1.6]], '#3e4d56', { o: .018 });
    for (const l of [.02, -.9]) G.side(Cb, sbox(l + .02, l - .02, 1.02, 1.66), l > 0 ? K : '#e2e5e7', { o: .02 });
    G.cap(Cb, 1.805, W);
    for (const s of [-1, 1]) { G.F.push({ p: [[s * .6, 1.79, .02], [s * .62, 1.82, -.9], [s * .6, 1.79, -1.8]], f: '#7f868c', w: .045 }); G.F.push({ p: [[s * .6, 1.805, .0], [s * .62, 1.835, -.9], [s * .6, 1.805, -1.78]], f: '#aab0b5', w: .016 }); }
    G.F.push({ p: [[0, 1.8, .06], [0, 2.02, -.1]], f: '#2b2f33', w: .014 });
    for (const s of [-1, 1]) { G.block(s * 1.0, 1.2, .84, [.1, .1, .07], W); G.block(s * .89, 1.13, .84, [.05, .03, .04], K); }
  };

  mk.suv = G => {
    const B = '#8ea4e2', K = '#1f2227', GL = '#252d38', SEAM = '#5668a6';
    const L = [[.24, 2.06, -2.08, .85, .34, 3.2], [.34, 2.16, -2.17, .895, .36, 3.4], [.55, 2.2, -2.2, .905, .36, 3.6], [.72, 2.19, -2.2, .905, .36, 3.6], [.9, 2.15, -2.2, .91, .36, 3.6], [1.0, 2.1, -2.19, .905, .36, 3.4], [1.05, 2.0, -2.17, .885, .34, 3.2]];
    const Cb = [[1.05, 1.12, -2.17, .885, .16, 2.4], [1.17, .98, -2.12, .865, .2, 2.4], [1.52, .28, -1.86, .74, .2, 2.4], [1.58, .08, -1.78, .69, .18, 2.4], [1.61, -.08, -1.72, .6, .16, 2.4]];
    G.shell(L, B);
    // yan: bel çizgisi, kapı aralıkları, siyah etek ve köşeli çamurluk kaplaması
    G.side(L, [[1.7, .9], [-2.0, .93], [-2.0, .955], [1.7, .925]], '#b3c2f2'); G.side(L, [[.86, .5], [-.84, .56], [-.84, .585], [.86, .52]], '#6f84c8');
    G.side(L, sbox(1.9, -2.12, .24, .4), K, { o: .016 }); G.side(L, sbox(.82, -.8, .3, .335), '#7f868f', { o: .022 });
    for (const l of [.94, .0, -.9]) G.side(L, sbox(l + .008, l - .008, .4, 1.05), SEAM);
    for (const l of [.2, -.72]) G.side(L, sbox(l + .1, l - .1, .83, .885), K, { o: .022 });
    for (const l of [1.36, -1.31]) {
      const ar = [[l + .53, .28], [l - .53, .28], [l - .5, .6], [l - .34, .81], [l + .34, .81], [l + .5, .6]]; G.side(L, ar, K, { o: .024 }); G.side(L, ar.map(([a, y]) => [l + (a - l) * .86, .28 + (y - .28) * .9]), '#0e1013', { o: .028 });
      G.disc(.935, l, .37, .37, '#17191d'); G.disc(.945, l, .37, .29, '#2b2f36');
      for (const t of [.785, 2.356, 3.927, 5.498]) for (const s of [-1, 1]) { const at = (r, d) => [l + Math.cos(t) * r - Math.sin(t) * d * s, .37 + Math.sin(t) * r + Math.cos(t) * d * s]; const q = [at(.05, .02), at(.275, .03), at(.25, .115), at(.09, .045)].map(([x, y]) => [.95, y, x]); if (s < 0) q.reverse(); G.F.push({ p: q.slice().reverse(), f: '#d4d9e0' }); G.F.push({ p: q.map(([a, y, x]) => [-a, y, x]), f: '#d4d9e0' }); }
      G.disc(.955, l, .37, .045, '#0e1013');
    }
    // ön: gümüş alt koruma, geniş alt ızgara, plaka boşluğu, ince üst ağız
    G.front(L, [[-.8, .25], [.8, .25], [.84, .33], [-.84, .33]], K); G.front(L, [[-.62, .27], [.62, .27], [.7, .335], [-.7, .335]], '#d2d7dd', { o: .02 }); G.front(L, box(-.36, .36, .262, .29), K, { o: .024 });
    G.front(L, [[-.72, .36], [.72, .36], [.76, .53], [-.76, .53]], K, { o: .012 }); G.front(L, box(-.73, .73, .437, .452), '#c7cdd4', { o: .022 });
    for (let i = -11; i <= 11; i++) G.front(L, box(i * .06 - .012, i * .06 + .012, .375, .515), '#59606a', { o: .018 });
    G.front(L, box(.78, .845, .37, .5), '#c7cdd4', { m: 1, o: .014 });
    G.front(L, box(-.26, .26, .56, .665), '#f3f5f7', { o: .024 }); G.front(L, [[-.6, .7], [.6, .7], [.58, .765], [-.58, .765]], K); for (let i = -9; i <= 9; i++) G.front(L, box(i * .06 - .008, i * .06 + .008, .708, .757), '#6d747d', { o: .016 });
    // siyah ışık bandı: ortada ince çizgiler, uçlarda iki katlı küp farlar
    G.front(L, [[-.89, .815], [.89, .815], [.885, .975], [-.885, .975]], '#121418', { o: .014 });
    for (const [a, y, w] of [[.12, .93, .07], [.24, .9, .09], [.4, .93, .08], [.3, .86, .06], [.14, .865, .07], [.44, .87, .06]]) G.front(L, box(a - w / 2, a + w / 2, y - .008, y + .008), '#eef4fb', { m: 1, o: .022, lamp: 1 });
    for (const [a, y] of [[.555, .925], [.555, .86], [.655, .925], [.655, .86], [.755, .925], [.755, .86]]) { G.front(L, box(a - .042, a + .042, y - .026, y + .026), '#5b6470', { m: 1, o: .022 }); G.front(L, box(a - .032, a + .032, y - .017, y + .017), '#f4f8fd', { m: 1, o: .028, lamp: 1 }); }
    G.front(L, box(.815, .87, .85, .94), '#dfe8f3', { m: 1, o: .024, lamp: 1 });
    const H = G.hood(L, 1.05, [1.17, 1.04], .035, .83, B);
    for (const e of [-.62, .62]) { G.F.push({ p: [[e * .95, .04], [e, .5], [e * 1.06, .97]].map(([x, s]) => H(x, s)), f: '#6f84c8', w: .022 }); G.F.push({ p: [[e * .91, .04], [e * .96, .5], [e * 1.02, .97]].map(([x, s]) => H(x, s)), f: '#bccaf7', w: .018 }); }
    G.F.push({ p: [[-.97, .06], [-.5, .03], [0, .025], [.5, .03], [.97, .06]].map(([x, s]) => H(x, s)), f: SEAM, w: .012 });
    G.shell(Cb, B);
    G.front(Cb, [[-.82, 1.16], [.82, 1.16], [.7, 1.53], [-.7, 1.53]], K); G.front(Cb, [[-.76, 1.19], [.76, 1.19], [.655, 1.505], [-.655, 1.505]], '#333f4b', { o: .014 });
    G.front(Cb, [[-.6, 1.195], [-.24, 1.195], [-.1, 1.5], [-.4, 1.5]], '#536270', { o: .018 }); for (const q of [-.64, .04]) G.front(Cb, [[q, 1.17], [q + .54, 1.19], [q + .54, 1.203], [q, 1.187]], '#0d0f12', { o: .03 });
    // yan camlar siyah çerçeveli tek şerit, arkada koyu dokulu panel
    G.side(Cb, [[1.0, 1.08], [-1.98, 1.1], [-1.74, 1.45], [-1.6, 1.52], [.24, 1.52]], K); G.side(Cb, [[.74, 1.12], [.06, 1.12], [.06, 1.48], [.26, 1.48]], GL, { o: .014 }); G.side(Cb, [[-.04, 1.12], [-.86, 1.12], [-.86, 1.48], [-.04, 1.48]], GL, { o: .014 }); G.side(Cb, [[-.95, 1.12], [-1.28, 1.12], [-1.24, 1.47], [-.95, 1.48]], GL, { o: .014 });
    G.side(Cb, [[-1.36, 1.08], [-2.02, 1.08], [-1.8, 1.42], [-1.36, 1.48]], '#4a5060', { o: .016 }); for (const [l, y] of [[-1.44, 1.16], [-1.58, 1.16], [-1.72, 1.16], [-1.51, 1.25], [-1.65, 1.25], [-1.44, 1.34], [-1.58, 1.34]]) G.side(Cb, sbox(l + .045, l - .045, y, y + .05), '#79818f', { o: .022 });
    for (const [x, y] of [[.44, .24], [-.3, -.5]]) G.side(Cb, [[x, 1.12], [y, 1.12], [y - .14, 1.48], [x - .14, 1.48]], '#3d4957', { o: .018 });
    G.cap(Cb, 1.62, B); G.F.push({ p: [[-.46, 1.63, -.12], [.46, 1.63, -.12], [.46, 1.63, -1.0], [-.46, 1.63, -1.0]], f: GL });
    for (const s of [-1, 1]) { G.F.push({ p: [[s * .66, 1.59, .02], [s * .68, 1.64, -.8], [s * .65, 1.59, -1.66]], f: '#868d97', w: .05 }); G.F.push({ p: [[s * .66, 1.605, .0], [s * .68, 1.655, -.8], [s * .65, 1.605, -1.64]], f: '#dfe3e8', w: .022 }); }
    for (const s of [-1, 1]) { G.block(s * 1.04, 1.16, .74, [.12, .075, .07], '#2a2e34'); G.block(s * .92, 1.1, .74, [.05, .025, .035], K); }
  };
  const memo = {};
  return kind => memo[kind] || (memo[kind] = build(mk[kind]));
})();
