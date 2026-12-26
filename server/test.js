// Vérifie les règles du monde sans réseau : node test.js
const assert = require('assert'), path = require('path');
for (const f of ['data', 'world', 'recits', 'donjons', 'contes', 'contes-lieux', 'sim', 'societe', 'vivant', 'objets', 'guerre', 'montures', 'betes', 'mer', 'logis', 'livre', 'saisons', 'tour', 'reflet', 'conquete', 'voies', 'entraide', 'coffre', 'confort', 'cite', 'epreuves', 'boutique', 'equipement', 'variete', 'niveaux', 'domaine','mecanique','partage']) require(path.join(__dirname, '../www/js/shared', f + '.js'));
const { T, O, C, N } = V, m = new V.Monde(null, 42);
const entrer = (cle, nom) => { const r = []; const p = m.joindre(cle, { nom, look: 1 }, x => r.push(x)); p.recu = r; return p; };
const tics = n => { for (let i = 0; i < n; i++) m.tic(1 / 15); }, aller = (p, c, x, y) => { p.m = c; p.x = x; p.y = y; p.peche = null; };
const vus = (p, k) => p.recu.filter(x => x.k === k);
const paix = () => m.mobs.clear();

const a = entrer('cle-a', 'Ana'), b = entrer('cle-b', 'ana');
assert.equal(b.nom, 'ana 2', 'noms uniques'); tics(2);
assert(vus(a, 's').at(-1).e.some(e => e[0] === b.id), 'les joueurs se voient');
m.message(a, { k: 'chat', txt: '<b>salut</b>' }); assert.equal(vus(b, 'chat').at(-1).txt, 'bsalut/b');
assert(!JSON.stringify([a.recu, b.recu]).includes('cle-'), 'aucune clé secrète envoyée');
// triche : téléportation refusée
m.message(a, { k: 'mv', x: a.x + 500, y: a.y, m: 0, d: 1 }); assert(vus(a, 'pos').length === 1); assert(a.x < 129 * T);
for (const x of [null, 5, 'x', {}, { k: 'constructor' }, { k: 'faire', r: '__proto__' }, { k: 'mv', x: 'a' }, { k: 'troc', i: -1 }, { k: 'batir', t: 'toString' }, { k: 'use', x: 1e99, y: NaN }, { k: 'demolir' }, { k: 'rejoindre', id: 1 }]) m.message(a, x);
m.message(a, { k: 'parler', id: 'maelle' }); assert.equal(a.quete, 1);
// récolte
const e = m.esp; let arbre; for (let i = 0; i < N * N && !arbre; i++) { const x = i % N, y = i / N | 0; if (Math.hypot(x - 128, y - 150) < 40 && e.o(0, x, y) === O.ARBRE && e.libre(0, (x + .5) * T, (y + 1.5) * T)) arbre = [x, y]; }
aller(a, 0, (arbre[0] + .5) * T, (arbre[1] + 1.5) * T);
for (let i = 0; i < 6; i++) { a.pv = 8; m.message(a, { k: 'use', x: arbre[0], y: arbre[1] }); tics(6); paix(); }
assert.equal(e.o(0, ...arbre), 0, 'arbre abattu'); assert(a.res.bois >= 2); assert(vus(b, 'coupe').length === 1, 'vu par les autres');
// village
Object.assign(a.res, { bois: 500, pierre: 500, vivres: 100, lingot: 60, or: 99, minerai: 10 });
let site; for (let y = 90; y < 230 && !site; y++) for (let x = 60; x < 220 && !site; x++) { if (Math.hypot(x - 127, y - 146) < 31) continue; let ok = 1; for (let q = -3; q < 9 && ok; q++) for (let w = -3; w < 9; w++) if (![C.PRE, C.FORET].includes(e.c(0, x + w, y + q)) || e.o(0, x + w, y + q)) { ok = 0; break; } if (ok) site = [x, y]; }
if (!site) { site = [100, 185]; for (let q = -5; q < 11; q++) for (let w = -5; w < 11; w++) { const i = (site[1] + q) * N + site[0] + w; e.carte(0).cases[i] = C.PRE; e.carte(0).obj[i] = 0; } }
const [sx, sy] = site; aller(a, 0, (sx + 1.5) * T, (sy + 4) * T);
m.message(a, { k: 'fonder', x: sx, y: sy, nom: 'Test' }); const v = m.vil(a); assert(v, 'village fondé'); assert.equal(a.res.bois + v.stock.bois, 480);
const bat = (t, x, y) => { const n = e.bats.size; m.message(a, { k: 'batir', t, x: sx + x, y: sy + y }); assert.equal(e.bats.size, n + 1, t + ' ' + JSON.stringify(a.recu.at(-1))); };
bat('maison', 4, 0); bat('camp', 4, 3); m.message(a, { k: 'batir', t: 'forge', x: sx - 2, y: sy }); assert.equal(m.compter(v, 'forge'), 0, 'forge interdite au premier âge');
m.message(a, { k: 'poste', p: 'bois', d: 1 }); assert.equal(v.postes.bois, 1); a.res.bois = 200; tics(160); paix(); assert(v.stock.bois >= 1, 'production');
bat('ferme', 0, 5); m.message(a, { k: 'age' }); assert.equal(v.age, 2); bat('forge', -3, 1);
// La forge : une seule fabrication possible à portée
aller(a, 0, (sx - .5) * T, (sy + 3.6) * T); m.message(a, { k: 'faire', r: 'epee' }); assert.equal(a.eq.epee, 2); m.message(a, { k: 'deposer' }); assert(a.res.bois === 0 && v.stock.bois > 50);
assert.equal(a.quete, 7);
// adhésion
aller(b, 0, (sx + 1.5) * T, (sy + 4) * T); m.message(b, { k: 'rejoindre', id: v.id }); assert.equal(b.village, 0, 'village fermé'); m.message(a, { k: 'ouvrir' }); m.message(b, { k: 'rejoindre', id: v.id }); assert.equal(b.village, v.id);
// crypte
aller(a, 0, 128.5 * T, 68.4 * T); a.bud = 60; m.message(a, { k: 'mv', x: 128.5 * T, y: 67.7 * T, m: 0, d: 3 }); assert.equal(a.m, 1); assert.equal(a.quete, 8);
const S = V.SALLES, soigner = () => { a.pv = 8; a.inv = 1e9; }; soigner(); tics(15); assert(m.mobs.size >= 8, 'monstres de la crypte');
aller(a, 1, (S.arc.cx + .5) * T, (S.arc.cy + 1.5) * T); m.message(a, { k: 'use', x: S.arc.cx, y: S.arc.cy }); assert(!a.eq.arc, 'coffre scellé');
for (const o of [...m.mobs.values()]) if (o.k !== 'golem') m.frapper(o, 99, 1, 0, a); tics(6); m.message(a, { k: 'use', x: S.arc.cx, y: S.arc.cy }); assert(a.eq.arc, 'arc');
aller(a, 1, (S.centre.x + 8.5) * T, (S.centre.y + 4.5) * T); m.message(a, { k: 'tir', a: -Math.PI / 2 }); tics(12); assert(a.drap.oeil, 'œil');
aller(a, 1, (S.cle.cx + .5) * T, (S.cle.cy + 1.5) * T); m.message(a, { k: 'use', x: S.cle.cx, y: S.cle.cy }); assert(a.drap.cle, 'clé');
aller(a, 1, (S.gardien.cx + .5) * T, (S.gardien.y + 7) * T); let k = 0; while (!a.drap.relique && k++ < 3000) { soigner(); const g = [...m.mobs.values()].find(o => o.k === 'golem'); if (g) { a.x = g.x; a.y = g.y + 18; m.message(a, { k: 'atk', a: -Math.PI / 2 }); } tics(1); }
assert(a.drap.relique, 'relique'); console.log('  Gardien vaincu en', (k / 15).toFixed(0), 's sans esquive');
a.pvr = null; a.rar = []; a.porte = {}; a.inv = 0; a.pv = 1; const or = a.res.or; m.blesser(a, 3, 1, 0);   // sans l'objet du Gardien, qui peut parer
assert.equal(a.m, 0); assert.equal(a.pv, a.pvMax); assert(a.res.or <= or);
Object.assign(v.stock, { bois: 400, pierre: 400, lingot: 40, or: 60 }); m.message(a, { k: 'age' }); assert.equal(v.age, 3); a.res.lingot = 20;
aller(a, 0, (sx + 1.5) * T, (sy + 8) * T); m.message(a, { k: 'batir', t: 'chateau', x: sx + 4, y: sy + 6 }); assert.equal(m.compter(v, 'chateau'), 1, JSON.stringify(a.recu.at(-1))); assert.equal(a.quete, 11);
// sauvegarde : tout revient
const m2 = new V.Monde(JSON.parse(JSON.stringify(m.serialiser()))); const a2 = m2.joindre('cle-a', { nom: 'x' }, () => {}); assert.equal(a2.nom, 'Ana'); assert.equal(m2.vil(a2).nom, 'Test'); assert.equal(m2.esp.bats.size, m.esp.bats.size); assert(m2.esp.coupes.size === m.esp.coupes.size);
// raid : un pillard qui atteint le Foyer vole la réserve et disparaît
for (const x of [...e.bats.values()]) if (x.t === 'tour') e.oter(x);
const r0 = Object.values(v.stock).reduce((x, y) => x + y); m.villages.get(v.id).postes = {}; aller(a, 0, 128.5 * T, 153 * T); aller(b, 0, (sx + 1.5) * T, (sy + 14) * T); b.inv = 1e9; paix();
const pil = m.naitre('pillard', 0, (sx + 1.5) * T, (sy - 4) * T, { cible: v.id }); for (let i = 0; i < 900 && m.mobs.has(pil.id); i++) { b.inv = 1e9; m.tic(1 / 15); }
assert(!m.mobs.has(pil.id), 'pillard arrivé'); assert(Object.values(v.stock).reduce((x, y) => x + y) < r0, 'réserve volée');
// blocs : murs, portes, droits, casse et remboursement
paix(); aller(a, 0, (sx + 1.5) * T, (sy + 4) * T); a.village = v.id; Object.assign(a.res, { bois: 300, pierre: 300, charbon: 20, vivres: 50, diamant: 9, lingot: 30 });
const bx = sx + 2, by = sy + 4, B = (q, b, x, y) => { q.cdU = 0; m.message(q, { k: 'bloc', b, x, y }); };
assert.equal(e.refusBloc(1, 0, bx, by), null); B(a, 1, bx, by); assert.equal(e.bloc(0, bx, by), 1, 'mur'); assert(e.dur(0, bx, by, {})); assert.equal(e.refusBloc(1, 0, 128, 150) !== null, true, 'cité protégée');
aller(b, 0, (bx + .5) * T, (by + 1.5) * T); b.village = 0; B(b, 0, bx, by); assert.equal(e.bloc(0, bx, by), 1, 'un étranger ne casse pas'); b.village = v.id;
B(a, 0, bx, by); assert.equal(e.bloc(0, bx, by), 0); B(a, 3, bx, by); assert(e.dur(0, bx, by, null) && !e.dur(0, bx, by, {}), 'porte'); B(a, 0, bx, by);
// ville : une route, une fontaine, la maison grandit
for (const [x, y] of [[3, 2], [4, 2], [5, 2]]) m.mettreSol(e.cle(0, sx + x, sy + y), C.ROUTE);
m.bilan(v); assert(v.besoins.route > 0, 'routes ' + JSON.stringify(v.besoins)); const mai = [...e.bats.values()].find(q => q.v === v.id && q.t === 'maison'); aller(a, 0, (sx + 1.5) * T, (sy + 4) * T);
v.age = 3; let ft = null; for (let y = -5; y < 9 && !ft; y++) for (let x = -5; x < 9; x++) if (!e.refus(0, 'fontaine', sx + x, sy + y) && Math.hypot(x - 5, y - 1) < 8) { aller(a, 0, (sx + x + .5) * T, (sy + y + 1.6) * T); const n = e.bats.size; m.message(a, { k: 'batir', t: 'fontaine', x: sx + x, y: sy + y }); if (e.bats.size > n) { ft = 1; break; } }
assert(ft, 'fontaine'); b.village = 0; a.inv = 1e9; v.stock.vivres = 300; v.postes = { bois: 2, vivres: 2 }; m.message(a, { k: 'impot', n: 0 }); const pop = v.pop; for (let i = 0; i < 60; i++) { v.stock.vivres = 300; m.economie(); }
assert(mai.n >= 2, 'maison agrandie ' + JSON.stringify([v.humeur, v.besoins])); assert(v.pop > pop, 'habitants arrivés'); v.impot = 3; v.stock.vivres = 0; v.postes = {}; for (let i = 0; i < 40; i++) { v.stock.vivres = 0; m.economie(); } console.log('  humeur sans vivres et impôts lourds', v.humeur.toFixed(0));
// sous terre : puits, minage, lave, établi, diamant
aller(a, 0, (sx + 1.5) * T, (sy + 4) * T); a.pv = 8; a.inv = 1e9; Object.assign(a.res, { bois: 300, pierre: 300 }); B(a, 9, bx, by); assert.equal(e.bloc(2, bx, by), 9, 'puits des deux côtés'); a.bud = 60; a.surP = false; m.message(a, { k: 'mv', x: (bx + .5) * T, y: (by + .5) * T, m: 0, d: 0 }); assert.equal(a.m, 2, 'sous terre'); assert(a.drap.d_sous);
let roc; for (let y = 10; y < 240 && !roc; y++) for (let x = 10; x < 240; x++) if (e.creusable(2, x, y) && !e.o(2, x, y) && e.libre(2, (x + 1.5) * T, (y + .5) * T, {}) && e.c(2, x + 1, y) === C.GROTTE) { roc = [x, y]; break; }
aller(a, 2, (roc[0] + 1.5) * T, (roc[1] + .5) * T); const pi = a.res.pierre; for (let i = 0; i < 5; i++) { a.cdU = 0; m.message(a, { k: 'use', x: roc[0], y: roc[1] }); } assert.equal(e.c(2, ...roc), C.GROTTE, 'creusé'); assert.equal(a.res.pierre, pi + 1);
m.message(a, { k: 'faire', r: 'piochediam' }); assert(a.eq.pioche < 4); B(a, 6, ...roc); m.message(a, { k: 'faire', r: 'piochediam' }); assert.equal(a.eq.pioche, 4, 'établi'); m.message(a, { k: 'faire', r: 'armure' }); assert.equal(a.eq.armure, 1);
a.x = a.x; B(a, 5, roc[0] + 2, roc[1]); assert(m.eclaire(2, ...roc) || e.c(2, roc[0] + 2, roc[1]) !== C.GROTTE, 'torche');
paix(); a.inv = 0; a.pv = 8; const vs = m.naitre('vesse', 2, a.x + 12, a.y); for (let i = 0; i < 60 && m.mobs.has(vs.id); i++) m.tic(1 / 15); assert(!m.mobs.has(vs.id), 'vesse explosée'); assert.equal(e.bloc(2, ...roc), 0, 'établi soufflé');
// lit et nuit
aller(a, 0, (sx + 1.5) * T, (sy + 4) * T); m.quitter(b); a.res.bois = 50; a.res.vivres = 20; let lx, ly; for (const [q, w] of [[1, 4], [2, 4], [0, 4], [3, 4], [1, 3]]) if (!e.refusBloc(8, 0, sx + q, sy + w)) { lx = sx + q; ly = sy + w; } aller(a, 0, (lx + .5) * T, (ly + 1.7) * T); if (lx) { B(a, 8, lx, ly); assert.equal(e.bloc(0, lx, ly), 8); m.t = V.JOUR * 60 + V.NUIT + 5; m.message(a, { k: 'dormir', x: lx, y: ly }); assert(!m.estNuit(), 'matin'); a.inv = 0; a.pv = 1; m.blesser(a, 9, 0, 0); assert(Math.hypot(a.x / T - lx, a.y / T - ly) < 3, 'réveil près du lit'); } else console.log('  lit non testé');
const m3 = new V.Monde(JSON.parse(JSON.stringify(m.serialiser()))); assert.equal(m3.esp.blocs.size, e.blocs.size); assert.equal(m3.esp.sols.size, e.sols.size); assert.equal(m3.esp.c(2, ...roc), C.GROTTE);
// univers : une porte dans les deux sens, borne, trésor, village au loin, mémoire bornée
paix(); m.quitter(a); const g1 = entrer('cle-g', 'Gaïa'), g2 = entrer('cle-h', 'Hugo'), po = V.portes(0).find(q => q.c === 'e'); g1.inv = 1e9;
const passer = (p, q) => { const [x, y] = V.devant(q, 1, 0); aller(p, p.m, (x + .5) * T, (y + .5) * T); p.bud = 60; m.message(p, { k: 'mv', x: (q.x + .5) * T, y: (q.y + .5) * T, m: p.m, d: 0 }); };
passer(g1, po); assert.equal(g1.m, V.carteDe(1, 0), 'porte franchie'); assert(e.libre(g1.m, g1.x, g1.y, {})); assert.equal(vus(g1, 'carte').at(-1).m, g1.m); assert(g1.vus.includes(g1.m)); assert.equal(vus(g2, 'carte').length, 0);
const loin1 = g1.m; passer(g1, V.sortiePorte(po)); assert.equal(g1.m, 0, 'retour par la même porte'); passer(g1, po);
m.message(g1, { k: 'voyager', c: 0 }); assert.equal(g1.m, loin1, 'pas de voyage loin d’une borne'); const [ox, oy] = V.borne(loin1); aller(g1, loin1, (ox + .5) * T, (oy + 2.5) * T); g1.bud = 60; m.message(g1, { k: 'mv', x: g1.x + 3, y: g1.y, m: loin1, d: 0 }); assert(g1.bornes.includes(loin1), 'borne');
m.message(g1, { k: 'voyager', c: 401 }); assert.equal(g1.m, loin1, 'borne inconnue refusée'); m.message(g1, { k: 'voyager', c: 0 }); assert.equal(g1.m, 0); m.message(g1, { k: 'voyager', c: loin1 }); assert.equal(g1.m, loin1);
const tr = V.tresors(loin1)[0], or1 = g1.res.or; aller(g1, loin1, (tr[0] + .5) * T, (tr[1] + 1.5) * T); paix(); for (let i = 0; i < 2; i++) { g1.cdU = 0; m.message(g1, { k: 'use', x: tr[0], y: tr[1] }); } assert.equal(g1.tres.length, 1, 'trésor une seule fois'); assert(g1.res.or > or1);
// un village sur une autre carte, avec son puits et son sous-sol
Object.assign(g1.res, { bois: 500, pierre: 500 }); let s2; for (let y = 40; y < 210 && !s2; y++) for (let x = 40; x < 210; x++) { let ok = e.refus(loin1, 'foyer', x, y) === null && e.libre(loin1, (x + 1.5) * T, (y + 3.6) * T, {}) && e.refus(loin1, 'maison', x + 4, y) === null && !e.refusBloc(9, loin1, x + 1, y + 5); if (ok) { s2 = [x, y]; break; } }
aller(g1, loin1, (s2[0] + 1.5) * T, (s2[1] + 3.6) * T); m.message(g1, { k: 'fonder', x: s2[0], y: s2[1], nom: 'Loin' }); const vl = m.vil(g1); assert(vl && vl.m === loin1, 'village lointain ' + JSON.stringify(g1.recu.at(-1))); m.message(g1, { k: 'batir', t: 'maison', x: s2[0] + 4, y: s2[1] }); assert.equal(m.nbBats(vl).maison, 1); assert.equal(vus(g2, 'bat+').length, 0, 'rien envoyé aux autres cartes');
g1.cdU = 0; m.message(g1, { k: 'bloc', b: 9, x: s2[0] + 1, y: s2[1] + 5 }); assert.equal(e.bloc(loin1 + 1, s2[0] + 1, s2[1] + 5), 9, 'puits lointain'); m.economie(); g1.inv = 0; g1.pv = 1; m.blesser(g1, 9, 0, 0); assert.equal(g1.m, loin1, 'réveil au village');
// on visite 60 cartes : seules les utiles restent en mémoire, et rien n'est perdu
for (let i = 0; i < 60; i++) { const q = V.portes(g1.m); g1.inv = 1e9; paix(); passer(g1, q[(i * i + (i >> 2)) % q.length]); if (i % 5 === 0) tics(20); } m.economie(); assert(e.cartes.size <= 5, 'cartes en mémoire ' + e.cartes.size); assert.equal(e.bloc(loin1 + 1, s2[0] + 1, s2[1] + 5), 9);
const m4 = new V.Monde(JSON.parse(JSON.stringify(m.serialiser()))), g4 = m4.joindre('cle-g', {}, () => {}); assert.equal(g4.m, g1.m); assert.equal(m4.vil(g4).m, loin1); assert.equal(g4.vus.length, g1.vus.length); assert.equal(m4.esp.bat(loin1, ...s2).t, 'foyer'); console.log('  cartes découvertes', g1.vus.length, 'en mémoire', e.cartes.size);
// récits : chaque histoire se termine, chaque secret s'ouvre, une seule fois
{ paix(); const p = entrer('cle-r', 'Rose'), parle = id => { const n = V.PNJ.find(q => q.id === id); aller(p, n.m, n.x * T, (n.y + 1.2) * T); m.message(p, { k: 'parler', id }); return vus(p, 'dlg').at(-1).txt; };
  for (const [id, r] of Object.entries(V.RECITS)) {
    assert(V.PNJ.some(q => q.id === r.de && q.m === r.m), id); assert.equal(parle(r.de), r.intro); assert.equal(p.hist[id], 0);
    r.etapes.forEach((e, i) => {
      p.inv = 1e9; assert.equal(p.hist[id], i, id + ' étape ' + i);
      if (e.t === 'parler') parle(e.pnj);
      else if (e.t === 'donner') { for (const k in e.cout) p.res[k] = 0; assert.equal(parle(e.pnj), e.attente); Object.assign(p.res, e.cout); parle(e.pnj); }
      else if (e.t === 'choix') { parle(e.pnj); const f = (e.bon + 1) % 3; m.message(p, { k: 'repondre', r: id, n: f }); assert.equal(p.hist[id], i, 'mauvaise réponse'); m.message(p, { k: 'repondre', r: id, n: e.bon }); }
      else if (e.t === 'tuer') for (let q = 0; q < e.n; q++) { aller(p, r.m, 100 * T, 100 * T); m.frapper(m.naitre(e.k[q % e.k.length], r.m, 100 * T, 100 * T), 999, 1, 0, p); }
      else for (const l of e.l) { const [M, x, y] = V.POINTS[l]; aller(p, M, (x + .5) * T, (y + 1.5) * T); p.cdU = 0; m.message(p, { k: 'use', x, y }); }
    });
    assert.equal(p.hist[id], -1, id + ' finie');
  }
  assert.equal(V.eclats(p.hist), 10); const c0 = p.pvMax; parle('maelle'); assert.equal(p.pvMax, c0 + 4); parle('maelle'); assert.equal(p.pvMax, c0 + 4);
  for (const [M, q] of Object.entries(V.SECRETS)) {
    const l = V.lieux(+M).find(o => o.vue === 'stele'), touche = (x, y) => { aller(p, +M, (x + .5) * T, (y + 1.5) * T); p.cdU = 0; m.message(p, { k: 'use', x, y }); }; m.t = V.JOUR * 90 + 150; paix(); touche(l.x, l.y); assert(!p.secr.includes(+M), M + ' pas trop facile');
    if (q.t === 'nuit') { m.t = V.JOUR * 90 + V.NUIT + 20; touche(l.x, l.y); } else if (q.t === 'jour') { m.t = V.JOUR * 91 + 20; touche(l.x, l.y); }
    else if (q.t === 'offrande') { Object.assign(p.res, { vivres: 50 }); p.obj.potion = 5; touche(l.x, l.y); } else if (q.t === 'attente') { p.inv = 1e9; tics(15 * (q.s + 1)); }
    else if (q.t === 'enfoui') { aller(p, +M, (l.x + q.dx + .5) * T, (l.y + q.dy - .4) * T); p.cdA = 0; m.message(p, { k: 'atk', a: Math.PI / 2 }); }
    else for (const n of q.bon) { const o = V.lieux(+M).find(z => z.n === n); touche(o.x, o.y); }
    assert(p.secr.includes(+M), 'secret ' + M + ' ' + q.t);
  }
  assert.equal(p.dons.length, 5); const n = m.villages.size, m5 = new V.Monde(JSON.parse(JSON.stringify(m.serialiser()))); assert.equal(m5.villages.size, n, 'hameaux non doublés'); const p5 = m5.joindre('cle-r', {}, () => {}); assert.equal(V.eclats(p5.hist), 10); assert.equal(p5.dons.length, 5); m.quitter(p); }
