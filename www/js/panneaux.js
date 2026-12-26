// Menus du grand livre, des animaux, des bateaux, de la maison, de la tour et des saisons. Chargé après ui.js.
(function (V) {
  const J = V.J, { PAN, ligne, bout, cout, assez, jauge, ic } = V.pan, S = V.S, s1 = n => n > 1 ? 's' : '';
  const img = (c, w = 52) => { if (!c) return ''; const k = Math.min(1.6, w / c.width, 48 / c.height); return `<img class="vig" src="${V.vue(c)}" width="${Math.round(c.width * k)}" height="${Math.round(c.height * k)}" alt="">`; };
  const suivre = (k, off) => J.suivi === k ? bout({ suivre: null }, 'Ne plus suivre', true) : bout({ suivre: k }, 'M’y guider', off), dansMin = t => { const n = Math.max(1, Math.round(t / 60)); return n + ' min'; };

  // Ce qu'on lit en haut de l'écran
  V.butIdee = () => {
    const m = J.moiPos.m, s = String(J.suivi || ''); if (V.chez(m)) return 'Décore ta maison depuis Menu, Maison'; if (V.epreuve(m)) { const E = J.epr; return E && E.m === m ? E.b + (E.f || E.o ? '' : ' (' + Math.round(E.p * 100) + ' %)') + (E.f ? '' : '. Chutes permises : ' + E.r) : ''; } if (s === 'pnj:hermance') return 'Rejoins Hermance, à Valombre, pour les Épreuves'; if (s === 'pnj:mirabelle') return 'Rejoins Mirabelle, sur la place de Valombre';
    if (V.tour(m)) return 'Étage ' + V.etageDe(m) + (J.moi.drap['g' + m] ? ' : vaincu ! Monte par l’escalier, au nord' : ' : bats tous les monstres');
    if (V.sombre(m)) { const n = V.souvenirsLus(J.atlas.trouv, m - 2000); return J.moi.ref.includes(m - 2000) ? 'Reflet apaisé. La faille te ramène' : n < 3 ? 'Trouve les souvenirs : ' + n + ' sur 3' : 'Affronte ton reflet, ou touche la faille pour le rappeler'; }
    if (s.startsWith('ge:') && V.GEANTS[s.slice(3)]) return 'Trouve : ' + V.GEANTS[s.slice(3)].nom + ', ' + V.nomCarte(V.geantVu(s.slice(3)).m); if (s.startsWith('rf:') && V.REFLETS[s.slice(3)]) return 'Rejoins la faille, ' + V.nomCarte(+s.slice(3)); if (s === 'pnj:eudes') return 'Rejoins Eudes, à Valombre, pour entrer dans la tour'; if (s === 'pnj:fantine') return 'Rejoins Fantine, à Valombre'; return '';
  };

  PAN.livre = () => {
    const l = J.moi.livre; if (!l) return ''; const nomP = k => V.POISSONS[k].nom, noms = { b: k => V.BETES[k], p: nomP, l: k => V.LEGENDES[k][1] };
    const indice = f => [f.bio && 'vit ici : ' + f.bio.map(b => V.BIOMES[b].nom.toLowerCase()).join(', '), f.nuit && 'la nuit', f.temps === 'pluie' && 'sous la pluie', f.temps === 'brume' && 'dans le brouillard', f.large && 'depuis un bateau', f.saison && 'saison : ' + V.SAISONS[f.saison].nom.toLowerCase()].filter(Boolean).join(', ') || (f.r > 3 ? 'n’importe où, très rare' : 'partout');
    return `<p class="note">Tout ce que tu rencontres s’inscrit ici. Chaque quart de chapitre rapporte de l’or, des diamants et de l’honneur. Un chapitre complet donne un cœur et une légende.</p>` + Object.entries(V.LIVRE).map(([c, [t, f]]) => {
      const L = f(), n = V.trouvesLivre(l, c), vues = L.filter(k => l[c][k]), non = L.filter(k => !l[c][k]);
      return `<h3>${t} : ${n} sur ${L.length}</h3>${jauge(n / L.length * 100)}<div class="livre">${vues.map(k => `<figure>${c === 'b' ? img((S[k] && (S[k].length === 4 ? S[k][1][0] : S[k][1][0])), 48) : ''}<figcaption>${noms[c](k)}${c !== 'l' ? `<small>${l[c][k]}</small>` : ''}</figcaption></figure>`).join('')}</div>`
        + (c === 'p' && non.length ? `<details><summary>Encore à pêcher : ${non.length}</summary><ul class="jrn">${non.map(k => `<li><div><b>${'★'.repeat(V.POISSONS[k].r)}</b><small>${indice(V.POISSONS[k])}</small></div></li>`).join('')}</ul></details>` : non.length ? `<p class="note" style="margin-top:8px">Encore ${non.length} à découvrir.</p>` : '');
    }).join('');
  };
  PAN.betes = () => {
    const f = J.moi.fam; if (!f) return ''; return `<p class="note">Un animal sauvage au petit cœur ? Approche-toi doucement et donne-lui ${V.CONFIANCE} repas de ${V.FAMILIERS.loup.mange.vivres} vivres avec le bouton rouge. Ne le frappe pas, il s’enfuirait.</p><ul>${Object.entries(V.FAMILIERS).map(([k, F]) => ligne(img(S['fam_' + k][1][0]), F.nom, F.desc + (f.a.includes(k) ? '' : ' On le croise parfois ici : ' + F.bio.map(b => V.BIOMES[b].nom.toLowerCase()).join(', ') + '.'), f.a.includes(k) ? f.c === k ? bout({ k: 'familier', t: '' }, 'Laisser au repos', true) : bout({ k: 'familier', t: k }, 'Emmener') : '')).join('')}</ul>
      <h3>Colosses</h3><p class="note">Trois bêtes immenses voyagent d’une carte à l’autre. Chacune craint une arme. La première victoire sur chacune donne un cœur, une légende et un trophée.</p><ul>${Object.entries(V.GEANTS).map(([k, G]) => { const g = V.geantVu(k); return ligne(img(S[k][1][0], 60), G.nom + (J.moi.drap['ge_' + k] ? ' ✓' : ''), (g.mort ? 'Il dort. Il repartira dans ' : V.nomCarte(g.m) + ', danger ' + V.niveau(g.m) + '. Encore là ') + dansMin(g.reste) + '.<br>' + G.conseil, g.mort ? '' : suivre('ge:' + k)); }).join('')}</ul>`;
  };
  PAN.bateaux = () => {
    const n = J.moi.nav; if (!n) return ''; const pres = V.surf(J.moiPos.m) && V.Monde.prototype.rivage.call({ esp: J.esp }, J.moiPos, 4);
    return `<p class="note">Un bateau se construit au bord de l’eau. Ensuite, près d’un lac ou de la mer, touche le bouton en forme d’ancre. Au bout de la carte, la mer continue souvent vers la voisine.</p><ul>${Object.entries(V.BATEAUX).map(([k, b]) => ligne(img(k === 'voilier' ? S.voilier : S.bateaux.barque.c[0]), b.nom, b.desc + (n.a.includes(k) ? '' : cout(b.cout)), n.a.includes(k) ? n.c === k ? '<em>Au port</em>' : bout({ k: 'bateau', t: k }, 'Prendre') : bout({ k: 'bateau', t: k }, 'Construire', !pres || !assez(b.cout)))).join('')}</ul>
      <h3>Épaves fouillées : ${J.moi.epa.length}</h3><p class="note">Elles dorment en eau profonde, surtout dans les archipels. Approche en bateau et touche le bouton rouge pour plonger. La laine du voilier vient des moutons d’une Bergerie, ou du marché.</p>`;
  };
  PAN.maison = () => {
    const v = J.vil; if (!v) return '<p class="note">Fonde d’abord un village : son Foyer deviendra ta maison.</p>'; const la = V.chez(J.moiPos.m) && J.moiPos.m === V.numMaison(v.id), n = {}; if (la) for (const [c, t] of J.esp.meubles) if (Math.floor(c / 1e6) === J.moiPos.m) n[t] = (n[t] || 0) + 1;
    const L = Object.entries(V.MEUBLES), item = ([k, d]) => { const ok = !d.besoin || J.moi.drap[d.besoin]; return ligne(img(S.meubles[k], 40), d.nom + (n[k] ? ` (${n[k]} posé${s1(n[k])})` : ''), ok ? (d.dit2 ? d.dit2 + ' ' : '') + 'Charme ' + d.pts + cout(d.cout) : d.dit, ok && la ? bout({ meuble: k }, 'Poser', !assez(d.cout)) : ok ? '' : '<em>À gagner</em>'); };
    return `<div class="age"><b>Charme : ${v.charme || 0}</b>${jauge(Math.min(100, (v.charme || 0) / 40 * 100))}<small>Une maison charmante rend tout ton village plus heureux, jusqu’à 40. Chaque sorte de meuble compte une fois.</small>${la ? '' : `<div class="rang">${bout({ k: 'entrer', f: 1 }, 'Entrer chez toi')}</div><small>Il faut être près de ton Foyer.</small>`}</div>
      <h3>Meubles</h3><p class="note">Pour ranger un meuble, tourne-toi vers lui et touche le bouton rouge. Tu récupères tout.</p><ul>${L.filter(([, d]) => !d.besoin).map(item).join('')}</ul><h3>Trophées</h3><ul>${L.filter(([k]) => k.startsWith('t_')).map(item).join('')}</ul><h3>Souvenirs de fête</h3><ul>${L.filter(([k]) => k.startsWith('fe_')).map(item).join('')}</ul>`;
  };
  // Le coffre personnel : pasC est la quantité déplacée à chaque appui
  let pasC = 10; V.gestes = V.gestes || {}; V.gestes.pas = a => { pasC = a.n; };
  const coffre = () => {
    const c = J.coffre, m = J.moi, d = n => Math.floor(n || 0), noms = V.OBJETS; if (!c) return '<p class="note">Le coffre s’ouvre…</p>';
    const rang = (q, r, nom, sac, bo) => ligne(ic(r, 32), nom, `Sur toi ${sac}, au coffre ${bo}`, `<div class="deux">${bout({ k: 'coffre', q, r, s: 1, n: pasC }, 'Mettre', !sac)}${bout({ k: 'coffre', q, r, s: -1, n: pasC }, 'Prendre', !bo)}</div>`);
    const rare = (o, met) => `<li class="rare" style="--c:${V.QUALITES[o.q][1]}">${ic(o.t, 32)}<div><b>${V.nomObjet(o)}</b><small>${V.texteEffets(o.e).join('<br>')}</small></div>${bout({ k: 'coffre', q: 'rar', i: o.i, s: met ? 1 : -1 }, met ? 'Mettre' : 'Prendre')}</li>`;
    const recu = Object.entries(c.recu).filter(([, n]) => n >= 1).map(([r, n]) => d(n) + ' ' + V.RES[r].toLowerCase()).join(', '), libres = J.rares.rar.filter(o => J.rares.porte[o.t] !== o.i);
    return `<p class="note">Toi seul peux l’ouvrir. L’or que tu y laisses n’est jamais perdu quand tu tombes.</p>${recu ? `<div class="age"><b>Ta part du village</b><small>Reçu depuis ta dernière visite : ${recu}.</small></div>` : ''}
      <div class="rang">${[[1, 'Par 1'], [10, 'Par 10'], [1e6, 'Tout']].map(([n, t]) => bout({ fait: 'pas', n }, t, n !== pasC)).join('')}${bout({ k: 'coffreTout' }, 'Ranger mes ressources')}</div>
      <h3>Ressources</h3><ul>${Object.keys(V.RES).filter(r => r === 'or' || d(m.res[r]) || d(c.res[r])).map(r => rang('res', r, V.RES[r], d(m.res[r]), d(c.res[r]))).join('')}</ul>
      <h3>Potions, repas et flèches</h3><ul>${V.OBJETS_COFFRE.filter((r, i) => i < 3 || d(m.obj[r]) || d(c.obj[r])).map(r => rang('obj', r, noms[r], d(m.obj[r]), d(c.obj[r]))).join('')}</ul>
      <h3>Objets rares au coffre : ${c.rar.length} sur ${V.COFFRE_RARE}</h3>${c.rar.length ? `<ul>${c.rar.map(o => rare(o)).join('')}</ul>` : '<p class="note">Aucun pour l’instant.</p>'}
      ${libres.length ? `<h3>Dans ton sac</h3><ul>${libres.map(o => rare(o, 1)).join('')}</ul>` : ''}`;
  };
  PAN.meuble = () => { const c = V.ui.vise, d = c && V.MEUBLES[c.q]; if (!d) return ''; if (c.q === 'coffre' && J.vil && J.moiPos.m === V.numMaison(J.vil.id)) return coffre() + `<div class="rang">${bout({ k: 'ranger', x: c.x, y: c.y }, 'Ranger ce meuble', true)}</div><p class="note">Ce que tu y as mis reste à toi, même sans le meuble.</p>`; return `<div class="tete">${img(S.meubles[c.q], 60)}<div><b>${d.nom}</b><small>Charme ${d.pts}</small></div></div><div class="rang">${c.q === 'cheminee' || c.q === 'lit' ? bout({ k: 'reposer' }, 'Se reposer') : ''}${bout({ k: 'ranger', x: c.x, y: c.y }, 'Ranger', true)}</div>`; };
  PAN.tour = () => `<p>« Chaque étage est plus dur que le précédent, dit Eudes. Personne n’en a jamais vu le sommet. »</p><div class="age"><b>Ton record : ${J.moi.tourR ? 'étage ' + J.moi.tourR : 'aucun'}</b><small>Un gardien tient un étage sur cinq, avec un objet rare à la clé, puis te laisse reprendre toutes tes forces. Si tu tombes, tu ne perds rien. Tu peux ressortir par la porte du sud.</small></div><div class="rang">${bout({ k: 'tour' }, 'Entrer dans la tour')}</div>`;

  const journal = PAN.journal; PAN.journal = () => {
    const m = J.moi, s = V.saison(J.t), Z = V.SAISONS[s.k], a = m.sais[s.k] || 0, fait = m.sais.f === s.n;
    return journal() + `<h3>${Z.nom}, jour ${s.jour + 1} sur ${V.JOURS_SAISON}</h3><ul>${ligne('', Z.fete + (s.fete ? ' : c’est aujourd’hui !' : ''), Z.dit + ' ' + Z.fruit[1] + ' : ' + a + ' sur ' + V.PRIX_FETE + '. ' + (fait ? 'Tu as participé à cette fête.' : 'Apporte-les à Fantine, à Valombre, le dernier jour de la saison.'), fait ? '<em>Fini</em>' : suivre('pnj:fantine'))}</ul>
      <h3>La tour sans fin</h3><ul>${ligne('', m.tourR ? 'Record : étage ' + m.tourR : 'Jamais tentée', 'Eudes en garde l’entrée, au nord-est de la place de Valombre.', suivre('pnj:eudes'))}</ul>
      <h3>Le côté de l’Ombre : ${m.ref.length} sur 8</h3><p class="note">Huit cartes ont un reflet sombre. On y entre par une faille, avec une lanterne de veilleur${m.eq.lanterne ? '' : ' (à fabriquer à l’établi)'}.</p><ul>${Object.entries(V.REFLETS).sort((x, y) => V.niveau(+x[0]) - V.niveau(+y[0])).map(([b, R]) => ligne('', R.nom, V.nomCarte(+b) + ', danger ' + V.niveau(+b) + '. Souvenirs : ' + V.souvenirsLus(J.atlas.trouv, +b) + ' sur 3', m.ref.includes(+b) ? '<em>Apaisé</em>' : suivre('rf:' + b))).join('')}</ul>`;
  };
})(globalThis.V);
