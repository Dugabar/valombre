// Dessins des nouvelles armes, familles de tenue, bêtes et montures, et la page Tenue. Chargé après panneaux.js.
(function (V) {
  const S = V.S, J = V.J, { monture, palir, dessin, disque, miroir, humain, bete } = V.outils, { recette, puces, PAN, ligne, bout, ic } = V.pan;

  // ---- Monstres ----
  S.taupe = bete(e => dessin(22, 16, P => { disque(P, '#5a4640', 10, 10, 8, 4); disque(P, '#7a6058', 9, 8, 6, 2); P('#e8a0a0', 18, 9, 3, 2); P('#1c2430', 15, 7, 1, 1); for (const x of [5, 13]) { P('#e8c0a8', x + (e ? 1 : 0), 13, 3, 2); P('#fff', x + (e ? 1 : 0) + 3, 14); } }));
  S.epouvantail = humain({ peau: '#d9b878', chev: '#e0b84a', habit: '#8a4a2e', bas: '#c9a050', casque: '#b98a3c', bord: true, oeil: '#c22a1a', echarpe: '#c8452f' });
  S.grossegelee = bete(e => dessin(30, 26, P => { const h = e ? 8 : 10, l = e ? 13 : 11; disque(P, '#2f8f98', 15, 24 - h, l, h); P('#2f8f98', 15 - l, 20, l * 2, 4); disque(P, '#5cc4bc', 13, 22 - h, l - 5, h - 4); disque(P, '#8fe6d8', 11, 19 - h, 3, 2); P('#1c2430', 13, 15, 3, 3); P('#1c2430', 20, 15, 3, 3); P('#fff', 13, 15); P('#fff', 20, 15); P('#1c2430', 15, 20, 6, 1); }));
  S.champi = bete(e => dessin(20, 20, P => { P('#efe2c4', 6, 11, 8, 6); P('#d2bf98', 6, 16, 8, 1); P('#c9b48c', 6 + e, 17, 2, 2); P('#c9b48c', 12 - e, 17, 2, 2); disque(P, '#8a3fa0', 10, 7, 8, 4); disque(P, '#b065c4', 9, 5, 5, 2); for (const [x, y] of [[4, 7], [9, 4], [14, 7]]) P('#f4e8ff', x, y, 2, 2); P('#1c2430', 9, 12, 1, 2); P('#1c2430', 12, 12, 1, 2); }));
  S.grizzli = bete(e => dessin(32, 22, P => { for (const [x, d] of [[5, 1], [9, -1], [18, 1], [22, -1]]) P('#4a3020', x + (e ? d : 0), 16, 4, 5); disque(P, '#7a5236', 14, 11, 11, 6); disque(P, '#94694a', 13, 8, 8, 2); P('#7a5236', 20, 5, 9, 8); P('#4a3020', 20, 3, 3, 3); P('#4a3020', 26, 3, 3, 3); P('#c9a27a', 27, 9, 4, 3); P('#1c2430', 30, 9); P('#ffd34d', 25, 7, 1, 1); P('#fff', 28, 12); }));
  S.sangsue = bete(e => dessin(20, 10, P => { for (let i = 0; i < 6; i++) disque(P, i & 1 ? '#7a2f4a' : '#94405c', 3 + i * 2.6 | 0, 6 - ((i + e) & 1), 2, 2); P('#e8607a', 17, 5, 2, 3); P('#fff', 17, 5); P('#fff', 17, 7); }));
  S.sorciere = humain({ peau: '#8fb06a', chev: '#4a4458', habit: '#4a2f68', bas: '#2c2140', casque: '#38234f', bord: true, plumet: '#38234f', oeil: '#e8ff6a' });
  S.yeti = bete(e => dessin(30, 30, P => { P('#b8cfdc', 8 + e, 22, 5, 7); P('#b8cfdc', 17 - e, 22, 5, 7); disque(P, '#e6f1f7', 15, 16, 10, 8); disque(P, '#ffffff', 13, 12, 6, 4); P('#dbe9f1', 2, 13 + e, 5, 9); P('#dbe9f1', 23, 13 - e, 5, 9); P('#6f8fa4', 2, 21 + e, 5, 2); P('#6f8fa4', 23, 21 - e, 5, 2); disque(P, '#e6f1f7', 17, 7, 7, 5); P('#7fa8c4', 14, 6, 9, 5); P('#ff5a48', 16, 7, 1, 2); P('#ff5a48', 20, 7, 1, 2); P('#fff', 17, 10); P('#fff', 20, 10); P('#c9b48c', 9, 1, 2, 4); P('#c9b48c', 23, 1, 2, 4); }));
  S.vautour = bete(e => dessin(28, 20, P => { const y = e ? 10 : 2; P('#3a2c30', 1, y, 9, 4); P('#4c3a3e', 3, y + (e ? -1 : 3), 7, 3); P('#3a2c30', 16, y, 7, 4); disque(P, '#4c3a3e', 13, 10, 6, 4); P('#f0e8dc', 16, 6, 4, 3); P('#d98a8a', 19, 4, 5, 4); P('#ffd34d', 21, 5); P('#f0b429', 24, 5, 2, 3); P('#d98a4a', 11, 14, 1, 3); P('#d98a4a', 14, 14, 1, 3); }));
  S.chacal = palir(S.loup, '#e0983c', .55);
  S.troll = bete(e => dessin(32, 32, P => { P('#4a5a48', 8 + e, 24, 6, 7); P('#4a5a48', 18 - e, 24, 6, 7); disque(P, '#6f8868', 16, 18, 10, 8); disque(P, '#8aa480', 14, 14, 6, 3); P('#8a5a38', 7, 22, 18, 4); P('#6f8868', 2, 15 + e, 6, 10); P('#6f8868', 24, 15 - e, 6, 10); P('#8d8795', 25, 5 - e, 6, 11); P('#b8b2c0', 25, 5 - e, 2, 11); P('#6f8868', 11, 4, 11, 9); P('#5a7054', 11, 12, 11, 1); P('#6f8868', 8, 6, 3, 3); P('#ffd34d', 15, 7, 2, 2); P('#ffd34d', 20, 7, 2, 2); P('#fff', 15, 10, 1, 2); P('#fff', 20, 10, 1, 2); P('#8aa480', 18, 8, 2, 3); }));
  S.pirate = humain({ peau: '#d9a274', chev: '#c8302a', habit: '#e8e2d4', bas: '#2f4a7a', echarpe: '#c8302a', oeil: '#1c2430' });
  S.meduse = bete(e => dessin(20, 22, P => { disque(P, '#c86ab8', 10, 8, 8, 6); P('#c86ab8', 3, 9, 14, 3); disque(P, '#eaa4e0', 8, 5, 4, 2); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) P(j & 1 ? '#eaa4e0' : '#c86ab8', 4 + i * 4 + ((j >> 1) + i + e & 1), 12 + j); P('#1c2430', 11, 8, 1, 2); P('#1c2430', 14, 8, 1, 2); }));
  S.diablotin = bete(e => dessin(24, 22, P => { const y = e ? 9 : 3; P('#7a1f1a', 1, y, 6, 5); P('#7a1f1a', 17, y, 6, 5); P('#5a1512', 3, y + 4, 4, 2); P('#5a1512', 17, y + 4, 4, 2); disque(P, '#d8402a', 12, 13, 5, 5); P('#d8402a', 8, 4, 8, 7); P('#ffd9a0', 7, 1, 2, 4); P('#ffd9a0', 15, 1, 2, 4); P('#ffe95a', 11, 6, 1, 2); P('#ffe95a', 14, 6, 1, 2); P('#fff', 12, 9, 3, 1); P('#7a1f1a', 9, 18, 2, 3); P('#7a1f1a', 13, 18, 2, 3); }));
  S.magma = bete(e => dessin(24, 20, P => { const h = e ? 6 : 8, l = e ? 10 : 9; disque(P, '#5a2a24', 12, 18 - h, l, h); P('#5a2a24', 12 - l, 15, l * 2, 3); for (const [x, y, w] of [[6, 10, 4], [9, 13, 6], [14, 8, 3], [5, 16, 5], [15, 16, 4]]) P('#ff8a2c', x, y, w, 1); P('#ffd34d', 10, 14, 3, 1); P('#ffe95a', 11, 10, 2, 2); P('#ffe95a', 16, 10, 2, 2); }));
  S.rampant = bete(e => dessin(28, 14, P => { for (let i = 0; i < 6; i++) { P('#d98a4a', 3 + i * 4 + ((i + e) & 1), 10, 1, 3); disque(P, i & 1 ? '#6a4a7a' : '#80609a', 4 + i * 4, 7 - ((i + e) & 1), 3, 3); } P('#c8452f', 22, 4, 4, 5); P('#ffd34d', 24, 5); P('#ffd9a0', 26, 8, 2, 1); P('#d98a4a', 24, 1, 1, 3); }));

  // ---- Animaux à apprivoiser ----
  const doux = (k, f) => { S['doux_' + k] = S['fam_' + k] = bete(f); };
  doux('renard', e => dessin(26, 17, P => { P('#3a2a2a', 7 + e, 12, 2, 4); P('#3a2a2a', 15 - e, 12, 2, 4); P('#e0782c', 5, 7, 12, 5); P('#fff2e0', 7, 11, 9, 1); P('#e0782c', 0, 4 + e, 6, 4); P('#fff2e0', 0, 4 + e, 2, 3); P('#e0782c', 15, 4, 7, 6); P('#fff2e0', 18, 8, 5, 2); P('#3a2a2a', 16, 1, 2, 3); P('#3a2a2a', 20, 1, 2, 3); P('#1c2430', 19, 6, 1, 2); P('#1c2430', 23, 7); }));
  doux('ours', e => dessin(28, 20, P => { for (const [x, d] of [[5, 1], [9, -1], [16, 1], [20, -1]]) P('#5a3a28', x + (e ? d : 0), 14, 3, 5); disque(P, '#a0704a', 12, 10, 9, 5); disque(P, '#b98a60', 11, 8, 6, 2); P('#a0704a', 17, 4, 8, 8); P('#5a3a28', 17, 2, 3, 3); P('#5a3a28', 23, 2, 2, 3); P('#e8c8a0', 22, 8, 4, 3); P('#1c2430', 25, 8); P('#1c2430', 21, 6, 1, 2); }));
  doux('hibou', e => dessin(24, 20, P => { const y = e ? 9 : 2; P('#6a5a78', 1, y, 6, 5); P('#6a5a78', 17, y, 6, 5); disque(P, '#8a7a9a', 12, 11, 6, 6); disque(P, '#d8cce4', 12, 13, 3, 3); P('#6a5a78', 7, 2, 2, 4); P('#6a5a78', 15, 2, 2, 4); P('#ffd34d', 8, 6, 3, 3); P('#ffd34d', 13, 6, 3, 3); P('#1c2430', 9, 7); P('#1c2430', 14, 7); P('#f0a030', 11, 9, 2, 2); }));
  doux('loutre', e => dessin(28, 14, P => { P('#4a3428', 7 + e, 10, 3, 3); P('#4a3428', 17 - e, 10, 3, 3); P('#7a5a44', 5, 5, 15, 6); P('#c9a888', 7, 9, 12, 2); P('#4a3428', 0, 7 - e, 6, 2); P('#7a5a44', 18, 2, 7, 7); P('#e8d0b4', 21, 5, 5, 3); P('#4a3428', 18, 1, 2, 2); P('#1c2430', 22, 4); P('#1c2430', 25, 5); }));
  doux('lezard', e => dessin(26, 14, P => { P('#8a2f1c', 7 + e, 9, 2, 4); P('#8a2f1c', 15 - e, 9, 2, 4); P('#e2582c', 5, 5, 13, 5); P('#ffb04a', 6, 8, 11, 2); P('#e2582c', 0, 6 + e, 6, 2); P('#ffe08a', 0, 4 + e, 2, 3); P('#e2582c', 17, 3, 7, 5); for (const x of [7, 10, 13]) P('#ffd34d', x, 3, 2, 2); P('#1c2430', 21, 4, 1, 2); }));

  // ---- Montures ----
  Object.assign(S.montures, {
    lama: monture({ c: '#f0e2c8', cr: '#c9a878', oreilles: '#c9a878' }), licorne: monture({ c: '#fbf7ff', cr: '#d8a0f0', corne: '#ffd34d' }),
  });
  // Deux bêtes plus basses que les chevaux : seul le profil change
  const profil = (o, f) => { const m = monture(o), cote = [0, 1].map(e => dessin(34, 28, P => { f(P, e); P('#8a3a2a', 12, 10, 8, 3); P('#d9a441', 12, 13, 8, 1); })); return [cote, m[1], cote.map(miroir), m[3]]; };
  const pattes = (P, e, c, s, y, h) => { for (const [x, d] of [[6, 1], [11, -1], [20, -1], [24, 1]]) { P(d > 0 ? s : c, x + (e ? d * 2 : 0), y, 3, h); P('#1c1e2c', x + (e ? d * 2 : 0), 26, 4, 1); } };
  S.montures.panthere = profil({ c: '#3a3f58', cr: '#23263a', oeil: '#7cf07a' }, (P, e) => { pattes(P, e, '#3a3f58', '#23263a', 18, 9); P('#3a3f58', 4, 12, 22, 7); P('#565c7c', 6, 12, 17, 2); P('#23263a', 6, 18, 18, 1); P('#3a3f58', 0, 6 + e, 2, 8); P('#3a3f58', 1, 12 + e, 4, 2); P('#3a3f58', 23, 7, 9, 8); P('#565c7c', 24, 7, 6, 1); P('#23263a', 24, 4, 2, 3); P('#23263a', 29, 4, 2, 3); P('#7cf07a', 29, 9, 1, 2); P('#8a8fae', 30, 12, 3, 2); P('#fff', 31, 14); });
  S.montures.laie = profil({ c: '#7a5644', cr: '#3a2820' }, (P, e) => { pattes(P, e, '#7a5644', '#54382c', 19, 8); disque(P, '#7a5644', 14, 15, 11, 5); P('#9a7260', 6, 12, 16, 2); P('#3a2820', 6, 9, 17, 2); P('#3a2820', 1, 11 + e, 3, 2); P('#7a5644', 22, 9, 8, 9); P('#9a7260', 29, 13, 4, 4); P('#3a2820', 32, 14, 1, 2); P('#3a2820', 22, 6, 3, 4); P('#1c2430', 27, 11, 1, 2); P('#fff2d8', 29, 16, 1, 3); P('#fff2d8', 30, 18, 2, 1); });

  // ---- Icônes ----
  const manche = P => { for (let i = 0; i < 9; i++) P('#8a5a38', 1 + i, 12 - i, 2, 1); }, I = {
    dague: P => { for (let i = 0; i < 5; i++) P('#d5dee5', 6 + i, 7 - i, 2, 1); P('#fff', 10, 3); P('#f0b429', 4, 6, 2, 2); P('#f0b429', 7, 9, 2, 1); P('#8a5a38', 3, 9, 3, 2); },
    faux: P => { manche(P); P('#d5dee5', 2, 1, 8, 2); P('#fff', 3, 1, 6, 1); P('#d5dee5', 1, 2, 2, 3); P('#d5dee5', 9, 2, 2, 2); },
    arbalete: P => { P('#8a5a38', 1, 6, 10, 2); P('#6b4630', 1, 8, 4, 2); P('#8d979f', 8, 1, 2, 3); P('#8d979f', 9, 3, 2, 8); P('#8d979f', 8, 10, 2, 3); P('#f5ead2', 6, 3, 1, 8); P('#d5dee5', 10, 6, 3, 1); },
    sceptre: P => { manche(P); P('#bff0ff', 9, 1, 3, 5); P('#5cc4f0', 8, 2, 1, 3); P('#5cc4f0', 12, 2, 1, 3); P('#fff', 10, 1, 1, 3); P('#d5dee5', 7, 5, 3, 1); },
    capuche: P => { disque(P, '#5f8a4a', 7, 6, 5, 5); P('#5f8a4a', 2, 7, 10, 5); P('#7fae66', 4, 2, 4, 2); P('#2a3a24', 5, 6, 5, 5); },
    chapeau: P => { P('#d9b45a', 4, 3, 6, 5); P('#f0d080', 4, 3, 2, 4); P('#c8452f', 4, 6, 6, 1); P('#d9b45a', 1, 8, 12, 2); P('#a8842f', 1, 10, 12, 1); },
    cotte: P => { P('#7a5238', 3, 2, 8, 10); P('#7a5238', 1, 3, 2, 4); P('#7a5238', 11, 3, 2, 4); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) P('#aeb9c2', 3 + i * 2 + (j & 1), 4 + j * 2); P('#a87848', 5, 2, 4, 1); },
    robe: P => { P('#7a5fb0', 4, 1, 6, 5); P('#7a5fb0', 3, 6, 8, 4); P('#7a5fb0', 2, 10, 10, 3); P('#7a5fb0', 1, 3, 3, 4); P('#7a5fb0', 10, 3, 3, 4); P('#a58be0', 4, 2, 1, 10); P('#ffd34d', 6, 1, 2, 12); },
    mitaines: P => { P('#d9a441', 3, 6, 7, 5); for (const x of [3, 5, 7]) { P('#f0c090', x, 2, 1, 2); P('#d9a441', x, 4, 1, 2); } P('#d9a441', 11, 6, 2, 3); P('#8a5a38', 3, 11, 7, 1); },
    moufles: P => { P('#7fc4e8', 3, 2, 7, 9); P('#7fc4e8', 10, 5, 3, 4); P('#d8f4ff', 4, 3, 2, 5); P('#fff', 2, 10, 9, 3); },
    course: P => { P('#4fb0a0', 4, 4, 4, 5); P('#4fb0a0', 4, 8, 8, 3); P('#fff', 4, 11, 9, 1); P('#f4c95d', 7, 8, 1, 2); P('#f4c95d', 9, 8, 1, 2); P('#d8f0e2', 0, 5, 3, 1); P('#d8f0e2', 1, 8, 2, 1); },
    sabots: P => { P('#b07a48', 2, 6, 5, 6); P('#b07a48', 5, 8, 7, 4); P('#d9a870', 2, 6, 4, 1); P('#5b646f', 2, 12, 10, 1); P('#5b646f', 9, 8, 1, 4); },
    rondache: P => { disque(P, '#a87245', 7, 7, 5, 5); disque(P, '#c98a55', 6, 6, 3, 3); disque(P, '#d5dee5', 7, 7, 2, 2); },
    pavois: P => { P('#6d7a88', 2, 1, 10, 12); P('#aeb9c2', 3, 2, 8, 10); P('#c8452f', 6, 2, 2, 10); P('#c8452f', 3, 5, 8, 2); P('#e8eef2', 3, 2, 1, 10); },
  };
  for (const k in I) { V.icones[k] = dessin(14, 14, I[k]); V.url[k] = V.vue(V.icones[k]); }

  // ---- Ce que l'étal, le Sac et la page Tenue ont en commun ----
  const niv = V.nivDe = r => V.TENUE[r.equip] ? V.nivTenue(J.moi, r.equip, r.fam)[0] : J.moi.eq[r.equip] || 0, assez = r => Object.entries(r.cout).every(([k, n]) => J.avoir(k) >= n);
  const genre = r => Object.keys(V.RECETTES).filter(k => V.RECETTES[k].equip === r.equip && (V.RECETTES[k].fam || '') === (r.fam || '')).sort((a, b) => V.RECETTES[a].niv - V.RECETTES[b].niv);
  V.icPiece = r => r.fam || r.equip || r.objet || r.res;
  V.pucesRecette = r => puces(r.equip, r.niv, V.TENUE[r.equip] && V.nivTenue(J.moi, r.equip, r.fam)[1], true, r.fam || '');
  // Le niveau suivant d'un genre, et le plus haut que l'on peut déjà payer
  V.proche = k => { const r = V.RECETTES[k], l = genre(r).filter(q => V.RECETTES[q].niv > niv(r)); return k === l[0] || k === l.filter(q => assez(V.RECETTES[q])).pop(); };
  // Pareil à l'étal, parmi ce qui s'y vend et avec l'or du moment
  V.prochaine = k => { const r = V.RECETTES[k], l = genre(r).filter(q => q in V.ETAL && V.RECETTES[q].niv > niv(r)); return k === l[0] || k === l.filter(q => V.ETAL[q] <= J.avoir('or')).pop(); };

  // ---- Page Tenue : un emplacement à la fois ----
  let vue = 'casque'; V.gestes = V.gestes || {};
  Object.assign(V.gestes, { place: a => { vue = a.t; }, vetir: a => J.net.envoyer({ k: 'vetir', t: a.t, f: a.fam }), prendre: a => V.prendreArme(a.arme), rangerArme: a => V.ranger(a.arme) });
  const nom = (t, fam, n) => fam ? V.RECETTES[fam + n].nom : V.NOMS_TENUE[t][n];
  PAN.tenue = () => {
    const m = J.moi, t = vue, p = V.pieceMise(m, t), fams = ['', ...Object.keys(V.FAMILLES[t])], FORT = { casque: 'Protection', armure: 'Protection', gants: 'Dégâts', bottes: 'Équilibre', bouclier: 'Équilibre' };
    const pieces = fams.filter(f => V.nivTenue(m, t, f)[0]).map(f => { const [n, exc] = V.nivTenue(m, t, f), ici = f === p.fam; return ligne(ic(f || t, 32), nom(t, f, n) + (exc ? ' exceptionnelle' : ''), puces(t, n, exc, !ici, f), ici ? '<em>Portée</em>' : bout({ fait: 'vetir', t, fam: f }, 'Porter')); });
    const lieu = r => r.forge ? 'À la forge' : r.etabli ? 'À l’établi ou à la forge' : '';
    return `<div class="rang">${Object.keys(V.TENUE).map(k => `<button type="button" class="regle" data-a='${JSON.stringify({ fait: 'place', t: k })}' aria-pressed="${k === t}">${V.TENUE[k].nom}</button>`).join('')}</div>
      <h3>Ce que tu as</h3><ul>${pieces.join('') || '<li><div><small>Rien pour l’instant à cet emplacement.</small></div></li>'}</ul>
      <p class="note">Tu gardes toutes tes pièces : change quand tu veux. En vert ou en rouge, l’écart avec celle que tu portes.</p>
      ${fams.map(f => { const l = Object.keys(V.RECETTES).filter(k => V.RECETTES[k].equip === t && (V.RECETTES[k].fam || '') === f && V.proche(k)); return `<h3>${f ? V.FAMILLES[t][f].nom : V.TENUE[t].nom} : ${f ? V.FAMILLES[t][f].fort.toLowerCase() : FORT[t].toLowerCase()}</h3><ul>${l.map(k => recette(k, lieu(V.RECETTES[k]))).join('') || '<li><div><small>Tu as le plus haut niveau.</small></div></li>'}</ul>`; }).join('')}`;
  };
})(globalThis.V);