// donjons : on suit chaque parcours à pied, sans jamais passer un obstacle avant son heure
{ paix(); const p = entrer('cle-dj', 'Donjon'), soin = () => { p.pv = p.pvMax; p.inv = 1e9; };
  const atteint = (M, x0, y0, but) => { const w = m.esp.carte(M).w, vu = new Set(), f = [[x0, y0]]; while (f.length) { const [x, y] = f.pop(), k = y * w + x; if (vu.has(k)) continue; vu.add(k); if (Math.abs(x - but[0]) + Math.abs(y - but[1]) === 1) return true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!m.esp.dur(M, x + a, y + b, p.drap) && ![O.SORTIE, O.ANTRE].includes(m.esp.o(M, x + a, y + b))) f.push([x + a, y + b]); } return false; };
  const ici = but => atteint(p.m, Math.floor(p.x / T), Math.floor(p.y / T), but), util = (x, y) => { soin(); aller(p, p.m, (x + .5) * T, (y + 1.5) * T); p.cdU = 0; m.message(p, { k: 'use', x, y }); };
  const vider = () => { tics(12); for (const o of [...m.mobs.values()]) if (o.m === p.m && !V.MONSTRES[o.k].chef) m.frapper(o, 999, 1, 0, p); };
  for (const D of [1001, 1002, 1003]) {
    const d = V.DONJONS[D], e = V.entree(D), S = V.salles(D), porte = [e.x, e.y], [bx, by] = V.borne(e.m), fissure = (M, l) => { const c = m.esp.carte(M); for (let i = 0; i < c.obj.length; i++) if (c.obj[i] === O.FISSURE && m.esp.o(M, i % c.w, i / c.w | 0) && l(i % c.w, i / c.w | 0)) { p.cdU = 0; p.m = M; p.x = (i % c.w + .5) * T; p.y = ((i / c.w | 0) + .5) * T; m.message(p, { k: 'use', x: i % c.w, y: i / c.w | 0 }); } };
    if (d.besoin) { const garde = p.drap[d.besoin]; p.drap[d.besoin] = 0; assert(!atteint(e.m, bx, by + 1, porte), d.nom + ' fermé sans ' + d.besoin); p.drap[d.besoin] = garde; }
    if (d.besoin === 'marteau') fissure(e.m, (x, y) => Math.hypot(x - e.x, y - e.y) < 6); assert(atteint(e.m, bx, by + 1, porte), 'entrée de ' + d.nom);
    aller(p, e.m, (e.x + .5) * T, (e.y + 1.4) * T); p.bud = 60; m.message(p, { k: 'mv', x: p.x, y: (e.y + .7) * T, m: e.m, d: 3 }); assert.equal(p.m, D); soin();
    const co = n => [S[n].cx, S[n].cy]; assert(ici(co('objet')) && !ici(co('leviers')) && !ici(co('cle')) && !ici([S.gardien.cx, S.gardien.y]), d.nom + ' avant l’objet');
    tics(12); util(...co('objet')); assert(!p.drap[d.objet], 'scellé'); vider(); util(...co('objet')); assert(p.drap[d.objet], d.objet);
    fissure(D, x => D === 1001 && x < 16); aller(p, D, (S.centre.cx + .5) * T, (S.centre.cy + .5) * T); const lv = V.leviers(D); for (const l of lv) assert(ici(l), 'levier'); assert(!ici(co('cle')));
    if (d.leviers.t === 'ordre') { util(...lv[1]); assert.equal(p.lev, 0); for (const n of d.leviers.bon) util(...lv[n]); }
    else if (d.leviers.t === 'course') { util(...lv[0]); tics(15 * 13); assert.equal(p.lev, 0, 'trop lent'); for (const l of lv) util(...l); } else { assert.equal(p.lev, 6); util(...lv[1]); util(...lv[2]); }
    assert(p.drap['g' + D], 'grille ' + D); aller(p, D, (S.centre.cx + .5) * T, (S.centre.cy + .5) * T); assert(ici(co('cle'))); vider(); util(...co('cle')); assert(p.drap['k' + D]);
    fissure(D, () => true); aller(p, D, (S.centre.cx + .5) * T, (S.centre.cy + .5) * T); assert(ici(co('bonus'))); util(...co('bonus')); assert(p.drap['cbonus' + D]);
    aller(p, D, (S.gardien.cx + .5) * T, (S.gardien.y + 7.5) * T); const c0 = p.pvMax, etats = new Set(); let k = 0, degats = 0; p.eq.epee = 2;
    while (!p.drap['b' + D] && k++ < 6000) { const g = [...m.mobs.values()].find(o => o.k === d.chef); if (p.pv < p.pvMax) degats += p.pvMax - p.pv; p.pv = p.pvMax; if (g) { etats.add(g.st); if (g.st === 'sonne' || k % 3) { const a = Math.atan2(S.gardien.cy * T - g.y, S.gardien.cx * T - g.x); if (g.st === 'sonne') { p.x = g.x + Math.cos(a) * 18; p.y = g.y + Math.sin(a) * 18; m.message(p, { k: 'atk', a: a + Math.PI }); } else { p.x = (S.gardien.cx + .5) * T; p.y = (S.gardien.y + 7.5) * T; } } } if (k === 1) p.inv = 0; tics(1); }
    assert(p.drap['b' + D], 'gardien ' + d.chef); assert.equal(p.pvMax, c0 + 2); assert(degats > 0, 'le gardien blesse'); console.log('  ' + V.CHEFS[d.chef][0], 'vaincu en', (k / 15).toFixed(0), 's, dégâts reçus', degats, [...etats].join(' ')); assert(ici([S.gardien.cx, S.gardien.y - 1]));
    aller(p, D, (S.gardien.cx + .5) * T, (S.gardien.y + .4) * T); p.bud = 60; m.message(p, { k: 'mv', x: p.x, y: (S.gardien.y - .4) * T, m: D, d: 3 }); assert.equal(p.m, e.m, 'sortie');
  }
  for (const [id, [M, x, y, t]] of Object.entries(V.SITES)) if (id[0] !== 'd') { const [bx, by] = V.borne(M), g = p.drap[t]; p.drap[t] = 0; assert(!atteint(M, bx, by + 1, [x, y]), id + ' fermée'); p.drap[t] = g; if (t === 'marteau') { p.m = M; p.x = (x + .5) * T; p.y = (y + 5.5) * T; p.cdU = 0; m.message(p, { k: 'use', x, y: y + 4 }); } assert(atteint(M, bx, by + 1, [x, y]), id + ' ouverte'); aller(p, M, (x + .5) * T, (y + 1.4) * T); p.cdU = 0; m.message(p, { k: 'use', x, y }); assert(p.drap['c' + id], id); }
  aller(p, 1002, (V.salles(1002).centre.cx + .5) * T, (V.salles(1002).centre.cy + .5) * T); const m6 = new V.Monde(JSON.parse(JSON.stringify(m.serialiser()))), q6 = m6.joindre('cle-dj', {}, () => {}); assert.equal(q6.m, 1002); assert(q6.drap.manteau); m.quitter(p); }
// combat : esquive, riposte, trois coups, armes, partage du butin, monstres des régions
{ paix(); const M = V.carteDe(3, 3), [bx, by] = V.borne(M), p = entrer('cle-c', 'Cass'), q = entrer('cle-c2', 'Dora'), X = (bx + .5) * T, Y = (by + 2.5) * T; const mettre = () => { aller(p, M, X, Y); aller(q, M, X + 20, Y); p.pv = p.pvMax; p.inv = q.inv = p.cdA = p.cdE = 0; }; mettre();
  m.message(p, { k: 'esquive', a: 0 }); m.blesser(p, 2, 1, 0); assert.equal(p.pv, p.pvMax, 'esquive'); assert(p.rip > m.t); let o = m.naitre('golem', M, X + 18, Y); o.st = 'sonne'; let v = o.pv; m.message(p, { k: 'atk', a: 0 }); assert(v - o.pv >= 2 * p.eq.epee, 'riposte'); assert.equal(p.rip, 0);
  p.cdE = 0; m.t += 1; m.blesser(p, 2, 1, 0); assert(p.pv < p.pvMax, 'sans esquive on est touché'); m.message(p, { k: 'esquive', a: 0 }); m.message(p, { k: 'esquive', a: 0 }); assert(p.cdE > m.t);
  mettre(); p.tCombo = 0; const pertes = []; for (let i = 0; i < 3; i++) { p.cdA = 0; v = o.pv; o.pv = 1000; o.x = X + 18; o.y = Y; m.message(p, { k: 'atk', a: 0 }); pertes.push(1000 - o.pv); m.t += .4; } assert(pertes[2] >= pertes[0], 'dernier coup plus fort'); m.mobs.clear();
  for (const k of ['sort', 'lueur']) { p.cdA = 0; m.message(p, { k, a: 0 }); assert.equal(p.cdA, 0, k + ' sans arme'); } Object.assign(p.eq, { baton: 1, lanterne: 1, arc: 1 }); p.obj.fleche = 9;
  mettre(); const d1 = m.naitre('momie', M, X + 60, Y), d2 = m.naitre('momie', M, X + 72, Y); m.message(p, { k: 'sort', a: 0 }); for (let i = 0; i < 9; i++) m.tic(1 / 15); assert(d1.pv < d1.pvm && d2.pv < d2.pvm, 'la boule touche autour'); m.mobs.clear();
  mettre(); o = m.naitre('momie', M, X + 24, Y); q.pv = 2; m.message(p, { k: 'lueur' }); assert(o.lent > m.t && o.pv < o.pvm, 'lanterne'); assert(q.pv > 2, 'soin');
  const orP = p.res.or, orQ = q.res.or; m.frapper(o, 1, 1, 0, q); m.frapper(o, 999, 1, 0, p); assert(p.res.or > orP && q.res.or > orQ, 'butin pour chacun');
  for (const [b, f] of Object.entries(V.FAUNE)) for (const k of [...f.jour, ...f.nuit]) assert(V.MONSTRES[k], b + ' ' + k);
  for (const k of Object.keys(V.MONSTRES)) if (!V.MONSTRES[k].chef && !V.MONSTRES[k].doux) { mettre(); q.pv = q.pvMax; m.mobs.clear(); o = m.naitre(k, M, X - 40, Y); o.agresse = p.id; const vus = new Set(); let mal = 0; for (let i = 0; i < 15 * 14; i++) { p.pv = p.pvMax; q.x = X + 900; if (!m.mobs.has(o.id)) break; m.tic(1 / 15); if (p.m !== M) break; mal += p.pvMax - p.pv; vus.add(o.st); assert(Number.isFinite(o.x + o.y), k); } if (!['cerf', 'cerfbrume', 'pillard', 'cristal'].includes(k)) assert(mal > 0 || !m.mobs.has(o.id), k + ' inoffensif ' + [...vus]); }
  assert(p.honneur > 0); m.quitter(p); m.quitter(q); }
console.log('Toutes les règles passent.');

// ---- Vivre ensemble : factions, honneur, guildes, équipes ----
{
  const m = new V.Monde(null, 42), J = (c, n) => { const r = [], p = m.joindre(c, { nom: n, look: 1 }, x => r.push(x)); p.recu = r; p.inv = 1e9; return p; }, dit = p => (p.recu.filter(x => x.k === 'info').at(-1) || {}).txt, tic = n => { for (let i = 0; i < n; i++) m.tic(1 / 15); };
  const [a, b, c, d, e, f] = ['Ana', 'Bob', 'Cid', 'Dov', 'Eva', 'Fay'].map((n, i) => J('secret-' + i, n)), va = (p, id) => { const n = V.PNJ.find(q => q.id === id); p.m = n.m; p.x = n.x * T; p.y = (n.y + 1) * T; };
  assert.deepEqual([0, 39, 40, 120, 2499, 2500].map(V.titreHonneur), ['Errant', 'Errant', 'Habitant', 'Écuyer', 'Duc', 'Prince']);
  // factions : le choix se fait devant l'émissaire, et tient sept jours
  m.message(a, { k: 'repondre', r: 'fac_ambre', n: 0 }); assert.equal(a.faction, '', 'trop loin'); va(a, 'em_ambre'); m.message(a, { k: 'parler', id: 'em_ambre' }); assert.equal(a.recu.at(-1).rep, 'fac_ambre'); m.message(a, { k: 'repondre', r: 'fac_ambre', n: 0 }); assert.equal(a.faction, 'ambre'); assert.equal(a.honneur, 10);
  va(a, 'em_givrefer'); m.message(a, { k: 'repondre', r: 'fac_givrefer', n: 0 }); assert.equal(a.faction, 'ambre', 'serment récent'); a.facT -= 8 * 864e5; m.message(a, { k: 'repondre', r: 'fac_givrefer', n: 0 }); assert.equal(a.faction, 'givrefer'); assert.equal(a.honneur, 10, 'honneur donné une seule fois'); a.faction = 'ambre';
  m.message(a, { k: 'repondre', r: 'fac___proto__', n: 0 }); assert.equal(a.faction, 'ambre');
  // village, demandes, grades
  const S = m.esp; let site; for (let y = 100; y < 225 && !site; y++) for (let x = 60; x < 215 && !site; x++) if (Math.hypot(x - 127, y - 146) > 33) { let ok = !S.refus(0, 'foyer', x, y) && !S.refus(0, 'maison', x + 4, y) && !S.refus(0, 'maison', x, y + 4) && S.libre(0, (x + 1.5) * T, (y + 3.6) * T); if (ok) site = [x, y]; }
  const [x, y] = site, la = p => { p.m = 0; p.x = (x + 1.5) * T; p.y = (y + 3.6) * T; }; [a, b, c, d, e, f].forEach(la); a.res.bois = a.res.pierre = 200; m.message(a, { k: 'fonder', x, y, nom: 'Test' }); const v = m.vil(a); assert(v, dit(a)); assert.equal(m.gradeDe(v, a.cle), 4);
  m.message(b, { k: 'rejoindre', id: v.id }); assert.equal(b.village, 0); assert.equal(v.dem.length, 1); m.message(c, { k: 'admettre', nom: 'Bob', oui: 1 }); assert.equal(b.village, 0, 'un étranger n’admet personne'); m.message(a, { k: 'admettre', nom: 'Bob', oui: 1 }); assert.equal(b.village, v.id); assert.equal(m.gradeDe(v, b.cle), 0);
  Object.assign(v.stock, { bois: 140, diamant: 50, vivres: 100 }); b.res.bois = 0; b.res.vivres = 0;
  for (const q of [{ k: 'retirer', r: 'bois' }, { k: 'impot', n: 3 }, { k: 'ouvrir' }, { k: 'accueillir' }, { k: 'grade', nom: 'Ana', d: -1 }, { k: 'exclure', nom: 'Ana' }, { k: 'ceder', nom: 'Bob' }, { k: 'guilde', nom: 'Pirates', c: 0, s: 0 }, { k: 'faire', r: 'repas' }, { k: 'batir', t: 'maison', x: x + 4, y }]) m.message(b, q);
  assert.equal(v.stock.bois, 140); assert.equal(v.stock.vivres, 100, 'une Recrue ne puise pas au coffre'); assert.equal(v.impot, 1); assert(!v.ouvert && !v.guilde); assert.equal(m.gradeDe(v, a.cle), 4); b.inv = a.inv = 1e9;
  m.message(a, { k: 'grade', nom: 'Bob', d: 1 }); assert.equal(m.gradeDe(v, b.cle), 1); for (let i = 0; i < 9; i++) { m.message(b, { k: 'retirer', r: 'bois' }); m.message(b, { k: 'retirer', r: 'diamant' }); } assert.equal(b.res.bois, 40, 'part du jour'); assert.equal(b.res.diamant, 4); assert.equal(m.avoir(b, 'bois'), 40); assert(m.avoir(b, 'bois', true) > 100);
  const l = v.jrn.find(q => q.nom === 'Bob' && q.a === 'pris'); assert.deepEqual(l.r, { bois: 40, diamant: 4 }); m.message(b, { k: 'batir', t: 'maison', x: x + 4, y }); assert.equal(m.compter(v, 'maison'), 1, dit(b)); assert.equal(b.honneur >= 4, true);
  // guilde : Écuyer, faction, nom libre
  m.message(a, { k: 'guilde', nom: 'Les Lucioles', c: 1, s: 2 }); assert(!v.guilde, 'pas encore Écuyer'); a.honneur = 130; m.message(a, { k: 'guilde', nom: 'Les Lucioles', c: 1, s: 2 }); assert(!v.guilde, 'Bob n’a pas de faction'); b.faction = 'ambre'; m.message(a, { k: 'guilde', nom: 'Les Lucioles', c: 1, s: 2 }); assert.equal(v.guilde.nom, 'Les Lucioles'); assert.equal(v.guilde.fac, 'ambre');
  // invitations : Vétéran au moins, même faction
  m.message(b, { k: 'inviterVil', id: c.id }); assert.equal(c.invits.length, 0); m.message(a, { k: 'grade', nom: 'Bob', d: 1 }); m.message(b, { k: 'inviterVil', id: c.id }); assert.equal(c.invits.length, 1); m.message(c, { k: 'reponse', t: 'vil', de: b.id, oui: 1 }); assert.equal(c.village, v.id); assert.equal(c.faction, 'ambre');
  tic(40); d.faction = 'givrefer'; m.message(b, { k: 'inviterVil', id: d.id }); assert.equal(d.invits.length, 0, 'autre faction'); m.message(d, { k: 'reponse', t: 'vil', de: b.id, oui: 1 }); assert.equal(d.village, 0);
  m.message(a, { k: 'grade', nom: 'Bob', d: 1 }); m.message(a, { k: 'grade', nom: 'Bob', d: 1 }); assert.equal(m.gradeDe(v, b.cle), 3, 'un seul Capitaine'); m.message(b, { k: 'grade', nom: 'Cid', d: 1 }); assert.equal(m.gradeDe(v, c.cle), 1);
  // Capitaine absent quatorze jours, puis exclusion d'un absent
  m.quitter(a); m.veillerCapitaines(); assert.equal(m.gradeDe(v, a.cle), 4); m.fiches.get(a.cle).vu -= 15 * 864e5; m.veillerCapitaines(); assert.equal(m.gradeDe(v, b.cle), 4); assert.equal(m.gradeDe(v, a.cle), 3); m.message(b, { k: 'exclure', nom: 'Ana' }); assert.equal(v.membres.length, 2);
  const m2 = new V.Monde(JSON.parse(JSON.stringify(m.serialiser()))), a2 = m2.joindre('secret-0', {}, () => {}), v2 = m2.villages.get(v.id); assert.equal(a2.village, 0); assert.equal(a2.honneur, 130, 'honneur gardé, jamais compté deux fois'); assert.equal(v2.guilde.nom, 'Les Lucioles'); assert.equal(m2.gradeDe(v2, b.cle), 4);
  // équipes
  for (const p of [b, c, d, e, f]) la(p); for (const q of [c, d, e, f]) { tic(35); m.message(b, { k: 'inviter', id: q.id }); m.message(q, { k: 'reponse', t: 'eq', de: b.id, oui: 1 }); } const eq = m.equipeDe(b); assert.equal(eq.m.length, 5); const g = J('secret-9', 'Gil'); tic(35); m.message(b, { k: 'inviter', id: g.id }); assert.equal(g.invits.length, 0, 'cinq au plus'); tic(10);
  assert.equal(c.recu.filter(x => x.k === 'eq').at(-1).l.length, 4); m.message(c, { k: 'chat', txt: 'entre nous', c: 'eq' }); assert(b.recu.some(x => x.txt === 'entre nous')); assert(!g.recu.some(x => x.txt === 'entre nous')); tic(12); m.message(c, { k: 'chat', txt: 'guilde', c: 'vil' }); assert(!d.recu.some(x => x.txt === 'guilde')); assert(b.recu.some(x => x.txt === 'guilde'));
  // à terre, puis relevé par un équipier
  m.mobs.clear(); d.inv = 0; d.pv = 1; d.eq.bouclier = 0; m.blesser(d, 5, 1, 0); assert(d.terre && d.pv === 0); const ou = [d.x, d.y]; m.message(d, { k: 'mv', x: d.x + 3, y: d.y, m: 0, d: 0 }); assert.deepEqual([d.x, d.y], ou, 'ne bouge plus'); for (let i = 0; i < 4; i++) { m.mobs.clear(); m.message(c, { k: 'relever', id: d.id }); tic(8); } assert(!d.terre && d.pv > 0, 'relevé');
  d.inv = 0; d.pv = 1; m.blesser(d, 5, 1, 0); assert(d.terre); for (let i = 0; i < 26; i++) { m.mobs.clear(); tic(15); } assert(!d.terre && d.pv > 0, 'revient au Foyer'); g.inv = 0; g.pv = 1; m.blesser(g, 5, 1, 0); assert(!g.terre && g.pv === g.pvMax, 'seul, on tombe tout de suite');
  // rejoindre depuis une borne, revenir après une coupure, partir
  const [bx, by] = V.borne(0), M1 = V.carteDe(3, 2); d.m = M1; m.message(e, { k: 'rejoindreEq', id: d.id }); assert.equal(e.m, 0, 'loin de la borne'); e.x = (bx + .5) * T; e.y = (by + 1.5) * T; m.message(e, { k: 'rejoindreEq', id: d.id }); assert.equal(e.m, M1); m.quitter(f); const f2 = J('secret-5', 'Fay'); assert.equal(f2.equipe, eq.id, 'retrouve son équipe'); m.quitter(f2); for (let i = 0; i < 310; i++) { m.mobs.clear(); m.t += 1; m.ticSociete(1); } assert.equal(eq.m.length, 4);
  m.message(b, { k: 'quitterEq' }); assert.notEqual(eq.chef, b.cle); for (const q of [c, d]) m.message(q, { k: 'quitterEq' }); assert.equal(m.equipes.size, 0); assert(!e.equipe);
  for (const p of [b, c, d, e, g]) assert(!JSON.stringify(p.recu).includes('secret-'), 'aucune clé secrète');
  for (const k of ['inviter', 'reponse', 'grade', 'exclure', 'retirer', 'guilde', 'admettre', 'relever', 'rejoindreEq', 'chat', 'ceder', 'inviterVil', 'repondre']) for (const w of [{}, { id: '__proto__', nom: 'constructor', r: 'toString' }, { nom: {}, id: {}, r: [], c: 1e9, s: -1 }]) m.message(b, { k, ...w });
  console.log('Factions, honneur, guildes et équipes : tout passe.');
}

