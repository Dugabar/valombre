// Cultures, plans, style de faction et gardes : dessins, panneaux et bouton d'ordre. Chargé après conquete-vue.js.
(function (V) {
  const { T } = V, J = V.J, S = V.S, { dessin, disque, teinte, humain } = V.outils, { PAN, ligne, bout, cout, assez, jauge } = V.pan, $ = id => document.getElementById(id);

  // ---- Cultures : quatre étapes par plante ----
  const sillon = P => { P('#7a5236', 1, 7, 16, 16); for (const y of [9, 13, 17, 21]) { P('#94674a', 1, y - 1, 16, 1); P('#5e3d2a', 1, y, 16, 1); } for (const [x, y] of [[3, 11], [12, 15], [7, 19], [14, 8]]) P('#8d6045', x, y, 2, 1); }, tige = (P, x, h, c = '#4c9a4a') => { P(c, x, 20 - h, 1, h); P(teinte(c, .25), x - 1, 21 - h, 1, 2); P(teinte(c, -.15), x + 1, 22 - h, 1, 2); };
  const PLANTE = {
    20: (P, e) => { for (const x of [3, 7, 11, 15]) { const h = [2, 6, 10, 13][e]; tige(P, x, h, e === 3 ? '#d6a83a' : '#7fae4a'); if (e > 1) { P(e === 3 ? '#f7d768' : '#a8c25a', x - 1, 19 - h, 3, 5); P(e === 3 ? '#fff0a8' : '#c4d878', x, 19 - h, 1, 2); } } },
    24: (P, e) => { for (const [x, y] of [[4, 17], [9, 17], [14, 17], [6, 21], [12, 21]]) { if (e === 3) { P('#f0843a', x - 1, y - 1, 3, 3); P('#ffb06a', x - 1, y - 1, 1, 2); } const h = [2, 4, 6, 6][e]; P('#4c9a4a', x, y - 1 - h, 1, h); if (e) { P('#6fc05a', x - 2, y - h, 2, 2); P('#6fc05a', x + 1, y - h, 2, 2); } } },
    28: (P, e) => { P('#4c8a3f', 3, 17, 12, 1); for (const x of e ? [3, 8, 13] : [8]) { P('#5fa84a', x - 1, 15, 4, 3); P('#8fd068', x, 15, 2, 1); } if (e > 1) { const r = e === 3 ? 5 : 3, c = e === 3 ? '#e8782f' : '#b8a83a'; disque(P, teinte(c, -.2), 9, 16, r + 1, r); disque(P, c, 9, 16, r, r - 1); P(teinte(c, .3), 7, 16 - r + 2, 2, r); P('#4f7f3a', 9, 15 - r, 2, 3); } },
    32: (P, e) => { for (const [x, c] of [[4, '#b08ae0'], [9, '#ff8fb8'], [14, '#8fd0ff']]) { const h = [2, 5, 8, 10][e]; tige(P, x, h, '#3f8a4c'); if (e) { P('#62ab55', x - 2, 17, 2, 2); P('#62ab55', x + 1, 16, 2, 2); } if (e > 1) P(e === 3 ? c : '#cfe0b0', x - 1, 18 - h, 3, e === 3 ? 4 : 2); if (e === 3) P('#fff', x, 18 - h, 1, 1); } },
    36: (P, e) => { for (const x of [4, 9, 14]) { const h = [2, 5, 9, 10][e]; tige(P, x, h, '#6a8f4a'); if (e > 1) { const c = e === 3 ? '#ffffff' : '#c8d8a0'; P(c, x - 2, 20 - h, 2, 2); P(c, x + 1, 19 - h, 2, 2); P(c, x - 1, 17 - h, 3, 3); } } },
  };
  const terre = dessin(18, 23, sillon, null), pousse = {}; for (const b in PLANTE) for (let e = 0; e < 4; e++) { S.blocs[+b + e] = dessin(18, 23, P => { sillon(P); PLANTE[b](P, e); }, null); pousse[+b + e] = dessin(18, 23, P => PLANTE[b](P, e), null); }
  // Dans la barre et sur le sol à semer, on montre la plante mûre
  V.imageBloc = b => S.blocs[V.graine(b) ? b + 3 : b];
  V.dessinCulture = (q, g, liste, px, py, vent, n) => { const s = pousse[q], mur = q - V.graine(q) === 3; g.drawImage(terre, px - 1, py + 16 - s.height); liste.push({ y: py + 11, f: () => { g.drawImage(s, px - 1, py + 16 - s.height); if (mur && V.effets && (performance.now() / 260 + n * 3 | 0) % 9 === 0) { g.fillStyle = '#fffbe0'; g.fillRect(px + 3 + n * 5 % 9, py - 2 + n * 3 % 6, 1, 3); g.fillRect(px + 2 + n * 5 % 9, py - 1 + n * 3 % 6, 3, 1); } } }); };

  // ---- Style de faction : couleurs, puis ornements ----
  Object.assign(V.STYLES, {
    givrefer: [null, { toit: '#6f8fae', mur: '#8a6a4e', bois: '#4b3a34' }, { toit: '#5b7fa6', mur: '#cfd6dc', bois: '#4f5d70' }, { toit: '#3f5f8c', mur: '#a9b8c6', bois: '#465468' }],
    vertebrume: [null, { toit: '#6f8f45', mur: '#9a7a52', bois: '#5a4a2e' }, { toit: '#5a8a48', mur: '#d9cf9f', bois: '#66502e' }, { toit: '#3f7a56', mur: '#b9bfa4', bois: '#5a5a3e' }],
    ambre: [null, { toit: '#d98a3a', mur: '#d8b27a', bois: '#8a5a30' }, { toit: '#cf6f35', mur: '#f0d8a0', bois: '#99602f' }, { toit: '#b8502f', mur: '#f3e2b8', bois: '#a0702f' }],
  });
  const HAUT = { maison: n => n === 1 ? [4, 18] : [4, 10], foyer: () => [12, 14], camp: () => [4, 8], taverne: () => [5, 13], ecole: () => [8, 12], forge: () => [7, 13] };
  V.orner = (P, o) => {
    const { t, style, s, l, h, H, mur, toit, porte, fen } = o;
    if (t === 'halle') { mur(2, h - 22, l - 4, 22); toit(P, 0, 5, l, h - 27, s.toit); porte(P, l / 2 - 8, h - 11, s.bois); porte(P, l / 2 + 1, h - 11, s.bois); fen(P, 6, h - 16); fen(P, l - 12, h - 16); P('#8d979f', l / 2 - 5, 0, 2, 9); P('#c3ccd2', l / 2 - 9, 0, 10, 2); P('#e8c36a', l / 2 + 4, 1, 6, 6); P('#ff9a4a', l / 2 + 5, 2, 4, 4); for (let x = 1; x < l - 2; x += 7) { P('#ffffff', x, 5, 5, 2); P('#e4f0f8', x + 1, 7, 2, 2); } }
    else if (t === 'serre') { P('#7a5236', 1, h - 5, l - 2, 5); for (let y = 0; y < h - 8; y++) { const r = Math.max(0, Math.round((1 - Math.min(1, y / 12)) ** 2 * 14)); P(y % 8 < 1 ? '#e8f4e0' : '#a8dcc0', 2 + r, 3 + y, l - 4 - r * 2, 1); } for (let x = 8; x < l - 4; x += 8) P('#e8f4e0', x, 5, 1, h - 10); for (const [x, y, c] of [[7, h - 11, '#ff8fb8'], [15, h - 13, '#ffd34d'], [31, h - 12, '#b08ae0'], [39, h - 10, '#ff8a5a']]) { P('#3f8a4c', x, y, 3, 7); P('#62ab55', x - 1, y + 3, 5, 3); P(c, x, y - 1, 3, 3); } porte(P, l / 2 - 4, h - 11, s.bois); for (let x = 2; x < l - 3; x += 6) P('#5fa84a', x, h - 6, 4, 2); }
    else if (t === 'caravane') { mur(1, h - 24, l - 2, 24); for (let x = 1; x < l - 3; x += 6) P(s.mur, x, h - 28, 4, 5); for (const x of [6, 18, 33]) { const w = x === 18 ? 12 : 8; P('#7a4a2e', x, h - 13, w, 13); P('#3b2a22', x + 1, h - 12, w - 2, 12); P('#7a4a2e', x + 1, h - 15, w - 2, 2); } disque(P, s.toit, l / 2, 11, 8, 8); disque(P, teinte(s.toit, .3), l / 2 - 3, 9, 2, 4); P(s.mur, l / 2 - 9, 13, 18, 6); P('#ffd34d', l / 2 - 1, 0, 2, 4); for (let x = 2; x < l - 4; x += 8) { P(x % 16 === 2 ? '#c8452f' : '#f5ead2', x, h - 19, 8, 3); } }
    if (!style || !HAUT[t]) return; const [y, k] = HAUT[t](o.niv);
    if (style === 'givrefer') { for (let x = 2; x < l - 5; x += 6) { P('#ffffff', x, y, 5, 2); P('#e4f0f8', x + (x % 4 ? 1 : 2), y + 2, 2, 2 + x % 3); } P(s.bois, 1, y - 3, 1, 5); P(s.bois, l - 2, y - 3, 1, 5); P(s.bois, 0, y - 4, 1, 2); P(s.bois, l - 1, y - 4, 1, 2); }
    else if (style === 'vertebrume') { for (let i = 0; i < 6; i++) { const x = 2 + i * 7 % (l - 7), z = y + 1 + i * 5 % Math.max(3, k - 4); P('#86bf5a', x, z, 4, 2); P('#a8d878', x + 1, z, 2, 1); } for (let i = 0; i < 4; i++) { P('#4f8f3f', 3 + (i & 1), h - 17 + i * 3, 2, 3); P('#7fc46a', 4 - (i & 1), h - 16 + i * 3, 1, 1); } P('#ff8fb8', 4, h - 14, 2, 2); }
    else { for (let x = 1; x < l - 2; x += 4) P(x % 8 === 1 ? '#f5ead2' : '#f0b040', x, y + k, 4, 2); disque(P, '#ffd34d', l >> 1, y + 1, 2, 2); P('#fff3b0', (l >> 1) - 1, y, 1, 1); }
  };

  // ---- Gardes : un casque et une cotte ----
  S.gardes = ['#8a4a3f', '#3f5f8c', '#4f7a4a'].map((c, i) => { const f = humain({ peau: i === 1 ? '#a8714c' : '#ecbd92', chev: '#7d8791', habit: c, bas: '#3d454e' }); return f.map((d, dir) => d.map(im => { const o = document.createElement('canvas'); o.width = im.width; o.height = im.height; const g = o.getContext('2d'); g.drawImage(im, 0, 0); g.fillStyle = '#c3ccd2'; g.fillRect(5, 2, 8, 2); g.fillStyle = '#eef3f6'; g.fillRect(6, 2, 3, 1); g.fillStyle = '#8d979f'; g.fillRect(4, 4, dir === 3 ? 10 : 1, dir === 3 ? 4 : 3); if (dir !== 3) g.fillRect(13, 4, 1, 3); g.fillStyle = '#d8384a'; g.fillRect(8, 0, 2, 2); return o; })); });
  const og = $('ordres'); let html = '';
  const engins = V.engins; V.engins = () => {
    if (engins) engins(); const m = J.moi, la = m && !J.titre && m.esc && m.esc.some(e => !e[2]) && !V.interieur(J.moiPos.m) && J.horsBloc === null && !J.pose && !J.plan, h = la ? `<button type="button" aria-label="Changer l’ordre des gardes"><img src="${V.url.bouclier}" width="22" height="22" alt="">Gardes : ${V.ORDRES[m.ord][0].toLowerCase()}</button>` : ''; if (h !== html) { html = h; og.innerHTML = h; }
  };
  og.onpointerdown = e => { if (!e.target.closest('button')) return; e.preventDefault(); const o = (J.moi.ord + 1) % 3; J.net.envoyer({ k: 'ordonner', o }); V.ui.info('Gardes : ' + V.ORDRES[o][0].toLowerCase() + '. ' + V.ORDRES[o][1]); };
  PAN.gardes = () => {
    const m = J.moi, v = J.vil; if (!v) return '<p class="note">Fonde un village : il formera tes gardes.</p>'; const max = V.escorteMax(v), l = m.esc || [];
    return `<p class="note">Ton village forme un garde par âge atteint, trois au plus. Un garde blessé rentre se soigner trois minutes, puis revient tout seul. Ils n’entrent pas dans les donjons.</p>
      <h3>Tes gardes : ${l.length} sur ${max}</h3><ul>${l.map((e, i) => ligne(`<img src="${V.vue(S.gardes[e[1]][1][0])}" width="36" height="44" alt="">`, e[0], e[2] ? 'Blessé, il se soigne au village' : 'Prêt', bout({ sur: { k: 'renvoyer', i }, txt: 'Renvoyer ' + e[0] + ' au village ? Il faudra en engager un autre.' }, 'Renvoyer', true))).join('')}${l.length < max ? ligne(`<img src="${V.vue(S.gardes[l.length][1][0])}" width="36" height="44" alt="">`, 'Engager un garde', 'Dans ton village.' + cout(V.PRIX_ESCORTE), bout({ k: 'engager' }, 'Engager', !assez(V.PRIX_ESCORTE))) : ''}</ul>
      ${l.length ? `<h3>Ordre</h3><ul>${V.ORDRES.map(([n, d], o) => ligne('', n, d, o === m.ord ? '<em>En cours</em>' : bout({ k: 'ordonner', o }, 'Donner'))).join('')}</ul><p class="note">Le bouton « Gardes », en haut de l’écran, change l’ordre sans ouvrir le menu.</p>` : ''}`;
  };

  // ---- Style du village ----
  V.panStyle = v => {
    const f = J.moi.faction, st = v.style || '', F = V.FACTIONS[st]; if (!f && !st) return '<h3>Style</h3><p class="note">Rejoins une faction à Valombre pour donner à ton village ses couleurs et son bâtiment unique.</p>';
    const u = Object.entries(V.BATIMENTS).find(([, d]) => d.fac === (st || f)); return `<h3>Style : ${F ? F.nom : 'commun'}</h3><p class="note">Il change l’allure des maisons. ${u ? 'Le style de ' + V.FACTIONS[st || f].nom + ' permet de bâtir : ' + u[1].nom + '.' : ''}</p>${v.grade >= V.DROITS.gerer ? `<div class="rang">${bout({ k: 'style', f: '' }, 'Commun', !!st)}${f ? bout({ k: 'style', f }, V.FACTIONS[f].nom, st !== f) : ''}</div>` : ''}`;
  };

  // ---- Plans ----
  V.gestes = V.gestes || {}; const lit = p => p.i >= 100 ? V.PLANS[p.i - 100].l : J.plans[p.i], bloc = p => { const l = p && lit(p); return l ? p.v ? V.miroirPlan(l) : l : null; };
  Object.assign(V.gestes, { plan: a => { J.plan = { i: a.i, v: a.v ? 1 : 0 }; J.pose = J.meuble = J.depl = null; J.horsBloc = null; V.ui.fermer(); V.ui.maj(); } });
  const image = l => { const [w, h] = V.taillePlan(l), c = document.createElement('canvas'); c.width = w * T + 4; c.height = h * T + 18; const g = c.getContext('2d'); for (const [x, y, b] of [...l].sort((a, q) => !!V.BLOCS[q[2]].sol - !!V.BLOCS[a[2]].sol || a[1] - q[1])) { const s = V.imageBloc(b); g.drawImage(s, x * T + 10 - (s.width >> 1), y * T + 32 - s.height); } return c; };
  const vus = new Map(), vign = l => { const k = JSON.stringify(l); if (!vus.has(k)) { if (vus.size > 30) vus.clear(); const c = image(l), z = Math.min(1, 64 / Math.max(c.width, c.height)); vus.set(k, `<img class="plan" src="${V.vue(c)}" width="${Math.round(c.width * z)}" height="${Math.round(c.height * z)}" alt="">`); } return vus.get(k); };
  PAN.plans = () => {
    const u = (i, nom, l, plus) => { const [w, h] = V.taillePlan(l); return ligne(vign(l), nom, `${w} cases sur ${h}` + cout(V.coutPlan(l)), `<div class="piles">${bout({ fait: 'plan', i }, 'Poser')}${bout({ fait: 'plan', i, v: 1 }, 'Retourné', true)}${plus || ''}</div>`); };
    return `<p class="note">Un plan se pose devant toi. S’il manque des ressources, le reste attend : reviens au même endroit et pose-le encore.</p>
      <div class="age"><b>Garder une construction</b><small>Place-toi au milieu de tes murs, puis choisis la taille à copier. Les bâtiments ne sont pas compris, seulement les blocs.</small><div class="rang">${[[2, 'Petite, 5 sur 5'], [3, 'Moyenne, 7 sur 7'], [5, 'Grande, 11 sur 11']].map(([r, t]) => bout({ k: 'planGarder', r }, t, J.plans.length >= V.PLANS_MAX)).join('')}</div></div>
      <h3>Tes plans : ${J.plans.length} sur ${V.PLANS_MAX}</h3>${J.plans.length ? `<ul>${J.plans.map((l, i) => u(i, 'Plan ' + (i + 1), l, bout({ sur: { k: 'planOter', i }, txt: 'Effacer ce plan ? Tes constructions restent en place.' }, 'Effacer', true))).join('')}</ul>` : '<p class="note">Aucun pour l’instant.</p>'}
      <h3>Modèles</h3><ul>${V.PLANS.map((q, i) => u(100 + i, q.nom, q.l)).join('')}</ul>`;
  };
  const coin = l => { const p = J.moiPos, [w, h] = V.taillePlan(l), x = Math.floor(p.x / T), y = Math.floor(p.y / T); return [[x + 1, y - (h >> 1)], [x - (w >> 1), y + 1], [x - w, y - (h >> 1)], [x - (w >> 1), y - h]][J.dir]; };
  V.fantomePlan = (g, esp, m) => {
    const l = bloc(J.plan); if (!l || V.interieur(m)) { J.plan = null; return; } const [x0, y0] = coin(l);
    for (const [dx, dy, b] of l) { const x = x0 + dx, y = y0 + dy, e = V.etatPlan(esp, m, x, y, b), s = V.imageBloc(b); if (e === 1) continue; g.fillStyle = e ? 'rgba(230,70,70,.45)' : 'rgba(120,230,140,.4)'; g.fillRect(x * T, y * T, T, T); if (!e) { g.globalAlpha = .65; g.drawImage(s, x * T + 8 - (s.width >> 1), y * T + 16 - s.height); g.globalAlpha = 1; } }
  };
  V.poserPlan = () => { const l = bloc(J.plan); if (!l) return; const [x, y] = coin(l); J.net.envoyer({ k: 'planPoser', i: J.plan.i, v: J.plan.v, x, y }); };
})(globalThis.V);
