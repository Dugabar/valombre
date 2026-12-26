// Tous les dessins du jeu, tracés en pixels par le code. Aucune image externe.
(function (V) {
  const T = V.T, CONTOUR = '#1c2430';
  const toile = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  V.toile = toile;
  // Adoucit un dessin : on double deux fois sa finesse en arrondissant les marches d'escalier, sans rien flouter
  function doubler(s, w, h, bord) {
    const o = new Uint32Array(w * h * 4), W = w * 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, p = s[i], a = y ? s[i - w] : bord ? p : 0, b = x < w - 1 ? s[i + 1] : bord ? p : 0, c = x ? s[i - 1] : bord ? p : 0, d = y < h - 1 ? s[i + w] : bord ? p : 0, k = y * 2 * W + x * 2;
      o[k] = c === a && c !== d && a !== b ? a : p; o[k + 1] = a === b && a !== c && b !== d ? b : p; o[k + W] = d === c && d !== b && c !== a ? c : p; o[k + W + 1] = b === d && b !== a && d !== c ? d : p;
    }
    return o;
  }
  const lisses = new WeakMap();
  V.lisser = (c, fois = 2, bord = false) => {
    let w = c.width, h = c.height, d = new Uint32Array(c.getContext('2d').getImageData(0, 0, w, h).data.buffer); for (let i = 0; i < fois; i++) { d = doubler(d, w, h, bord); w *= 2; h *= 2; }
    const o = toile(w, h); o.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer), w, h), 0, 0); return o;
  };
  V.lisse = c => { let q = lisses.get(c); if (!q) lisses.set(c, q = V.lisser(c)); return q; };
  V.vue = c => V.lisse(c).toDataURL();   // pour les images de l'interface
  // P(couleur, x, y, l, h) pose un rectangle ; un contour sombre est ajouté autour
  function dessin(w, h, f, contour = CONTOUR) {
    const c = toile(w, h), g = c.getContext('2d', { willReadFrequently: true });
    f((col, x, y, l = 1, k = 1) => { g.fillStyle = col; g.fillRect(x, y, l, k); }, g);
    if (contour) {
      const d = g.getImageData(0, 0, w, h).data, b = [], op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 200;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] < 30 && (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1))) b.push(x, y);
      g.fillStyle = contour; for (let i = 0; i < b.length; i += 2) g.fillRect(b[i], b[i + 1], 1, 1);
    }
    return c;
  }
  const miroir = c => { const m = toile(c.width, c.height), g = m.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return m; };
  const blanc = c => { const m = toile(c.width, c.height), g = m.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return m; };
  const noir = c => { const m = toile(c.width, c.height), g = m.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#16203a'; g.fillRect(0, 0, c.width, c.height); return m; };
  const teinte = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)))); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  const disque = (P, col, cx, cy, rx, ry) => { for (let y = Math.ceil(-ry); y <= ry; y++) { const l = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y / ry) ** 2)) + .3); P(col, cx - l, cy + y, l * 2, 1); } };

  // Personnage 18 x 22. dir : 0 droite, 1 bas, 2 gauche, 3 haut ; pas : 0, 1, 2
  function humain(o) {
    const { peau, chev, habit, bas = '#4b3b52', oreilles, os } = o, som = teinte(habit, -.28), cl = teinte(habit, .22), pe = teinte(peau, -.22);
    const face = pas => dessin(18, 22, P => {
      const g = pas === 1 ? 1 : 0, d = pas === 2 ? 1 : 0;
      P(bas, 6, 17, 2, 3 - g); P(bas, 10, 17, 2, 3 - d); P('#2d2230', 6, 19 - g, 2, 1); P('#2d2230', 10, 19 - d, 2, 1);
      P(habit, 5, 11, 8, 6); P(cl, 5, 11, 8, 1); P(som, 5, 16, 8, 1); P('#e8c36a', 5, 14, 8, 1);
      P(som, 4, 12, 1, 4); P(som, 13, 12, 1, 4); P(peau, 4, 15 - g, 1, 1); P(peau, 13, 15 - d, 1, 1);
      P(peau, 5, 4, 8, 7); P(pe, 5, 10, 8, 1);
      if (oreilles) { P(peau, 2, 5, 3, 2); P(peau, 13, 5, 3, 2); }
      if (chev) { P(chev, 4, 2, 10, 3); P(chev, 4, 5, 1, 3); P(chev, 13, 5, 1, 3); P(teinte(chev, .25), 6, 2, 4, 1); P(chev, 5, 5, 3, 1); P(chev, 11, 5, 2, 1); }
      if (os) { P('#1c2430', 6, 6, 2, 3); P('#1c2430', 10, 6, 2, 3); P('#1c2430', 7, 10, 1, 1); P('#1c2430', 9, 10, 1, 1); P('#1c2430', 11, 10, 1, 1); }
      else { P(o.oeil || '#1c2430', 7, 7, 1, 2); P(o.oeil || '#1c2430', 10, 7, 1, 2); }
      if (o.armure) { P(o.armure, 5, 11, 8, 3); P(teinte(o.armure, .35), 5, 11, 3, 1); P(teinte(o.armure, -.3), 5, 15, 8, 1); P(o.armure, 4, 12, 1, 2); P(o.armure, 13, 12, 1, 2); }
      if (o.echarpe) { P(o.echarpe, 5, 10, 8, 2); P(teinte(o.echarpe, -.25), 11, 12, 2, 2); }
      if (o.casque) { P(o.casque, 4, 1, 10, 4); P(teinte(o.casque, .35), 5, 1, 4, 1); P(teinte(o.casque, -.3), 4, 5, 10, 1); P(o.casque, 4, 5, 1, 4); P(o.casque, 13, 5, 1, 4); if (o.bord) { P(o.casque, 2, 4, 14, 1); P(teinte(o.casque, -.3), 2, 5, 14, 1); } if (o.plumet) { P(o.plumet, 8, 0, 2, 3); } }
    });
    const dos = pas => dessin(18, 22, P => {
      const g = pas === 1 ? 1 : 0, d = pas === 2 ? 1 : 0;
      P(bas, 6, 17, 2, 3 - g); P(bas, 10, 17, 2, 3 - d);
      P(habit, 5, 11, 8, 6); P(som, 5, 16, 8, 1); P('#e8c36a', 5, 14, 8, 1); P(som, 4, 12, 1, 4); P(som, 13, 12, 1, 4);
      P(chev || peau, 4, 2, 10, 8); P(teinte(chev || peau, .2), 6, 2, 4, 1); P(peau, 6, 10, 6, 1);
      if (oreilles) { P(peau, 2, 5, 3, 2); P(peau, 13, 5, 3, 2); }
      if (o.armure) { P(o.armure, 5, 11, 8, 3); P(teinte(o.armure, -.3), 5, 15, 8, 1); P(o.armure, 4, 12, 1, 2); P(o.armure, 13, 12, 1, 2); }
      if (o.casque) { P(o.casque, 4, 1, 10, 7); P(teinte(o.casque, .35), 6, 1, 4, 1); P(teinte(o.casque, -.3), 4, 8, 10, 1); if (o.bord) P(o.casque, 2, 5, 14, 1); if (o.plumet) P(o.plumet, 8, 0, 2, 5); }
      if (o.echarpe) { P(o.echarpe, 5, 10, 8, 2); P(teinte(o.echarpe, -.2), 8, 12, 2, 3); }
    });
    const cote = pas => dessin(18, 22, P => {
      const a = pas === 1 ? 2 : pas === 2 ? -1 : 0;
      P(teinte(bas, -.2), 8 - a, 17, 2, 3); P(bas, 8 + a, 17, 2, 3);
      P(habit, 6, 11, 6, 6); P(som, 6, 16, 6, 1); P('#e8c36a', 6, 14, 6, 1); P(som, 8 + (pas ? a > 0 ? 1 : -1 : 0), 12, 2, 4); P(peau, 8 + (pas ? a > 0 ? 1 : -1 : 0), 15, 2, 1);
      P(peau, 5, 4, 8, 7); P(pe, 5, 10, 8, 1); P(peau, 13, 7, 1, 2);
      if (oreilles) P(peau, 3, 5, 4, 2);
      if (chev) { P(chev, 4, 2, 9, 3); P(chev, 4, 5, 4, 4); P(teinte(chev, .25), 6, 2, 4, 1); }
      if (os) { P('#1c2430', 9, 6, 3, 3); P('#1c2430', 11, 10, 1, 1); } else P(o.oeil || '#1c2430', 11, 7, 1, 2);
      if (o.armure) { P(o.armure, 6, 11, 6, 3); P(teinte(o.armure, .35), 9, 11, 3, 1); P(teinte(o.armure, -.3), 6, 15, 6, 1); }
      if (o.casque) { P(o.casque, 4, 1, 9, 4); P(teinte(o.casque, .35), 8, 1, 4, 1); P(teinte(o.casque, -.3), 4, 5, 9, 1); P(o.casque, 4, 5, 4, 4); if (o.bord) P(o.casque, 2, 4, 14, 1); if (o.plumet) P(o.plumet, 6, 0, 4, 2); }
      if (o.echarpe) { P(o.echarpe, 5, 10, 8, 2); P(teinte(o.echarpe, -.2), 3, 11 + (pas === 1 ? 1 : 0), 3, 2); }
    });
    const c = [0, 1, 2].map(cote); return [c, [0, 1, 2].map(face), c.map(miroir), [0, 1, 2].map(dos)];
  }

  const S = V.S = {};
  const cheveux = ['#5b3a24', '#e0b050', '#2c2a35', '#a5482a', '#7a5a3a', '#d9d5cc'];
  const joueur = (i, plus) => humain({ peau: i % 3 === 2 ? '#a8714c' : '#f0c090', chev: cheveux[i], habit: V.COULEURS[i], echarpe: i === 0 ? '#f2d16b' : '#d8503a', ...plus });
  S.joueurs = V.COULEURS.map((c, i) => joueur(i));
  // Le casque et l'armure se voient sur le personnage ; chaque tenue n'est dessinée qu'une fois
  const METAUX = { laine: '#cdb08c', fer: '#aeb9c2', diamant: '#5fd6e6', aurore: '#ffc65a' }, CASQUES = [null, 'laine', 'fer', 'diamant', 'aurore'], ARMURES = { .5: 'laine', 1: 'fer', 2: 'diamant', 3: 'aurore' }, tenues = new Map();
  const TISSUS = { 1: '#5f8a4a', 2: '#d9b45a' }, COTTES = { 1: '#7a5238', 2: '#7a5fb0' }, melange = (a, b) => { const n = i => Math.round((parseInt(a.slice(i, i + 2), 16) + parseInt(b.slice(i, i + 2), 16)) / 2).toString(16).padStart(2, '0'); return '#' + n(1) + n(3) + n(5); };
  // Les autres familles mêlent leur teinte à celle du matériau : le chiffre des dizaines donne la famille
  V.teinteTenue = (t, code) => { const f = Math.floor(code / 10), n = code - f * 10; if (!n) return null; const m = METAUX[t === 'armure' && !f ? ARMURES[n] : CASQUES[n]]; return f ? melange(m, (t === 'armure' ? COTTES : TISSUS)[f]) : m; };
  V.vetir = ({ look, casque, armure }) => {
    if (!casque && !armure) return S.joueurs[look]; const k = look + ':' + (casque || 0) + ':' + (armure || 0); let f = tenues.get(k);
    if (!f) tenues.set(k, f = joueur(look, { casque: V.teinteTenue('casque', casque || 0), armure: V.teinteTenue('armure', armure || 0), bord: casque > 20, plumet: casque === 4 ? '#d8503a' : null })); return f;
  };
  S.villageois = ['#a08a5a', '#7d8f6a', '#8a6f86'].map((c, i) => humain({ peau: i === 1 ? '#a8714c' : '#ecbd92', chev: cheveux[(i * 2 + 2) % 6], habit: c }));
  S.gobelin = humain({ peau: '#7fae4a', habit: '#7a4a2e', bas: '#4d3524', oreilles: true, oeil: '#a01818' });
  S.pillard = humain({ peau: '#6f9a4a', chev: '#a5281f', habit: '#3a3444', bas: '#2c2833', oreilles: true, oeil: '#ffd34d' });
  S.squelette = humain({ peau: '#e6e2cf', habit: '#b9b49c', bas: '#d2cdb6', os: true });
  S.ombre = humain({ peau: '#3b3150', chev: '#1d1830', habit: '#4a3a6b', bas: '#241d38', oeil: '#ff5a78', echarpe: '#8a5fc0' });
  S.archombre = humain({ peau: '#3b3150', chev: '#5a4a80', habit: '#2e2747', bas: '#241d38', oeil: '#ff5a78' });
  S.capombre = humain({ peau: '#2b2440', chev: '#d9b04a', habit: '#7a2f5a', bas: '#1d1830', oeil: '#ffd34d', echarpe: '#c8452f' });
  for (const k in V.FACTIONS) { const c = V.FACTIONS[k].col; S['sol_' + k] = humain({ peau: '#ecbd92', chev: '#8d979f', habit: c, bas: '#39424e' }); S['arc_' + k] = humain({ peau: '#d9a47c', chev: teinte(c, -.35), habit: teinte(c, -.15), bas: '#39424e' }); S['cap_' + k] = humain({ peau: '#ecbd92', chev: '#d9b04a', habit: c, bas: '#39424e', echarpe: '#c8452f' }); }
  const bete = f => { const a = f(0), b = f(1); return { 1: [a, b], '-1': [miroir(a), miroir(b)] }; };
  S.gelee = bete(e => dessin(18, 16, P => { const h = e ? 4 : 5.4, l = e ? 7 : 6; disque(P, '#3fa7a0', 9, 14 - h, l, h); P('#3fa7a0', 9 - l, 11, l * 2, 3); disque(P, '#6fd0c0', 8, 12 - h, l - 3, h - 2.4); P('#1c2430', 7, 10, 2, 2); P('#1c2430', 12, 10, 2, 2); P('#fff', 5, 8, 2, 1); }));
  S.chauve = bete(e => dessin(20, 14, P => { P('#5d4a7a', 7, 4, 6, 6); P('#5d4a7a', 7, 2, 2, 2); P('#5d4a7a', 11, 2, 2, 2); const y = e ? 6 : 2; P('#7b64a0', 2, y, 5, 3); P('#7b64a0', 13, y, 5, 3); P('#5d4a7a', 1, y + (e ? 2 : 1), 3, 2); P('#5d4a7a', 16, y + (e ? 2 : 1), 3, 2); P('#ffd34d', 8, 6); P('#ffd34d', 11, 6); P('#fff', 9, 9); }));
  S.sanglier = bete(e => dessin(22, 16, P => { P('#3b2a22', 5 + e, 12, 2, 3); P('#3b2a22', 13 - e, 12, 2, 3); P('#7a5238', 3, 5, 13, 8); P('#5e3d2a', 3, 4, 11, 3); P('#8f6446', 14, 6, 5, 6); P('#d99a86', 18, 8, 2, 3); P('#fff', 16, 11, 1, 1); P('#fff', 17, 10); P('#1c2430', 15, 7); P('#5e3d2a', 13, 4, 2, 2); }));
  S.cerf = bete(e => dessin(22, 22, P => { P('#7a4d30', 5 + e, 15, 2, 6); P('#7a4d30', 12 - e, 15, 2, 6); P('#b9793f', 4, 10, 11, 6); P('#e9d2a8', 6, 15, 6, 1); P('#e9d2a8', 3, 10, 2, 2); P('#b9793f', 13, 6, 3, 6); P('#b9793f', 13, 4, 6, 4); P('#1c2430', 16, 5); P('#5e3d2a', 18, 6); P('#d9c39a', 12, 1, 1, 3); P('#d9c39a', 15, 1, 1, 3); P('#d9c39a', 11, 1); P('#d9c39a', 16, 1); P('#f4e2bd', 7, 11); P('#f4e2bd', 10, 12); }));
  const palir = (o, col, a) => Object.fromEntries(Object.entries(o).map(([d, l]) => [d, l.map(c => { const q = V.toile(c.width, c.height), x = q.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = a; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return q; })]));
  S.cerfbrume = palir(S.cerf, '#eef4ff', .62);
  S.vesse = bete(e => dessin(20, 20, P => { const h = e ? 7 : 6; P('#8a7358', 6, 15, 3, 4); P('#8a7358', 11, 15, 3, 4); disque(P, '#d9cdb4', 10, 10, 8, h); disque(P, '#f1e8d4', 8, 8, 5, 3); for (const [x, y] of [[5, 5], [13, 6], [15, 11], [3, 11], [10, 3]]) P('#b06a5a', x, y, 2, 2); P('#1c2430', 7, 10, 2, 3); P('#1c2430', 12, 10, 2, 3); P('#1c2430', 9, 14, 3, 1); }));
  S.araignee = bete(e => dessin(24, 16, P => { for (const [x, d] of [[3, 0], [7, 1], [14, 1], [18, 0]]) { const y = (d ^ e) ? 1 : 0; P('#3a2c3f', x, 6 + y, 1, 8 - y); P('#3a2c3f', x + 1, 5 + y, 2, 1); } disque(P, '#4b3852', 9, 8, 6, 5); disque(P, '#5f4968', 8, 6, 3, 2); disque(P, '#4b3852', 16, 9, 4, 3); P('#e2384a', 17, 8); P('#e2384a', 19, 8); P('#e2384a', 18, 10); }));
  S.souchot = bete(e => dessin(20, 20, P => { P('#6b4a30', 5, 6, 10, 11); P('#80593a', 5, 6, 4, 11); P('#b9945f', 5, 4, 10, 3); P('#8a6a44', 7, 5, 6, 1); P('#4a3222', 3 + e, 16, 4, 2); P('#4a3222', 13 - e, 16, 4, 2); P('#4f8f3f', 13, 2, 3, 3); P('#7dbb57', 14, 1, 2, 2); P('#1c2430', 8, 10, 2, 3); P('#1c2430', 12, 10, 2, 3); P('#ffd34d', 8, 10); P('#ffd34d', 12, 10); P('#6b4a30', 2, 9 + e, 3, 2); P('#6b4a30', 15, 9 - e, 3, 2); }));
  S.guepe = bete(e => dessin(18, 14, P => { disque(P, '#f0b429', 8, 8, 5, 3); P('#1c2430', 5, 6, 2, 5); P('#1c2430', 9, 6, 2, 5); P('#1c2430', 1, 8, 2, 1); P('#1c2430', 13, 7); if (e) P('#dff3ff', 5, 1, 5, 4); else P('#dff3ff', 4, 3, 7, 2); }));
  S.crapaud = bete(e => dessin(22, 18, P => { disque(P, '#6a8f3f', 10, 11, 8, 5); disque(P, '#83ab4e', 10, 9, 6, 3); P('#cdd68a', 7, 13, 9, 3); P('#6a8f3f', 11, 3, 4, 4); P('#6a8f3f', 6, 3, 4, 4); P('#ffd34d', 7, 4, 2, 2); P('#ffd34d', 12, 4, 2, 2); P('#1c2430', 8, 5); P('#1c2430', 13, 5); P('#4c6a2c', 2, 14 - e, 5, 3); P('#4c6a2c', 14, 14 - e, 5, 3); P('#4c6a2c', 5, 8, 2, 2); P('#1c2430', 9, 12, 6, 1); }));
  S.feufollet = bete(e => dessin(16, 18, P => { disque(P, '#3f9fd8', 8, 11, 5, 5); P('#3f9fd8', 6 + e, 3, 3, 5); P('#3f9fd8', 10 - e, 5, 2, 3); disque(P, '#9fe3ff', 8, 12, 3, 3); P('#fff', 7, 12, 2, 2); P('#1c2430', 6, 10, 1, 2); P('#1c2430', 10, 10, 1, 2); }));
  S.loup = bete(e => dessin(24, 16, P => { P('#5b6474', 5 + e, 11, 2, 4); P('#5b6474', 14 - e, 11, 2, 4); P('#8b95a6', 4, 5, 12, 6); P('#aeb7c5', 4, 9, 11, 2); P('#6d7688', 4, 4, 10, 2); P('#8b95a6', 0, 4 + e, 5, 2); P('#8b95a6', 14, 3, 6, 6); P('#aeb7c5', 19, 6, 3, 3); P('#5b6474', 15, 1, 2, 3); P('#5b6474', 18, 1, 2, 3); P('#ffd34d', 18, 5); P('#1c2430', 22, 6); P('#fff', 20, 9); }));
  S.givre = bete(e => dessin(20, 22, P => { P('#7fc4e8', 6, 6, 8, 11); P('#bfe8fa', 6, 6, 3, 11); P('#7fc4e8', 7, 2, 5, 5); P('#e8f8ff', 7, 2, 2, 4); P('#5a9cc4', 6, 17, 3, 3 - e); P('#5a9cc4', 11, 17, 3, 2 + e); P('#bfe8fa', 2, 8 + e, 3, 7); P('#7fc4e8', 15, 8 - e, 3, 7); P('#e8f8ff', 4, 4, 2, 4); P('#e8f8ff', 14, 3, 2, 5); P('#1c2430', 8, 9, 2, 2); P('#1c2430', 12, 9, 2, 2); }));
  S.scorpion = bete(e => dessin(24, 18, P => { disque(P, '#b5622e', 10, 12, 7, 3); P('#d9894a', 5, 10, 9, 1); for (const x of [5, 9, 13]) { P('#7a3d1c', x + e, 14, 1, 3); } P('#b5622e', 2, 7, 3, 5); P('#b5622e', 3, 3, 3, 4); P('#b5622e', 6, 1, 4, 3); P('#ffd34d', 10, 2, 2, 2); P('#b5622e', 16, 9, 4, 2); P('#d9894a', 19, 6 + e, 4, 3); P('#d9894a', 19, 11 - e, 4, 3); P('#1c2430', 15, 10); P('#1c2430', 15, 12); }));
  S.momie = humain({ peau: '#d9cfae', chev: '#cbbf9a', habit: '#c2b58e', echarpe: '#8a7c58' });
  S.bouc = bete(e => dessin(24, 20, P => { P('#4a4038', 6 + e, 14, 2, 5); P('#4a4038', 14 - e, 14, 2, 5); P('#d9d2c4', 4, 7, 13, 8); P('#f1ecdf', 5, 6, 11, 3); P('#d9d2c4', 15, 5, 6, 6); P('#8a7c68', 19, 8, 3, 3); P('#1c2430', 18, 6); P('#a8905f', 13, 1, 3, 4); P('#a8905f', 11, 2, 3, 2); P('#a8905f', 18, 1, 3, 4); P('#8a7446', 20, 0, 2, 3); P('#8a7c68', 17, 11, 2, 3); }));
  S.corbeau = bete(e => dessin(38, 30, P => {   // ailes déployées, couronne ternie
    const a = '#2f2a44', b = '#1f1b30', c = '#5a4f80', y = e ? 9 : 3; for (const [x, s] of [[2, 1], [22, -1]]) { disque(P, b, x + 7, y + 6, 8, 4); disque(P, a, x + 7, y + 4, 7, 3); P(c, x + 2, y + 3, 10, 1); for (let i = 0; i < 4; i++) P(b, x + 1 + i * 4, y + 9, 2, 3 + (i % 2)); }
    disque(P, a, 19, 15, 6, 8); disque(P, c, 18, 12, 3, 4); disque(P, a, 23, 9, 5, 4); P('#d9a441', 27, 9, 6, 2); P('#a87a28', 27, 11, 4, 1); P('#ff5a78', 24, 8, 2, 2); P('#d9b04a', 20, 3, 7, 2); for (const x of [20, 23, 26]) P('#ffe08a', x, 1, 1, 2); P('#d9a441', 16, 23, 1, 4); P('#d9a441', 21, 23, 1, 4); P(b, 11, 20, 5, 4);
  }));
  S.nid = [1, 2, 3].map(n => dessin(40, 44, P => {   // l'arbre mort où niche le Corbeau, de plus en plus fortifié
    P('#3a2f38', 17, 14, 7, 28); P('#574856', 17, 14, 2, 28); for (const [x, y, l] of [[8, 16, 10], [24, 20, 9], [10, 26, 7]]) { P('#3a2f38', x, y, l, 3); P('#574856', x, y, l, 1); } P('#3a2f38', 7, 11, 3, 6); P('#3a2f38', 31, 15, 3, 6);
    disque(P, '#5e4630', 20, 11, 11, 5); disque(P, '#2b2130', 20, 9, 8, 3); for (let i = 0; i < 7; i++) P('#8a6a44', 10 + i * 3, 10 + i % 2 * 3, 4, 1); P('#8a5fc0', 17, 7, 2, 2); P('#8a5fc0', 22, 7, 2, 2);
    if (n > 1) { for (const x of [1, 6, 30, 35]) { P('#5a3a24', x, 28, 4, 14); P('#a87245', x, 28, 2, 14); P('#e8c290', x + 1, 26, 2, 2); } } if (n > 2) { P('#4a3a6b', 29, 2, 9, 12); P('#8a5fc0', 32, 5, 3, 4); P('#3a2f38', 28, 1, 1, 24); }
  }));
  // Montures : [droite, face, gauche, dos], deux pas chacune
  const monture = o => {
    const { c, cr, l = teinte(c, .2), s = teinte(c, -.28) } = o, selle = '#8a3a2a';
    const cote = [0, 1].map(e => dessin(34, 28, P => {
      for (const [x, d] of [[8, 1], [12, -1], [21, -1], [25, 1]]) { P(d > 0 ? s : c, x + (e ? d * 2 : 0), 18, 3, 8); P('#2d2230', x + (e ? d * 2 : 0), 25, 3, 2); }
      P(c, 6, 11, 21, 8); P(l, 7, 11, 18, 2); P(s, 7, 18, 19, 1); P(cr, 3, 11 + e, 3, 9); P(c, 22, 5, 6, 9); P(c, 25, 3, 7, 5); P(l, 26, 3, 4, 1); P(s, 30, 6, 2, 2); P('#1c2430', 27, 4, 1, 2); P(cr, 21, 3, 3, 9); P(c, 25, 1, 2, 3);
      if (o.corne) { P(o.corne, 30, 1, 2, 2); P(o.corne, 31, 0, 2, 1); } if (o.oreilles) { P(o.oreilles, 23, 0, 2, 5); P(o.oreilles, 27, 0, 2, 4); } if (o.tache) { P(o.tache, 9, 13, 4, 4); P(o.tache, 17, 12, 5, 3); } if (o.bosse) { P(c, 11, 6, 9, 6); P(l, 12, 6, 6, 1); } if (o.bois) for (const [x, y, w, h] of [[24, 0, 1, 4], [21, 0, 4, 1], [28, 0, 1, 3], [28, 0, 4, 1]]) P(o.bois, x, y, w, h); if (o.oeil) P(o.oeil, 27, 4, 1, 2);
      P(selle, 12, o.bosse ? 5 : 10, 8, 3); P('#d9a441', 12, o.bosse ? 8 : 13, 8, 1); }));
    const axe = dos => [0, 1].map(e => dessin(20, 30, P => {
      P(s, 5, 20 + e, 3, 7 - e); P(s, 12, 21 - e, 3, 6 + e); P('#2d2230', 5, 27, 3, 1); P('#2d2230', 12, 27, 3, 1); P(c, 4, 11, 12, 11); P(l, 5, 11, 3, 9); if (o.bosse) P(c, 6, 7, 8, 5); P(selle, 5, o.bosse ? 7 : 10, 10, 3);
      if (dos) { P(cr, 8, 13, 4, 10 + e); P(c, 7, 4, 6, 7); P(cr, 8, 4, 4, 6); } else { P(c, 7, 9, 6, 13); P(l, 8, 10, 2, 10); P(s, 7, 20, 6, 3); P('#1c2430', 7, 12, 1, 2); P('#1c2430', 12, 12, 1, 2); P(cr, 8, 7, 4, 5); P(c, 6, 7, 2, 3); P(c, 12, 7, 2, 3); if (o.oeil) { P(o.oeil, 7, 12, 1, 2); P(o.oeil, 12, 12, 1, 2); } }
      if (o.corne) P(o.corne, 9, 1, 2, 5); if (o.bois) for (const [x, y, w, h] of [[4, 1, 1, 6], [15, 1, 1, 6], [2, 3, 3, 1], [15, 3, 3, 1]]) P(o.bois, x, y, w, h); }));
    return [cote, axe(false), cote.map(miroir), axe(true)];
  };
  S.montures = { bai: monture({ c: '#9a5f34', cr: '#3b2a22' }), blanc: monture({ c: '#e4e0d6', cr: '#b9b2a4' }), noir: monture({ c: '#443c48', cr: '#1f1b26' }), renne: monture({ c: '#a89a8c', cr: '#eee8dc', bois: '#d9c39a' }), cerf: monture({ c: '#b9793f', cr: '#e9d2a8', bois: '#8a6a44' }), dromadaire: monture({ c: '#d9ac62', cr: '#a87a3c', bosse: 1 }), ombrel: monture({ c: '#3b3150', cr: '#8a5fc0', oeil: '#ff5a78' }),
    ane: monture({ c: '#8f8a86', cr: '#4a4644', oreilles: '#8f8a86' }), poney: monture({ c: '#c98f5a', cr: '#f1e8d4', tache: '#f1e8d4' }), alezan: monture({ c: '#c2562c', cr: '#f0b060' }), louve: monture({ c: '#8b98a8', cr: '#c9d3dc', oeil: '#ffd34d', tache: '#6d7988' }), aurore: monture({ c: '#fff1c4', cr: '#ffb347', oeil: '#d8503a', tache: '#ffe08a' }) };
  // La grande autruche a sa propre allure : deux pattes, un long cou
  { const cote = [0, 1].map(e => dessin(34, 34, P => { P('#d99a86', 13 + (e ? 3 : 0), 23, 2, 9); P('#d99a86', 18 - (e ? 3 : 0), 23, 2, 9); P('#a8604f', 13 + (e ? 3 : 0), 31, 4, 2); P('#a8604f', 18 - (e ? 3 : 0), 31, 4, 2); disque(P, '#2f2b36', 15, 18, 9, 6); disque(P, '#4a4456', 14, 16, 6, 3); P('#f1e8d4', 3, 14 + e, 5, 6); P('#d99a86', 22, 7, 3, 11); P('#d99a86', 22, 4, 6, 4); P('#f4c95d', 28, 6, 3, 1); P('#1c2430', 25, 5, 1, 2); P('#8a3a2a', 11, 12, 8, 3); P('#d9a441', 11, 15, 8, 1); }));
    const axe = dos => [0, 1].map(e => dessin(20, 34, P => { P('#d99a86', 6, 24 - e, 2, 8 + e); P('#d99a86', 12, 24 + e, 2, 8 - e); P('#a8604f', 5, 31, 4, 2); P('#a8604f', 11, 31, 4, 2); disque(P, '#2f2b36', 10, 19, 8, 6); disque(P, '#4a4456', 8, 17, 4, 3); P('#8a3a2a', 6, 12, 8, 3); if (dos) P('#f1e8d4', 6, 20, 8, 5); P('#d99a86', 9, 6, 2, 10); P('#d99a86', 7, 3, 6, 5); if (!dos) { P('#1c2430', 7, 5, 1, 2); P('#1c2430', 12, 5, 1, 2); P('#f4c95d', 9, 7, 2, 2); } })); S.montures.autruche = [cote, axe(false), cote.map(miroir), axe(true)]; }
  S.cristal = bete(e => dessin(22, 32, P => { P('#5b646f', 5, 26, 12, 4); for (let i = 0; i < 11; i++) { const l = i < 4 ? i + 2 : 5 - Math.max(0, i - 8); P('#8a5fc0', 11 - l, 3 + i * 2, l * 2, 2); P('#c9a8ff', 11 - l, 3 + i * 2, Math.max(1, l - 1), 2); } P(e ? '#ffffff' : '#f1e4ff', 9, 8, 2, 9); P('#5f3c94', 14, 11, 1, 9); }));
  // L'étal de Mirabelle
  S.etal = dessin(40, 34, P => { P('#7a5030', 3, 10, 2, 22); P('#7a5030', 35, 10, 2, 22); for (let i = 0; i < 6; i++) { P(i % 2 ? '#f5ead2' : '#d8503a', 2 + i * 6, 2, 6, 8); P(i % 2 ? '#d8cdb4' : '#a83a2a', 2 + i * 6, 9, 6, 2); } P('#a87245', 2, 20, 36, 4); P('#7a5030', 2, 24, 36, 8); P('#e8c290', 2, 20, 36, 1); for (const [x, c] of [[6, '#d8384a'], [12, '#62ab55'], [18, '#6fc8f0'], [24, '#f0b429']]) { P('#cfe8f0', x + 1, 13, 2, 2); P(c, x, 15, 4, 5); P('#fff', x, 16, 1, 2); } P('#d5dee5', 31, 12, 2, 8); P('#8a5a38', 31, 18, 2, 3); });
  S.crabe = bete(e => dessin(26, 16, P => { for (const x of [6, 9, 16, 19]) P('#a83a2a', x + (e ? 1 : 0), 12, 1, 3); disque(P, '#d8503a', 13, 9, 7, 4); disque(P, '#f0785a', 12, 7, 4, 2); P('#d8503a', 2, 4 + e, 5, 5); P('#f0785a', 2, 4 + e, 2, 2); P('#d8503a', 19, 5 - e, 5, 5); P('#f0785a', 19, 5 - e, 2, 2); P('#fff', 10, 3, 2, 3); P('#fff', 15, 3, 2, 3); P('#1c2430', 11, 3); P('#1c2430', 16, 3); }));
  S.salamandre = bete(e => dessin(26, 16, P => { P('#c23b1c', 0, 9 + e, 7, 2); P('#8a2414', 7 + e, 12, 2, 3); P('#8a2414', 15 - e, 12, 2, 3); P('#e0561f', 5, 7, 13, 6); P('#f9a03c', 6, 11, 11, 2); P('#e0561f', 16, 5, 7, 6); P('#1c2430', 20, 6); P('#ffd34d', 21, 6); for (const x of [6, 9, 12, 15]) P('#ffd34d', x, 5 + (x + e) % 2, 2, 3); P('#8a2414', 18, 10, 5, 1); }));
  S.golem = bete(e => dessin(40, 40, P => {
    const a = '#7d8791', b = '#5b646f', c = '#a7b1b8'; P(b, 11, 30 - e, 7, 8); P(b, 22, 29 + e, 7, 8); P(a, 8, 12, 24, 19); P(c, 8, 12, 24, 3); P(b, 8, 27, 24, 4);
    P(a, 2, 14 + e, 7, 15); P(c, 2, 14 + e, 7, 2); P(b, 2, 26 + e, 7, 4); P(a, 31, 15 - e, 7, 15); P(c, 31, 15 - e, 7, 2); P(b, 31, 27 - e, 7, 4);
    P(a, 13, 3, 14, 10); P(c, 13, 3, 14, 2); P('#1c2430', 15, 7, 10, 3); P('#ff7a3c', 16, 7, 3, 2); P('#ff7a3c', 21, 7, 3, 2); P('#4f8f58', 9, 12, 5, 2); P('#4f8f58', 25, 3, 3, 3); P('#ff7a3c', 18, 18, 4, 5); P('#ffd34d', 19, 19, 2, 3); P(b, 12, 20, 3, 1); P(b, 25, 23, 4, 1);
  }));
  S.ronceroi = bete(e => dessin(40, 40, P => {   // une souche couronnée d'épines
    const a = '#6b4a30', b = '#4a3222', v = '#4f8f3f', w = '#7dbb57'; P(b, 5 - e, 32, 9, 5); P(b, 26 + e, 32, 9, 5); P(b, 14, 34, 12, 4); disque(P, a, 20, 24, 13, 12); disque(P, '#80593a', 17, 20, 8, 7);
    for (const [x, y] of [[6, 12], [11, 6], [18, 3], [25, 5], [31, 11]]) { P(v, x, y, 4, 9); P(w, x, y, 2, 6); P('#f1e8d4', x + 1, y - 2, 2, 3); } P(v, 7, 13, 27, 4); P(w, 9, 13, 14, 1);
    P('#1c2430', 11, 20, 7, 4); P('#1c2430', 23, 20, 7, 4); P('#ffd34d', 13, 21, 3, 2); P('#ffd34d', 25, 21, 3, 2); P('#1c2430', 14, 28, 13, 3 + e); for (const x of [15, 19, 23]) P('#f1e8d4', x, 28, 2, 2); P('#e2384a', 18, 9, 4, 4);
    P(v, 1, 20 + e * 2, 6, 3); P(v, 33, 22 - e * 2, 6, 3); P(w, 1, 18 + e * 2, 2, 3); P(w, 37, 20 - e * 2, 2, 3);
  }));
  S.murene = bete(e => dessin(40, 40, P => {   // un serpent d'airain à crête
    const a = '#3f7d86', b = '#2b5a68', c = '#6fc0c0', o = '#d9a441'; disque(P, b, 12, 33, 11, 5); disque(P, a, 12, 31, 10, 4); P(a, 14, 14, 10, 18); P(b, 14, 14, 3, 18); P(o, 19, 17, 5, 2); P(o, 19, 22, 5, 2); P(o, 19, 27, 5, 2);
    disque(P, a, 24, 11, 10, 7); disque(P, c, 23, 9, 7, 3); P(a, 31, 9, 7, 5); P(b, 25, 15 + e, 13, 3); P('#f1f7f7', 29, 14, 2, 2); P('#f1f7f7', 33, 14, 2, 2); P('#ffd34d', 26, 8, 4, 3); P('#1c2430', 28, 8, 1, 3);
    for (const [x, y, h] of [[14, 4, 7], [17, 1, 6], [21, 0, 5]]) { P('#d8503a', x, y + e, 2, h); P('#ff9a5a', x, y + e, 1, h - 2); } P(o, 3, 30, 4, 2); P(o, 10, 29, 4, 2);
  }));
  S.titan = bete(e => dessin(40, 40, P => {   // une forge qui marche
    const a = '#4b4048', b = '#2f2830', c = '#6d5f66', f = '#ff7a3c', j = '#ffd34d'; P(b, 10, 30 - e, 8, 8); P(b, 22, 29 + e, 8, 8); P(a, 7, 12, 26, 19); P(c, 7, 12, 26, 3); P(b, 7, 27, 26, 4);
    P(a, 1, 13 + e, 8, 12); P(c, 1, 13 + e, 8, 2); P(f, 1, 25 + e, 8, 5); P(j, 3, 26 + e, 3, 2); P(a, 31, 14 - e, 8, 12); P(c, 31, 14 - e, 8, 2); P(f, 31, 26 - e, 8, 5); P(j, 34, 27 - e, 3, 2);
    P(b, 14, 17, 12, 9); P(f, 15, 18, 10, 7); P(j, 17, 20 + e, 6, 4); P(b, 18, 17, 1, 9); P(b, 22, 17, 1, 9); P(a, 13, 4, 14, 9); P(c, 13, 4, 14, 2); P(f, 15, 8, 4, 2); P(f, 21, 8, 4, 2); P(b, 11, 1, 3, 6); P(b, 26, 1, 3, 6); P(f, 9, 21, 3, 1); P(f, 28, 23, 3, 1);
  }));
  S.blanc = new Map(); const noirs = new Map(); V.enNoir = c => { let b = noirs.get(c); if (!b) noirs.set(c, b = noir(c)); return b; };
  const colores = new Map(); V.teinter = (c, t) => { let q = colores.get(t); if (!q) { colores.set(t, q = V.toile(c.width, c.height)); const x = q.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = t; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'destination-in'; x.drawImage(c, 0, 0); } return q; };
  V.enBlanc = c => { let b = S.blanc.get(c); if (!b) S.blanc.set(c, b = blanc(c)); return b; };

  // Nature : ancrage en bas au centre de la case
  const teintes = c => teinte(c, .25);
  // Feuillage en grappes, éclairé depuis le haut à gauche
  const feuillage = (g, tons, fruit) => dessin(36, 44, P => {
    const al = V.rng(g); P('#5a3a28', 15, 30, 6, 12); P('#7a5238', 15, 30, 3, 12); P('#432a1e', 20, 31, 1, 11); P('#5a3a28', 12, 40, 12, 2); P('#7a5238', 11, 41, 4, 1); P('#5a3a28', 11, 28, 4, 2); P('#5a3a28', 21, 27, 4, 2);
    const G = []; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.28 + al() * .4; G.push([18 + Math.cos(a) * 9.5, 17 + Math.sin(a) * 8.5, 4.6 + al() * 1.6]); } for (let i = 0; i < 9; i++) G.push([18 + (al() - .5) * 13, 16 + (al() - .5) * 12, 4 + al() * 2]);
    G.sort((a, b) => b[1] - a[1]); disque(P, tons[0], 18, 18, 12, 11);
    for (const [x, y, q] of G) { const X = Math.round(x), Y = Math.round(y), k = (X - 18) * .5 + (Y - 17), n = k > 4 ? 0 : k > -3 ? 1 : 2; disque(P, tons[n], X, Y, q, q - .6); disque(P, tons[n + 1], X - 1, Y - 1, q - 2, q - 2.6); if (n) P(tons[Math.min(3, n + 2)], X - 2, Y - 3, 2, 1); }
    for (let i = 0; i < 16; i++) P(tons[i % 3], 8 + Math.floor(al() * 20), 8 + Math.floor(al() * 19), 2, 1);
    if (fruit) for (let i = 0; i < 9; i++) { const x = 8 + Math.floor(al() * 19), y = 9 + Math.floor(al() * 16); P(fruit, x, y, 2, 2); P('#ffffffaa', x, y); }
  }, '#17332f');
  S.arbres = [feuillage(3, ['#22573f', '#33784a', '#4c9a50', '#78bb58']), feuillage(8, ['#2f6135', '#4a873a', '#6fa943', '#a3cc58']), feuillage(21, ['#24594a', '#327258', '#4b9468', '#7ebd80']), feuillage(5, ['#8a3f22', '#b9612a', '#dc8c38', '#f3bd5c']), feuillage(13, ['#96506f', '#c2708f', '#e29ab0', '#f9ccd4'])];
  S.touffes = [['#4f8f45', '#8fd068'], ['#3f7d42', '#74b257'], ['#5a8f4a', '#b2d56a']].map(([a, b], n) => dessin(12, 10, P => { for (const [x, h] of [[2, 4], [4, 7], [6, 5], [8, 6], [10, 3]].slice(0, 5 - n % 2)) { P(a, x, 9 - h, 1, h); P(b, x, 9 - h, 1, 2); } }, null));
  S.fleurs = ['#ffffff', '#ffd34d', '#f08aa8', '#8fb0ff'].map(c => dessin(10, 10, P => { P('#4c9a4a', 4, 5, 1, 5); P('#62ab55', 5, 7, 2, 1); P(c, 3, 2, 3, 3); P(c, 4, 1, 1, 5); P(c, 2, 3, 5, 1); P('#f0a429', 4, 3); }, null));
  S.sapin = dessin(24, 36, P => { P('#5e3d2a', 10, 28, 4, 6); for (const [y, l] of [[24, 10], [17, 8], [10, 6], [4, 3]]) for (let k = 0; k < 8; k++) { const w = Math.max(1, Math.round(l * (k + 1) / 8)); P(k > 5 ? '#1f5148' : '#2f6f5a', 12 - w, y - 3 + k, w * 2, 1); P('#4c9072', 12 - w, y - 3 + k, Math.ceil(w * .5), 1); } }, '#14302f');
  S.sapineige = dessin(24, 36, P => { P('#5e3d2a', 10, 28, 4, 6); for (const [y, l] of [[24, 10], [17, 8], [10, 6], [4, 3]]) for (let k = 0; k < 8; k++) { const w = Math.max(1, Math.round(l * (k + 1) / 8)); P(k > 5 ? '#2c5a5e' : '#3f7a78', 12 - w, y - 3 + k, w * 2, 1); if (k < 5) P(k < 3 ? '#ffffff' : '#d6e6f2', 12 - w, y - 3 + k, Math.ceil(w * 1.3), 1); } }, '#1d3a44');
  S.palmier = dessin(32, 38, P => { for (let i = 0; i < 24; i++) { const x = 15 + Math.round(Math.sin(i / 9) * 2); P('#8a6238', x, 13 + i, 4, 1); P(i % 4 ? '#b58550' : '#6b4a2a', x, 13 + i, 2, 1); } for (const [a, l] of [[-2.9, 13], [-2.3, 11], [-.85, 11], [-.25, 13], [.35, 12], [2.75, 12]]) for (let i = 0; i < l; i++) { const x = 16 + Math.round(Math.cos(a) * i), y = 11 + Math.round(Math.sin(a) * i + i * i * .055); P('#2f7a45', x, y, 3, 3); P('#63b055', x, y, 2, 1); } P('#6b4a2a', 14, 13, 3, 3); P('#8a6238', 18, 14, 3, 3); }, '#17332f');
  S.cactus = dessin(20, 24, P => { P('#3f8a50', 7, 3, 6, 19); P('#6bb866', 8, 3, 2, 19); P('#3f8a50', 2, 8, 3, 7); P('#3f8a50', 2, 13, 6, 3); P('#6bb866', 2, 8, 1, 6); P('#3f8a50', 15, 6, 3, 7); P('#3f8a50', 12, 11, 6, 3); P('#6bb866', 15, 6, 1, 6); P('#f08aa8', 8, 1, 4, 3); P('#ffd34d', 9, 1, 2, 1); }, '#1b3a33');
  S.arbremort = dessin(28, 34, P => { P('#4a3d3a', 12, 12, 5, 20); P('#6a5850', 12, 12, 2, 20); for (const [x, y, dx, n] of [[12, 16, -1, 8], [16, 13, 1, 8], [13, 12, -1, 5], [15, 11, 1, 4]]) for (let i = 0; i < n; i++) { P('#4a3d3a', x + dx * i, y - i, 3, 2); P('#6a5850', x + dx * i, y - i, 1, 1); } P('#4a3d3a', 10, 30, 9, 2); });
  S.pilier = dessin(18, 36, P => { P('#6d7680', 4, 8, 10, 24); P('#a7b1b8', 4, 8, 3, 24); P('#5b646f', 12, 8, 2, 24); P('#8d979f', 2, 4, 14, 5); P('#c3ccd2', 2, 4, 14, 1); P('#8d979f', 2, 30, 14, 4); P('#5b646f', 2, 33, 14, 1); for (const y of [14, 20, 26]) P('#5b646f', 4, y, 10, 1); P('#7fd0ff', 8, 16, 2, 3); P('#4f8f58', 3, 29, 4, 2); });
  S.borne = [0, 1].map(e => dessin(22, 36, P => { P('#5b646f', 3, 29, 16, 5); P('#8d979f', 3, 29, 16, 1); P('#7b858c', 6, 6, 10, 24); P('#7b858c', 7, 3, 8, 4); P('#a7b1b8', 6, 6, 3, 24); P('#c3ccd2', 7, 3, 5, 1); P('#5d666f', 14, 6, 2, 24); const c = e ? '#7ff0ff' : '#4b5560'; P(c, 9, 9, 4, 2); P(c, 10, 11, 2, 8); P(c, 8, 13, 6, 2); P(c, 9, 21, 4, 1); P(c, 9, 23, 4, 1); P('#4f8f58', 6, 26, 4, 3); }));
  S.objet = dessin(14, 14, P => { P('#8a5a38', 2, 6, 10, 6); P('#c98647', 2, 5, 10, 2); P('#ffe08a', 6, 7, 2, 3); });
  S.brasier = dessin(26, 24, P => { P('#5b646f', 5, 14, 16, 8); P('#8d979f', 5, 14, 16, 1); P('#454d57', 5, 20, 16, 2); P('#7b858c', 2, 8, 22, 6); P('#a7b1b8', 2, 8, 22, 2); P('#2d2230', 5, 7, 16, 3); P('#6b4630', 7, 6, 12, 2); });
  S.stele = [0, 1].map(e => dessin(18, 28, P => { P('#5d666f', 2, 23, 14, 4); P('#6d7680', 3, 5, 12, 19); P('#6d7680', 5, 2, 8, 4); P('#8d979f', 3, 5, 3, 19); P('#a7b1b8', 5, 2, 6, 1); for (let y = 8; y < 21; y += 3) P(e ? '#ffe08a' : '#454d57', 6, y, y % 2 ? 6 : 4, 1); P('#4f8f58', 2, 22, 5, 2); }));
  S.memoire = [0, 1].map(e => dessin(20, 26, P => { P('#5d666f', 2, 21, 16, 4); disque(P, '#6d7680', 10, 11, 7, 8); P('#6d7680', 3, 11, 14, 11); disque(P, '#8d979f', 8, 9, 4, 5); const c = e ? '#ffe08a' : '#7ff0ff'; P(c, 9, 6, 2, 11); P(c, 6, 9, 8, 1); P(c, 7, 13, 6, 1); P(c, 6, 17, 2, 1); P(c, 12, 17, 2, 1); P('#4f8f58', 2, 20, 5, 2); }));
  S.menhir = dessin(14, 20, P => { P('#6d7680', 3, 4, 8, 14); P('#6d7680', 5, 2, 5, 3); P('#8d979f', 3, 4, 2, 13); P('#a7b1b8', 5, 2, 3, 1); P('#7fd0ff', 6, 8, 2, 2); P('#4f8f58', 2, 16, 5, 2); });
  S.pnj = [['#f0c090', '#a5482a', '#4f7a45', '#e8c36a'], ['#ecbd92', '#d9d5cc', '#7a6a58', '#8a4a3a'], ['#a8714c', '#2c2a35', '#6a4a8a', '#8fd068'], ['#f0c090', '#e0b050', '#5a8fb5', null], ['#f0c090', '#7a5a3a', '#e8dcc0', '#d8503a'], ['#a8714c', '#5b3a24', '#2f5a86', '#f2d16b'], ['#ecbd92', '#d9d5cc', '#8a4a6a', '#e8dcc0'], ['#f0c090', '#e9d9a0', '#5f86a8', '#f7fbff'], ['#c98f68', '#2c2a35', '#5a5148', '#4f8f58'], ['#a8714c', '#d9d5cc', '#3b3a6a', '#ffd34d'], ['#f0c090', '#8a3a2a', '#3f8f7a', '#f0b429']].map(([peau, chev, habit, echarpe]) => humain({ peau, chev, habit, echarpe }));
  S.souche = dessin(16, 12, P => { P('#6b4630', 4, 4, 8, 6); P('#d2a873', 4, 3, 8, 3); P('#a87c50', 6, 4, 4, 1); });
  S.rocher = dessin(18, 16, P => { disque(P, '#7b858c', 9, 9, 7, 5); P('#7b858c', 2, 9, 14, 5); disque(P, '#a3adb0', 7, 7, 4, 3); P('#5d666f', 3, 13, 12, 1); P('#5d666f', 11, 8, 3, 1); });
  S.filon = dessin(18, 18, P => { disque(P, '#5f6470', 9, 10, 7, 7); P('#5f6470', 2, 10, 14, 6); disque(P, '#7f8590', 7, 7, 4, 3); for (const [x, y] of [[5, 8], [10, 6], [12, 11], [7, 12]]) { P('#d9803e', x, y, 3, 2); P('#ffc07a', x, y); } });
  S.buisson = dessin(18, 16, P => { disque(P, '#3b7d47', 9, 9, 7, 6); disque(P, '#5aa050', 7, 7, 5, 3); for (const [x, y] of [[4, 8], [8, 6], [12, 9], [9, 12], [5, 12], [13, 6]]) { P('#d8384a', x, y, 2, 2); P('#ff9aa0', x, y); } }, '#1b3a33');
  S.herbe = dessin(14, 14, P => { P('#4c9a4a', 6, 5, 2, 8); P('#4c9a4a', 3, 8, 3, 2); P('#4c9a4a', 8, 9, 3, 2); P('#e7e0ff', 5, 2, 4, 3); P('#b08ae0', 6, 3, 2, 1); });
  S.pot = dessin(14, 16, P => { disque(P, '#b86a45', 7, 9, 5, 5); P('#d98d62', 4, 6, 2, 5); P('#8b4a32', 4, 2, 6, 2); P('#e0b090', 3, 9, 8, 1); });
  S.torche = [0, 1].map(e => dessin(10, 20, P => { P('#5b646f', 3, 9, 4, 9); P('#8a949c', 2, 8, 6, 2); P('#ff7a3c', 3, 3 + e, 4, 5 - e); P('#ffd34d', 4 - e, 4 + e, 2, 3); }));
  S.coffre = [0, 1].map(e => dessin(18, 16, P => { P('#9a5f34', 2, 6, 14, 8); P('#c98647', 2, e ? 2 : 5, 14, 3); if (e) P('#1c2430', 3, 6, 12, 3); P('#f4c95d', 2, 9, 14, 1); P('#f4c95d', 8, e ? 10 : 7, 2, 3); }));
  S.oeil = [0, 1].map(e => dessin(18, 20, P => { P('#5b646f', 4, 13, 10, 5); disque(P, '#a7b1b8', 9, 8, 7, 6); if (e) P('#5b646f', 3, 8, 12, 1); else { disque(P, '#fff', 9, 8, 5, 4); P('#d8384a', 7, 6, 4, 5); P('#1c2430', 8, 7, 2, 3); } }));
  S.grille = dessin(16, 20, P => { for (let x = 1; x < 15; x += 4) P('#a7b1b8', x, 1, 2, 17); P('#7d8791', 1, 4, 14, 2); P('#7d8791', 1, 12, 14, 2); });
  S.porte = dessin(16, 20, P => { P('#7a4a2e', 1, 1, 14, 18); P('#9a5f34', 3, 1, 4, 18); P('#f4c95d', 1, 5, 14, 2); P('#f4c95d', 1, 14, 14, 2); P('#1c2430', 7, 9, 2, 4); });
  S.fissure = dessin(18, 21, P => { P('#6b6571', 1, 3, 16, 17); P('#8d8795', 1, 3, 16, 4); P('#a39dab', 2, 3, 10, 1); P('#4b4652', 1, 17, 16, 3); for (const [x, y, l, h] of [[8, 3, 2, 5], [6, 7, 3, 2], [5, 9, 2, 4], [9, 7, 4, 2], [12, 9, 2, 5], [7, 12, 2, 5], [3, 13, 3, 1], [13, 14, 3, 1]]) P('#221e2a', x, y, l, h); });
  S.levier = [0, 1].map(e => dessin(16, 18, P => { P('#5b646f', 3, 12, 10, 5); P('#8d979f', 3, 12, 10, 2); if (e) { P('#c98647', 9, 6, 2, 7); P('#8fd068', 9, 3, 4, 4); } else { P('#c98647', 5, 6, 2, 7); P('#d8384a', 3, 3, 4, 4); } }));
  S.crypte = dessin(48, 44, P => { P('#6d7680', 4, 10, 40, 33); P('#8d979f', 4, 10, 40, 3); P('#8d979f', 0, 4, 48, 7); P('#a7b1b8', 0, 4, 48, 2); P('#6d7680', 14, 0, 20, 5); P('#ff7a3c', 22, 1, 4, 2); P('#10151d', 16, 20, 16, 23); P('#10151d', 18, 17, 12, 4); for (const x of [6, 36]) { P('#a7b1b8', x, 13, 6, 30); P('#5b646f', x + 4, 13, 2, 30); } for (const [x, y] of [[13, 25], [33, 31], [14, 38]]) P('#4f8f58', x, y, 3, 2); });
  const bois = (P, y, h) => { for (let i = 0; i < h; i++) { const l = i % 5; P(l === 4 ? '#5a3a24' : l === 0 ? '#c08a56' : '#a87245', 0, y + i, 16, 1); } P('#5a3a24', 5, y, 1, 4); P('#5a3a24', 11, y + 5, 1, 4); };
  const brut = (w, h, f) => dessin(w, h, f, null);
  S.blocs = {
    1: brut(16, 24, P => { bois(P, 9, 15); P('#d8a870', 0, 0, 16, 9); P('#c08a56', 0, 4, 16, 1); P('#e8c290', 0, 0, 16, 1); P('#7a5030', 0, 9, 16, 1); P('#3f2818', 0, 23, 16, 1); }),
    2: brut(16, 24, P => { P('#6f7882', 0, 9, 16, 15); for (const [x, y, l] of [[0, 10, 7], [8, 10, 8], [0, 15, 3], [4, 15, 8], [13, 15, 3], [0, 20, 7], [8, 20, 8]]) { P('#929ca5', x, y, l, 3); P('#b2bcc3', x, y, l, 1); } P('#b9c2c8', 0, 0, 16, 9); P('#d5dce0', 0, 0, 16, 1); P('#9aa5ad', 7, 1, 1, 7); P('#9aa5ad', 0, 8, 16, 1); P('#454d57', 0, 23, 16, 1); }),
    3: dessin(16, 26, P => { P('#5a3a24', 1, 1, 14, 24); P('#9a5f34', 3, 3, 10, 22); P('#b9783f', 3, 3, 4, 22); P('#5a3a24', 7, 3, 1, 22); P('#3d454e', 3, 7, 10, 2); P('#3d454e', 3, 18, 10, 2); P('#ffd34d', 11, 13, 2, 2); }),
    6: dessin(18, 20, P => { P('#7a5030', 2, 9, 14, 9); P('#5a3a24', 4, 11, 10, 7); P('#d8a870', 1, 3, 16, 7); P('#e8c290', 1, 3, 16, 1); P('#a87245', 1, 9, 16, 1); P('#aeb9c2', 4, 4, 5, 2); P('#6b4630', 8, 5, 4, 1); P('#d8503a', 12, 6, 2, 3); }),
    7: dessin(18, 24, P => { P('#6f7882', 1, 6, 16, 17); P('#929ca5', 1, 3, 16, 6); P('#b2bcc3', 1, 3, 16, 1); P('#10151d', 4, 12, 10, 8); P('#ff7a3c', 5, 15, 8, 5); P('#ffd34d', 7, 17, 4, 3); P('#454d57', 1, 21, 16, 2); P('#454d57', 5, 1, 8, 3); }),
    8: dessin(18, 24, P => { P('#7a5030', 1, 1, 16, 22); P('#f5f0e6', 2, 3, 14, 7); P('#d8d0c0', 2, 9, 14, 1); P('#c8452f', 2, 10, 14, 10); P('#e2654c', 2, 10, 14, 2); P('#9a3022', 2, 19, 14, 1); P('#5a3a24', 1, 20, 16, 3); }),
    9: dessin(18, 24, P => { P('#7a5030', 1, 1, 3, 21); P('#7a5030', 14, 1, 3, 21); P('#a87245', 1, 1, 16, 3); P('#0c1018', 4, 12, 10, 10); P('#c08a56', 6, 6, 1, 15); P('#c08a56', 11, 6, 1, 15); for (let y = 8; y < 21; y += 3) P('#d8a870', 6, y, 6, 1); }),
    10: dessin(18, 16, P => { P('#a87245', 1, 5, 16, 2); P('#a87245', 1, 10, 16, 2); for (const x of [3, 12]) { P('#c08a56', x, 2, 3, 13); P('#e8c290', x, 2, 3, 1); } }),
  };
  Object.assign(S.blocs, {
    12: brut(16, 24, P => { P('#5d666f', 0, 8, 16, 16); for (const [x, y, l] of [[0, 10, 9], [10, 10, 6], [0, 15, 4], [5, 15, 11], [0, 20, 10], [11, 20, 5]]) { P('#7f8a94', x, y, l, 4); P('#a3afb8', x, y, l, 1); } P('#b9c2c8', 0, 4, 16, 6); P('#d5dce0', 0, 4, 16, 1); P('#8f9aa3', 0, 0, 5, 6); P('#d5dce0', 0, 0, 5, 1); P('#8f9aa3', 10, 0, 6, 6); P('#d5dce0', 10, 0, 6, 1); P('#454d57', 0, 23, 16, 1); }),
    13: dessin(16, 26, P => { P('#5d666f', 0, 1, 16, 24); P('#a3afb8', 0, 1, 16, 2); P('#5a3a24', 2, 5, 12, 20); P('#8a5a34', 3, 6, 4, 19); P('#8a5a34', 9, 6, 4, 19); P('#3d454e', 2, 9, 12, 2); P('#3d454e', 2, 19, 12, 2); for (const x of [3, 7, 11]) { P('#c3ccd2', x, 9, 1, 1); P('#c3ccd2', x, 19, 1, 1); } P('#ffd34d', 8, 14, 2, 2); }),
    14: dessin(18, 18, P => { P('#2f6a3c', 1, 5, 16, 12); P('#3f8a4c', 1, 3, 16, 8); P('#62ab55', 2, 3, 6, 3); P('#62ab55', 10, 4, 5, 2); P('#7fc46a', 4, 3, 2, 1); for (const [x, y] of [[4, 8], [12, 9], [8, 12]]) P('#ffc4d8', x, y, 2, 2); }, '#1b3a33'),
    15: dessin(18, 16, P => { P('#6b4630', 1, 9, 16, 6); P('#8a5a38', 1, 9, 16, 1); for (const [x, y, c] of [[2, 5, '#ff8fa8'], [6, 3, '#ffd34d'], [10, 5, '#b08ae0'], [14, 3, '#ff7a5a'], [4, 8, '#ffffff'], [12, 8, '#8fd0ff']]) { P('#4c9a4a', x + 1, y + 2, 1, 5); P(c, x, y, 3, 3); P('#fff3b0', x + 1, y + 1, 1, 1); } }),
    16: dessin(14, 34, P => { P('#3d454e', 6, 10, 2, 21); P('#5b646f', 6, 10, 1, 21); P('#3d454e', 4, 30, 6, 3); P('#3d454e', 3, 9, 8, 2); P('#ffe08a', 4, 3, 6, 6); P('#fff7d0', 5, 4, 3, 4); P('#3d454e', 3, 1, 8, 2); P('#3d454e', 6, 0, 2, 1); }),
    17: dessin(20, 16, P => { P('#5a3a24', 3, 10, 2, 5); P('#5a3a24', 15, 10, 2, 5); P('#a87245', 1, 8, 18, 3); P('#d8a870', 1, 8, 18, 1); P('#a87245', 1, 3, 18, 3); P('#d8a870', 1, 3, 18, 1); P('#7a5030', 3, 5, 2, 4); P('#7a5030', 15, 5, 2, 4); }),
    18: dessin(18, 36, P => { P('#5d666f', 2, 28, 14, 7); P('#8d979f', 2, 28, 14, 2); P('#a7b1b8', 5, 11, 8, 17); P('#c9d1d6', 5, 11, 3, 17); P('#a7b1b8', 6, 4, 6, 7); P('#c9d1d6', 6, 4, 3, 6); P('#7d8791', 9, 7, 2, 1); P('#7d8791', 5, 18, 8, 1); P('#c9d1d6', 13, 2, 2, 20); P('#8d979f', 11, 13, 5, 2); P('#4f8f58', 2, 32, 4, 2); }),
    19: dessin(24, 36, P => { P('#7a5030', 11, 3, 2, 31); P('#c08a56', 11, 3, 1, 31); P('#ffd34d', 10, 1, 4, 3); P('#5b646f', 8, 32, 8, 3); for (let i = 0; i < 3; i++) { P(['#d8503a', '#3f73b5', '#62ab55'][i], 13, 6 + i * 7, 9 - i, 5); P(['#ff8a6a', '#7fb0e8', '#9ad87f'][i], 13, 6 + i * 7, 9 - i, 1); P('#f1e8d4', 3 + i, 9 + i * 7, 8 - i, 4); } }),
  });
  S.blocs[5] = S.torche[0]; S.blocs[4] = brut(16, 16, P => bois(P, 0, 16)); S.blocs[11] = brut(16, 16, P => { P('#8b8378', 0, 0, 16, 16); for (const [x, y, l] of [[0, 1, 5], [6, 1, 9], [0, 6, 8], [9, 6, 6], [1, 11, 4], [6, 11, 9]]) { P('#b5ac9d', x, y, l, 4); P('#cbc3b4', x, y, l, 1); } });
  S.trou = dessin(26, 22, P => { disque(P, '#6d6776', 13, 13, 11, 7); disque(P, '#0c1018', 13, 13, 8, 5); P('#c08a56', 10, 4, 1, 14); P('#c08a56', 15, 4, 1, 14); for (let y = 6; y < 17; y += 3) P('#d8a870', 10, y, 6, 1); });
  S.pioche0 = null;

  // Bâtiments : l'allure change d'âge en âge
  const STYLE = [null, { toit: '#d2a24c', mur: '#a9784e', bois: '#6b4630' }, { toit: '#c4513a', mur: '#e2cfa6', bois: '#7a4a2e' }, { toit: '#46659a', mur: '#b9c0c6', bois: '#5b646f' }];
  function toit(P, x, y, l, h, c) { for (let i = 0; i < h; i++) { const r = Math.round((1 - i / h) * 3); P(teinte(c, i < 2 ? .25 : i % 4 === 3 ? -.18 : 0), x + r, y + i, l - 2 * r, 1); } for (let i = 3; i < h; i += 4) for (let a = (i % 8 === 3 ? 2 : 5); a < l - 2; a += 6) P(teinte(c, -.18), x + a, y + i - 2, 1, 2); P(teinte(c, -.4), x, y + h, l, 1); }
  const porte = (P, x, y, c) => { P(teinte(c, -.35), x, y, 7, 10); P(c, x + 1, y + 1, 5, 9); P('#f4c95d', x + 4, y + 5); };
  const fen = (P, x, y) => { P('#3b2a22', x, y, 6, 6); P('#ffe08a', x + 1, y + 1, 4, 4); P('#3b2a22', x + 3, y + 1, 1, 4); };
  const cache = new Map();
  V.STYLES = {};   // les couleurs de chaque faction, voir domaine-vue.js
  V.dessinBat = function (t, age, niv = 1, style = '') {
    const cle = t + age + '.' + niv + style; if (cache.has(cle)) return cache.get(cle);
    const d = V.BATIMENTS[t], s = (V.STYLES[style] || STYLE)[age], H = { halle: 16, serre: 12, caravane: 14, foyer: 20, tour: 24, chateau: 34, ferme: 4, fontaine: 8, parc: 14, maison: [12, 12, 24, 36][niv] }[t] ?? 12, l = d.l * T, h = d.h * T + H;
    const c = dessin(l + 2, h + 2, P0 => {
      const P = (k, x, y, a, b) => P0(k, x + 1, y + 1, a, b), mur = (x, y, a, b) => { P(s.mur, x, y, a, b); P(teinte(s.mur, -.2), x, y + b - 2, a, 2); if (age === 2) for (let i = x; i < x + a; i += 10) P(s.bois, i, y, 1, b); if (age === 3) for (let j = y + 2; j < y + b; j += 4) for (let i = x + (j % 8 ? 2 : 5); i < x + a - 2; i += 8) P(teinte(s.mur, -.12), i, j, 4, 1); if (age === 1) for (let j = y + 3; j < y + b; j += 4) P(teinte(s.mur, -.15), x, j, a, 1); };
      const fleurs = (x, y, n) => { P('#7a4a2e', x, y, n, 2); for (let i = 0; i < n; i++) { P('#4c9a4a', x + i, y - 1); if (i % 2) P(['#ff8aa8', '#ffd34d', '#ffffff'][i % 3], x + i, y - 2); } }, tonneau = (x, y) => { P('#8a5a38', x, y, 6, 8); P('#a9784e', x + 1, y, 2, 8); P('#4b4550', x, y + 2, 6, 1); P('#4b4550', x, y + 6, 6, 1); };
      if (t === 'maison' && niv > 1) {
        const e = niv === 3 ? 38 : 26; mur(2, h - e, l - 4, e); toit(P, 0, 4, l, h - e - 4, s.toit); P(teinte(s.mur, -.3), l - 9, 0, 4, 8); porte(P, 4, h - 10, s.bois);
        for (let y = h - 14, k = 0; y > h - e + 1; y -= 12, k++) { if (k) { fen(P, 5, y); fleurs(4, y + 7, 8); } fen(P, 19, y); fleurs(18, y + 7, 8); if (k) P(s.bois, 2, y + 10, l - 4, 1); }
        if (niv === 3) { for (let x = 1; x < 15; x += 4) P(x % 8 === 1 ? '#f5ead2' : '#d8503a', x, h - 14, 4, 4); P('#f4c95d', l / 2 - 2, 3, 4, 3); }
      }
      else if (t === 'fontaine') { disque(P, '#929ca5', 8, h - 6, 8, 5); disque(P, '#4aa6c8', 8, h - 7, 6, 3); P('#b9c2c8', 7, 5, 2, h - 12); P('#b9c2c8', 4, 6, 8, 2); P('#a8e0f0', 4, 8, 1, 6); P('#a8e0f0', 11, 8, 1, 6); P('#d5dce0', 7, 2, 2, 3); }
      else if (t === 'parc') { P('#5fa04e', 0, H, l, h - H); P('#6fb557', 1, H + 1, l - 2, 2); P('#d5b67c', 13, H, 6, h - H); P('#c8a466', 13, H, 1, h - H); disque(P, '#33784a', 7, 13, 6, 9); disque(P, '#4c9a50', 6, 11, 5, 6); disque(P, '#78bb58', 5, 8, 2, 2); P('#5a3a28', 6, 22, 3, 6); disque(P, '#c2708f', 25, 16, 5, 6); disque(P, '#f0b0c0', 24, 14, 3, 3); P('#5a3a28', 24, 22, 2, 5); P('#a87245', 21, h - 9, 9, 2); P('#7a5030', 21, h - 7, 1, 3); P('#7a5030', 29, h - 7, 1, 3); for (let x = 1; x < 12; x += 3) { P('#ffd34d', x, h - 5, 1, 1); P('#ff8aa8', x + 1, h - 3, 1, 1); } }
      else if (t === 'taverne') { mur(2, h - 20, l - 4, 20); toit(P, 0, 5, l, h - 25, s.toit); porte(P, 4, h - 10, s.bois); fen(P, 14, h - 14); tonneau(l - 9, h - 8); P('#5a3a24', l - 8, h - 21, 7, 1); P('#f4c95d', l - 7, h - 20, 5, 5); P('#fff', l - 7, h - 20, 5, 1); }
      else if (t === 'maison') { mur(3, h - 18, l - 6, 18); toit(P, 0, 4, l, h - 22, s.toit); P(teinte(s.mur, -.3), l - 9, 0, 4, 7); porte(P, 6, h - 10, s.bois); fen(P, 18, h - 13); fleurs(17, h - 6, 8); }
      else if (t === 'foyer') { mur(4, h - 26, l - 8, 26); toit(P, 0, 12, l, h - 38, s.toit); P(s.bois, l / 2 - 1, 0, 2, 13); P('#d8384a', l / 2 + 1, 1, 9, 5); P(s.toit, l / 2 + 1, 6, 7, 1); porte(P, l / 2 - 8, h - 12, s.bois); porte(P, l / 2 + 1, h - 12, s.bois); fen(P, 8, h - 20); fen(P, l - 14, h - 20); }
      else if (t === 'camp') { mur(2, h - 20, 18, 20); toit(P, 0, 4, 22, h - 24, s.toit); porte(P, 7, h - 10, s.bois); for (const [x, y] of [[23, h - 6], [23, h - 12], [23, h - 18]]) { P('#8a5a38', x, y, 9, 5); P('#d2a873', x, y + 1, 3, 3); } }
      else if (t === 'ferme') { P('#7a5236', 0, H, l, h - H); for (let y = H + 2; y < h - 2; y += 6) { P('#5e3d2a', 1, y + 3, l - 2, 2); for (let x = 3; x < l - 4; x += 5) { P(age === 1 ? '#7fae4a' : '#e8c34d', x, y - 1, 2, 4); P('#4c9a4a', x + 1, y + 1, 2, 2); } } P(s.bois, 0, H, l, 1); P(s.bois, 0, H, 1, h - H); P(s.bois, l - 1, H, 1, h - H); mur(l - 17, 12, 15, 12); toit(P, l - 19, 1, 19, 11, s.toit); }
      else if (t === 'carriere') { P('#5d666f', 0, 14, l, h - 14); P('#8d979f', 2, 16, l - 4, h - 20); P('#5d666f', 7, 22, l - 14, h - 30); P('#3d454e', 10, 25, l - 20, h - 36); for (const [x, y] of [[2, h - 9], [20, h - 10], [12, h - 7]]) { P('#a7b1b8', x, y, 9, 7); P('#7b858c', x, y + 5, 9, 2); } P(s.bois, 5, 2, 2, 20); P(s.bois, 5, 2, 16, 2); P('#d9c39a', 19, 4, 1, 14); P('#a7b1b8', 17, 17, 5, 4); }
      else if (t === 'forge') { mur(2, h - 20, l - 4, 20); toit(P, 0, 7, l, h - 27, teinteHex(s.toit)); P('#5b646f', l - 11, 0, 7, 14); P('#10151d', l - 10, 0, 5, 2); P('#10151d', 5, h - 13, 12, 13); P('#ff7a3c', 7, h - 8, 8, 6); P('#ffd34d', 9, h - 6, 4, 4); P('#3d454e', 20, h - 6, 8, 3); P('#3d454e', 22, h - 3, 4, 3); }
      else if (t === 'ecole') { mur(2, h - 20, l - 4, 20); toit(P, 0, 8, l, h - 28, s.toit); P(s.mur, l / 2 - 4, 1, 8, 9); P(s.toit, l / 2 - 5, 0, 10, 3); P('#f4c95d', l / 2 - 2, 5, 4, 3); porte(P, l / 2 - 4, h - 10, s.bois); fen(P, 4, h - 14); fen(P, l - 10, h - 14); }
      else if (t === 'marche') { P(s.bois, 2, 10, 2, h - 10); P(s.bois, l - 4, 10, 2, h - 10); P('#a9784e', 1, h - 14, l - 2, 12); P('#7a4a2e', 1, h - 5, l - 2, 5); for (let x = 0; x < l; x += 8) { P(x % 16 ? '#f5ead2' : '#d8503a', x, 4, 8, 14); P(x % 16 ? '#d8cba9' : '#a83a2a', x, 16, 8, 3); } for (let x = 4; x < l - 8; x += 9) { const k = ['#d8384a', '#f4c95d', '#62ab55', '#d9803e'][x % 4]; P(k, x, h - 17, 6, 4); P(teinte(k, .4), x + 1, h - 17, 2, 1); } }
      else if (t === 'tour') { P(teinte('#a7b1b8', -.1), 2, 10, 12, h - 10); P('#7b858c', 10, 10, 4, h - 10); P('#a7b1b8', 0, 5, 16, 7); for (const x of [0, 6, 12]) P('#a7b1b8', x, 2, 4, 4); P('#10151d', 6, 18, 3, 6); P('#d8384a', 3, h - 16, 6, 7); }
      else if (t === 'chateau') { mur(6, 26, l - 12, h - 26); for (let x = 6; x < l - 8; x += 7) P(s.mur, x, 22, 4, 5); for (const x of [0, l - 15]) { P(s.mur, x, 18, 15, h - 18); P(teinte(s.mur, -.2), x + 11, 18, 4, h - 18); toit(P, x - 0, 3, 15, 15, s.toit); fen(P, x + 4, 28); P('#d8384a', x + 7, 0, 5, 3); } P(s.mur, l / 2 - 9, 10, 18, 24); toit(P, l / 2 - 11, 0, 22, 12, s.toit); fen(P, l / 2 - 3, 18); P('#3b2a22', l / 2 - 7, h - 17, 14, 17); P('#7a4a2e', l / 2 - 5, h - 15, 10, 15); P('#f4c95d', l / 2 - 1, h - 9, 2, 2); }
      if (V.orner) V.orner(P, { t, age, niv, style, s, l, h, H, mur, toit, porte, fen });
    });
    const r = { c, H }; cache.set(cle, r); return r;
  };
  const teinteHex = c => { const n = parseInt(c.slice(1), 16), f = v => Math.round(v * .72).toString(16).padStart(2, '0'); return '#' + f(n >> 16) + f(n >> 8 & 255) + f(n & 255); };

  // Icônes 14 x 14
  const I = {
    selle: P => { P('#c3ccd2', 2, 2, 3, 8); P('#c3ccd2', 9, 2, 3, 8); P('#c3ccd2', 3, 9, 3, 3); P('#c3ccd2', 8, 9, 3, 3); P('#c3ccd2', 5, 10, 4, 3); P('#eef3f6', 2, 2, 1, 7); P('#5b646f', 3, 4); P('#5b646f', 3, 7); P('#5b646f', 10, 4); P('#5b646f', 10, 7); P('#5b646f', 6, 11, 2, 1); },
    bois: P => { P('#8a5a38', 2, 5, 10, 5); P('#d2a873', 2, 6, 3, 3); P('#6b4630', 6, 9, 6, 1); },
    pierre: P => { disque(P, '#8d979f', 7, 8, 5, 4); P('#c3ccd0', 4, 5, 4, 2); },
    vivres: P => { disque(P, '#d8384a', 7, 8, 5, 4.5); P('#4c9a4a', 7, 1, 2, 3); P('#ff9aa0', 4, 6, 2, 2); },
    minerai: P => { disque(P, '#5f6470', 7, 8, 5, 4.5); P('#d9803e', 4, 6, 3, 2); P('#d9803e', 8, 8, 3, 2); P('#ffc07a', 4, 6); },
    lingot: P => { P('#9aa8b5', 3, 5, 8, 5); P('#d5dee5', 4, 4, 7, 2); P('#6d7a88', 3, 9, 8, 1); },
    or: P => { disque(P, '#f0b429', 7, 7, 5, 5); P('#ffe08a', 4, 4, 3, 2); P('#a86f10', 6, 5, 2, 5); },
    savoir: P => { P('#3f73b5', 2, 3, 10, 9); P('#f5ead2', 3, 3, 4, 8); P('#fff', 8, 3, 3, 8); P('#8aa', 4, 5, 2, 1); P('#8aa', 9, 5, 1, 1); },
    herbe: P => { P('#4c9a4a', 6, 4, 2, 9); P('#62ab55', 2, 6, 4, 2); P('#62ab55', 8, 8, 4, 2); P('#b08ae0', 5, 1, 4, 3); },
    potion: P => { P('#d2a873', 5, 1, 4, 2); P('#cfe8f0', 5, 3, 4, 2); disque(P, '#d8384a', 7, 9, 5, 4); P('#ff9aa0', 4, 7, 2, 2); },
    ...Object.fromEntries([['force', '#ff7a2c', '#ffd0a0'], ['vent', '#5cc4f0', '#d4f4ff'], ['ecorce', '#8a6a44', '#d8b88a'], ['seve', '#4fb04a', '#b8f0a0'], ['lynx', '#7a5fc8', '#ffe08a'], ['rage', '#c81f3a', '#ff9a5a'], ['roc', '#8d8795', '#e0dce6'], ['frimas', '#7fc4e8', '#f1fbff'], ['fortune', '#e0a020', '#fff2b0'], ['moisson', '#b8c840', '#f4f8b8'], ['discret', '#3f4658', '#a8b4d0']].map(([k, a, b]) => [k, P => { P('#d2a873', 5, 1, 4, 2); P('#cfe8f0', 5, 3, 4, 3); P(a, 3, 6, 8, 7); P(a, 2, 8, 10, 4); P(b, 4, 7, 2, 4); }])),
    elixir: P => { P('#f0b429', 5, 0, 4, 2); P('#fff', 6, 2, 2, 3); disque(P, '#ffd34d', 7, 9, 6, 4.5); P('#fff7d0', 4, 6, 3, 3); P('#ff8fa8', 8, 10, 3, 2); },
    lance: P => { for (let i = 0; i < 9; i++) P('#8a5a38', 1 + i, 12 - i, 2, 1); P('#d5dee5', 9, 2, 4, 2); P('#d5dee5', 10, 1, 3, 5); P('#fff', 11, 1, 2, 1); P('#d8503a', 7, 5, 3, 2); },
    masse: P => { for (let i = 0; i < 7; i++) P('#8a5a38', 1 + i, 12 - i, 2, 1); disque(P, '#8d979f', 9, 4, 4, 4); P('#d5dee5', 7, 2, 3, 2); P('#5b646f', 12, 3, 2, 2); P('#5b646f', 8, 0, 2, 1); P('#5b646f', 5, 4, 1, 2); },
    repas: P => { P('#c98647', 1, 7, 12, 3); P('#8b4a32', 3, 10, 8, 2); P('#f4c95d', 3, 5, 8, 2); P('#fff', 5, 1, 1, 3); P('#fff', 8, 1, 1, 3); },
    fleche: P => { for (let i = 0; i < 9; i++) P('#d2a873', 2 + i, 11 - i); P('#d5dee5', 10, 1, 3, 3); P('#d8384a', 1, 11, 2, 2); },
    arc: P => { P('#8a5a38', 8, 1, 2, 2); P('#8a5a38', 10, 3, 2, 8); P('#8a5a38', 8, 11, 2, 2); P('#f5ead2', 7, 2, 1, 10); P('#d5dee5', 2, 6, 8, 1); },
    epee: P => { for (let i = 0; i < 8; i++) P('#d5dee5', 4 + i, 9 - i, 2, 1); P('#f0b429', 2, 8, 2, 2); P('#f0b429', 5, 11, 2, 1); P('#8a5a38', 2, 11, 2, 2); },
    hache: P => { for (let i = 0; i < 9; i++) P('#8a5a38', 2 + i, 12 - i, 2, 1); P('#aeb9c2', 5, 2, 5, 4); P('#e8eef2', 4, 2, 2, 5); },
    pioche: P => { for (let i = 0; i < 8; i++) P('#8a5a38', 3 + i, 11 - i, 2, 1); P('#aeb9c2', 4, 2, 7, 2); P('#aeb9c2', 11, 3, 2, 7); P('#e8eef2', 4, 2, 4, 1); },
    canne: P => { for (let i = 0; i < 9; i++) P('#8a5a38', 2 + i, 11 - i); P('#f5ead2', 11, 3, 1, 7); P('#d8384a', 10, 9, 3, 2); },
    main: P => { P('#f0c090', 4, 5, 6, 7); for (const x of [4, 6, 8]) P('#f0c090', x, 2, 1, 4); P('#f0c090', 10, 6, 2, 3); P('#d49a6a', 4, 11, 6, 1); },
    parler: P => { P('#fff', 2, 2, 10, 7); P('#fff', 4, 9, 3, 2); P('#4a5560', 4, 5, 1, 1); P('#4a5560', 7, 5, 1, 1); P('#4a5560', 10, 5, 1, 1); },
    charbon: P => { disque(P, '#2b303c', 7, 8, 5, 4.5); P('#525a6b', 4, 5, 3, 2); P('#3d4452', 8, 8, 3, 2); },
    diamant: P => { P('#5fd6e6', 3, 4, 8, 3); P('#5fd6e6', 4, 7, 6, 2); P('#5fd6e6', 5, 9, 4, 2); P('#5fd6e6', 6, 11, 2, 1); P('#d8fbff', 4, 4, 3, 2); P('#2fa3bd', 8, 7, 2, 2); },
    armure: P => { P('#aeb9c2', 3, 3, 8, 9); P('#aeb9c2', 1, 3, 2, 4); P('#aeb9c2', 11, 3, 2, 4); P('#e8eef2', 4, 4, 2, 6); P('#6d7a88', 6, 1, 2, 3); P('#6d7a88', 3, 10, 8, 1); },
    lit: P => { P('#7a5030', 1, 5, 12, 6); P('#f5f0e6', 2, 4, 4, 4); P('#c8452f', 6, 5, 6, 4); P('#5a3a24', 1, 11, 2, 1); P('#5a3a24', 11, 11, 2, 1); },
    anneau: P => { disque(P, '#f4c95d', 7, 9, 5, 4); disque(P, '#1c2430', 7, 9, 3, 2); P('#5fd6e6', 5, 1, 4, 4); P('#d8fbff', 5, 1, 2, 2); },
    cape: P => { P('#8a4fa3', 4, 2, 6, 3); P('#8a4fa3', 3, 5, 8, 4); P('#8a4fa3', 2, 9, 10, 3); P('#b57ad0', 4, 5, 1, 7); P('#6b3a82', 8, 5, 1, 7); P('#f4c95d', 6, 2, 2, 2); },
    talisman: P => { P('#c9b08a', 3, 1, 1, 4); P('#c9b08a', 10, 1, 1, 4); P('#c9b08a', 4, 5, 2, 1); P('#c9b08a', 8, 5, 2, 1); disque(P, '#d99a1c', 7, 9, 4, 4); disque(P, '#c8452f', 7, 9, 2, 2); P('#ffb0a0', 6, 8, 1, 1); },
    bloc: P => { P('#d8a870', 2, 2, 10, 4); P('#a87245', 2, 6, 10, 6); P('#5a3a24', 2, 9, 10, 1); P('#5a3a24', 6, 6, 1, 3); P('#e8c290', 2, 2, 10, 1); },
    casser: P => { for (let i = 0; i < 8; i++) { P('#ff8a70', 3 + i, 3 + i, 2, 1); P('#ff8a70', 9 - i + 1, 3 + i, 2, 1); } },
    eau: P => { P('#4aa6c8', 6, 1, 2, 2); P('#4aa6c8', 5, 3, 4, 2); disque(P, '#4aa6c8', 7, 8, 4, 4); P('#c8f0fa', 5, 7, 1, 3); },
    logis: P => { for (let i = 0; i < 5; i++) P('#c4513a', 6 - i, 1 + i, 2 + i * 2, 1); P('#e2cfa6', 3, 6, 8, 6); P('#7a4a2e', 6, 8, 2, 4); },
    travail: P => I.hache(P), route: P => { P('#b5ac9d', 4, 1, 6, 12); P('#8b8378', 4, 1, 1, 12); P('#8b8378', 9, 1, 1, 12); P('#fff', 6, 2, 2, 2); P('#fff', 6, 6, 2, 2); P('#fff', 6, 10, 2, 2); },
    loisirs: P => { P('#f4c95d', 5, 2, 6, 2); P('#f4c95d', 5, 2, 1, 8); P('#f4c95d', 10, 2, 1, 7); P('#f4c95d', 3, 9, 3, 3); P('#f4c95d', 8, 8, 3, 3); }, securite: P => I.bouclier(P),
    casque: P => { P('#aeb9c2', 3, 3, 8, 7); P('#e8eef2', 4, 2, 5, 2); P('#e8eef2', 3, 4, 2, 4); P('#6d7a88', 3, 9, 8, 1); P('#1c2430', 6, 6, 5, 1); P('#1c2430', 8, 7, 1, 4); P('#aeb9c2', 3, 10, 3, 2); P('#d8503a', 6, 0, 3, 2); },
    gants: P => { P('#aeb9c2', 3, 6, 7, 5); P('#aeb9c2', 3, 2, 2, 5); P('#aeb9c2', 6, 1, 1, 6); P('#aeb9c2', 8, 2, 2, 5); P('#aeb9c2', 11, 5, 2, 4); P('#e8eef2', 3, 2, 1, 6); P('#6d7a88', 3, 10, 7, 1); P('#8a5a38', 3, 11, 7, 2); },
    bottes: P => { P('#aeb9c2', 2, 2, 4, 8); P('#aeb9c2', 8, 2, 4, 8); P('#aeb9c2', 2, 9, 5, 3); P('#aeb9c2', 8, 9, 5, 3); P('#e8eef2', 2, 2, 1, 7); P('#e8eef2', 8, 2, 1, 7); P('#8a5a38', 2, 2, 4, 1); P('#8a5a38', 8, 2, 4, 1); P('#6d7a88', 2, 12, 5, 1); P('#6d7a88', 8, 12, 5, 1); },
    bouclier: P => { P('#3f73b5', 3, 2, 8, 7); P('#3f73b5', 4, 9, 6, 2); P('#3f73b5', 6, 11, 2, 1); P('#f4c95d', 6, 3, 2, 7); P('#f4c95d', 4, 5, 6, 1); },
    esquive: P => { for (const y of [4, 7, 10]) P('#d8f0e2', y === 7 ? 1 : 3, y, 5, 1); P('#fff', 8, 2, 3, 3); P('#fff', 7, 5, 4, 4); P('#fff', 10, 6, 3, 1); P('#fff', 5, 9, 3, 2); P('#fff', 9, 9, 2, 3); },
    baton: P => { for (let i = 0; i < 8; i++) P('#8a5a38', 2 + i, 12 - i, 2, 1); disque(P, '#d8503a', 10, 4, 3, 3); P('#ffd34d', 9, 3, 2, 2); },
    lanterne: P => { P('#c98647', 5, 1, 4, 1); P('#c98647', 4, 2, 1, 2); P('#c98647', 9, 2, 1, 2); P('#6d7a88', 3, 4, 8, 2); P('#ffe08a', 4, 6, 6, 5); P('#fff', 6, 7, 2, 3); P('#6d7a88', 3, 11, 8, 2); },
    marteau: P => { P('#8a5a38', 6, 5, 2, 9); P('#8d979f', 2, 1, 10, 5); P('#a7b1b8', 2, 1, 10, 2); P('#5b646f', 2, 5, 10, 1); P('#ffd34d', 6, 2, 2, 3); },
    palmes: P => { for (const x of [1, 8]) { P('#3fa7a0', x + 1, 1, 3, 6); P('#6fd0c0', x, 7, 5, 6); P('#2b7a78', x + 1, 8, 1, 5); P('#2b7a78', x + 3, 8, 1, 5); } },
    manteau: P => { P('#8a2f24', 3, 2, 8, 11); P('#d8503a', 4, 2, 6, 10); P('#ff9a3c', 2, 11, 10, 2); P('#ffd34d', 5, 1, 4, 2); P('#ff9a3c', 6, 5, 2, 4); },
    relique: P => { P('#f0b429', 5, 1, 4, 12); P('#ff7a3c', 3, 4, 8, 6); P('#ffe08a', 5, 5, 4, 4); },
    menu: P => { P('#a9784e', 3, 4, 8, 9); P('#8a5a38', 5, 2, 4, 2); P('#c98647', 3, 4, 8, 3); P('#f4c95d', 6, 7, 2, 2); },
    coeur: P => { P('#e2384a', 2, 3, 4, 5); P('#e2384a', 8, 3, 4, 5); P('#e2384a', 3, 4, 8, 5); P('#e2384a', 4, 9, 6, 1); P('#e2384a', 5, 10, 4, 1); P('#e2384a', 6, 11, 2, 1); P('#ff9aa0', 3, 4, 2, 2); },
    coeurDemi: P => { I.coeurVide(P); P('#e2384a', 2, 3, 4, 5); P('#e2384a', 3, 4, 4, 5); P('#e2384a', 4, 9, 3, 1); P('#e2384a', 5, 10, 2, 1); P('#e2384a', 6, 11, 1, 1); P('#ff9aa0', 3, 4, 2, 2); },
    coeurVide: P => { const c = '#4b3b46'; P(c, 2, 3, 4, 5); P(c, 8, 3, 4, 5); P(c, 3, 4, 8, 5); P(c, 4, 9, 6, 1); P(c, 5, 10, 4, 1); P(c, 6, 11, 2, 1); },
  };
  // Bannières : tissu à la couleur choisie, galon de la faction, signe au centre
  const SIGNES = ['.#.#.|#####|.###.|#####|.#.#.', '.###.|#####|#####|..#..|..#..', '#.#.#|#.#.#|#####|#####|.....', '#.#.#|#####|.###.|.###.|.###.', '..#..|.###.|#####|.###.|.#.#.', '..#..|.###.|#####|#####|.###.'], bans = new Map();
  V.banniere = (c, s, f) => {
    const k = c + ':' + s + ':' + f; let q = bans.get(k); if (q) return q; bans.set(k, q = V.toile(17, 28)); const x = q.getContext('2d'), P = (col, a, b, l, h) => { x.fillStyle = col; x.fillRect(a, b, l, h); }, fac = V.FACTIONS[f] ? V.FACTIONS[f].col : '#e8dcc0', col = c < 0 ? fac : V.BANNIERES.couleurs[c];
    P('#1c2430', 0, 0, 4, 28); P('#8a5a35', 1, 1, 2, 26); P('#1c2430', 3, 1, 14, 18); P(col, 4, 2, 12, 16); P(fac, 4, 2, 12, 2); P(fac, 4, 16, 12, 2); P('#fff3', 4, 4, 2, 12); P('#1c2430', 3, 18, 14, 1); x.clearRect(8, 16, 4, 3); P('#1c2430', 8, 15, 4, 1);
    if (s >= 0) SIGNES[s].split('|').forEach((l, j) => [...l].forEach((z, i) => { if (z === '#') P('#fff', 7 + i, 7 + j, 1, 1); })); return q;
  };
  S.renardgivre = palir(S.loup, '#d8f3ff', .58);
  S.tableau = V.toile(30, 30); { const x = S.tableau.getContext('2d'), P = (c, a, b, l, h) => { x.fillStyle = c; x.fillRect(a, b, l, h); }; P('#1c2430', 3, 4, 4, 26); P('#1c2430', 23, 4, 4, 26); P('#7a4d30', 4, 5, 2, 24); P('#7a4d30', 24, 5, 2, 24); P('#1c2430', 0, 5, 30, 18); P('#a9743f', 1, 6, 28, 16); P('#c98f55', 1, 6, 28, 2); P('#1c2430', 0, 1, 30, 5); P('#c4412f', 1, 2, 28, 3); P('#f3ead2', 4, 9, 7, 9); P('#fff', 13, 10, 6, 7); P('#f3ead2', 21, 9, 6, 8); P('#c4412f', 7, 9, 1, 1); P('#c4412f', 16, 10, 1, 1); P('#c4412f', 24, 9, 1, 1); for (const [a, b] of [[5, 12], [5, 14], [14, 13], [14, 15], [22, 12], [22, 14]]) P('#8a7a62', a, b, 4, 1); }
  V.icones = {}; V.url = {}; V.outils = { monture, palir, dessin, disque, miroir, teinte, humain, bete, feuillage };
  for (const k in I) { V.icones[k] = dessin(14, 14, I[k]); V.url[k] = V.vue(V.icones[k]); }

  // Sol : une case peinte selon son type et ses voisines
  const COL = { 0: '#2a6f97', 1: '#3a8fb0', 2: '#ead9a0', 3: '#7dbb57', 4: '#5fa04e', 5: '#d5b67c', 6: '#7a7480', 7: '#a59f97', 8: '#6d8f5c', 9: '#a9784e', 10: '#6a6f86', 11: '#34384c', 12: '#12151f', 13: '#cfc4ae', 14: '#2b2732', 15: '#7a7088', 16: '#e0561f', 17: '#b5ac9d', 18: '#e2ebf4', 19: '#544d53' };
  V.COL = COL;
  V.peindreCase = function (g, esp, m, x, y, px, py) {
    const c = esp.c(m, x, y), R = (col, a, b, l = 1, h = 1) => { g.fillStyle = col; g.fillRect(px + a, py + b, l, h); }, r = n => V.hash(x * 7 + n, y * 13 + n * 3, 5), v = (a, b) => esp.c(m, x + a, y + b);
    R(COL[c], 0, 0, 16, 16);
    const eau = k => k === 0 || k === 1;
    if (c === 3 || c === 4 || c === 8) {
      const f = c === 3 ? ['#8bc862', '#6fae4d'] : c === 4 ? ['#6cae57', '#4f8f45'] : ['#7d9f63', '#577a52'];
      for (let i = 0; i < 5; i++) { const a = Math.floor(r(i) * 14), b = Math.floor(r(i + 9) * 13); R(f[i & 1], a, b, 2, 1); R(f[i & 1], a + 1, b - 1 < 0 ? 0 : b - 1); }
      if (c === 3 && r(20) < .07) { const a = 3 + Math.floor(r(21) * 9), b = 3 + Math.floor(r(22) * 9), k = ['#fff', '#ffd34d', '#ff9aa0'][Math.floor(r(23) * 3)]; R(k, a - 1, b); R(k, a + 1, b); R(k, a, b - 1); R(k, a, b + 1); R('#f0b429', a, b); }
      if (c === 8 && r(24) < .3) { R('#3f7d86', 3, 6, 9, 4); R('#5fa3a4', 4, 6, 4, 1); }
    } else if (c === 2) { for (let i = 0; i < 4; i++) R(i & 1 ? '#f6eabd' : '#d6c184', Math.floor(r(i) * 15), Math.floor(r(i + 5) * 15), 2, 1); }
    else if (c === 5 || c === 7) { const f = c === 5 ? ['#e3c88f', '#bd9c63'] : ['#b9b3a9', '#8d877f']; for (let i = 0; i < 5; i++) R(f[i & 1], Math.floor(r(i) * 14), Math.floor(r(i + 5) * 15), 2, 1); }
    else if (c === 13) { for (let j = 0; j < 4; j++) { const d = (j + y) & 1 ? 0 : 4; for (let i = -1; i < 2; i++) { R(r(i + j * 5) < .3 ? '#c0b49b' : '#d9d0bc', Math.max(0, i * 8 + d), j * 4, Math.min(7, i * 8 + d + 7), 3); } } }
    else if (c === 9) { for (let i = 0; i < 16; i += 4) { R('#c08d5c', 0, i, 16, 2); R('#6b4630', 0, i + 3, 16, 1); } }
    else if (c === 0 || c === 1) { if (r(1) < .35) { const a = Math.floor(r(2) * 9), b = Math.floor(r(3) * 13); R(c ? '#6fb9cc' : '#3b83aa', a, b, 5, 1); R(c ? '#6fb9cc' : '#3b83aa', a + 2, b + 1, 4, 1); } }
    else if (c === 6) {
      if (v(0, 1) !== 6) { R('#57525f', 0, 0, 16, 16); R('#8d8795', 0, 0, 16, 3); for (let i = 0; i < 4; i++) { R('#46414e', Math.floor(r(i) * 14), 4, 1, 5 + Math.floor(r(i + 5) * 6)); R('#6d6776', Math.floor(r(i + 8) * 13), 5 + i * 2, 3, 1); } R('#3b3743', 0, 15, 16, 1); }
      else { for (let i = 0; i < 4; i++) R(i & 1 ? '#8d8795' : '#6b6571', Math.floor(r(i) * 13), Math.floor(r(i + 5) * 14), 3, 2); if (v(0, -1) !== 6) R('#a39dab', 0, 0, 16, 2); if (v(-1, 0) !== 6) R('#a39dab', 0, 0, 1, 16); if (v(1, 0) !== 6) R('#57525f', 15, 0, 1, 16); }
    }
    else if (c === 10) { R('#5c6178', 0, 15, 16, 1); R('#5c6178', 15, 0, 1, 16); R('#787d95', 0, 0, 15, 1); if (r(1) < .2) { R('#575b71', 4, 6, 5, 1); R('#575b71', 8, 7, 1, 4); } }
    else if (c === 11) { if (v(0, 1) !== 11) { R('#555b75', 0, 0, 16, 16); for (let j = 0; j < 16; j += 5) { R('#3f4459', 0, j + 4, 16, 1); R('#3f4459', j % 2 ? 4 : 10, j, 1, 4); } R('#7a80a0', 0, 0, 16, 1); } else if (r(2) < .1) R('#3d4259', 5, 6, 4, 2); }
    else if (c === 12) { if (v(0, -1) !== 12) R('#3f4459', 0, 0, 16, 5); }
    // Bords : écume, berges et lisières irrégulières
    const bord = (dx, dy, l) => { for (let i = 0; i < 16; i += 2) { const e = l + (V.hash(x * 16 + i, y * 16 + dx * 3 + dy, 9) < .5 ? 1 : 0), a = dx ? (dx < 0 ? 0 : 16 - e) : i, b = dy ? (dy < 0 ? 0 : 16 - e) : i; yield_(a, b, dx ? e : 2, dy ? e : 2); } };
    let col; const yield_ = (a, b, l, h) => R(col, a, b, l, h);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const n = v(dx, dy); if (n === c) continue;
      if (eau(c) && !eau(n) && n !== 9) { col = dy < 0 ? '#8a6f4e' : '#d8f0f2'; bord(dx, dy, dy < 0 ? 3 : 1); if (dy < 0) { g.fillStyle = '#d8f0f2'; for (let i = 0; i < 16; i += 2) g.fillRect(px + i, py + 4 + (r(i) < .5 ? 1 : 0), 2, 1); } }
      else if (c === 1 && n === 0) { col = COL[0]; bord(dx, dy, 2); }
      else if ((c === 5 || c === 2 || c === 7 || c === 13 || c === 8) && (n === 3 || n === 4)) { col = COL[n]; bord(dx, dy, 2); }
      else if (c === 3 && n === 4) { col = COL[4]; bord(dx, dy, 2); }
    }
  };
})(globalThis.V);