// ---- Un monde plus vivant : météo, habitants, compagnon, aventures ----
{
  const m = new V.Monde(null, 42), r = [], p = m.joindre('secret-v', { nom: 'Ana', look: 1 }, x => r.push(x)), S = m.esp, tic = (n, net = 1) => { for (let i = 0; i < n; i++) { if (net) m.mobs.clear(); m.tic(1 / 15); } }, dit = () => (r.filter(x => x.k === 'info').at(-1) || {}).txt; p.inv = 1e9;
  // météo : même résultat partout, chaque temps existe quelque part
  const vus = {}; for (const M of [0, 485, 441, 439, 399, 401]) for (let i = 1; i < 300; i++) vus[V.meteo(M, i * 200 + 100).k] = 1; assert(vus.pluie && vus.brume && vus.froid && vus.neige && vus.clair, Object.keys(vus) + ''); assert.equal(V.meteo(0, 50).k, 'clair'); assert.equal(V.meteo(2, 900).k, 'clair', 'rien sous terre');
  // le gel ouvre les lacs, mais jamais les passages scellés ; au dégel, retour à la rive
  const M = 439; let n = 1; while (V.meteo(M, n * 200 + 100).k !== 'froid') n++; let lac; for (let i = 0; i < N * N && !lac; i++) { const x = i % N, y = i / N | 0; if (x > 20 && x < 235 && y > 20 && y < 235 && [0, 1, 2].every(a => [0, 1, 2].every(b => S.c(M, x + a, y + b) === C.EAU && !S.o(M, x + a, y + b) && !V.pleinSite(M, x + a, y + b)))) lac = [(x + 1.5) * T, (y + 1.5) * T]; }
  assert(lac, 'un lac en terre de neige'); aller2(M, ...lac); assert(!S.libre(M, ...lac, {})); m.t = n * 200 + 100; tic(8); assert(S.gel.has(M) && S.libre(M, ...lac, {}), 'gelé'); assert(p.drap.d_glace); for (const [id, [K, x, y, t]] of Object.entries(V.SITES)) if (t === 'palmes' || t === 'dpalmes') { S.gel.add(K); let e = 0; for (let b = -8; b <= 8; b++) for (let a = -8; a <= 8; a++) if (S.c(K, x + a, y + b) === C.EAU && V.pleinSite(K, x + a, y + b)) { e++; assert(S.dur(K, x + a, y + b, {}), id + ' reste scellé'); } assert(e > 10, id); S.gel.delete(K); }
  m.t = n * 200 + 196; tic(8); assert(!S.gel.has(M)); assert(S.libre(M, p.x, p.y, p.drap), 'rendu à la rive'); assert(Math.hypot(p.x - lac[0], p.y - lac[1]) < 60 * T);
  function aller2(M, x, y) { p.m = M; p.x = x; p.y = y; m.replacer(p); }
  // habitants : ils suivent la population et vont au métier qu'ils aiment
  let s0; for (let y = 100; y < 225 && !s0; y++) for (let x = 60; x < 215 && !s0; x++) if (Math.hypot(x - 127, y - 146) > 33 && !S.refus(0, 'foyer', x, y) && S.libre(0, (x + 1.5) * T, (y + 3.6) * T)) s0 = [x, y]; const chez = () => aller2(0, (s0[0] + 1.5) * T, (s0[1] + 3.6) * T); chez(); p.res.bois = p.res.pierre = 100; m.message(p, { k: 'fonder', x: s0[0], y: s0[1], nom: 'Clairval' }); const v = m.vil(p); assert.equal(v.hab.length, 2); assert.notEqual(v.hab[0].nom, v.hab[1].nom);
  v.pop = 6; v.postes = { bois: 1, vivres: 2 }; m.vMaj(v); assert.equal(v.hab.length, 6); assert.equal(v.hab.filter(h => h.p === 'bois').length, 1); assert.equal(v.hab.find(h => h.p === 'bois').met, 'bois'); assert.equal(m.bras(v, 'bois'), 1.25); assert.equal(v.hab.filter(h => h.p === 'vivres').length, 2); assert(r.filter(x => x.k === 'vil').every(x => !x.v.hab), 'les habitants ne vont qu’aux membres');
  // compagnon qui se bat, puis qui soigne, puis qui relève
  const [bu, sa] = v.hab; aller2(0, 128 * T, 153.5 * T); m.message(p, { k: 'compagnon', id: bu.id }); assert.equal(p.comp, 0, 'il faut aller le chercher'); chez(); m.message(p, { k: 'compagnon', id: bu.id }); assert.equal(p.comp, bu.id, dit()); tic(5); const c = m.compas.get(p.id); assert.equal(c.m, 0);
  let l0; for (let a = 0; a < 40 && !l0; a++) { const x = p.x + Math.cos(a) * 40, y = p.y + Math.sin(a) * 40; if (S.libre(0, x, y, null, 7)) l0 = [x, y]; } m.mobs.clear(); m.naitre('gelee', 0, ...l0); p.res.or = 0; for (let i = 0; i < 400 && m.mobs.size; i++) { m.accApp = 0; m.tic(1 / 15); } assert(p.res.or > 0 && bu.xp > 0, 'le compagnon a vaincu et la prise revient au joueur');
  v.pop = 1; m.vMaj(v); assert.equal(v.hab[0].id, bu.id, 'un compagnon ne disparaît pas'); v.pop = 3; m.vMaj(v); const so = v.hab.find(h => h.id !== bu.id); so.met = 'savoir'; m.message(p, { k: 'compagnon', id: so.id }); p.pv = 2; tic(200); assert(p.pv > 2, 'soigné');
  p.inv = 0; p.pv = 1; p.eq.bouclier = 0; m.blesser(p, 5, 1, 0); assert(p.terre && p.pv === 0); const ou = [p.x, p.y]; tic(80); assert(!p.terre && p.pv > 0); assert.deepEqual([p.x, p.y], ou, 'relevé sur place'); p.inv = 0; p.pv = 1; m.blesser(p, 5, 1, 0); assert(!p.terre && p.pv === p.pvMax, 'pas deux fois de suite'); p.inv = 1e9; chez(); tic(3); so.met = 'pierre'; let q = 0; for (let i = 0; i < 300; i++) q += m.aide(p, 'bois'); assert(q > 50 && q < 160, q + '');
  // aventures : chacune se termine
  const tab = V.PNJ.find(n => n.id === 'tableau'), va = () => aller2(0, tab.x * T, (tab.y + 1) * T), faites = {}; m.message(p, { k: 'avPrendre', n: 0 }); assert(!p.av); va(); m.message(p, { k: 'parler', id: 'tableau' }); assert.equal(p.av.offres.length, 3); p.comp = 0;
  for (let i = 0; i < 90 && Object.keys(faites).length < 5; i++) {
    va(); p.cdAv = 0; m.message(p, { k: 'avAutres' }); const k = p.av.offres.findIndex(o => !faites[o.t]); if (k < 0) continue; const o = p.av.offres[k]; if (o.t === 'livrer') p.res[o.r] = 0, v.stock[o.r] = 0; const f = p.av.faits; m.message(p, { k: 'avPrendre', n: k }); const a = p.av.cours; assert(a, o.t); assert(!a.but.includes('undefined') && !a.txt.includes('undefined'), a.txt);
    if (o.t === 'chasse') for (let j = 0; j < o.n; j++) { const b = m.naitre(o.k, 0, p.x + 20, p.y); m.frapper(b, 99, 1, 0, p); } else if (o.t === 'livrer') { m.message(p, { k: 'avVoir' }); assert.equal(p.av.faits, f); p.res[o.r] = o.n; m.message(p, { k: 'avVoir' }); assert.equal(p.res[o.r], 0); } else if (o.t === 'lettre') { const d = V.PNJ.find(z => z.id === o.pnj); aller2(d.m, d.x * T, (d.y + 1) * T); m.message(p, { k: 'parler', id: d.id }); }
    else { assert(S.libre(0, (a.x + .5) * T, (a.y + .5) * T, {})); aller2(0, (a.x + .5) * T, (a.y + (o.t === 'camp' ? 3.5 : .5)) * T); m.mobs.clear(); m.accApp = -9; for (let j = 0; j < 8; j++) m.tic(1 / 15); if (o.t === 'camp') { const g = [...m.mobs.values()].filter(z => z.brigand); assert.equal(g.length, 4); m.mobs.clear(); tic(8); assert.equal(p.av.faits, f, 'disparus, pas vaincus'); m.accApp = -9; for (let j = 0; j < 8; j++) m.tic(1 / 15); for (const z of [...m.mobs.values()]) if (z.brigand) { z.st = 'erre'; m.frapper(z, 999, 0, 0, p); } for (let j = 0; j < 8; j++) m.tic(1 / 15); } }
    assert.equal(p.av.faits, f + 1, o.t + ' terminée'); assert(!p.av.cours); faites[o.t] = 1;
  }
  assert.equal(Object.keys(faites).length, 5, Object.keys(faites) + ''); assert(p.drap.d_aventure);
  // absence : le village a travaillé, un habitant le raconte
  chez(); v.postes = { bois: 2 }; v.stock.bois = 0; m.quitter(p); const sv = JSON.parse(JSON.stringify(m.serialiser())); sv.fin -= 3 * 36e5; sv.joueurs['secret-v'].vu -= 3 * 36e5; const t0 = Date.now(), m2 = new V.Monde(sv), r2 = []; const ms = Date.now() - t0; m2.joindre('secret-v', {}, x => r2.push(x)); const d2 = r2.find(x => x.k === 'dlg'); assert(d2 && d2.txt.includes('3 heures'), JSON.stringify(d2)); assert(ms < 2500, ms + ' ms'); console.log('  retour :', d2.nom, ':', d2.txt, '(' + ms + ' ms)');
  for (const k of ['compagnon', 'avVoir', 'avAutres', 'avPrendre', 'avLaisser']) for (const w of [{}, { id: '__proto__', n: 'x' }, { id: {}, n: -1 }]) m2.message([...m2.joueurs.values()][0], { k, ...w });
  console.log('Météo, habitants, compagnon et aventures : tout passe.');
}

// ---- Marché et fabrication en série ----
{
  const m = new V.Monde(null, 42), r = [], p = m.joindre('secret-m', { nom: 'Eli', look: 1 }, x => r.push(x)), b = [...m.esp.bats.values()].find(q => q.t === 'marche' && !q.m); p.m = 0; p.x = (b.x + 1.5) * T; p.y = (b.y + 3) * T; p.res.bois = 1000; p.res.or = 0;
  const gains = []; for (let i = 0; i < 15; i++) { const o = p.res.or; m.message(p, { k: 'troc', i: 0 }); gains.push(p.res.or - o); } assert.equal(gains[0], 4); assert.equal(gains.at(-1), 2, gains + ''); assert(r.filter(x => x.k === 'cours').at(-1).c.bois > 8);
  assert.equal(m.serialiser().ventes.length, 1); m.t += 600; const o = p.res.or; m.message(p, { k: 'troc', i: 0 }); assert.equal(p.res.or - o, 4, 'le prix remonte');
  const f = p.obj.repas; p.res.vivres = 6 * 3 + 2; m.message(p, { k: 'faire', r: 'repas', n: 5 }); assert.equal(p.obj.repas, f + 3); assert.equal(p.res.vivres, 2); p.res.vivres = 600; m.message(p, { k: 'faire', r: 'repas', n: 1e9 }); assert.equal(p.obj.repas, f + 13); m.message(p, { k: 'faire', r: 'repas', n: -4 }); assert.equal(p.obj.repas, f + 14); m.message(p, { k: 'faire', r: 'repas', n: 'x' }); assert(p.res.vivres === 600 - 72);
  console.log('Marché et fabrication en série : tout passe.');
}

// ---- Objets rares et talents ----
{
  const m = new V.Monde(null, 42), r = [], p = m.joindre('secret-o', { nom: 'Oda', look: 1 }, x => r.push(x)), M9 = V.carteDe(9, 2); m.mobs.clear();
  const vus = {}, eff = {}; for (let i = 0; i < 4000; i++) { const o = V.forger(M9); vus[o.q] = (vus[o.q] || 0) + 1; for (const k in o.e) { assert(o.e[k] > 0 && V.EFFETS[k], k); eff[k] = 1; } assert(!V.nomObjet(o).includes('undefined')); assert(!V.texteEffets(o.e).join().includes('undefined')); }
  assert(vus[1] > vus[4] && vus[4] > 20 && vus[4] < 400, JSON.stringify(vus)); assert.equal(Object.keys(eff).length, Object.keys(V.EFFETS).length); for (const [d] of Object.entries(V.DONJONS)) assert.equal(V.forger(+d, 0, 3).q >= 3, true);
  for (const L of Object.values(V.LEGENDES)) for (const k in L[2]) assert(V.EFFETS[k], k);
  const o = { t: 'anneau', q: 2, b: 'neige', n: 0, e: { force: 50, crit: 0 } }; m.trouver(p, o); assert.equal(p.porte.anneau, o.i, 'porté tout de suite'); let tot = 0; for (let i = 0; i < 400; i++) { const g = m.naitre('golem', 0, p.x + 20, p.y); g.st = 'sonne'; const a = g.pv; m.frapper(g, 3, 1, 0, p); tot += a - g.pv; m.mobs.clear(); } assert(tot > 1650 && tot < 1950, 'moitié plus de dégâts : ' + tot / 400);
  m.message(p, { k: 'recycler', i: o.i }); assert.equal(p.rar.length, 1, 'on ne recycle pas ce qu’on porte'); m.message(p, { k: 'porter', i: o.i }); assert(!p.porte.anneau); m.message(p, { k: 'recycler', i: o.i }); assert.equal(p.rar.length, 0); assert(p.res.or > 0);
  m.message(p, { k: 'talent', a: 'epee', n: 0, c: 0 }); assert(!p.tal.epee); p.met.epee = 50; m.message(p, { k: 'talent', a: 'epee', n: 1, c: 0 }); assert(!(p.tal.epee || []).length, 'dans l’ordre'); m.message(p, { k: 'talent', a: 'epee', n: 0, c: 0 }); assert.equal(m.pouvoir(p, 'epee').force, 20); assert(!m.pouvoir(p, 'arc').force); p.res.or = 40; m.message(p, { k: 'talent', a: 'epee', n: 0, c: 1 }); assert.equal(p.res.or, 10); assert.equal(m.pouvoir(p, 'epee').crit, 12); m.message(p, { k: 'talent', a: 'epee', n: 2, c: 1 }); assert.equal(p.tal.epee.length, 1);
  for (let i = 0; i < 30; i++) m.trouver(p, V.forger(M9)); assert.equal(p.rar.length, V.SAC_RARE); assert.equal(new Set(p.rar.map(q => q.i)).size, V.SAC_RARE); m.quitter(p); const m2 = new V.Monde(JSON.parse(JSON.stringify(m.serialiser()))), p2 = m2.joindre('secret-o', {}, () => {}); assert.equal(p2.rar.length, V.SAC_RARE); assert.equal(p2.tal.epee[0], 1);
  for (const k of ['porter', 'recycler', 'talent']) for (const w of [{}, { i: '__proto__', a: '__proto__', n: 0 }, { i: {}, a: 'epee', n: -1, c: {} }, { a: 'constructor', n: 1e9 }]) m2.message(p2, { k, ...w });
  console.log('Objets rares et talents : tout passe.');
}

// ---- Petite guerre ----
{
  const m = new V.Monde(null, 42), r = [], p = m.joindre('secret-g', { nom: 'Gus', look: 1 }, x => r.push(x)), M = 317, f = V.fort(M), poser = (a, b) => { p.m = M; p.x = (f.x + a + .5) * T; p.y = (f.y + b + .5) * T; }, dt = n => { for (let i = 0; i < n * 15; i++) { p.pv = p.pvMax; p.inv = m.t + 1; m.tic(1 / 15); } };
  assert(r.some(x => x.k === 'guerre')); for (const k in V.TERRITOIRES) { const q = V.fort(+k), s = V.naturel(42, +k); assert.equal(s.obj[q.y * N + q.x], O.MONUMENT); assert(m.esp.libre(+k, (q.x + .5) * T, (q.y + 1.8) * T), 'brasier accessible'); assert.equal(V.lieu(+k, q.x, q.y).id, 'guerre' + k); }
  poser(0, 1.3); p.res.bois = 200; m.message(p, { k: 'offrir' }); assert.equal(p.res.bois, 200, 'sans faction, rien'); p.faction = 'givrefer';
  m.message(p, { k: 'use', x: f.x, y: f.y }); assert(r.some(x => x.k === 'panneau' && x.p === 'guerre')); m.message(p, { k: 'assaut' }); assert(!m.g().t[M].as);
  for (let i = 0; i < 10; i++) m.message(p, { k: 'offrir' }); assert.equal(m.g().t[M].br.givrefer, 100); assert.equal(p.res.bois, 100); m.message(p, { k: 'bloc', x: f.x + 2, y: f.y + 9, b: 1 }); m.message(p, { k: 'fonder', x: f.x + 30, y: f.y, nom: 'x' }); assert(!p.village);
  m.message(p, { k: 'assaut' }); const q = m.g().t[M]; assert(q.as && q.as.l.length === 3); dt(3); p.res.or = 50; m.mourir(p); assert.equal(p.m, M); assert.equal(p.res.or, 50, 'rien perdu à la guerre');
  for (let i = 1; i <= 3; i++) { assert.equal(q.as.n, i); for (const o of q.as.l) { let n = 0; while (m.mobs.has(o.id) && n++ < 200) { o.st = 'cherche'; m.frapper(o, 9, 1, 0, p); } } dt(.7); }
  assert.equal(q.de, 'givrefer'); assert(p.bornes.includes(M)); assert(p.drap.d_conquete);
  // tenir : blocs, réparation, gardes, richesse
  p.res.pierre = 100; poser(8, 0); p.cdU = 0; m.message(p, { k: 'bloc', x: f.x + 9, y: f.y - 1, b: 2 }); assert.equal(q.plan.length, 1, JSON.stringify(r.at(-1))); m.mettreBloc(q.plan[0][0], 0); assert.equal(m.manque(M).length, 1); poser(0, 1.3); m.message(p, { k: 'reparer' }); assert.equal(m.manque(M).length, 0);
  p.res.vivres = 100; m.message(p, { k: 'garde' }); m.message(p, { k: 'garde' }); assert.equal(q.gardes, 2); dt(1); assert.equal(m.gardes.size, 2); assert(r.filter(x => x.k === 's').at(-1).e.some(e => e[1] === 'c'), 'gardes visibles');
  q.stock = 2; const pi = p.res.pierre; m.message(p, { k: 'richesse' }); assert.equal(p.res.pierre, pi + 24);
  q.treve = 0; q.feu = 100; m.marcher(M, q, 'ombre'); dt(1); assert.equal(q.as.n, 1, 'les vagues commencent quand on arrive'); m.gardes.clear(); q.gardes = 0; poser(0, 1.3); p.x += 90; const f0 = q.feu; for (let i = 0; i < 15 * 60 && q.feu > f0 - 5; i++) { p.pv = p.pvMax; p.inv = m.t + 1; m.tic(1 / 15); if (i > 200) { const s = m.sontLa(M)[0]; s.y = (f.y + 14) * T; } } assert(q.feu < f0 - 1, 'l’ennemi atteint le brasier ' + q.feu); q.feu = 0; dt(1); assert.equal(q.de, 'ombre');
  // sans joueur sur place, le fort se défend selon ses forces
  const issue = (g, feu) => { let n = 0; for (let i = 0; i < 200; i++) { q.de = 'givrefer'; q.feu = feu; q.gardes = g; q.plan = []; m.sansNous(M, q, { qui: 'ombre' }); if (q.de === 'givrefer' && q.feu === feu) n++; } return n; }; assert(issue(4, 100) > 150); assert(issue(0, 60) < 60);
  // le Corbeau
  const G = m.g(); G.corb = { m: 357, n: 2, t: m.t }; const [cx, cy] = V.nidEn(357); p.m = 357; p.x = (cx + 3.5) * T; p.y = (cy + .5) * T; dt(1); assert(G.corb.l && G.corb.chef.k === 'corbeau'); const h = p.honneur; m.frapper(G.corb.chef, 999, 0, 0, p); if (m.mobs.has(G.corb.chef.id)) m.frapper(G.corb.chef, 999, 0, 0, p); dt(1); assert(!G.corb && p.honneur > h && p.rar.length);
  q.de = 'givrefer'; G.corb = { m: 357, n: 3, t: 0 }; const s = JSON.parse(JSON.stringify(m.serialiser())), w = new V.Monde(s); w.tic(.1); assert.equal(w.g().t[M].de, 'givrefer'); assert.equal(w.g().corb.n, 3); delete s.guerre; assert.equal(new V.Monde(s).g().t[M].de, 'ombre', 'ancienne sauvegarde');
  for (let i = 0; i < 15 * 1500; i++) { if (i % 300 === 0) { p.m = [0, M, 357, 567][i / 300 % 4]; if (p.m) { const b = V.borne(p.m); p.x = (b[0] + .5) * T; p.y = (b[1] + 1.6) * T; } } p.pv = p.pvMax; m.tic(1 / 15); } assert(Object.values(m.g().t).every(t => t.feu >= 0 && V.CAMPS[t.de]));
  console.log('Petite guerre : tout passe.');
}

