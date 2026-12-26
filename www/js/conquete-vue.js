// Ce qu'on voit de la grande guerre, des échanges et des grands choix : dessins, menus, commandes d'assaut. Chargé après panneaux.js.
(function (V) {
  const J = V.J, S = V.S, T = V.T, { PAN, ligne, bout, cout, assez, jauge, ic, esc } = V.pan, { dessin, disque, humain, bete, teinte } = V.outils, $ = id => document.getElementById(id), s1 = n => n > 1 ? 's' : '';

  // ---- Dessins ----
  S.ronce = bete(e => dessin(40, 44, P => {
    for (const [x, y, l, h] of [[4, 30, 5, 10], [31, 29, 5, 11], [10, 36 - e, 5, 7], [25, 35 + e, 5, 7]]) { P('#2f4a2a', x, y, l, h); P('#4f7a3f', x, y, 2, h); }
    disque(P, '#2f4a2a', 20, 25, 13, 13); disque(P, '#3f6a36', 19, 22, 10, 10); disque(P, '#5a8f4a', 16, 18, 5, 4); for (const [x, y] of [[6, 18], [31, 17], [9, 9], [28, 8], [19, 4], [33, 27], [4, 26]]) { P('#f1e8d4', x, y, 2, 4); P('#d6c9a8', x, y + 3, 2, 1); }
    P('#1a2418', 12, 22, 6, 4); P('#1a2418', 23, 22, 6, 4); P('#ff5a78', 14, 23, 2, 2); P('#ff5a78', 25, 23, 2, 2); P('#1a2418', 14, 30, 13, 3); for (let i = 0; i < 4; i++) P('#f1e8d4', 15 + i * 3, 30, 1, 2); disque(P, '#c8384f', 20, 10 + e, 5, 4); disque(P, '#f07a8a', 19, 9 + e, 2, 2);
  }));
  S.fossoyeur = bete(e => dessin(40, 46, P => {
    P('#6b4a30', 31, 6 + e, 3, 32); P('#8d979f', 28, 34 + e, 9, 8); P('#c3ccd2', 28, 34 + e, 3, 7); P('#2a2430', 11 + e, 38, 5, 6); P('#2a2430', 21 - e, 38, 5, 6); P('#3b3448', 8, 18, 21, 21); P('#4d4560', 8, 18, 6, 20); P('#2a2430', 8, 36, 21, 3); P('#6b4a30', 8, 28, 21, 2); P('#d9b04a', 17, 27, 4, 4);
    P('#cfd8c4', 12, 9, 13, 10); P('#a8b39c', 12, 17, 13, 2); P('#1c2430', 14, 12, 3, 4); P('#1c2430', 20, 12, 3, 4); P('#9aff8a', 15, 13, 1, 2); P('#9aff8a', 21, 13, 1, 2); P('#1a1622', 6, 7, 25, 3); P('#1a1622', 11, 0, 15, 8); P('#5a4f80', 11, 5, 15, 2); P('#cfd8c4', 28, 22 + e, 5, 4); P('#cfd8c4', 5, 24, 4, 5);
  }));
  S.reine = bete(e => dessin(40, 52, P => {   // un voile, une couronne, et rien dessous
    for (let i = 0; i < 20; i++) P(i % 3 ? '#3a2f5a' : '#524380', 13 - Math.floor(i * .45), 24 + i, 14 + Math.floor(i * .9), 1); for (const x of [6, 12, 18, 24, 30]) P('#3a2f5a', x, 44, 3, 4 + (x / 6 + e) % 2 * 3); P('#6f5ca8', 17, 24, 3, 19); P('#d9cdf5', 13, 12, 14, 13); P('#b8a8e0', 13, 22, 14, 3); P('#efe8ff', 15, 13, 4, 8); P('#8a7ab8', 11, 14, 3, 18); P('#8a7ab8', 26, 14, 3, 18);
    P('#ffe08a', 12, 9, 16, 3); for (const x of [12, 16, 20, 24, 27]) P('#ffe08a', x, 5 - (x === 20 ? 3 : 0), 1, 5 + (x === 20 ? 3 : 0)); P('#ff5a78', 19, 4, 3, 2); P('#d9cdf5', 4 + e, 27, 5, 3); P('#d9cdf5', 31 - e, 27, 5, 3); for (const [x, y] of [[9, 36], [27, 33], [20, 40], [14, 30]]) P('#fff4c2', x, y + e);
  }));
  const kiosque = (toit, mur, f) => dessin(26, 28, P => { P(mur, 4, 13, 18, 13); P(teinte(mur, -.2), 4, 24, 18, 2); P(teinte(mur, .2), 4, 13, 3, 11); for (let i = 0; i < 9; i++) P(i % 2 ? toit : teinte(toit, .15), 11 - i, 4 + i, 4 + i * 2, 1); P(teinte(toit, -.3), 2, 13, 22, 1); f(P); });
  S.bourg = {
    moulin: kiosque('#b85a3f', '#e8d8b4', P => { P('#6b4a30', 11, 18, 5, 8); P('#f1e8d4', 12, 1, 2, 17); P('#f1e8d4', 4, 8, 18, 2); P('#c9b08a', 13, 1, 1, 17); }), infirmerie: kiosque('#4f8f6a', '#f1ede2', P => { P('#d8384a', 11, 16, 4, 9); P('#d8384a', 8, 19, 10, 3); }),
    atelier: kiosque('#6a6f7a', '#a87245', P => { P('#3f2818', 8, 17, 10, 9); P('#c3ccd2', 10, 19, 6, 2); P('#8a6440', 12, 21, 2, 5); }), caserne: kiosque('#3f5f9a', '#a7b1b8', P => { P('#2d3444', 10, 18, 6, 8); P('#d9b04a', 6, 17, 2, 6); P('#d9b04a', 18, 17, 2, 6); }),
  };
  const meuble = (k, f) => { S.meubles[k] = dessin(20, 32, P => { P('#7a4a2e', 2, 24, 16, 7); P('#a87245', 2, 23, 16, 2); P('#f4c95d', 7, 27, 6, 2); f(P); }); };
  meuble('t_ronce', P => { P('#3f6a36', 9, 6, 3, 17); P('#5a8f4a', 9, 6, 1, 17); for (const [x, y] of [[6, 9], [12, 12], [6, 16], [12, 19]]) P('#f1e8d4', x, y, 3, 2); disque(P, '#c8384f', 10, 5, 4, 3); }); meuble('t_fossoyeur', P => { P('#6b4a30', 9, 3, 2, 14); P('#8d979f', 6, 14, 8, 8); P('#c3ccd2', 6, 14, 3, 7); P('#6b4a30', 7, 2, 6, 2); });
  meuble('t_reine', P => { P('#d9cdf5', 5, 7, 10, 15); P('#b8a8e0', 5, 19, 10, 3); P('#efe8ff', 7, 8, 3, 11); P('#ffe08a', 4, 4, 12, 3); for (const x of [4, 9, 15]) P('#ffe08a', x, 1, 1, 3); }); meuble('t_guerre', P => { P('#d9b04a', 8, 1, 4, 4); P('#f4c95d', 7, 5, 6, 10); P('#d9b04a', 7, 15, 2, 8); P('#d9b04a', 11, 15, 2, 8); P('#ffe08a', 13, 0, 2, 11); P('#ff7a3c', 12, 0, 4, 2); P('#c8452f', 4, 6, 3, 9); });
  // Le bourg autour du brasier, et les repaires des seigneurs
  V.dessinGuerre = (m, liste, lum, g, ombre) => {
    const G = J.guerre; if (!G) return; const t = G.t[m]; if (t && t.bourg) { const f = V.fort(m); t.bourg.forEach(k => { const i = Object.keys(V.BOURG).indexOf(k), x = (f.x + .5 + [-3, 3, -3, 3][i]) * T, y = (f.y + [-.6, -.6, 3, 3][i]) * T; liste.push({ y, f: () => { ombre(x, y, 11); g.drawImage(S.bourg[k], x - 13, y - 27); } }); }); }
    if (t && t.as && t.as.mach) { const f = V.fort(m); if (t.as.mach.includes('etendard')) liste.push({ y: (f.y + 2) * T, f: () => { const b = V.banniere(-1, -1, t.as.s === 'tenir' ? t.de : t.as.qui); g.drawImage(b, (f.x + 2) * T, (f.y + 2) * T - 27); } }); }
    for (const k in G.seig || {}) { const c = G.seig[k]; if (c.m !== m) continue; const [a, b] = V.nidEn(m), X = (a + 2.8) * T, Y = (b + .6) * T; liste.push({ y: Y, f: () => { ombre(X, Y, 13); g.drawImage(S.nid[c.n - 1], X - 20, Y - 42); } }); lum.push([X, Y - 30, 40, 'lave']); }
  };

  // ---- La carte de la guerre ----
  const N = 21; let choisi = null, ou = 0; V.gestes = V.gestes || {};
  const carteGuerre = c => {
    const g = c.getContext('2d'), e = c.width / N, G = J.guerre, f = J.moi.faction, coin = m => { const [x, y] = V.region(m); return [(x + 10) * e, (y + 10) * e]; }; g.fillStyle = '#141c27'; g.fillRect(0, 0, c.width, c.width);
    const zone = (x, y) => { const m = V.carteDe(x, y); return m < 0 ? 0 : V.territoireDe(m) || (V.zoneFaction(m) ? 'q' + V.zoneFaction(m) : Math.max(Math.abs(x), Math.abs(y)) < 2 ? 'n' : 0); };
    for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) {
      const z = zone(x, y), X = (x + 10) * e, Y = (y + 10) * e; if (!z) { g.fillStyle = '#1c2733'; g.fillRect(X, Y, e, e); continue; }
      g.globalAlpha = typeof z === 'string' ? .95 : z === choisi ? .85 : .5; g.fillStyle = z === 'n' ? '#ffe9a8' : typeof z === 'string' ? V.CAMPS[z.slice(1)][1] : V.CAMPS[G.t[z].de][1]; g.fillRect(X, Y, e + .5, e + .5); g.globalAlpha = 1;
      g.fillStyle = '#141c27'; if (zone(x + 1, y) !== z) g.fillRect(X + e - 1.5, Y, 3, e); if (zone(x, y + 1) !== z) g.fillRect(X, Y + e - 1.5, e, 3); if (zone(x - 1, y) !== z) g.fillRect(X - 1.5, Y, 3, e); if (zone(x, y - 1) !== z) g.fillRect(X, Y - 1.5, e, 3);
    }
    const mot = (t, x, y, col) => { g.font = '800 26px Alegreya, sans-serif'; g.textAlign = 'center'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeStyle = '#141c27'; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
    for (const F of Object.values(V.FACTIONS)) mot(F.nom, (F.qg[0] + 10.5) * e, (F.qg[1] + 10.8) * e, '#fff'); mot('Valombre', 10.5 * e, 10.8 * e, '#fff');
    for (const k in G.t) {
      const t = G.t[k], [X, Y] = coin(+k), x = X + e / 2, y = Y + e / 2; g.fillStyle = +k === choisi ? '#fff' : '#141c27'; g.beginPath(); g.arc(x, y, e * .52, 0, 7); g.fill(); g.fillStyle = V.CAMPS[t.de][1]; g.beginPath(); g.moveTo(x, y - e * .4); g.quadraticCurveTo(x + e * .42, y + e * .1, x, y + e * .36); g.quadraticCurveTo(x - e * .42, y + e * .1, x, y - e * .4); g.fill();
      if (t.as) mot('!', x + e * .6, y - e * .1, '#ff8a6a'); else if (f && t.de !== f && (t.br[f] || 0) >= 100) mot('✓', x + e * .7, y - e * .1, '#a5f0a0');
    }
    for (const k in G.seig || {}) { const [X, Y] = coin(G.seig[k].m); g.fillStyle = '#141c27'; g.beginPath(); g.arc(X + e * 1.1, Y + e * .9, e * .26, 0, 7); g.fill(); g.fillStyle = '#ff5a78'; g.beginPath(); g.arc(X + e * 1.1, Y + e * .9, e * .17, 0, 7); g.fill(); }
    const m = V.chez(J.moiPos.m) && J.vil ? J.vil.m : J.moiPos.m, [X, Y] = coin(V.surf(m) ? m : V.jumelle(m) || 0); g.strokeStyle = '#ffd34d'; g.lineWidth = 4; g.strokeRect(X + 2, Y + 2, e - 4, e - 4);
  };
  V.apresPanneau = o => { if (o === 'guerre' && $('carteG')) carteGuerre($('carteG')); };
  V.gestes.carteG = (e, q) => { const x = Math.floor((e.clientX - q.left) / q.width * N) - 10, y = Math.floor((e.clientY - q.top) / q.height * N) - 10, z = V.territoireDe(V.carteDe(x, y)); if (z) choisi = z; };
  V.gestes.terr = a => { choisi = a.terr; };

  const min = t => Math.max(1, Math.ceil(t / 60)) + ' min', suivi = (k, txt = 'M’y guider') => bout({ suivre: J.suivi === k ? null : k }, J.suivi === k ? 'Ne plus suivre' : txt, true);
  function fiche(m) {
    const G = J.guerre, f = J.moi.faction, t = G.t[m], D = V.TERRITOIRES[m], [nom, col] = V.CAMPS[t.de], mien = f && t.de === f, a = t.as, F = V.fort(+m), la = +m === J.moiPos.m && Math.hypot(F.x + .5 - J.moiPos.x / T, F.y + .5 - J.moiPos.y / T) < 6, br = Math.floor(t.br[f] || 0), touche = f && V.touche(f, m, k => G.t[k].de), treve = t.treve - J.t, paix = f && (G.paix[[f, t.de].sort().join('|')] || 0) > J.t;
    let corps = `<small>Tenu par <b style="font-size:inherit;color:${col}">${nom}</b>. Danger ${V.niveau(+m)}. Richesse : ${D.bien}.${treve > 0 ? ' Trêve encore ' + min(treve) + '.' : ''}</small>`, b = '';
    if (a) corps += `<small>${a.s === 'tenir' && !a.n ? 'Une attaque arrive.' : a.s === 'raid' ? 'Raid en cours.' : 'Assaut en cours, vague ' + a.n + ' sur 3.'}</small>`; const max = V.gardesMax(t);
    if (mien) {
      corps += `<small>Feu : ${Math.max(0, t.feu)} %. Gardes : ${t.gardes} sur ${max}. Blocs du fort : ${t.plan}${t.manque ? ', dont ' + t.manque + ' à réparer' : ''}. Récolte prête : ${t.stock} sur ${V.stockMax(t)}.</small>${jauge(t.feu)}`;
      if (la) b = bout({ k: 'offrir' }, J.moi.res.charbon >= 3 ? 'Nourrir (3 charbon)' : 'Nourrir (10 bois)', t.feu >= 99) + bout({ k: 'garde' }, 'Engager un garde (15 vivres, 10 or)', t.gardes >= max || !assez(V.PRIX_GARDE)) + (t.stock ? bout({ k: 'richesse' }, 'Récolter') : '') + (t.manque ? bout({ k: 'reparer' }, 'Réparer le fort', !!a) : '');
    } else if (f) {
      corps += touche ? `<small>Braises de ton camp : ${br} sur 100</small>${jauge(br)}` : '<small>Ton camp ne touche pas encore ce territoire. Prends d’abord un voisin.</small>';
      if (paix) corps += '<small>Un traité vous lie : ni raid ni assaut.</small>'; else if (la && touche && !a) b = (br >= 100 ? bout({ k: 'assaut', f: 1 }, 'Lancer l’assaut', t.de !== 'ombre' && treve > 0) : bout({ k: 'offrir' }, 'Offrir 10 bois', !assez(V.OFFRANDE))) + bout({ k: 'raid', f: 1 }, t.raid > J.t ? 'Réserves vides, ' + min(t.raid - J.t) : 'Raid sur les réserves', t.raid > J.t);
    }
    const bourg = t.bourg.length || mien ? `<small><b style="font-size:inherit">Bourg :</b> ${t.bourg.map(k => V.BOURG[k].nom).join(', ') || 'rien encore'}.</small>` : '';
    const batir = mien && la ? `<ul>${Object.entries(V.BOURG).filter(([k]) => !t.bourg.includes(k)).map(([k, B]) => ligne(`<img src="${V.vue(S.bourg[k])}" width="42" height="45" alt="">`, B.nom, B.desc + cout(B.cout), bout({ k: 'bourg', b: k }, 'Bâtir', !assez(B.cout)))).join('')}</ul>` : '';
    return `<div class="terr" style="--c:${col}"><b>${V.nomCarte(+m)}</b>${corps}${bourg}<div class="rang">${b}${la ? '' : suivi('g:' + m)}</div>${batir}</div>`;
  }
  PAN.guerre = () => {
    const G = J.guerre, f = J.moi.faction, m = J.moi; if (!G) return ''; const ici = V.territoireDe(J.moiPos.m), L = Object.entries(G.t), miens = L.filter(([, t]) => t.de === f), nb = miens.length;
    const urgent = L.find(([, t]) => t.as && (t.de === f || t.as.qui === f)); if (ici !== ou) { ou = ici; if (ici) choisi = ici; } if (!choisi || !G.t[choisi]) choisi = urgent ? +urgent[0] : ici || +(L.find(([k, t]) => f && t.de !== f && V.touche(f, k, q => G.t[q].de)) || L[0])[0];
    const puce = ([k, t]) => { const br = Math.floor(t.br[f] || 0); return `<li style="border-left:5px solid ${V.CAMPS[t.de][1]}"><div><b>${V.nomCarte(+k)}</b><small>${t.as ? 'Bataille en cours !' : t.de === f ? 'Feu ' + Math.max(0, t.feu) + ' %, récolte ' + t.stock + (t.gardes ? ', ' + t.gardes + ' garde' + s1(t.gardes) : '') : V.TERRITOIRES[k].bien + ', braises ' + br + ' sur 100'}</small></div>${bout({ fait: 'terr', terr: +k }, 'Voir', true)}</li>`; };
    const prendre = L.filter(([k, t]) => f && t.de !== f && V.touche(f, k, q => G.t[q].de)), c = G.corb, repaire = (k, nom, x, txt) => `<div class="terr" style="--c:#ff5a78"><b>${nom} : ${V.TANIERES[x.n - 1].toLowerCase()}, ${V.nomCarte(x.m)}</b><small>${txt}</small><div class="rang">${suivi(k)}</div></div>`;
    return `<canvas id="carteG" class="carteG" width="840" height="840"></canvas>${fiche(choisi)}`
      + (f ? `<div class="age"><b>${V.FACTIONS[f].nom} : ${nb} territoire${s1(nb)} sur 12</b>${jauge(Math.min(100, nb / V.VICTOIRE * 100))}<small>${nb >= V.VICTOIRE ? 'Le monde est à portée de main.' : 'Tiens-en ' + V.VICTOIRE + ' en même temps pour gagner la guerre.'}${G.n ? ' Guerres déjà terminées : ' + G.n + '.' : ''}</small>${nb >= V.VICTOIRE ? `<div class="rang">${bout({ sur: { k: 'victoire' }, txt: 'Proclamer la victoire ? Tu reçois une légende, 5 diamants et une statue. Les territoires repartent à zéro, et la guerre suivante sera plus rude.' }, 'Proclamer la victoire')}</div>` : ''}</div>`
        : '<p class="note">Pour prendre un territoire, il faut une faction. Trois émissaires t’attendent au sud de la place de Valombre.</p>')
      + (nb ? `<h3>À ton camp</h3><ul>${miens.map(puce).join('')}</ul>` : '') + (prendre.length ? `<h3>À prendre</h3><p class="note">Sur les cartes d’un territoire, tes combats, récoltes et aventures donnent des braises, deux fois plus sur celle du brasier. À 100, lance l’assaut et bats trois vagues.</p><ul>${prendre.map(puce).join('')}</ul>` : '')
      + `<h3>Seigneurs de l’Ombre</h3>` + (c ? repaire('corbeau', 'Le Corbeau', c, 'Il vole la réserve de ton village et se renforce avec le temps.') : '') + Object.entries(G.seig).map(([k, x]) => repaire('s:' + k, V.SEIGNEURS[k].nom, x, V.SEIGNEURS[k].fait + ' ' + V.SEIGNEURS[k].conseil)).join('') + (c || Object.keys(G.seig).length ? '' : '<p class="note">Aucun repaire en vue pour l’instant.</p>')
      + `<h3>Tes richesses de guerre</h3><p class="note">Récolte-les au brasier de tes territoires, ou prends-les dans un raid. Au marché, deux s’échangent contre une.</p><div class="biens">${Object.entries(V.RICHESSES).map(([k, r]) => `<span style="--c:${r.col}">${r.nom} <b>${m.biens[k] || 0}</b></span>`).join('')}</div>${J.vil ? `<div class="rang">${bout({ k: 'banquet' }, 'Donner un banquet (20 vivres)', !Object.values(m.biens).some(n => n > 0))}</div><p class="note">Près de ton Foyer, une fois par jour. Une richesse de chaque sorte y passe : plus il y en a, plus tu gagnes d’honneur, et le village est heureux.</p>` : ''}`
      + `<h3>Machines de siège</h3><p class="note">Elles se fabriquent près d’un établi, d’une forge ou d’un Atelier de siège. Pendant un assaut, elles apparaissent en haut de l’écran. Chacune sert une fois par assaut.</p><ul>${Object.entries(V.MACHINES).map(([k, M]) => ligne(ic('machine_' + k, 32), M.nom + ' : ' + (m.siege[k] || 0), M.desc + cout(M.cout) + '<small>et une richesse : ' + V.RICHESSES[M.bien].nom.toLowerCase() + '</small>', bout({ k: 'machine', t: k }, 'Fabriquer', !(m.biens[M.bien] > 0) || !assez(M.cout)))).join('')}</ul>`
      + (f ? `<h3>Traités</h3><p class="note">Pendant ${V.DUREE_TRAITE / 60} minutes, ce camp ne t’attaque plus, et toi non plus.</p><ul>${Object.keys(V.FACTIONS).filter(k => k !== f).map(k => { const p = (G.paix[[f, k].sort().join('|')] || 0) - J.t; return ligne('', V.FACTIONS[k].nom, p > 0 ? 'En paix encore ' + min(p) : cout(V.PRIX_TRAITE), p > 0 ? '<em>Signé</em>' : bout({ k: 'traite', f: k }, 'Signer', !assez(V.PRIX_TRAITE))); }).join('')}</ul>` : '')
      + '<p class="note">À la guerre, si tu tombes, tu te relèves près du fort sans rien perdre. Ton village ne peut jamais être pris.</p>';
  };
  const I = {
    machine_belier: P => { P('#6b4a30', 0, 5, 11, 4); P('#a87245', 0, 5, 11, 1); P('#8d979f', 10, 4, 4, 6); P('#c3ccd2', 10, 4, 4, 2); P('#3f2818', 2, 10, 3, 3); P('#3f2818', 8, 10, 3, 3); P('#6b4a30', 1, 2, 9, 2); },
    machine_catapulte: P => { P('#6b4a30', 1, 9, 12, 2); P('#a87245', 1, 9, 12, 1); P('#3f2818', 1, 11, 3, 3); P('#3f2818', 10, 11, 3, 3); for (let i = 0; i < 7; i++) P('#8a6440', 3 + i, 8 - i, 2, 2); P('#8d979f', 9, 0, 4, 4); P('#6b4a30', 9, 5, 2, 5); },
    machine_etendard: P => { P('#8a6440', 3, 0, 1, 14); P('#c8452f', 4, 1, 9, 7); P('#e8694f', 4, 1, 9, 2); P('#ffe08a', 7, 3, 3, 3); P('#c8452f', 4, 8, 3, 2); P('#c8452f', 10, 8, 3, 2); },
  };
  for (const k in I) { V.icones[k] = dessin(14, 14, I[k]); V.url[k] = V.vue(V.icones[k]); }

  // ---- Pendant l'assaut : les machines à portée de doigt ----
  let html = null;
  V.engins = () => {
    const G = J.guerre, m = J.moi, f = m && m.faction, t = G && G.t[J.moiPos.m], a = t && t.as; let h = ''; if (a && f && !(a.s === 'tenir' && !a.n) && f === (a.s === 'tenir' ? t.de : a.qui)) h = Object.keys(V.MACHINES).filter(k => m.siege[k] > 0 && !a.mach.includes(k) && !(V.MACHINES[k].att && a.s === 'tenir')).map(k => `<button type="button" data-e="${k}" aria-label="${V.MACHINES[k].nom}"><img src="${V.url['machine_' + k]}" width="34" height="34" alt=""><span>${m.siege[k]}</span></button>`).join('');
    if (h !== html) { html = h; $('engins').innerHTML = h; }
  };
  $('engins').onpointerdown = e => { const b = e.target.closest('button'); if (b) { e.preventDefault(); J.net.envoyer({ k: 'engin', t: b.dataset.e }); } };
  V.butSeigneur = s => s.startsWith('s:') && J.guerre && J.guerre.seig && J.guerre.seig[s.slice(2)];

  // ---- Savoirs et grands choix ----
  PAN.savoirs = () => {
    const v = J.vil; if (!v) return '<p class="note">Les savoirs s’étudient dans un village.</p>'; const n = v.savoirs.length, el = v.elans || [], ch = v.voies || {};
    return `<p class="note">L’École rapporte du savoir. Tu en as ${J.avoirC('savoir')}. Ce que tu fais dans le monde aide à comprendre : le prix baisse alors de 40 %.</p><ul>${Object.entries(V.SAVOIRS).map(([k, s]) => { const ok = v.savoirs.includes(k), p = V.prixSavoir(k, el.includes(k)); return ligne(ic('savoir', 32), s.nom, s.desc + (ok ? '' : `<small>${el.includes(k) ? 'Ton expérience t’aide : ' + s.cout + ' → ' + p : 'Pour payer moins : ' + V.ELANS[k][0][0].toLowerCase() + V.ELANS[k][0].slice(1)}</small>` + cout({ savoir: p })), ok ? '<em>Acquis</em>' : bout({ k: 'etudier', s: k }, 'Étudier', !assez({ savoir: p }))); }).join('')}</ul>
      <h3>Les grands choix</h3><p class="note">Une seule voie par paire. Tu peux changer d’avis plus tard, pour ${V.PRIX_DETOUR} de savoir.</p>${Object.entries(V.VOIES).map(([k, D]) => `<h3>${D.nom}</h3>${n < D.savoirs ? `<p class="note">S’ouvre avec ${D.savoirs} savoirs acquis. Tu en as ${n}.</p>` : ''}<ul>${Object.entries(D.choix).map(([c, [nom, d]]) => ligne('', nom, d + (ch[k] === c || n < D.savoirs ? '' : cout({ savoir: ch[k] ? V.PRIX_DETOUR : V.PRIX_VOIE })), ch[k] === c ? '<em>Choisie</em>' : n < D.savoirs ? '' : bout({ k: 'voie', v: k, c }, 'Choisir', !assez({ savoir: ch[k] ? V.PRIX_DETOUR : V.PRIX_VOIE })))).join('')}</ul>`).join('')}`;
  };

  // ---- Marché des richesses ----
  let veut = 'fer'; const troc = PAN.troc; V.gestes.veut = a => { veut = a.b; };
  PAN.troc = () => { const b = J.moi.biens, l = Object.entries(V.RICHESSES).filter(([k]) => b[k] >= 2 && k !== veut); return troc() + (Object.values(b).some(n => n > 0) ? `<h3>Richesses de guerre</h3><p class="note">Deux contre une. Je cherche :</p><div class="biens">${Object.entries(V.RICHESSES).map(([k, r]) => `<button type="button" data-a='${JSON.stringify({ fait: 'veut', b: k })}' style="--c:${r.col}" aria-pressed="${k === veut}">${r.nom} <b>${b[k] || 0}</b></button>`).join('')}</div>${l.length ? `<ul>${l.map(([k, r]) => ligne('', '2 × ' + r.nom, 'contre 1 × ' + V.RICHESSES[veut].nom, bout({ k: 'changerBien', a: k, b: veut }, 'Échanger'))).join('')}</ul>` : '<p class="note">Il te faut deux richesses d’une autre sorte.</p>'}` : ''); };

  // ---- Échanges, signalements, modération ----
  PAN.echange = () => {
    const e = J.ech; if (!e) return ''; const moi = r => Math.floor(r.startsWith('b_') ? J.moi.biens[r.slice(2)] || 0 : J.moi.res[r] || 0), pas = r => r.startsWith('b_') || r === 'diamant' ? 1 : 5, vign = r => r.startsWith('b_') ? '' : ic(r, 24), lui = Object.entries(e.lui);
    return `<div class="age"><b>${esc(e.avec)} te donne</b><small>${lui.length ? lui.map(([r, n]) => n + ' ' + V.nomEchange(r).toLowerCase()).join(', ') : 'Rien pour l’instant.'}</small></div><div class="rang">${bout({ k: 'accord' }, e.okMoi ? 'En attente de l’autre' : 'D’accord', !!e.okMoi)}${bout({ k: 'finir', f: 1 }, 'Annuler', true)}</div><p class="note">${e.okLui ? esc(e.avec) + ' est d’accord. ' : ''}Toute retouche annule les deux accords.</p>
      <h3>Tu donnes</h3><ul>${V.ECHANGEABLES.filter(r => moi(r) > 0 || e.moi[r]).map(r => ligne(vign(r), V.nomEchange(r) + ' : ' + (e.moi[r] || 0), 'Tu en as ' + moi(r), `<div class="deux">${bout({ k: 'offre', r, n: Math.max(0, (e.moi[r] || 0) - pas(r)) }, '−', true)}${bout({ k: 'offre', r, n: (e.moi[r] || 0) + pas(r) }, '+', (e.moi[r] || 0) >= moi(r))}</div>`)).join('')}</ul>`;
  };
  const joueur = PAN.joueur; PAN.joueur = () => { const h = joueur(); return h ? h + `<div class="rang">${bout({ k: 'proposer', id: V.ui.qui, f: 1 }, 'Proposer un échange')}${J.net.wifi ? '' : bout({ sur: { k: 'signaler', id: V.ui.qui }, txt: 'Signaler ce joueur ? Ses derniers messages seront transmis aux modérateurs.' }, 'Signaler', true)}</div>` : ''; };
  PAN.signal = () => { const l = J.signal || []; return `<p class="note">Signalements récents, du plus neuf au plus ancien.</p>${l.length ? `<ul>${l.map(s => `<li><div><b>${esc(s.nom)}</b><small>Signalé par ${esc(s.par)}, ${new Date(s.t).toLocaleString('fr-FR')}</small>${s.dits.map(d => `<small>« ${esc(d)} »</small>`).join('')}<div class="rang">${[['muet', 'Muet 1 h'], ['ban', 'Exclure 7 jours'], ['pardon', 'Pardonner']].map(([q, n]) => bout({ k: 'moderer', q, cle: s.cle }, n, q === 'pardon')).join('')}</div></div></li>`).join('')}</ul>` : '<p class="note">Rien à signaler.</p>'}`; };
  V.enCode = j => j.toUpperCase().replace(/(.{4})(?=.)/g, '$1-'); let montreCode = false; V.gestes.code = () => { montreCode = !montreCode; };
  V.gestes.copier = () => { const t = V.enCode(V.jeton()); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => V.ui.info('Code copié.'), () => V.ui.info('Copie impossible : note le code à la main.')); };
  const reglages = PAN.reglages; PAN.reglages = () => reglages() + (J.net.local || J.net.wifi ? '' : `<h3>Ton code de récupération</h3><p class="note">Il te rend ton personnage en ligne sur un autre appareil. Garde-le secret : qui l’a joue à ta place.</p>${montreCode ? `<p class="code">${V.enCode(V.jeton())}</p>` : ''}<div class="rang">${bout({ fait: 'code' }, montreCode ? 'Cacher' : 'Montrer le code', true)}${montreCode ? bout({ fait: 'copier' }, 'Copier') : ''}${J.moi.modo ? bout({ k: 'moderer', q: 'liste' }, 'Signalements') : ''}</div>`);
  $('fCode').onsubmit = e => { e.preventDefault(); const c = $('code').value.toLowerCase().replace(/[^0-9a-f]/g, ''); if (c.length !== 40) { $('codeTxt').textContent = 'Ce code n’est pas complet : il compte 40 signes.'; return; } V.ecrire('valombre-jeton-avant', V.jeton()); V.ecrire('valombre-jeton', c); $('code').value = ''; $('codeTxt').textContent = 'C’est noté. Rejoins le monde partagé pour retrouver ton personnage.'; };

  const fermer = V.ui.fermer; V.ui.fermer = () => { if (V.ui.ouvert() === 'echange' && J.ech) { J.ech = null; J.net.envoyer({ k: 'finir' }); } fermer(); };
  V.recevoirPlus = m => {
    if (m.k === 'veutEchange') { if (J.muets.has(m.nom)) return true; V.son('quete'); J.invits.push({ t: 'ech', nom: m.nom, de: m.id, fin: J.horloge + 28 }); V.ui.invitations(); return true; }
    if (m.k === 'echange') { J.ech = m.fin ? null : m; if (m.fin) { if (V.ui.ouvert() === 'echange') V.ui.fermer(); } else if (V.ui.ouvert() !== 'echange') V.ui.ouvrir('echange'); else V.ui.maj(); return true; }
    if (m.k === 'signal') { J.signal = m.l; V.ui.ouvrir('signal'); return true; } return false;
  };
})(globalThis.V);
