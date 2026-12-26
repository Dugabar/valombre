// Dessins des animaux, colosses, bateaux, meubles et saisons. Chargé après sprites.js.
(function (V) {
  const { dessin, disque, miroir, teinte, humain, bete, feuillage } = V.outils, S = V.S, T = V.T;

  // ---- Familiers et bétail ----
  S.doux_loup = S.fam_loup = bete(e => dessin(26, 18, P => { P('#4a5160', 6 + e, 13, 2, 4); P('#4a5160', 15 - e, 13, 2, 4); P('#737d8e', 4, 7, 13, 6); P('#c9d0da', 5, 11, 11, 2); P('#59626f', 4, 6, 11, 2); P('#737d8e', 0, 4 + e, 5, 3); P('#c9d0da', 0, 4 + e, 2, 1); P('#737d8e', 15, 4, 7, 7); P('#c9d0da', 16, 8, 6, 3); P('#59626f', 16, 1, 2, 4); P('#59626f', 20, 1, 2, 4); P('#5fa8d8', 19, 6, 1, 2); P('#1c2430', 23, 7, 2, 2); P('#c9d0da', 21, 8, 3, 2); P('#d8503a', 14, 10, 3, 2); }));
  S.doux_faucon = S.fam_faucon = bete(e => dessin(24, 18, P => { const y = e ? 9 : 2; P('#6b4a30', 3, y, 7, 4); P('#8a6440', 4, y, 6, 2); P('#4a3222', 1, y + (e ? 3 : 0), 3, 3); P('#6b4a30', 12, y + 1, 5, 3); P('#8a6440', 7, 6, 9, 6); P('#f1e2c4', 9, 9, 7, 3); P('#6b4a30', 9, 10); P('#6b4a30', 12, 11); P('#4a3222', 2, 9, 6, 2); P('#8a6440', 14, 4, 5, 5); P('#f1e2c4', 16, 7, 3, 2); P('#1c2430', 17, 5); P('#ffd34d', 19, 6, 2, 2); P('#ffd34d', 11, 13, 1, 2); }));
  S.poule = bete(e => dessin(14, 13, P => { disque(P, '#f5efe2', 6, 7, 4, 3); P('#d8cba9', 3, 8, 5, 2); P('#f5efe2', 1, 4, 3, 3); P('#f5efe2', 8, 2, 3, 5); P('#d8384a', 8, 1, 3, 1); P('#f0a429', 11, 4, 2, 1); P('#1c2430', 9, 3); P('#d8384a', 10, 5, 1, 2); P('#f0a429', 5 + e, 11, 1, 2); P('#f0a429', 8 - e, 11, 1, 2); }));
  S.mouton = bete(e => dessin(20, 16, P => { P('#3b3540', 5 + e, 12, 2, 3); P('#3b3540', 12 - e, 12, 2, 3); disque(P, '#e4dfd2', 9, 8, 7, 5); disque(P, '#fbf8ef', 8, 6, 5, 3); for (const [x, y] of [[3, 6], [12, 5], [6, 10], [11, 10]]) P('#fbf8ef', x, y, 2, 2); P('#3b3540', 14, 5, 4, 5); P('#3b3540', 13, 4, 2, 2); P('#fff', 16, 6); }));

  // ---- Colosses ----
  S.mammouth = bete(e => dessin(68, 54, P => {
    const a = '#6b4a38', b = '#4a3228', c = '#8a6248', n = '#e8f2fa'; for (const [x, d] of [[13, 0], [23, 1], [34, 1], [43, 0]]) { const u = (d ^ e) ? 2 : 0; P(d ? b : a, x, 34 - u, 8, 16 + u - (d ? 1 : 0)); P('#d9c9b0', x + 1, 48, 6, 2); }
    disque(P, a, 28, 25, 22, 14); disque(P, c, 25, 18, 16, 7); for (let i = 0; i < 12; i++) P(b, 9 + i * 3, 35 + (i * 5 + e) % 4, 2, 4 + i % 3); P(b, 4, 20, 3, 12 + e);
    disque(P, a, 48, 20, 11, 12); disque(P, c, 46, 12, 7, 5); disque(P, n, 27, 12, 9, 2); disque(P, n, 45, 8, 4, 2); disque(P, b, 41, 22, 4, 7); disque(P, c, 41, 20, 2, 4);
    P(a, 56, 22, 5, 14); P(a, 57, 34, 5, 7 + e); P(b, 56, 26, 1, 10); P(a, 60, 40 + e, 4, 3); P('#1c2430', 52, 16, 2, 3); P('#8fe3ff', 52, 16); for (const [x, y, l, h] of [[52, 29, 4, 4], [54, 32, 4, 4], [57, 35, 4, 3], [61, 33, 4, 3], [63, 28, 3, 6]]) { P('#f5ecd2', x, y, l, h); P('#cdbd96', x, y + h - 1, l, 1); }
  }));
  S.tortue = bete(e => dessin(70, 52, P => {
    const a = '#7f9a5a', b = '#5c7440'; for (const [x, d] of [[10, 0], [40, 1]]) { P(b, x - (d ^ e ? 2 : 0), 38, 13, 10); P(a, x - (d ^ e ? 2 : 0), 38, 13, 4); for (let i = 0; i < 3; i++) P('#f1e8d4', x + 1 + i * 4 - (d ^ e ? 2 : 0), 46, 2, 2); }
    P(b, 2, 34, 7, 4); disque(P, '#6d6776', 30, 26, 26, 16); disque(P, '#8d8795', 27, 20, 20, 10); P('#4b4652', 5, 36, 50, 4); for (const [x, y] of [[14, 22], [26, 15], [38, 20], [22, 29], [40, 30], [12, 32]]) { P('#4b4652', x, y, 7, 1); P('#4b4652', x, y, 1, 6); P('#a39dab', x + 2, y + 2, 3, 1); }
    disque(P, '#4c9a50', 24, 11, 13, 4); disque(P, '#78bb58', 20, 9, 7, 2); P('#6b4630', 33, 2, 3, 9); disque(P, '#33784a', 34, 4, 6, 4); disque(P, '#5aa050', 32, 3, 3, 2); P('#a7b1b8', 14, 6, 3, 6); P('#a7b1b8', 13, 5, 5, 2);
    P(a, 53, 28, 8, 8); disque(P, a, 61, 27 + e, 7, 7); disque(P, '#9cb872', 59, 24 + e, 4, 3); P('#1c2430', 63, 24 + e, 2, 3); P('#ffd34d', 63, 24 + e); P(b, 62, 31 + e, 7, 1);
  }));
  S.scarabee = bete(e => dessin(68, 46, P => {
    const a = '#3a5f8a', b = '#26415f', c = '#6fa3cf', o = '#e0a93c'; for (const [x, d] of [[12, 0], [24, 1], [38, 0]]) { const u = (d ^ e) ? 3 : 0; P('#2d2230', x - u, 32, 3, 10); P('#2d2230', x - 2 - u, 41, 5, 2); P('#4b3a50', x + 6 + u, 31, 3, 11); }
    disque(P, b, 27, 23, 23, 13); disque(P, a, 26, 20, 21, 11); disque(P, c, 22, 14, 13, 4); P(b, 25, 9, 2, 24); P(o, 8, 30, 38, 2); for (const x of [13, 20, 33, 40]) P(o, x, 18 + x % 3, 3, 3); disque(P, a, 50, 24, 8, 9); disque(P, c, 48, 20, 5, 3); P('#ff7a3c', 53, 22, 3, 3); P('#ffd34d', 53, 22, 1, 1);
    for (const [x, y, l, h] of [[53, 12, 5, 6], [56, 6, 4, 8], [59, 2, 3, 7], [56, 28, 7, 3], [61, 25 + e, 4, 4]]) { P(o, x, y, l, h); P('#ffe08a', x, y, 1, h); }
  }));
  S.reflet = humain({ peau: '#2a2440', chev: '#120f1e', habit: '#3a2f5a', bas: '#1a162a', oeil: '#d8f0ff', echarpe: '#9f7fe0' });

  // ---- Bateaux : [droite, face, gauche, dos], la coque passe devant le marin ----
  const coque = (c, l) => { const a = dessin(l, 16, P => { for (let i = 0; i < 10; i++) { const r = Math.round((i / 9) ** 2 * 7); P(teinte(c, i < 2 ? .3 : i % 4 === 3 ? -.2 : 0), 1 + r, 2 + i, l - 2 - r * 2, 1); } P(teinte(c, .45), l - 6, 1, 5, 2); P(teinte(c, .45), 1, 1, 4, 2); P('#f4c95d', 6, 5, l - 12, 1); }, '#2b1d18'), b = dessin(24, 18, P => { for (let i = 0; i < 13; i++) { const r = Math.round((i / 12) ** 2 * 8); P(teinte(c, i < 2 ? .3 : i % 4 === 3 ? -.2 : 0), 1 + r, 2 + i, 22 - r * 2, 1); } P(teinte(c, -.35), 11, 4, 2, 11); P('#f4c95d', 3, 5, 18, 1); }, '#2b1d18'); return [a, b, miroir(a), b]; };
  const voile = f => dessin(34, 46, P => { P('#5a3a24', 16, 2, 2, 43); P('#8a5a38', 16, 2, 1, 43); if (f) { for (let i = 0; i < 26; i++) { const w = Math.round(Math.sin((i + 3) / 30 * 3.14) * 13); P(i % 9 < 5 ? '#f7f1e2' : '#d8503a', 18, 6 + i, w, 1); } P('#5a3a24', 17, 32, 14, 1); } else for (let i = 0; i < 26; i++) { const w = 10 + Math.round(Math.sin(i / 26 * 3.14) * 4); P(i % 9 < 5 ? '#f7f1e2' : '#d8503a', 17 - w, 6 + i, w * 2, 1); } P('#d8384a', 18, 1, 6, 3); });
  const vc = voile(1), vf = voile(0); S.bateaux = { barque: { c: coque('#9a5f34', 34) }, voilier: { c: coque('#7a4a6a', 42), v: [vc, vf, miroir(vc), vf] } };
  S.voilier = V.toile(44, 60); { const q = S.voilier.getContext('2d'); q.drawImage(vc, 6, 1); q.drawImage(S.bateaux.voilier.c[0], 1, 43); }
  S.epave = dessin(44, 34, P => { P('#5a3a24', 20, 2, 3, 24); P('#7a5030', 20, 2, 1, 24); P('#5a3a24', 13, 7, 17, 2); for (let i = 0; i < 9; i++) P(i % 3 ? '#cdbfa2' : '#9c8f78', 14 + i % 4, 9 + i, 11 - i % 5 * 2, 1); for (let i = 0; i < 9; i++) P(i % 4 === 3 ? '#3f2818' : '#7a5030', 4 + i, 20 + i, 36 - i * 2, 1); P('#1c2430', 12, 22, 5, 4); P('#1c2430', 28, 23, 6, 3); P('#4f8f58', 7, 21, 4, 2); P('#4f8f58', 25, 27, 5, 1); });

  // ---- Meubles : posés sur leurs pieds, au centre de la case ----
  const M = V.S.meubles = {}, meuble = (k, w, h, f) => { M[k] = dessin(w, h, f); };
  M.tapis = dessin(18, 18, P => { P('#a83a4a', 1, 1, 16, 16); P('#e8c36a', 2, 2, 14, 1); P('#e8c36a', 2, 15, 14, 1); P('#e8c36a', 2, 2, 1, 14); P('#e8c36a', 15, 2, 1, 14); disque(P, '#e8c36a', 9, 9, 4, 4); disque(P, '#46659a', 9, 9, 2, 2); }, null);
  meuble('lit', 18, 28, P => { P('#7a4a2e', 1, 1, 16, 26); P('#a87245', 1, 1, 16, 5); P('#f7f1e6', 3, 6, 12, 6); P('#d8d0c0', 3, 11, 12, 1); P('#46659a', 2, 12, 14, 11); P('#6f8fc4', 2, 12, 14, 2); P('#f4c95d', 8, 16, 2, 3); P('#5a3a24', 1, 23, 16, 4); });
  meuble('table', 20, 18, P => { P('#5a3a24', 3, 9, 2, 8); P('#5a3a24', 15, 9, 2, 8); P('#c08a56', 1, 4, 18, 6); P('#e8c290', 1, 4, 18, 1); P('#7a5030', 1, 9, 18, 1); P('#f7f1e6', 5, 5, 5, 2); P('#d8503a', 12, 2, 3, 4); });
  meuble('chaise', 14, 20, P => { P('#5a3a24', 3, 12, 2, 7); P('#5a3a24', 9, 12, 2, 7); P('#9a5f34', 2, 2, 10, 9); P('#c98647', 3, 3, 8, 2); P('#5a3a24', 4, 6, 6, 3); P('#d8503a', 2, 11, 10, 3); });
  meuble('etagere', 20, 32, P => { P('#7a4a2e', 1, 1, 18, 30); P('#a87245', 1, 1, 18, 2); for (const y of [4, 13, 22]) { P('#3f2818', 3, y, 14, 7); P('#c08a56', 2, y + 7, 16, 1); for (let i = 0; i < 6; i++) P(['#d8503a', '#46659a', '#e8c36a', '#4f8f58', '#8a5fc0', '#e6dcc8'][(i * 5 + y) % 6], 3 + i * 2 + (i > 3 ? 1 : 0), y + 1 + (i + y) % 2, 2, 6 - (i + y) % 2); } });
  meuble('cheminee', 26, 32, P => { P('#6f7882', 2, 6, 22, 25); P('#929ca5', 1, 4, 24, 5); P('#c3ccd2', 1, 4, 24, 1); for (const [x, y] of [[3, 11], [18, 10], [4, 18], [19, 17], [3, 25], [19, 24]]) P('#929ca5', x, y, 4, 3); P('#10151d', 7, 14, 12, 16); P('#6b4630', 8, 27, 10, 2); P('#ff7a3c', 9, 20, 8, 7); P('#ffd34d', 11, 22, 4, 5); P('#f4c95d', 5, 1, 2, 3); P('#7dbb57', 18, 1, 4, 3); });
  meuble('plante', 18, 26, P => { P('#b86a45', 5, 17, 8, 8); P('#d98d62', 4, 16, 10, 2); disque(P, '#33784a', 9, 9, 7, 7); disque(P, '#5aa050', 7, 7, 4, 4); P('#8fd068', 5, 4, 3, 2); P('#8fd068', 11, 7, 3, 2); });
  meuble('lampe', 14, 28, P => { P('#5b646f', 6, 12, 2, 13); P('#8a949c', 3, 24, 8, 2); disque(P, '#ffb04a', 7, 7, 5, 5); disque(P, '#fff2c0', 6, 6, 2, 3); P('#5b646f', 4, 1, 6, 2); });
  meuble('coffre', 20, 18, P => { P('#8a3a4a', 1, 7, 18, 10); P('#b85a5f', 1, 3, 18, 5); P('#d98a80', 2, 3, 16, 1); P('#f4c95d', 1, 8, 18, 1); P('#f4c95d', 4, 3, 2, 14); P('#f4c95d', 14, 3, 2, 14); P('#ffe08a', 8, 7, 4, 4); });
  meuble('horloge', 16, 34, P => { P('#7a4a2e', 2, 3, 12, 30); P('#a87245', 1, 2, 14, 3); P('#c98647', 3, 5, 10, 1); disque(P, '#f7f1e6', 8, 11, 4, 4); P('#1c2430', 8, 8, 1, 4); P('#1c2430', 8, 11, 3, 1); P('#3f2818', 5, 18, 6, 11); P('#f4c95d', 7, 18, 1, 6); disque(P, '#f4c95d', 8, 25, 2, 2); });
  meuble('armure', 18, 32, P => { P('#5a3a24', 4, 28, 10, 3); P('#a7b1b8', 5, 2, 8, 8); P('#1c2430', 6, 5, 6, 2); P('#d8384a', 8, 0, 2, 3); P('#8d979f', 2, 10, 14, 10); P('#c3ccd2', 4, 10, 4, 9); P('#5b646f', 2, 17, 14, 2); P('#f4c95d', 7, 12, 4, 4); P('#8d979f', 4, 20, 4, 8); P('#8d979f', 10, 20, 4, 8); });
  const trophee = (k, f) => meuble(k, 20, 32, P => { P('#7a4a2e', 2, 24, 16, 7); P('#a87245', 2, 23, 16, 2); P('#f4c95d', 7, 27, 6, 2); f(P); });
  trophee('t_relique', P => { disque(P, '#8d979f', 10, 13, 7, 8); P('#1c2430', 5, 11, 4, 3); P('#1c2430', 11, 11, 4, 3); P('#ff7a3c', 6, 12, 2, 1); P('#ff7a3c', 12, 12, 2, 1); P('#5b646f', 7, 17, 6, 1); });
  trophee('t_b1001', P => { P('#4f8f3f', 3, 15, 14, 5); for (const x of [3, 7, 11, 15]) { P('#4f8f3f', x, 8, 2, 8); P('#f1e8d4', x, 6, 2, 3); } P('#7dbb57', 3, 15, 14, 1); P('#e2384a', 8, 16, 4, 3); });
  trophee('t_b1002', P => { disque(P, '#2b5a68', 10, 14, 7, 7); disque(P, '#6fc0c0', 9, 12, 5, 4); P('#d9a441', 4, 14, 12, 1); P('#d9f2f2', 6, 9, 3, 2); });
  trophee('t_b1003', P => { disque(P, '#4b4048', 10, 14, 7, 7); disque(P, '#ff7a3c', 10, 14, 4, 5); disque(P, '#ffd34d', 10, 15, 2, 3); P('#6d5f66', 4, 8, 5, 2); });
  trophee('t_corbeau', P => { for (let i = 0; i < 17; i++) P(i % 4 === 3 ? '#5a4f80' : '#2f2a44', 6 + Math.round(i * .3), 5 + i, 6 - Math.round(i * .25), 1); P('#a58be0', 9, 5, 1, 17); });
  trophee('t_mammouth', P => { for (const [x, y, l, h] of [[3, 16, 5, 5], [6, 19, 6, 3], [11, 16, 4, 5], [14, 10, 3, 8], [15, 5, 2, 6]]) { P('#f5ecd2', x, y, l, h); P('#cdbd96', x, y + h - 1, l, 1); } P('#f4c95d', 3, 15, 5, 2); });
  trophee('t_tortue', P => { disque(P, '#6d6776', 10, 15, 8, 7); disque(P, '#8d8795', 9, 13, 5, 4); P('#4b4652', 5, 14, 10, 1); P('#4b4652', 10, 9, 1, 12); disque(P, '#4c9a50', 9, 9, 4, 2); });
  trophee('t_scarabee', P => { for (const [x, y, l, h] of [[6, 16, 7, 6], [9, 11, 5, 6], [12, 6, 4, 6], [14, 3, 2, 4]]) { P('#e0a93c', x, y, l, h); P('#ffe08a', x, y, 1, h); } P('#3a5f8a', 5, 20, 10, 3); });
  meuble('fe_printemps', 20, 34, P => { P('#c98647', 9, 3, 2, 29); P('#7a4a2e', 5, 31, 10, 2); disque(P, '#5aa050', 10, 5, 6, 3); for (const [x, y, c] of [[4, 4, '#ff8aa8'], [9, 2, '#fff'], [14, 4, '#ffd34d']]) P(c, x, y, 2, 2); for (let i = 0; i < 18; i++) { P('#ff8aa8', 9 - Math.round(i * .4), 8 + i, 1, 1); P('#8fb0ff', 10 + Math.round(i * .4), 8 + i, 1, 1); } });
  meuble('fe_ete', 20, 24, P => { for (const [y, l] of [[3, 5], [6, 7], [10, 8], [14, 8], [18, 7]]) { P('#e0a11d', 10 - l, y, l * 2, 4); P('#ffd36a', 10 - l, y, l * 2, 1); } P('#3f2818', 8, 15, 4, 4); P('#1c2430', 3, 5, 2, 1); P('#1c2430', 16, 9, 2, 1); });
  meuble('fe_automne', 22, 20, P => { disque(P, '#d9702a', 11, 12, 9, 7); disque(P, '#f29a45', 9, 10, 4, 5); P('#b5561c', 11, 5, 1, 14); P('#4f8f3f', 10, 1, 3, 5); P('#ffe08a', 5, 10, 4, 3); P('#ffe08a', 13, 10, 4, 3); P('#ffe08a', 7, 15, 8, 2); });
  meuble('fe_hiver', 22, 26, P => { for (let i = 0; i < 20; i++) { const a = i / 20 * 6.28; disque(P, i & 1 ? '#2f6f4a' : '#4c9a50', 11 + Math.cos(a) * 7 | 0, 11 + Math.sin(a) * 7 | 0, 2, 2); } for (const [x, y] of [[4, 7], [15, 5], [17, 13], [7, 17]]) P('#e2384a', x, y, 2, 2); P('#d8384a', 7, 18, 8, 3); P('#d8384a', 6, 20, 3, 5); P('#d8384a', 13, 20, 3, 5); });

  // ---- Faille, souvenir, arbres des saisons ----
  S.faille = [0, 1].map(e => dessin(26, 40, P => { for (let i = 0; i < 34; i++) { const w = Math.round(Math.sin((i + 1) / 35 * 3.14) * (e ? 9 : 7)), x = 13 + Math.round(Math.sin(i * .5 + e) * 1.5); P('#8a5fc0', x - w, 3 + i, w * 2, 1); if (w > 2) P('#2a1840', x - w + 2, 3 + i, w * 2 - 4, 1); if (w > 5) P(i % 5 ? '#120a22' : '#c89aff', x - w + 4, 3 + i, w * 2 - 8, 1); } }));
  S.souvenir = dessin(16, 18, P => { disque(P, '#8a5fc0', 8, 9, 6, 6); disque(P, '#d8c0ff', 7, 8, 3, 3); P('#fff', 6, 6, 2, 2); });
  S.arbresSaison = { automne: [feuillage(3, ['#8a3f22', '#b9612a', '#dc8c38', '#f3bd5c']), feuillage(8, ['#8a5a1f', '#b8832a', '#dcaa3c', '#f5d470']), feuillage(21, ['#7a2f28', '#a84436', '#cf6548', '#ee9a70'])], hiver: [feuillage(3, ['#5f7f8a', '#9fb9c4', '#dfeaf1', '#ffffff']), feuillage(8, ['#4f6f72', '#8aa6ac', '#c8dae2', '#fbfdff'])], printemps: [feuillage(13, ['#96506f', '#c2708f', '#e29ab0', '#f9ccd4']), feuillage(9, ['#3a7a48', '#5a9a50', '#f0c8d4', '#ffffff'])] };

  // ---- Bâtiments du bétail ----
  const avant = V.dessinBat, cache = new Map(), MUR = [0, '#a9784e', '#e2cfa6', '#b9c0c6'], TOIT = [0, '#d2a24c', '#c4513a', '#46659a'];
  V.dessinBat = (t, age, niv, style) => {
    if (t !== 'poulailler' && t !== 'bergerie') return avant(t, age, niv, style); const k = t + age; if (cache.has(k)) return cache.get(k); const H = 10, l = V.BATIMENTS[t].l * T, h = V.BATIMENTS[t].h * T + H, sol = t === 'bergerie' ? '#86b85a' : '#cbaa70';
    const c = dessin(l + 2, h + 2, P0 => {
      const P = (q, x, y, a, b) => P0(q, x + 1, y + 1, a, b); P(sol, 0, H + 6, l, h - H - 6); for (let i = 0; i < 9; i++) P(teinte(sol, i & 1 ? .2 : -.15), 2 + i * 7 % (l - 5), H + 12 + i * 5 % (h - H - 14), 3, 1);
      const L = t === 'bergerie' ? 26 : 18; P(MUR[age], 2, 10, L - 4, 13); P(teinte(MUR[age], -.2), 2, 21, L - 4, 2); for (let i = 0; i < 9; i++) P(teinte(TOIT[age], i % 4 === 3 ? -.2 : i < 2 ? .25 : 0), Math.round((1 - i / 9) * 3), 2 + i, L - Math.round((1 - i / 9) * 6), 1); P('#2b1d18', L / 2 - 3, 15, 6, 8);
      if (t === 'poulailler') P('#c08a56', L / 2 - 2, 22, 4, 5); else { P('#e8c34d', L + 4, 13, 10, 4); P('#c99a2c', L + 4, 16, 10, 1); }
      for (let x = 0; x < l; x += 6) { P('#8a5a38', x, h - 6, 2, 6); if (x > L) P('#8a5a38', x, H + 2, 2, 5); } P('#b9854f', 0, h - 5, l, 1); P('#b9854f', 0, h - 2, l, 1); P('#b9854f', L, H + 3, l - L, 1); P('#8a5a38', l - 2, H + 2, 2, h - H - 2);
    });
    const r = { c, H }; cache.set(k, r); return r;
  };

  // ---- Icônes ----
  const I = {
    laine: P => { disque(P, '#e4dfd2', 7, 8, 5, 4); disque(P, '#fbf8ef', 6, 6, 4, 3); P('#c9bfa8', 4, 9, 6, 1); P('#c9bfa8', 5, 7, 5, 1); P('#d8503a', 10, 10, 3, 1); },
    ancre: P => { P('#eef3f6', 6, 2, 2, 10); P('#eef3f6', 4, 4, 6, 1); P('#c3ccd2', 5, 1, 4, 1); P('#c3ccd2', 2, 8, 2, 3); P('#c3ccd2', 10, 8, 2, 3); P('#c3ccd2', 3, 11, 8, 2); },
    patte: P => { disque(P, '#e8c290', 7, 9, 3, 2); for (const x of [2, 5, 8, 11]) P('#e8c290', x, x === 2 || x === 11 ? 5 : 3, 2, 3); },
    maison: P => { P('#e2cfa6', 3, 7, 8, 6); for (let i = 0; i < 5; i++) P('#c4513a', 6 - i, 2 + i, 2 + i * 2, 1); P('#7a4a2e', 6, 9, 3, 4); },
  };
  for (const k in I) if (!V.icones[k]) { V.icones[k] = dessin(14, 14, I[k]); V.url[k] = V.vue(V.icones[k]); }
  V.SAISON_SOL = { ete: [226, 206, 88, .13], automne: [206, 142, 62, .3], hiver: [240, 246, 252, .55] };
})(globalThis.V);