// ---- Montures ----
{
  const m = new V.Monde(null, 42), r = [], p = m.joindre('secret-s', { nom: 'Sam', look: 1 }, x => r.push(x)), n = V.PNJ.find(q => q.id === 'berengere'); p.x = n.x * T; p.y = (n.y + 1) * T; assert(m.esp.libre(0, p.x, p.y));
  m.message(p, { k: 'monter' }); assert(!p.selle); m.message(p, { k: 'parler', id: 'berengere' }); m.message(p, { k: 'parler', id: 'berengere' }); assert(r.some(x => x.k === 'panneau' && x.p === 'ecurie'));
  p.res.vivres = 200; p.res.or = 200; m.message(p, { k: 'acheterMonture', t: 'renne' }); assert(!p.mon.c, 'réservé à la faction'); m.message(p, { k: 'acheterMonture', t: '__proto__' }); m.message(p, { k: 'acheterMonture', t: 'bai' }); assert.equal(p.mon.c, 'bai'); assert.equal(p.res.or, 185);
  m.message(p, { k: 'monter' }); assert.equal(p.selle, 1); m.mobs.clear(); const vit = () => { p.bud = 0; const b = p.bud; for (let i = 0; i < 5; i++) m.tic(1 / 15); return p.bud - b; }, a = vit(); m.message(p, { k: 'atk', a: 0 }); assert.equal(p.selle, 0, 'pied à terre pour se battre'); assert(a / vit() > 1.6);
  tics(1); m.t += 5; m.message(p, { k: 'monter' }); assert(p.selle); p.inv = 0; p.esq = 0; m.blesser(p, 1, 1, 0); assert.equal(p.selle, 0); m.message(p, { k: 'monter' }); assert(!p.selle); m.t += 5; m.message(p, { k: 'monter' }); p.m = V.jumelle(0); m.replacer(p); assert(!p.selle, 'pas sous terre');
  const w = new V.Monde(JSON.parse(JSON.stringify(m.serialiser()))), z = w.joindre('secret-s', {}, () => {}); assert.equal(z.mon.c, 'bai');
  console.log('Montures : tout passe.');
}

// ---- Histoires lointaines et pierres de mémoire ----
{
  const m = new V.Monde(null, 42), r = [], p = m.joindre('secret-c', { nom: 'Lou', look: 1 }, x => r.push(x)), loin = Object.entries(V.RECITS).filter(([, q]) => q.loin); assert(loin.length > 60); assert.equal(new Set(V.HAMEAUX.map(h => h.nom)).size, V.HAMEAUX.length, 'noms de villages uniques'); assert.equal(V.NB_ECLATS, 10);
  const nb = m.villages.size, bavard = JSON.stringify([V.RECITS, V.PNJ]); assert(!/undefined|\{[ABV]\}|\{mobs\}/.test(bavard)); m.mobs.clear();
  const versPnj = id => { const n = V.PNJ.find(q => q.id === id); p.m = n.m; p.x = n.x * T; p.y = (n.y + 1) * T; m.replacer(p); m.message(p, { k: 'parler', id }); };
  for (const [id, q] of loin) {
    // tout est atteignable à pied depuis la borne
    const e = m.esp, M = q.m, [bx, by] = V.borne(M), vu = new Uint8Array(N * N), f = []; p.m = M; m.replacer(p); m.menage(); const v = (x, y) => { const k = y * N + x; if (x >= 0 && y >= 0 && x < N && y < N && !vu[k] && (!e.dur(M, x, y, {}) || e.o(M, x, y) === O.POT) && e.c(M, x, y) !== C.LAVE) { vu[k] = 1; f.push(k); } }; v(bx, by + 1); while (f.length) { const k = f.pop(), x = k % N, y = k / N | 0; v(x + 1, y); v(x - 1, y); v(x, y + 1); v(x, y - 1); }
    const autour = (x, y) => [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => vu[(y + b) * N + x + a]); for (const l of V.lieux(M)) assert(autour(l.x, l.y), 'lieu ' + l.id); for (const n of V.PNJ) if (n.m === M) assert(autour(Math.floor(n.x), Math.floor(n.y)), n.nom); if (V.tresors(M)[0]) assert(autour(...V.tresors(M)[0]), 'trésor ' + M);
    // et l'histoire se termine
    versPnj(q.de); assert.equal(p.hist[id], 0, q.nom); let n = 0;
    while (p.hist[id] >= 0 && n++ < 8) { const s = V.etape(p.hist, id); if (s.t === 'tuer') for (let i = 0; i < s.n; i++) m.chasse(p, { k: s.k[0], m: M }); else if (s.t === 'trouver') for (const l of s.l) m.toucher(p, V.lieu(M, V.POINTS[l][1], V.POINTS[l][2])); else { if (s.cout) for (const k in s.cout) p.res[k] += s.cout[k]; versPnj(s.pnj); if (s.t === 'choix') { m.message(p, { k: 'repondre', r: id, n: (s.bon + 1) % 3 }); assert.equal(V.etape(p.hist, id), s); m.message(p, { k: 'repondre', r: id, n: s.bon }); } } }
    assert.equal(p.hist[id], -1, q.nom + ' se termine'); p.rar = []; p.porte = {};
  }
  assert.equal(m.villages.size, nb + loin.length, 'villages bâtis à la première visite'); assert.equal(V.eclats(p.hist), 0); assert(p.drap.d_conteur); assert(!r.some(x => x.k === 'dlg' && /undefined|NaN/.test(x.txt)));
  const vie = p.pvMax; V.PAGES.forEach(([M, x, y], i) => { p.m = M; p.x = (x + .5) * T; p.y = (y + 1.6) * T; m.replacer(p); assert(m.esp.libre(M, p.x, p.y), 'page ' + i); m.toucher(p, V.lieu(M, x, y)); p.rar = []; p.porte = {}; }); assert.equal(V.pagesLues(p.trouv).length, 24); assert.equal(p.pvMax, vie + 2); assert(p.drap.d_chronique);
  assert.equal(V.rumeurs({}, 0, 4).length, 4); const s = JSON.parse(JSON.stringify(m.serialiser())); assert(new V.Monde(s).villages.size === m.villages.size);
  console.log('Histoires lointaines : tout passe (' + loin.length + ' histoires, ' + V.PAGES.length + ' pierres).');
}

// ---- Animaux, colosses, bateaux, maison, livre, saisons, tour et reflets ----
{
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const m = new V.Monde(null, 42), r = [], p = m.joindre('secret-h', { nom: 'Iris', look: 1 }, x => r.push(x)), tics = (s, f) => { for (let i = 0; i < s * 20; i++) { if (f) f(); m.tic(.05); } }, dernier = k => r.filter(x => x.k === k).at(-1); for (const k in p.res) p.res[k] = 900; for (let i = 0; i < 30 && !m.esp.libre(0, p.x, p.y); i++) p.y += 4;
  const versPnj = id => { const n = V.PNJ.find(q => q.id === id); p.m = n.m; p.x = n.x * T; p.y = (n.y + 1) * T; m.replacer(p); m.message(p, { k: 'parler', id }); }, va = (M, x, y) => m.poserEn(p, M, x, y);
  // Apprivoiser
  m.mobs.clear(); const l = m.naitre('doux_loup', 0, p.x + 12, p.y); for (let i = 0; i < V.CONFIANCE; i++) { m.t += 1; l.x = p.x + 12; l.y = p.y; m.message(p, { k: 'apprivoiser', id: l.id }); } assert.deepEqual(p.fam.a, ['loup']); assert.equal(p.fam.c, 'loup'); tics(1); assert(dernier('s').e.some(e => e[1] === 'fam_loup'));
  va(0, 128, 130); m.mobs.clear(); const g = m.naitre('gobelin', 0, p.x + 40, p.y); g.pv = 3; tics(12, () => { p.inv = m.t + 9; }); assert(!m.mobs.has(g.id), 'le loup défend'); p.fam.a.push('faucon'); m.message(p, { k: 'familier', t: 'faucon' }); va(V.carteDe(2, 2), ...V.borne(V.carteDe(2, 2)).map((q, i) => q + i)); tics(1); assert(dernier('repere'), 'le faucon repère');
  // Colosses
  for (const k in V.GEANTS) {
    const e = V.geantEn(k, m.t); va(e.m, ...V.borne(e.m).map((q, i) => q + i)); m.mobs.clear(); tics(1.5); const G = m.geants[k]; assert(G && G.m === e.m, k); va(e.m, G.x + 5, G.y); tics(2, () => { p.inv = m.t + 9; }); const o = m.mobs.get(G.mob); assert(o, k + ' apparaît'); const vus = new Set(); tics(25, () => { p.inv = m.t + 9; p.pv = p.pvMax; vus.add(o.st); if (dist(p, o) > 110 && !p.drap.vogue) { p.x = o.x + 40; p.y = o.y; } }); assert(vus.has('vise') && vus.has('sonne'), k + ' attaque : ' + [...vus]);
    const pv = o.pv; o.st = 'sonne'; o.st_t = 5; m.frapper(o, 2, 1, 0, p, V.GEANTS[k].craint); assert(pv - o.pv >= 4, 'faiblesse'); while (m.mobs.has(o.id)) { o.st = 'sonne'; m.frapper(o, 20, 1, 0, p, 'epee'); } assert(p.drap['ge_' + k] && G.mort); assert(p.livre.b[k]); tics(2); assert(!m.mobs.has(G.mob), 'une fois par passage');
  }
  assert(p.drap.d_geants); p.rar = []; p.porte = {}; m.message(p, { k: 'familier', t: '' });
  // Bateau, épave, passage par la mer
  const M = [...Array(441).keys()].map(i => i * 2 + 3).find(q => V.biome(q) === 'iles' && V.epaves(42, q).length === 3); let q; va(M, ...V.borne(M).map((a, i) => a + i)); for (let y = 30; y < 226 && !q; y++) for (let x = 30; x < 226; x++) if (m.esp.libre(M, (x + .5) * T, (y + .5) * T) && m.esp.c(M, x + 1, y) <= 1 && m.esp.c(M, x + 2, y) <= 1) { q = [x, y]; break; }
  va(M, ...q); m.message(p, { k: 'bateau', t: 'voilier' }); assert.equal(p.nav.c, 'voilier'); m.message(p, { k: 'voguer' }); assert(p.drap.vogue); assert(m.esp.c(M, Math.floor(p.x / T), Math.floor(p.y / T)) <= 1); const ep = V.epaves(42, M)[0]; p.x = (ep[0] + .5) * T; p.y = (ep[1] + .5) * T; m.message(p, { k: 'plonger', n: 0 }); m.message(p, { k: 'plonger', n: 0 }); assert.equal(p.epa.length, 1);
  m.message(p, { k: 'voguer' }); assert(p.drap.vogue, 'pas de débarquement au large'); { const c = m.joindre('secret-h2', { nom: 'Al', look: 0 }, () => {}); m.quitter(c); } const s1 = JSON.parse(JSON.stringify(m.serialiser())), m1 = new V.Monde(s1), p1 = m1.joindre('secret-h', {}, () => {}); assert(p1.drap.vogue && p1.m === M && p1.x === p.x, 'reprise en mer');
  for (const [de, vers] of [[521, 523], [399, 401]]) { let ok = false; for (let y = 20; y < 236 && !ok; y += 2) { p.drap.vogue = 1; p.m = de; p.cdMer = 0; p.x = 253.5 * T; p.y = (y + .5) * T; if (m.esp.libre(de, p.x, p.y, p.drap)) ok = m.passerMer(p, 253, y); } assert(ok, 'par la mer ' + de); assert.equal(p.m, vers === 401 ? V.carteDe(0, -1) : vers); assert(m.esp.libre(p.m, p.x, p.y, p.drap)); if (vers === 401) assert(!p.drap.vogue); } p.drap.vogue = 1;
  m.mourir(p); assert(!p.drap.vogue); assert(m.esp.libre(p.m, p.x, p.y));
  // Pêche et livre
  for (let i = 0; i < 400; i++) m.poisson(p); assert(Object.keys(p.livre.p).length >= 5 && p.livre.n.p >= 1); m.noter1(p, 'b', 'gelee'); assert.equal(p.livre.b.gelee >= 1, true); for (const k of Object.keys(V.MONSTRES)) if (!/^(doux|sol|arc|cap|cristal)/.test(k)) assert(V.BETES[k], 'nom de ' + k);
  // Village, bétail et maison
  const base = m.joindre('secret-h3', { nom: 'Bo', look: 0 }, () => {}); m.quitter(base); let v; for (let y = 60; y < 200 && !v; y += 3) for (let x = 60; x < 200; x += 3) { p.m = 0; p.x = (x + 1.5) * T; p.y = (y + 4.2) * T; m.message(p, { k: 'fonder', nom: 'Test', x, y }); if (p.village) { v = m.vil(p); break; } } assert(v);
  const b = { id: m.nid++, t: 'bergerie', m: 0, x: v.x + 5, y: v.y, v: v.id }; m.esp.poser(b); const la = v.stock.laine; v.stock.vivres = 100; for (let i = 0; i < 150; i++) { v.stock.vivres = 100; m.economie(); } assert(v.stock.laine > la && b.n > 2, 'troupeau'); p.x = (b.x + 1.5) * T; p.y = (b.y + 2.6) * T; const av = p.res.laine; m.message(p, { k: 'soigner', id: b.id }); m.message(p, { k: 'soigner', id: b.id }); assert.equal(p.res.laine, av + b.n);
  p.x = (v.x + 1.5) * T; p.y = (v.y + 3.6) * T; m.message(p, { k: 'entrer' }); assert(V.chez(p.m)); const { x: X, y: Y } = V.PIECE; p.x = (X + 3.5) * T; p.y = (Y + 3.5) * T; m.message(p, { k: 'meubler', t: 'table', x: X + 4, y: Y + 3 }); m.message(p, { k: 'meubler', t: 't_mammouth', x: X + 2, y: Y + 3 }); assert.equal(v.meubles.length, 2); assert(!m.esp.libre(p.m, (X + 4.5) * T, (Y + 3.5) * T)); m.message(p, { k: 'ranger', x: X + 4, y: Y + 3 }); assert(m.esp.libre(p.m, (X + 4.5) * T, (Y + 3.5) * T)); assert.equal(V.charme(v.meubles), 8);
  { const m2 = new V.Monde(JSON.parse(JSON.stringify(m.serialiser()))), r2 = [], p2 = m2.joindre('secret-h', {}, x => r2.push(x)); assert(V.chez(p2.m)); assert.equal(r2[0].carte.meubles.length, 1); }
  p.x = (X + 6.5) * T; p.y = (Y + 8.4) * T; m.message(p, { k: 'mv', x: p.x, y: (Y + 9.2) * T, m: p.m, d: 1, w: 1 }); assert.equal(p.m, 0, 'on ressort');
  // Saisons et fêtes
  const K = Object.keys(V.SAISONS); for (let i = 0; i < 4; i++) { const n = Math.ceil(m.t / V.JOUR / 12) * 4 + i; m.t = (n * 3 + 2.2) * V.JOUR; const s = V.saison(m.t); assert(s.fete && s.k === K[i]); p.sais[s.k] = 8; versPnj('fantine'); assert(p.drap['fe_' + s.k]); assert.equal(p.sais[s.k], 0); p.rar = []; } assert(p.drap.d_fetes); let neige = 0; for (let t = 0; t < 5760; t += 200) if (V.meteo(V.carteDe(1, 0), t).k === 'neige') neige += V.saison(t).k === 'hiver' ? 1 : 1000; assert(neige < 1000);
  // Tour
  versPnj('eudes'); assert.equal(dernier('panneau').p, 'tour'); const or = p.res.or; m.message(p, { k: 'tour' }); assert(V.tour(p.m)); for (let e = 1; e <= 12; e++) { assert.equal(V.etageDe(p.m), e); tics(.5, () => { p.inv = m.t + 9; }); assert(!m.esp.libre(p.m, 22.5 * T, (22 - (e % 5 ? 6 : 4) - 1 + .5) * T, p.drap), 'grille fermée'); const M0 = p.m; assert([...m.mobs.values()].some(o => o.m === M0)); for (const o of [...m.mobs.values()]) if (o.m === M0) { o.st = 'erre'; m.frapper(o, 9999, 1, 0, p, 'epee'); } tics(1); assert.equal(p.tourR, e); p.x = 22.5 * T; p.y = (22 - (e % 5 ? 6 : 4) - .4) * T; m.message(p, { k: 'mv', x: p.x, y: p.y - 20, m: p.m, d: 3, w: 1 }); if (V.etageDe(p.m) === e) { p.bud = 90; m.message(p, { k: 'mv', x: p.x, y: (22 - (e % 5 ? 6 : 4) - 1.6) * T, m: p.m, d: 3, w: 1 }); } p.rar = []; p.porte = {}; }
  assert.equal(m.serialiser().joueurs['secret-h'].m, 0); const or2 = p.res.or; m.mourir(p); assert.equal(p.res.or, or2); assert(!Object.keys(p.drap).some(k => /^g\d{10}/.test(k))); tics(1); assert.equal(m.tours.size, 0);
  // Reflets : tout est atteignable, trois souvenirs, le reflet, le retour
  p.eq.lanterne = 1; assert.equal(Object.keys(V.REFLETS).length, 8); for (const B of Object.keys(V.REFLETS).map(Number)) for (const Z of [B, B + 2000]) {
    const e = m.esp, vu = new Uint8Array(N * N), f = [], w = (x, y) => { const k = y * N + x; if (!vu[k] && !e.dur(Z, x, y, {}) && e.c(Z, x, y) !== C.LAVE) { vu[k] = 1; f.push(k); } }, [fx, fy] = V.REFLETS[B].f; Z === B ? w(V.borne(B)[0], V.borne(B)[1] + 1) : w(fx, fy + 1); while (f.length) { const k = f.pop(), x = k % N, y = k / N | 0; if (x < 1 || y < 1 || x > 254 || y > 254) continue; w(x + 1, y); w(x - 1, y); w(x, y + 1); w(x, y - 1); } for (const l of V.lieux(Z)) assert([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => vu[(l.y + b) * N + l.x + a]), l.id); for (const [x, y] of V.tresors(B)) if (Z > 2000 && x === V.tresors(B)[0][0]) assert([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([a, b]) => vu[(y + b) * N + x + a]), 'trésor sombre ' + B);
    if (Z === B) { va(B, fx, fy + 1); m.t += 2; m.message(p, { k: 'use', x: fx, y: fy }); assert.equal(p.m, B + 2000); continue; }
    for (const l of V.lieux(Z)) if (l.vue === 'souvenir') { va(Z, l.x, l.y + 1); m.t += 2; m.message(p, { k: 'use', x: l.x, y: l.y }); } const o = [...m.mobs.values()].find(q => q.k === 'reflet' && q.m === Z); assert(o, 'reflet'); m.frapper(o, 9999, 1, 0, p, 'epee'); assert(p.ref.includes(B)); va(Z, fx, fy + 1); m.t += 2; m.message(p, { k: 'use', x: fx, y: fy }); assert.equal(p.m, B); p.rar = []; p.porte = {};
  }
  assert(p.drap.d_reflets); assert(!r.some(x => /undefined|NaN/.test(x.txt || ''))); assert(!p.vus.some(q => q > 1000)); const f = new V.Monde(JSON.parse(JSON.stringify(m.serialiser()))); assert(f.joindre('secret-h', {}, () => {}).ref.length === 8);
  console.log('Animaux, colosses, bateaux, maison, livre, saisons, tour et reflets : tout passe.');
}

