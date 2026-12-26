// Mécanismes, feu, étals, ouvrages signés, trésors cachés, échos et Merveille : dessins, panneaux et boutons. Chargé après domaine-vue.js.
(function (V) {
  const { T } = V, J = V.J, S = V.S, { dessin, disque, teinte } = V.outils, { PAN, ligne, bout, cout, assez, jauge, ic, esc } = V.pan, $ = id => document.getElementById(id), B = V.MECA;
  const bouge = () => performance.now() / 1000;

  // ---- Mécanismes ----
  const levier = g => dessin(18, 20, P => { P('#5d666f', 3, 13, 12, 5); P('#8d979f', 3, 12, 12, 2); P('#b9c2c8', 4, 12, 6, 1); P('#2c343d', 7, 13, 4, 2); for (let i = 0; i < 8; i++) P('#a87245', g ? 8 - Math.round(i * .7) : 9 + Math.round(i * .7), 12 - i, 2, 2); const x = g ? 2 : 14; P('#d8503a', x, 3, 3, 3); P('#ff8a6a', x, 3, 1, 1); });
  const plate = (f, w = 16) => dessin(w, 16, f, null), herse = leve => dessin(18, 28, P => { P('#5d666f', 1, 2, 3, 24); P('#5d666f', 14, 2, 3, 24); P('#8d979f', 1, 1, 16, 4); P('#c3ccd2', 1, 1, 16, 1); P('#8d979f', 1, 5, 1, 21); P('#8d979f', 14, 5, 1, 21); const h = leve ? 5 : 21; for (const x of [5, 8, 11]) { P('#6f5a46', x, 5, 2, h); P('#a08468', x, 5, 1, h); if (leve) P('#c3ccd2', x, 9, 1, 2); } if (!leve) for (const y of [9, 15, 21]) P('#8a7258', 4, y, 10, 1); });
  const pics = haut => plate(P => { P('#4a525b', 0, 0, 16, 16); P('#6f7882', 1, 1, 14, 13); P('#8d979f', 1, 1, 14, 1); for (const [x, y] of [[4, 5], [11, 5], [7, 9], [4, 13], [11, 13]]) { P('#262d36', x - 1, y - 1, 3, 2); if (haut) { P('#c3ccd2', x, y - 4, 1, 4); P('#eef3f6', x, y - 5, 1, 1); P('#8d979f', x + 1, y - 2, 1, 2); } } });
  Object.assign(S.blocs, {
    [B.LEVIER]: levier(true), [B.TIRE]: levier(false), [B.HERSE]: herse(false), [B.OUVERTE]: herse(true), [B.PIEGE]: pics(true), [B.RENTRE]: pics(false),
    [B.DALLE]: plate(P => { P('#4a525b', 1, 1, 14, 14); P('#9aa5ad', 2, 1, 12, 12); P('#c9d1d6', 2, 1, 12, 1); P('#7d8791', 5, 4, 6, 6); P('#b2bcc3', 6, 5, 4, 4); }),
    [V.ETAL_JOUEUR]: dessin(26, 32, P => { P('#7a5236', 3, 10, 2, 21); P('#7a5236', 21, 10, 2, 21); P('#a87245', 2, 18, 22, 5); P('#d8a870', 2, 18, 22, 1); P('#7a5236', 3, 23, 20, 7); P('#8a5f3e', 3, 23, 20, 2); for (let i = 0; i < 6; i++) { P(i % 2 ? '#f5ead2' : '#3f8f8a', 1 + i * 4, 3, 4, 8); P(i % 2 ? '#f5ead2' : '#3f8f8a', 1 + i * 4, 11, 3, 2); } P('#5fb0aa', 1, 3, 24, 1); disque(P, '#d8503a', 7, 16, 2, 2); disque(P, '#ffd34d', 12, 16, 2, 2); P('#8fd0ff', 17, 13, 3, 5); P('#ffffff', 17, 14, 1, 2); }),
  });
  const PLAT = new Set([B.DALLE, B.PIEGE, B.RENTRE]), monte = new Map();
  V.dessinMeca = (q, g, px, py, x, y) => {
    if (!PLAT.has(q)) return false; if (q === B.DALLE) { const p = J.moiPos, pese = Math.floor(p.x / T) === x && Math.floor(p.y / T) === y; if (pese) { g.globalAlpha = .75; g.drawImage(S.blocs[q], px, py + 1); g.globalAlpha = 1; } else g.drawImage(S.blocs[q], px, py); return true; }
    g.drawImage(S.blocs[q === B.PIEGE && !(monte.get(x + ',' + y) > bouge()) ? B.RENTRE : q], px, py); if (q === B.PIEGE) { g.fillStyle = '#d8503a'; g.fillRect(px + 7, py + 1, 2, 1); } return true;
  };
  V.nouveauxEffets = {
    herse: (x, y, o) => { V.son('bois'); o.poussiere(x, y, '#b9c2c8', 6); }, levier: (x, y, o) => { V.son('bloc'); o.poussiere(x, y - 6, '#ffe08a', 5); },
    pic: (x, y, o) => { V.son('coup'); monte.set(Math.floor(x / T) + ',' + Math.floor(y / T), bouge() + .5); o.poussiere(x, y - 4, '#eef3f6', 7); }, vapeur: (x, y, o) => { V.son('esquive'); o.poussiere(x, y - 6, '#e8f4fa', 12); }, echo: (x, y, o) => { V.son('lueur'); o.poussiere(x, y - 8, '#a8e4ff', 18); o.ondes.push({ x, y: y - 6, r: 34, t: 0, c: '150,220,255' }); },
  };

  // ---- Feu ----
  J.feux = new Set(); const flamme = [0, 1, 2].map(k => dessin(18, 24, P => { const l = [[8, 0], [6, 4], [9, 7], [5, 9], [11, 11]]; for (let y = 0; y < 18; y++) { const w = Math.round(Math.sin((y + 3) / 21 * Math.PI) * 7), d = Math.round(Math.sin(y * .7 + k * 2.1) * 1.6); P('#e8502f', 9 - w + d, 23 - y, w * 2, 1); if (y < 13) P('#ff9a3c', 9 - Math.max(1, w - 2) + d, 23 - y, Math.max(1, w - 2) * 2, 1); if (y < 8) P('#ffe08a', 9 - Math.max(1, w - 4) + d, 23 - y, Math.max(1, w - 4) * 2, 1); } P('#ff9a3c', l[k][0] + 1, l[k][1] >> 1, 1, 2); }, null));

  // ---- La Merveille, étage par étage ----
  const DORE = '#ffd34d', pierre = (P, x, y, w, h) => { P('#8f9aa3', x, y, w, h); P('#d5dce0', x, y, w, 2); P('#b9c2c8', x, y + 2, Math.max(2, w >> 2), h - 2); for (let j = y + 6; j < y + h - 1; j += 6) for (let i = x + (j % 12 ? 2 : 6); i < x + w - 3; i += 9) P('#7f8a94', i, j, 5, 1); };
  const merveille = n => dessin(88, 150, P => {
    const S0 = 148;
    if (n < 1) { P('#7a5a3e', 10, S0 - 40, 68, 40); P('#9a7450', 12, S0 - 38, 64, 36); for (const [x, y] of [[16, 30], [40, 34], [62, 26], [30, 14], [54, 12]]) { pierre(P, x, S0 - y, 12, 8); } }
    else { pierre(P, 4, S0 - 14, 80, 14); pierre(P, 8, S0 - 24, 72, 11); for (let i = 0; i < 4; i++) { P('#c9d1d6', 34 - i, S0 - 22 + i * 5, 20 + i * 2, 2); P('#7d8791', 34 - i, S0 - 20 + i * 5, 20 + i * 2, 3); } }
    if (n > 1) for (const x of [11, 23, 57, 69]) { const h = 34; P('#dfe5e8', x, S0 - 24 - h, 8, h); P('#a7b1b8', x + 6, S0 - 24 - h, 2, h); P('#ffffff', x + 1, S0 - 24 - h, 1, h); P('#c9d1d6', x - 1, S0 - 27, 10, 3); P('#e8c36a', x - 1, S0 - 26 - h, 10, 3); }
    if (n > 2) { P('#34506e', 33, S0 - 54, 22, 30); P('#1c2f45', 35, S0 - 50, 18, 26); P(DORE, 43, S0 - 40, 2, 3); pierre(P, 7, S0 - 66, 74, 9); for (let i = 0; i < 10; i++) P(i % 2 ? '#3f73b5' : '#4f88cc', 12 + i * 3, S0 - 67 - i, 64 - i * 6, 1); P('#e8c36a', 7, S0 - 58, 74, 1); disque(P, DORE, 44, S0 - 62, 3, 3); }
    if (n > 3) { pierre(P, 32, S0 - 112, 24, 42); for (const y of [104, 90]) { P('#1c2f45', 41, S0 - y, 6, 9); P('#ffe9a8', 42, S0 - y + 1, 4, 7); } P('#e8c36a', 29, S0 - 114, 30, 4); P('#fff0b0', 29, S0 - 114, 30, 1); }
    if (n > 4) { for (const x of [31, 54]) { P('#dfe5e8', x, S0 - 126, 3, 12); } P('#e8c36a', 34, S0 - 118, 20, 4); disque(P, '#ff9a3c', 44, S0 - 126, 9, 9); disque(P, '#ffd34d', 44, S0 - 125, 6, 7); disque(P, '#fff7d0', 44, S0 - 124, 3, 4); P('#ff9a3c', 42, S0 - 140, 4, 6); P('#ffd34d', 43, S0 - 137, 2, 5); P('#3f73b5', 29, S0 - 130, 30, 1); }
    if (n > 0 && n < 5) { const h = [0, 40, 74, 92, 128][n]; for (const x of [2, 84]) P('#a87245', x, S0 - h, 2, h); for (let y = 14; y < h; y += 22) { P('#c08a56', 2, S0 - y, 7, 2); P('#c08a56', 79, S0 - y, 7, 2); } }
  }), etages = []; const imageMerv = n => etages[n] || (etages[n] = merveille(n));

  V.dessinPartage = (m, liste, lum, g, ombre) => {
    const t = bouge(); for (const c of J.feux) { if (Math.floor(c / 1e6) !== m) continue; const i = c % 1e6, x = i % V.N * T, y = Math.floor(i / V.N) * T, n = i * 7; liste.push({ y: y + 15.5, f: () => { g.drawImage(flamme[Math.floor(t * 9 + n) % 3], x - 1, y - 10); } }); lum.push([x + 8, y, 84 + Math.sin(t * 11 + n) * 5, 'feu']); if (V.effets && Math.random() < .06) V.fumee(x + 8, y - 12); }
    if (m === 0) { const q = V.MERV, s = imageMerv(J.merv ? J.merv.e : 0), cx = (q.x + q.l / 2) * T, by = (q.y + q.h) * T; liste.push({ y: by - 2, f: () => { g.drawImage(s, cx - 44, by - 149); if (J.merv && J.merv.e > 4 && V.effets) { g.globalAlpha = .25 + Math.sin(t * 4) * .1; g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(cx, by - 126, 15, 0, 7); g.fill(); g.globalAlpha = 1; } } }); if (J.merv && J.merv.e > 4) lum.push([cx, by - 120, 210, 'feu']); }
    if (J.moi && J.moi.pres && V.effets) { const p = J.moiPos; g.fillStyle = '#ffe08a'; for (let i = 0; i < 3; i++) { const a = t * 2 + i * 2.1; g.fillRect(Math.round(p.x + Math.cos(a) * 13), Math.round(p.y - 2 + Math.sin(a) * 7), 2, 2); } }
  };

  // ---- Ce que fait le bouton rouge devant un bloc, et les boutons du moment ----
  V.cibleBloc = (q, x, y) => q === B.LEVIER || q === B.TIRE ? { t: 'bloc+', ic: 'main', x, y, e: 'levier' } : q === V.ETAL_JOUEUR ? { t: 'bloc+', ic: 'main', x, y, e: 'etalVoir' } : null;
  const presFeu = () => { const p = J.moiPos; for (const c of J.feux) { const i = c % 1e6; if (Math.floor(c / 1e6) === p.m && Math.hypot((i % V.N + .5) * T - p.x, (Math.floor(i / V.N) + .5) * T - p.y) < 2.5 * T) return true; } return false; };
  const oa = $('actes'); let html = ''; const ACTES = [['eteindre', 'eau', 'Éteindre'], ['creuser', 'tresor', 'Creuser ici'], ['echo', 'esprit', 'Appeler un écho']];
  const actes = () => { const m = J.moi, libre = m && !J.titre && !m.terre, la = libre ? [presFeu(), !!m.pres, !!m.ech] : [], h = ACTES.filter((a, i) => la[i]).map(([k, i, t]) => `<button type="button" data-k="${k}">${ic(i, 22)}${t}</button>`).join(''); if (h !== html) { html = h; oa.innerHTML = h; } };
  const engins = V.engins; V.engins = () => { if (engins) engins(); actes(); }; setInterval(() => { if (J.feux.size || html) actes(); }, 250);
  oa.onpointerdown = e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); J.net.envoyer({ k: b.dataset.k }); };
  const I = { eau: P => { P('#3f8fc8', 6, 1, 2, 3); P('#3f8fc8', 5, 4, 4, 2); P('#3f8fc8', 4, 6, 6, 5); P('#3f8fc8', 5, 11, 4, 1); P('#bfe8ff', 5, 6, 1, 3); }, tresor: P => { P('#7a4a2e', 2, 6, 10, 6); P('#b9783f', 2, 3, 10, 4); P('#ffd34d', 6, 6, 2, 3); P('#ffd34d', 2, 6, 10, 1); }, esprit: P => { P('#8fd8ff', 4, 2, 6, 9); P('#d8f4ff', 5, 2, 3, 4); P('#1c2430', 5, 5, 1, 2); P('#1c2430', 8, 5, 1, 2); P('#8fd8ff', 3, 10, 2, 2); P('#8fd8ff', 6, 11, 2, 2); P('#8fd8ff', 9, 10, 2, 2); } };
  for (const k in I) { V.icones[k] = dessin(14, 14, I[k]); V.url[k] = V.vue(V.icones[k]); }

  const plus = V.recevoirPlus; V.recevoirPlus = m => {
    if (plus && plus(m)) return true;
    switch (m.k) {
      case 'feux': J.feux = new Set(m.l); actes(); break;
      case 'etal': J.etal = m.e; if (m.ouvre) V.ui.ouvrir('echoppe'); else V.ui.maj(); break;
      case 'caches': J.caches = m.l; if (/^ca:/.test(J.suivi || '') && !m.l.some(c => 'ca:' + c.m === J.suivi)) V.suivre(null); V.ui.maj(); break;
      case 'merv': J.merv = m; V.ui.maj(); break;
      case 'etage': V.son('age'); V.ui.annoncer(m.n >= V.ETAGES.length ? 'La Merveille est achevée' : 'La Merveille grandit', m.nom); break;
      default: return false;
    } return true;
  };

  // ---- Feu : réglage du village et reconstruction ----
  const panStyle = V.panStyle; V.panStyle = v => panStyle(v) + `<h3>Feu</h3><p class="note">Un monstre de feu ou une vesse peut enflammer le bois. La pierre, la pluie et une fontaine à ${V.RAYON_EAU} pas l’arrêtent. Rien ne brûle quand personne du village n’est là.</p>${v.cendres ? `<div class="rang">${bout({ k: 'rebatir' }, 'Rebâtir ' + v.cendres + ' bloc' + (v.cendres > 1 ? 's' : ''))}</div>` : ''}${v.grade >= V.DROITS.gerer ? `<div class="rang">${bout({ k: 'feuVillage', n: v.feu ? 0 : 1 }, v.feu ? 'Empêcher le feu ici' : 'Permettre le feu ici', true)}</div>` : ''}`;

  // ---- Ouvrages signés ----
  let ouv = { t: 'anneau', e: 'force', q: 1 }; V.gestes.ouv = a => { ouv = { ...ouv, ...a.v }; if (!V.EFFETS[ouv.e][2].includes(ouv.t)) ouv.e = Object.keys(V.EFFETS).find(k => V.EFFETS[k][2].includes(ouv.t)); };
  const objets = PAN.objets; PAN.objets = () => {
    const niv = V.nivXp(J.moi.xp), D = V.OUVRAGES[ouv.q], choix = (l, k) => `<div class="rang">${l.map(([v, t, non]) => `<button type="button" class="second" data-a="${esc(JSON.stringify({ fait: 'ouv', v: { [k]: v } }))}" aria-pressed="${ouv[k] === v}" ${non ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;
    return objets() + `<h3>Signer un ouvrage</h3><p class="note">Fabrique un objet qui portera ton nom, à garder, à cacher ou à vendre. Il faut une forge ou un établi à côté. Plus ton niveau est haut, plus il est puissant.</p>
      ${choix(Object.entries(V.PORTER), 't')}<p class="note">Son pouvoir principal :</p>${choix(Object.keys(V.EFFETS).filter(k => V.EFFETS[k][2].includes(ouv.t)).map(k => [k, V.NOMS_EFFET[k]]), 'e')}<p class="note">Sa qualité, avec un pouvoir de plus à chaque rang :</p>${choix([1, 2, 3].map(q => [q, V.QUALITES[q][0] + (niv < V.OUVRAGES[q][0] ? ', niveau ' + V.OUVRAGES[q][0] : ''), niv < V.OUVRAGES[q][0]]), 'q')}
      <ul>${ligne(ic(ouv.t, 32), V.PORTER[ouv.t] + ' signé' + (ouv.t === 'cape' ? 'e ' : ' ') + esc(J.moi.nom), cout(D[1]), bout({ k: 'ciseler', ...ouv }, 'Fabriquer', !assez(D[1]) || niv < D[0]))}</ul>`;
  };

  // ---- Étal ----
  const n1 = t => t.replace(/s$/, ''), nomLot = l => l.o ? V.nomObjet(l.o) : l.n + ' ' + (l.n < 2 ? n1 : n => n)((V.RES[l.r] || V.OBJETS[l.r]).toLowerCase()), imLot = l => ic(l.o ? l.o.t : l.r, 32), ditLot = l => l.o ? V.QUALITES[l.o.q][0] + '. ' + V.texteEffets(l.o.e) : '';
  PAN.echoppe = () => {
    const e = J.etal, m = J.moi, ou = e && { x: e.x, y: e.y }; if (!e) return '';
    if (!e.moi) return `<p class="note">Étal de ${esc(e.nom)}. Tu as ${Math.floor(m.res.or)} or.</p>${e.l.length ? `<ul>${e.l.map(l => ligne(imLot(l), nomLot(l), ditLot(l) + cout({ or: l.prix }), bout({ k: 'etalAcheter', ...ou, id: l.id, prix: l.prix }, 'Acheter', m.res.or < l.prix))).join('')}</ul>` : '<p class="note">Rien à vendre pour l’instant.</p>'}`;
    const plein = e.l.length >= V.LOTS_MAX, pas = n => n >= 100 ? 25 : n >= 20 ? 5 : 1, rares = J.rares.rar.filter(o => J.rares.porte[o.t] !== o.i), res = Object.entries(V.LOTS).filter(([r, [n]]) => J.avoir(r) >= n), obj = Object.entries(V.LOTS_OBJ).filter(([r, [n]]) => m.obj[r] >= n);
    return `<p class="note">Les autres joueurs peuvent acheter ici, même en ton absence. Quand tu joues, un voyageur s’arrête parfois s’il trouve le prix juste.</p><div class="age"><b>Caisse : ${e.or} or</b><div class="rang">${bout({ k: 'etalCaisse', ...ou }, 'Prendre l’or', !e.or)}</div></div>
      <h3>En vente : ${e.l.length} sur ${V.LOTS_MAX}</h3>${e.l.length ? `<ul>${e.l.map(l => { const v = V.valeurLot(l); return ligne(imLot(l), nomLot(l), `${ditLot(l)} <b>${l.prix} or</b>${l.prix > v ? '. Trop cher pour un voyageur, qui paie ' + v + ' au plus' : ''}`, `<div class="piles"><div class="deux">${bout({ k: 'etalPrix', ...ou, id: l.id, prix: Math.max(1, l.prix - pas(l.prix - 1)) }, '−', l.prix <= 1)}${bout({ k: 'etalPrix', ...ou, id: l.id, prix: Math.min(V.PRIX_MAX, l.prix + pas(l.prix)) }, '+')}</div>${bout({ k: 'etalOter', ...ou, id: l.id }, 'Reprendre', true)}</div>`); }).join('')}</ul>` : '<p class="note">Ton étal est vide.</p>'}
      <h3>Mettre en vente</h3>${plein ? '<p class="note">Ton étal est plein.</p>' : `<ul>${rares.map(o => ligne(ic(o.t, 32), V.nomObjet(o), ditLot({ o }), bout({ k: 'etalMettre', ...ou, i: o.i }, 'Vendre'))).join('')}${[...res, ...obj].map(([r, [n]]) => ligne(ic(r, 32), nomLot({ r, n }), 'Tu en as ' + (V.LOTS[r] ? J.avoir(r) : m.obj[r]), bout({ k: 'etalMettre', ...ou, r }, 'Vendre'))).join('')}</ul>`}`;
  };

  // ---- Trésors cachés ----
  const direction = m => { const [a, b] = V.region(J.moiPos.m === undefined || !V.surf(J.moiPos.m) ? 0 : J.moiPos.m), [c, d] = V.region(m), x = c - a, y = d - b; if (!x && !y) return 'sur cette carte'; const n = Math.abs(x) + Math.abs(y); return `à ${n} carte${n > 1 ? 's' : ''} d’ici, vers ${[y ? y < 0 ? 'le nord' : 'le sud' : '', x ? x > 0 ? 'l’est' : 'l’ouest' : ''].filter(Boolean).join(' et ')}`; };
  PAN.tresors = () => {
    const l = J.caches || [], un = c => ligne(ic('tresor', 32), V.nomCarte(c.m), `«\u00a0${esc(c.txt)}\u00a0»<br>${c.moi ? 'Caché par toi' : 'Caché par ' + esc(c.nom)}, ${direction(c.m)}`, c.moi ? '' : J.suivi === 'ca:' + c.m ? '<em>Suivi</em>' : bout({ suivre: 'ca:' + c.m }, 'Suivre')), miens = l.filter(c => c.moi);
    return `<p class="note">Lis l’énigme, va au bon endroit, et le bouton « Creuser ici » apparaîtra. La flèche jaune mène jusqu’à la carte, pas plus loin.</p><h3>À trouver</h3>${l.some(c => !c.moi) ? `<ul>${l.filter(c => !c.moi).map(un).join('')}</ul>` : '<p class="note">Rien pour l’instant. De nouvelles énigmes arrivent bientôt.</p>'}
      <h3>Tes trésors : ${miens.length} sur ${V.CACHES_MAX}</h3><p class="note">Enterre un trésor là où tu te trouves et écris son énigme. Si un autre joueur le trouve, il le garde et tu gagnes de l’honneur.</p>${miens.length ? `<ul>${miens.map(un).join('')}</ul>` : ''}<div class="rang">${bout({ ouvre: 'cacher' }, 'Cacher un trésor', miens.length >= V.CACHES_MAX)}</div>`;
  };
  let cache = { or: 20, i: null, txt: '' }; const lireTxt = () => { const q = $('enigme'); if (q) cache.txt = q.value; };
  Object.assign(V.gestes, { cachOr: a => { lireTxt(); cache.or = a.n; }, cachObj: a => { lireTxt(); cache.i = cache.i === a.i ? null : a.i; }, enterrer: () => { lireTxt(); if (cache.txt.trim().length < 8) return V.ui.info('Écris une énigme un peu plus longue.'); const m = { k: 'cacher', or: cache.or, txt: cache.txt }; if (cache.i !== null) m.i = cache.i; J.net.envoyer(m); cache = { or: 20, i: null, txt: '' }; V.ui.ouvrir('tresors'); } });
  PAN.cacher = () => {
    const rares = J.rares.rar.filter(o => J.rares.porte[o.t] !== o.i), b = (a, t, on, non) => `<button type="button" class="second" data-a="${esc(JSON.stringify(a))}" aria-pressed="${on}" ${non ? 'disabled' : ''}>${t}</button>`;
    return `<p class="note">Le trésor sera enterré exactement sous tes pieds, loin des villages. La carte est toujours indiquée : ton énigme doit mener au bon endroit.</p><label for="enigme">Ton énigme</label><textarea id="enigme" maxlength="140" rows="3" placeholder="Entre deux sapins, face au lac…">${esc(cache.txt)}</textarea>
      <h3>Or à cacher</h3><div class="rang">${[0, 20, 50, 100].map(n => b({ fait: 'cachOr', n }, n ? n + ' or' : 'Aucun', cache.or === n, J.avoir('or') < n)).join('')}</div>${rares.length ? `<h3>Objet à cacher</h3><div class="rang">${rares.map(o => b({ fait: 'cachObj', i: o.i }, V.nomObjet(o), cache.i === o.i)).join('')}</div>` : ''}<div class="rang">${bout({ fait: 'enterrer' }, 'Enterrer ici')}${bout({ ouvre: 'tresors' }, 'Annuler', true)}</div>`;
  };

  // ---- Merveille ----
  PAN.merveille = () => {
    const q = J.merv; if (!q) return ''; const E = V.ETAGES[q.e], n = V.ETAGES.length, s = imageMerv(q.e);
    return `<div class="tete"><img src="${V.vue(s)}" width="106" height="180" alt=""><div style="flex:1"><b>${E ? E.nom : 'Elle brille pour toujours'}</b><p class="note">Étage ${Math.min(q.e + 1, n)} sur ${n}. ${E ? 'Tout le monde peut aider, un peu à la fois.' : 'Merci à tous ses bâtisseurs.'}</p><p class="note">Expérience gagnée par tous : +${q.e * 3} %${E ? ', puis +' + (q.e + 1) * 3 + ' %' : ''}.</p></div></div>
      ${E ? `<h3>Il faut encore</h3><ul>${Object.entries(E.cout).map(([r, k]) => { const a = q.d[r] || 0, reste = k - a, p = Math.min(r === 'diamant' ? 1 : 10, reste); return ligne(ic(r, 32), V.RES[r] + ' : ' + a + ' sur ' + k, jauge(a / k * 100) + `Tu en as ${J.avoir(r)}`, reste ? `<div class="deux">${bout({ k: 'mervDon', r, n: p }, p + '', J.avoir(r) < 1)}${bout({ k: 'mervDon', r, n: reste }, 'Tout', J.avoir(r) < 1, true)}</div>` : '<em>Complet</em>'); }).join('')}</ul><p class="note">Donner rapporte de l’honneur. À la fin, chaque bâtisseur recevra un objet précieux.</p>` : ''}
      ${q.top.length ? `<h3>Bâtisseurs</h3><ol class="top">${q.top.map(([nom, k]) => `<li>${esc(nom)} <b>${k}</b></li>`).join('')}</ol>` : ''}`;
  };
})(globalThis.V);
