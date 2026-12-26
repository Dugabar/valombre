// Peinture du sol : bords naturels, rives, textures nuancées. Un bloc de 8 x 8 cases à la fois.
(function (V) {
  const { T, C, O, hash, bruit } = V, B = 8, S = B * T;
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
  const P = {}; // nuances du sombre au clair
  const pal = (c, ...l) => { P[c] = l.map(rgb); };
  pal(0, '#1f5d86', '#256b95', '#2c779f', '#337fa6'); pal(1, '#338bad', '#3c98b8', '#47a5c1', '#55b1c9'); pal(2, '#dcc98c', '#e6d69c', '#eee1ab', '#f5ebbd');
  pal(3, '#66a54b', '#71b152', '#7ebc59', '#8dc763'); pal(4, '#47843f', '#518f46', '#5c9b4c', '#69a754'); pal(5, '#bf9c64', '#cbaa70', '#d6b87e', '#e0c58e');
  pal(7, '#8d877f', '#99938a', '#a59f96', '#b2aca2'); pal(8, '#557a4c', '#5f8553', '#6a905b', '#779b64'); pal(13, '#b8ac94', '#c6bba4', '#d2c8b2', '#ddd4c0'); pal(17, '#8f877b', '#a29a8c', '#b4ab9c', '#c4bcad');
  pal(15, '#4a4450', '#544d5a', '#5e5764', '#69616e'); pal(16, '#c23b1c', '#e0561f', '#f27a2c', '#ffa941');
  pal(18, '#c3d3e4', '#d8e4ef', '#e8f0f7', '#f7fbff'); pal(19, '#3f3a40', '#4a444a', '#565056', '#655d61');
  const GLACE = ['#a9d3e4', '#bfe1ee', '#d2edf6', '#e8f8fd'].map(rgb), FENTE = rgb('#8fbfd4');
  const RIVE = rgb('#7a5a3c'), RIVE2 = rgb('#5b412d'), ECUME = rgb('#d9f2f2'), OMBRE = rgb('#3c7a3c');
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // Sol visible sous les cases à relief
  const mou = (esp, m, x, y) => { const c = esp.c(m, x, y); if (c === C.FALAISE) return 7; if (c === C.ROC) return 15; if (c !== C.PONT) return c; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = esp.c(m, x + a, y + b); if (n === 0 || n === 1 || n === 16) return n; } return V.sous(m) ? 15 : { neige: 18, desert: 2, volcan: 19 }[V.biome(m)] || 3; };

  V.solide = (esp, m, x, y) => { const c = esp.c(m, x, y); return c === C.ROC || c === C.FALAISE || V.sous(m) && V.MINERAIS.has(esp.o(m, x, y)); };
  V.expose = (esp, m, x, y) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!V.solide(esp, m, x + a, y + b)) return true; return false; };

  V.peindreBloc = function (esp, m, bx, by) {
    const cv = V.toile(S, S), g = cv.getContext('2d'), X0 = bx * B, Y0 = by * B;
    if (V.interieur(m)) { for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) V.peindreCase(g, esp, m, X0 + x, Y0 + y, x * T, y * T); if (V.chez(m)) for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) if (esp.c(m, X0 + x, Y0 + y) === C.DALLE && !esp.o(m, X0 + x, Y0 + y)) g.drawImage(V.S.blocs[4], x * T, y * T); if (m > 1000) { g.globalCompositeOperation = 'multiply'; g.fillStyle = V.chez(m) ? '#ffe6c4' : V.tour(m) ? '#c4b6ec' : V.epreuve(m) ? V.EPREUVES[V.eprDe(m)].teinte : V.DONJONS[m].teinte; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'source-over'; } return cv; }
    // 1. Type de sol de chaque pixel, avec une marge de 6 pixels au-dessus et 1 autour
    const M = 6, W = S + M * 2, t = new Uint8Array(W * W), n = B + 4, cases = new Uint8Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) cases[y * n + x] = mou(esp, m, X0 + x - 2, Y0 + y - 2);
    const poids = new Float32Array(24);
    for (let py = 0; py < W; py++) for (let px = 0; px < W; px++) {
      const gx = px - M, gy = py - M; let fx = gx / T + 1.5, fy = gy / T + 1.5, ix = Math.floor(fx), iy = Math.floor(fy), k = iy * n + ix, a = cases[k], b = cases[k + 1], c = cases[k + n], d = cases[k + n + 1];
      if (a === b && a === c && a === d) { t[py * W + px] = a; continue; }
      const wx = X0 * T + gx, wy = Y0 * T + gy; fx += (bruit(wx / 7, wy / 7, 301) - .5) * .5; fy += (bruit(wx / 7, wy / 7, 302) - .5) * .5; ix = Math.max(0, Math.min(n - 2, Math.floor(fx))); iy = Math.max(0, Math.min(n - 2, Math.floor(fy))); k = iy * n + ix; a = cases[k]; b = cases[k + 1]; c = cases[k + n]; d = cases[k + n + 1];
      const u = fx - ix, v = fy - iy; poids[a] = poids[b] = poids[c] = poids[d] = 0; poids[a] += (1 - u) * (1 - v); poids[b] += u * (1 - v); poids[c] += (1 - u) * v; poids[d] += u * v;
      let r = a; if (poids[b] > poids[r]) r = b; if (poids[c] > poids[r]) r = c; if (poids[d] > poids[r]) r = d; t[py * W + px] = r;
    }
    // 2. Couleur
    const gel = esp.gel.has(m), glace = (wx, wy, c) => c === 1 && !V.pleinSite(m, Math.floor(wx / T), Math.floor(wy / T));
    const sais = !V.sombre(m) && !V.sous(m) && ['royaume', 'plaine', 'foret', 'marais', 'monts'].includes(V.biome(m)) && V.SAISON_SOL[V.saisonVue];
    const im = g.createImageData(S, S), D = im.data, eau = c => c === 0 || c === 1, vert = c => c === 3 || c === 4 || c === 8;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = (y + M) * W + x + M, c = t[i], wx = X0 * T + x, wy = Y0 * T + y, q = P[c] || P[3]; let col;
      let s = bruit(wx / 46, wy / 46, 310 + (c === 0 || c === 1 ? 5 : 0)) * 2.6 + bruit(wx / 9, wy / 9, 311) * 1.1 - .45;
      const h0 = t[i - W], g0 = t[i - 1], d0 = t[i + 1], b0 = t[i + W];
      if (gel && glace(wx, wy, c)) {   // lac pris par le froid
        s = bruit(wx / 26, wy / 11, 312) * 3.2 + (hash(wx >> 2, wy, 341) > .985 ? 1.5 : 0); if (Math.abs(bruit(wx / 24, wy / 24, 342) - .5) < .007) col = FENTE; else if (!eau(h0) || !eau(g0) || !eau(d0) || !eau(b0)) col = GLACE[3]; else if (!eau(t[i - W * 2])) col = GLACE[0];
        if (!col) col = GLACE[Math.max(0, Math.min(3, Math.floor(s)))];
      } else if (eau(c)) {
        let k = 0; for (let j = 1; j <= 5; j++) if (!eau(t[i - W * j])) { k = j; break; }
        const terre = k ? t[i - W * k] : 0; s = bruit(wx / 30, wy / 14, 312) * 3.4;
        if (k && terre !== 2 && k <= 3) col = k === 1 ? RIVE : RIVE2; else if (k && (k === 4 || terre === 2 && k <= 1) || !eau(g0) || !eau(d0) || !eau(b0)) col = ECUME; else if (k === 5) s = 0;
      } else if (c === 16) { s = bruit(wx / 8, wy / 6, 313) * 3.9; if (h0 !== 16 || g0 !== 16) col = rgb('#3a1a18'); }
      else if (vert(c)) {
        const r = hash(wx, wy, 320); if (r < .02) s += 1.3; else if (hash(wx, wy + 1, 320) < .02) s -= 1.2; if (!vert(b0)) s = -1; if (c === 8 && bruit(wx / 7, wy / 5, 321) > .74) col = P[1][bruit(wx / 7, wy / 5, 321) > .8 ? 1 : 0];
        if (!vert(b0) && !eau(b0)) col = OMBRE;
      } else if (c === 13 || c === 17) {
        const l = c === 13 ? 4 : 5, rg = Math.floor(wy / l), dx = wx + (rg & 1) * 4 + Math.floor(hash(rg, 0, 330) * 3), cx = Math.floor(dx / 8), jx = ((dx % 8) + 8) % 8, jy = wy - rg * l; s = 1.2 + hash(cx, rg, 331) * 1.9; if (jy === l - 1 || jx === 7) s = 0; else if (jy === 0) s += .8; if (vert(h0)) s = 0;
      } else { const r = hash(wx >> 1, wy >> 1, 340); if (r < .035) s += 1.4; else if (r > .97) s -= 1.4; if (vert(h0) || vert(t[i - W * 2])) s -= 1.3; }
      if (!col) { s += (BAY[(wy & 3) * 4 + (wx & 3)] / 16 - .5) * .55; col = q[Math.max(0, Math.min(3, Math.floor(s)))]; }
      if (sais && vert(c)) { const f = sais[3] * (.75 + bruit(wx / 13, wy / 13, 345) * .5); col = [col[0] + (sais[0] - col[0]) * f, col[1] + (sais[1] - col[1]) * f, col[2] + (sais[2] - col[2]) * f]; }
      const o = (y * S + x) * 4; D[o] = col[0]; D[o + 1] = col[1]; D[o + 2] = col[2]; D[o + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    // 3. Relief et constructions au sol
    for (let y = 0; y < B; y++) for (let x = 0; x < B; x++) {
      const wx = X0 + x, wy = Y0 + y, px = x * T, py = y * T, c = esp.c(m, wx, wy);
      if (c === C.PONT) { g.drawImage(V.S.blocs[4], px, py); g.fillStyle = '#5a3a24'; if (esp.c(m, wx, wy + 1) !== C.PONT) g.fillRect(px, py + 14, 16, 2); if (esp.c(m, wx, wy - 1) !== C.PONT) g.fillRect(px, py, 16, 1); }
      else if (V.solide(esp, m, wx, wy)) roche(g, esp, m, wx, wy, px, py);
    }
    if (V.sombre(m)) { g.globalCompositeOperation = 'multiply'; g.fillStyle = '#9a86cc'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'source-over'; }
    return V.lisser(cv, 1, true);
  };
  const TEINTES = { feu: ['#2a2024', '#43353a', '#574549', '#6a565a', '#83696a'], froid: ['#4b566a', '#6d7c92', '#8a9ab0', '#b4c3d4', '#eef5fb'], sable: ['#6e4f35', '#94704b', '#b28a5e', '#c9a374', '#e2c190'], 0: ['#4b4654', '#6b6474', '#837b8a', '#9a92a0', '#b6aebb'], 2: ['#2b2732', '#4a4351', '#5f5667', '#756a7c', '#90839a'] };
  // Les bords des falaises ondulent et leurs angles sont arrondis : on découpe la case avant de peindre la roche
  function roche(g, esp, m, x, y, px, py) {
    const vide = (a, b) => !V.solide(esp, m, x + a, y + b), n = vide(0, -1), s = vide(0, 1), o = vide(-1, 0), e = vide(1, 0);
    if (!(n || s || o || e)) return paroi(g, esp, m, x, y, px, py);
    // Le creux en un point du bord ne dépend que de ce point : les cases voisines se raccordent
    const w = (a, b, k) => hash(x * 2 + a, y * 2 + b, 360 + k) * 3.4, G = b => o ? w(0, b, 1) : 0, D = b => 16 - (e ? w(2, b, 1) : 0), H = a => n ? w(a, 0, 2) : 0, r = 6;
    const P = [[G(1), 8], [G(0), n && o ? r + H(0) : n ? H(0) : 0], [n && o ? r + G(0) : o ? G(0) : 0, H(0)], [8, H(1)], [n && e ? D(0) - r : D(0), H(2)], [D(0), n && e ? r + H(2) : n ? H(2) : 0], [D(1), 8], [D(2), s && e ? 12 : 16], [s && e ? D(2) - 4 : D(2), 16], [8, 16], [s && o ? G(2) + 4 : G(2), 16], [G(2), s && o ? 12 : 16]];
    g.save(); g.beginPath(); P.forEach(([a, b], i) => i ? g.lineTo(px + a, py + b) : g.moveTo(px + a, py + b)); g.closePath(); g.clip(); paroi(g, esp, m, x, y, px, py); g.restore();
  }
  function paroi(g, esp, m, x, y, px, py) {
    const sous = V.sous(m), q = TEINTES[sous ? 2 : { volcan: 'feu', neige: 'froid', desert: 'sable' }[V.biome(m)] || 0], R = (c, a, b, l = 1, h = 1) => { g.fillStyle = c; g.fillRect(px + a, py + b, l, h); }, r = n => hash(x * 5 + n, y * 11 + n * 7, 350), plein = (a, b) => V.solide(esp, m, x + a, y + b);
    if (!V.expose(esp, m, x, y)) { R(sous ? '#17141c' : q[3], 0, 0, 16, 16); if (!sous) for (let i = 0; i < 6; i++) R(q[i & 1 ? 2 : 4], Math.floor(r(i) * 13), Math.floor(r(i + 9) * 14), 3, 1); return; }
    const h = plein(0, -1), b = plein(0, 1), g0 = plein(-1, 0), d = plein(1, 0), face = b ? 16 : 6;
    R(q[3], 0, 0, 16, face); for (let i = 0; i < 6; i++) { const yy = Math.floor(r(i + 6) * (face - 1)); R(q[i & 1 ? 2 : 4], Math.floor(r(i) * 13), yy, 3, 1); }
    if (!b) {   // paroi : le sommet, puis des strates éclairées
      R(q[4], 0, 5, 16, 1); R(q[2], 0, 6, 16, 10); for (let i = 0; i < 4; i++) { const a = i * 4 + Math.floor(r(i + 20) * 2), k = 5 + Math.floor(r(i + 24) * 5); R(q[1], a, 7, 1, k); R(q[3], a + 1, 7, 2, k - 2); } R(q[1], 0, 13, 16, 2); R(q[0], 0, 15, 16, 1); for (let i = 0; i < 3; i++) R(q[1], Math.floor(r(i + 30) * 14), 9 + i * 2, 3, 1);
    }
    if (!h) { R(q[4], 0, 0, 16, 1); R(q[2], 0, 1, 16, 1); } if (!g0) R(q[4], 0, 1, 1, face); if (!d) R(q[1], 15, 0, 1, 16);
    if (!sous && q === TEINTES[0] && r(40) < .3) { R('#5c9b4c', 2 + Math.floor(r(41) * 8), 1, 5, 2); R('#7ebc59', 3 + Math.floor(r(41) * 8), 1, 2, 1); }
    const o = sous ? esp.o(m, x, y) : 0; if (o) { const [a, c] = { [O.CHARBON]: ['#15171e', '#4c5364'], [O.FILON]: ['#c06f34', '#ffbe80'], [O.OR]: ['#e0a11d', '#ffe88f'], [O.DIAMANT]: ['#35bcd4', '#e0fcff'] }[o]; for (const [u, v] of [[2, 3], [8, 2], [11, 8], [5, 9], [2, 12], [10, 12]]) { R(a, u, v, 4, 3); R(c, u, v, 2, 1); } }
  }
})(globalThis.V);