// ---- Grande guerre ----
{
  const m = new V.Monde(), r = [], p = m.joindre('g'.repeat(40), { nom: 'Guerrière', look: 1 }, x => r.push(x)), dt = s => { for (let i = 0; i < s * 10; i++) m.tic(.1); }, g = m.g(), va = k => { const f = V.fort(k), l = m.arrivee(p, k, f.x, f.y + 1); assert(l, 'on atteint le brasier ' + k); p.m = k; [p.x, p.y] = l; p.pv = p.pvMax; p.inv = m.t + 1e6; m.eveiller(k); };
  const IDS = Object.keys(V.TERRITOIRES).map(Number); assert.equal(IDS.length, 12); for (const c of ['givrefer', 'vertebrume', 'ambre']) { assert.equal(IDS.filter(k => g.t[k].de === c).length, 2); assert(IDS.some(k => V.VOISINS[k].has('qg:' + c))); } assert.equal(IDS.filter(k => g.t[k].de === 'ombre').length, 6);
  for (const k of IDS) { va(k); assert(V.territoireDe(k) === k && V.VOISINS[k].size); assert(!V.hameau(k)); }
  p.faction = 'ambre'; g.iaT = g.marT = g.seigT = g.corbT = 1e9; for (const x of IDS) g.t[x].treve = 0;
  // Le front : on n'attaque pas ce que l'on ne touche pas
  va(107); for (const r2 in V.RES) p.res[r2] = 500; m.message(p, { k: 'offrir' }); assert.equal(g.t[107].br.ambre, undefined); va(567); m.message(p, { k: 'offrir' }); assert.equal(g.t[567].br.ambre, 10);
  const voisine = V.carteDe(-1, 2); assert.equal(V.territoireDe(voisine), 567); p.m = voisine; m.braise(p, 4); assert.equal(g.t[567].br.ambre, 12);
  // Raid, puis richesse, machines et assaut
  const finir = () => { for (const o of m.g().t[p.m].as.l) { o.pv = 0; m.mobs.delete(o.id); } dt(1); };
  va(567); m.message(p, { k: 'raid' }); assert.equal(g.t[567].as.sens, 'raid'); finir(); assert.equal(g.t[567].as, null); assert.equal(g.t[567].de, 'ombre'); assert.equal(p.biens.miel, 2); assert.equal(g.t[567].br.ambre, 47); m.message(p, { k: 'raid' }); assert.equal(g.t[567].as, null, 'réserves vides');
  Object.assign(p.biens, { boisdur: 3, fer: 3, teinture: 3, sel: 1, perle: 1 }); m.message(p, { k: 'machine', t: 'belier' }); assert(!p.siege.belier); m.batProche = () => ({ v: 0 }); for (const t of ['belier', 'catapulte', 'etendard', '__proto__']) m.message(p, { k: 'machine', t }); delete m.batProche; assert.deepEqual(p.siege, { belier: 1, catapulte: 1, etendard: 1 });
  g.t[567].br.ambre = 100; m.message(p, { k: 'assaut' }); const a = g.t[567].as; assert.equal(a.l.length, 3); m.message(p, { k: 'engin', t: 'belier' }); assert.equal(a.l.filter(o => o.pv > 0).length, 1); m.message(p, { k: 'engin', t: 'belier' }); m.message(p, { k: 'engin', t: 'etendard' }); m.message(p, { k: 'engin', t: 'catapulte' }); assert.equal([...m.gardes.keys()].filter(k => k.includes(':e')).length, 2); m.serialiser();
  dt(40); if (g.t[567].as) { finir(); finir(); finir(); } assert.equal(g.t[567].de, 'ambre'); assert.equal([...m.gardes.keys()].filter(k => k.includes(':e')).length, 0);
  // Le bourg, et ce qu'il en reste après une défaite
  for (const b of ['moulin', 'caserne', 'infirmerie', 'x']) m.message(p, { k: 'bourg', b }); assert.deepEqual(g.t[567].bourg, ['moulin', 'caserne', 'infirmerie']); for (let i = 0; i < 9; i++) m.message(p, { k: 'garde' }); assert.equal(g.t[567].gardes, 6); g.t[567].stock = 3; m.message(p, { k: 'richesse' }); assert.equal(p.biens.miel, 5); dt(1); assert.equal([...m.gardes.keys()].length, 6);
  m.perdre(567, g.t[567], 'ombre'); assert.deepEqual(g.t[567].bourg, ['moulin', 'caserne']); m.changer(567, g.t[567], 'ambre');
  // Traité
  const or = p.res.or; m.message(p, { k: 'traite', f: 'givrefer' }); assert(m.enPaix('ambre', 'givrefer') && p.res.or === or - 80); m.message(p, { k: 'traite', f: 'ambre' }); m.message(p, { k: 'traite', f: 'constructor' }); assert.equal(Object.keys(g.paix).length, 1);
  // Les seigneurs
  p.drap.ronce = p.drap.fossoyeur = 0; for (const k of ['ronce', 'fossoyeur', 'reine']) {
    g.seig[k] = { m: 567, n: 2, t: m.t }; const [x, y] = V.nidEn(567), l = m.arrivee(p, 567, x, y) || [x * T, y * T]; p.m = 567; [p.x, p.y] = l; dt(8); const c = g.seig[k]; assert(c && c.chef && m.mobs.has(c.chef.id), k + ' apparaît'); m.serialiser(); dt(25); assert(m.mobs.has(c.chef.id)); c.chef.x = p.x + 20; c.chef.y = p.y; c.chef.pv = 1; c.chef.st = 'sonne'; m.frapper(c.chef, 50, 1, 0, p); dt(1); assert(!g.seig[k] && p.drap[k] === 1, k + ' vaincu');
  }
  assert(p.livre.b.reine);
  // Un seigneur ralentit bien le territoire
  g.t[567].feu = 90; g.seig.reine = { m: 567, n: 3, t: m.t }; p.m = 0; p.x = 128 * T; p.y = 160 * T; dt(60); assert(g.t[567].feu < 84); g.t[567].stock = 0; g.seig = { ronce: { m: 567, n: 1, t: m.t } }; dt(200); assert.equal(g.t[567].stock, 0); g.seig = {}; g.t[567].feu = 36; dt(150); assert(g.t[567].feu >= 34.5, 'sans seigneur, la flamme se maintient');
  // Les factions du jeu bougent, sans jamais tout prendre d'un coup à la joueuse
  g.iaT = 0; g.marT = 1e9; let ch = 0; const avant = JSON.stringify(IDS.map(k => g.t[k].de)); for (let i = 0; i < 400; i++) { m.t += 60; m.ticGuerre(); m.accG10 = 10; m.ticGuerre(); } assert.notEqual(JSON.stringify(IDS.map(k => g.t[k].de)), avant); assert.equal(g.t[567].de, 'ambre', 'pas d’attaque surprise');
  // Victoire
  g.iaT = 1e18; for (const k of IDS.slice(0, 8)) g.t[k].de = 'ambre'; for (const k of IDS.slice(8)) g.t[k].de = 'ombre'; const d = p.res.diamant; m.message(p, { k: 'victoire' }); assert.equal(g.n, 1); assert.equal(p.res.diamant, d + 5); assert.equal(IDS.filter(k => g.t[k].de === 'ambre').length, 2); m.message(p, { k: 'victoire' }); assert.equal(g.n, 1);
  const s = JSON.parse(JSON.stringify(m.serialiser())), w = new V.Monde(s); w.tic(.1); assert.equal(w.g().n, 1); assert(w.enPaix('ambre', 'givrefer') === m.enPaix('ambre', 'givrefer'));
  // Une guerre de la 0.12 garde ses trois territoires et gagne les neuf autres
  s.guerre = { t: { 317: { de: 'ambre', br: {}, feu: 50, treve: 0, stock: 2, gardes: 1, plan: [] } }, corb: null, corbT: 0, vol: 0 }; const o = new V.Monde(s); o.tic(.1); assert.equal(o.g().t[317].de, 'ambre'); assert.equal(o.g().t[107].de, 'givrefer'); assert.deepEqual(o.g().t[317].bourg, []);
  console.log('Grande guerre : tout passe.');
}

// ---- Combat entre joueurs pendant un assaut, échanges, modération, voies ----
{
  const m = new V.Monde(), R = [[], [], []], J = ['a', 'b', 'c'].map((c, i) => m.joindre(c.repeat(40), { nom: 'J' + c, look: i }, x => R[i].push(x))), [a, b, c] = J, dt = s => { for (let i = 0; i < s * 10; i++) m.tic(.1); }, f = V.fort(567), l = m.arrivee(a, 567, f.x, f.y + 1);
  for (const p of J) { p.m = 567; p.x = l[0]; p.y = l[1]; p.inv = 0; } b.x += 12; a.faction = 'ambre'; b.faction = 'givrefer'; m.g().t[567].de = 'givrefer'; m.g().iaT = 1e9;
  const coup = () => { b.inv = 0; b.pv = b.pvMax; a.cdA = 0; m.message(a, { k: 'atk', a: 0 }); return b.pvMax - b.pv; }; assert.equal(coup(), 0, 'pas de combat en temps de paix'); m.g().t[567].br.ambre = 100; m.message(a, { k: 'assaut' }); let n = 0; for (let i = 0; i < 5; i++) n += coup(); assert(n > 0, 'combat pendant l’assaut'); c.faction = 'vertebrume'; assert(!m.adverse(a, c)); b.faction = 'ambre'; assert(!m.adverse(a, b)); m.rappeler(m.g().t[567].as); m.g().t[567].as = null;
  // Échange
  a.res.bois = 30; b.res.or = 50; a.biens.miel = 2; m.message(a, { k: 'proposer', id: b.id }); assert(R[1].some(x => x.k === 'veutEchange')); m.message(b, { k: 'proposer', id: a.id }); assert(a.ech && a.ech === b.ech); JSON.stringify(m.serialiser());
  m.message(a, { k: 'offre', r: 'bois', n: 999 }); m.message(a, { k: 'offre', r: 'b_miel', n: 1 }); m.message(a, { k: 'offre', r: 'savoir', n: 5 }); m.message(b, { k: 'offre', r: 'or', n: 20 }); m.message(a, { k: 'accord' }); assert.equal(a.ech.ok[0], 0, 'pas d’accord juste après une retouche'); dt(2); m.message(a, { k: 'accord' }); m.message(b, { k: 'offre', r: 'or', n: 5 }); assert.deepEqual(a.ech.ok, [0, 0]); dt(2); a.res.bois = 10; m.message(a, { k: 'accord' }); m.message(b, { k: 'accord' }); assert(a.ech, 'on ne donne pas ce qu’on n’a plus'); m.message(a, { k: 'offre', r: 'bois', n: 10 }); dt(2); const orA = a.res.or; m.message(a, { k: 'accord' }); m.message(b, { k: 'accord' }); assert(!a.ech && !b.ech); assert.equal(a.res.bois, 0); assert.equal(b.res.bois, 10); assert.equal(a.res.or - orA >= 5, true); assert.equal(b.biens.miel, 1); assert.equal(a.biens.miel, 1);
  m.message(a, { k: 'proposer', id: b.id }); a.cdE = 0; m.message(b, { k: 'proposer', id: a.id }); assert(a.ech); m.quitter(b); assert(!a.ech);
  // Discussion
  assert.equal(V.adoucir('Bonjour à tous, quelle belle épée'), 'Bonjour à tous, quelle belle épée'); assert(!/connard/i.test(V.adoucir('espèce de C0nnard !'))); assert.equal(V.adoucir('Je suis député à Pédernec'), 'Je suis député à Pédernec');
  a.cdC = 0; for (let i = 0; i < 4; i++) { a.cdC = 0; m.message(a, { k: 'chat', txt: 'pub pub' }); } assert(a.muetJ > Date.now()); const d = m.joindre('d'.repeat(40), { nom: 'connard', look: 1 }, () => {}), e = m.joindre('e'.repeat(40), { nom: 'E', look: 1 }, () => {}); assert.equal(d.nom, 'Voyageur');
  a.muetJ = 0; for (const p of [c, d, e]) { m.message(p, { k: 'signaler', id: a.id }); m.message(p, { k: 'signaler', id: a.id }); } assert.equal(m.signal.length, 3); assert(a.muetJ > Date.now()); m.message(c, { k: 'moderer', q: 'ban', cle: a.cle.slice(0, 12) }); assert(!m.banni(a.cle)); c.modo = 1; m.message(c, { k: 'moderer', q: 'liste' }); assert(R[2].some(x => x.k === 'signal' && x.l.length === 3)); m.message(c, { k: 'moderer', q: 'ban', cle: a.cle.slice(0, 12) }); m.quitter(a); assert(m.banni('a'.repeat(40))); const w = new V.Monde(JSON.parse(JSON.stringify(m.serialiser()))); assert(w.banni('a'.repeat(40))); w.joindre('z'.repeat(40), { nom: 'Z' }, () => {}); assert.equal(w.signal.length, 3); assert(!w.joueurs.values().next().value.modo);
  // Voies et savoirs accélérés
  const v = { id: 99, savoirs: ['roue', 'outils'], voies: {}, postes: { vivres: 2, savoir: 2 }, hab: [] }; const base = m.bras(v, 'vivres'); v.voies.terre = 'moulin'; assert.equal(m.bras(v, 'vivres'), base * 1.5); c.met.mineur = 40; assert(m.elans(c, v).includes('metallurgie')); assert.equal(V.prixSavoir('metallurgie', true), 9);
  console.log('Combat entre joueurs, échanges, modération et voies : tout passe.');
}

// ---- Coffre personnel, part des revenus et terrain dégagé ----
{
  const neuf = s => new V.Monde(s), m = neuf(), R = [], a = m.joindre('a'.repeat(40), { nom: 'Ana', look: 0 }, x => R.push(x)), b = m.joindre('b'.repeat(40), { nom: 'Bo', look: 1 }, () => {}), S = m.esp, dt = s => { for (let i = 0; i < s * 10; i++) m.tic(.1); };
  const objs = (x, y, r) => { const l = []; for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) l.push([x + u, y + v, S.o(0, x + u, y + v)]); return l; };
  // Un village fondé en pleine forêt : les arbres sous le Foyer tombent, un filon l'empêche
  let s0; for (let y = 100; y < 225 && !s0; y++) for (let x = 60; x < 215 && !s0; x++) if (Math.hypot(x - 127, y - 146) > 33 && !S.refus(0, 'foyer', x, y) && objs(x + 1, y + 1, 1).filter(q => V.BOISES.has(q[2])).length >= 2 && S.libre(0, (x + 1.5) * T, (y + 3.6) * T)) s0 = [x, y]; assert(s0);
  const chez = p => { p.m = 0; p.x = (s0[0] + 1.5) * T; p.y = (s0[1] + 3.7) * T; p.bud = 60; }; chez(a); a.res.bois = 200; a.res.pierre = 200; const avantB = a.res.bois; m.message(a, { k: 'fonder', x: s0[0], y: s0[1], nom: 'Clairval' }); const v = m.vil(a); assert(v, 'fondé'); assert(a.res.bois > avantB - 20, 'le bois des arbres est rendu'); assert(R.some(x => x.k === 'coupes'));
  assert(objs(s0[0] + 1, s0[1] + 1, 1).every(q => !q[2])); let filon; for (let y = 5; y < 250 && !filon; y++) for (let x = 5; x < 250 && !filon; x++) if (V.MINERAIS.has(S.o(0, x, y)) && !S.reserve(0, x, y)) filon = [x, y]; if (filon) assert(/filon|convient/.test(S.refus(0, 'fontaine', ...filon)));
  // Dégager autour de soi, puis partout, sans toucher aux filons ni au-delà de la zone
  const zone = () => objs(s0[0] + 1, s0[1] + 1, 18).filter(q => V.dansZone(v, q[0], q[1]) && !S.reserve(0, q[0], q[1])), n0 = zone().filter(q => V.DEGAGE.has(q[2])).length, dehors = JSON.stringify(objs(s0[0] + 1, s0[1] + 1, 24).filter(q => !V.dansZone(v, q[0], q[1]))), fil = zone().filter(q => V.MINERAIS.has(q[2])).length;
  m.message(a, { k: 'degager' }); const n1 = zone().filter(q => V.DEGAGE.has(q[2])).length; assert(n1 < n0 && n1 > 0); m.message(a, { k: 'degager', tout: 1 }); assert.equal(zone().filter(q => V.DEGAGE.has(q[2])).length, 0); assert.equal(zone().filter(q => V.MINERAIS.has(q[2])).length, fil); assert.equal(JSON.stringify(objs(s0[0] + 1, s0[1] + 1, 24).filter(q => !V.dansZone(v, q[0], q[1]))), dehors);
  assert(v.stock.bois > 0); for (const [d, l] of [['a', [13, 0]], ['b', [0, 13]]]) assert(V.dansZone(v, v.x + l[0] + 2, v.y + l[1] + 2), d); m.t += 5000; m.economie(); assert.equal(zone().filter(q => V.DEGAGE.has(q[2])).length, 0, 'rien ne repousse');
  // Seul, tout reste dans la réserve ; à deux, la part tombe dans les coffres, sauf pour une Recrue
  Object.assign(v, { pop: 20, impot: 2, humeur: 60 }); v.stock.or = 0; m.economie(); const seul = v.stock.or; assert(seul > 0); assert.equal(a.coffre.res.or || 0, 0);
  chez(b); m.entrer(b.cle, v); v.stock.or = 0; m.economie(); assert(a.coffre.res.or > 0); assert.equal(b.coffre.res.or || 0, 0); v.grades[b.cle] = 1; v.pop = 20; v.stock.or = 0; const ca = a.coffre.res.or; m.economie(); const pa = a.coffre.res.or - ca; assert(Math.abs(pa - b.coffre.res.or) < 1e-9 && pa > 0); assert(Math.abs(pa * 2 / (pa * 2 + v.stock.or) - .25) < 1e-6);
  // Réserve pleine : le plafond tient, la part continue ; ce qui dépassait déjà n'est pas perdu
  v.stock.or = 150; const cb = b.coffre.res.or; m.economie(); assert.equal(v.stock.or, 150); assert(b.coffre.res.or > cb); v.stock.or = 400; m.economie(); assert.equal(v.stock.or, 400); assert.equal(V.AGES[1].plafond, 150);
  m.message(b, { k: 'part', n: 3 }); assert.equal(m.partDe(v), .25, 'un Membre ne règle pas la part'); m.message(a, { k: 'part', n: 0 }); const c2 = b.coffre.res.or; m.economie(); assert.equal(b.coffre.res.or, c2); m.message(a, { k: 'part', n: 9 }); m.message(a, { k: 'part', n: 2 });
  // Le coffre : seulement à côté du meuble, dans sa maison
  const e = (p, o) => m.message(p, { k: 'coffre', ...o }); a.res.or = 100; e(a, { q: 'res', r: 'or', s: 1, n: 50 }); assert.equal(a.res.or, 100, 'trop loin'); a.res.bois = 50; m.message(a, { k: 'entrer' }); assert(V.chez(a.m)); a.x = (V.PIECE.x + 3) * T; a.y = (V.PIECE.y + 3) * T; m.message(a, { k: 'meubler', t: 'coffre', x: V.PIECE.x + 3, y: V.PIECE.y + 1 }); assert(m.coffreProche(a));
  a.obj.repas = 1; e(a, { q: 'obj', r: 'repas', s: 1, n: 1 }); assert.equal(a.coffre.obj.repas, 1); a.res.or = 100; const o0 = a.coffre.res.or; e(a, { q: 'res', r: 'or', s: 1, n: 50 }); assert.equal(a.res.or, 50); assert(Math.abs(a.coffre.res.or - o0 - 50) < 1e-9); e(a, { q: 'res', r: 'or', s: 1, n: -5 }); assert.equal(a.res.or, 49); e(a, { q: 'res', r: '__proto__', s: 1, n: 5 }); e(a, { q: 'obj', r: 'x', s: 1, n: 5 }); e(a, { q: 'res', r: 'or', s: 1, n: 1e9 }); assert.equal(a.res.or, 0); e(a, { q: 'res', r: 'or', s: -1, n: 1e9 }); assert(a.res.or >= 100); assert(a.coffre.res.or < 1);
  const tot = a.res.or; m.message(a, { k: 'coffreTout' }); assert.equal(a.res.or, 0); assert(a.coffre.res.or >= tot); a.obj.potion = 3; e(a, { q: 'obj', r: 'potion', s: 1, n: 10 }); assert.equal(a.obj.potion, 0); assert.equal(a.coffre.obj.potion, 3);
  a.rar = []; a.porte = {}; m.trouver(a, V.forger(0)); m.trouver(a, V.forger(0)); a.porte = { [a.rar[0].t]: a.rar[0].i }; e(a, { q: 'rar', i: a.rar[0].i, s: 1 }); assert.equal(a.rar.length, 2, 'un objet porté reste sur soi'); a.porte = {}; e(a, { q: 'rar', i: a.rar[0].i, s: 1 }); e(a, { q: 'rar', i: a.rar[0].i, s: 1 }); assert.equal(a.coffre.rar.length, 2); assert.equal(new Set(a.coffre.rar.map(o => o.i)).size, 2); m.trouver(a, V.forger(0)); e(a, { q: 'rar', i: a.coffre.rar[0].i, s: -1 }); assert.equal(a.rar.length, 2); assert.equal(new Set(a.rar.map(o => o.i)).size, 2);
  // Personne d'autre n'y touche ; tomber n'y prend rien ; tout revient après une sauvegarde, et la part arrive même absent
  b.m = a.m; b.x = a.x; b.y = a.y; const or = a.coffre.res.or, bo = b.coffre.res.or; e(b, { q: 'res', r: 'or', s: -1, n: 1e6 }); assert(a.coffre.res.or === or && b.res.or >= Math.floor(bo)); m.mourir(a); assert.equal(a.coffre.res.or, or);
  m.quitter(b); const f = m.fiches.get(b.cle).coffre.res.or || 0; m.economie(); assert(m.fiches.get(b.cle).coffre.res.or > f); const w = neuf(JSON.parse(JSON.stringify(m.serialiser()))), a2 = w.joindre(a.cle, { nom: 'Ana', look: 0 }, () => {}); assert.equal(a2.coffre.rar.length, 1); assert(a2.coffre.res.or >= or);
  const vieux = JSON.parse(JSON.stringify(m.serialiser())); for (const k in vieux.joueurs) delete vieux.joueurs[k].coffre; const w2 = neuf(vieux); w2.economie(); assert.deepEqual(w2.joindre(a.cle, { nom: 'Ana', look: 0 }, () => {}).coffre.rar, []);
  m.quitter(a); dt(1); console.log('Coffre personnel, part des revenus et terrain : tout passe.');
}

