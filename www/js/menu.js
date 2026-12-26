// Un menu qui grandit avec la partie, une courte explication à chaque nouveauté, et quoi faire ensuite. Chargé après wifi.js.
(function (V) {
  const J = V.J, ui = V.ui, { bout } = V.pan, OUVERT = 'valombre-ouvert', LUS = 'valombre-lus';
  let ouverts = null, lus = null, pointe = new Set();

  // Quand chaque page devient utile. Celles qui ne sont pas ici sont toujours là.
  const QUAND = {
    objets: () => J.rares.rar.length > 0, talents: () => Object.keys(V.TALENTS).some(a => V.placesTalent(J.moi, a) > 0), betes: () => (J.moi.fam && J.moi.fam.a.length > 0) || J.atlas.vus.length > 2, bateaux: () => (J.moi.nav && J.moi.nav.a.length > 0) || J.moi.quete >= 5,
    livre: () => !!J.moi.livre && ['b', 'p', 'l'].reduce((n, c) => n + V.trouvesLivre(J.moi.livre, c), 0) > 2, batir: () => J.moi.quete >= 2 || !!J.vil, village: () => !!J.vil, maison: () => !!J.vil, plans: () => !!J.vil && (J.vil.age > 1 || J.moi.quete >= 5), gardes: () => !!J.vil && (J.vil.age > 1 || J.moi.quete >= 5), ville: () => !!J.vil && J.moi.quete >= 5, savoirs: () => !!J.vil && (J.vil.age > 1 || J.moi.quete >= 5),
    tresors: () => J.atlas.vus.length > 1 || J.moi.quete >= 4,
    univers: () => J.atlas.vus.length > 1 || J.moi.quete >= 4, guerre: () => !!J.moi.faction || J.moi.quete >= 7, guilde: () => V.rangHonneur(J.moi.honneur) > 1 || !!(J.vil && (J.vil.guilde || J.vil.gens.length > 1)), equipe: () => !J.net.local || !!J.net.hote,
  };
  const cles = Object.keys(QUAND), liste = k => (V.lire(k) || '').split(',').filter(Boolean), garder = () => { V.ecrire(OUVERT, [...ouverts].join()); V.ecrire(LUS, [...lus].join()); };
  function charger() {
    // Une partie déjà avancée garde tous ses menus
    const t = V.lire(OUVERT); ouverts = new Set(liste(OUVERT)); lus = new Set(liste(LUS)); pointe = new Set(); if (t === null && (J.moi.quete >= 3 || J.moi.village || J.moi.honneur > 100 || J.atlas.vus.length > 3)) for (const k of cles) if (k !== 'equipe') ouverts.add(k);
    for (const k of cles) if (QUAND[k]()) ouverts.add(k); garder();
  }
  const pret = () => { if (J.titre || !J.moi || !J.atlas || !J.net) { ouverts = null; return false; } if (!ouverts) charger(); return true; };
  V.ouvert = k => !QUAND[k] || pret() && ouverts.has(k) && (k !== 'equipe' || QUAND.equipe());
  V.toutOuvert = () => pret() && cles.every(k => k === 'equipe' || ouverts.has(k));
  V.toutOuvrir = () => { if (!pret()) return; for (const k of cles) if (k !== 'equipe') ouverts.add(k); garder(); };
  V.jamaisLu = k => pointe.has(k); V.montrerOnglet = k => { if (!pret()) return; pointe.delete(k); if (QUAND[k] && !ouverts.has(k)) { ouverts.add(k); garder(); } };
  setInterval(() => {
    if (!pret()) return; const l = cles.filter(k => !ouverts.has(k) && QUAND[k]()); if (!l.length) return;
    for (const k of l) { ouverts.add(k); pointe.add(k); } garder(); ui.info('Nouveau dans le menu : ' + l.map(k => ui.ONGLETS[k]).join(', ') + '.', true);
  }, 1500);

  // ---- Une explication, la première fois ----
  const AIDES = {
    tenue: ['Ta tenue', 'Chaque emplacement a trois familles de pièces, avec chacune son point fort. Essaie, compare, et change selon l’aventure.'],
    objets: ['Objets rares', 'Un anneau, une cape et un talisman se portent en même temps. Touche « Porter » pour choisir le meilleur, et vends les autres.'],
    talents: ['Talents', 'Plus tu te sers d’une arme, plus tu progresses avec elle. À 20, 45 et 70, tu choisis un pouvoir sur deux.'],
    betes: ['Animaux', 'Certains animaux sauvages ont un petit cœur au-dessus d’eux. Nourris-les quatre fois sans les frapper, et ils te suivront.'],
    bateaux: ['Bateaux', 'Va au bord d’un lac ou de la mer avec du bois, et construis une barque ici. Un bouton en forme d’ancre apparaîtra près de l’eau.'],
    livre: ['Le grand livre', 'Il se remplit tout seul quand tu croises des créatures, pêches ou trouves des légendes. Chaque quart de chapitre donne une récompense.'],
    batir: ['Bâtir', 'Choisis un bâtiment, place-toi, puis touche le bouton rouge. Commence par le Foyer, puis une maison, puis un lieu de travail.'],
    village: ['Ton village', 'Chaque habitant peut tenir un poste et rapporter des ressources à la réserve. Donne-leur du travail avec les boutons + et −.'],
    ville: ['Ta ville', 'Des habitants bien servis travaillent mieux et en attirent d’autres. Occupe-toi d’abord de la barre la plus basse.'],
    plans: ['Les plans', 'Un plan garde une construction en mémoire. Tu peux ensuite la rebâtir ailleurs d’un seul geste, si tu as les ressources.'],
    gardes: ['Tes gardes', 'Ils t’accompagnent dehors et sous terre. Un bouton à l’écran leur donne tes ordres : suivre, tenir ou attaquer.'],
    maison: ['Ta maison', 'Entre dans ton Foyer pour la meubler. Pose d’abord un coffre personnel : ce que tu y ranges est à l’abri.'],
    savoirs: ['Savoirs', 'Bâtis une école et envoie des savants : ils rapportent du savoir, à échanger ici contre des progrès pour tout le village.'],
    tresors: ['Les trésors cachés', 'Chaque énigme mène à un trésor enterré. « Dos à la borne », le soleil levant est à droite, le couchant à gauche, et le midi en bas.'],
    univers: ['L’univers', 'Des portes relient les cartes entre elles. Passe près d’une borne de pierre pour l’éveiller, et tu pourras y voyager d’un coup.'],
    guerre: ['La guerre', 'Choisis d’abord une faction, au sud de la place de Valombre. Va ensuite combattre sur une carte « À prendre » pour gagner des braises : à 100, lance l’assaut depuis son brasier.'],
    guilde: ['Guilde', 'Une guilde donne à ton village un nom, une bannière et de la place pour plus de joueurs.'],
    epreuves: ['Les Épreuves', 'Formez une équipe de 2 à 5, restez près d’Hermance, et l’un de vous choisit l’épreuve. Il faut s’entraider : chacun sa dalle, chacun son cristal. Seul, tu peux t’entraîner, sans étoiles.'],
    etal: ['L’étal', 'Une potion à effet se boit avec le bouton jaune : change d’objet avec la flèche ronde à côté. Tout peut aussi se fabriquer soi-même, pour moins cher, dans Menu, Sac.'],
    tour: ['La tour sans fin', 'Bats tous les monstres d’un étage pour ouvrir l’escalier. Tu ne perds rien en tombant, alors va aussi loin que tu peux.'],
  };
  V.aide = k => AIDES[k] && pret() && !lus.has(k) ? `<div class="aide"><b>${AIDES[k][0]}</b>${AIDES[k][1]}<br>${bout({ compris: k }, 'Compris')}</div>` : '';
  V.compris = k => { if (pret()) { lus.add(k); garder(); } };

  // ---- Et maintenant ? Trois idées au plus, la plus pressée d'abord : [titre, détail, action, bouton] ----
  const DETAILS = [
    'Elle t’expliquera comment commencer.', 'Place-toi devant un arbre ou un rocher et garde le bouton rouge appuyé.', 'Éloigne-toi d’une trentaine de pas de la cité, puis choisis le Foyer.', 'Elle logera de nouveaux habitants.', 'Bâtis le camp, puis donne-lui un habitant dans la page Village.',
    'Il faut trois bâtiments, du bois, de la pierre et des vivres. Le bouton « Avancer » est dans la page Village.', 'Creuse du minerai, fonds-le en lingots, puis fabrique l’épée à la forge ou à l’établi.', 'Suis le chemin du nord depuis la place, avec quelques repas.', 'L’arc est dans une salle de côté, la clé dans une autre.', 'Il te faut la Relique, du bois, de la pierre, des lingots et de l’or.', 'C’est le plus grand bâtiment de tous.',
  ], OU = { 2: 'batir', 3: 'batir', 4: 'batir', 5: 'village', 6: 'sac', 9: 'village', 10: 'batir' };
  V.conseils = () => {
    const m = J.moi, v = J.vil, l = [], G = J.guerre, plus = (...a) => { if (l.length < 3) l.push(a); }, suivi = k => J.suivi === k; if (!m || !J.atlas) return l;
    const as = G && m.faction && Object.entries(G.t).find(([, t]) => t.de === m.faction && t.as); if (as) plus('Défends ' + V.nomCarte(+as[0]), 'Un de tes territoires est attaqué.', { suivre: 'g:' + as[0] }, 'M’y guider');
    if (m.quete < V.QUETES.length - 1) plus(V.QUETES[m.quete], DETAILS[m.quete], OU[m.quete] ? { ouvre: OU[m.quete] } : J.suivi ? { suivre: null } : null, OU[m.quete] ? 'Ouvrir' : 'Suivre');
    if (v && v.besoins && (m.quete > 4 || !m.quete)) {
      const occ = Object.values(v.postes).reduce((a, b) => a + b, 0), places = Object.keys(V.POSTES).some(p => { const t = Object.keys(V.BATIMENTS).find(b => V.BATIMENTS[b].poste === p); return (v.postes[p] || 0) < 2 * (v.nb[t] || 0); }), [k, n] = Object.entries(v.besoins).sort((a, b) => a[1] - b[1])[0];
      if (v.pop > occ && places) plus('Donne du travail à tes habitants', v.pop - occ > 1 ? v.pop - occ + ' habitants sont libres, et des postes les attendent.' : 'Un habitant est libre, et un poste l’attend.', { ouvre: 'village' }, 'Ouvrir'); else if (n < 45) plus('Ton village manque de : ' + V.BESOINS[k][0].toLowerCase(), V.BESOINS[k][2], { ouvre: k === 'route' ? 'ville' : 'batir' }, 'Ouvrir');
    }
    if (Object.keys(V.TALENTS).some(a => V.placesTalent(m, a) > ((J.rares.tal || {})[a] || []).length)) plus('Choisis un talent', 'Le premier choix est offert.', { ouvre: 'talents' }, 'Choisir');
    if (m.quete > 2 || v) {
      const h = J.atlas.hist, ici = V.surf(J.moiPos.m) && !V.sombre(J.moiPos.m) ? J.moiPos.m : 0, [a, b] = V.region(ici), loin = r => { const [c, d] = V.region(r.m); return Math.abs(a - c) + Math.abs(b - d) + V.niveau(r.m); };
      const cours = Object.entries(V.RECITS).find(([k]) => V.etape(h, k)), neuf = Object.entries(V.RECITS).filter(([k]) => h[k] === undefined).sort((x, y) => loin(x[1]) - loin(y[1]))[0];
      if (cours) plus(cours[1].nom, V.etape(h, cours[0]).but + '.', suivi(cours[0]) ? null : { suivre: cours[0] }, 'Suivre'); else if (neuf) plus('Va à ' + V.hameau(neuf[1].m).nom, 'Quelqu’un y a une histoire pour toi. ' + V.nomCarte(neuf[1].m) + ', danger ' + V.niveau(neuf[1].m) + '.', suivi('r:' + neuf[0]) ? null : { suivre: 'r:' + neuf[0] }, 'M’y guider');
      const d = m.quete > 8 && Object.entries(V.DONJONS).find(([k, D]) => !m.drap['b' + k] && (!D.besoin || m.drap[D.besoin])); if (d) plus('Explore : ' + d[1].nom, 'Un gardien et un nouvel objet t’y attendent, à ' + V.nomCarte(d[1].m) + '.', suivi(d[0]) ? null : { suivre: d[0] }, 'M’y guider');
      if (m.quete > 3 && !m.drap.mirabelle) plus('Va voir Mirabelle', 'Elle vend des potions, des repas et des armes sur la place de Valombre.', suivi('pnj:mirabelle') ? null : { suivre: 'pnj:mirabelle' }, 'M’y guider');
      if (!m.faction && m.quete > 5) plus('Choisis une faction', 'Trois émissaires t’attendent au sud de la place de Valombre. C’est le début de la guerre de territoire.', null, '');
      if (G && m.faction) plus('Prends un territoire', 'La page Guerre montre ceux qui sont à ta portée.', { ouvre: 'guerre' }, 'Ouvrir');
    }
    if (!l.length) plus('Explore', 'Passe une porte au bord de la carte : une région inconnue t’attend.', { ouvre: 'univers' }, 'Voir'); return l;
  };
})(globalThis.V);
