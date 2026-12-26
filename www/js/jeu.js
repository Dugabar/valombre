// Le client : affichage, commandes, prédiction du déplacement du joueur.
(function (V) {
  const { T, C, O, N } = V, S = V.S, TAU = Math.PI * 2, $ = i => document.getElementById(i);
  const cv = $('jeu'), g = cv.getContext('2d'), sur = $('dessus'), h = sur.getContext('2d');
  let L = 0, H = 0, zoom = 4, dpr = 1, K = 3, peine = false;   // K : finesse de l'image, en points par pixel du dessin
  // Tout dessin passe par sa version adoucie ; les images déjà fines sont marquées « brut »
  const peindre = g.drawImage.bind(g), brut = c => { c.brut = true; return c; }, net = v => Math.round(v * K) / K;
  g.drawImage = (s, ...a) => { if (s.brut) return peindre(s, ...a); const f = V.lisse(s); if (a.length === 8) return peindre(f, a[0] * 4, a[1] * 4, a[2] * 4, a[3] * 4, a[4], a[5], a[6], a[7]); peindre(f, a[0], a[1], a.length === 4 ? a[2] : s.width, a.length === 4 ? a[3] : s.height); };
  const J = V.J = { rares: { rar: [], porte: {}, tal: {} }, net: null, esp: null, t: 60, id: 0, moi: null, vil: null, villages: new Map(), moiPos: { m: 0, x: 0, y: 0 }, dir: 1, angle: Math.PI / 2, marche: 0, ents: new Map(), qui: new Map(), nivs: new Map(), pose: null, objet: 'arc', peche: null, titre: true, bulles: new Map(), brume: new Uint8Array(64 * 64), brumeM: -1, atlas: { vus: [0], bornes: [0], tres: [], hist: {}, cpt: {}, trouv: [], dons: [], secr: [] }, suivi: null, bloc: 0, horsBloc: null, plan: null, plans: [] };
  Object.assign(J, { eq: [], chefEq: 0, invits: [], enLigne: [], canal: '', muets: new Set((V.lire('valombre-muets') || '').split('\n').filter(Boolean)) });
  V.effets = V.lire('valombre-effets') !== 'reduits';
  // Confort de jeu, réglé dans Menu, Réglages
  V.reglages = { vibre: V.lire('valombre-vibre') !== 'non', gaucher: V.lire('valombre-gaucher') === 'oui', grands: V.lire('valombre-grands') === 'oui' };
  V.vibrer = ms => { if (V.reglages.vibre && navigator.vibrate) try { navigator.vibrate(ms); } catch {} };
  const poserReglages = () => { document.body.classList.toggle('gaucher', V.reglages.gaucher); document.body.classList.toggle('grands', V.reglages.grands); }; poserReglages();
  V.regler = k => { V.reglages[k] = !V.reglages[k]; V.ecrire('valombre-' + k, V.reglages[k] ? 'oui' : 'non'); poserReglages(); if (k === 'vibre') V.vibrer(40); };
  J.arme = V.lire('valombre-arme') || 'epee';
  // Les armes rangées restent dans le sac : le bouton de changement les saute
  const rangees = new Set((V.lire('valombre-rangees') || '').split(',').filter(Boolean)); V.rangee = a => rangees.has(a);
  V.ranger = a => { rangees.has(a) ? rangees.delete(a) : rangees.add(a); V.ecrire('valombre-rangees', [...rangees].join()); V.ui.maj(); };
  V.armes = () => Object.keys(V.ARMES).filter(a => J.moi && J.moi.eq[a] && (!rangees.has(a) || a === J.arme));
  V.prendreArme = a => { if (!J.moi || !J.moi.eq[a]) return; J.arme = a; V.ecrire('valombre-arme', a); if (rangees.has(a)) V.ranger(a); V.son('menu'); V.ui.maj(); };
  const bu = V.effet = k => (J.eff && J.eff[k] || 0) > performance.now(), corps = a => !!V.CORPS[a];
  const armeMain = () => J.moi && J.moi.eq[J.arme] ? J.arme : 'epee';
  V.changerArme = () => { const l = V.armes(); J.arme = l[(l.indexOf(armeMain()) + 1) % l.length]; V.ecrire('valombre-arme', J.arme); const a = V.ARMES[J.arme]; V.son('menu'); V.ui.info(a.nom + ', ' + a.role + '. ' + a.desc); V.ui.maj(); };
  const flot = [], part = [], swings = new Map(), chocs = new Map(), tremble = { t: 0 }; let kx = 0, ky = 0, kt = 0, envoi = 0, dernierEnvoi = '', horloge = 0, cdA = 0, inv = 0;

  function taille() {
    dpr = Math.min(3, devicePixelRatio || 1); const w = innerWidth * dpr, k = innerHeight * dpr;
    zoom = Math.max(2, Math.round(Math.min(w, k) / (11.5 * T))); L = Math.ceil(w / zoom); H = Math.ceil(k / zoom);
    // Le serveur n'envoie que ce qui est proche : ne pas montrer plus loin
    while (L > 470 || H > 510) { zoom++; L = Math.ceil(w / zoom); H = Math.ceil(k / zoom); }
    K = V.effets && !peine ? 3 : 2; cv.width = L * K; cv.height = H * K; cv.style.width = L * zoom / dpr + 'px'; cv.style.height = H * zoom / dpr + 'px'; sur.width = w; sur.height = k; nuit.width = Math.ceil(L / 2); nuit.height = Math.ceil(H / 2);
  }
  const nuit = brut(V.toile(1, 1)), gn = nuit.getContext('2d');

  // ---- Sol, peint par blocs de 8 x 8 cases et gardé en mémoire ----
  const blocs = new Map(), B = 8;
  function bloc(m, bx, by) {
    const k = m + ':' + bx + ':' + by; let c = blocs.get(k); if (c) return c;
    if (blocs.size > 130) blocs.delete(blocs.keys().next().value);
    c = brut(V.peindreBloc(J.esp, m, bx, by)); blocs.set(k, c); return c;
  }
  // Un changement de case se voit aussi sur les blocs voisins
  const repeindre = cle => { const m = Math.floor(cle / 1e6), i = cle - m * 1e6, x = i % V.larg(m), y = Math.floor(i / V.larg(m)); for (const a of [-2, 2]) for (const b of [-2, 2]) blocs.delete(m + ':' + Math.floor((x + a) / B) + ':' + Math.floor((y + b) / B)); V.carteImage = null; };
  const auVillage = (m, x, y) => { for (const v of J.villages.values()) if (v.m === m && !v.cite && V.dansZone(v, x, y)) return true; return false; };   // rien n'y repousse : pas de souche
  V.nouvelEspace = esp => { J.esp = esp; blocs.clear(); V.carteImage = null; };

  // Zones explorées, une petite table par carte gardée sur l'appareil
  const cleBrume = m => m === 0 ? 'valombre-brume' : m === 2 ? 'valombre-brume2' : 'valombre-brume-' + m;
  const garderBrume = () => { const m = J.brumeM; if (m < 0 || V.interieur(m)) return; if (m < 3) return V.ecrire(cleBrume(m), J.brume.join('')); let t = ''; for (let i = 0; i < 4096; i += 4) t += (J.brume[i] | J.brume[i + 1] << 1 | J.brume[i + 2] << 2 | J.brume[i + 3] << 3).toString(16); V.ecrire(cleBrume(m), t); };
  const lireBrume = m => { J.brumeM = m; J.brume.fill(0); const b = V.lire(cleBrume(m)); if (!b) return; if (b.length === 4096) for (let i = 0; i < 4096; i++) J.brume[i] = +b[i]; else if (b.length === 1024) for (let i = 0; i < 4096; i++) J.brume[i] = parseInt(b[i >> 2], 16) >> (i & 3) & 1; };
  // Une seule carte à la fois : celle où l'on se trouve, refaite à partir de la graine
  function changerCarte(seed, c) {
    garderBrume(); const e = new V.Espace(seed); for (const k of c.coupes) e.coupes.add(k); for (const b of c.bats) e.poser(b); for (const [k, b] of c.blocs) e.blocs.set(k, b); for (const [k, v] of c.sols) e.sols.set(k, v); for (const [k, t] of c.meubles || []) e.meubles.set(k, t);
    e.carte(c.m); V.nouvelEspace(e); lireBrume(c.m); J.ents.clear(); part.length = flot.length = traits.length = 0;
  }

  // ---- Réception ----
  V.recevoir = function (m) {
    if (V.recevoirPlus && V.recevoirPlus(m)) return;
    switch (m.k) {
      case 'init': {
        J.brumeM = -1; changerCarte(m.seed, m.carte); J.atlas = m.atlas; J.suivi = V.lire('valombre-suivi') || null; J.bloc = 0;
        J.id = m.id; J.t = m.t; J.villages = new Map(m.villages.map(v => [v.id, v])); [J.moiPos.m, J.moiPos.x, J.moiPos.y] = m.pos; J.ents.clear(); J.qui.clear(); J.titre = false; J.peche = null; J.pose = J.plan = null; J.plans = []; J.eq = []; J.invits = []; J.canal = ''; J.meuble = null; J.repere = null; J.depl = null; J.epr = null; J.eff = {};
        V.ui.entrer(); break;
      }
      case 'carte': { const av = V.region(J.moiPos.m), m0 = J.moiPos.m; changerCarte(J.esp.seed, m); J.moiPos.m = m.m; J.pose = J.meuble = J.depl = J.plan = null; if (J.epr && J.epr.m !== m.m) J.epr = null; J.marche = 0; V.ui.fondu(); const ap = V.region(m.m); if (V.surf(m.m) && V.surf(m0) && (av[0] !== ap[0] || av[1] !== ap[1])) { V.ui.arrivee(m.m); murmure(m.m); } if (V.interieur(m.m) && m.m > 1000 && m0 !== m.m) V.ui.annoncer(V.epreuve(m.m) ? V.EPREUVES[V.eprDe(m.m)].nom : V.nomCarte(m.m), V.DONJONS[m.m] ? 'Donjon' : V.tour(m.m) ? 'La tour sans fin' : V.epreuve(m.m) ? 'Salle ' + (V.salleDe(m.m) + 1) + ' sur ' + V.EPREUVES[V.eprDe(m.m)].salles.length : 'Bienvenue'); if (V.surf(m.m)) V.accueilCarte(m.m); V.ui.maj(); break; }
      case 'epr': { const a = J.epr; J.epr = m; if (m.f && !(a && a.f && a.m === m.m)) V.son('quete'); else if (a && m.o && !a.o) V.son('gros'); if (!a || a.b !== m.b || a.r !== m.r || Math.round(a.p * 10) !== Math.round(m.p * 10)) V.ui.maj(); break; }
      case 'meuble': m.t ? J.esp.meubles.set(m.c, m.t) : J.esp.meubles.delete(m.c); { const [x, y] = posCle(m.c); poussiere(x, y, '#e8dcc0', 7); V.son('bois'); } break;
      case 'geants': J.geants = m.l; V.ui.maj(); break;
      case 'repere': J.repere = m; V.son('quete'); break;
      case 'saison': V.son('quete'); V.ui.annoncer(m.f ? V.SAISONS[m.s].fete : V.SAISONS[m.s].nom, m.f ? 'Jour de fête à Valombre' : 'Une nouvelle saison'); V.ui.info(m.txt, true); break;
      case 'atlas': J.atlas = m; if (m.suivi !== undefined) V.suivre(m.suivi); V.ui.maj(); break;
      case 'fini': V.son('age'); poussiere(J.moiPos.x, J.moiPos.y - 10, '#ffe08a', 24); if (m.r) V.ui.annoncer('Éclat de l’Aube', V.RECITS[m.r].nom); if (m.n) V.ui.annoncer(m.n, m.d || 'Gardien vaincu'); break;
      case 's': {
        J.t = m.t; if (m.qui) for (const [id, nom, look, epee, titre, fac, grp, mon, casque, armure, niv] of m.qui) J.qui.set(id, { nom, look, epee, titre, fac, grp, mon, casque, armure, niv }); if (m.niv) for (let i = 0; i < m.niv.length; i += 2) J.nivs.set(m.niv[i], m.niv[i + 1]); const vus = new Set();
        for (const [id, k, x, y, d, st, pv] of m.e) { vus.add(id); let e = J.ents.get(id); if (!e) J.ents.set(id, e = { id, x, y, vu: horloge }); if (Math.abs(x - e.x) + Math.abs(y - e.y) > 80) { e.x = x; e.y = y; } Object.assign(e, { k, cx: x, cy: y, d, st, pv }); }
        for (const id of J.ents.keys()) if (!vus.has(id)) J.ents.delete(id); if (m.fx) m.fx.forEach(effet); break;
      }
      case 'moi': { const a = J.moi; J.moi = m; J.pvr = V.pouvoirs({ ...J.rares, eq: m.eq, exc: m.exc, cou: m.cou, mis: m.mis }); J.eff = {}; for (const k in m.eff) J.eff[k] = performance.now() + m.eff[k] * 1000; if (a && m.pv < a.pv) V.ui.secouer(); V.ui.maj(); break; }
      case 'eq': { const a = J.eq.length; J.eq = m.l.map(([id, nom, look, pv, pvMax, m, x, y, terre, chef]) => ({ id, nom, look, pv, pvMax, m, x, y, terre, chef })); J.chefEq = m.chef || 0; if (!J.eq.length && J.canal === 'eq') J.canal = ''; V.ui.equipe(a !== J.eq.length); break; }
      case 'invite': if (!J.muets.has(m.nom)) { V.son('quete'); J.invits.push({ ...m, fin: horloge + 58 }); V.ui.invitations(); } break;
      case 'avpris': J.avantAv = J.suivi === 'av' ? J.avantAv : J.suivi; V.suivre('av'); V.ui.fermer(); V.ui.maj(); break;
      case 'avfin': if (J.suivi === 'av') V.suivre(J.avantAv || null); V.ui.maj(); break;
      case 'liste': J.enLigne = m.l.map(([id, nom, look, , titre, fac, grp, , casque, armure, niv, eq, vil]) => ({ id, nom, look, titre, fac, grp, casque, armure, niv, eq, vil })); V.ui.maj(); break;
      case 'niveau': V.son('age'); V.ui.annoncer('Niveau ' + m.n, m.d); poussiere(J.moiPos.x, J.moiPos.y - 10, '#8fe3ff', 24); break;
      case 'titre': V.son('age'); V.ui.annoncer(V.TITRES[m.t][0], 'Nouveau titre'); poussiere(J.moiPos.x, J.moiPos.y - 10, '#ffe08a', 24); break;
      case 'monvil': J.vil = m.v; V.ui.maj(); break;
      case 'vil': J.villages.set(m.v.id, m.v); V.ui.maj(); break;
      case 'vil-': J.villages.delete(m.id); V.ui.maj(); break;
      case 'bloc': m.b ? J.esp.blocs.set(m.c, m.b) : J.esp.blocs.delete(m.c); { if (m.s) break; const [x, y] = posCle(m.c); poussiere(x, y, '#c9b08a', 5); V.son('bois'); } break;
      case 'plans': J.plans = m.l; V.ui.maj(); break;
      case 'sol': J.esp.sol(m.c, m.v); repeindre(m.c); { const [x, y] = posCle(m.c); poussiere(x, y, '#a59f97', 5); } break;
      case 'defi': V.son('quete'); V.ui.info('Défi réussi : ' + V.DEFIS[m.d] + ' (+10 or)', true); break;
      case 'matin': V.ui.fondu(); V.ui.info('Un nouveau jour se lève.', true); break;
      case 'bat+': if (m.b.id === J.depl) { J.pose = J.depl = null; V.ui.maj(); } J.esp.poser(m.b); if (m.plus) V.ui.info('Une maison s’agrandit !'); poussiere((m.b.x + 1) * T, (m.b.y + 1) * T, '#e8dcc0', 14); V.son('bois'); break;
      case 'bat-': { const b = J.esp.bats.get(m.id); if (b) { poussiere((b.x + 1) * T, (b.y + 1) * T, '#b8a88a', 14); J.esp.oter(b); } break; }
      case 'coupe': J.esp.coupes.add(m.c); if (V.sous(Math.floor(m.c / 1e6))) repeindre(m.c); break;
      case 'coupes': for (const c of m.l) { J.esp.coupes.add(c); repeindre(c); } { const pas = Math.ceil(m.l.length / 30); for (let i = 0; i < m.l.length; i += pas) { const [x, y] = posCle(m.l[i]); poussiere(x, y, '#a8c87a', 5); } } V.son('bois'); break;
      case 'pousse': J.esp.coupes.delete(m.c); if (V.sous(Math.floor(m.c / 1e6))) repeindre(m.c); break;
      case 'pos': if (m.m !== J.moiPos.m) V.ui.fondu(); Object.assign(J.moiPos, { m: m.m, x: m.x, y: m.y }); J.peche = null; kt = 0; break;
      case 'gain': { const n = m.r in V.RES ? V.RES[m.r] : V.OBJETS[m.r]; flot.push({ x: m.x, y: m.y - flot.filter(f => f.t < .3).length * 7, txt: '+' + m.n + ' ' + n.toLowerCase(), t: 0, c: '#fff' }); V.son('gain'); break; }
      case 'lent': gele = m.t; poussiere(J.moiPos.x, J.moiPos.y - 8, '#bfe8fa', 14); break;
      case 'info': V.ui.info(m.txt); break;
      case 'alerte': V.son('alerte'); V.ui.info(m.txt, true); break;
      case 'mort': V.son('mort'); V.ui.fondu(); V.ui.info(m.txt, true); break;
      case 'dlg': V.ui.dialogue(m.nom, m.txt, m.choix, m.rep); break;
      case 'guerre': J.guerre = m; V.ui.maj(); break;
      case 'panneau': V.ui.ouvrir(m.p); break;
      case 'coffre': J.coffre = m.c; V.ui.maj(); break;
      case 'rares': J.rares = m; J.pvr = V.pouvoirs({ ...m, eq: J.moi?.eq, exc: J.moi?.exc, cou: J.moi?.cou, mis: J.moi?.mis }); V.ui.maj(); break;
      case 'butin': { const [q, col] = V.QUALITES[m.o.q]; V.son(m.o.q > 2 ? 'age' : 'quete'); V.vibrer(30); poussiere(J.moiPos.x, J.moiPos.y - 12, col, m.o.q * 8); J.neufs = true; if (m.o.q > 2) V.ui.annoncer(V.nomObjet(m.o), q + (m.mis ? ', déjà sur toi' : ', dans ton sac')); else V.ui.info('Objet trouvé : ' + V.nomObjet(m.o) + ' (' + q.toLowerCase() + ')', true); V.ui.maj(); break; }
      case 'cours': J.cours = m.c; V.ui.maj(); break;
      case 'quete': V.son('quete'); V.ui.nouvelleQuete(); break;
      case 'age': V.son('age'); V.ui.age(m.a); break;
      case 'peche': J.peche = m.e ? { ...J.peche, e: m.e, x: m.x ?? J.peche?.x, y: m.y ?? J.peche?.y } : null; if (m.e === 1) V.son('plouf'); if (m.e === 2) V.son('mord'); if (m.txt) V.ui.info(m.txt); break;
      case 'chat': if (m.nom && J.muets.has(m.nom)) break; if (m.id) J.bulles.set(m.id, { txt: m.txt, t: horloge }); V.ui.chat(m); break;
    }
  };
  const posCle = c => { const m = Math.floor(c / 1e6), i = c - m * 1e6, w = V.larg(m); return [(i % w + .5) * T, (Math.floor(i / w) + .5) * T]; };
  V.fumee = (x, y) => part.push({ x, y, vx: Math.random() * 8 - 4, vy: -16, g: 0, t: 1.1, c: 'rgba(90,92,104,.5)', l: 4 });
  const poussiere = (x, y, c, n = 8) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 15 + Math.random() * 35; part.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 18, t: .3 + Math.random() * .4, c }); } };
  // Un court arrêt sur image quand un coup porte
  let fige = 0, gele = 0; const zones = [], ondes = [], roule = new Map();
  function effet([x, y, k, a, b, c, d, e]) {
    if (V.nouveauxEffets[k]) return V.nouveauxEffets[k](x, y, { poussiere, ondes });
    if (k === 's') { if (a !== J.id) swings.set(a, { a: b, t: 0, arme: c }); }
    else if (k === 'h' && a !== J.id && !J.qui.has(a)) {
      chocs.set(a, .16); const gros = e === 1, an = Math.atan2(d, c); for (let i = 0; i < (gros ? 12 : 6); i++) { const q = an + (Math.random() - .5) * 1.5, v = 50 + Math.random() * (gros ? 120 : 70); part.push({ x, y: y - 6, vx: Math.cos(q) * v, vy: Math.sin(q) * v, g: 60, t: .18 + Math.random() * .2, c: i & 1 ? '#fff2c0' : '#ffb04a', l: gros ? 3 : 2 }); }
      flot.push({ x: x + (Math.random() - .5) * 10, y: y - 18, txt: b + (gros ? ' !' : ''), t: 0, c: gros ? '#ffb04a' : '#ffe08a', z: gros ? 23 : 16 }); V.son('coup'); if (V.effets) { fige = Math.max(fige, gros ? .085 : .04); tremble.t = Math.max(tremble.t, gros ? .12 : .05); }
    }
    else if (k === 'r') { roule.set(a, { t: 0, a: b }); if (a !== J.id) V.son('roule'); }
    else if (k === 'e') { V.son('esquive'); flot.push({ x, y: y - 20, txt: 'Esquivé !', t: 0, c: '#9ff0c8', z: 18 }); ondes.push({ x, y: y - 6, r: 22, t: 0, c: '159,240,200' }); if (a === J.id) { riposte = 2; V.vibrer(20); } }
    else if (k === 'z') zones.push({ x, y, r: a, d: b, t: 0 });
    else if (k === 'l') { V.son('lueur'); ondes.push({ x, y: y - 4, r: b, t: 0, c: '255,226,140', plein: 1 }); }
    else if (k === 'x') { V.son('eclat'); ondes.push({ x, y: y - 6, r: a, t: 0, c: b ? '140,215,255' : '255,140,70', plein: 1 }); poussiere(x, y - 6, b ? '#d8f6ff' : '#ffb04a', 14); }
    else if (k === 'h') { chocs.set(a, .16); poussiere(x, y - 6, '#fff2c0', 5); flot.push({ x, y: y - 18, txt: '-' + b, t: 0, c: a === J.id ? '#ff8a80' : '#ffe08a' }); if (a === J.id) { V.vibrer(45); kx = c * 170; ky = d * 170; kt = .16; inv = .9; V.son('mal'); } else { V.son('coup'); tremble.t = Math.max(tremble.t, .05); } }
    else if (k === 'boum') { V.vibrer(70); tremble.t = .45; V.son('seisme'); poussiere(x, y, '#ffb04a', 22); poussiere(x, y, '#f1e8d4', 22); eclats.push({ x, y, t: 0 }); }
    else if (k === 'meche') V.son('alerte');
    else if (k === 'd') { poussiere(x, y - 4, a === 'pot' ? '#d98d62' : '#f3f0e6', 12); V.son('poof'); }
    else if (k === 'c') { poussiere(x, y, '#e0c08a', 5); V.son('bois'); secoues.set(b * N + a, .15); }
    else if (k === 'b') { V.son('bloc'); flot.push({ x, y: y - 18, txt: 'Bloqué', t: 0, c: '#bfe3ff' }); }
    else if (k === 'q') { tremble.t = .3; V.son('seisme'); poussiere(x, y, '#a7b1b8', 12); }
    else if (k === 'tir') { traits.push({ x, y, x2: a, y2: b, t: .12 }); V.son('fleche'); }
    else if (k === 'soin') { V.son('soin'); poussiere(x, y - 8, '#ff9aa0', 10); }
  }
  const secoues = new Map(), traits = [], eclats = [];

  // ---- Commandes ----
  const touches = new Set(), manche = { id: null, x0: 0, y0: 0, x: 0, y: 0 }; let aTenu = false, aVoulu = false, aNeuf = false;
  V.manche = manche; V.tenirA = v => { aTenu = v; if (v) aVoulu = aNeuf = true; };
  const CLES = { ArrowLeft: 'g', KeyA: 'g', ArrowRight: 'd', KeyD: 'd', ArrowUp: 'h', KeyW: 'h', ArrowDown: 'b', KeyS: 'b' };
  addEventListener('keydown', e => {
    if (e.target.matches('input') || J.titre) return; const c = CLES[e.code];
    if (c) { touches.add(c); e.preventDefault(); } else if (e.code === 'Space' || e.code === 'KeyJ') { e.preventDefault(); if (V.ui.suite()) return; if (!e.repeat) V.tenirA(true); }
    else if (e.code === 'KeyK') V.boutonB(); else if (e.code === 'KeyL') V.changerObjet(); else if (e.code === 'KeyH') V.monter(); else if (e.code === 'ShiftLeft' || e.code === 'KeyI') V.esquiver(); else if (e.code === 'KeyO') V.changerArme(); else if (e.code === 'KeyM' || e.code === 'Escape') { if (!V.retour()) V.ui.ouvrir('sac'); } else if (e.code === 'Enter') V.ui.ecrire(); else if (e.code === 'KeyB') V.modeBloc(J.horsBloc === null ? 1 : null); else if (/^Digit\d$/.test(e.code) && J.horsBloc !== null) V.modeBloc([0, 1, 2, 3, 4, 11, 5, 10, 6, 7][+e.code[5]]);
  });
  addEventListener('keyup', e => { const c = CLES[e.code]; if (c) touches.delete(c); if (e.code === 'Space' || e.code === 'KeyJ') aTenu = false; });
  addEventListener('blur', () => { touches.clear(); aTenu = false; });

  const hostile = e => V.MONSTRES[e.k] && !V.MONSTRES[e.k].doux, vogue = () => !!(J.moi && J.moi.drap.vogue);
  const tresorPris = (m, x, y) => J.atlas.tres.includes(m * 2 + V.tresors(m).findIndex(q => q[0] === x && q[1] === y));
  const lueurVive = l => l && V.pointActif(J.atlas.hist, J.atlas.trouv, l);
  const vive = l => l && (l.vue === 'souvenir' ? !J.atlas.trouv.includes(l.id) : lueurVive(l));
  const coffrePris = (m, x, y) => { const c = V.coffre(m, x, y); return !!(c && J.moi && J.moi.drap['c' + c.id]); };
  const nage = (m, x, y) => !vogue() && !J.esp.gel.has(m) && J.esp.c(m, Math.floor(x / T), Math.floor((y - 1) / T)) === C.EAU;
  function cible() {   // ce que ferait le bouton principal maintenant
    const p = J.moiPos, e = J.esp; const arme = armeMain(), portee = V.ARMES[arme].portee; let c = null, d = portee;
    for (const o of J.ents.values()) if (hostile(o) && o.st !== 5 && !(V.MONSTRES[o.k].cache && !o.st)) { const q = Math.hypot(o.x - p.x, o.y - p.y) - V.MONSTRES[o.k].r; if (q < d) { d = q; c = o; } }
    if (c && (!V.MONSTRES[c.k].fuit || d < 22)) { const sec = (arme === 'arc' || arme === 'arbalete') && !J.moi.obj.fleche; return { t: sec && d > 34 ? 'rien' : sec ? 'epee' : arme, ic: arme, a: Math.atan2(c.y - p.y, c.x - p.x) }; }
    for (const o of J.eq) if (o.terre && o.m === p.m && Math.hypot(o.x - p.x, o.y - p.y) < 34) return { t: 'relever', ic: 'coeur', id: o.id };
    for (const o of J.ents.values()) if (V.MONSTRES[o.k]?.doux && Math.hypot(o.x - p.x, o.y - p.y) < 34) return { t: 'doux', ic: 'patte', id: o.id };
    if (J.peche) return { t: 'use', ic: 'canne', x: Math.floor(J.peche.x / T), y: Math.floor(J.peche.y / T) };
    for (const n of V.PNJ) if (n.m === p.m && Math.hypot(n.x * T - p.x, n.y * T - p.y) < 28) return { t: 'pnj', ic: n.objet ? 'main' : 'parler', id: n.id };
    for (const o of passants) if (Math.hypot(o.x - p.x, o.y - p.y) < 20 && (o.x - p.x) * Math.cos(J.angle) + (o.y - p.y) * Math.sin(J.angle) > -4) return { t: 'hab', ic: 'parler', id: o.h.id };
    if (vogue()) { const l = V.epaves(e.seed, p.m), n = l.findIndex(([x, y], i) => !J.moi.epa.includes(p.m * 4 + i) && Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) < 2.8 * T); if (n >= 0) return { t: 'plonger', ic: 'main', n }; }
    if (V.chez(p.m)) { const [x, y] = caseBloc(), q = e.meubles.get(e.cle(p.m, x, y)); if (q) return { t: 'meuble', ic: 'main', x, y, q }; }
    const fx = Math.cos(J.angle), fy = Math.sin(J.angle), tx = Math.floor(p.x / T), ty = Math.floor((p.y - 1) / T); let best = 1e9;
    for (let y = ty - 1; y <= ty + 1; y++) for (let x = tx - 1; x <= tx + 1; x++) {
      const o = e.o(p.m, x, y); if (!o) continue; const r = V.RECOLTE[o], cof = o === O.COFFRE_ARC && !J.moi.drap.c_arc || o === O.COFFRE_CLE && !J.moi.drap.c_cle || o === O.BORNE || o === O.MONUMENT || o === O.TABLETTE || o === O.LEVIER && !J.moi.drap['g' + p.m] || o === O.FISSURE || o === O.COFFRE && !coffrePris(p.m, x, y) || o === O.LUEUR && vive(V.lieu(p.m, x, y)) || o === O.TRESOR && !tresorPris(p.m, x, y); if (!r && !cof && o !== O.POT) continue;
      const dx = (x + .5) * T - p.x, dy = (y + .5) * T - p.y + 1, q = Math.hypot(dx, dy), s = q - (dx * fx + dy * fy) / (q || 1) * 12; if (q > 25 || s > 16 || s > best) continue; best = s;
      c = o === O.POT ? { t: 'epee', ic: 'epee', a: Math.atan2(dy, dx) } : { t: 'use', x, y, a: Math.atan2(dy, dx), ic: o === O.FISSURE ? 'pioche' : cof ? 'main' : V.BOISES.has(o) ? 'hache' : o === O.ROCHER || V.MINERAIS.has(o) ? 'pioche' : 'main' };
    }
    if (best < 1e9) return c;
    if (!V.interieur(p.m)) {
      const x = Math.floor((p.x + fx * 14) / T), y = Math.floor((p.y - 1 + fy * 13) / T), b = e.bat(p.m, x, y), q = e.bloc(p.m, x, y); if (b) return { t: 'bat', ic: 'main', b };
      const pl = V.cibleBloc(q, x, y); if (pl) return pl; if (q === 8) return { t: 'lit', ic: 'lit', x, y }; if (q === 6 || q === 7) return { t: 'atelier', ic: 'main' };
      if (!q && e.creusable(p.m, x, y)) return { t: 'use', ic: 'pioche', x, y, a: [0, Math.PI / 2, Math.PI, -Math.PI / 2][V.dir4(J.angle)] };
      const k = V.sous(p.m) ? -1 : e.c(p.m, x, y); if ((k === C.EAU || k === C.MER) && !J.esp.gel.has(p.m) && !nage(p.m, p.x, p.y)) return { t: 'use', ic: 'canne', x, y };
    }
    const mel = corps(arme) ? arme : 'epee'; return { t: mel, ic: mel, a: J.angle };
  }
  function placer() {   // case visée pour poser un bâtiment devant soi
    const d = V.BATIMENTS[J.pose], p = J.moiPos, tx = Math.floor((p.x + [6, 0, -6, 0][J.dir]) / T), ty = Math.floor((p.y + [0, 5, 0, -6][J.dir]) / T);   // assez loin pour ne pas se bâtir sur les pieds
    return [[tx + 1, ty - (d.h >> 1)], [tx - (d.l >> 1), ty + 1], [tx - d.l, ty - (d.h >> 1)], [tx - (d.l >> 1), ty - d.h]][J.dir];
  }
  V.modeBloc = b => { J.horsBloc = b; J.pose = J.plan = null; V.son('menu'); V.ui.maj(); };
  function caseBloc() { const p = J.moiPos, d = [[1, 0], [0, 1], [-1, 0], [0, -1]][J.dir]; return [Math.floor(p.x / T) + d[0], Math.floor((p.y - 1) / T) + d[1]]; }
  function agir() {
    if (J.horsBloc !== null) {
      const [x, y] = caseBloc(), b = J.horsBloc; cdA = .16; const non = J.esp.refusBloc(b, J.moiPos.m, x, y); if (non) { if (aNeuf) V.ui.info(non); aNeuf = false; return; }
      if (b && !Object.entries(V.BLOCS[b].cout).every(([r, n]) => J.avoir(r) >= n)) { aTenu = false; return V.ui.info('Il te manque des ressources pour : ' + V.BLOCS[b].nom + '.'); }
      aNeuf = false; J.net.envoyer({ k: 'bloc', b, x, y }); return;
    }
    if (J.plan) { aTenu = false; cdA = .5; V.poserPlan(); return; }
    if (J.meuble) { const [x, y] = caseBloc(), non = V.refusMeuble(J.esp, J.moiPos.m, x, y); aTenu = false; cdA = .3; if (non) return V.ui.info(non); J.net.envoyer({ k: 'meubler', t: J.meuble, x, y }); return; }
    if (J.pose) { const [x, y] = placer(), t = J.pose, dep = J.depl, non = J.esp.refus(J.moiPos.m, t, x, y, dep || undefined); if (non) V.ui.info(non); else if (dep) { J.net.envoyer({ k: 'deplacer', id: dep, x, y }); } else if (t === 'foyer') { aTenu = false; V.ui.nommer(x, y); } else J.net.envoyer({ k: 'batir', t, x, y }); aTenu = false; cdA = .3; return; }
    const c = cible(); cdA = .36;
    if (c.a !== undefined) { J.angle = c.a; J.dir = V.dir4(c.a); }
    if (corps(c.t)) { combo = horloge < tCombo ? (combo + 1) % 3 : 0; tCombo = horloge + .8; const gros = combo === 2, w = c.t; cdA = V.CORPS[w].t[gros ? 1 : 0] + .035; swings.set(J.id, { a: J.angle, t: 0, arme: w !== 'epee' ? w : gros ? 'gros' : 'epee' }); V.son(gros || w === 'masse' || w === 'faux' ? 'gros' : 'epee'); J.net.envoyer({ k: 'atk', a: J.angle, w }); }
    else if (c.t === 'rien') { aTenu = false; V.ui.info('Plus de flèches. Fabriques-en dans le menu, ou change d’arme.'); }
    else if (c.t === 'arc' || c.t === 'arbalete') { cdA = V.CADENCE[c.t] + .03; swings.set(J.id, { a: J.angle, t: 0, arme: c.t }); V.son('fleche'); J.net.envoyer({ k: 'tir', a: J.angle, w: c.t }); }
    else if (c.t === 'baton' || c.t === 'sceptre') { cdA = V.CADENCE[c.t] + .04; swings.set(J.id, { a: J.angle, t: 0, arme: c.t }); V.son('boule'); J.net.envoyer({ k: 'sort', a: J.angle, w: c.t }); }
    else if (c.t === 'lanterne') { cdA = .74; swings.set(J.id, { a: J.angle, t: 0, arme: 'lanterne' }); J.net.envoyer({ k: 'lueur' }); }
    else if (c.t === 'use') { if (c.ic !== 'canne') swings.set(J.id, { a: J.angle, t: 0, ic: c.ic }); else aTenu = false; J.net.envoyer({ k: 'use', x: c.x, y: c.y }); }
    else if (c.t === 'doux') { aTenu = false; J.net.envoyer({ k: 'apprivoiser', id: c.id }); }
    else if (c.t === 'plonger') { aTenu = false; V.son('plouf'); J.net.envoyer({ k: 'plonger', n: c.n }); }
    else if (c.t === 'meuble') { aTenu = false; V.ui.meuble(c); }
    else if (c.t === 'relever') { cdA = .48; J.net.envoyer({ k: 'relever', id: c.id }); }
    else if (c.t === 'pnj') { aTenu = false; J.net.envoyer({ k: 'parler', id: c.id }); }
    else if (c.t === 'hab') { aTenu = false; V.ui.habitant(c.id, true); }
    else if (c.t === 'lit') { aTenu = false; J.net.envoyer({ k: 'dormir', x: c.x, y: c.y }); }
    else if (c.t === 'bloc+') { aTenu = false; J.net.envoyer({ k: c.e, x: c.x, y: c.y }); }
    else if (c.t === 'atelier') { aTenu = false; V.ui.ouvrir('sac'); }
    else if (c.t === 'bat') { aTenu = false; V.ui.batiment(c.b); }
  }
  // Le même bouton sert à la monture et, au bord de l'eau, au bateau
  V.modeMonture = () => { const m = J.moi; if (!m || !V.surf(J.moiPos.m) || J.pose || J.meuble || J.plan || J.horsBloc !== null) return ''; if (m.drap.vogue) return 'ancre'; if (m.nav && m.nav.c && !m.selle && !V.sombre(J.moiPos.m) && !J.esp.gel.has(J.moiPos.m) && V.Monde.prototype.rivage.call({ esp: J.esp }, J.moiPos, 3)) return 'ancre'; return m.mon && m.mon.c ? 'selle' : ''; };
  V.monter = () => { if (!J.moi || J.titre || V.ui.occupe()) return; const q = V.modeMonture(); if (!q) return; V.son(q === 'ancre' ? 'plouf' : 'roule'); J.net.envoyer({ k: q === 'ancre' ? 'voguer' : 'monter' }); };
  const passants = [];   // habitants de mon village visibles en ce moment
  let combo = 0, tCombo = 0, cdE = 0, riposte = 0;
  V.esquiver = function () {
    if (!J.moi || J.titre || J.moi.terre || cdE > 0 || V.ui.occupe() || J.peche && J.peche.e === 2) return; cdE = .75; const a = J.angle; let x = 0, y = 0; if (manche.id !== null && Math.hypot(manche.x, manche.y) > .22) { x = manche.x; y = manche.y; } const s = x || y ? Math.atan2(y, x) : a;
    kx = Math.cos(s) * 235; ky = Math.sin(s) * 235; kt = .2; swings.delete(J.id); roule.set(J.id, { t: 0, a: s }); V.son('roule'); poussiere(J.moiPos.x, J.moiPos.y + 2, '#e8dcc0', 6); J.net.envoyer({ k: 'esquive', a: s });
  };
  V.dir4 = a => { const c = Math.cos(a), s = Math.sin(a); return Math.abs(c) >= Math.abs(s) ? (c > 0 ? 0 : 2) : (s > 0 ? 1 : 3); };
  V.boutonB = function () {
    if (J.horsBloc !== null) return V.modeBloc(null); if (J.plan) { J.plan = null; V.ui.maj(); return; } if (J.meuble) { J.meuble = null; V.ui.maj(); return; } if (J.pose) { J.pose = J.depl = null; V.ui.maj(); return; } if (!J.moi || V.ui.occupe()) return;
    if (J.objet !== 'arc') return J.net.envoyer({ k: 'manger', o: J.objet });
    if (!J.moi.eq.arc) return V.ui.info('Il te faut un arc. On en cherche un dans la crypte, au nord.');
    let a = J.angle, best = 1; const p = J.moiPos, essai = (x, y) => { const d = Math.hypot(x - p.x, y - p.y), q = Math.atan2(y - p.y + 5, x - p.x); let e = Math.abs(q - J.angle) % TAU; if (e > Math.PI) e = TAU - e; const s = e + d / 300; if (d < 190 && e < .95 && s < best) { best = s; a = q; } };
    for (const o of J.ents.values()) if (hostile(o)) essai(o.x, o.y - 5); if (p.m === 1 && !J.moi.drap.oeil) essai((V.SALLES.centre.x + 8.5) * T, (V.SALLES.centre.y + 1.5) * T);
    J.angle = a; J.dir = V.dir4(a); V.son('fleche'); J.net.envoyer({ k: 'tir', a });
  };
  V.changerObjet = function () { const l = ['arc', 'potion', 'repas', ...Object.keys(V.POTIONS).filter(k => J.moi && J.moi.obj[k] > 0)]; J.objet = l[(l.indexOf(J.objet) + 1) % l.length]; if (V.POTIONS[J.objet]) V.ui.info(V.OBJETS[J.objet] + '. ' + V.RECETTES[J.objet].desc); V.son('menu'); V.ui.maj(); };

  function avancer(dt) {
    const p = J.moiPos, drap = J.moi ? J.moi.drap : null; let x = 0, y = 0;
    const terre = J.moi && J.moi.terre; if (!V.ui.occupe() && !terre) { x = (touches.has('d') ? 1 : 0) - (touches.has('g') ? 1 : 0); y = (touches.has('b') ? 1 : 0) - (touches.has('h') ? 1 : 0); if (manche.id !== null && Math.hypot(manche.x, manche.y) > .22) { x = manche.x; y = manche.y; } }
    const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; }
    // Près d'un axe, on suit l'axe : plus facile de passer les couloirs au doigt
    if (n && Math.abs(x) < Math.abs(y) * .3) x = 0; else if (n && Math.abs(y) < Math.abs(x) * .3) y = 0;
    J.marche = n > .1 ? 1 : 0; const lent = nage(p.m, p.x, p.y) ? .78 : swings.has(J.id) ? .6 : V.interieur(p.m) || J.esp.c(p.m, Math.floor(p.x / T), Math.floor(p.y / T)) !== C.ROUTE ? 1 : 1.18;
    cdE -= dt; riposte -= dt; gele -= dt; $('bD').classList.toggle('vide', cdE > 0);
    const vif = gele > 0 ? .55 : (J.atlas.dons.includes('bottes') ? 1.1 : 1) * (vogue() ? V.BATEAUX[J.moi.nav.c]?.v || 1.2 : J.moi?.selle ? V.allure(J.moi) : bu('vent') ? V.VENT : 1) * (1 + (J.pvr?.vitesse || 0) / 100);
    if (J.marche) { J.angle = Math.atan2(y, x); J.dir = V.dir4(J.angle); J.esp.bouger(p, x * V.VITESSE * lent * vif * dt, y * V.VITESSE * lent * vif * dt, drap, 5, true); }
    if (vogue() && J.marche && V.effets && Math.random() < .5) part.push({ x: p.x - x * 14 + Math.random() * 8 - 4, y: p.y + 4 - y * 8, vx: -x * 12, vy: -y * 8, g: 0, t: .7, c: 'rgba(225,245,250,.75)', l: 3 }); if (kt > 0) { kt -= dt; J.esp.bouger(p, kx * dt, ky * dt, drap); }
    cdA -= dt; if (V.ui.occupe()) aVoulu = false; if (terre) aVoulu = false; if ((aTenu || aVoulu) && cdA <= 0 && J.moi && !terre && !V.ui.occupe()) { aVoulu = false; agir(); }
    if ((envoi += dt) > 1 / 15) { envoi = 0; const m = { k: 'mv', x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100, m: p.m, d: J.dir, w: J.marche }, s = JSON.stringify(m); if (s !== dernierEnvoi) { dernierEnvoi = s; J.net.envoyer(m); } }
    if (!V.interieur(p.m)) { const br = J.brume, z = V.sous(p.m) ? 6 : 14; const bx = Math.floor(p.x / T / 4), by = Math.floor(p.y / T / 4); for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j < z && bx + i >= 0 && by + j >= 0 && bx + i < 64 && by + j < 64) br[(by + j) * 64 + bx + i] = 1; }
  }

  // ---- Dessin ----
  let camX = 0, camY = 0;
  const AMB = [[0, 255, 206, 176], [22, 255, 234, 214], [60, 255, 255, 255], [265, 255, 252, 244], [300, 255, 196, 142], [330, 170, 120, 158], [352, 76, 86, 148], [452, 70, 80, 146], [480, 255, 206, 176]];
  function ambiante(t) { let i = 0; while (AMB[i + 1][0] < t) i++; const a = AMB[i], b = AMB[i + 1], u = (t - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * u)); }
  const lueur = (c0, c1) => { const c = V.toile(64, 64), q = c.getContext('2d'), r = q.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, c0); r.addColorStop(.5, c1); r.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = r; q.fillRect(0, 0, 64, 64); return brut(c); };
  const LUM = { feu: lueur('rgba(255,214,150,1)', 'rgba(214,120,52,.55)'), jour: lueur('rgba(235,235,255,1)', 'rgba(150,160,200,.5)'), lave: lueur('rgba(255,150,70,.9)', 'rgba(190,50,20,.4)') };
  const nuages = brut(V.toile(128, 128)); { const q = nuages.getContext('2d'), im = q.createImageData(128, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const f = (a, b) => V.bruit(a / 26, b / 26, 900) * .7 + V.bruit(a / 11, b / 11, 901) * .3, u = x / 128, v = y / 128, n = (f(x, y) * (1 - u) + f(x - 128, y) * u) * (1 - v) + (f(x, y - 128) * (1 - u) + f(x - 128, y - 128) * u) * v; im.data[(y * 128 + x) * 4 + 2] = 40; im.data[(y * 128 + x) * 4 + 3] = Math.max(0, Math.min(1, (n - .53) * 9)) * 48; } q.putImageData(im, 0, 0); }
  // Le soleil tourne : les ombres s'inclinent et s'allongent matin et soir
  let soleil = 0, forceOmbre = 0;
  const projeter = (s, x, bas, dx = 0) => { if (!V.effets || forceOmbre < .02) return; g.save(); g.globalAlpha = forceOmbre; g.transform(1, 0, -soleil, .42, x, bas); g.drawImage(V.enNoir(s), -(s.width >> 1) + dx, -s.height + 2); g.restore(); };
  const ombre = (x, y, l) => { g.fillStyle = 'rgba(20,30,40,.26)'; g.beginPath(); g.ellipse(x, y + .5, l, Math.max(2.4, l * .36), 0, 0, TAU); g.fill(); };
  const vent = (x, y, f = 1) => V.effets ? net((Math.sin(horloge * 1.5 * f + x * .7 + y * .35) + Math.sin(horloge * .43 + x * .2) * .8) * .55) : 0;
  const OBJ = { [O.SAPIN]: ['sapin', 9], [O.ROCHER]: ['rocher', 7], [O.FILON]: ['filon', 7], [O.BUISSON]: ['buisson', 7], [O.HERBE]: ['herbe', 3], [O.POT]: ['pot', 5], [O.CACTUS]: ['cactus', 5], [O.SAPINEIGE]: ['sapineige', 9], [O.PALMIER]: ['palmier', 8], [O.ARBREMORT]: ['arbremort', 7] };
  // Dessine s posé sur ses pieds, avec un peu de souplesse : il respire, se penche, s'écrase
  const vivre = (s, x, bas, lx = 1, ly = 1, a = 0) => { if (!V.effets || lx === 1 && ly === 1 && !a) return g.drawImage(s, x - (s.width >> 1), bas - s.height); g.save(); g.translate(x, bas); if (a) g.rotate(a); g.scale(lx, ly); g.drawImage(s, -(s.width >> 1), -s.height); g.restore(); };
  // Lance qui pique droit devant, masse qui balaie lentement
  const METAL = [0, '#b99a7a', '#eef3f6', '#9fc6ff', '#6fe8f5', '#ffd98a'];
  function manche2(w, x, y, niv) {
    const c = METAL[niv] || METAL[2], u = Math.min(1, w.t / .22); g.save(); g.translate(x, y - 7);
    if (w.arme === 'dague') { g.rotate(w.a - .5 + u); g.translate(Math.sin(u * Math.PI) * 9 - 2, 0); g.fillStyle = '#1c2430'; g.fillRect(4, -2.6, 14, 5.2); g.fillStyle = c; g.beginPath(); g.moveTo(8, -1.7); g.lineTo(17.5, 0); g.lineTo(8, 1.7); g.fill(); g.fillStyle = '#8a5a38'; g.fillRect(4, -1.2, 4, 2.4); g.fillStyle = '#f0b429'; g.fillRect(7, -2.6, 1.5, 5.2); g.restore(); return; }
    if (w.arme === 'faux') { const b = w.a - 1.8 + u * 3.6; g.rotate(b); g.fillStyle = '#1c2430'; g.fillRect(2, -1.9, 27, 3.8); g.fillStyle = '#8a5a38'; g.fillRect(3, -.9, 25, 1.8); g.lineWidth = 6; g.strokeStyle = '#1c2430'; g.beginPath(); g.arc(20, -8, 11, .8, 3.3, false); g.stroke(); g.lineWidth = 3; g.strokeStyle = c; g.stroke(); g.restore(); g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 5; g.beginPath(); g.arc(x, y - 7, 31, w.a - 1.8, b); g.stroke(); return; }
    if (w.arme === 'lance') { g.rotate(w.a); g.translate(Math.sin(u * Math.PI) * 17 - 6, 0); g.fillStyle = '#1c2430'; g.fillRect(-3, -1.8, 24, 3.6); g.fillStyle = '#a87245'; g.fillRect(-2, -.8, 21, 1.6); g.fillStyle = '#1c2430'; g.beginPath(); g.moveTo(18, -4.4); g.lineTo(31, 0); g.lineTo(18, 4.4); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(19, -3); g.lineTo(28.5, 0); g.lineTo(19, 3); g.fill(); g.fillStyle = '#d8503a'; g.fillRect(16, -2.5, 2, 5); g.restore(); return; }
    const a = w.a - 1.6 + u * u * 3.2; g.rotate(a); g.fillStyle = '#1c2430'; g.fillRect(3, -2, 16, 4); g.fillStyle = '#8a5a38'; g.fillRect(4, -1, 14, 2); g.fillStyle = '#1c2430'; g.beginPath(); g.arc(20, 0, 6.5, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(20, 0, 5.2, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.arc(18.5, -1.8, 1.8, 0, TAU); g.fill(); g.restore();
    g.strokeStyle = 'rgba(255,240,210,.6)'; g.lineWidth = 5; g.beginPath(); g.arc(x, y - 7, 24, w.a - 1.6, a); g.stroke();
  }
  // Dalles d'une épreuve et sceau du gardien
  function dessineEpreuve(m) {
    const E = J.epr; if (!E || E.m !== m) return; const pouls = .5 + .5 * Math.sin(horloge * 5);
    for (const [a, b, on] of E.d) { const x = (22.5 + a) * T, y = (22.5 + b) * T, c = on ? '255,214,110' : '150,190,255'; g.fillStyle = `rgba(20,24,40,.55)`; g.beginPath(); g.ellipse(x, y, 13, 10, 0, 0, TAU); g.fill(); g.strokeStyle = `rgba(${c},${on ? .95 : .65})`; g.lineWidth = 2; g.stroke(); g.fillStyle = `rgba(${c},${on ? .35 + pouls * .35 : .14})`; g.beginPath(); g.ellipse(x, y, 9, 7, 0, 0, TAU); g.fill(); }
  }
  function dessineSceau(m) { const E = J.epr; if (!E || E.m !== m || E.f || E.o || V.sorteSalle(m) !== 'chef') return; for (const e of J.ents.values()) if (V.MONSTRES[e.k]?.chef) { g.strokeStyle = 'rgba(190,160,255,.9)'; g.fillStyle = 'rgba(150,120,240,.2)'; g.lineWidth = 2; g.beginPath(); g.ellipse(e.x, e.y - 14, 27 + Math.sin(horloge * 3), 25, 0, 0, TAU); g.fill(); g.stroke(); } }
  function personnage(feuille, x, y, dir, marche, id, epee, vis = 1) {
    x = net(x); y = net(y); if (marche === 2) { ombre(x, y + 2, 8); g.save(); g.translate(x, y - 3); g.rotate(-Math.PI / 2); g.drawImage(feuille[1][0], -9, -11); g.restore(); return; }   // à terre
    if (!nage(J.moiPos.m, x, y)) { if (forceOmbre > .1 && V.effets) projeter(feuille[dir][0], x, y + 3); ombre(x, y + 2, 5); } const pas = marche ? [1, 0, 2, 0][Math.floor(horloge * 9 + id) & 3] : 0; let s = feuille[dir][pas]; const w = swings.get(id), choc = chocs.has(id), ro = roule.get(id);
    if (ro && V.effets) for (let i = 1; i < 4; i++) { g.globalAlpha = .3 / i; g.drawImage(s, x - 9 - Math.cos(ro.a) * i * 7, y - 18 - Math.sin(ro.a) * i * 7); } g.globalAlpha = 1; if (ro) { s = feuille[dir][1 + (Math.floor(ro.t * 18) & 1)]; y += 2; }
    const arme = () => { if (!w) return; const gros = w.arme === 'gros', am = gros ? 1.9 : 1.15; if (V.CORPS[w.arme] && w.arme !== 'epee') return manche2(w, x, y, id === J.id ? J.moi.eq[w.arme] : 3); if (V.CADENCE[w.arme]) { g.save(); g.translate(x + Math.cos(w.a) * 9, y - 7 + Math.sin(w.a) * 8); if (w.arme === 'arc' || w.arme === 'arbalete') g.rotate(w.a); g.drawImage(V.icones[w.arme], -8, w.arme === 'arc' || w.arme === 'arbalete' ? -8 : -12); g.restore(); return; } const a = w.a - am + Math.min(1, w.t / (gros ? .22 : .17)) * am * 2; g.save(); g.translate(x, y - 7); g.rotate(a); if (w.ic) { g.drawImage(V.icones[w.ic], 5, -8); } else { g.fillStyle = '#1c2430'; g.fillRect(6, -2, 17, 4); g.fillStyle = epee >= 5 ? '#ffd98a' : epee === 4 ? '#6fe8f5' : epee === 3 ? '#9fc6ff' : epee === 2 ? '#eef3f6' : '#b99a7a'; g.fillRect(9, -1, 13, 2); g.fillStyle = '#f0b429'; g.fillRect(8, -3, 2, 6); } g.restore(); if (!w.ic) { g.strokeStyle = gros ? 'rgba(255,214,130,.8)' : 'rgba(255,255,255,.5)'; g.lineWidth = gros ? 5 : 2; g.beginPath(); g.arc(x, y - 7, gros ? 24 : 19, w.a - am, a); g.stroke(); } };
    g.globalAlpha = vis; if (dir === 3) arme(); if (nage(J.moiPos.m, x, y)) { g.drawImage(choc ? V.enBlanc(s) : s, 0, 0, s.width, 15, x - 9, y - 12 + Math.round(Math.sin(horloge * 3)), s.width, 15); g.fillStyle = 'rgba(217,242,242,.8)'; const l = 7 + Math.round(Math.sin(horloge * 4)); g.fillRect(x - l, y + 2, l * 2, 1); g.fillRect(x - 4, y + 4, 8, 1); } else { const c = Math.sin((horloge * 9 + id) * Math.PI / 2), u = Math.sin(horloge * 2.4 + id * 1.3); vivre(choc ? V.enBlanc(s) : s, x, y + 4 - (marche && !ro ? Math.abs(c) * 1.3 : 0), 1, marche ? 1 : 1 + u * .02, marche && !ro ? c * .045 : 0); } if (dir !== 3) arme(); g.globalAlpha = 1;
  }
  // Cavalier : la monture d'abord, puis son cavalier un peu plus haut
  function cavalier(feuille, x, y, dir, marche, id, k, vis) {
    const f = (S.montures[k] || S.montures.bai)[dir], t = f[marche ? Math.floor(horloge * 8 + id) & 1 : 0], X = net(x), Y = net(y), h = marche ? Math.abs(Math.sin(horloge * 13 + id)) * 1.6 : 0, haut = k === 'dromadaire' ? 14 : k === 'autruche' ? 15 : 10;
    if (forceOmbre > .1 && V.effets) projeter(f[0], X, Y + 3); ombre(X, Y + 2, 10); g.globalAlpha = vis ?? 1; const cav = () => g.drawImage(feuille[dir][0], 0, 0, feuille[dir][0].width, 17, X - 9, Y - 17 - haut - h, 18, 17);
    if (dir === 1) cav(); vivre(t, X, Y + 5 - h, 1, 1, 0); if (dir !== 1) cav(); g.globalAlpha = 1; if (marche && V.effets && Math.random() < .12) part.push({ x: X, y: Y + 2, vx: Math.random() * 16 - 8, vy: -8, g: 0, t: .4, c: '#d8c8a8', l: 2 });
  }
  // Bateau : la voile, le marin jusqu'à la taille, puis la coque
  function navire(feuille, x, y, dir, marche, id, k, vis) {
    const b = S.bateaux[k] || S.bateaux.barque, c = b.c[dir], X = net(x), Y = net(y + Math.sin(horloge * 2.4 + id) * 1.2), a = Math.sin(horloge * 1.8 + id) * .03 + (marche ? (dir === 0 ? -.03 : dir === 2 ? .03 : 0) : 0); g.save(); g.translate(X, Y + 8); g.fillStyle = 'rgba(20,50,80,.25)'; g.beginPath(); g.ellipse(0, 1, c.width / 2 - 2, 5, 0, 0, TAU); g.fill(); g.rotate(a);
    g.globalAlpha = vis ?? 1; const marin = () => g.drawImage(feuille[dir][0], 0, 0, 18, 17, -9 - (dir === 0 ? 5 : dir === 2 ? -5 : 0), -25, 18, 17), voile = () => { if (b.v) g.drawImage(b.v[dir], -17, -51); }; if (dir === 3) { marin(); voile(); } else { voile(); marin(); } g.drawImage(c, -(c.width >> 1), -c.height + 3); g.restore(); g.globalAlpha = 1;
  }
  // Familier : loup au sol, faucon en l'air
  function ami(e) { const vole = !!V.FAMILIERS[e.k.slice(4)].vole, x = net(e.x), y = net(e.y), h = vole ? 16 + Math.sin(horloge * 2.6 + e.id) * 2 : e.st ? Math.abs(Math.sin(horloge * 11 + e.id)) * 1.5 : 0, f = S[e.k][e.d < 0 ? -1 : 1][Math.floor(horloge * 7 + e.id) & (vole || e.st ? 1 : 0)]; ombre(x, y + 2, vole ? 5 : 7); vivre(f, x, y + 4 - h, 1, 1 + (e.st ? 0 : Math.sin(horloge * 2.4 + e.id) * .02)); }
  // Poules et moutons se promènent dans leur enclos
  function betail(b, liste) { const t = b.t === 'bergerie' ? 'mouton' : 'poule', L = V.BATIMENTS[b.t].l * T; for (let i = 0; i < Math.min(6, b.n || 2); i++) { const u = horloge * .16 + i * 2.7 + b.id, x = b.x * T + 10 + (.5 + .5 * Math.sin(u)) * (L - 20), y = (b.y + 1) * T + 1 + i % 3 * 5, va = Math.cos(u), pas = Math.abs(va) > .35; liste.push({ y: (b.y + 2) * T - .9 + i * .01, f: () => vivre(S[t][va < 0 ? -1 : 1][pas ? Math.floor(horloge * 6 + i) & 1 : 0], net(x), net(y + 5)) }); } }
  function monstre(e) {
    if (e.k.startsWith('fam_')) return ami(e); const geant = V.MONSTRES[e.k].geant;
    if (V.MONSTRES[e.k].cache && !e.st) { g.drawImage(S.souche, Math.round(e.x) - 8, Math.round(e.y) - 10); return; }   // on dirait une simple souche
    if (e.st === 5) { ombre(e.x, e.y + 2, 9); if (Math.random() < .5) part.push({ x: e.x + Math.random() * 20 - 10, y: e.y, vx: 0, vy: -26, t: .4, c: '#7a5a3c', l: 2 }); return; }   // sous terre
    if (e.st !== 6) e.sautT = 0; else if (!e.sautT) e.sautT = horloge;
    const x = net(e.x), y = net(e.y), s = V.MONSTRES[e.k], choc = chocs.has(e.id) || e.st === 2 && Math.floor(horloge * 6) & 1, chef = s.chef || s.grand, saut = e.sautT ? Math.sin(Math.min(1, (horloge - e.sautT) / .7) * Math.PI) * (chef ? 34 : 20) : 0, bouge = e.st !== 4 && Math.hypot(e.cx - e.x, e.cy - e.y) > .6;
    if (S[e.k].length === 4) personnageM(S[e.k], e, bouge, choc);
    else { ombre(x, y + 2, s.r); const f = S[e.k][e.d || 1][Math.floor(horloge * (e.k === 'chauve' ? 9 : 5) + e.id) & (bouge || s.vole || e.k === 'gelee' ? 1 : 0)], t = e.st === 2 ? Math.round(Math.sin(horloge * 50)) : 0; {
      const gelee = e.k === 'gelee' || e.k === 'grossegelee' || e.k === 'magma', mou = gelee ? .13 : s.vole ? .03 : bouge ? .05 : .025, w = Math.sin(horloge * (gelee ? 7 : bouge ? 13 : 2.6) + e.id), ly = 1 + w * mou + (e.st === 2 ? -.1 : saut ? .08 : 0);
      vivre(choc ? V.enBlanc(f) : f, x + t, y + 4 - (s.vole ? 8 + Math.sin(horloge * 3 + e.id) * 1.5 : bouge ? Math.abs(Math.sin(horloge * 9 + e.id)) * 1.4 : 0) - saut, 2 - ly, ly, bouge && !s.vole ? Math.sin(horloge * 9 + e.id) * .04 : 0);
    } if (V.MONSTRES[e.k].doux) { g.drawImage(V.icones.coeurDemi, x - 5, y - 27 + Math.sin(horloge * 3) * 1.5, 10, 10); return; } if (e.st === 4) { g.fillStyle = '#ffd34d'; for (let i = 0; i < 3; i++) g.fillRect(x + Math.cos(horloge * 5 + i * 2.1) * 13, y - (geant ? 52 : chef ? 38 : 20) + Math.sin(horloge * 5 + i * 2.1) * 3, 2, 2); } }
    if (e.pv < 1) { const w = geant ? 48 : chef ? 34 : 14, k = y - (geant ? 58 : chef ? 44 : 23) - saut; g.fillStyle = '#1c2430'; g.fillRect(x - w / 2 - 1, k, w + 2, 4); g.fillStyle = '#e2384a'; g.fillRect(x - w / 2, k + 1, Math.max(1, Math.round(w * e.pv)), 2); }
  }
  function personnageM(f, e, bouge, choc) { const dx = e.cx - e.x, dy = e.cy - e.y; if (bouge) e.dd = V.dir4(Math.atan2(dy, dx)); if (choc) chocs.set(e.id, Math.max(.01, chocs.get(e.id) || 0)); personnage(f, e.x, e.y, e.dd ?? 1, bouge, e.id, 1); }

  // Villageois : leur trajet se déduit de l'heure, sans rien demander au serveur
  function villageois(liste, x0, y0, x1, y1) {
    passants.length = 0;
    for (const v of J.villages.values()) {
      if (v.m !== J.moiPos.m || Math.abs((v.x + 1.5) * T - camX - L / 2) > L / 2 + 260 || Math.abs((v.y + 1.5) * T - camY - H / 2) > H / 2 + 260) continue;
      const fx = (v.x + 1.5) * T, fy = (v.y + 3) * T + 5, aller = (a, b, c, d, n, per, ic, h) => {
        const lon = Math.max(1, Math.hypot(c - a, d - b)), dur = lon / 26, cyc = dur * 2 + per * 2, t = (horlogeMonde + n * 7.3) % cyc; let u, dir, m = 1, porte = false;
        if (t < dur) u = t / dur; else if (t < dur + per) { u = 1; m = 0; } else if (t < dur * 2 + per) { u = 1 - (t - dur - per) / dur; porte = true; } else { u = 0; m = 0; }
        const x = a + (c - a) * u, y = b + (d - b) * u; dir = m ? V.dir4(Math.atan2(d - b, c - a) + (porte ? Math.PI : 0)) : 1; if (x < x0 - 20 || x > x1 + 20 || y < y0 - 20 || y > y1 + 30) return;
        if (h) passants.push({ x, y, h }); liste.push({ y, f: () => { personnage(S.villageois[h ? h.look : n % 3], x, y, dir, m, -n - 1, 1); if (porte && ic) g.drawImage(V.icones[ic], Math.round(x) - 7, Math.round(y) - 31); } });
      };
      let n = v.id * 5;
      if (v.cite) { const q = v.hameau ? [[-5, 4], [5, 5], [-6, -2], [4, -3], [-1, 6], [6, 0], [-5, 1]] : [[-4, 4], [5, 5], [-6, 2], [4, -1], [-2, 9], [9, 1], [-5, -1]]; for (let i = 0; i < (v.hameau ? 4 : 6); i++) { const a = q[i], b = q[(i + 1) % 7]; aller((v.x + 1 + a[0]) * T, (v.y + (v.hameau ? 1 : 4) + a[1]) * T, (v.x + 1 + b[0]) * T, (v.y + (v.hameau ? 1 : 4) + b[1]) * T, n + i, 3 + i, i % 2 ? 'vivres' : null); } continue; }
      const chez = J.vil && J.vil.id === v.id && J.vil.hab ? J.vil.hab.filter(h => h.id !== J.moi.comp) : null, prends = p => { if (!chez) return; const i = chez.findIndex(h => h.p === p); return i < 0 ? undefined : chez.splice(i, 1)[0]; };
      let occ = 0; const nuitee = J.t % V.JOUR > V.NUIT + 20;
      for (const [p, k] of Object.entries(v.postes)) { const bs = [...J.esp.bats.values()].filter(b => b.v === v.id && V.BATIMENTS[b.t].poste === p); for (let i = 0; i < k; i++) { occ++; const b = bs[i >> 1], h = prends(p); if (!b || nuitee) continue; const d = V.BATIMENTS[b.t]; aller(fx - 6 + i * 6, fy, (b.x + d.l / 2) * T + (i % 2 ? 6 : -6), (b.y + d.h) * T + 5, n++, 4, p, h); } }
      if (!nuitee) for (let i = occ; i < v.pop; i++) aller(fx - 26 + i * 9, fy + 6, fx + 30 - i * 5, fy + 22 + i * 3, n++, 5, null, prends(''));
    }
  }
  const PROJ = { epine: '#8fd068', goutte: '#8fe3ff', flamme: '#ff9a3c', glacon: '#d8f4ff', boule: '#ffd34d', os: '#e6e2cf', plume: '#a58be0', spore: '#a8d84a', boulegivre: '#9fe6ff' };
  let horlogeMonde = 0;

  function dessiner(dt) {
    const p = J.moiPos, m = p.m, esp = J.esp, air = V.surf(m), sous = V.sous(m), bio = V.biome(m), carte = esp.carte(m); horlogeMonde += dt; if (Math.abs(horlogeMonde - J.t) > 1) horlogeMonde = J.t;
    camX = p.x - L / 2; camY = p.y - 6 - H / 2; if (tremble.t > 0) { tremble.t -= dt; camX += Math.random() * 4 - 2; camY += Math.random() * 4 - 2; } camX = net(camX); camY = net(camY);
    const mt = V.meteo(m, J.t), gel = V.gele(m, J.t - .5) && !J.titre; if (gel !== esp.gel.has(m)) { gel ? esp.gel.add(m) : esp.gel.delete(m); blocs.clear(); } const sa = V.saison(J.t); if (sa.k !== V.saisonVue) { V.saisonVue = sa.k; blocs.clear(); } const nature = !V.sombre(m) && ['royaume', 'plaine', 'foret', 'marais', 'monts'].includes(bio); temps(m, mt);
    const h24 = J.t % V.JOUR, jour = !air ? 0 : Math.max(0, Math.min(1, h24 / 25, (V.NUIT - h24) / 25)); soleil = Math.max(-1.2, Math.min(1.2, (h24 / V.NUIT - .5) * 2.6)); forceOmbre = jour * .27;
    g.setTransform(K, 0, 0, K, 0, 0); g.imageSmoothingEnabled = true; g.fillStyle = V.interieur(m) ? V.COL[11] : sous ? '#17141c' : m && bio !== 'iles' ? '#9a92a0' : V.COL[0]; g.fillRect(0, 0, L, H); g.translate(-camX, -camY);
    const bt = B * T; for (let y = Math.floor(camY / bt); y * bt < camY + H; y++) for (let x = Math.floor(camX / bt); x * bt < camX + L; x++) g.drawImage(bloc(m, x, y), x * bt, y * bt, bt, bt);
    avance(m, bt);
    const x0 = Math.floor(camX / T) - 1, x1 = Math.ceil((camX + L) / T) + 1, y0 = Math.floor(camY / T) - 1, y1 = Math.ceil((camY + H) / T) + 3, liste = [], lum = [], w = carte.w, haut = carte.h, drap = J.moi ? J.moi.drap : {}, omb = [];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      if (x < 0 || y < 0 || x >= w || y >= haut) continue; const brut = carte.obj[y * w + x], px = x * T, py = y * T, c = esp.c(m, x, y), hz = V.hash(x, y, 78);
      if (c <= 1 && air && !(gel && c === C.EAU)) { if (V.hash(x, y, 77) < .3) { const f = (horloge * .45 + hz * 5) % 5; if (f < 1.6) { const l = Math.round(Math.sin(f / 1.6 * 3.14) * 7), yy = py + 3 + Math.floor(hz * 10); g.fillStyle = 'rgba(220,245,255,.6)'; g.fillRect(px + 8 - l, yy, l * 2, 1); g.fillRect(px + 10 - (l >> 1), yy + 2, l, 1); } } if (hz < .03 && c) { g.fillStyle = '#4c9a50'; g.fillRect(px + 4, py + 6, 7, 4); g.fillRect(px + 5, py + 5, 5, 6); g.fillStyle = '#78bb58'; g.fillRect(px + 5, py + 6, 4, 1); if (hz < .012) { g.fillStyle = '#f9ccd4'; g.fillRect(px + 7, py + 4, 3, 3); } } }
      else if (c === C.LAVE) { const f = (horloge * .6 + hz * 3) % 3; if (f < .8) { g.fillStyle = '#ffd36a'; const l = Math.round(f * 4); g.fillRect(px + 3 + hz * 8, py + 5 + hz * 6, l + 1, l); } if ((x + y) % 2 === 0) lum.push([px + 8, py + 8, 40, 'lave']); }
      const q = V.interieur(m) ? 0 : esp.bloc(m, x, y); if (q) { dessineBloc(q, m, x, y, px, py, liste, lum, omb); continue; }
      if (!brut) {
        if (air && V.effets && (c === C.PRE || c === C.FORET || c === C.MARAIS) && hz < (c === C.PRE ? .16 : .26) && !esp.bat(m, x, y)) { const s = hz < .025 ? S.fleurs[Math.floor(hz * 160) & 3] : S.touffes[Math.floor(hz * 100) % 3], cx = px + 2 + Math.floor(V.hash(x, y, 79) * 5), by = py + 4 + Math.floor(V.hash(x, y, 80) * 9), dp = p.x - cx - 6, pres = Math.abs(dp) < 9 && Math.abs(p.y - by) < 9 ? (dp > 0 ? -2 : 2) : 0; g.drawImage(s, 0, 5, s.width, s.height - 5, cx, by, s.width, s.height - 5); g.drawImage(s, 0, 0, s.width, 5, cx + pres + vent(x, y, 1.3), by - 5, s.width, 5); }
        continue;
      }
      const o = esp.o(m, x, y);
      if (!o) { if (V.BOISES.has(brut) && !esp.bat(m, x, y) && !esp.sols.has(esp.cle(m, x, y)) && !auVillage(m, x, y)) g.drawImage(S.souche, px, py + 3); continue; }
      if (sous && V.MINERAIS.has(o)) continue;
      const cx = px + 8, bas = py + 15, sk = secoues.has(y * N + x) ? Math.round(Math.sin(horloge * 70)) : 0;
      if (o === O.TROU) { sous ? (liste.push({ y: bas, f: () => g.drawImage(S.blocs[9], px - 1, py - 8) }), lum.push([cx, py + 8, 70, 'jour'])) : g.drawImage(S.trou, cx - 13, py - 3); }
      else if (o === O.ARBRE || OBJ[o]) {
        const r1 = V.hash(x, y, 3), as = o === O.ARBRE && nature && S.arbresSaison[sa.k], s = as && V.hash(x, y, 6) < (sa.k === 'printemps' ? .28 : .8) ? as[Math.floor(r1 * as.length)] : o === O.SAPIN && nature && sa.k === 'hiver' ? S.sapineige : o === O.ARBRE ? S.arbres[c === C.MARAIS ? 2 : r1 < .5 ? 0 : r1 < .82 ? 1 : r1 < .9 ? 2 : r1 < .96 ? 3 : 4] : S[OBJ[o][0]], r = o === O.ARBRE ? 10 : OBJ[o][1], dx = Math.round((V.hash(x, y, 4) - .5) * (V.BOISES.has(o) ? 4 : 1)), gx = cx - (s.width >> 1) + dx, gy = bas - s.height + 2;
        const arbre = V.BOISES.has(o), cache = arbre && p.y < bas - 3 && p.y > bas - 38 && Math.abs(p.x - cx) < 16;
        if (o !== O.HERBE) omb.push([s, cx + dx, bas, r]);
        liste.push({ y: bas - 3, f: () => { if (cache) g.globalAlpha = .45; const v = arbre || o === O.HERBE ? vent(x, y) + sk : sk; if (arbre) { const k = Math.floor(s.height * .7); g.drawImage(s, 0, k, s.width, s.height - k, gx, gy + k, s.width, s.height - k); g.drawImage(s, 0, 0, s.width, k, gx + v, gy, s.width, k); } else g.drawImage(s, gx + v, gy); g.globalAlpha = 1; } });
      }
      else if (o === O.PORTAIL) {   // voile de lumière entre deux piliers
        const f = .5 + .5 * Math.sin(horloge * 2.2 + (x + y) * .9), u = (horloge * .5 + hz) % 1; g.fillStyle = `rgba(190,225,255,${.62 + f * .25})`; g.fillRect(px, py, 16, 16); g.fillStyle = `rgba(255,255,255,${.75 * (1 - u)})`; g.fillRect(px + 2 + Math.floor(hz * 10), py + 13 - Math.floor(u * 12), 2, 2); g.fillRect(px + 13 - Math.floor(hz * 9), py + 13 - Math.floor(((u + .5) % 1) * 12), 1, 2); lum.push([cx, py + 8, 46, 'jour']);
      }
      else if (o === O.PILIER) { liste.push({ y: bas, f: () => { g.drawImage(S.pilier, cx - 9, bas - 33); g.drawImage(S.torche[Math.floor(horloge * 6 + x) & 1], 1, 1, 8, 8, cx - 4, bas - 39, 8, 8); } }); omb.push([S.pilier, cx, bas, 7]); lum.push([cx, bas - 32, 62 + Math.sin(horloge * 9 + x) * 3, 'feu']); }
      else if (o === O.BORNE) { const ev = J.atlas.bornes.includes(m); liste.push({ y: bas, f: () => { g.drawImage(S.borne[ev ? 1 : 0], cx - 11, bas - 33); if (ev) { g.fillStyle = `rgba(150,240,255,${.35 + .3 * Math.sin(horloge * 2.4)})`; g.fillRect(cx - 2, bas - 25, 4, 9); } } }); omb.push([S.borne[0], cx, bas, 8]); if (ev) lum.push([cx, bas - 18, 64, 'jour']); }
      else if (o === O.LUEUR) { const l = V.lieu(m, x, y); if (l && l.vue === 'souvenir') { if (vive(l)) { liste.push({ y: bas, f: () => g.drawImage(S.souvenir, cx - 8, bas - 20 + Math.sin(horloge * 2.2) * 2) }); lum.push([cx, bas - 12, 90, 'jour']); if (V.effets && Math.random() < dt * 5) part.push({ x: cx + Math.random() * 14 - 7, y: bas - 6, vx: 0, vy: -16, g: 0, t: 1.1, c: '#d8c0ff', l: 1 }); } } else if (lueurVive(l)) { const f = .5 + .5 * Math.sin(horloge * 3), u = (horloge * .7) % 1; liste.push({ y: bas, f: () => { g.drawImage(S.objet, cx - 7, bas - 12); g.fillStyle = `rgba(255,240,170,${1 - u})`; g.fillRect(cx - 5 + Math.floor(u * 3), bas - 12 - Math.floor(u * 12), 2, 2); g.fillRect(cx + 4, bas - 8 - Math.floor(((u + .5) % 1) * 14), 1, 2); g.fillStyle = `rgba(255,255,255,${f})`; g.fillRect(cx - 1, bas - 14, 2, 5); g.fillRect(cx - 3, bas - 12, 6, 1); } }); lum.push([cx, bas - 6, 44, 'feu']); } }
      else if (o === O.MONUMENT) {
        const l = V.lieu(m, x, y), camp = l.id.startsWith('guerre') && J.guerre ? J.guerre.t[m].de : '', fait = camp || l.vue === 'brasier' ? !!camp || J.atlas.trouv.includes(l.id) : J.atlas.secr.includes(m);
        if (l.vue === 'faille') { const f = S.faille[Math.floor(horloge * 3) & 1]; liste.push({ y: bas, f: () => vivre(f, cx, bas + 2, 1 + Math.sin(horloge * 2) * .06, 1 + Math.cos(horloge * 2.3) * .04) }); lum.push([cx, bas - 16, 80 + Math.sin(horloge * 5) * 6, 'jour']); if (V.effets && Math.random() < dt * 7) part.push({ x: cx + Math.random() * 20 - 10, y: bas - 4, vx: 0, vy: -26, g: 0, t: 1.1, c: '#c89aff', l: 1 }); }
        else if (l.vue === 'brasier') { liste.push({ y: bas, f: () => { g.drawImage(S.brasier, cx - 13, bas - 21); if (fait) for (let i = 0; i < 4; i++) { const a = Math.sin(horloge * 9 + i * 1.7) * 2, k = 9 + Math.sin(horloge * 7 + i * 2) * 4; g.fillStyle = camp === 'ombre' ? i & 1 ? '#c89aff' : '#6a3fb0' : i & 1 ? '#ffd34d' : '#ff7a3c'; g.fillRect(cx - 7 + i * 4 + a * .4, bas - 17 - k, 4, k); } } }); omb.push([S.brasier, cx, bas, 9]); if (camp && camp !== 'ombre') liste.push({ y: bas - 1, f: () => { g.drawImage(V.banniere(-1, -1, camp), cx - 27, bas - 26); g.drawImage(V.banniere(-1, -1, camp), cx + 14, bas - 26); } }); if (fait) { lum.push([cx, bas - 18, 150 + Math.sin(horloge * 8) * 5, 'feu']); if (V.effets && Math.random() < dt * 5) part.push({ x: cx + Math.random() * 8 - 4, y: bas - 26, vx: 3, vy: -20, g: -4, t: 1.4, c: camp === 'ombre' ? '#b48aff' : '#ffb04a', l: 1 }); } }
        else { const lue = l.vue === 'page' && J.atlas.trouv.includes(l.id), s = l.vue === 'page' ? S.memoire[lue ? 1 : 0] : l.vue === 'stele' ? S.stele[fait ? 1 : 0] : S.menhir; omb.push([s, cx, bas, 6]); liste.push({ y: bas, f: () => g.drawImage(s, cx - (s.width >> 1), bas - s.height + 2) }); if (l.vue === 'page' && !lue && V.effets && Math.random() < dt * 4) part.push({ x: cx + Math.random() * 14 - 7, y: bas - 10, vx: 0, vy: -14, g: 0, t: 1.2, c: '#a8e8ff', l: 1 }); if (fait || l.vue !== 'menhir') lum.push([cx, bas - 12, fait ? 50 : 26, 'jour']); }
      }
      else if (o === O.TRESOR) liste.push({ y: bas, f: () => { ombre(cx, bas, 7); g.drawImage(S.coffre[tresorPris(m, x, y) ? 1 : 0], cx - 9, bas - 14); } });
      else if (o === O.TORCHE) { liste.push({ y: bas, f: () => g.drawImage(S.torche[Math.floor(horloge * 6 + x) & 1], cx - 5, bas - 18) }); lum.push([cx, bas - 12, 66 + Math.sin(horloge * 9 + x) * 3, 'feu']); }
      else if (o === O.ANTRE) { const d = V.donjonEn(m, x, y); liste.push({ y: py + 2, f: () => g.drawImage(V.teinter(S.crypte, V.DONJONS[d].teinte), cx - 24, py + 16 - 44) }); lum.push([cx, py - 24, 40, 'feu']); }
      else if (o === O.COFFRE) liste.push({ y: bas, f: () => { ombre(cx, bas, 7); g.drawImage(S.coffre[coffrePris(m, x, y) ? 1 : 0], cx - 9, bas - 14); } });
      else if (o === O.FISSURE) liste.push({ y: bas, f: () => g.drawImage(S.fissure, px - 1, py - 4) });
      else if (o === O.TABLETTE) { liste.push({ y: bas, f: () => { ombre(cx, bas, 6); g.drawImage(S.stele[1], 1, 0, 16, 24, cx - 6, bas - 17, 12, 18); } }); lum.push([cx, bas - 8, 40, 'jour']); }
      else if (o === O.LEVIER) {
        const feu = V.DONJONS[m].leviers.t === 'bascule', n = V.leviers(m).findIndex(q => q[0] === x && q[1] === y), act = drap['g' + m] || (J.moi ? J.moi.lev : 0) >> n & 1;
        liste.push({ y: bas, f: () => { ombre(cx, bas, 6); if (feu) { g.drawImage(S.brasier, 0, 0, 26, 24, cx - 9, bas - 15, 18, 17); if (act) for (let i = 0; i < 3; i++) { const k = 6 + Math.sin(horloge * 8 + i * 2) * 3; g.fillStyle = i & 1 ? '#ffd34d' : '#ff7a3c'; g.fillRect(cx - 5 + i * 3, bas - 12 - k, 4, k); } } else g.drawImage(S.levier[act ? 1 : 0], cx - 8, bas - 15); } }); if (act) lum.push([cx, bas - 10, 60, 'feu']);
      }
      else if (o === O.CRYPTE) { liste.push({ y: py + 2, f: () => g.drawImage(S.crypte, cx - 24, py + 16 - 44) }); lum.push([cx, py - 24, 40, 'feu']); }
      else if (o === O.COFFRE_ARC || o === O.COFFRE_CLE) liste.push({ y: bas, f: () => { ombre(cx, bas, 7); g.drawImage(S.coffre[drap[o === O.COFFRE_ARC ? 'c_arc' : 'c_cle'] ? 1 : 0], cx - 9, bas - 14); } });
      else if (o === O.OEIL) { liste.push({ y: bas, f: () => g.drawImage(S.oeil[drap.oeil ? 1 : 0], cx - 9, bas - 18) }); lum.push([cx, bas - 10, 34, 'jour']); }
      else if (o === O.GRILLE && !drap[m === 1 ? 'oeil' : 'g' + m]) liste.push({ y: bas, f: () => g.drawImage(S.grille, px, py - 3) });
      else if (o === O.PORTE && !drap[m === 1 ? 'cle' : 'k' + m]) liste.push({ y: bas, f: () => g.drawImage(S.porte, px, py - 3) });
      else if (o === O.SORTIE) { g.fillStyle = '#cfe8f0'; g.fillRect(px, py, 16, 16); g.fillStyle = '#8fb8c8'; g.fillRect(px, py, 16, 3); lum.push([cx, py + 8, 50, 'jour']); }
    }
    if (air) {
      for (const b of esp.bats.values()) {
        const d = V.BATIMENTS[b.t], bx = b.x * T, by = b.y * T; if (bx > camX + L + 8 || bx + d.l * T < camX - 8 || by - 40 > camY + H || by + d.h * T < camY) continue;
        const v = J.villages.get(b.v), { c, H: k } = V.dessinBat(b.t, Math.max(d.age, v ? v.age : 1), b.n || 1, v ? v.style : ''), cache = p.x > bx - 4 && p.x < bx + d.l * T + 4 && p.y < by + 4 && p.y > by - k - 2;
        liste.push({ y: by + d.h * T - 1, f: () => { if (cache) g.globalAlpha = .55; g.drawImage(c, bx - 1, by - k - 1); g.globalAlpha = 1; } });
        if (b.t === 'ferme' || b.t === 'parc') { g.fillStyle = 'rgba(20,30,50,.16)'; g.fillRect(bx, by + d.h * T, d.l * T, 2); } else omb.push([c, bx + d.l * T / 2, by + d.h * T, d.l * 8 + 1]);
        if (!['carriere', 'ferme', 'parc', 'fontaine', 'poulailler', 'bergerie'].includes(b.t)) lum.push([bx + d.l * T / 2, by + d.h * T - 6, d.l * T * (b.t === 'forge' ? 1.7 : 1.3), 'feu']);
        if (V.effets && (b.t === 'maison' || b.t === 'forge' || b.t === 'taverne') && Math.random() < dt * 1.6) part.push({ x: bx + d.l * T - 7, y: by - k + 1, vx: 4 + Math.random() * 4, vy: -11, g: -2, t: 1.7, c: 'rgba(235,235,240,.38)', l: 3 });
        if (b.t === 'foyer' && v && v.guilde) liste.push({ y: by + d.h * T, f: () => g.drawImage(V.banniere(v.guilde.c, v.guilde.s, v.guilde.fac), bx + d.l * T - 2, by + d.h * T - 26 + vent(bx, by) * .5) });
        if (V.BATIMENTS[b.t].betail) betail(b, liste);
        if (b.t === 'fontaine' && Math.random() < dt * 8) part.push({ x: bx + 8, y: by - 2, vx: (Math.random() - .5) * 22, vy: -14, t: .5, c: '#c8f0fa', l: 1 });
      }
      for (const n of V.PNJ) if (n.m === m) liste.push({ y: n.y * T, f: () => { if (n.id === 'mirabelle') g.drawImage(S.etal, n.x * T - 20, n.y * T - 36); if (n.objet) { ombre(n.x * T, n.y * T + 1, 13); g.drawImage(S.tableau, n.x * T - 15, n.y * T - 27); return; } personnage(n.look < 10 ? S.joueurs[n.look] : S.pnj[n.look - 10], n.x * T, n.y * T, Math.hypot(n.x * T - p.x, n.y * T - p.y) < 40 ? V.dir4(Math.atan2(p.y - n.y * T, p.x - n.x * T)) : 1, 0, -900, 1); } });
      if (V.dessinGuerre) V.dessinGuerre(m, liste, lum, g, ombre); if (V.dessinPartage) V.dessinPartage(m, liste, lum, g, ombre); const nid = J.guerre && J.guerre.corb; if (nid && nid.m === m) { const [a, b] = V.nidEn(m), X = (a + 2.8) * T, Y = (b + .6) * T; liste.push({ y: Y, f: () => { ombre(X, Y, 13); g.drawImage(S.nid[nid.n - 1], X - 20, Y - 42); } }); lum.push([X, Y - 30, 40, 'lave']); }
      if (!m) for (const n of V.PNJ) if (n.faction) liste.push({ y: n.y * T - 3, f: () => g.drawImage(V.banniere(-1, -1, n.faction), n.x * T + 8, n.y * T - 25) });
      villageois(liste, camX, camY, camX + L, camY + H);
      if (J.moi && !V.sombre(m)) V.epaves(esp.seed, m).forEach(([a, b], i) => { const x = (a + .5) * T, y = (b + .5) * T, vide = J.moi.epa && J.moi.epa.includes(m * 4 + i); if (x < camX - 30 || x > camX + L + 30 || y < camY - 20 || y > camY + H + 40) return; liste.push({ y: y + 6, f: () => { g.globalAlpha = vide ? .5 : 1; vivre(S.epave, x, y + 10 + Math.sin(horloge * 1.4) * .8); g.globalAlpha = 1; } }); if (!vide && V.effets && Math.random() < dt * 3) part.push({ x: x + Math.random() * 24 - 12, y: y + Math.random() * 6, vx: 0, vy: -10, g: 0, t: .8, c: '#fff2c0', l: 1 }); });
      // Feux de fête au-dessus de Valombre
      if (!m && sa.fete && h24 > V.NUIT && V.effets && !J.titre && Math.random() < dt * 1.1) { const X = (V.CITE.x + Math.random() * 24 - 11) * T, Y = (V.CITE.y - 6 + Math.random() * 10) * T, c = ['#ff8aa8', '#ffd34d', '#8fe3ff', '#8ef08a', '#c89aff'][Math.random() * 5 | 0]; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, v = 34 + (i % 2) * 22; part.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 14, t: 1.2, c, l: 2 }); } lum.push([X, Y, 200, 'jour']); }
    }
    if (V.chez(m)) for (const [k, t] of esp.meubles) { if (Math.floor(k / 1e6) !== m) continue; const [x, y] = posCle(k), s = S.meubles[t]; if (!s) continue; if (t === 'tapis') g.drawImage(s, x - 9, y - 9); else liste.push({ y: y + 6, f: () => { ombre(x, y + 6, 7); vivre(s, x, y + 8); if (t === 'cheminee') { g.fillStyle = `rgba(255,220,120,${.4 + .3 * Math.sin(horloge * 9)})`; g.fillRect(x - 2, y - 2, 4, 4); } } }); if (t === 'cheminee' || t === 'lampe' || t === 'fe_automne') lum.push([x, y, 110, 'feu']); }
    const f = Math.min(1, dt * 13);
    for (const [s, x, bas, l] of omb) if (V.effets && jour > .1) projeter(s, x, bas); else ombre(x, bas, l);
    for (const e of J.ents.values()) {
      if (e.k === 'fleche' || e.k === 'fleche_e' || e.k === 'os' || e.k === 'caillou' || PROJ[e.k]) { e.x += (e.cx - e.x) * Math.min(1, dt * 25); e.y += (e.cy - e.y) * Math.min(1, dt * 25); liste.push({ y: e.y + 8, f: () => { g.save(); g.translate(Math.round(e.x), Math.round(e.y)); if (e.k === 'fleche' || e.k === 'fleche_e') { g.rotate(e.d); g.fillStyle = '#1c2430'; g.fillRect(-7, -1.5, 15, 3); g.fillStyle = '#d2a873'; g.fillRect(-6, -.5, 10, 1); g.fillStyle = '#eef3f6'; g.fillRect(4, -1, 3, 2); } else { g.rotate(horloge * 12); g.fillStyle = '#1c2430'; g.fillRect(-5, -4, 10, 8); g.fillStyle = PROJ[e.k] || '#8d979f'; g.fillRect(-4, -3, 8, 6); } g.restore(); } }); continue; }
      e.x += (e.cx - e.x) * f; e.y += (e.cy - e.y) * f;
      if (e.k === 'c') { const q = J.qui.get(e.id) || { look: 0 }; liste.push({ y: e.y, f: () => personnage(q.look > 29 ? S.joueurs[(q.look - 30) % S.joueurs.length] : q.look > 9 ? S.gardes[q.look % 10 % 3] : S.villageois[q.look % 3], e.x, e.y, e.d, e.st, e.id, 2, q.look > 29 ? .55 : 1) }); }
      else if (e.k === 'j') { const q = J.qui.get(e.id) || { look: 0, epee: 1 }; liste.push({ y: e.y, f: () => e.st > 5 ? navire(V.vetir(q), e.x, e.y, e.d, e.st & 1, e.id, e.st > 7 ? 'voilier' : 'barque') : e.st > 2 ? cavalier(V.vetir(q), e.x, e.y, e.d, e.st - 3, e.id, q.mon) : personnage(V.vetir(q), e.x, e.y, e.d, e.st, e.id, q.epee) }); lum.push([e.x, e.y - 8, 56, 'jour']); }
      else { liste.push({ y: e.y, f: () => monstre(e) }); if (V.MONSTRES[e.k]?.chef) lum.push([e.x, e.y - 18, 50, 'feu']); if (e.k === 'vesse' && e.st === 2) lum.push([e.x, e.y - 6, 60, 'lave']); }
    }
    for (const e of J.ents.values()) if (e.k === 'boulegivre' && V.effets && Math.random() < .5) part.push({ x: e.x, y: e.y, vx: 0, vy: -6, g: 0, t: .35, c: '#d8f6ff', l: 2 }); else if (e.k === 'boule' || e.k === 'flamme') { lum.push([e.x, e.y, 60, 'feu']); if (V.effets && Math.random() < .6) part.push({ x: e.x, y: e.y, vx: 0, vy: -8, g: 0, t: .3, c: '#ff9a3c', l: 2 }); }
    if (J.moi && J.arme === 'lanterne' && J.moi.eq.lanterne && !J.titre) lum.push([p.x, p.y - 8, 130, 'feu']); if (bu('lynx') && !J.titre) lum.push([p.x, p.y - 8, 230, 'jour']); if (J.epr && J.epr.m === m) for (const [a, b, on] of J.epr.d) if (on) lum.push([(22.5 + a) * T, (22.5 + b) * T, 46, 'feu']);
    if (riposte > 0 && Math.random() < .5) part.push({ x: p.x + Math.random() * 14 - 7, y: p.y, vx: 0, vy: -30, g: 0, t: .4, c: '#9ff0c8', l: 1 });
    for (const z of zones) { const u = Math.min(1, z.t / z.d); g.fillStyle = 'rgba(226,56,74,.2)'; g.beginPath(); g.ellipse(z.x, z.y, z.r, z.r * .75, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(226,56,74,.34)'; g.beginPath(); g.ellipse(z.x, z.y, z.r * u, z.r * .75 * u, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(255,190,170,.8)'; g.lineWidth = 1; g.beginPath(); g.ellipse(z.x, z.y, z.r, z.r * .75, 0, 0, TAU); g.stroke(); }
    if (J.moi && !J.titre) liste.push({ y: p.y, f: () => vogue() ? navire(V.vetir({ look: J.moi.look, casque: V.codeTenue(J.moi, 'casque'), armure: V.codeTenue(J.moi, 'armure') }), p.x, p.y, J.dir, J.marche, 0, J.moi.nav.c, inv > 0 && Math.floor(horloge * 10) & 1 ? .45 : 1) : J.moi.selle ? cavalier(V.vetir({ look: J.moi.look, casque: V.codeTenue(J.moi, 'casque'), armure: V.codeTenue(J.moi, 'armure') }), p.x, p.y, J.dir, J.marche, J.id, J.moi.mon.c, inv > 0 && Math.floor(horloge * 10) & 1 ? .45 : 1) : personnage(V.vetir({ look: J.moi.look, casque: V.codeTenue(J.moi, 'casque'), armure: V.codeTenue(J.moi, 'armure') }), p.x, p.y, J.dir, J.moi.terre ? 2 : J.marche, J.id, J.moi.eq.epee, inv > 0 && Math.floor(horloge * 10) & 1 ? .45 : 1) });
    dessineEpreuve(m); liste.sort((a, b) => a.y - b.y); for (const o of liste) o.f(); dessineSceau(m);
    if (J.horsBloc !== null && !J.titre) { const [x, y] = caseBloc(), q = J.horsBloc, ok = !esp.refusBloc(q, m, x, y); if (ok && q) { const s = V.imageBloc(q); g.globalAlpha = .6; g.drawImage(s, x * T + 8 - (s.width >> 1), y * T + 16 - s.height); g.globalAlpha = 1; } g.strokeStyle = ok ? '#ffffff' : '#ff6a5a'; g.lineWidth = 1; g.strokeRect(x * T + .5, y * T + .5, 15, 15); }
    if (J.meuble && V.chez(m)) { const [x, y] = caseBloc(), s = S.meubles[J.meuble], ok = !V.refusMeuble(esp, m, x, y); g.globalAlpha = .7; g.drawImage(s, x * T + 8 - (s.width >> 1), y * T + 16 - s.height + (J.meuble === 'tapis' ? 1 : 0)); g.globalAlpha = 1; g.strokeStyle = ok ? '#ffffff' : '#ff6a5a'; g.lineWidth = 1; g.strokeRect(x * T + .5, y * T + .5, 15, 15); }
    if (J.plan && !J.titre) V.fantomePlan(g, esp, m);
    if (J.pose) { const [x, y] = placer(), d = V.BATIMENTS[J.pose], dep = J.depl || undefined, loin = J.pose !== 'foyer' && !!J.vil && (m !== J.vil.m || Math.hypot(x + d.l / 2 - J.vil.x - 1.5, y + d.h / 2 - J.vil.y - 1.5) > 13), ok = !loin && !esp.refus(m, J.pose, x, y, dep), { c, H: k } = V.dessinBat(J.pose, Math.max(d.age, J.vil ? J.vil.age : 1), 1, J.vil ? J.vil.style : ''); g.fillStyle = ok ? 'rgba(120,230,140,.5)' : 'rgba(230,70,70,.5)'; g.fillRect(x * T, y * T, d.l * T, d.h * T);
      if (J.pose !== 'foyer' && J.vil && m === J.vil.m) { g.strokeStyle = loin ? 'rgba(255,120,110,.8)' : 'rgba(255,255,255,.4)'; g.lineWidth = 1.5; g.setLineDash([6, 5]); g.beginPath(); g.arc((J.vil.x + 1.5) * T, (J.vil.y + 1.5) * T, 13 * T, 0, TAU); g.stroke(); g.setLineDash([]); }
      g.globalAlpha = .75; g.drawImage(c, x * T - 1, y * T - k - 1); g.globalAlpha = 1; }
    if (J.peche) { const x = J.peche.x, y = J.peche.y + (J.peche.e === 2 ? 2 : Math.round(Math.sin(horloge * 3))); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1; g.beginPath(); g.moveTo(p.x, p.y - 14); g.lineTo(x, y); g.stroke(); g.fillStyle = '#d8384a'; g.fillRect(x - 2, y - 2, 4, 3); g.fillStyle = '#fff'; g.fillRect(x - 2, y + 1, 4, 1); }
    for (const t of traits) { g.strokeStyle = '#fff2c0'; g.lineWidth = 1; g.beginPath(); g.moveTo(t.x, t.y); g.lineTo(t.x2, t.y2 - 6); g.stroke(); }
    for (const q of part) { const l = (q.l || 2) / 2; g.fillStyle = q.c; g.beginPath(); g.arc(q.x + l, q.y + l, l * 1.1, 0, TAU); g.fill(); }
    for (const o of ondes) { const u = o.t / .35, r = o.r * (.35 + .65 * Math.sqrt(u)); if (o.plein) { g.fillStyle = `rgba(${o.c},${.3 * (1 - u)})`; g.beginPath(); g.arc(o.x, o.y, r, 0, TAU); g.fill(); } g.strokeStyle = `rgba(${o.c},${1 - u})`; g.lineWidth = 3 * (1 - u) + 1; g.beginPath(); g.arc(o.x, o.y, r, 0, TAU); g.stroke(); }
    for (const q of eclats) { const u = q.t / .35; g.globalAlpha = 1 - u; g.fillStyle = '#ffe9b0'; g.beginPath(); g.arc(q.x, q.y - 4, 12 + u * 32, 0, TAU); g.fill(); g.globalAlpha = 1; }
    // Lumière : on multiplie l'image par une carte de lumière colorée, puis on ajoute les halos
    const am = m === 1 ? [92, 92, 140] : V.sombre(m) ? [124, 106, 176] : V.chez(m) ? [244, 222, 194] : V.tour(m) ? [164, 152, 206] : V.epreuve(m) ? [...V.EPREUVES[V.eprDe(m)].nuit] : m > 1000 ? [...V.DONJONS[m].nuit] : sous ? [26, 24, 40] : ambiante(h24), neige = mt.k === 'neige' || mt.k === 'froid', pluie = V.effets && !J.titre && (mt.k === 'pluie' || neige) ? mt.f * (mt.k === 'froid' ? .5 : 1) : 0; if (pluie) for (let i = 0; i < 3; i++) am[i] = Math.round(am[i] * (1 - pluie * [.3, .24, .14][i]));
    const sombre = 1 - Math.min(...am) / 255; g.setTransform(K, 0, 0, K, 0, 0);
    if (air && jour > .1 && V.effets) { g.globalAlpha = jour; const o = (v, n) => ((v % n) + n) % n, X = -o(camX - horloge * 7, 512), Y = -o(camY + horloge * 2, 512); g.imageSmoothingEnabled = true; for (let y = Y; y < H; y += 512) for (let x = X; x < L; x += 512) g.drawImage(nuages, x, y, 512, 512); g.globalAlpha = 1; }
    if (sombre > .02) {
      gn.globalCompositeOperation = 'source-over'; gn.fillStyle = `rgb(${am})`; gn.fillRect(0, 0, nuit.width, nuit.height);
      if (sombre > .3) { gn.globalCompositeOperation = 'lighter'; if (!J.titre) lum.push([p.x, p.y - 8, sous ? (J.atlas.dons.includes('lanterne') ? 120 : 66) : J.atlas.dons.includes('lanterne') ? 100 : V.interieur(m) ? 80 : 56, 'jour']); const fo = Math.min(1, (sombre - .3) * 3); gn.globalAlpha = fo; for (const [x, y, r, c] of lum) gn.drawImage(LUM[c || 'feu'], (x - camX - r) / 2, (y - camY - r) / 2, r, r); gn.globalAlpha = 1; }
      g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'multiply'; g.drawImage(nuit, 0, 0, L, H);
      if (sombre > .3 && V.effets) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .16; for (const [x, y, r, c] of lum) if (c !== 'jour') g.drawImage(LUM[c || 'feu'], x - camX - r * .6, y - camY - r * .6, r * 1.2, r * 1.2); g.globalAlpha = 1; }
      g.globalCompositeOperation = 'source-over';
    }
    if (V.effets && air) {
      if (pluie && neige) { g.fillStyle = `rgba(255,255,255,${.85 * pluie})`; for (let i = 0; i < 90; i++) { const x = V.hash(i, 1, 5) * L + Math.sin(horloge * .8 + i) * 12 - horloge * 9 - camX, y = V.hash(i, 2, 5) * H + horloge * (26 + i % 5 * 7) - camY, q = i % 3 ? 1 : 2; g.fillRect(Math.round(((x % L) + L) % L), Math.round(((y % H) + H) % H), q, q); } }
      else if (bio === 'volcan') for (let i = 0; i < 26 + (mt.k === 'cendres' ? 60 * mt.f : 0); i++) { const x = V.hash(i, 1, 5) * L * 2 + Math.sin(horloge + i) * 10 - camX, y = V.hash(i, 2, 5) * H * 2 - horloge * (14 + i % 5 * 5) - camY; g.fillStyle = i % 3 ? 'rgba(255,150,70,.8)' : 'rgba(90,80,84,.7)'; g.fillRect(Math.round(((x % L) + L) % L), Math.round(((y % H) + H) % H), 1, 1); }
      else if (pluie) { g.fillStyle = `rgba(200,220,255,${.4 * pluie})`; for (let i = 0; i < 70; i++) { const x = (V.hash(i, 1, 5) * L + horloge * -60 - camX) % L, y = (V.hash(i, 2, 5) * H + horloge * (230 + i) - camY) % H; g.fillRect((x + L) % L, (y + H) % H, 1, 5); } }
      if (sombre > .5) for (let i = 0; i < 14; i++) { const a = .5 + .5 * Math.sin(horloge * 2 + i * 1.7); g.fillStyle = `rgba(214,255,130,${a})`; const x = V.hash(i, 3, 5) * L * 2 + Math.sin(horloge * .5 + i) * 14 - camX, y = V.hash(i, 4, 5) * H * 2 + Math.cos(horloge * .4 + i * 2) * 11 - camY; g.fillRect(Math.round(((x % L) + L) % L), Math.round(((y % H) + H) % H), 1, 1); }
    }
    if ((mt.k === 'brume' || mt.k === 'sable') && !J.titre) {   // on y voit de moins loin, soi-même comme les monstres
      const c = mt.k === 'brume' ? '206,216,226' : '222,184,118', a = mt.f * (1 - sombre * .55), v = g.createRadialGradient(L / 2, H / 2 + 6, 26, L / 2, H / 2 + 6, Math.max(L, H) * .56); v.addColorStop(0, `rgba(${c},${.08 * a})`); v.addColorStop(.55, `rgba(${c},${.55 * a})`); v.addColorStop(1, `rgba(${c},${.92 * a})`); g.fillStyle = v; g.fillRect(0, 0, L, H);
      if (V.effets) { g.fillStyle = `rgba(${mt.k === 'brume' ? '255,255,255' : '250,222,160'},${.13 * a})`; for (let i = 0; i < 9; i++) { const l = 60 + V.hash(i, 6, 5) * 90, x = V.hash(i, 1, 6) * L * 2 + horloge * (mt.k === 'sable' ? 90 : 9) * (1 + i % 3 * .3) - camX * .9, y = V.hash(i, 2, 6) * H * 2 - camY * .9; g.fillRect(Math.round(((x % (L + 160)) + L + 160) % (L + 160)) - 160, Math.round(((y % H) + H) % H), l, mt.k === 'sable' ? 2 : 7); } }
    }
    V.ambiance([...J.ents.values()].some(e => V.MONSTRES[e.k]?.chef || V.MONSTRES[e.k]?.grand) ? 'gardien' : V.chez(m) ? 'jour' : !air || V.sombre(m) ? 'crypte' : sombre > .5 ? 'nuit' : bio);
  }
  // Dit en une ligne ce que le nouveau temps change
  let dernierTemps = '';
  function temps(m, q) { const k = V.surf(m) ? q.f > .5 ? q.k : q.k === 'clair' ? 'clair' : '' : ''; if (!k || J.titre || k === dernierTemps) return; if (dernierTemps && V.TEMPS[k][1]) V.ui.info(V.TEMPS[k][0] + '. ' + V.TEMPS[k][1], k === 'froid' || k === 'brume'); dernierTemps = k; }
  function dessineBloc(q, m, x, y, px, py, liste, lum, omb) {
    if (V.graine(q)) return V.dessinCulture(q, g, liste, px, py, vent(px, py), x); if (V.dessinMeca(q, g, px, py, x, y)) return;
    const cx = px + 8, bas = py + 15; if (q === 5) { liste.push({ y: bas - 4, f: () => g.drawImage(S.torche[Math.floor(horloge * 6 + x) & 1], cx - 5, bas - 19) }); lum.push([cx, bas - 12, 78 + Math.sin(horloge * 9 + x) * 3, 'feu']); return; }
    if (q === 9 && V.surf(m)) { g.drawImage(S.trou, cx - 13, py - 3); return; } const s = S.blocs[q];
    if (q !== 9) omb.push([s, cx, py + 16, 8]); if (q === 7) lum.push([cx, bas - 5, 50, 'feu']); if (q === 16) lum.push([cx, bas - 24, 92, 'feu']); if (q === 9) lum.push([cx, py + 8, 70, 'jour']);
    liste.push({ y: py + 14, f: () => { if ((q === 3 || q === 13) && Math.abs(J.moiPos.x - cx) < 12 && Math.abs(J.moiPos.y - py - 8) < 14) g.globalAlpha = .4; g.drawImage(s, cx - (s.width >> 1), py + 16 - s.height + (s.height > 24 || q === 10 || s.width === 18 ? 1 : 0)); g.globalAlpha = 1; } });
  }
  // Peint d'avance, un bloc par image, ce qui va entrer à l'écran
  function avance(m, bt) { const a = Math.floor(camX / bt) - 1, b = Math.floor(camY / bt) - 1, c = Math.floor((camX + L) / bt) + 1, d = Math.floor((camY + H) / bt) + 1; for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) if ((x === a || x === c || y === b || y === d) && !blocs.has(m + ':' + x + ':' + y)) { bloc(m, x, y); return; } }
  function texte(txt, x, y, px, c, larg) {
    h.font = `800 ${Math.round(px * 1.08 * dpr)}px Alegreya, sans-serif`; h.textAlign = 'center'; h.lineJoin = 'round'; h.lineWidth = 4 * dpr; h.strokeStyle = 'rgba(28,36,48,.9)'; h.strokeText(txt, x, y, larg); h.fillStyle = c; h.fillText(txt, x, y, larg);
  }
  function dessus(dt) {
    h.clearRect(0, 0, sur.width, sur.height); if (J.titre) return; const X = x => (x - camX) * zoom, Y = y => (y - camY) * zoom, p = J.moiPos;
    if (V.surf(p.m)) { for (const n of V.PNJ) if (n.m === p.m) { if (Math.hypot(n.x * T - p.x, n.y * T - p.y) < 90) texte(n.nom, X(n.x * T), Y(n.y * T - 21), 14, '#ffe08a'); const q = V.signe(J.atlas.hist, n.id); if (q) texte(q, X(n.x * T), Y(n.y * T - 33 + Math.sin(horloge * 4) * 2), 26, q === '!' ? '#ffd34d' : '#8fe3ff'); } for (const q of V.portes(p.m)) if (Math.hypot(q.x * T - p.x, q.y * T - p.y) < 170) { const [a, b] = V.devant(q, 2, 0); texte(V.nomCarte(q.vers), Math.max(100 * dpr, Math.min(sur.width - 100 * dpr, X((a + .5) * T))), Y(b * T - 34), 15, J.atlas.vus.includes(q.vers) ? '#bfe3ff' : '#ffe08a', sur.width * .9); }
      for (const v of J.villages.values()) if (v.m === p.m) { const x = X((v.x + 1.5) * T), y = Y(v.y * T - 28); if (x > -100 && x < sur.width + 100 && y > 0 && y < sur.height) { texte(v.nom, x, y, 15, '#fff'); if (v.guilde) texte(v.guilde.nom, x, y + 15 * dpr, 12, V.FACTIONS[v.guilde.fac].col); } } }
    if (V.chez(p.m) && J.vil) texte('Charme ' + (J.vil.charme || 0), X((V.PIECE.x + 6.5) * T), Y((V.PIECE.y - .6) * T), 14, '#ffe08a');
    let pres = null, dp = 46; for (const o of passants) { const d = Math.hypot(o.x - p.x, o.y - p.y); if (d < dp) { dp = d; pres = o; } } if (pres) texte(pres.h.nom, X(pres.x), Y(pres.y - 21), 13, '#ffe08a');
    // Niveau des monstres : vert s'il est facile, blanc s'il est à ta mesure, orange puis rouge s'il est dangereux
    if (J.moi) { const moi = V.nivXp(J.moi.xp); for (const e of J.ents.values()) { const s = V.MONSTRES[e.k], n = J.nivs.get(e.id); if (!s || !n || !s.deg || s.doux || e.st === 5 || s.cache && !e.st) continue; const f = S[e.k], d = n - moi, grand = s.geant || s.chef; if (!grand && Math.hypot(e.x - p.x, e.y - p.y) > 150) continue; texte((grand ? 'Niveau ' : 'Niv. ') + n, X(e.x), Y(e.y - (f ? f.length === 4 ? 22 : f[1][0].height : 16) - (s.vole ? 10 : 4)), grand ? 16 : 11, d > 8 ? '#ff7a6a' : d > 3 ? '#ffb765' : d < -5 ? '#a5f0a0' : '#fff'); } }
    for (const e of J.ents.values()) if (e.k === 'c') { const q = J.qui.get(e.id); if (q && Math.hypot(e.x - p.x, e.y - p.y) < 70) texte(q.nom, X(e.x), Y(e.y - 21), 13, '#c9f0a8'); }
    for (const e of J.ents.values()) if (e.k === 'j') {
      const q = J.qui.get(e.id); if (!q) continue; const ami = J.eq.some(o => o.id === e.id); texte((q.titre > 1 ? V.TITRES[q.titre][0] + ' ' : '') + q.nom + (q.niv ? ' · ' + q.niv : ''), X(e.x), Y(e.y - 21), 14, ami ? '#a5f0a0' : '#bfe3ff');
      if (q.grp && Math.hypot(e.x - p.x, e.y - p.y) < 70) texte(q.grp, X(e.x), Y(e.y - 21) + 14 * dpr, 11, q.fac ? V.FACTIONS[q.fac].col : '#dfe8f0'); if (e.st === 2 && ami) texte('À terre', X(e.x), Y(e.y - 30), 16, '#ff9a8a');
    }
    for (const [id, b] of J.bulles) { if (horloge - b.t > 5) { J.bulles.delete(id); continue; } const e = id === J.id ? p : J.ents.get(id); if (e) texte(b.txt, Math.max(90 * dpr, Math.min(sur.width - 90 * dpr, X(e.x))), Y(e.y - 30), 16, '#fff', sur.width * .9); }
    for (const f of flot) texte(f.txt, X(f.x), Y(f.y - f.t * 16), f.z || 15, f.c);
    if (J.vil && J.vil.m === p.m && J.vil.besoins) { const b = Object.entries(J.vil.besoins).filter(([, n]) => n < 40).map(([k]) => k); if (b.length) { let i = 0; for (const q of J.esp.bats.values()) if (q.v === J.vil.id && q.t === 'maison') { const f = (horloge * .25 + i++ * .37) % 1; if (f > .45) continue; const k = b[(i + Math.floor(horloge * .25 + i * .37)) % b.length], x = X((q.x + 1) * T), y = Y(q.y * T - 26 - (q.n || 1) * 8), z = 15 * dpr; h.fillStyle = 'rgba(255,255,255,.94)'; h.beginPath(); h.arc(x, y, z, 0, TAU); h.fill(); h.imageSmoothingEnabled = false; h.drawImage(V.icones[k], x - z * .72, y - z * .72, z * 1.44, z * 1.44); } } }
    if (J.peche && J.peche.e === 2) texte('!', X(p.x), Y(p.y - 24), 34, '#ffd34d');
    const c = V.objectif(); if (c && V.guideBut && V.guideBut()) { const u = dpr * 1.6, a = X(c[0]), b = Y(c[1] - 24 + Math.sin(horloge * 6) * 3); h.fillStyle = '#1c2430'; h.beginPath(); h.moveTo(a - 11 * u, b - 13 * u); h.lineTo(a + 11 * u, b - 13 * u); h.lineTo(a, b + 3 * u); h.fill(); h.fillStyle = '#ffd34d'; h.beginPath(); h.moveTo(a - 8 * u, b - 11 * u); h.lineTo(a + 8 * u, b - 11 * u); h.lineTo(a, b); h.fill(); } if (c) { const dx = X(c[0]) - sur.width / 2, dy = Y(c[1]) - sur.height / 2, r = Math.min(sur.width, sur.height) * .33; if (Math.hypot(dx, dy) > r) { const a = Math.atan2(dy, dx); h.save(); h.translate(sur.width / 2 + Math.cos(a) * r, sur.height / 2 + Math.sin(a) * r); h.rotate(a); h.scale(dpr, dpr); h.beginPath(); h.moveTo(13, 0); h.lineTo(-7, -10); h.lineTo(-2, 0); h.lineTo(-7, 10); h.closePath(); h.lineWidth = 4; h.strokeStyle = '#1c2430'; h.stroke(); h.fillStyle = '#ffd34d'; h.fill(); h.restore(); } else if (J.moi.quete === 0 && !J.suivi) texte('▼', X(c[0]), Y(c[1] - 34 + Math.sin(horloge * 5) * 2), 18, '#ffd34d'); }
  }
  // Une pierre de mémoire pas encore lue se fait entendre à l'arrivée sur sa carte
  const murmure = m => { const n = V.pageDe(m); if (n < 0 || J.atlas.trouv.includes('page' + n)) return; const [, x, y] = V.PAGES[n], a = Math.atan2(y - J.moiPos.y / T, x - J.moiPos.x / T), d = ['l’est', 'le sud-est', 'le sud', 'le sud-ouest', 'l’ouest', 'le nord-ouest', 'le nord', 'le nord-est'][Math.round(a / Math.PI * 4 + 8) & 7]; setTimeout(() => { if (J.moiPos.m === m) V.ui.info('Une pierre de mémoire murmure vers ' + d + '.', true); }, 2800); };
  V.suivre = id => { J.suivi = id; V.ecrire('valombre-suivi', id || ''); };
  const versCarte = M => { const [a, b] = V.region(J.moiPos.m), [c, d] = V.region(M), e = V.portes(J.moiPos.m).find(o => o.c === (Math.abs(c - a) >= Math.abs(d - b) ? (c > a ? 'e' : 'o') : d > b ? 's' : 'n')); return e ? [(e.x + .5) * T, (e.y + .5) * T] : null; };
  // En arrivant quelque part : ce que la carte cache
  V.accueilCarte = m => { if (V.sombre(m)) { const n = V.souvenirsLus(J.atlas.trouv, m - 2000); setTimeout(() => { if (J.moiPos.m === m) V.ui.info(n < 3 ? 'Trois souvenirs brillent quelque part ici. Tu en as ' + n + '.' : 'Tous les souvenirs sont réunis. Touche la faille.', true); }, 2400); } else if (V.REFLETS[m] && !(J.moi && J.moi.ref.includes(m))) setTimeout(() => { if (J.moiPos.m === m) V.ui.info('L’air tremble. Une faille s’ouvre sur cette carte.', true); }, 4200); };
  const enCase = (x, y) => [(x + .5) * T, (y + .5) * T], versLieu = (M, x, y) => M === J.moiPos.m ? enCase(x, y) : V.surf(J.moiPos.m) && !V.sombre(J.moiPos.m) ? versCarte(M) : null;
  V.geantVu = k => { const g = J.geants && J.geants[k], e = V.geantEn(k, J.t); return g && g[0] === e.n ? { m: g[1], x: g[2], y: g[3], mort: g[4], reste: e.reste } : { m: e.m, reste: e.reste }; };
  function butIdee() {
    const m = J.moiPos.m, s = String(J.suivi || ''); if (V.epreuve(m)) { const E = J.epr; if (!E || E.m !== m) return null; if (E.f) return enCase(22, V.sorteSalle(m) === 'chef' ? 17 : 15); const lune = V.sorteSalle(m) === 'lune', q = E.d.find(o => lune ? o[2] : !o[2]); return q ? enCase(22 + q[0], 22 + q[1]) : null; } if (V.chez(m)) return enCase(V.PIECE.x + 6, V.PIECE.y + V.PIECE.h); if (V.tour(m)) return J.moi.drap['g' + m] ? enCase(22, V.etageDe(m) % 5 ? 14 : 16) : null;
    if (V.sombre(m)) { const f = V.REFLETS[m - 2000].f, l = V.lieux(m).filter(vive).filter(q => q.vue === 'souvenir').sort((a, b) => Math.hypot(a.x * T - J.moiPos.x, a.y * T - J.moiPos.y) - Math.hypot(b.x * T - J.moiPos.x, b.y * T - J.moiPos.y))[0]; return l ? enCase(l.x, l.y) : enCase(...f); }
    if (s.startsWith('ge:') && V.GEANTS[s.slice(3)]) { const g = V.geantVu(s.slice(3)); return g.x ? versLieu(g.m, g.x, g.y) : versLieu(g.m, ...V.borne(g.m)); } if (s.startsWith('rf:') && V.REFLETS[s.slice(3)]) return versLieu(+s.slice(3), ...V.REFLETS[s.slice(3)].f);
    const sg = V.butSeigneur(s); if (sg) return versLieu(sg.m, ...V.nidEn(sg.m));
    if (s.startsWith('ca:')) { const c = +s.slice(3); return c !== m && V.surf(m) && !V.sombre(m) ? versCarte(c) : null; }
    if (s.startsWith('pnj:')) { const n = V.PNJ.find(q => q.id === s.slice(4)); if (n) return n.m === m ? [n.x * T, n.y * T] : V.surf(m) ? versCarte(n.m) : null; }
  }
  V.objectif = function () {
    if (!J.moi) return null; const bi = butIdee(); if (bi !== undefined) return bi; if (/^r:/.test(J.suivi) && V.surf(J.moiPos.m)) { const r = V.RECITS[J.suivi.slice(2)], n = r && J.atlas.hist[J.suivi.slice(2)] === undefined && V.PNJ.find(o => o.id === r.de); if (n) return n.m === J.moiPos.m ? [n.x * T, n.y * T] : versCarte(n.m); } const gb = V.guideBut && V.guideBut(); if (gb) return gb; const sv = J.suivi && V.etape(J.atlas.hist, J.suivi);
    if (sv && V.surf(J.moiPos.m)) {
      const n = sv.pnj && V.PNJ.find(o => o.id === sv.pnj), l = sv.t === 'trouver' && sv.l.find(o => !J.atlas.trouv.includes(o)), pt = l && V.POINTS[l], M = n ? n.m : pt ? pt[0] : V.RECITS[J.suivi].m;
      if (M !== J.moiPos.m) return versCarte(M);
      if (n) return [n.x * T, n.y * T]; if (!pt) return null; if (pt[3] === 'brasier') return [(pt[1] + .5) * T, (pt[2] + .5) * T];
      const x = pt[1] + (V.hash(pt[1], pt[2], 90) - .5) * 14, y = pt[2] + (V.hash(pt[1], pt[2], 91) - .5) * 14; return Math.hypot(x - J.moiPos.x / T, y - J.moiPos.y / T) < 14 ? null : [x * T, y * T];   // on approche, puis on cherche
    }
    if (J.suivi === 'av' && J.moi.av && J.moi.av.cours) { const c = J.moi.av.cours, n = c.t === 'lettre' && V.PNJ.find(o => o.id === c.pnj); if (!V.surf(J.moiPos.m)) return null; if (n) return n.m === J.moiPos.m ? [n.x * T, n.y * T] : versCarte(n.m); if (c.x) return c.m === J.moiPos.m ? [(c.x + .5) * T, (c.y + .5) * T] : versCarte(c.m); return null; }
    const q = J.moi.quete, m = J.moiPos.m, d = J.moi.drap, S = V.SALLES, s = n => [(S[n].cx + .5) * T, (S[n].cy + .5) * T];
    if (m === 1) return q > 8 ? [(S.entree.cx + .5) * T, (S.entree.y + 9) * T] : s(!J.moi.eq.arc ? 'arc' : !d.oeil ? 'centre' : !d.cle ? 'cle' : 'gardien');
    if (m > 1000) { const z = V.salles(m), o = V.DONJONS[m].objet, c = n => [(z[n].cx + .5) * T, (z[n].cy + .5) * T]; return d['b' + m] ? [(z.gardien.cx + .5) * T, (z.gardien.y - .5) * T] : c(!d[o] ? 'objet' : !d['g' + m] ? 'leviers' : !d['k' + m] ? 'cle' : 'gardien'); }
    if (J.guerre && V.surf(m) && (J.suivi === 'corbeau' || String(J.suivi).startsWith('g:'))) {
      const c = J.guerre.corb, M = J.suivi === 'corbeau' ? c && c.m : +J.suivi.slice(2); if (!M && M !== 0) return null; if (M !== m) return versCarte(M);
      const f = J.suivi === 'corbeau' ? null : V.fort(M), [a, b] = f ? [f.x, f.y] : V.nidEn(M); return [(a + .5) * T, (b + .5) * T];
    }
    if (V.DONJONS[J.suivi] && V.surf(m)) { const e = V.entree(J.suivi); return e.m === m ? [(e.x + .5) * T, (e.y + 1) * T] : versCarte(e.m); }
    if (m) return null; if (q === 0) return [V.PNJ[0].x * T, V.PNJ[0].y * T]; if (q === 6 && J.avoir('lingot') >= 5) return [121 * T, 151 * T]; if (q === 7 || q === 8) return [128.5 * T, 68 * T]; return null;
  };
  // Ce que je peux dépenser : ma part du jour dans la réserve, ou toute la réserve pour bâtir le village
  J.avoir = r => { const v = J.vil, d = v && v.dispo ? v.dispo[r] : 0; return Math.floor(J.moi.res[r] || 0) + (v ? Math.min(Math.floor(v.stock[r] || 0), d < 0 ? Infinity : d) : 0); };
  J.avoirC = r => Math.floor(J.moi.res[r] || 0) + (J.vil ? Math.floor(J.vil.stock[r] || 0) : 0);
  // Toucher un joueur pour ouvrir sa fiche
  V.toucherJoueur = (cx, cy) => { const x = cx * dpr / zoom + camX, y = cy * dpr / zoom + camY; let c = null, d = 20; for (const e of J.ents.values()) if (e.k === 'j') { const q = Math.hypot(e.x - x, e.y - 8 - y); if (q < d) { d = q; c = e; } } if (c && J.qui.has(c.id)) V.ui.joueur(c.id); };

  // ---- Boucle ----
  let avant = 0, saut = false, icA = '', mmA = '', nImages = 0, tImages = 0;
  // Si l'appareil peine à suivre, on dessine un peu moins fin
  const mesurer = d => { if (peine || !V.effets || J.titre || d > .25) return; tImages += d; if (++nImages < 150) return; if (tImages / nImages > .024) { peine = true; taille(); } nImages = tImages = 0; };
  function boucle(t) {
    requestAnimationFrame(boucle); if (!V.effets && (saut = !saut)) return; let dt = Math.min(.05, (t - avant) / 1000 || 0); mesurer((t - avant) / 1000 || 0); avant = t; if (!J.esp) return; horloge += dt; J.horloge = horloge;
    if (J.titre) { J.t = 120; J.moiPos.m = 0; J.moiPos.x = (V.CITE.x + 1 + Math.sin(horloge * .07) * 9) * T; J.moiPos.y = (V.CITE.y + 2 + Math.cos(horloge * .05) * 6) * T; }
    else { if (J.net) J.net.tic(dt); if (J.moi) avancer(dt); inv -= dt; }
    const reel = dt; if (fige > 0) { fige -= dt; dt *= .12; } for (const l of [zones, ondes]) for (let i = l.length; i--;) if ((l[i].t += dt) > (l[i].d || .35)) l.splice(i, 1); for (const [k, w] of roule) if ((w.t += reel) > .24) roule.delete(k);
    for (const [k, w] of swings) if ((w.t += dt) > .24) swings.delete(k); for (const M of [chocs, secoues]) for (const [k, v] of M) v - dt < 0 ? M.delete(k) : M.set(k, v - dt);
    for (let i = part.length; i--;) { const q = part[i]; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.g ?? 90) * dt; if ((q.t -= dt) < 0) part.splice(i, 1); } for (let i = flot.length; i--;) if ((flot[i].t += dt) > 1.1) flot.splice(i, 1); for (let i = eclats.length; i--;) if ((eclats[i].t += dt) > .35) eclats.splice(i, 1); for (let i = traits.length; i--;) if ((traits[i].t -= dt) < 0) traits.splice(i, 1);
    dessiner(dt); dessus(dt); if (!J.titre) approche();
    if (J.moi && !J.titre) { const mm = V.modeMonture(); if (mm !== mmA) { mmA = mm; $('bM').hidden = !mm; if (mm) { $('icM').src = V.url[mm]; $('bM').setAttribute('aria-label', mm === 'ancre' ? 'Bateau' : 'Monter en selle'); } } const ic = J.meuble || J.plan ? 'main' : J.horsBloc === 0 ? 'casser' : J.horsBloc ? 'bloc' : J.pose ? 'main' : cible().ic; if (ic !== icA) { icA = ic; $('icA').src = V.url[ic]; } V.ui.tic(reel); }
  }
  // Prépare en douce la carte derrière la porte la plus proche, puis le sous-sol : le passage est immédiat
  function approche() {
    const p = J.moiPos; if (V.interieur(p.m) || V.sombre(p.m)) return; let c = -1, d = 48; for (const q of V.portes(p.m)) { const e = Math.hypot(q.x - p.x / T, q.y - p.y / T); if (e < d) { d = e; c = q.vers; } }
    if (c < 0 || V.preparer(J.esp.seed, c)) V.preparer(J.esp.seed, V.jumelle(p.m));
  }
  addEventListener('resize', taille); taille(); requestAnimationFrame(boucle);
  const garder = () => { if (J.net && !J.titre) { J.net.sauver(); garderBrume(); } };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { garder(); V.pauseSon(); aTenu = false; } else { V.reveillerSon(); if (J.net && J.net.reprendre && !J.titre) J.net.reprendre(); } }); addEventListener('pagehide', garder); setInterval(garder, 15000);
})(globalThis.V);