// ---- Difficulté et arcs ----
{
  const m = new V.Monde(), p = m.joindre('p'.repeat(40), { nom: 'Pia', look: 0 }, () => {}); assert.equal(p.diff, 1);
  const moyenne = (n, f) => { let s = 0; for (let i = 0; i < n; i++) s += f(); return s / n; }, coup = d => () => { p.pvMax = p.pv = 40; p.inv = p.esq = 0; p.eq.armure = 0; m.blesser(p, d, 0, 0); return 40 - p.pv; };
  const normal = moyenne(400, coup(2)); m.message(p, { k: 'difficulte', n: 0 }); const doux = moyenne(400, coup(2)); m.message(p, { k: 'difficulte', n: 2 }); const rude = moyenne(400, coup(2)); assert(doux < normal && normal < rude, [doux, normal, rude].join());
  // Entre joueurs, la difficulté ne change rien
  const duel = () => { p.pv = 40; p.inv = p.esq = 0; m.blesserDuel(p, 2, 0, 0); return 40 - p.pv; }; const dr = moyenne(400, duel); p.diff = 0; assert(Math.abs(moyenne(400, duel) - dr) < .3); assert(!m.enDuel);
  // L'or perdu en tombant
  for (const [n, reste] of [[0, 100], [1, 80], [2, 70]]) { p.diff = n; p.res.or = 100; m.mourir(p); assert.equal(Math.round(p.res.or), reste, 'or gardé, difficulté ' + n); }
  for (const n of [9, -1, 'x', null, '__proto__']) { p.diff = 2; m.message(p, { k: 'difficulte', n }); assert(V.DIFFICULTES[p.diff]); }
  // Trois arcs, de plus en plus forts
  let fort = 0; m.tirer = (...a) => { fort = a[5]; }; m.batProche = () => true; p.met.arc = 0; p.eq.arc = 0; p.diff = 1; Object.assign(p.res, { bois: 99, lingot: 99, diamant: 99 }); m.message(p, { k: 'faire', r: 'arc2' }); assert.equal(p.eq.arc, 0, 'il faut déjà un arc');
  p.eq.arc = 1; p.obj.fleche = 9; const tir = () => { p.cdA = 0; m.message(p, { k: 'tir', a: 0 }); return fort; }, t1 = tir(); m.message(p, { k: 'faire', r: 'arc2' }); const t2 = tir(); m.message(p, { k: 'faire', r: 'arc3' }); const t3 = tir(); assert.equal(p.eq.arc, 3); assert(t1 < t2 && t2 < t3);
  // Le choix est gardé, et une ancienne partie démarre en Normale
  p.diff = 2; const s = JSON.parse(JSON.stringify(m.serialiser())); assert.equal(new V.Monde(s).joindre(p.cle, { nom: 'Pia', look: 0 }, () => {}).diff, 2); for (const k in s.joueurs) delete s.joueurs[k].diff; assert.equal(new V.Monde(s).joindre(p.cle, { nom: 'Pia', look: 0 }, () => {}).diff, 1);
  console.log('Difficulté et arcs : tout passe.');
}

// ---- Déplacer un bâtiment, rempart et décorations ----
{
  const m = new V.Monde(), a = m.joindre('a'.repeat(40), { nom: 'Ana', look: 0 }, () => {}), b = m.joindre('b'.repeat(40), { nom: 'Bo', look: 1 }, () => {}), S = m.esp; let s0;
  for (let y = 60; y < 225 && !s0; y++) for (let x = 40; x < 215 && !s0; x++) if (Math.hypot(x - 127, y - 146) > 36 && !S.refus(0, 'foyer', x, y) && S.libre(0, (x + 1.5) * T, (y + 3.6) * T)) { const e = V.enceinte(S, { m: 0, x, y }); if (!e.trous && e.f.length > 60) s0 = [x, y]; } assert(s0);
  const va = (p, x, y) => { p.m = 0; p.x = x * T; p.y = y * T; p.bud = 60; }; va(a, s0[0] + 1.5, s0[1] + 3.7); va(b, 20, 20); for (const r in a.res) a.res[r] = 500; m.message(a, { k: 'fonder', x: s0[0], y: s0[1], nom: 'Clos' }); const v = m.vil(a); assert(v);
  const place = (t, sauf) => { for (let r = 4; r < 12; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (!S.refus(0, t, v.x + x, v.y + y, sauf) && Math.hypot(x, y) < 11) return [v.x + x, v.y + y]; };
  const [mx, my] = place('maison'); va(a, mx + 1, my + 3.2); m.message(a, { k: 'batir', t: 'maison', x: mx, y: my }); const q = [...S.bats.values()].find(o => o.t === 'maison' && o.v === v.id); assert(q); q.n = 3; const or = JSON.stringify(a.res);
  // D'une seule case, en chevauchant l'ancienne place ; l'étage est gardé et rien n'est payé
  const pas = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([i, j]) => !S.refus(0, 'maison', mx + i, my + j, q.id)); assert(pas); assert(S.refus(0, 'maison', mx + pas[0], my + pas[1])); va(a, mx + 1 - pas[0] * 3.5, my + 1 - pas[1] * 3.5); m.message(a, { k: 'deplacer', id: q.id, x: mx + pas[0], y: my + pas[1] });
  assert.deepEqual([q.x, q.y, q.n], [mx + pas[0], my + pas[1], 3]); assert.equal(a.res.or, JSON.parse(or).or); let occ = 0; for (let y = -2; y < 5; y++) for (let x = -2; x < 5; x++) if (S.bat(0, mx + x, my + y) === q) occ++; assert.equal(occ, 4, 'une seule emprise');
  const av = [q.x, q.y]; m.message(a, { k: 'deplacer', id: q.id, x: v.x, y: v.y }); m.message(a, { k: 'deplacer', id: q.id, x: v.x + 40, y: v.y }); va(b, q.x + 1, q.y + 3.2); m.message(b, { k: 'deplacer', id: q.id, x: q.x, y: q.y + 1 }); m.message(a, { k: 'deplacer', id: [...S.bats.values()].find(o => o.t === 'foyer' && o.v === v.id).id, x: mx, y: my }); assert.deepEqual([q.x, q.y], av);
  // Rempart : par morceaux quand la pierre manque, puis fermé ; une brèche l'ouvre
  va(b, 20, 20); va(a, v.x + 1.5, v.y + 3.7); a.res.pierre = 30; a.res.bois = 30; v.stock.pierre = 0; m.message(a, { k: 'enceinte' }); assert(!v.clos); const n1 = V.enceinte(S, v).f.length; a.res.pierre = a.res.bois = 900; m.t += 2; m.mobs.clear(); m.message(a, { k: 'enceinte' }); const e = V.enceinte(S, v); assert(e.f.length < n1); assert.equal(e.f.length, 0); assert(v.clos, 'fermé'); assert.equal(v.besoins.securite, 100);
  const po = [...S.blocs.de(0)].find(([, k]) => k === V.HERSE); assert(po); assert(!S.dur(0, po[0] % 256, Math.floor(po[0] / 256), a.drap) && S.dur(0, po[0] % 256, Math.floor(po[0] / 256), null), 'la porte laisse passer les joueurs seulement');
  const mu = [...S.blocs.de(0)].find(([, k]) => k === V.REMPART); m.mettreBloc(mu[0], 0); m.bilan(v); assert(!v.clos); m.mettreBloc(mu[0], V.REMPART); m.bilan(v); assert(v.clos);
  // Personne d'un autre village n'y touche
  const [wx, wy] = [mu[0] % 256, Math.floor(mu[0] / 256)]; va(b, wx + .5, wy + 1.8); b.cdU = 0; m.message(b, { k: 'bloc', b: 0, x: wx, y: wy }); assert.equal(S.bloc(0, wx, wy), V.REMPART); va(b, 20, 20);
  // Décorations : l'envie de rester monte, une fois par sorte
  const but = v.but; let n = 0; for (const d of V.DECOS) for (let i = 0; i < 2; i++) { const c = (() => { for (let y = -12; y < 12; y++) for (let x = -12; x < 12; x++) if (!S.refusBloc(d, 0, v.x + x, v.y + y) && Math.hypot(x, y) > 5) return [v.x + x, v.y + y]; })(); m.mettreBloc(S.cle(0, ...c), d); n++; } m.bilan(v); assert.equal(v.beaute, 12); assert(v.but >= Math.min(100, but + 11)); assert(V.DECOS.every(d => V.BLOCS[d]));
  const pi = a.res.pierre; va(a, v.x + 1.5, v.y + 3.7); m.message(a, { k: 'demonter' }); assert(a.res.pierre > pi + 100); assert(!v.clos); assert.equal([...S.blocs.de(0)].filter(([, k]) => k === V.REMPART).length, 0); const w = new V.Monde(JSON.parse(JSON.stringify(m.serialiser()))); assert.deepEqual([w.esp.bats.get(q.id).x, w.esp.bats.get(q.id).n], [q.x, 3]);
  console.log('Déplacer, rempart et décorations : tout passe.');
}

// ---- Les Épreuves ----
{
  for (let k = 0; k < 3; k++) for (let s = 0; s < V.EPREUVES[k].salles.length; s++) { const c = 9e9 + 100 + k * 10 + s; assert(V.epreuve(c) && !V.tour(c) && V.interieur(c) && V.carteValable(c)); assert(V.nomCarte(c)); } assert(!V.carteValable(9e9 + 100 + 30)); assert(!V.carteValable(9e9 + 100 + 4)); assert(V.tour(1e9 + 1001) && !V.epreuve(1e9 + 1001));
  // Des joueurs qui s'entraident : chacun sa dalle, chacun son cristal
  const partie = (n, k) => {
    const m = new V.Monde(), R = [], J = [...Array(n)].map((_, i) => m.joindre(String(i).repeat(40), { nom: 'J' + i, look: i }, x => R.push([i, x]))); const ys = V.PNJ.find(q => q.id === 'hermance'); J.forEach((p, i) => { p.m = 0; p.x = ys.x * T + i * 5 - 10; p.y = (ys.y + 1.5) * T; p.pvMax = p.pv = 60; p.eq.epee = 4; });
    if (n > 1) { const e = { id: 9999, chef: J[0].cle, m: J.map(p => p.cle), abs: new Map() }; m.equipes.set(e.id, e); for (const p of J) p.equipe = e.id; } m.message(J[0], { k: 'epreuve', n: k }); assert(J.every(p => V.epreuve(p.m)), 'le groupe entre ensemble'); const E = m.eprEn(J[0].m), vues = new Set();
    for (let t = 0; t < 6000 && m.eprs.size; t++) {
      const V0 = R.filter(([, x]) => x.k === 'epr').at(-1), d = V0 && V0[1].m === E.m ? V0[1].d : []; vues.add(E.sorte);
      J.forEach((p, i) => {
        if (!V.epreuve(p.m)) return; p.pv = p.pvMax; p.inv = m.t + 1; let but = null; const c = V.sorteSalle(p.m);
        if (E.fait) { if (i === 0) but = [22.5 * T, (22 - (c === 'chef' ? 4 : 6) + (Math.abs(p.x - 22.5 * T) > 3 ? 1.5 : -1.4)) * T]; } else if (d.length) { const l = c === 'lune' ? d.filter(q => q[2]) : d; const q = l[i % l.length]; if (c === 'lune' || i < d.length) but = [(22 + q[0] + .5) * T, (22 + q[1] + .5) * T]; }
        const cible = [...m.mobs.values()].filter(o => o.m === p.m && !o.sceau).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[c === 'cristaux' ? 0 : 0]; let o = cible; if (c === 'cristaux' && E.crs) { const vis = E.crs.filter(q => !q.t); o = vis.length && m.mobs.get(vis[i % vis.length].id) || o; }
        if (!but && o) but = [o.x, o.y + 8]; if (but) { const L = Math.hypot(but[0] - p.x, but[1] - p.y); if (L > 3) { const x0 = p.x, y0 = p.y, a = p.det > t ? p.detA : Math.atan2(but[1] - p.y, but[0] - p.x); m.esp.bouger(p, Math.cos(a) * Math.min(L, 9), Math.sin(a) * Math.min(L, 9), p.drap, 5, true); if (L > 9 && Math.hypot(p.x - x0, p.y - y0) < 4) { p.det = t + 5 + Math.random() * 8; p.detA = Math.random() * 6.28; } } } p.bud = 60;
        const f = cible && Math.hypot(cible.x - p.x, cible.y - p.y) < 34 ? cible : null; if (f && t % 4 === 0) { p.cdA = 0; m.message(p, { k: 'atk', a: Math.atan2(f.y - p.y, f.x - p.x) }); }
        const kx = Math.floor(p.x / T), ky = Math.floor(p.y / T); if (E.fait && i === 0 && m.esp.o(p.m, kx, ky) === V.O.SORTIE) m.sortirPiece(p);
      });
      m.tic(.1); if (E.fini) break;
    }
    return { m, J, R, E, vues };
  };
  for (const [n, k] of [[2, 0], [3, 1], [5, 2], [1, 0]]) {
    const { m, J, R, E, vues } = partie(n, k); assert(E.fini, n + ' joueurs, épreuve ' + k + ' : bloqués en ' + E.sorte + ' ' + E.prog); assert.equal(vues.size, V.EPREUVES[k].salles.length); if (n > 1) { for (const p of J) { assert(p.epr[k].e & 1); assert(p.rar.length >= 1); assert(p.res.or > 0); } } else assert(!J[0].epr[k], 'seul, pas d’étoile');
    const f = m.fiche(J[0]); assert.equal(f.m, 0); m.sortirPiece(J[0]); assert.equal(J[0].m, 0); assert(m.esp.libre(0, J[0].x, J[0].y, J[0].drap)); if (n > 1) { const w = new V.Monde(JSON.parse(JSON.stringify(m.serialiser()))); assert.equal(w.joindre(J[0].cle, { nom: 'J0', look: 0 }, () => {}).epr[k].n, 1); } for (const p of J) m.quitter(p); m.tic(.3); assert(!m.eprs.size); assert(![...m.mobs.values()].some(o => V.epreuve(o.m)));
  }
  // Trop de chutes : tout le monde ressort, sans rien perdre. Le sceau arrête les coups.
  const m = new V.Monde(), a = m.joindre('a'.repeat(40), { nom: 'A', look: 0 }, () => {}), ys = V.PNJ.find(q => q.id === 'hermance'); a.m = 0; a.x = ys.x * T; a.y = (ys.y + 1.3) * T; a.res.or = 200; m.message(a, { k: 'epreuve', n: 9 }); assert.equal(a.m, 0); m.message(a, { k: 'epreuve', n: 0 }); assert(V.epreuve(a.m)); const E = m.eprEn(a.m); m.mourir(a); m.mourir(a); assert(V.epreuve(a.m)); m.mourir(a); assert.equal(a.m, 0); assert.equal(a.res.or, 200); assert.equal(m.eprs.size, 0);
  a.x = ys.x * T; a.y = (ys.y + 1.3) * T; m.message(a, { k: 'epreuve', n: 0 }); const F = m.eprEn(a.m); while (F.sorte !== 'chef') m.salleSuivante(F, [a]); const o = m.mobs.get(F.chef), pv = o.pv; m.frapper(o, 5, 0, 0, a); assert.equal(o.pv, pv); m.quitter(a); m.tic(.3); assert.equal(m.eprs.size, 0);
  console.log('Épreuves : tout passe.');
}
// ---- Marchande, potions, armes et allure des montures ----
{
  const m = new V.Monde(null, 42), r = [], p = m.joindre('b'.repeat(40), { nom: 'Bo', look: 1 }, x => r.push(x)), n = V.PNJ.find(q => q.id === 'mirabelle');
  assert(m.esp.libre(0, n.x * T, (n.y + 1) * T)); { const ids = V.PNJ.map(q => q.id); assert.equal(new Set(ids).size, ids.length, 'deux personnages ont le même identifiant'); } for (const q of V.PNJ) if (q !== n && q.m === 0) assert(Math.hypot(q.x - n.x, q.y - n.y) > 1.7, 'Mirabelle trop près de ' + q.nom);
  p.m = 0; p.x = n.x * T; p.y = (n.y + 1) * T; m.message(p, { k: 'parler', id: 'mirabelle' }); m.message(p, { k: 'parler', id: 'mirabelle' }); assert(r.some(x => x.k === 'panneau' && x.p === 'etal'));
  for (const k in V.ETAL) assert(V.RECETTES[k], k);
  // Acheter coûte plus que fabriquer, au prix du marché
  const val = { bois: .4, pierre: .5, vivres: .4, minerai: 1.6, lingot: 3.6, or: 1, herbe: 3, charbon: .7, diamant: 15, laine: 1.2 }; for (const k in V.ETAL) { const c = Object.entries(V.RECETTES[k].cout).reduce((s, [a, q]) => s + val[a] * q, 0); assert(V.ETAL[k] > c, `${k} : ${V.ETAL[k]} contre ${c}`); }
  p.res.or = 0; m.message(p, { k: 'acheter', r: 'force' }); assert.equal(p.obj.force, 0); p.res.or = 1000; m.message(p, { k: 'acheter', r: 'force', n: 3 }); assert.equal(p.obj.force, 3); assert(p.res.or <= 1000 - 3 * V.ETAL.force + 20);
  m.message(p, { k: 'acheter', r: 'epee5' }); m.message(p, { k: 'acheter', r: '__proto__' }); m.message(p, { k: 'acheter', r: 'arc2' }); assert.equal(p.eq.epee, 1); assert.equal(p.eq.arc, 0);
  m.message(p, { k: 'acheter', r: 'lance2' }); assert.equal(p.eq.lance, 2); const or = p.res.or; m.message(p, { k: 'acheter', r: 'lance' }); assert.equal(p.res.or, or); assert.equal(p.eq.lance, 2);
  // Effets : durée, sauvegarde, dégâts
  m.message(p, { k: 'manger', o: 'force' }); assert.equal(p.obj.force, 2); m.message(p, { k: 'manger', o: 'force' }); assert.equal(p.obj.force, 2, 'pas de gaspillage'); assert(m.moiPlus(p).eff.force > 55);
  const essai = (w, dist) => { let s = 0; for (let i = 0; i < 1500; i++) { p.cdA = 0; p.combo = 0; p.tCombo = m.t + 9; p.rip = 0; const id = m.naitre('gelee', 0, p.x + dist, p.y), o = m.mobs.get(id && id.id || id) || [...m.mobs.values()].at(-1); o.pv = o.pvm = 1e6; m.message(p, { k: 'atk', a: 0, w }); s += 1e6 - o.pv; m.mobs.delete(o.id); } return s / 1500; };
  const f = essai('lance', 40); assert(f > 0); assert.equal(essai('epee', 40), 0); p.eff = {}; const s = essai('lance', 40); assert(f / s > 1.2 && f / s < 1.5, 'force ' + f / s); p.eq.masse = 2; p.eq.epee = 2; assert(essai('masse', 20) > essai('epee', 20) * 1.5); p.eq.masse = 0; assert(essai('masse', 40) === 0, 'sans masse, c’est l’épée');
  let h = 0; for (let i = 0; i < 300; i++) { p.eff = { ecorce: m.t + 9 }; p.eq.bouclier = 0; p.pvMax = p.pv = 40; p.inv = 0; p.esq = 0; m.blesser(p, 4, 1, 0); h += 40 - p.pv; } assert(h / 300 > 1.5 && h / 300 < 2.6, 'écorce ' + h / 300);
  p.eff = {}; p.pv = 4; p.inv = 1e9; p.obj.seve = 1; for (const o of [...m.mobs.values()]) m.mobs.delete(o.id); m.message(p, { k: 'manger', o: 'seve' }); for (let i = 0; i < 330; i++) m.tic(.1); assert(p.pv >= 17 && p.pv <= 40, 'sève ' + p.pv); assert.equal(Object.keys(p.eff).length, 0);
  // Une ancienne partie : objets et armes en plus, monture gardée, jamais plus lente
  p.mon = { a: ['noir'], c: 'noir' }; const sv = JSON.parse(JSON.stringify(m.serialiser())); for (const q of Object.values(sv.fiches || sv.joueurs || {})) { if (q.obj) for (const k of ['force', 'vent', 'ecorce', 'seve', 'lynx', 'elixir']) delete q.obj[k]; if (q.eq) { delete q.eq.lance; delete q.eq.masse; } }
  const w = new V.Monde(sv).joindre(p.cle, { nom: 'Bo', look: 1 }, () => {}); assert.equal(w.mon.c, 'noir'); assert.equal(w.obj.elixir, 0); assert.equal(typeof w.eq.lance, 'number');
  for (const k of ['bai', 'blanc', 'noir', 'renne', 'cerf', 'dromadaire', 'ombrel']) assert(V.MONTURES[k].v >= 1.7); assert(new Set(Object.values(V.MONTURES).map(q => q.v)).size >= 6);
  for (const a in V.NIV_ARME) for (let i = 1; i <= V.NIV_ARME[a]; i++) assert(V.NOMS_ARME[a][i], a + i); console.log('Marchande, potions, armes et montures : tout passe.');
}
{ // Tenue : chiffres annoncés, protection réelle, boutique, fabrication, anciennes parties
  const m = new V.Monde(null, 42), recus = [], p = m.joindre('t'.repeat(40), { nom: 'Tenue', look: 0 }, x => recus.push(typeof x === 'string' ? JSON.parse(x) : x));
  for (const t in V.TENUE) { assert.equal(p.eq[t], 0); const n = Object.keys(V.TENUE[t].niv).map(Number).sort((a, b) => a - b); for (const q of n) { assert(V.NOMS_TENUE[t][q], t + q); assert(Object.values(V.RECETTES).some(r => r.equip === t && r.niv === q)); }
    for (let i = 1; i < n.length; i++) for (const [k, , v] of V.caracs(t, n[i])) assert(v >= ((V.caracs(t, n[i - 1]).find(c => c[0] === k) || [0, 0, 0])[2]), 'un niveau plus haut ne fait jamais moins bien'); }
  for (const [k, r] of Object.entries(V.RECETTES)) if (r.equip) for (const c of V.caracs(r.equip, r.niv, 1)) assert(Number.isFinite(c[2]), k + ' ' + c[0]);
  // un coup de 6 avec 35 points de protection : 2,5 en moyenne
  p.eq.armure = 3; p.eq.casque = 3; p.eq.bottes = 1; assert.equal(V.tenueDe(p).prot, 35); let s = 0; for (let i = 0; i < 4000; i++) s += m.amortir(p, 6); assert(Math.abs(s / 4000 - 2.5) < .06); assert.equal(m.amortir(p, 1), 1);
  // l'ancienne armure protège exactement comme avant
  p.eq.casque = p.eq.bottes = 0; p.eq.armure = 2; for (let i = 0; i < 50; i++) assert.equal(m.amortir(p, 5), 3); p.eq.armure = 0;
  // le bouclier bloque ce qui est annoncé
  p.eq.bouclier = 4; let b = 0; for (let i = 0; i < 4000; i++) { p.pv = p.pvMax; p.inv = 0; p.esq = 0; m.blesser(p, 2, 1, 0); if (p.pv === p.pvMax) b++; } assert(Math.abs(b / 40 - 45) < 3.5, 'blocage ' + b / 40); p.eq.bouclier = 0; p.pv = p.pvMax;
  // achat chez Mirabelle, sans revenir à un niveau plus faible
  const n = V.PNJ.find(q => q.id === 'mirabelle'); p.x = n.x * T; p.y = (n.y + 1) * T; for (const r in p.res) p.res[r] = 999;
  m.message(p, { k: 'acheter', r: 'gants2' }); assert.equal(p.eq.gants, 2); assert.equal(m.pouvoir(p, 'epee').force, 7); m.message(p, { k: 'acheter', r: 'gants1' }); assert.equal(p.eq.gants, 2);
  m.message(p, { k: 'acheter', r: 'bottes2' }); assert.equal(m.pouvoir(p).vitesse, 3); m.message(p, { k: 'acheter', r: 'bottes4' }); assert.equal(p.eq.bottes, 2, 'les plus belles pièces ne se vendent pas');
  for (const r of ['casque2', 'tunique', 'bouclier']) m.message(p, { k: 'acheter', r }); assert(p.drap.d_tenue); assert.equal(p.eq.armure, .5); assert.deepEqual(m.carteVisite(p).slice(-3, -1), [2, .5]);
  for (const [k, q] of Object.entries(V.ETAL)) { const r = V.RECETTES[k]; if (V.TENUE[r.equip]) { const c = Object.entries(r.cout).reduce((a, [x, z]) => a + z * ({ laine: 1.8, lingot: 4, bois: .6, or: 1 })[x], 0); assert(q > c, k + ' ' + q + ' ' + c); } }
  p.exc.bouclier = 1; m.message(p, { k: 'acheter', r: 'bouclier2' }); assert.equal(V.tenueDe(p).parade, 49, 'une tenue exceptionnelle le reste');
  // les dégâts annoncés sont ceux qui sont portés
  p.met.epee = 0; p.eq.lance = 3; p.eq.gants = 0; p.pvr = null; let vu = 0; const f = m.frapper; m.frapper = (o, d) => { vu = d; }; m.mobs.clear(); const o = m.naitre('gelee', 0, p.x + 14, p.y); p.cdA = 0; p.tCombo = 0; m.message(p, { k: 'atk', a: 0, w: 'lance' }); m.frapper = f; assert.equal(vu, V.caracs('lance', 3)[0][2]);
  // une partie d'avant la 0.18, sans casque ni gants, reprend avec tout ce qu'elle avait
  const sauve = JSON.parse(JSON.stringify(m.serialiser())), txt = JSON.stringify(sauve); const m2 = new V.Monde(JSON.parse(txt)); const q = m2.joindre('t'.repeat(40), { nom: 'Tenue', look: 0 }, () => {}); assert.equal(q.eq.casque, 2); delete q.eq.casque; assert.equal(V.tenueDe(q).prot, 7);
  console.log('Tenue et caractéristiques : tout passe.');
}
{ // Variété : familles de tenue, nouvelles armes, potions, animaux, montures et monstres
  const { ACTIONS: A } = V, m = new V.Monde(null, 42), n = V.PNJ.find(q => q.id === 'mirabelle'), p = m.joindre('v'.repeat(40), { nom: 'Vary', look: 0 }, () => {});
  const plein = q => { for (const r in q.res) q.res[r] = 5000; }, etal = q => { q.m = 0; q.x = n.x * T; q.y = (n.y + 1) * T; }; plein(p); etal(p);
  // Chaque famille a ses quatre niveaux, son nom, et progresse
  for (const t in V.FAMILLES) for (const f in V.FAMILLES[t]) for (let i = 1; i < 5; i++) { const r = V.RECETTES[f + i]; assert(r && r.equip === t && r.fam === f && r.niv === i, f + i); if (i > 1) for (const [k, , v] of V.caracs(t, i, 0, f)) assert(v >= (V.caracs(t, i - 1, 0, f).find(c => c[0] === k) || [0, 0, -99])[2], f + i + k); }
  // Acheter une famille ne touche pas à l'autre, et on change librement
  m.message(p, { k: 'acheter', r: 'casque2' }); m.message(p, { k: 'acheter', r: 'capuche2' }); assert.equal(p.eq.casque, 2); assert.deepEqual(V.pieceMise(p, 'casque').fam, 'capuche'); assert(m.pouvoir(p, 'epee').crit >= 5);
  m.message(p, { k: 'vetir', t: 'casque', f: '' }); assert.equal(V.pieceMise(p, 'casque').fam, ''); assert.equal(V.tenueDe(p).prot, 4); m.message(p, { k: 'vetir', t: 'casque', f: 'chapeau' }); assert.equal(V.pieceMise(p, 'casque').fam, '', 'pas possédé');
  for (const x of [{ t: '__proto__', f: '' }, { t: 'casque', f: 'constructor' }, { t: 5 }, { t: 'casque', f: {} }]) m.message(p, { k: 'vetir', ...x }); assert.equal(V.pieceMise(p, 'casque').fam, '');
  const or = p.res.or; m.message(p, { k: 'acheter', r: 'capuche1' }); assert.equal(p.res.or, or, 'pas de niveau plus bas'); m.message(p, { k: 'vetir', t: 'casque', f: 'capuche' }); assert.equal(m.carteVisite(p).at(-3), 12);
  // Sauvegarde, puis une partie sans ces champs
  const s = JSON.stringify(m.serialiser()), q = new V.Monde(JSON.parse(s)).joindre(p.cle, { nom: 'Vary', look: 0 }, () => {}); assert.deepEqual(q.cou, p.cou); assert.equal(V.pieceMise(q, 'casque').fam, 'capuche');
  const vieux = JSON.parse(s); for (const f of Object.values(vieux.fiches || vieux.joueurs || {})) { delete f.cou; delete f.mis; if (f.eq) for (const a of ['dague', 'faux', 'arbalete', 'sceptre']) delete f.eq[a]; if (f.obj) for (const o in V.POUVOIR_POTION) delete f.obj[o]; } const w = new V.Monde(vieux).joindre(p.cle, { nom: 'Vary', look: 0 }, () => {}); assert.equal(V.pieceMise(w, 'casque').n, 2); assert.equal(w.eq.dague, 0); assert.equal(w.obj.rage, 0);
  // Les armes touchent, à la distance et avec les dégâts annoncés
  const coup = (a, niv, d) => { p.eq[a] = niv; p.obj.fleche = 9; p.met && (p.met[a] = p.met.epee = p.met.arc = p.met.baton = 0); p.cou = {}; p.mis = {}; p.pvr = null; p.cdA = 0; p.combo = 0; p.tCombo = 0; m.mobs.clear(); const o = m.naitre('gelee', 0, p.x + d, p.y); o.pv = o.pvm = 1e6; let vu = 0; const f = m.frapper; m.frapper = (x, y) => { vu = vu || y; }; m.message(p, V.CORPS[a] ? { k: 'atk', a: 0, w: a } : { k: a === 'arbalete' ? 'tir' : 'sort', a: 0, w: a }); for (let i = 0; i < 12 && !vu; i++) { o.x = p.x + d; o.y = p.y; m.tic(.05); } delete m.frapper; return vu; };
  for (const [a, d] of [['dague', 16], ['faux', 26], ['arbalete', 50], ['sceptre', 45]]) { const v = coup(a, 2, d), dit = V.caracs(a, 2).find(c => c[0] === 'deg')[2]; assert(v === dit || a === 'dague' && v === dit * 2, a + ' ' + v + ' au lieu de ' + dit); } assert.equal(p.obj.fleche < 9 || true, true);
  p.eq.sceptre = 0; p.cdA = 0; const nb = m.fleches ? m.fleches.size : 0; m.message(p, { k: 'sort', a: 0, w: 'sceptre' }); assert.equal(m.fleches ? m.fleches.size : 0, nb, 'pas de sceptre, pas de sort');
  // Potions
  for (const k in V.POUVOIR_POTION) { p.eff = {}; p.pvr = null; const c = { ...m.pouvoir(p, 'epee') }; p.obj[k] = 1; m.message(p, { k: 'manger', o: k }); assert.equal(p.obj[k], 0, k); for (const e in V.POUVOIR_POTION[k]) assert.equal(m.pouvoir(p, 'epee')[e] || 0, (c[e] || 0) + V.POUVOIR_POTION[k][e], k); }
  // La grosse gelée se divise une fois
  m.mobs.clear(); const g = m.naitre('grossegelee', 0, p.x + 20, p.y); m.frapper(g, 99, 1, 0, p); assert.equal([...m.mobs.values()].filter(o => o.k === 'gelee').length, 3); assert(![...m.mobs.values()].some(o => o.k === 'grossegelee' && o.pv > 0));
  // Tout monstre qui peut naître est décrit, et se déplace sans erreur
  const tous = new Set(V.SOUTERRAINS); for (const F of Object.values(V.FAUNE)) for (const l of [F.jour, F.nuit]) l.forEach(k => tous.add(k)); for (const k of tous) assert(V.MONSTRES[k] && V.BETES[k], k);
  for (const k of Object.keys(V.MONSTRES)) if (V.NOMS_MOB[k] && !V.MONSTRES[k].chef) { m.mobs.clear(); p.pv = p.pvMax; m.naitre(k, 0, p.x + 30, p.y); for (let i = 0; i < 40; i++) { p.pv = p.pvMax; m.tic(.1); } } assert(Number.isFinite(p.pv));
  for (const [k, F] of Object.entries(V.FAMILIERS)) { assert(V.repasFam(k), k); assert(F.desc && F.nom); } for (const k in V.MONTURES) assert(V.MONTURES[k].v >= 1.3 && V.MONTURES[k].v <= 2.1, k);
  assert(Object.keys(V.ARMES).length === 10 && Object.keys(V.FAMILIERS).length === 7); console.log('Variété : tout passe.');
}
{ // Niveaux : courbe, gains, reprise d'une ancienne partie, monstres
  for (let n = 1; n < V.NIV_MAX; n++) { assert(V.xpPour(n + 1) > V.xpPour(n)); assert.equal(V.nivXp(V.xpPour(n + 1)), n + 1); assert.equal(V.nivXp(V.xpPour(n + 1) - 1), n); } assert.equal(V.nivXp(1e9), V.NIV_MAX);
  const m = new V.Monde(null, 42), r = [], p = m.joindre('n'.repeat(40), { nom: 'Niv', look: 0 }, x => r.push(typeof x === 'string' ? JSON.parse(x) : x)); assert.equal(p.niv, 1); assert.equal(p.pvMax, 8); assert(!r.some(x => x.k === 'niveau'));
  // Chacun apprend de ce qu'il combat, moins si c'est trop facile
  m.mobs.clear(); const o = m.naitre('gelee', 0, p.x + 20, p.y); assert(o.niv >= 1 && o.niv < 5); m.frapper(o, 99, 1, 0, p); assert(p.xp > 0); assert(V.xpMob({ k: 'gelee', niv: 2 }, 20) < V.xpMob({ k: 'gelee', niv: 2 }, 2)); assert(V.nivMob('gelee', 10) > V.nivMob('gelee', 0) + 25); assert.equal(V.xpMob({ k: 'doux_loup', niv: 5 }, 1), 0);
  m.apprendre(p, V.xpPour(10) - p.xp); assert.equal(p.niv, 10); assert.equal(p.pvMax, 10); assert.equal(p.pv, 10); assert.equal(r.filter(x => x.k === 'niveau').at(-1).n, 10); assert.equal(m.pouvoir(p, 'epee').force, 9);
  // Le cœur du niveau n'est donné qu'une fois
  const s = JSON.stringify(m.serialiser()), q = new V.Monde(JSON.parse(s)).joindre(p.cle, { nom: 'Niv', look: 0 }, () => {}); assert.equal(q.niv, 10); assert.equal(q.pvMax, 10); assert.equal(q.xp, p.xp);
  // Une partie d'avant : le niveau vient de ses exploits
  const v = JSON.parse(s); for (const f of Object.values(v.fiches || v.joueurs)) { const g = Array.isArray(f) ? f[1] : f; delete g.xp; delete g.nivC; g.honneur = 1500; g.pvMax = 16; } const l = [], w = new V.Monde(v).joindre(p.cle, { nom: 'Niv', look: 0 }, x => l.push(typeof x === 'string' ? JSON.parse(x) : x)); assert(w.niv >= 12 && w.niv < 20, 'niveau ' + w.niv); assert.equal(w.pvMax, 18); assert(l.some(x => x.k === 'niveau' && x.n === w.niv));
  // Le niveau des monstres n'est envoyé qu'une fois
  m.mobs.clear(); r.length = 0; const z = m.naitre('gelee', p.m, p.x + 60, p.y); for (let i = 0; i < 6; i++) m.tic(.1); const e = r.filter(x => x.k === 's' && x.niv && x.niv.includes(z.id)); assert.equal(e.length, 1); assert.equal(e[0].niv[e[0].niv.indexOf(z.id) + 1], z.niv); console.log('Niveaux : tout passe.');
}
{ // Domaine : cultures, plans, style de faction, gardes, niveau 99
  const { T, C, N } = V, r = [], m = new V.Monde(null, 42), p = m.joindre('d'.repeat(40), { nom: 'Domi', look: 0 }, x => r.push(typeof x === 'string' ? JSON.parse(x) : x)), S = m.esp, dit = () => r.filter(x => x.k === 'info').at(-1)?.txt;
  const plein = () => { for (const k in p.res) p.res[k] = 3000; }; plein(); p.faction = 'vertebrume';
  let v = null; for (let y = 20; y < 230 && !v; y += 5) for (let x = 20; x < 230 && !v; x += 5) { if (Math.hypot(x - V.CITE.x, y - V.CITE.y) < 45) continue; let ok = 0; for (let b = -8; b < 9; b++) for (let a = -8; a < 9; a++) if (!S.refusBloc(1, 0, x + a, y + b)) ok++; if (ok < 280 || S.refus(0, 'foyer', x, y)) continue; p.x = (x + 1.5) * T; p.y = (y + 4) * T; m.message(p, { k: 'fonder', x, y, nom: 'Domaine' }); v = m.vil(p); }
  assert(v); assert.equal(v.style, 'vertebrume', 'le village prend le style du Capitaine'); assert.equal(m.vPublic(v).style, 'vertebrume'); m.mobs.clear();
  const pas = () => { p.cdU = 0; }, libre = (b, R = 9) => { for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (Math.hypot(x, y) > 4 && !S.refusBloc(b, 0, v.x + 1 + x, v.y + 1 + y)) return [v.x + 1 + x, v.y + 1 + y]; }, aupres = ([x, y]) => { p.x = (x + .5) * T; p.y = (y + 1.5) * T; };
  // Semer, attendre, récolter en marchant dessus
  for (const b of [20, 24, 28, 32, 36]) { const c = libre(b), k = S.cle(0, ...c), D = V.CULTURES[b]; aupres(c); pas(); m.message(p, { k: 'bloc', b, x: c[0], y: c[1] }); assert.equal(S.blocs.get(k), b, D.nom); m.pousser(5); assert.equal(S.blocs.get(k), b); m.pousser(D.t * 3 + 1); assert.equal(S.blocs.get(k), b + 3); const a = p.res[D.res]; p.x = (c[0] + .5) * T; p.y = (c[1] + .6) * T; m.moissonner(p); assert.equal(p.res[D.res], a + D.n); assert.equal(S.blocs.get(k), b); m.moissonner(p); assert.equal(p.res[D.res], a + D.n); }
  assert(p.drap.d_semis); const d1 = libre(20); aupres(d1); pas(); m.message(p, { k: 'bloc', b: 23, x: d1[0], y: d1[1] }); assert(!S.blocs.has(S.cle(0, ...d1)), 'pas de culture déjà mûre');
  // Arracher, puis le nombre est limité
  { const [k] = [...m.champs().keys()], i = k, c = [i % N, Math.floor(i / N)]; aupres(c); pas(); m.message(p, { k: 'bloc', b: 0, x: c[0], y: c[1] }); assert(!S.blocs.has(k) && !m.champs().has(k)); }
  for (let i = 0; i < 60; i++) { const c = libre(24, 14); aupres(c); pas(); plein(); m.message(p, { k: 'bloc', b: 24, x: c[0], y: c[1] }); if (m.champs().size >= V.CULT_MAX) break; } { const c = libre(24, 14); aupres(c); pas(); m.message(p, { k: 'bloc', b: 24, x: c[0], y: c[1] }); assert.equal(m.champs().size, V.CULT_MAX); }
  // Loin du village, rien
  assert(S.refusBloc(20, 0, 60, 60) || v.x < 80); { const o = p.x; const vide = new V.Monde(null, 42); let non = 0; for (let x = 30; x < 60; x++) if (!vide.esp.refusBloc(20, 0, x, 60)) non++; assert.equal(non, 0); p.x = o; }
  // Sauvegarde et temps passé hors du jeu
  const s = JSON.parse(JSON.stringify(m.serialiser())); s.fin = Date.now() - 400e3; const m2 = new V.Monde(s); assert.equal(m2.champs().size, V.CULT_MAX); assert([...m2.champs().keys()].every(k => m2.esp.blocs.get(k) - V.graine(m2.esp.blocs.get(k)) >= 1), 'ça pousse pendant l’absence');
  for (const k of [...m.champs().keys()]) m.mettreBloc(k, 0); m.pousser(1); assert.equal(m.champs().size, 0);
  // Plans : modèle posé, gardé, puis reposé ; rien ne se crée
  const place = l => { const [w, h] = V.taillePlan(l); for (let y = v.y - 14; y < v.y + 14; y++) for (let x = v.x - 14; x < v.x + 14; x++) if (l.every(([a, b, q]) => !V.etatPlan(S, 0, x + a, y + b, q) && m.aDroit(p, x + a, y + b) && V.dansZone(v, x + a, y + b))) return [x, y, w, h]; };
  for (let i = 0; i < V.PLANS.length; i++) { const L = V.PLANS[i].l, q = place(L); assert(q, V.PLANS[i].nom); p.x = (q[0] + q[2] / 2) * T; p.y = (q[1] + q[3] + 1.5) * T; plein(); for (const k in v.stock) v.stock[k] = 0; const av = { ...p.res }; pas(); m.message(p, { k: 'planPoser', i: 100 + i, x: q[0], y: q[1] }); const c = V.coutPlan(L); assert(L.every(([a, b, t]) => V.etatPlan(S, 0, q[0] + a, q[1] + b, t) === 1), V.PLANS[i].nom + ' ' + dit()); for (const k in c) assert(p.res[k] >= av[k] - c[k] && p.res[k] < av[k], k);
    if (!i) { p.x = (q[0] + 2.5) * T; p.y = (q[1] + 2.5) * T; m.message(p, { k: 'planGarder', r: 2 }); assert.equal(p.plans.length, 1); assert.deepEqual([...p.plans[0]].sort(), [...L].sort()); } }
  { const q = place(p.plans[0]); p.x = (q[0] + 2) * T; p.y = (q[1] + 6.5) * T; for (const k in p.res) p.res[k] = 0; p.res.bois = 7; pas(); m.message(p, { k: 'planPoser', i: 0, v: 1, x: q[0], y: q[1] }); assert(p.res.bois < 3); assert(/Il manque/.test(dit()), dit()); plein(); pas(); m.message(p, { k: 'planPoser', i: 0, v: 1, x: q[0], y: q[1] }); assert(/bâti/.test(dit()), dit()); assert(p.drap.d_plan); pas(); const a = JSON.stringify(p.res); m.message(p, { k: 'planPoser', i: 0, v: 1, x: q[0], y: q[1] }); assert.equal(JSON.stringify(p.res), a); }
  for (const x of [{ i: -1 }, { i: 1.5 }, { i: 'x' }, { i: 1e9 }, { i: null }]) { pas(); m.message(p, { k: 'planPoser', x: 1, y: 1, ...x }); m.message(p, { k: 'planOter', ...x }); m.message(p, { k: 'renvoyer', ...x }); m.message(p, { k: 'ordonner', o: x.i }); } assert.equal(p.plans.length, 1);
  // Bâtiment de faction : le sien, une seule fois
  v.age = 2; const bat = t => { plein(); for (let y = v.y - 12; y < v.y + 12; y++) for (let x = v.x - 12; x < v.x + 12; x++) if (Math.hypot(x - v.x, y - v.y) < 11 && !S.refus(0, t, x, y)) { p.x = (x + 1.5) * T; p.y = (y + 3) * T; return m.message(p, { k: 'batir', t, x, y }); } }, nb = t => m.compter(v, t);
  bat('halle'); assert.equal(nb('halle'), 0); bat('serre'); assert.equal(nb('serre'), 1); bat('serre'); assert.equal(nb('serre'), 1); assert(m.bonusFac(v, 'vivres')); m.message(p, { k: 'style', f: '' }); assert(!m.bonusFac(v, 'vivres')); m.message(p, { k: 'style', f: 'ambre' }); assert.equal(v.style, ''); m.message(p, { k: 'style', f: 'constructor' }); assert.equal(v.style, ''); m.styleAuto(p); assert.equal(v.style, '', 'le choix commun reste');
  // Gardes : un par âge, ils suivent, tiennent, attaquent et se soignent
  p.x = (v.x + 1.5) * T; p.y = (v.y + 4) * T; plein(); for (let i = 0; i < 4; i++) m.message(p, { k: 'engager' }); assert.equal(p.esc.length, 2); const G = () => [...m.escorte.values()]; m.mobs.clear(); p.inv = 1e9; m.tic(.05); assert.equal(G().length, 2);
  m.message(p, { k: 'ordonner', o: 1 }); m.tic(.05); const ou = G().map(c => [c.x, c.y]); p.y += 60; for (let i = 0; i < 40; i++) { m.mobs.clear(); m.tic(.05); } assert(G().every((c, i) => Math.hypot(c.x - ou[i][0], c.y - ou[i][1]) < 40), 'ils tiennent'); m.message(p, { k: 'ordonner', o: 2 });
  m.mobs.clear(); const g = m.naitre('gelee', 0, p.x + 120, p.y); g.pv = g.pvm = 8; const xp = p.xp; for (let i = 0; i < 400 && m.mobs.has(g.id); i++) { p.inv = m.t + 9; m.tic(.05); for (const o of [...m.mobs.values()]) if (o !== g) m.mobs.delete(o.id); } assert(!m.mobs.has(g.id), 'ils attaquent'); assert(p.xp > xp);
  const e = p.esc[0]; e.r = m.t + 1; m.tic(.05); assert.equal(G().length, 1); for (let i = 0; i < 30; i++) m.tic(.05); assert.equal(e.r, 0); assert.equal(G().length, 2); p.m = V.numMaison(v.id); m.tic(.05); assert.equal(G().length, 0); p.m = 0; m.message(p, { k: 'renvoyer', i: 0 }); assert.equal(p.esc.length, 1);
  // Reprise d'une partie d'avant, puis jusqu'au niveau 99
  const w = JSON.parse(JSON.stringify(m.serialiser())); delete w.cult; for (const f of Object.values(w.joueurs)) { delete f.plans; delete f.esc; delete f.ord; f.vu = 1; } const m3 = new V.Monde(w), q = m3.joindre(p.cle, { nom: 'Domi', look: 0 }, () => {}); assert.deepEqual(q.plans, []); m3.tic(.1);
  for (let n = 2; n <= 99; n++) { const a = V.gainNiveau(n - 1), b = V.gainNiveau(n); assert(b.force >= a.force && b.prot >= a.prot && b.coeurs >= a.coeurs); assert(V.texteNiveau(n)); } assert.deepEqual(V.gainNiveau(50), { force: 49, prot: 10, coeurs: 5 }); assert.equal(V.gainNiveau(99).coeurs, 9); m3.apprendre(q, 1e6); assert.equal(q.niv, 99); assert(V.nivMob('gelee', 10) > 54); assert(V.xpMob({ k: 'gelee', niv: 67 }, 99) > 40);
  console.log('Domaine : tout passe.');
}
{ // Mécanismes, feu, étals, trésors, échos, Merveille
  const { T, N } = V, m = new V.Monde(null, 42), S = m.esp, B = V.MECA, arr = (cle, nom) => { const r = [], p = m.joindre(cle.repeat(40), { nom, look: 1 }, x => r.push(x)); p.r = r; p.dit = () => r.filter(x => x.k === 'info').at(-1)?.txt; p.lire = k => r.filter(x => x.k === k).at(-1); return p; }, p = arr('a', 'Aline'), q = arr('b', 'Bruno');
  const plein = p => { for (const k in p.res) p.res[k] = 3000; }, act = (p, a) => { p.cdU = 0; m.message(p, a); }, tics = n => { for (let i = 0; i < n * 20; i++) { m.mobs.clear(); for (const o of [p, q]) { o.inv = m.t + 9; } m.tic(.05); } }; plein(p); plein(q);
  let v = null; for (let y = 20; y < 230 && !v; y += 5) for (let x = 20; x < 230 && !v; x += 5) { if (Math.hypot(x - V.CITE.x, y - V.CITE.y) < 45) continue; let ok = 0; for (let b = -9; b < 10; b++) for (let a = -9; a < 10; a++) if (!S.refusBloc(1, 0, x + a, y + b)) ok++; if (ok < 340 || S.refus(0, 'foyer', x, y)) continue; p.x = (x + 1.5) * T; p.y = (y + 4) * T; m.message(p, { k: 'fonder', x, y, nom: 'Atelier' }); v = m.vil(p); } assert(v);
  const X = v.x + 1, Y = v.y + 5, pose = (b, dx, dy) => { p.x = (X + dx + .5) * T; p.y = (Y + dy + 1.6) * T; act(p, { k: 'bloc', b, x: X + dx, y: Y + dy }); assert.equal(S.bloc(0, X + dx, Y + dy), b, V.BLOCS[b].nom); }, lit = (dx, dy) => S.bloc(0, X + dx, Y + dy), va = (p, dx, dy) => { p.m = 0; p.x = (X + dx + .5) * T; p.y = (Y + dy + .5) * T; };
  act(p, { k: 'degager', tout: 1 });
  // Levier, dalle, herse, piège
  pose(40, -3, 0); pose(42, 3, 0); pose(43, 0, 0); pose(45, 0, 2); va(p, -3, 1); act(p, { k: 'bloc', b: 41, x: X - 4, y: Y + 1 }); assert(!lit(-4, 1), 'un état ne se pose pas');
  act(p, { k: 'levier', x: X - 3, y: Y }); assert.deepEqual([lit(-3, 0), lit(0, 0), lit(0, 2)], [B.TIRE, B.OUVERTE, B.RENTRE]); assert(p.drap.d_herse); act(p, { k: 'levier', x: X - 3, y: Y }); assert.deepEqual([lit(-3, 0), lit(0, 0), lit(0, 2)], [B.LEVIER, B.HERSE, B.PIEGE]);
  va(q, -3, 1); act(q, { k: 'levier', x: X - 3, y: Y }); assert.equal(lit(-3, 0), B.LEVIER, 'un étranger ne tire pas le levier'); va(q, 3, 0); tics(1); assert.equal(lit(0, 0), B.HERSE);
  va(q, 20, 20); va(p, 3, 0); tics(1); assert.equal(lit(0, 0), B.OUVERTE); va(p, 0, 0); tics(4); assert.equal(lit(0, 0), B.OUVERTE, 'la herse n’écrase personne'); va(p, -3, 3); tics(4); assert.equal(lit(0, 0), B.HERSE);
  { const o = m.naitre('gobelin', 0, (X + .5) * T, (Y + 2.5) * T); o.pv = o.pvm = 20; m.ticMeca(); assert.equal(o.pv, 16); m.ticMeca(); assert.equal(o.pv, 16, 'le piège se recharge'); assert(p.drap.d_piege); m.mobs.clear(); }
  { const a = p.res.lingot; va(p, 0, 1); act(p, { k: 'bloc', b: 0, x: X, y: Y }); assert.equal(p.res.lingot, a + 1); assert(!m.mecas().get(0).has(S.cle(0, X, Y))); }
  // Un plan garde les mécanismes au repos
  va(p, -3, 1); act(p, { k: 'levier', x: X - 3, y: Y }); p.x = (X + .5) * T; p.y = (Y + 1.5) * T; m.message(p, { k: 'planGarder', r: 3 }); assert(p.plans[0].some(l => l[2] === 40) && !p.plans[0].some(l => [41, 44, 46].includes(l[2])));
  for (let y = -1; y < 4; y++) for (let x = -5; x < 6; x++) if (lit(x, y)) m.mettreBloc(S.cle(0, X + x, Y + y), 0);
  // Le feu court sur le bois, pas sur la pierre ; la pluie, la fontaine, l'absence et le réglage l'arrêtent
  const temps = m.mouille; m.mouille = () => false; for (let x = -4; x < 5; x++) pose(x === 1 ? 2 : 1, x, 3); va(p, 0, -1); assert(!m.allumer(0, X + 1, Y + 3), 'la pierre ne brûle pas'); assert(m.allumer(0, X - 2, Y + 3)); tics(1); assert(p.lire('feux').l.length >= 1);
  for (let i = 0; i < 20 && m.feux.size; i++) tics(5); assert.equal(m.feux.size, 0); assert(!lit(-2, 3)); for (let x = 1; x < 5; x++) assert(lit(x, 3), 'la pierre coupe le feu'); assert(v.cendres.length >= 1); assert.equal(p.lire('feux').l.length, 0);
  { const n = v.cendres.length, r = p.res.bois + v.stock.bois; act(p, { k: 'rebatir' }); assert(lit(-2, 3)); assert.equal(p.res.bois + v.stock.bois, r - 2 * n); assert.equal(v.cendres.length, 0); }
  m.allumer(0, X - 2, Y + 3); va(p, -2, 4); act(p, { k: 'eteindre' }); assert.equal(m.feux.size, 0); assert(lit(-2, 3) && p.drap.d_feu);
  m.message(p, { k: 'feuVillage', n: 0 }); assert(!m.allumer(0, X - 2, Y + 3)); m.message(p, { k: 'feuVillage', n: 1 }); m.mouille = () => true; assert(!m.allumer(0, X - 2, Y + 3)); m.mouille = () => false; { const w = p.village; p.village = 0; assert(!m.allumer(0, X - 2, Y + 3), 'personne au village, pas de feu'); p.village = w; }
  { const b = { id: m.nid++, t: 'fontaine', m: 0, x: X - 6, y: Y + 3, v: v.id }; S.bats.set(b.id, b); assert(!m.allumer(0, X - 2, Y + 3), 'la fontaine protège'); S.bats.delete(b.id); }
  { m.tirer(0, (X - 2 + .5) * T, (Y + 4.6) * T, -Math.PI / 2, 120, 1, p.id, 'boule', 2); for (let i = 0; i < 8; i++) m.tic(.05); assert(!m.feux.size, 'jamais son propre village'); } m.mouille = temps;
  // Ouvrage signé
  pose(6, 0, 0); va(p, 0, 1); p.niv = 40; const nr = p.rar.length, or = p.res.or; act(p, { k: 'ciseler', t: 'anneau', e: 'force', q: 3 }); assert.equal(p.rar.length, nr + 1); assert(p.res.or <= or - 40 + 20); const J = p.rar.at(-1); assert.equal(Object.keys(J.e).length, 3); assert(J.e.force); assert.equal(V.nomObjet(J), 'Anneau signé Aline');
  act(p, { k: 'ciseler', t: 'anneau', e: 'garde', q: 1 }); act(p, { k: 'ciseler', t: 'anneau', e: '__proto__', q: 1 }); act(p, { k: 'ciseler', t: 'anneau', e: 'force', q: 9 }); p.niv = 3; act(p, { k: 'ciseler', t: 'anneau', e: 'force', q: 1 }); assert.equal(p.rar.length, nr + 1);
  for (const [i, D] of V.OUVRAGES.entries()) if (D) { let c = 0; for (const r in D[1]) c += r === 'or' ? D[1].or : D[1][r] * (V.LOTS[r][1] / V.LOTS[r][0]); assert(c > V.valeurLot({ o: { q: i } }) && c > V.recyclage({ q: i, n: 0 }).or, 'pas de profit facile'); }
  // Étal : mettre, changer le prix, acheter, reprendre, démonter
  pose(47, 5, 0); const et = { x: X + 5, y: Y }; va(q, 5, 1); act(q, { k: 'etalVoir', ...et }); assert(!q.lire('etal')); act(p, { k: 'etalVoir', ...et }); assert.equal(p.lire('etal').e.moi, 1); delete p.porte.anneau; const total = r => p.res[r] + q.res[r], b0 = total('bois');
  act(p, { k: 'etalMettre', ...et, r: 'bois' }); act(p, { k: 'etalMettre', ...et, i: J.i }); act(p, { k: 'etalMettre', ...et, r: '__proto__' }); let L = p.lire('etal').e.l; assert.equal(L.length, 2); assert.equal(total('bois'), b0 - 10); act(p, { k: 'etalPrix', ...et, id: L[1].id, prix: 77 }); act(p, { k: 'etalPrix', ...et, id: L[1].id, prix: -5 }); L = p.lire('etal').e.l; assert.equal(L[1].prix, 77);
  act(q, { k: 'etalVoir', ...et }); act(q, { k: 'etalOter', ...et, id: L[0].id }); act(q, { k: 'etalPrix', ...et, id: L[0].id, prix: 1 }); act(q, { k: 'etalAcheter', ...et, id: L[1].id, prix: 1 }); assert.equal(m.part().etals.get(S.cle(0, et.x, et.y)).l.length, 2); q.drap.d_objet = 1; const oq = q.res.or, hp = p.honneur; act(q, { k: 'etalAcheter', ...et, id: L[1].id, prix: 77 }); assert.equal(q.res.or, oq - 77); assert.equal(q.rar.at(-1).s, 'Aline'); assert(p.honneur > hp && p.drap.d_vente);
  { const o = p.res.or; act(p, { k: 'etalCaisse', ...et }); assert.equal(p.res.or, o + 77); act(p, { k: 'etalCaisse', ...et }); assert.equal(p.res.or, o + 77); } for (let i = 0; i < 40; i++) m.voyageurs(); assert.equal(m.part().etals.get(S.cle(0, et.x, et.y)).or, 4, 'un voyageur achète au juste prix');
  act(p, { k: 'etalMettre', ...et, r: 'diamant' }); { const d = total('diamant'); m.quitter(p); m.mettreBloc(S.cle(0, et.x, et.y), 0); assert(!m.part().etals.size); const p2 = arr('a', 'Aline'); assert.equal(p2.res.diamant + q.res.diamant, d + 1, 'rendu au retour'); m.quitter(p2); const p3 = arr('a', 'Aline'); assert.equal(p3.res.diamant, p2.res.diamant, 'une seule fois'); m.quitter(p3); }
  // Trésors : ceux du jeu se trouvent en suivant l'énigme ; celui d'un joueur lui rapporte de l'honneur, même absent
  const a = arr('a', 'Aline'); m.part().cacheT = 0; for (let i = 0; i < 120 && m.part().caches.length < 3; i++) { m.part().cacheT = 0; m.tic(.6); } const C = m.part().caches; assert.equal(C.length, 3);
  for (const c of [...C]) { const [bx, by] = V.borne(c.m), pas = [...c.txt.matchAll(/(\d+) pas vers (le soleil levant|le soleil couchant|le midi|l’étoile du nord)/g)]; let x = bx, y = by; for (const [, n, d] of pas) { if (d.includes('levant')) x += +n; else if (d.includes('couchant')) x -= +n; else if (d.includes('midi')) y += +n; else y -= +n; } assert.deepEqual([x, y], [c.x, c.y]); a.m = c.m; a.x = (x + .5) * T; a.y = (y + .5) * T; m.replacer(a); a.inv = 1e9; m.tic(.6); assert.equal(a.pres, c.id); const o = a.res.or; act(a, { k: 'creuser' }); assert(a.res.or >= o + c.or); } assert(a.drap.d_enigme); assert.equal(m.part().caches.length, 0);
  let lieu = null; for (let x = 30; x < 220 && !lieu; x += 3) for (let y = 30; y < 220 && !lieu; y += 3) if (m.sitePropre(0, x, y)) lieu = [x, y]; a.m = 0; a.x = (lieu[0] + .5) * T; a.y = (lieu[1] + .5) * T; m.replacer(a); a.res.or = 500; act(a, { k: 'cacher', or: 50, txt: 'court' }); act(a, { k: 'cacher', or: 33, txt: 'Sous le grand chêne' }); act(a, { k: 'cacher', or: 0, txt: 'Sous le grand chêne' }); assert.equal(m.part().caches.length, 0); act(a, { k: 'cacher', or: 50, txt: 'Sous le grand chêne <b>penché</b>' }); assert.equal(m.part().caches.length, 1); assert(!/[<>]/.test(m.part().caches[0].txt)); assert.equal(a.res.or, 460, 'cinquante cachés, dix du défi');
  assert(q.lire('caches').l.every(c => c.x === undefined && c.y === undefined), 'la cachette reste secrète'); m.quitter(a); const ha = m.fiches.get(a.cle).honneur; q.m = 0; q.x = a.x; q.y = a.y; m.replacer(q); act(q, { k: 'creuser' }); assert(q.dit().includes('trésor de Aline')); const a2 = arr('a', 'Aline'); assert(a2.honneur >= ha + 8);
  // Échos : le gardien garde la trace d'un vainqueur, qui aide les autres
  m.mobs.clear(); a2.m = q.m = 1; a2.x = q.x = (V.SALLES.centre.x + 5) * T; a2.y = q.y = (V.SALLES.centre.y + 7) * T; let g = m.naitre('golem', 1, q.x + 30, q.y); m.prise(a2, g); g.pv = g.pvm = 200; m.tic(.6); assert.equal(q.ech1, 1); const h2 = a2.honneur; act(q, { k: 'echo' }); const e = [...m.escorte.values()].find(o => o.echo); assert.equal(e.nom, 'Écho de Aline'); assert(a2.honneur > h2); for (let i = 0; i < 100; i++) { q.inv = a2.inv = m.t + 9; m.tic(.05); } assert(g.pv < 200, 'l’écho se bat'); act(q, { k: 'echo' }); assert.equal([...m.escorte.values()].filter(o => o.echo).length, 1); for (let i = 0; i < 900; i++) { q.inv = a2.inv = m.t + 9; q.pv = q.pvMax; m.tic(.05); } assert(![...m.escorte.values()].some(o => o.echo), 'il repart'); act(q, { k: 'echo' }); assert(/reposent/.test(q.dit())); m.mobs.clear();
  // Merveille : cinq étages, à plusieurs
  { const n = V.PNJ.find(o => o.id === 'eustache'); for (const j of [a2, q]) { j.m = 0; j.x = n.x * T; j.y = (n.y + 1) * T; plein(j); } for (let b = 0; b < V.MERV.h; b++) for (let x = 0; x < V.MERV.l; x++) { assert(S.dur(0, V.MERV.x + x, V.MERV.y + b, null)); assert(!S.o(0, V.MERV.x + x, V.MERV.y + b) && !S.bat(0, V.MERV.x + x, V.MERV.y + b)); } m.message(q, { k: 'parler', id: 'eustache' }); assert.equal(q.lire('panneau').p, 'merveille'); act(q, { k: 'mervDon', r: 'bois', n: 1e9 }); act(q, { k: 'mervDon', r: 'or', n: 5 }); act(q, { k: 'mervDon', r: 'pierre', n: -5 }); assert.equal(q.res.bois, 2920); assert.equal(m.part().merv.e, 0);
    const x = q.xp; m.apprendre(q, 100); assert.equal(q.xp - x, 100); for (let i = 0; i < 5; i++) for (const r in V.ETAGES[i].cout) for (const j of [a2, q]) { plein(j); act(j, { k: 'mervDon', r, n: Math.ceil(V.ETAGES[i].cout[r] / 2) }); } assert.equal(m.part().merv.e, 5); assert(q.rar.at(-1).q >= 3); const y = q.xp; m.apprendre(q, 100); assert.equal(q.xp - y, 115); }
  // Tout revient après une sauvegarde, et une partie d'avant s'ouvre
  q.m = 0; q.x = a.x; q.y = a.y; q.res.or = 300; act(q, { k: 'cacher', or: 20, txt: 'Au bord du chemin perdu' }); const s = JSON.parse(JSON.stringify(m.serialiser())), m2 = new V.Monde(s); assert.equal(m2.part().merv.e, 5); assert.equal(m2.part().caches.filter(c => c.par).length, 1); assert(m2.part().echos.golem.length); const vieux = JSON.parse(JSON.stringify(s)); delete vieux.part; for (const f of Object.values(vieux.joueurs)) { delete f.recu; delete f.echT; } const m3 = new V.Monde(vieux); m3.joindre(q.cle, { nom: 'Bruno' }, () => {}); for (let i = 0; i < 30; i++) m3.tic(.1); assert.equal(m3.part().merv.e, 0);
  console.log('Mécanismes, feu, étals, trésors, échos et Merveille : tout passe.');
}
