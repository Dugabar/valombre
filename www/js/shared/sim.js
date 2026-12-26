// Simulation du monde partagé. Elle fait autorité : le client demande, elle décide.
// La même classe tourne dans le serveur en ligne et dans la page pour jouer hors ligne.
(function (V) {
  const { T, N, O, C } = V, TAU = Math.PI * 2;
  const alea = Math.random, ent = n => Math.floor(alea() * n);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const fini = n => typeof n === 'number' && Number.isFinite(n);
  const possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
  const propre = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
  const zero = o => Object.fromEntries(Object.keys(o).map(k => [k, 0]));
  const VUE_X = 250, VUE_Y = 270, SAUV = ['nom', 'look', 'm', 'x', 'y', 'pv', 'pvMax', 'res', 'obj', 'eq', 'exc', 'met', 'drap', 'village', 'quete', 'lit', 'vus', 'bornes', 'tres', 'hist', 'cpt', 'trouv', 'dons', 'secr', 'arm', 'honneur', 'faction', 'facT', 'vu', 'ret', 'comp', 'av', 'snap', 'rar', 'porte', 'tal', 'mon', 'fam', 'nav', 'epa', 'livre', 'sais', 'tourR', 'ref', 'biens', 'cou', 'mis', 'siege', 'muetJ', 'ban', 'coffre', 'diff', 'epr', 'xp', 'nivC', 'plans', 'esc', 'ord', 'recu', 'echT'];

  class Monde {
    constructor(sauvegarde, seed = 42) {
      const s = sauvegarde || {};
      this.seed = s.seed || seed; this.esp = new V.Espace(this.seed);
      this.t = s.t || 60; this.nid = s.nid || 1000;
      this.fiches = new Map(Object.entries(s.joueurs || {}));   // clé secrète du joueur -> fiche
      this.villages = new Map((s.villages || []).map(v => [v.id, { ...v, m: v.m || 0 }]));
      this.repousses = new Map(s.repousses || []);
      for (const k of this.repousses.keys()) this.esp.coupes.add(k);
      this.joueurs = new Map(); this.mobs = new Map(); this.tirs = new Map();
      this.pvObj = new Map(); this.fx = []; this.accApp = 0; this.accEco = 0; this.boss = {}; this.ventes = new Map(s.ventes || []);
      if (this.villages.size) for (const b of s.bats) this.esp.poser(b); else this.creerCite();
      for (const [k, b] of s.blocs || []) this.esp.blocs.set(k, b);
      for (const [k, c] of s.sols || []) this.esp.sol(k, c);
      for (const v of this.villages.values()) { v.stock = { ...zero(V.RES), ...v.stock }; v.humeur ??= 60; v.impot ??= 1; if (!v.cite) this.bilan(v); }   // anciennes sauvegardes
      for (const v of this.villages.values()) this.reglerVillage(v); this.equipes = new Map(); this.compas = new Map(); this.gSauve = s.guerre; this.cultS = s.cult; this.partS = s.part; this.creerHameaux(); this.points = this.pointsCrypte(); if (s.fin) this.rattraper(s.fin);
    }
    creerCite() {
      const { x, y } = V.CITE;
      this.villages.set(1, { id: 1, nom: 'Valombre', cite: true, m: 0, x: x - 1, y: y - 4, age: 2, stock: zero(V.RES), pop: 0, postes: {}, savoirs: [], membres: [], ouvert: false });
      for (const [t, a, b] of [['foyer', -1, -4], ['forge', -8, -1], ['marche', 8, -3], ['maison', -7, -6], ['maison', 6, -8], ['maison', -9, 4], ['maison', 6, 6], ['maison', -5, 8], ['tour', 3, 12], ['tour', -12, 0], ['tour', 13, -5]])
        this.esp.poser({ id: this.nid++, t, x: x + a, y: y + b, v: 1 });
    }
    // Les villages des cartes voisines, sans déranger ce que les joueurs ont déjà bâti
    creerHameaux(l = V.HAMEAUX.filter(h => !h.loin)) {
      for (const h of l) {
        if ([...this.villages.values()].some(v => v.hameau && v.m === h.m)) continue;
        const v = { id: this.nid++, nom: h.nom, cite: true, hameau: true, m: h.m, x: h.x, y: h.y, age: h.age, stock: zero(V.RES), pop: 0, postes: {}, savoirs: [], membres: [], ouvert: false }; this.villages.set(v.id, v);
        if (h.loin && [...this.villages.values()].some(q => !q.cite && q.m === h.m && Math.hypot(q.x - h.x, q.y - h.y) < 34)) continue;   // un joueur s'est déjà installé là
        for (const [t, a, b] of h.bats) { const q = { id: this.nid, t, m: h.m, x: h.x + 1 + a, y: h.y + 1 + b, v: v.id, n: t === 'maison' && h.age > 1 ? 2 : 1 }; let pris = false; this.esp.casesBat(q, c => { if (this.esp.occ.has(c) || this.esp.blocs.has(c)) pris = true; }); if (!pris) { this.nid++; this.esp.poser(q); } }
      }
    }
    // Un village lointain ne se bâtit qu'à la première visite
    eveiller(m) { const h = V.surf(m) && V.hameau(m); if (!h || !h.loin || [...this.villages.values()].some(v => v.hameau && v.m === m)) return; this.creerHameaux([h]); this.tous({ k: 'vil', v: this.vPublic([...this.villages.values()].at(-1)) }); }
    serialiser() {
      for (const p of this.joueurs.values()) this.fiches.set(p.cle, this.fiche(p));
      return { seed: this.seed, fin: Date.now(), t: this.t, nid: this.nid, joueurs: Object.fromEntries(this.fiches), villages: [...this.villages.values()], bats: [...this.esp.bats.values()], repousses: [...this.repousses], blocs: [...this.esp.blocs], sols: [...this.esp.sols], ventes: [...this.ventes].filter(([, v]) => this.cran(v) > 0) };
    }
    fiche(p) { p.vu = Date.now(); p.snap = this.cliche(p); return JSON.parse(JSON.stringify(Object.fromEntries(SAUV.map(k => [k, p[k]])))); }

    // ---- Connexions -------------------------------------------------------
    joindre(cle, msg, envoyer) {
      for (const q of this.joueurs.values()) if (q.cle === cle) { q.envoyer({ k: 'fin', txt: 'Tu t’es connecté depuis un autre appareil.' }); this.quitter(q); }
      let f = this.fiches.get(cle);
      if (!f) {
        const nom = propre(msg.nom, 16) || 'Voyageur';
        let n = nom, i = 2; const pris = new Set([...this.fiches.values(), ...this.joueurs.values()].map(q => q.nom.toLowerCase()));
        while (pris.has(n.toLowerCase())) n = nom.slice(0, 13) + ' ' + i++;
        f = { nom: n, look: Math.abs(msg.look | 0) % V.COULEURS.length, m: 0, x: (V.CITE.x + .5) * T, y: (V.CITE.y + 3.5) * T, vus: [0], bornes: [0], tres: [], pv: 8, pvMax: 8, res: zero(V.RES), obj: { potion: 1, repas: 2, fleche: 0 }, eq: { epee: 1, hache: 1, pioche: 1, bouclier: 0, arc: 0 }, exc: {}, met: zero(V.METIERS), drap: {}, village: 0, quete: 0 };
      } else f = JSON.parse(JSON.stringify(f));
      f.vus = f.vus || [0]; f.bornes = f.bornes || [0]; f.tres = f.tres || []; f.hist = f.hist || {}; f.cpt = f.cpt || {}; f.trouv = f.trouv || []; f.dons = f.dons || []; f.secr = f.secr || []; if (!V.carteValable(f.m)) f.m = 0;
      f.res = { ...zero(V.RES), ...f.res }; f.eq = { armure: 0, baton: 0, lanterne: 0, lance: 0, masse: 0, ...f.eq }; f.obj = { ...zero(V.OBJETS), ...f.obj }; f.arm = f.arm || []; f.honneur = f.honneur || 0; f.faction = f.faction || ''; f.comp = f.comp || 0; const avant = f.vu, snap = f.snap; f.vu = Date.now(); f.met = { ...zero(V.METIERS), ...f.met };
      if (f.village && !(this.villages.has(f.village) && this.villages.get(f.village).membres.includes(cle))) f.village = 0; if (!f.drap.hon) { f.drap.hon = 1; f.honneur += this.honneurAcquis(f); } const tombe = !(f.pv > 0); if (tombe) f.pv = f.pvMax;
      const p = { ...f, cle, id: this.nid++, envoyer, dir: 1, marche: 0, bud: 60, inv: 0, cdA: 0, cdU: 0, connus: new Set(), sale: true, saleV: true, peche: null, mord: 0, cdC: 0, dort: 0, surP: false, repos: this.t, ordre: [], stele: 0, cdE: 0, esq: 0, rip: 0, combo: 0, tCombo: 0, soinL: 0, lev: V.DONJONS[f.m] ? V.DONJONS[f.m].depart : 0, levT: 0, levN: [] };
      p.terre = 0; p.rel = 0; p.cdI = 0; if (V.gele(p.m, this.t)) this.esp.gel.add(p.m); if (tombe || !this.esp.libre(p.m, p.x, p.y, p.drap)) this.versFoyer(p); this.retrouverEquipe(p);
      this.eveiller(p.m); p.carte = p.m; this.joueurs.set(p.id, p); this.fiches.set(cle, this.fiche(p));
      envoyer({ k: 'init', id: p.id, seed: this.seed, t: this.t, carte: this.paquet(p.m), atlas: this.atlas(p), villages: [...this.villages.values()].map(v => this.vPublic(v)), pos: [p.m, p.x, p.y] });
      this.annonce(p.nom + ' arrive dans le royaume.', p); if (avant) this.retour(p, avant, snap);
      return p;
    }
    quitter(p) {
      if (this.joueurs.get(p.id) !== p) return; if (p.terre) this.mourir(p); p.vu = Date.now(); const e = this.equipeDe(p); if (e) e.abs.set(p.cle, this.t + 300);   // il a cinq minutes pour revenir dans son équipe
      this.fiches.set(p.cle, this.fiche(p)); this.joueurs.delete(p.id); this.annonce(p.nom + ' est parti.');
    }
    cran(v) { return v ? Math.max(0, v[0] - (this.t - v[1]) / 40) : 0; }
    // Ce que les joueurs ont changé sur une carte : le client refait le reste à partir de la graine
    paquet(m) { const e = this.esp; return { m, coupes: [...e.coupes.de(m).keys()], blocs: [...e.blocs.de(m)], sols: [...e.sols.de(m)], bats: [...e.bats.values()].filter(b => b.m === m).map(b => this.bPublic(b)), meubles: V.chez(m) ? [...e.meubles].filter(([c]) => Math.floor(c / 1e6) === m) : [] }; }
    moiPlus() { return {}; }     // complété par les modules chargés ensuite
    suiveurs() { return []; }
    bPublic(b) { return { id: b.id, t: b.t, m: b.m, x: b.x, y: b.y, v: b.v, n: b.n }; }
    atlas(p) { return { vus: p.vus, bornes: p.bornes, tres: p.tres, hist: p.hist, cpt: p.cpt, trouv: p.trouv, dons: p.dons, secr: p.secr }; }
    pour(m, msg) { for (const p of this.joueurs.values()) if (p.carte === m) p.envoyer(msg); }
    tous(msg) { for (const p of this.joueurs.values()) p.envoyer(msg); }
    annonce(txt, sauf) { for (const p of this.joueurs.values()) if (p !== sauf) p.envoyer({ k: 'chat', sys: 1, txt }); }
    dire(p, txt) { p.envoyer({ k: 'info', txt }); }
    vPublic(v) { return { id: v.id, nom: v.nom, m: v.m, x: v.x, y: v.y, age: v.age, pop: v.pop, postes: v.postes, cite: v.cite, hameau: v.hameau, ouvert: v.ouvert, guilde: v.guilde, cap: v.cite ? 0 : this.logis(v) }; }
    vMaj(v) { this.peupler(v); this.tous({ k: 'vil', v: this.vPublic(v) }); this.vSale(v); }
    vSale(v) { for (const p of this.joueurs.values()) if (p.village === v.id) p.saleV = true; }
    nomDe(cle) { const f = this.fiches.get(cle); return f ? f.nom : '?'; }

    // ---- Biens et métiers -------------------------------------------------
    vil(p) { return this.villages.get(p.village) || null; }
    // commun : dépense pour le village, sans toucher à la part du jour de chacun
    avoir(p, r, commun) { const v = this.vil(p); return Math.floor(p.res[r]) + (v ? Math.min(Math.floor(v.stock[r] || 0), commun ? Infinity : this.reste(p, v, r)) : 0); }
    peut(p, cout, commun) { return Object.entries(cout).every(([r, n]) => this.avoir(p, r, commun) >= n); }
    payer(p, cout, commun) {
      if (!this.peut(p, cout, commun)) { this.dire(p, 'Il te manque des ressources.'); return false; }
      const v = this.vil(p);
      for (const [r, n] of Object.entries(cout)) { const a = Math.min(Math.floor(p.res[r]), n); p.res[r] -= a; if (n > a) { v.stock[r] -= n - a; if (!commun) { const d = this.duJour(p); d[r] = (d[r] || 0) + n - a; } this.noter(v, p.nom, commun ? 'bati' : 'pris', r, n - a); this.vSale(v); } }
      p.sale = true; return true;
    }
    gagner(p, r, n, x = p.x, y = p.y - 16) {
      if (V.RES[r]) p.res[r] += n; else p.obj[r] += n;
      p.sale = true; p.envoyer({ k: 'gain', r, n, x, y }); this.quetes(p);
    }
    pratiquer(p, m) {   // à la Ultima Online : on progresse en faisant, de moins en moins vite
      const s = p.met[m]; if (s >= 100 || alea() > .35 + (100 - s) / 150) return;
      const av = V.titre(s); p.met[m] = Math.min(100, Math.round((s + Math.max(.1, (100 - s) / 90)) * 10) / 10); p.sale = true;
      if (V.titre(p.met[m]) !== av) this.dire(p, V.METIERS[m] + ' : te voilà ' + V.titre(p.met[m]) + ' !');
    }
    savoir(p, s) { const v = this.vil(p); return !!v && v.savoirs.includes(s); }
    batProche(p, t, d = 5.5) { for (const b of this.esp.bats.values()) if (b.t === t && b.m === p.m) { const q = V.BATIMENTS[t]; if (Math.hypot((b.x + q.l / 2) * T - p.x, (b.y + q.h / 2) * T - p.y) < d * T) return b; } return null; }
    defi(p, d) { if (p.drap['d_' + d]) return; p.drap['d_' + d] = 1; p.res.or += 10; p.sale = true; p.envoyer({ k: 'defi', d }); this.honorer(p, V.HONNEUR.defi); }
    blocProche(p, b, r = 3) { const x = Math.floor(p.x / T), y = Math.floor(p.y / T); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (this.esp.bloc(p.m, x + i, y + j) === b) return true; return false; }
    mettreBloc(cle, b) { if (b) this.esp.blocs.set(cle, b); else this.esp.blocs.delete(cle); this.pour(Math.floor(cle / 1e6), { k: 'bloc', c: cle, b }); }
    mettreSol(cle, v) { this.esp.sol(cle, v); this.pour(Math.floor(cle / 1e6), { k: 'sol', c: cle, v }); }
    eclaire(m, x, y) { for (let j = -7; j <= 7; j++) for (let i = -7; i <= 7; i++) if (this.esp.bloc(m, x + i, y + j) === 5) return true; return false; }
    aDroit(p, x, y) { const s = V.surf(p.m) ? p.m : V.jumelle(p.m), a = this.vil(p); if (a && a.m === s && Math.hypot(a.x + 1 - x, a.y + 1 - y) < 17) return this.droit(p, 'batir', true); for (const v of this.villages.values()) if (v.m === s && v.id !== p.village && Math.hypot(v.x + 1 - x, v.y + 1 - y) < (v.cite ? 19 : 17)) return false; return true; }
    exploser(o) {
      const s = this.esp, tx = Math.floor(o.x / T), ty = Math.floor(o.y / T); this.mobs.delete(o.id); this.fxA(o.m, o.x, o.y, ['boum']);
      for (const p of this.joueurs.values()) if (p.m === o.m) { const d = dist(p, o); if (d < 48) this.blesser(p, d < 26 ? 5 : 3, p.x - o.x, p.y - o.y); }
      for (const q of [...this.mobs.values()]) if (q.m === o.m && dist(q, o) < 40) this.frapper(q, 4, 0, 0, null);
      // Le souffle emporte le bois et la roche nue, pas la pierre taillée
      for (let y = ty - 2; y <= ty + 2; y++) for (let x = tx - 2; x <= tx + 2; x++) if (Math.hypot(x - tx, y - ty) < 2.4) { const c = s.cle(o.m, x, y), b = s.bloc(o.m, x, y); if (b && b !== 9 && !V.BLOCS[b].solide) this.mettreBloc(c, 0); else if (V.sous(o.m) && s.creusable(o.m, x, y)) this.mettreSol(c, C.GROTTE); }
    }
    quetes(p) {
      const v = this.vil(p), a = t => v && [...this.esp.bats.values()].some(b => b.v === v.id && b.t === t);
      const ok = [() => p.drap.maelle, () => p.res.bois >= 20 && p.res.pierre >= 8 || v, () => v, () => a('maison'), () => v && Object.values(v.postes).some(n => n > 0), () => v && v.age >= 2, () => p.eq.epee >= 2, () => p.drap.crypte, () => p.drap.relique, () => v && v.age >= 3, () => a('chateau')];
      let q = p.quete; while (q < ok.length && ok[q]()) q++;
      if (q !== p.quete) { p.res.or += 5 * (q - p.quete); this.honorer(p, V.HONNEUR.quete * (q - p.quete)); p.quete = q; p.sale = true; p.envoyer({ k: 'quete', q }); }
    }

    // ---- Messages des joueurs --------------------------------------------
    message(p, m) {
      if (!m || typeof m !== 'object' || this.joueurs.get(p.id) !== p) return;
      const f = possede(ACTIONS, m.k) && ACTIONS[m.k]; if (p.terre && !['chat', 'abandon', 'reponse', 'quitterEq'].includes(m.k)) return; if (f) f.call(this, p, m);
    }
    replacer(p) {
      if (p.carte !== p.m) { this.eveiller(p.m); p.carte = p.m; p.envoyer({ k: 'carte', ...this.paquet(p.m) }); if (V.surf(p.m) && !V.sombre(p.m) && !p.vus.includes(p.m)) { p.vus.push(p.m); p.envoyer({ k: 'atlas', ...this.atlas(p) }); if (p.vus.length >= 10) this.defi(p, 'dix'); } }
      p.envoyer({ k: 'pos', m: p.m, x: p.x, y: p.y });
    }
    // Passe une porte : on ressort par la porte d'en face, sur la carte voisine
    porte(p, tx, ty) {
      const q = V.portes(p.m).find(o => Math.abs(o.x - tx) + Math.abs(o.y - ty) < 2); if (!q) return; const l = q.c === 'e' || q.c === 'o' ? ty - q.y : tx - q.x, s = V.sortiePorte(q);
      const [x, y] = V.devant(s, 3, l); this.poserEn(p, q.vers, x, y); this.defi(p, 'porte');
    }
    poserEn(p, m, x, y) {   // au plus près de la case voulue
      if (V.gele(m, this.t)) this.esp.gel.add(m);
      let px = (x + .5) * T, py = (y + .5) * T; const bon = (a, b) => this.esp.c(m, x + a, y + b) !== C.LAVE && this.esp.libre(m, (x + a + .5) * T, (y + b + .5) * T, p.drap);
      if (!bon(0, 0)) for (let r = 1; r < 9 && px !== null; r++) for (let b = -r; b <= r && px !== null; b++) for (let a = -r; a <= r; a++) if (Math.max(Math.abs(a), Math.abs(b)) === r && bon(a, b)) { p.m = m; p.x = (x + a + .5) * T; p.y = (y + b + .5) * T; px = null; break; }
      if (px !== null) { p.m = m; p.x = px; p.y = py; }
      p.bud = 60; p.peche = null; p.mord = 0; p.dort = 0; p.inv = Math.max(p.inv, this.t + 1.5); p.surP = this.esp.passage(m, Math.floor(p.x / T), Math.floor(p.y / T)); this.replacer(p);
    }
    versFoyer(p) {
      if (p.lit && this.esp.bloc(...p.lit) === 8) { const l = this.arrivee(p, ...p.lit); if (l) { p.m = p.lit[0]; [p.x, p.y] = l; return; } }
      const v = this.vil(p); p.m = v ? v.m : 0; p.x = (V.CITE.x + .5) * T; p.y = (V.CITE.y + 3.5) * T; let ok = !v;
      if (v) for (const [a, b] of [[1, 3], [0, 3], [2, 3], [-1, 1], [3, 1], [1, -1], [-1, 3], [3, 3]]) { const x = (v.x + a + .5) * T, y = (v.y + b + .5) * T; if (this.esp.libre(v.m, x, y, p.drap)) { p.x = x; p.y = y; ok = true; break; } }
      if (!ok) p.m = 0;
    }

    arrivee(p, m, x, y) { for (const [a, b] of [[0, 1], [1, 1], [-1, 1], [1, 0], [-1, 0], [0, -1], [1, -1], [-1, -1]]) { const px = (x + a + .5) * T, py = (y + b + .5) * T; if (this.esp.c(m, x + a, y + b) !== C.LAVE && this.esp.libre(m, px, py, p.drap)) return [px, py]; } return null; }

    // ---- Combat -----------------------------------------------------------
    fxA(m, x, y, o) { this.fx.push({ m, x, y, o }); }
    frapper(mob, d, ax, ay, p, arme = 'epee', force = 1) {
      const chef = V.MONSTRES[mob.k].chef; if (mob.st === 'terre' || mob.st === 'saut') return; if (chef && mob.st !== 'sonne') d = Math.max(1, Math.floor(d / 2)); if (V.MONSTRES[mob.k].carapace) d = Math.max(1, d - V.MONSTRES[mob.k].carapace); d = Math.ceil(d);
      mob.pv -= d; mob.agresse = p ? p.id : 0; if (p) (mob.par || (mob.par = new Map())).set(p.id, (mob.par.get(p.id) || 0) + d);
      if (!chef) { const f = (V.MONSTRES[mob.k].lourd ? 50 : 150) * force; mob.kx = ax * f; mob.ky = ay * f; mob.kt = .14; if (mob.st !== 'cherche') { mob.st = 'cherche'; mob.st_t = .3; } }
      this.fxA(mob.m, mob.x, mob.y, ['h', mob.id, d, ax, ay, force > 1 ? 1 : 0]);
      if (mob.pv > 0) return;
      this.mobs.delete(mob.id); this.fxA(mob.m, mob.x, mob.y, ['d', mob.k]);
      if (mob.brigand) { const b = this.joueurs.get(mob.brigand), c = b && b.av && b.av.cours; if (c && c.t === 'camp') c.tues = (c.tues || 0) + 1; }
      if (mob.point) mob.point.libre = this.t + 90;
      const s = V.MONSTRES[mob.k];
      if (p && V.ARMES[arme] && !p.arm.includes(arme)) { p.arm.push(arme); if (p.arm.length === 4) this.defi(p, 'roles'); }
      // Tous ceux qui ont pris part au combat reçoivent leur part entière
      for (const id of (mob.par || new Map()).keys()) {
        const q = this.joueurs.get(id); if (!q || q.m !== mob.m || dist(q, mob) > 320) continue; this.chasse(q, mob); this.prise(q, mob);
        if (s.or) this.gagner(q, 'or', s.or + V.niveau(mob.m), mob.x, mob.y - 8); if (s.charbon) { this.gagner(q, 'charbon', s.charbon, mob.x, mob.y - 14); this.defi(q, 'vesse'); } if (s.viande) this.gagner(q, 'vivres', s.viande, mob.x, mob.y - 8);
      }
      if (chef && V.DONJONS[mob.m]) this.chefVaincu(mob);
      if (mob.k === 'golem') {
        this.boss[1] = this.t + 120;
        for (const q of this.joueurs.values()) if (q.m === 1 && dist(q, mob) < 150 && !q.drap.relique) {
          this.honorer(q, V.HONNEUR.relique); q.drap.relique = 1; q.pvMax += 2; q.pv = q.pvMax; q.sale = true;
          q.envoyer({ k: 'dlg', nom: 'La Relique', txt: 'Le Gardien s’effondre. Dans ses débris brille la Relique de l’Aube : tu gagnes un cœur, et ton village pourra entrer dans l’âge des Châteaux.' }); this.quetes(q);
        }
      }
    }
    blesser(p, d, dx, dy) {
      if (p.esq > this.t && p.pv > 0) { if (p.rip < this.t) { p.rip = this.t + 2; this.fxA(p.m, p.x, p.y, ['e', p.id]); this.defi(p, 'esquive'); } return; }
      if (p.inv > this.t || p.pv <= 0) return;
      p.inv = this.t + .9; const L = Math.hypot(dx, dy) || 1;
      if (p.eq.bouclier && alea() * 100 < V.tenueDe(p).parade) { this.fxA(p.m, p.x, p.y, ['b', p.id]); return; }
      if (p.dons.includes('amulette') && alea() < 1 / 6) { this.fxA(p.m, p.x, p.y, ['b', p.id]); return; }
      d = this.amortir(p, d); p.pv -= d; p.dort = 0; p.sale = true; p.peche = null; p.mord = 0; p.bud = Math.min(110, p.bud + 45);
      this.fxA(p.m, p.x, p.y, ['h', p.id, d, dx / L, dy / L]);
      if (p.pv <= 0) this.tomber(p);
    }
    mourir(p) {
      p.terre = 0; p.sauve = 0; const perte = Math.floor(p.res.or * V.difficulte(p).perte); p.res.or -= perte; p.pv = p.pvMax; this.versFoyer(p); p.inv = this.t + 3; this.replacer(p);
      p.envoyer({ k: 'mort', txt: 'Tu es tombé. Tu reviens à toi en lieu sûr' + (perte ? ', avec ' + perte + ' pièces d’or en moins.' : '.') });
    }
    zone(m, x, y, r, t) { this.fxA(m, x, y, ['z', r, t]); }
    tirer(m, x, y, a, v, deg, de, k, ttl, froid = false) { if ((k === 'boule' && !froid || k === 'flamme') && deg > 1 && this.mouille(m) && alea() < .6) deg--; const id = this.nid++; this.tirs.set(id, { id, k, m, x, y, a, vx: Math.cos(a) * v, vy: Math.sin(a) * v, deg, de, froid, fin: this.t + ttl }); }

    // ---- Apparitions ------------------------------------------------------
    naitre(k, m, x, y, plus) { const id = this.nid++, s = V.MONSTRES[k], niv = V.niveau(m), pv = Math.round(s.pv * (1 + niv * .3)), o = { id, k, m, x, y, pv, pvm: pv, plus: s.deg ? Math.floor(niv / 3) : 0, dir: 1, st: 'erre', st_t: 0, a: alea() * TAU, ox: x, oy: y, ...plus }; this.mobs.set(id, o); return o; }
    pointsCrypte() {
      const S = V.SALLES, l = [], p = (k, s, a, b) => l.push({ m: 1, k, x: (S[s].x + a + .5) * T, y: (S[s].y + b + .5) * T, salle: s, libre: 0 });
      p('gelee', 'entree', 3, 2); p('gelee', 'entree', 7, 2); p('chauve', 'centre', 2, 2); p('squelette', 'centre', 3, 6);
      p('chauve', 'arc', 3, 2); p('chauve', 'arc', 8, 4); p('squelette', 'arc', 7, 6); p('squelette', 'cle', 2, 2); p('squelette', 'cle', 2, 6); p('squelette', 'cle', 7, 4);
      for (const m of Object.keys(V.DONJONS).map(Number)) for (const [n, s] of Object.entries(V.DONJONS[m].salles)) for (const [k, a, b] of s[3]) { const o = V.salles(m)[n]; l.push({ m, k, x: (o.x + a + .5) * T, y: (o.y + b + .5) * T, salle: n, libre: 0 }); }
      return l;
    }
    estNuit() { return this.t % V.JOUR > V.NUIT; }
    apparitions() {
      const nuit = this.estNuit(), dedans = new Set();
      for (const p of this.joueurs.values()) {
        if (V.interieur(p.m)) { dedans.add(p.m); continue; } if (p.drap.vogue) continue;
        let n = 0; for (const o of this.mobs.values()) if (o.m === p.m && dist(o, p) < 22 * T) n++;
        const sous = V.sous(p.m), m = p.m, bio = V.biome(m); if (n >= (sous ? 8 : nuit ? 11 : 6)) continue;
        const a = alea() * TAU, d = (14 + alea() * 6) * T, x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d, tx = Math.floor(x / T), ty = Math.floor(y / T);
        if (!this.esp.libre(p.m, x, y, null, 7) || this.eclaire(p.m, tx, ty)) continue;
        if (sous) {
          if (this.esp.c(m, tx, ty) !== C.GROTTE || [...this.joueurs.values()].some(q => q.m === m && Math.hypot(q.x - x, q.y - y) < 12 * T)) continue;
          const r = alea(); this.naitre(alea() < .28 ? V.SOUTERRAINS[ent(V.SOUTERRAINS.length)] : r < .3 ? 'araignee' : r < .5 ? 'chauve' : r < .68 ? 'gelee' : r < .86 ? 'squelette' : 'vesse', m, x, y); continue;
        }
        if ([...this.villages.values()].some(v => v.m === m && Math.hypot(v.x + 1 - tx, v.y + 1 - ty) < (v.cite ? 18 : 11))) continue;
        if ([...this.joueurs.values()].some(q => q.m === m && Math.hypot(q.x - x, q.y - y) < 12 * T)) continue;
        const c = this.esp.c(m, tx, ty), loin = m ? 61 : Math.hypot(tx - V.CITE.x, ty - V.CITE.y), r = alea(); if (c === C.LAVE || V.portes(m).some(q => Math.hypot(q.x - tx, q.y - ty) < 9) || m && Math.hypot(V.borne(m)[0] - tx, V.borne(m)[1] - ty) < 9) continue;
        let k = r < .3 ? 'cerf' : 'gelee';
        if (loin > 32 && r > .55) k = c === C.FORET ? (r > .78 ? 'gobelin' : 'sanglier') : 'gobelin';
        if (c === C.ROCHE && r > .4) k = loin > 60 ? 'squelette' : 'gobelin';
        const fa = V.FAUNE[V.sombre(m) ? 'ombre' : bio], faune = fa && fa[nuit ? 'nuit' : 'jour'];
        if (faune) k = faune[ent(faune.length)];
        else if (loin > 32 && alea() < .18) k = nuit ? 'epouvantail' : 'taupe';
        else if (nuit && r > .6) k = r > .9 ? 'vesse' : r > .77 ? 'squelette' : r > .68 ? 'araignee' : 'chauve';
        k = this.creatureRare(m) || k; for (let i = V.MONSTRES[k].meute ? 2 + ent(V.MONSTRES[k].meute - 1) : 1; i--;) this.naitre(k, m, x + i * 9, y + (i & 1) * 9);
      }
      if (dedans.size) for (const q of this.points) if (dedans.has(q.m) && !q.mob && q.libre < this.t) { const o = this.naitre(q.k, q.m, q.x, q.y, { point: q }); q.mob = o.id; }
      for (const m of dedans) if ((m === 1 || V.DONJONS[m]) && !(this.boss[m] > this.t) && ![...this.mobs.values()].some(o => o.m === m && V.MONSTRES[o.k].chef)) {
        const g = V.salles(m).gardien, o = this.naitre(m === 1 ? 'golem' : V.DONJONS[m].chef, m, (g.cx + .5) * T, (g.y + 2.5) * T, { st_t: 1.5 }); o.pv = o.pvm = Math.round(o.pv * (1 + .5 * ([...this.joueurs.values()].filter(q => q.m === m).length - 1)));
      }
      for (const q of this.points) if (q.mob && !this.mobs.has(q.mob)) q.mob = 0;
      for (const o of [...this.mobs.values()]) {
        if (V.interieur(o.m)) { if (!dedans.has(o.m)) this.mobs.delete(o.id); continue; }
        let pres = false; for (const p of this.joueurs.values()) if (p.m === o.m && dist(p, o) < 32 * T) { pres = true; break; }
        if (!pres) this.mobs.delete(o.id);
      }
    }

    // ---- Comportement des monstres ---------------------------------------
    penser(o, dt) {
      const s = V.MONSTRES[o.k], esp = this.esp;
      let c = null, d = 1e9;
      for (const p of this.joueurs.values()) if (p.m === o.m && p.pv > 0) { const e = dist(p, o); if (e < d) { d = e; c = p; } }
      if (o.lent > this.t) dt *= .5;
      if (o.kt > 0) { o.kt -= dt; esp.bouger(o, o.kx * dt, o.ky * dt, null, s.r - 1, false, s.vole); return; }
      if (c && s.deg && d < s.r + 6 && o.st !== 'sonne' && o.st !== 'terre' && o.st !== 'saut') this.blesser(c, s.deg + o.plus, c.x - o.x, c.y - o.y);
      o.st_t -= dt;
      const aller = (a, v) => { o.a = a; if (Math.abs(Math.cos(a)) > .3) o.dir = Math.cos(a) < 0 ? -1 : 1; const x = Math.cos(a) * v * dt, y = Math.sin(a) * v * dt; if (!s.vole && !s.feu && esp.c(o.m, Math.floor((o.x + x * 4) / T), Math.floor((o.y + y * 4) / T)) === C.LAVE) return false; return esp.bouger(o, x, y, null, s.r - 1, false, s.vole || s.nage); };
      const vers = c ? Math.atan2(c.y - o.y, c.x - o.x) : 0;
      const ham = c && c.m && V.hameau(c.m), abri = c && (c.m === 0 && Math.hypot(c.x / T - V.CITE.x, c.y / T - V.CITE.y) < 14 || ham && Math.hypot(c.x / T - ham.x - 1.5, c.y / T - ham.y - 1.5) < 13);
      if (s.geant || s.seig) return this.colosse(o, s, dt, c, d, vers, aller);
      if (s.chef && o.m > 1000) return this.gardien(o, s, dt, c, vers, aller);
      if (o.k === 'golem') {
        const g = V.SALLES.gardien;
        if (!c || c.y > (g.y + 9) * T) { o.pv = Math.min(o.pvm, o.pv + dt * 2); o.st = 'erre'; const a = Math.atan2((g.y + 2.5) * T - o.y, (g.cx + .5) * T - o.x); if (Math.hypot((g.y + 2.5) * T - o.y, (g.cx + .5) * T - o.x) > 4) aller(a, s.v); return; }
        if (o.st === 'charge') { if (!aller(o.ca, 170) || o.st_t <= 0) { o.st = 'sonne'; o.st_t = 2.2; this.fxA(1, o.x, o.y, ['q']); } }
        else if (o.st === 'vise') { if (o.st_t <= 0) { o.st = 'charge'; o.st_t = 1.4; o.ca = vers; } }
        else if (o.st === 'frappe') { if (o.st_t <= 0) { const n = o.pv < 15 ? 12 : 8, z = alea(); for (let i = 0; i < n; i++) this.tirer(1, o.x, o.y - 4, (i + z) / n * TAU, 80, 2, 0, 'caillou', 2.4); this.fxA(1, o.x, o.y, ['q']); o.st = 'cherche'; o.st_t = 1.1; } }
        else { aller(vers, s.v); if (o.st_t <= 0) { o.st = alea() < .6 ? 'vise' : 'frappe'; o.st_t = .75; } }
        return;
      }
      if (s.fuit) {
        if (c && d < s.vue * this.flou(o.m)) { if (!aller(vers + Math.PI + (o.dev || 0), s.v)) o.dev = (alea() - .5) * 3; }
        else { if (o.st_t <= 0) { o.st_t = 1 + alea() * 3; o.a = alea() * TAU; o.pause = alea() < .5; } if (!o.pause) aller(o.a, 20); }
        return;
      }
      if (o.k === 'vesse') {
        if (o.st === 'elan') { if (!c || d > 62) { o.st = 'cherche'; return; } if (o.st_t <= 0) this.exploser(o); return; }
        if (c && !abri && d < 30) { o.st = 'elan'; o.st_t = 1.1; this.fxA(o.m, o.x, o.y, ['meche']); return; }
      }
      if (o.st === 'elan') { if (o.st_t <= 0) { o.st = 'dash'; o.st_t = s.charge || .32; o.ca = vers; } return; }
      if (o.st === 'sonne') { if (o.st_t <= 0) { o.st = 'cherche'; o.st_t = .6; } return; }
      if (o.st === 'saut') { const n = Math.hypot(o.bx - o.x, o.by - o.y); if (n > 3) aller(Math.atan2(o.by - o.y, o.bx - o.x), Math.min(n / Math.max(dt, o.st_t), 230)); if (o.st_t <= 0) { this.fxA(o.m, o.x, o.y, ['d', 'pot']); this.heurt(o, 18, s.deg + o.plus); o.st = 'cherche'; o.st_t = 1.4; } return; }
      if (o.st === 'terre') { if (c && d > 6) aller(vers, s.v); if (o.st_t <= 0) { o.st = 'perce'; o.st_t = .5; this.zone(o.m, o.x, o.y, 18, .5); } return; }
      if (o.st === 'perce') { if (o.st_t <= 0) { this.heurt(o, 18, s.deg + o.plus); o.st = 'sonne'; o.st_t = 1.2; } return; }
      if (o.st === 'dash') { if (!aller(o.ca, s.v * 3.4) && s.charge) { o.st = 'sonne'; o.st_t = 1.6; this.fxA(o.m, o.x, o.y, ['d', 'pot']); return; } if (o.st_t <= 0) { o.st = 'cherche'; o.st_t = .9; } return; }
      if (c && !abri && (d < s.vue * this.flou(o.m) * (c.eff && c.eff.discret > this.t ? .4 : 1) || o.agresse && d < 200)) {
        if (s.tir && d > s.tir[2] && d < s.tir[3] && o.st_t <= 0) { this.tirer(o.m, o.x, o.y - 5, vers, s.tir[1], 1 + o.plus, 0, s.tir[0], 1.6); o.st_t = s.tir[4]; return; }
        if (s.elan && d < s.elan && o.st_t <= 0) { o.st = 'elan'; o.st_t = s.elanT; return; }
        if (s.saute && d < s.saute && o.st_t <= 0) { o.st = 'saut'; o.st_t = .7; o.bx = c.x; o.by = c.y; this.zone(o.m, c.x, c.y, 18, .7); return; }
        if (s.terre && d > 26 && o.st_t <= 0) { o.st = 'terre'; o.st_t = 1.3; return; }
        let a = vers + (s.vole ? Math.sin(this.t * 5 + o.id) * .9 : 0), v = s.v;
        if (o.k === 'gelee') v *= 1 + Math.sin(this.t * 6 + o.id) * .9;
        if (!aller(a, v)) aller(a + (o.id % 2 ? 1.2 : -1.2), v);
        o.st = 'cherche'; return;
      }
      if (o.k === 'pillard') {
        const v = this.villages.get(o.cible); if (!v) { this.mobs.delete(o.id); return; }
        const gx = (v.x + 1.5) * T, gy = (v.y + 1.5) * T;
        if (Math.hypot(gx - o.x, gy - o.y) < 44) {
          const r = Object.keys(v.stock).filter(k => v.stock[k] >= 1), k = r[ent(r.length)];
          if (k) { const n = Math.min(8, Math.floor(v.stock[k])); v.stock[k] -= n; for (const p of this.joueurs.values()) if (p.village === v.id) this.dire(p, 'Un pillard a volé ' + n + ' ' + V.RES[k].toLowerCase() + ' !'); this.vSale(v); }
          this.mobs.delete(o.id); this.fxA(o.m, o.x, o.y, ['d', o.k]); return;
        }
        const a = Math.atan2(gy - o.y, gx - o.x); if (o.det > 0) { o.det -= dt; aller(o.da, s.v); } else if (!aller(a, s.v)) { const bx = Math.floor((o.x + Math.cos(a) * 14) / T), by = Math.floor((o.y + Math.sin(a) * 14) / T), b = esp.bloc(o.m, bx, by); if (b && b !== 9 && !V.BLOCS[b].solide && alea() < .35) { this.mettreBloc(esp.cle(o.m, bx, by), 0); this.fxA(o.m, (bx + .5) * T, (by + .5) * T, ['d', 'pot']); } o.det = .7; o.da = a + (alea() < .5 ? 1.5 : -1.5); }
        return;
      }
      o.st = 'erre'; if (s.cache) return;
      if (o.st_t <= 0) { o.st_t = 1 + alea() * 2.5; o.pause = alea() < .45; o.a = Math.hypot(o.ox - o.x, o.oy - o.y) > 60 ? Math.atan2(o.oy - o.y, o.ox - o.x) : alea() * TAU; }
      if (!o.pause) aller(o.a, s.v * .5);
    }

    logis(v) { let n = 2; for (const b of this.esp.bats.values()) if (b.v === v.id && b.t === 'maison') n += 2 * (b.n || 1); return n; }
    // Cases de route reliées au Foyer, de proche en proche
    reseau(v) {
      const vu = new Set(), file = [], R = c => c === C.ROUTE || c === C.CHEMIN || c === C.PONT;
      const voir = (x, y) => { const k = y * N + x; if (!vu.has(k) && Math.abs(x - v.x - 1) < 20 && Math.abs(y - v.y - 1) < 20 && R(this.esp.c(v.m, x, y))) { vu.add(k); file.push([x, y]); } };
      for (let i = 0; i < 3; i++) { voir(v.x + i, v.y - 1); voir(v.x + i, v.y + 3); voir(v.x - 1, v.y + i); voir(v.x + 3, v.y + i); }
      while (file.length) { const [x, y] = file.pop(); voir(x + 1, y); voir(x - 1, y); voir(x, y + 1); voir(x, y - 1); } return vu;
    }
    // Besoins des habitants, de 0 à 100. Une maison bien servie grandit, comme un quartier de SimCity.
    bilan(v) {
      const B = [...this.esp.bats.values()].filter(b => b.v === v.id), net = this.reseau(v), D = V.BATIMENTS, centre = b => [b.x + D[b.t].l / 2, b.y + D[b.t].h / 2];
      const relie = b => { const d = D[b.t]; for (let i = 0; i < d.l; i++) if (net.has((b.y - 1) * N + b.x + i) || net.has((b.y + d.h) * N + b.x + i)) return true; for (let j = 0; j < d.h; j++) if (net.has((b.y + j) * N + b.x - 1) || net.has((b.y + j) * N + b.x + d.l)) return true; return false; };
      this.embellir(v); const sert = (m, s) => s === 'securite' && v.clos || B.some(b => { const d = D[b.t]; if (d.service !== s) return false; const [x, y] = centre(b), [a, c] = centre(m); return Math.hypot(x - a, y - c) <= (d.rayon || 9); });
      const M = B.filter(b => b.t === 'maison'), util = B.filter(b => b.t !== 'foyer' && !D[b.t].service), part = f => M.length ? Math.round(M.filter(f).length / M.length * 100) : 0;
      v.relies = new Set(util.filter(relie).map(b => b.id));
      const postes = B.reduce((n, b) => n + (D[b.t].poste ? 2 : 0), 0), emplois = Object.values(v.postes).reduce((a, b) => a + b, 0), cap = this.logis(v);
      v.besoins = { vivres: Math.min(100, Math.round(v.stock.vivres / v.pop * 50)), logis: v.pop < cap ? 100 : 45, travail: Math.round(Math.min(1, (emplois + (postes > emplois ? .5 : 0)) / Math.max(1, v.pop - 1)) * 100), route: util.length ? Math.round(v.relies.size / util.length * 100) : 0, eau: part(m => sert(m, 'eau')), loisirs: part(m => sert(m, 'loisirs')), securite: part(m => sert(m, 'securite')) };
      let s = 0, p = 0; for (const [k, [, w]] of Object.entries(V.BESOINS)) { s += v.besoins[k] * w; p += w; }
      v.but = Math.max(0, Math.min(100, 22 + s / p * .85 - v.impot * 7 + v.beaute));
      return { M, voulu: m => { let n = 1; if (relie(m) && sert(m, 'eau')) { n = 2; if (v.age >= 2 && sert(m, 'loisirs') && sert(m, 'securite')) n = 3; } return n; } };
    }
    grandir(v, f) {
      const { M, voulu } = this.bilan(v); v.humeur += (v.but - v.humeur) * .12 * f; let ch = false;
      v.stock.vivres = Math.max(0, v.stock.vivres - v.pop * .12 * f); v.stock.or = Math.max(v.stock.or, Math.min(V.AGES[v.age].plafond, v.stock.or + v.pop * v.impot * .05 * f));
      if (v.humeur >= 58) for (const m of M) if ((m.n || 1) < voulu(m) && alea() < .3 * f) { m.n = (m.n || 1) + 1; this.pour(m.m, { k: 'bat+', b: this.bPublic(m), plus: 1 }); ch = true; break; }
      if (v.humeur >= 50 && v.pop < this.logis(v) && alea() < .3 * f) { v.pop++; ch = true; this.dit(v, 'Un nouvel habitant s’installe.'); }
      else if (v.humeur < 22 && v.pop > 2 && alea() < .12 * f) { v.pop--; ch = true; for (const k in v.postes) if (Object.values(v.postes).reduce((a, b) => a + b, 0) > v.pop && v.postes[k] > 0) v.postes[k]--; this.dit(v, 'Un habitant mécontent s’en va. Regarde Menu, Ville.'); }
      if (ch) this.vMaj(v);
    }
    dit(v, txt) { for (const p of this.joueurs.values()) if (p.village === v.id) this.dire(p, txt); }
    economie() {   // toutes les 10 secondes
      for (const v of this.villages.values()) {
        if (v.cite) continue;
        const membres = [...this.joueurs.values()].filter(p => p.village === v.id), f = (membres.length ? 1 : .25) * (v.savoirs.includes('roue') ? 1.4 : 1) * (.6 + v.humeur / 125), max = V.AGES[v.age].plafond;
        const lien = r => { const B = [...this.esp.bats.values()].filter(b => b.v === v.id && V.BATIMENTS[b.t].poste === r); return B.length ? 1 + .4 * B.filter(b => v.relies.has(b.id)).length / B.length : 1; }; this.bilan(v);
        const plus = (r, n) => { n *= lien(r === 'minerai' ? 'pierre' : r); v.stock[r] = Math.max(v.stock[r], Math.min(max, v.stock[r] + n * f)); };
        plus('bois', this.bras(v, 'bois')); plus('pierre', this.bras(v, 'pierre') * .8); plus('vivres', this.bras(v, 'vivres') * (this.mouille(v.m) ? 1.5 : 1) * (v.savoirs.includes('charrue') ? 2 : 1)); plus('savoir', this.bras(v, 'savoir') * .5);
        if (v.age >= 2) plus('minerai', this.bras(v, 'pierre') * .4);
        this.grandir(v, membres.length ? 1 : .25); this.vSale(v);
        const la = membres.filter(p => p.m === v.m && Math.hypot(p.x / T - v.x, p.y / T - v.y) < 24);
        if (v.age >= 2 && la.length && this.estNuit() && (v.raid || 0) < this.t && alea() < .15) {
          v.raid = this.t + V.JOUR; const n = 1 + v.age + la.length, a0 = alea() * TAU; let faits = 0;
          for (let i = 0; i < 40 && faits < n; i++) { const a = a0 + (alea() - .5) * (.6 + i * .15), x = (v.x + 1.5 + Math.cos(a) * 17) * T, y = (v.y + 1.5 + Math.sin(a) * 17) * T; if (this.esp.libre(v.m, x, y)) { this.naitre('pillard', v.m, x, y, { cible: v.id }); faits++; } }
          if (faits) for (const p of membres) p.envoyer({ k: 'alerte', txt: 'Des pillards attaquent ' + v.nom + ' !' });
        }
      }
      for (const [k, t] of [...this.repousses]) if (t < this.t) {
        const m = Math.floor(k / 1e6), i = k - m * 1e6, w = V.larg(m), x = i % w, y = Math.floor(i / w);
        const gene = !V.interieur(m) && (this.esp.blocs.has(k) || this.esp.sols.has(k)) || V.surf(m) && (this.esp.bat(m, x, y) || [...this.villages.values()].some(v => v.m === m && V.dansZone(v, x, y))) || [...this.joueurs.values()].some(p => p.m === m && Math.abs(p.x / T - x - .5) < 1.5 && Math.abs(p.y / T - y - .5) < 1.5);
        if (gene) { this.repousses.set(k, this.t + 60); continue; }
        this.repousses.delete(k); this.esp.coupes.delete(k); this.pour(m, { k: 'pousse', c: k });
      }
      this.menage();
    }
    // On ne garde que les cartes des joueurs présents et celles des villages
    menage() { if (this.pvObj.size > 4000) this.pvObj.clear(); const g = new Set([...this.joueurs.values()].map(p => p.m)); for (const v of this.villages.values()) if (!v.cite) g.add(v.m); for (const m of [...g]) if (V.sous(m)) g.add(V.jumelle(m)); this.esp.purger(g); }
    couper(cle, delai) { this.esp.coupes.add(cle); this.repousses.set(cle, this.t + delai); this.pvObj.delete(cle); this.pour(Math.floor(cle / 1e6), { k: 'coupe', c: cle }); }

    // ---- Un pas de simulation --------------------------------------------
    tic(dt) {
      this.t += dt;
      for (const p of this.joueurs.values()) {
        p.bud = Math.min(60, p.bud + V.VITESSE * (p.dons.includes('bottes') ? 1.4 : 1.25) * (p.drap.vogue ? 1.8 : p.selle ? V.allure(p) : p.eff && p.eff.vent > this.t ? V.VENT : 1) * (1 + (this.pouvoir(p).vitesse || 0) / 100) * dt); if (p.stele) this.veille(p); if (p.levT && p.levT < this.t) { p.levT = 0; if (p.lev) { p.lev = 0; p.sale = true; this.dire(p, 'Les leviers remontent. Il faut aller plus vite.'); } }
        if (!p.drap.manteau && !V.interieur(p.m) && this.esp.c(p.m, Math.floor(p.x / T), Math.floor(p.y / T)) === C.LAVE) this.blesser(p, 3, 0, 0);
        if (p.peche) { if (!p.mord && this.t > p.peche) { p.mord = this.t + 1.2; p.envoyer({ k: 'peche', e: 2 }); } else if (p.mord && this.t > p.mord) { p.peche = null; p.mord = 0; p.envoyer({ k: 'peche', e: 0, txt: 'Le poisson s’est échappé.' }); } }
      }
      if ((this.accApp += dt) > .7) { this.accApp = 0; this.apparitions(); }
      if ((this.accEco += dt) > 10) { this.accEco = 0; this.economie(); }
      for (const o of [...this.mobs.values()]) this.penser(o, dt);
      for (const f of [...this.tirs.values()]) {
        f.x += f.vx * dt; f.y += f.vy * dt; const tx = Math.floor(f.x / T), ty = Math.floor(f.y / T);
        let fini = f.fin < this.t;
        if (f.m === 1 && f.k === 'fleche' && this.esp.o(1, tx, ty) === O.OEIL) {
          fini = true;
          for (const p of this.joueurs.values()) if (p.m === 1 && !p.drap.oeil && dist(p, f) < 170) { p.drap.oeil = 1; p.sale = true; p.envoyer({ k: 'dlg', nom: 'L’Œil', txt: 'L’œil de pierre se ferme. Une grille s’ouvre à l’ouest.' }); }
        }
        if (this.esp.dur(f.m, tx, ty, null, true)) fini = true;
        if (f.k === 'fleche') { for (const o of this.mobs.values()) if (o.m === f.m && Math.hypot(o.x - f.x, o.y - 4 - f.y) < V.MONSTRES[o.k].r + 4) { { const de = this.joueurs.get(f.de), loin = de && dist(de, o) > 85; this.frapper(o, f.deg + (loin ? 1 : 0), f.vx / 200, f.vy / 200, de, 'arc', loin ? 1.5 : 1); } fini = true; break; } }
        else if (f.k === 'boule') { if ([...this.mobs.values()].some(o => o.m === f.m && Math.hypot(o.x - f.x, o.y - 4 - f.y) < V.MONSTRES[o.k].r + 5)) fini = true; if (fini) this.eclater(f); }
        else for (const p of this.joueurs.values()) if (p.m === f.m && Math.hypot(p.x - f.x, p.y - 4 - f.y) < 8) { const a = p.pv; this.blesser(p, f.deg, f.vx, f.vy); if (f.k === 'glacon' && p.pv < a) p.envoyer({ k: 'lent', t: 1.6 }); fini = true; break; }
        if (fini) this.tirs.delete(f.id);
      }
      // Tours de guet
      if (this.mobs.size) for (const b of this.esp.bats.values()) if (b.t === 'tour' && (b.cd || 0) < this.t) {
        const v = this.villages.get(b.v), fort = v && v.savoirs.includes('fortification'), x = (b.x + .5) * T, y = b.y * T - 8; let c = null, d = fort ? 130 : 95;
        for (const o of this.mobs.values()) if (o.m === b.m && !V.MONSTRES[o.k].fuit) { const e = Math.hypot(o.x - x, o.y - y); if (e < d) { d = e; c = o; } }
        if (c) { b.cd = this.t + 1.4; this.fxA(b.m, x, y, ['tir', c.x, c.y]); this.frapper(c, fort ? 3 : 2, 0, 0, null); }
      }
      this.ticSociete(dt); this.ticVivant(dt); this.diffuser();
    }
    diffuser() {
      const J = [...this.joueurs.values()], M = [...this.mobs.values()], F = [...this.tirs.values()], r = n => Math.round(n * 10) / 10;
      const lig = o => o.lig || (o.lig = [o.id, o.k, r(o.x), r(o.y), o.dir, o.st === 'erre' ? 0 : o.st === 'cherche' ? 1 : o.st === 'elan' || o.st === 'perce' || o.st === 'vise' || o.st === 'frappe' ? 2 : o.st === 'sonne' ? 4 : o.st === 'terre' ? 5 : o.st === 'saut' ? 6 : 3, r(o.pv / o.pvm)]);
      for (const p of J) {
        const vu = q => q.m === p.m && Math.abs(q.x - p.x) < VUE_X && Math.abs(q.y - p.y) < VUE_Y, e = [], qui = [];
        for (const q of J) if (q !== p && vu(q)) { e.push([q.id, 'j', r(q.x), r(q.y), q.dir, q.terre ? 2 : q.marche + (q.drap.vogue ? q.nav && q.nav.c === 'voilier' ? 8 : 6 : q.selle ? 3 : 0), r(q.pv / q.pvMax)]); if (!p.connus.has(q.id)) { p.connus.add(q.id); qui.push(this.carteVisite(q)); } }
        const niv = []; for (const o of M) if (vu(o)) { e.push(lig(o)); if (!p.connus.has(o.id)) { p.connus.add(o.id); niv.push(o.id, o.niv); } }
        for (const c of [...this.compas.values(), ...(this.gardes ? this.gardes.values() : []), ...(this.escorte ? this.escorte.values() : [])]) if (vu(c)) { e.push([c.id, 'c', r(c.x), r(c.y), c.dir, c.marche, 1]); if (!p.connus.has(c.id)) { p.connus.add(c.id); qui.push([c.id, c.nom, c.look, 1, 0, '', '']); } }
        for (const c of this.suiveurs()) if (vu(c)) e.push([c.id, c.k, r(c.x), r(c.y), c.dir, c.marche, 1]);
        for (const f of F) if (vu(f)) e.push([f.id, f.froid ? 'boulegivre' : f.k, r(f.x), r(f.y), r(f.a), 0, 1]);
        const s = { k: 's', t: r(this.t), e }; if (qui.length) s.qui = qui; if (niv.length) s.niv = niv;
        const fx = this.fx.filter(vu); if (fx.length) s.fx = fx.map(q => [r(q.x), r(q.y), ...q.o]);
        p.envoyer(s);
        if (p.sale) { p.sale = false; p.envoyer({ k: 'moi', nom: p.nom, look: p.look, pv: p.pv, pvMax: p.pvMax, res: p.res, obj: p.obj, eq: p.eq, exc: p.exc, met: p.met, drap: p.drap, lev: p.lev, quete: p.quete, village: p.village, honneur: p.honneur, faction: p.faction, terre: p.terre, sauve: p.sauve ? 1 : 0, comp: p.comp, av: p.av, mon: p.mon, selle: p.selle, ...this.moiPlus(p), enLigne: J.length }); }
        if (p.saleV) { p.saleV = false; const v = this.vil(p); p.envoyer({ k: 'monvil', v: v && { ...this.vPublic(v), stock: v.stock, savoirs: v.savoirs, humeur: Math.round(v.humeur), impot: v.impot, besoins: v.besoins, nb: this.nbBats(v), ...this.detail(p, v) } }); }
      }
      for (const o of M) o.lig = null; this.fx = [];
    }
  }

  const ACTIONS = {
    mv(p, m) {
      if (!fini(m.x) || !fini(m.y) || (m.m | 0) !== p.m) return;
      const d = Math.hypot(m.x - p.x, m.y - p.y);
      if (d > p.bud + 2 || !this.esp.libre(p.m, m.x, m.y, p.drap) && this.esp.libre(p.m, p.x, p.y, p.drap)) return this.replacer(p);
      p.bud -= d; p.x = m.x; p.y = m.y; if (d > .5) p.repos = this.t; if (d > 2) p.dort = 0; p.dir = [0, 1, 2, 3].includes(m.d) ? m.d : 1; p.marche = m.w ? 1 : 0;
      if (d > 3 && p.peche) { p.peche = null; p.mord = 0; p.envoyer({ k: 'peche', e: 0 }); }
      const tx = Math.floor(p.x / T), ty = Math.floor(p.y / T), o = this.esp.o(p.m, tx, ty);
      if (o === O.CRYPTE) { p.m = 1; p.x = (V.SALLES.entree.cx + .5) * T; p.y = (V.SALLES.entree.y + 7.5) * T; p.drap.crypte = 1; p.sale = true; this.replacer(p); this.quetes(p); }
      else if (o === O.ANTRE) return this.entrerDonjon(p, V.donjonEn(p.m, tx, ty));
      else if (o === O.SORTIE && !V.DONJONS[p.m] && p.m > 1000) return this.sortirPiece(p);
      else if (o === O.SORTIE && p.m > 1000) { const e = V.entree(p.m); p.m = e.m; p.x = (e.x + .5) * T; p.y = (e.y + 1.6) * T; this.replacer(p); }
      else if (o === O.SORTIE) { p.m = 0; p.x = 128.5 * T; p.y = 69.2 * T; this.replacer(p); }
      else if (o === O.PORTAIL) return this.porte(p, tx, ty);
      if (d && V.surf(p.m) && !V.sombre(p.m) && !p.bornes.includes(p.m)) { const [bx, by] = V.borne(p.m); if (Math.hypot(bx - tx, by - ty) < 4) { p.bornes.push(p.m); this.honorer(p, V.HONNEUR.borne); p.envoyer({ k: 'atlas', ...this.atlas(p) }); this.dire(p, 'La borne s’éveille. Tu pourras revenir ici depuis n’importe quelle autre borne.'); this.defi(p, 'borne'); } }
      const sur = this.esp.passage(p.m, tx, ty);
      if (sur && !p.surP) { const vers = V.jumelle(p.m), l = this.arrivee(p, vers, tx, ty) || [(tx + .5) * T, (ty + .5) * T]; p.m = vers; [p.x, p.y] = l; p.surP = this.esp.passage(vers, Math.floor(l[0] / T), Math.floor(l[1] / T)); this.replacer(p); if (V.sous(vers)) this.defi(p, 'sous'); } else p.surP = sur;
    },
    atk(p, m) {
      if (!fini(m.a) || p.cdA > this.t) return; this.fouiller(p, m.a);
      // Trois coups qui s'enchaînent ; le dernier balaie large
      p.combo = this.t < p.tCombo ? (p.combo + 1) % 3 : 0; p.tCombo = this.t + .85; const gros = p.combo === 2, rip = this.riposte(p), w = possede(V.CORPS, m.w) && p.eq[m.w] ? m.w : 'epee', K = V.CORPS[w], z = gros ? 1 : 0;
      p.cdA = this.t + K.t[z]; this.fxA(p.m, p.x, p.y, ['s', p.id, Math.round(m.a * 100) / 100, w === 'epee' ? gros ? 'gros' : 'epee' : w]);
      const d = Math.ceil((p.eq[w] + (p.exc[w] ? 1 : 0) + (alea() < p.met.epee / 100 ? 1 : 0)) * (gros ? 1.5 : 1) * K.d * rip) * (K.crit && alea() * 100 < K.crit ? 2 : 1); let touche = false;
      for (const o of [...this.mobs.values()]) if (o.m === p.m) {
        const e = Math.hypot(o.x - p.x, o.y - p.y); if (e > K.r[z] + V.MONSTRES[o.k].r) continue;
        let da = Math.abs(Math.atan2(o.y - p.y, o.x - p.x) - m.a) % TAU; if (da > Math.PI) da = TAU - da;
        if (da < K.a[z] || e < 9) { this.frapper(o, d, Math.cos(m.a), Math.sin(m.a), p, 'epee', rip > 1 ? Math.max(1.7, K.f[z]) : K.f[z]); touche = true; }
      }
      if (touche) this.pratiquer(p, 'epee');
      const x = Math.floor((p.x + Math.cos(m.a) * 15) / T), y = Math.floor((p.y - 2 + Math.sin(m.a) * 15) / T);
      if (this.esp.o(p.m, x, y) === O.POT) {
        this.couper(this.esp.cle(p.m, x, y), 90); this.fxA(p.m, (x + .5) * T, (y + .5) * T, ['d', 'pot']);
        const r = alea(); if (V.tireur(p) && (p.obj.fleche < 5 || r < .4)) this.gagner(p, 'fleche', 5); else if (r < .5) this.gagner(p, 'or', 1 + ent(3)); else if (p.pv < p.pvMax) { p.pv = Math.min(p.pvMax, p.pv + 2); p.sale = true; this.dire(p, 'Tu trouves un cœur.'); }
      }
    },
    use(p, m) {
      const x = m.x | 0, y = m.y | 0; if (p.cdU > this.t || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 2.3 * T) return;
      p.cdU = this.t + .34; const o = this.esp.o(p.m, x, y), cle = this.esp.cle(p.m, x, y), px = (x + .5) * T, py = (y + .5) * T;
      if (p.m === 1) {
        const salle = o === O.COFFRE_ARC ? 'arc' : o === O.COFFRE_CLE ? 'cle' : null; if (!salle || p.drap['c_' + salle]) return;
        if (this.points.some(q => q.m === 1 && q.salle === salle && this.mobs.has(q.mob))) return this.dire(p, 'Un sceau protège le coffre. Vaincs d’abord les monstres de la salle.');
        p.drap['c_' + salle] = 1; p.sale = true;
        if (salle === 'arc') { p.eq.arc = 1; p.obj.fleche += 20; p.envoyer({ k: 'dlg', nom: 'Coffre', txt: 'Un arc et 20 flèches ! Choisis-le avec le petit bouton, puis tire avec le bouton jaune. L’œil de la salle centrale semble t’observer…' }); }
        else { p.drap.cle = 1; p.envoyer({ k: 'dlg', nom: 'Coffre', txt: 'La clé du Gardien ! La grande porte au nord s’ouvrira pour toi. Prépare quelques potions.' }); }
        return;
      }
      if (o === O.COFFRE) return this.ouvrir(p, x, y); if (o === O.LEVIER) return this.levier(p, x, y);
      if (o === O.TABLETTE) return p.envoyer({ k: 'dlg', nom: 'Tablette gravée', txt: V.DONJONS[p.m].leviers.txt });
      if (o === O.FISSURE) { this.fxA(p.m, px, py, ['c', x, y]); if (!p.drap.marteau) return this.dire(p, 'La roche est fendue, mais ta pioche rebondit. Il faudrait un marteau de titan.'); this.fxA(p.m, px, py, ['q']); return this.couper(cle, 300); }
      if (o === O.BORNE) return p.envoyer({ k: 'panneau', p: 'univers' });
      if (o === O.LUEUR || o === O.MONUMENT) return this.toucher(p, V.lieu(p.m, x, y));
      if (o === O.TRESOR) return this.tresor(p, x, y);
      const c = this.esp.c(p.m, x, y);
      if (!o && this.esp.creusable(p.m, x, y)) {
        const reste = (this.pvObj.get(cle) ?? 4) - p.eq.pioche - (p.exc.pioche ? 1 : 0); this.fxA(p.m, px, py, ['c', x, y]);
        if (reste > 0) { this.pvObj.set(cle, reste); return; }
        this.pvObj.delete(cle); this.mettreSol(cle, V.sous(p.m) ? C.GROTTE : C.ROCHE); this.gagner(p, 'pierre', 1, px, py - 8); this.pratiquer(p, 'mineur'); return;
      }
      if (!o && (c === C.EAU || c === C.MER)) {
        if (this.esp.gel.has(p.m)) return this.dire(p, 'La glace est trop épaisse pour pêcher.'); if (!p.peche) { p.peche = this.t + (1.2 + alea() * 2.6) * (this.mouille(p.m) ? .55 : 1); p.mord = 0; p.envoyer({ k: 'peche', e: 1, x: px, y: py }); }
        else { const pris = p.mord > this.t; p.peche = null; p.mord = 0; p.envoyer({ k: 'peche', e: 0, txt: pris ? '' : 'Trop tôt !' }); if (pris) { this.gagner(p, 'vivres', (2 + (alea() < p.met.pecheur / 60 ? 2 : 0)) * (p.dons.includes('hamecon') ? 2 : 1), px, py); this.pratiquer(p, 'pecheur'); this.poisson(p); } }
        return;
      }
      const r = V.RECOLTE[o]; if (!r) return;
      const [res, met, pv, niv] = r; if (niv && p.eq.pioche < niv) return this.dire(p, 'Trop dur. Il te faut une pioche de fer.'); const outil = met === 'bucheron' ? 'hache' : met === 'mineur' ? 'pioche' : null, force = outil ? p.eq[outil] + (p.exc[outil] ? 1 : 0) + (o === O.ROCHER && p.drap.marteau ? 4 : 0) : 1;
      const reste = (this.pvObj.get(cle) ?? pv) - force; this.pvObj.set(cle, reste); this.fxA(p.m, px, py, ['c', x, y]);
      let n = 0; if (alea() < .45 + p.met[met] / 180) n++; if (reste <= 0) n += 2 + (alea() < p.met[met] / 100 ? 1 : 0) + (this.savoir(p, 'outils') ? 1 : 0) + (res === 'bois' && p.dons.includes('gant') ? 1 : 0);
      if (res === 'diamant') { n = reste <= 0 ? 1 : 0; if (n) this.defi(p, 'diamant'); }
      if (n) this.gagner(p, res, n + this.bonusRecolte(p, res), px, py - 8); this.pratiquer(p, met);
      if (reste <= 0) this.couper(cle, V.sous(p.m) ? 2400 : outil ? 240 : 150);
    },
    bloc(p, m) {
      const x = m.x | 0, y = m.y | 0, b = m.b | 0, d = V.BLOCS[b]; if (b && !d || p.cdU > this.t || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 2.6 * T) return;
      if (this.esp.refusBloc(b, p.m, x, y)) return; p.cdU = this.t + .1; const cle = this.esp.cle(p.m, x, y);
      if (!this.aDroit(p, x, y)) return this.dire(p, p.village && !this.droit(p, 'batir', true) ? 'Une Recrue ne peut pas encore bâtir ici.' : 'Ces terres appartiennent à un autre village.');
      if (!b) {
        const v = this.esp.bloc(p.m, x, y); if (!v) { const route = this.esp.sols.get(cle) === C.ROUTE; this.mettreSol(cle, this.esp.orig.get(cle)); p.res[route ? 'pierre' : 'bois']++; p.sale = true; return; }
        this.mettreBloc(cle, 0); if (v === 9) this.mettreBloc(this.esp.cle(V.jumelle(p.m), x, y), 0); for (const [r, n] of Object.entries(V.BLOCS[v].cout)) p.res[r] += n; p.sale = true; return;
      }
      if (d.dur || d.porte) for (const q of [...this.joueurs.values(), ...this.mobs.values()]) if (q.m === p.m && q.x > x * T - 5 && q.x < (x + 1) * T + 5 && q.y > y * T - 3 && q.y < (y + 1) * T + 4) return;
      if (!this.payer(p, d.cout)) return;
      if (V.surf(p.m)) { const g = this.raser(p.m, [[x, y]]); for (const r in g) if (r !== 'n') this.gagner(p, r, g[r]); }   // un arbre ou un rocher laisse la place
      if (d.sol) return this.mettreSol(cle, d.sol);
      this.mettreBloc(cle, b); if (d.dur) this.defi(p, 'mur'); if (b === 5) this.defi(p, 'torche');
      if (d.puits) {
        const z = V.jumelle(p.m);
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = this.esp.cle(z, x + i, y + j); if (this.esp.o(z, x + i, y + j) && this.esp.o(z, x + i, y + j) !== O.TROU) this.couper(k, 2400); const c = this.esp.c(z, x + i, y + j); if (c === C.ROC || c === C.LAVE) this.mettreSol(k, C.GROTTE); }
        this.mettreBloc(this.esp.cle(z, x, y), 9);
      }
    },
    dormir(p, m) {
      const x = m.x | 0, y = m.y | 0; if (this.esp.bloc(p.m, x, y) !== 8 || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 2.5 * T) return;
      p.lit = [p.m, x, y]; if (!this.estNuit()) return this.dire(p, 'Tu reviendras ici si tu tombes. On ne dort que la nuit.');
      p.dort = 1; const J = [...this.joueurs.values()], n = J.filter(q => q.dort).length;
      if (n < J.length) return this.annonce(p.nom + ' veut dormir (' + n + ' sur ' + J.length + ').');
      this.t += V.JOUR - this.t % V.JOUR + 5; for (const o of [...this.mobs.values()]) if (V.surf(o.m)) this.mobs.delete(o.id);
      for (const q of J) { q.dort = 0; q.pv = q.pvMax; q.sale = true; q.envoyer({ k: 'matin' }); this.defi(q, 'lit'); }
    },
    tir(p, m) {
      const z = m.w === 'arbalete' ? m.w : 'arc'; if (!fini(m.a) || !p.eq[z] || p.cdA > this.t) return;
      if (p.obj.fleche < 1) return this.dire(p, 'Plus de flèches. Fabriques-en dans le menu.');
      p.cdA = this.t + V.CADENCE[z]; p.obj.fleche--; p.sale = true; this.tirer(p.m, p.x, p.y - 5, m.a, z === 'arc' ? 210 : 270, (1 + p.eq[z] + (p.exc[z] ? 1 : 0) + (alea() < p.met.arc / 100 ? 1 : 0)) * (z === 'arc' ? 1 : 2) * this.riposte(p), p.id, 'fleche', .9); this.pratiquer(p, 'arc');
    },
    esquive(p, m) {
      if (!fini(m.a) || p.cdE > this.t || p.pv <= 0) return; p.cdE = this.t + .7; p.esq = this.t + .32; p.inv = Math.max(p.inv, this.t + .32); p.bud = Math.min(130, p.bud + 60); p.dort = 0; this.fxA(p.m, p.x, p.y, ['r', p.id, Math.round(m.a * 100) / 100]);
    },
    sort(p, m) {
      const z = m.w === 'sceptre' ? m.w : 'baton'; if (!fini(m.a) || !p.eq[z] || p.cdA > this.t) return; p.cdA = this.t + V.CADENCE[z]; this.fxA(p.m, p.x, p.y, ['s', p.id, Math.round(m.a * 100) / 100, z]);
      this.tirer(p.m, p.x, p.y - 6, m.a, 150, ((z === 'baton' ? 1 : 0) + p.eq[z] + (p.exc[z] ? 1 : 0) + (alea() < p.met.magie / 100 ? 1 : 0)) * this.riposte(p), p.id, 'boule', .95, z === 'sceptre'); this.pratiquer(p, 'magie');
    },
    lueur(p) {
      if (!p.eq.lanterne || p.cdA > this.t) return; const w = this.pouvoir(p, 'lanterne'), r = Math.round(V.CERCLE[p.eq.lanterne] * (1 + (w.ample || 0) / 100)); p.cdA = this.t + V.CADENCE.lanterne; this.fxA(p.m, p.x, p.y, ['l', p.id, r]); const d = (p.eq.lanterne + (p.exc.lanterne ? 1 : 0)) * this.riposte(p); let n = 0;
      for (const o of [...this.mobs.values()]) if (o.m === p.m && !V.MONSTRES[o.k].fuit && dist(o, p) < r + V.MONSTRES[o.k].r) { n++; o.lent = this.t + 1.6; const L = dist(o, p) || 1; this.frapper(o, d, (o.x - p.x) / L, (o.y - p.y) / L, p, 'lanterne', .5); }
      if (p.soinL < this.t) { let s = 0; for (const q of this.joueurs.values()) if (q.m === p.m && q.pv > 0 && q.pv < q.pvMax && dist(q, p) < r + 8 && (q !== p || n)) { q.pv = Math.min(q.pvMax, q.pv + (q === p ? 1 : 1 + p.eq.lanterne) + (w.soin || 0)); q.sale = true; this.fxA(q.m, q.x, q.y, ['soin', q.id]); s++; } if (s) p.soinL = this.t + 3 - (w.hate || 0); }
      if (n) this.pratiquer(p, 'lumiere');
    },
    manger(p, m) {
      const soin = { potion: 99, repas: 6 }; if (!possede(soin, m.o) || p.obj[m.o] < 1) return;
      if (p.pv >= p.pvMax) return this.dire(p, 'Tu es déjà en pleine forme.');
      p.obj[m.o]--; p.pv = Math.min(p.pvMax, p.pv + soin[m.o]); p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]);
    },
    faire(p, m) {
      if (!possede(V.RECETTES, m.r)) return; const r = V.RECETTES[m.r];
      if (r.forge && !this.batProche(p, 'forge')) return this.dire(p, 'Approche-toi d’une forge.');
      if (r.four && !this.batProche(p, 'forge') && !this.blocProche(p, 7)) return this.dire(p, 'Il te faut un fourneau ou une forge à côté.');
      if (r.etabli && !this.batProche(p, 'forge') && !this.blocProche(p, 6)) return this.dire(p, 'Il te faut un établi ou une forge à côté.');
      if (r.besoin && !(r.besoin === 'tir' ? V.tireur(p) : p.eq[r.besoin])) return this.dire(p, r.desc);
      if (r.savoir && !this.savoir(p, r.savoir)) return this.dire(p, 'Ton village doit d’abord étudier : ' + V.SAVOIRS[r.savoir].nom + '.');
      if (r.equip && p.eq[r.equip] >= r.niv) return this.dire(p, 'Tu as déjà aussi bien.');
      const cout = m.r === 'potion' && this.savoir(p, 'herboristerie') ? { herbe: 2 } : r.cout; let fois = r.equip ? 1 : Math.min(10, Math.max(1, m.n | 0));
      while (fois > 1 && Object.entries(cout).some(([k, n]) => p.res[k] < n * fois)) fois--;   // autant que possible, sans dépasser ce qui est demandé
      if (!this.payer(p, Object.fromEntries(Object.entries(cout).map(([k, n]) => [k, n * fois])))) return;
      for (let i = 0; i < fois; i++) this.pratiquer(p, 'artisan');
      if (r.equip) { p.eq[r.equip] = r.niv; p.exc[r.equip] = alea() < .05 + p.met.artisan / 200 ? 1 : 0; this.dire(p, r.nom + (p.exc[r.equip] ? ' : une pièce exceptionnelle !' : ' : c’est fabriqué.')); this.quetes(p); }
      else this.gagner(p, r.objet || r.res, r.n * fois);
    },
    fonder(p, m) {
      const x = m.x | 0, y = m.y | 0, nom = propre(m.nom, 18) || 'Le hameau de ' + p.nom;
      if (p.village) return this.dire(p, 'Tu as déjà un village.'); if (!V.surf(p.m)) return this.dire(p, 'Un village se fonde à l’air libre.');
      for (const v of this.villages.values()) if (v.m === p.m && Math.hypot(v.x - x, v.y - y) < (v.cite ? 30 : 32)) return this.dire(p, 'Trop près de ' + v.nom + '. Éloigne-toi encore.');
      if (!poser.call(this, p, 'foyer', x, y, () => { const v = { id: this.nid++, nom, m: p.m, x, y, age: 1, stock: zero(V.RES), pop: 2, postes: {}, savoirs: [], membres: [p.cle], ouvert: false, humeur: 65, impot: 1 }; this.reglerVillage(v); v.grades[p.cle] = 4; this.bilan(v); this.villages.set(v.id, v); p.village = v.id; return v; })) return;
      const v = this.vil(p); this.vMaj(v); p.sale = true; this.redire(p); this.annonce(p.nom + ' fonde ' + v.nom + '.'); this.quetes(p);
    },
    batir(p, m) {
      const v = this.vil(p), x = m.x | 0, y = m.y | 0; if (!v) return this.dire(p, 'Fonde d’abord ton village.'); if (!this.droit(p, 'batir')) return; if (p.m !== v.m) return this.dire(p, 'Ton village est sur une autre carte.');
      if (!possede(V.BATIMENTS, m.t) || m.t === 'foyer') return; const d = V.BATIMENTS[m.t];
      if (d.age > v.age) return this.dire(p, 'Il faut atteindre : ' + V.AGES[d.age].nom + '.');
      if (Math.hypot(x + d.l / 2 - v.x - 1.5, y + d.h / 2 - v.y - 1.5) > 13) return this.dire(p, 'Trop loin du Foyer.');
      if (poser.call(this, p, m.t, x, y, () => v)) { const n = this.compter(v, m.t); if (n > (v.hb[m.t] || 0)) { v.hb[m.t] = n; this.honorer(p, V.HONNEUR.batir); } this.vMaj(v); this.quetes(p); if (m.t === 'chateau') this.annonce(v.nom + ' a bâti son château !'); }
    },
    demolir(p, m) {
      const b = this.esp.bats.get(m.id), v = this.vil(p); if (!b || !v || b.v !== v.id || b.t === 'foyer') return;
      if (b.par !== p.cle && !this.droit(p, 'gerer')) return;
      if (b.t === 'maison' && v.pop > this.logis(v) - 2 * (b.n || 1)) return this.dire(p, 'Cette maison est habitée.');
      this.esp.oter(b); this.pour(b.m, { k: 'bat-', id: b.id }); for (const [r, n] of Object.entries(V.BATIMENTS[b.t].cout)) p.res[r] += Math.floor(n / 2); p.sale = true;
      const poste = V.BATIMENTS[b.t].poste; if (poste) v.postes[poste] = Math.min(v.postes[poste] || 0, 2 * this.compter(v, b.t)); this.vMaj(v);
    },
    poste(p, m) {
      const v = this.vil(p); if (!v || !possede(V.POSTES, m.p) || !this.droit(p, 'gerer')) return; const n = v.postes[m.p] || 0, t = Object.keys(V.BATIMENTS).find(b => V.BATIMENTS[b].poste === m.p);
      const libres = v.pop - Object.values(v.postes).reduce((a, b) => a + b, 0);
      if (m.d > 0) { if (libres < 1) return this.dire(p, 'Aucun villageois libre.'); if (n >= 2 * this.compter(v, t)) return this.dire(p, 'Il faut bâtir : ' + V.BATIMENTS[t].nom + '.'); v.postes[m.p] = n + 1; } else if (n > 0) v.postes[m.p] = n - 1;
      this.vMaj(v); for (const q of this.joueurs.values()) if (q.village === v.id) this.quetes(q);
    },
    accueillir(p) {
      const v = this.vil(p); if (!v || !this.droit(p, 'gerer')) return; if (v.pop >= this.logis(v)) return this.dire(p, 'Bâtis une maison pour loger plus de monde.');
      if (this.payer(p, { vivres: 10 }, true)) { v.pop++; this.vMaj(v); }
    },
    impot(p, m) { const v = this.vil(p), n = m.n | 0; if (!v || n < 0 || n > 3 || !this.droit(p, 'gerer')) return; v.impot = n; this.bilan(v); this.vSale(v); },
    age(p) {
      const v = this.vil(p), a = v && V.AGES[v.age + 1]; if (!a || !this.droit(p, 'gerer')) return;
      if (a.batiments && [...this.esp.bats.values()].filter(b => b.v === v.id).length - 1 < a.batiments) return this.dire(p, 'Il faut ' + a.batiments + ' bâtiments autour du Foyer.');
      if (a.relique && !p.drap.relique) return this.dire(p, 'Il te faut la Relique, au fond de la crypte.');
      if (!this.payer(p, a.cout, true)) return; v.age++; this.vMaj(v); this.annonce(v.nom + ' entre dans l’' + a.nom[0].toLowerCase() + a.nom.slice(1) + ' !');
      for (const q of this.joueurs.values()) if (q.village === v.id) { q.envoyer({ k: 'age', a: v.age }); this.honorer(q, V.HONNEUR.age); this.quetes(q); }
    },
    etudier(p, m) { const v = this.vil(p); if (!v || !possede(V.SAVOIRS, m.s) || v.savoirs.includes(m.s) || !this.droit(p, 'gerer')) return; if (this.payer(p, { savoir: V.SAVOIRS[m.s].cout }, true)) { v.savoirs.push(m.s); this.vMaj(v); this.dire(p, V.SAVOIRS[m.s].nom + ' : c’est acquis.'); } },
    deposer(p) {
      const v = this.vil(p); if (!v) return; const b = this.batProche(p, 'foyer', 7); if (!b || b.v !== v.id) return this.dire(p, 'Approche-toi du Foyer.');
      const max = V.AGES[v.age].plafond; for (const r in p.res) { const n = Math.max(0, Math.min(Math.floor(p.res[r]), Math.floor(max - v.stock[r]))); p.res[r] -= n; v.stock[r] += n; if (n) this.noter(v, p.nom, 'mis', r, n); } p.sale = true; this.vSale(v); this.dire(p, 'Tout est au Foyer.');
    },
    troc(p, m) {
      const t = V.TROCS[m.i | 0]; if (!t) return; if (!this.batProche(p, 'marche', 6)) return this.dire(p, 'Approche-toi d’un marché.');
      const vend = t[1][0] === 'or', cle = p.m + ':' + t[0][0], cran = vend ? this.cran(this.ventes.get(cle)) : 0, n = vend ? V.vente(t[1][1], cran) : t[1][1];
      if (!this.payer(p, { [t[0][0]]: t[0][1] })) return; this.gagner(p, t[1][0], n + (p.faction === 'ambre' ? Math.max(1, Math.round(n * .1)) : 0));
      if (vend) { this.ventes.set(cle, [Math.min(12, cran + 1), this.t]); ACTIONS.cours.call(this, p); }
    },
    // Les prix du marché de cette carte : combien de crans chaque ressource a perdus
    cours(p) { const c = {}; for (const [[r], [q]] of V.TROCS) if (q === 'or') { const n = this.cran(this.ventes.get(p.m + ':' + r)); if (n > 0) c[r] = Math.round(n * 100) / 100; } p.envoyer({ k: 'cours', c }); },
    voyager(p, m) {
      const c = m.c | 0; if (!V.surf(p.m) || V.sombre(p.m) || !V.carteValable(c) || !p.bornes.includes(c) || c === p.m) return; const [x, y] = V.borne(p.m);
      if (Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 4.5 * T) return this.dire(p, 'Approche-toi d’une borne pour voyager.');
      const [a, b] = V.borne(c); this.poserEn(p, c, a, b + 1);
    },
    parler(p, m) {
      const n = V.PNJ.find(q => q.id === m.id); if (!n || p.m !== n.m || Math.hypot(n.x * T - p.x, n.y * T - p.y) > 3 * T) return; let txt;
      if (n.id === 'tableau') return ACTIONS.avVoir.call(this, p); { const c = p.av && p.av.cours; if (c && c.t === 'lettre' && c.pnj === n.id) { this.finirAventure(p); return p.envoyer({ k: 'dlg', nom: n.nom, txt: 'Une lettre, pour moi ? Donne vite… Oh. Merci d’avoir fait tout ce chemin. Tiens, pour ta peine.' }); } }
      if (n.faction) return this.emissaire(p, n); if (n.m) return this.recit(p, n);
      if (n.id === 'maelle') {
        if (V.eclats(p.hist) >= V.NB_ECLATS && !p.drap.aube) { p.drap.aube = 1; p.pvMax += 4; p.pv = p.pvMax; p.sale = true; return p.envoyer({ k: 'dlg', nom: n.nom, txt: 'Les dix éclats de l’Aube… Je croyais que c’était un conte. Regarde, ils se réchauffent dans ta main. Tu gagnes deux cœurs. Et si les vieux récits disent vrai, d’autres portes que celles des cartes vont bientôt s’ouvrir.' }); }
        if (!p.drap.maelle) { p.drap.maelle = 1; p.sale = true; txt = 'Bienvenue à Valombre ! Le royaume est vaste et presque vide. Coupe du bois, casse des rochers, pose tes propres murs avec le bouton Blocs. Un puits de mine s’ouvre à l’ouest de la cité. Puis va fonder ton village où tu veux, loin de nos murs. D’autres voyageurs font pareil : aidez-vous.'; }
        else txt = ['', 'Les arbres et les rochers sont juste derrière la place. Mets-toi en face et garde le bouton rouge appuyé.', 'Éloigne-toi d’au moins trente pas, trouve un terrain plat, puis ouvre Menu, Village, Bâtir et choisis le Foyer.', 'Il faut un toit pour chaque villageois. Bâtis une maison.', 'Bâtis un camp, une ferme ou une carrière, puis confie-les à tes villageois dans Menu, Village.', 'Réunis du bois, de la pierre et des vivres. Ton village est prêt à grandir.', 'Il y a une forge ici, à l’ouest de la place. Le minerai se trouve dans la roche, au nord.', 'Suis le chemin du nord jusqu’à la falaise. La crypte s’y trouve. Emporte des repas.', 'On dit que le Gardien ne craint l’épée qu’après avoir heurté un mur.', 'La Relique ! Avec elle, ton village peut entrer dans l’âge des Châteaux.', 'Il ne te manque plus qu’un château.', 'Quel chemin parcouru ! Merci, ' + p.nom + '.'][p.quete] || 'Bonne route.';
        const r = p.quete > 1 && Object.entries(V.RECITS).filter(([k, q]) => !q.loin && p.hist[k] === undefined).sort((a, b) => V.niveau(a[1].m) - V.niveau(b[1].m)); if (r && r.length) { const q = r[ent(Math.min(4, r.length))][1], [a, b] = V.region(q.m); txt += ' Au fait, on demande de l’aide à ' + V.hameau(q.m).nom + ', ' + ({ 1: 'à l’est', '-1': 'à l’ouest', 2: 'loin à l’est', '-2': 'loin à l’ouest' }[a] || '') + (a && b ? ' et ' : '') + ({ 1: 'au sud', '-1': 'au nord' }[b] || '') + ', au-delà des portes.'; }
        if (p.quete > 1 && !r.length) { const d = Object.entries(V.DONJONS).find(([k]) => !p.drap['b' + k]); if (d) txt += ' On murmure aussi qu’un gardien dort sous ' + V.nomCarte(d[1].m) + '. Ouvre ton Journal, je t’ai marqué la route.'; }
        this.quetes(p);
      } else if (n.id === 'osric') { if (!p.drap.osric) { p.drap.osric = 1; p.pvMax += 2; p.pv = p.pvMax; p.sale = true; txt = 'Personne ne vient jamais jusqu’ici ! Bois cette infusion, elle rend le cœur solide. (Tu gagnes un cœur.)'; } else txt = 'Les herbes poussent dans les marais. Trois herbes font une bonne potion.'; }
      else { ACTIONS.cours.call(this, p); p.envoyer({ k: 'panneau', p: 'troc' }); return; }
      p.envoyer({ k: 'dlg', nom: n.nom, txt });
    },
  };
  function poser(p, t, x, y, village) {
    const d = V.BATIMENTS[t], non = this.esp.refus(p.m, t, x, y); if (non) { this.dire(p, non); return false; }
    if (Math.hypot((x + d.l / 2) * T - p.x, (y + d.h / 2) * T - p.y) > 7 * T) { this.dire(p, 'Trop loin.'); return false; }
    for (const q of this.joueurs.values()) if (q.m === p.m && q.x > x * T - 6 && q.x < (x + d.l) * T + 6 && q.y > y * T - 5 && q.y < (y + d.h) * T + 6) { this.dire(p, 'Quelqu’un se tient là.'); return false; }
    if (!this.payer(p, d.cout, true)) return false;
    const sol = []; for (let b = 0; b < d.h; b++) for (let a = 0; a < d.l; a++) sol.push([x + a, y + b]);
    const g = this.raser(p.m, sol); for (const r in g) if (r !== 'n') this.gagner(p, r, g[r]);
    const b = { id: this.nid++, t, m: p.m, x, y, v: village().id, par: p.cle }; this.esp.poser(b); this.pour(b.m, { k: 'bat+', b: this.bPublic(b) }); return true;
  }
  Object.assign(Monde.prototype, {
    // Après une esquive au bon moment, le coup suivant frappe deux fois plus fort
    riposte(p) { if (p.rip < this.t) return 1; p.rip = 0; return 2; },
    eclater(f) {
      const p = this.joueurs.get(f.de), r = f.froid ? V.ECLAT_FROID[p ? p.eq.sceptre : 1] : V.ECLAT[p ? p.eq.baton : 1] * (p ? 1 + (this.pouvoir(p, 'baton').ample || 0) / 100 : 1); this.fxA(f.m, f.x, f.y + 4, ['x', r, f.froid ? 1 : 0]);
      for (const o of [...this.mobs.values()]) if (o.m === f.m) { const L = Math.hypot(o.x - f.x, o.y - 4 - f.y) || 1; if (L < r + V.MONSTRES[o.k].r) { if (f.froid) o.lent = Math.max(o.lent || 0, this.t + (V.MONSTRES[o.k].chef ? 1 : 3)); this.froid = f.froid; this.frapper(o, f.deg, (o.x - f.x) / L, (o.y - 4 - f.y) / L, p, 'baton'); this.froid = false; } }
    },
  });
  // ---- Donjons, décrits dans donjons.js ----
  const AUTOUR = (n, z) => Array.from({ length: n }, (_, i) => (i + z) / n * TAU);
  Object.assign(Monde.prototype, {
    entrerDonjon(p, m) {
      const e = m && V.salles(m).entree; if (!e) return; p.m = m; p.x = (e.cx + .5) * T; p.y = (e.y + 7.5) * T; p.lev = V.DONJONS[m].depart; p.levT = 0; p.levN = []; p.drap['v' + m] = 1; p.sale = true; this.replacer(p);
    },
    ouvrir(p, x, y) {
      const c = V.coffre(p.m, x, y); if (!c || p.drap['c' + c.id]) return; const dit = txt => p.envoyer({ k: 'dlg', nom: 'Coffre', txt });
      if (c.salle && this.points.some(q => q.m === p.m && q.salle === c.salle && this.mobs.has(q.mob))) return this.dire(p, 'Un sceau protège le coffre. Vaincs d’abord les monstres de la salle.');
      p.drap['c' + c.id] = 1; p.sale = true; this.fxA(p.m, p.x, p.y, ['soin', p.id]);
      if (c.t === 'objet') { const o = V.DONJONS[p.m].objet; p.drap[o] = 1; p.envoyer({ k: 'fini' }); dit(V.OUTILS[o][0] + ' ! ' + V.OUTILS[o][2]); }
      else if (c.t === 'cle') { p.drap['k' + p.m] = 1; dit('La clé du Gardien ! La grande porte de la salle centrale s’ouvrira pour toi. Prépare quelques potions.'); }
      else if (c.t === 'cache' && c.id.endsWith('1')) { p.pvMax += 2; p.pv = p.pvMax; dit('Un cœur de plus ! Quelqu’un l’avait mis à l’abri, en attendant une personne assez équipée pour venir.'); this.defi(p, 'cache'); }
      else { p.res.or += 80; p.res.diamant += 3; p.obj.potion += 2; dit('80 pièces d’or, 3 diamants et 2 potions !'); if (c.t === 'cache') this.defi(p, 'cache'); }
    },
    levier(p, x, y) {
      const d = V.DONJONS[p.m], n = V.leviers(p.m).findIndex(q => q[0] === x && q[1] === y), l = d.leviers; if (n < 0 || p.drap['g' + p.m]) return; this.fxA(p.m, (x + .5) * T, (y + .5) * T, ['c', x, y]); p.sale = true;
      if (l.t === 'bascule') { for (const i of [n - 1, n, n + 1]) if (i >= 0 && i < 4) p.lev ^= 1 << i; }
      else if (p.lev & 1 << n) return;
      else if (l.t === 'course') { if (!p.lev) p.levT = this.t + l.s; p.lev |= 1 << n; }
      else { if (l.bon[p.levN.length] !== n) { p.levN = []; p.lev = 0; return this.dire(p, 'Les leviers remontent. Ce n’est pas le bon ordre.'); } p.levN.push(n); p.lev |= 1 << n; }
      if (p.lev === 15) { p.levT = 0; p.drap['g' + p.m] = 1; this.fxA(p.m, p.x, p.y, ['q']); this.dire(p, 'Une grille s’ouvre au nord.'); }
    },
    chefVaincu(mob) {
      const m = mob.m, [nom, txt] = V.CHEFS[mob.k]; this.boss[m] = this.t + 180; for (const o of [...this.mobs.values()]) if (o.m === m && o.sbire) this.mobs.delete(o.id);
      for (const q of this.joueurs.values()) if (q.m === m && dist(q, mob) < 220 && !q.drap['b' + m]) {
        this.honorer(q, V.HONNEUR.gardien); q.drap['b' + m] = 1; q.pvMax += 2; q.pv = q.pvMax; q.res.or += 50; q.res.diamant += 2; q.sale = true; this.defi(q, 'chef'); const n = Object.keys(V.DONJONS).filter(k => q.drap['b' + k]).length; if (n === 3) this.defi(q, 'trois');
        q.envoyer({ k: 'fini', n: nom }); q.envoyer({ k: 'dlg', nom, txt: txt + ' Tu gagnes un cœur, 50 pièces d’or et 2 diamants. Une lumière s’ouvre au nord de la salle.' + (n === 3 ? ' Les trois gardiens sont tombés : ton nom fera le tour des feux de camp.' : '') });
      }
    },
    // Frappe tout autour de o
    heurt(o, r, deg) { for (const p of this.joueurs.values()) if (p.m === o.m && dist(p, o) < r) this.blesser(p, deg, p.x - o.x, p.y - o.y); },
    onde(o, r, deg) { this.fxA(o.m, o.x, o.y, ['q']); for (const p of this.joueurs.values()) if (p.m === o.m && dist(p, o) < r) this.blesser(p, deg, p.x - o.x, p.y - o.y); },
    gardien(o, s, dt, c, vers, aller) {
      const g = V.salles(o.m).gardien, gx = (g.cx + .5) * T, gy = (g.cy + .5) * T, rage = o.pv < o.pvm / 2, passe = (st, t) => { o.st = st; o.st_t = t; };
      if (!c || Math.abs(c.x - gx) > 6 * T || Math.abs(c.y - gy) > 5 * T) { o.pv = Math.min(o.pvm, o.pv + dt * 2); passe('erre', 1); if (Math.hypot(gx - o.x, gy - 2 * T - o.y) > 4) aller(Math.atan2(gy - 2 * T - o.y, gx - o.x), 40); return; }
      if (o.st === 'sonne') { if (o.st_t <= 0) { o.coups = 0; passe('cherche', 1); } return; }
      const salve = (n, e, v, k) => { for (let i = 0; i < n; i++) this.tirer(o.m, o.x, o.y - 5, vers + (i - (n - 1) / 2) * e, v, 1 + o.plus, 0, k, 2.2); };
      if (o.k === 'ronceroi') {   // tire des épines, s'enfonce, puis surgit sous les pieds
        if (o.st === 'vise') { if (o.st_t <= 0) { salve(rage ? 5 : 3, .32, 105, 'epine'); o.coups = (o.coups || 0) + 1; passe('cherche', .7); } }
        else if (o.st === 'terre') { if (Math.hypot(c.x - o.x, c.y - o.y) > 5) aller(vers, s.v); if (o.st_t <= 0) { passe('perce', .6); this.zone(o.m, o.x, o.y, 30, .6); } }
        else if (o.st === 'perce') { if (o.st_t <= 0) { this.onde(o, 30, s.deg + o.plus); passe('sonne', 2.4); } }
        else if (o.st_t <= 0) (o.coups || 0) >= 2 ? passe('terre', 1.6) : passe('vise', .6);
      } else if (o.k === 'murene') {   // tourne dans le bassin, crache, puis se jette sur la rive
        if (o.st === 'charge') { if (!aller(o.ca, 200) || o.st_t <= 0) { this.fxA(o.m, o.x, o.y, ['q']); passe('sonne', 2.3); } }
        else if (o.st === 'vise') { if (o.st_t <= 0) { o.coups = (o.coups || 0) + 1; if (o.coups > 2) { o.ca = vers; passe('charge', .8); } else { salve(rage ? 7 : 5, .3, 88, 'goutte'); passe('cherche', 1.1); } } }
        else { o.tour = (o.tour || 0) + dt * (rage ? 2.4 : 1.7); const x = gx + Math.cos(o.tour) * 2.2 * T, y = gy + Math.sin(o.tour) * 1.1 * T; if (Math.hypot(x - o.x, y - o.y) > 3) aller(Math.atan2(y - o.y, x - o.x), s.v); if (o.st_t <= 0) passe('vise', .6); }
      } else {   // bondit sur sa proie ; la terre tremble et les pierres volent
        if (o.st === 'saut') { const n = Math.hypot(o.bx - o.x, o.by - o.y); if (n > 3) aller(Math.atan2(o.by - o.y, o.bx - o.x), Math.min(n / Math.max(dt, o.st_t), 260)); if (o.st_t <= 0) {
          this.onde(o, 34, s.deg + o.plus); for (const a of AUTOUR(rage ? 12 : 8, alea())) this.tirer(o.m, o.x, o.y - 4, a, 80, 1 + o.plus, 0, 'caillou', 2.2);
          if (rage && [...this.mobs.values()].filter(q => q.m === o.m && q.sbire).length < 2) this.naitre('chauve', o.m, o.x, o.y - 14, { sbire: true }); o.coups = (o.coups || 0) + 1; o.coups >= 2 ? passe('sonne', 2.4) : passe('cherche', .8); } }
        else if (o.st === 'vise') { if (o.st_t <= 0) { o.bx = c.x; o.by = c.y; passe('saut', .7); this.zone(o.m, c.x, c.y, 34, .7); } }
        else { aller(vers, s.v); if (o.st_t <= 0) passe('vise', .7); }
      }
    },
  });
  // ---- Histoires et secrets, décrits dans recits.js ----
  Object.assign(Monde.prototype, {
    recit(p, n) {
      const dire = (txt, plus) => p.envoyer({ k: 'dlg', nom: n.nom, txt, ...plus });
      for (const id in V.RECITS) {
        const e = V.etape(p.hist, id); if (!e || e.pnj !== n.id) continue;
        if (e.t === 'parler') return this.avancerRecit(p, id, n.nom);
        if (e.t === 'choix') return dire(e.q, { choix: e.r, rep: id });
        if (e.t === 'donner') { if (!this.peut(p, e.cout)) return dire(e.attente); this.payer(p, e.cout); return this.avancerRecit(p, id, n.nom); }
      }
      for (const id in V.RECITS) if (V.RECITS[id].de === n.id && p.hist[id] === undefined) { p.hist[id] = 0; this.maj(p, id); return dire(V.RECITS[id].intro); }
      const fini = Object.keys(V.RECITS).some(id => p.hist[id] < 0 && V.RECITS[id].m === n.m), en = Object.keys(V.RECITS).find(id => V.RECITS[id].de === n.id && V.etape(p.hist, id));
      dire(fini ? n.fin : en ? V.etape(p.hist, en).but + '. Je compte sur toi.' : n.bla);
    },
    maj(p, suivi) { p.sale = true; p.envoyer({ k: 'atlas', ...this.atlas(p), suivi }); },
    // L'étape en cours est réussie : on dit la suite, et la dernière donne un éclat
    avancerRecit(p, id, nom) {
      const r = V.RECITS[id], e = V.etape(p.hist, id); delete p.cpt[id]; let txt = e.dit; const n = p.hist[id] + 1;
      if (n < r.etapes.length) p.hist[id] = n;
      else {
        if (r.loin) return this.finConte(p, id, r, txt, nom); p.hist[id] = -1; this.honorer(p, V.HONNEUR.recit); for (const [k, q] of Object.entries(r.gain)) if (V.RES[k]) p.res[k] += q; else p.obj[k] += q; const c = V.eclats(p.hist);
        txt += ' (Tu reçois un éclat de l’Aube, ' + c + ' sur ' + V.NB_ECLATS + (c === V.NB_ECLATS ? '. Va voir Maëlle, à la cité !)' : ', et ' + Object.entries(r.gain).map(([k, q]) => q + ' ' + (V.RES[k] || V.OBJETS[k]).toLowerCase()).join(', ') + '.)'); p.envoyer({ k: 'fini', r: id }); this.quetes(p);
      }
      this.maj(p, n < r.etapes.length ? id : null); p.envoyer({ k: 'dlg', nom: nom || r.nom, txt });
    },
    finConte(p, id, r, txt, nom) {
      p.hist[id] = -1; this.honorer(p, V.HONNEUR.conte); for (const [k, q] of Object.entries(r.gain)) p.res[k] += q; p.envoyer({ k: 'fini', n: r.nom, d: 'Une histoire de plus' }); const s = V.rumeurs(p.hist, r.m, 1)[0], n = Object.keys(p.hist).filter(k => p.hist[k] < 0 && !V.aEclat(k)).length;
      if (s) txt += ' Au fait, on raconte de drôles de choses à ' + V.hameau(V.RECITS[s].m).nom + '. C’est dans ton Journal.'; this.maj(p, null); p.envoyer({ k: 'dlg', nom: nom || r.nom, txt: txt + ' (Tu reçois ' + r.gain.or + ' or, ' + r.gain.diamant + ' diamant' + (r.gain.diamant > 1 ? 's' : '') + ' et un objet rare.)' }); this.trouver(p, V.forger(r.m, 0, 2)); this.defi(p, 'conte'); if (n >= 12) this.defi(p, 'conteur'); this.quetes(p);
    },
    // Une pierre de mémoire : un morceau de la grande histoire
    lirePage(p, l) {
      const n = +l.id.slice(4), neuve = !p.trouv.includes(l.id); if (neuve) { p.trouv.push(l.id); this.honorer(p, V.HONNEUR.page); p.res.savoir += 5; this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.maj(p); } const c = V.pagesLues(p.trouv).length;
      p.envoyer({ k: 'dlg', nom: 'Pierre de mémoire, ' + (n + 1) + ' sur ' + V.CHRONIQUE.length, txt: '« ' + V.CHRONIQUE[n].replace(/«\u202f?\s?/g, '“').replace(/\s?»/g, '”') + ' »' + (neuve ? ' (Pierres trouvées : ' + c + ')' : '') }); if (!neuve) return;
      if (c === 8 || c === 16) { this.trouver(p, V.forger(p.m, 0, 3)); this.dire(p, c + ' pierres lues : la mémoire te confie un objet.'); } if (c === V.CHRONIQUE.length) { p.pvMax += 2; p.pv = p.pvMax; this.trouver(p, V.forger(p.m, 0, 4)); this.defi(p, 'chronique'); this.dire(p, 'Toute l’histoire est à toi. Tu gagnes un cœur.'); } this.defi(p, 'pierre');
    },
    choisir(p, m) {
      const id = possede(V.RECITS, m.r) ? m.r : null, e = id && V.etape(p.hist, id); if (!e || e.t !== 'choix') return; const n = V.PNJ.find(q => q.id === e.pnj);
      if (p.m !== n.m || Math.hypot(n.x * T - p.x, n.y * T - p.y) > 4 * T) return; if ((m.n | 0) === e.bon) this.avancerRecit(p, id, n.nom); else p.envoyer({ k: 'dlg', nom: n.nom, txt: e.non });
    },
    chasse(p, mob) {
      const m = V.surf(mob.m) ? mob.m : V.jumelle(mob.m);
      for (const id in V.RECITS) { const e = V.etape(p.hist, id); if (!e || e.t !== 'tuer' || V.RECITS[id].m !== m || !e.k.includes(mob.k)) continue; p.cpt[id] = (p.cpt[id] || 0) + 1; if (p.cpt[id] >= e.n) this.avancerRecit(p, id); else { this.maj(p, id); this.dire(p, V.RECITS[id].nom + ' : ' + p.cpt[id] + ' sur ' + e.n); } }
    },
    toucher(p, l) {
      if (!l) return; if (l.vue === 'page') return this.lirePage(p, l); if (l.vue === 'faille') return this.traverser(p, l); if (l.vue === 'souvenir') return this.souvenir(p, l); if (l.vue === 'stele') return this.lireStele(p, l); if (l.vue === 'menhir') return this.toucherPierre(p, l);
      for (const id in V.RECITS) {
        const e = V.etape(p.hist, id); if (!e || e.t !== 'trouver' || !e.l.includes(l.id) || p.trouv.includes(l.id)) continue;
        p.trouv.push(l.id); this.fxA(p.m, p.x, p.y, ['soin', p.id]); const n = e.l.filter(q => p.trouv.includes(q)).length; if (n >= e.l.length) this.avancerRecit(p, id); else { this.maj(p, id); this.dire(p, V.RECITS[id].nom + ' : ' + n + ' sur ' + e.l.length); } return;
      }
      if (l.vue === 'brasier') this.dire(p, p.trouv.includes(l.id) ? 'Le feu brûle clair.' : 'Un vieux brasier froid.');
    },
    lireStele(p, l) {
      const s = V.SECRETS[p.m], stele = txt => p.envoyer({ k: 'dlg', nom: 'Stèle ancienne', txt }); if (p.secr.includes(p.m)) return stele('La pierre est tiède. Elle t’a déjà tout donné.');
      const h = this.t % V.JOUR; if (s.t === 'nuit' && this.estNuit() || s.t === 'jour' && h < 70) return this.secret(p);
      if (p.lue === p.m && s.t === 'offrande' && Object.entries(s.cout).every(([k, n]) => (V.RES[k] ? p.res[k] : p.obj[k]) >= n)) { for (const [k, n] of Object.entries(s.cout)) if (V.RES[k]) p.res[k] -= n; else p.obj[k] -= n; return this.secret(p); }
      p.lue = p.m; p.ordre = []; if (s.t === 'attente') { p.stele = p.m; p.repos = this.t; } stele(s.txt + (s.t === 'offrande' ? ' (Touche encore la stèle pour offrir.)' : ''));
    },
    veille(p) {
      const s = V.SECRETS[p.m], l = p.stele === p.m && V.lieux(p.m).find(q => q.vue === 'stele'); if (!l || p.secr.includes(p.m) || Math.hypot((l.x + .5) * T - p.x, (l.y + .5) * T - p.y) > 4 * T) { p.stele = 0; return; }
      if (this.t - p.repos > s.s) this.secret(p);
    },
    toucherPierre(p, l) {
      const s = V.SECRETS[p.m]; if (p.secr.includes(p.m) || p.ordre.at(-1) === l.n) return; p.ordre.push(l.n); this.fxA(p.m, (l.x + .5) * T, (l.y + .5) * T, ['c', l.x, l.y]);
      if (s.bon[p.ordre.length - 1] !== l.n) { p.ordre = []; return this.dire(p, 'Les pierres se taisent. Il faut recommencer.'); }
      if (p.ordre.length === s.bon.length) this.secret(p); else this.dire(p, 'La pierre résonne.');
    },
    fouiller(p, a) {
      const s = V.surf(p.m) && V.SECRETS[p.m]; if (!s || s.t !== 'enfoui' || p.secr.includes(p.m)) return; const l = V.lieux(p.m).find(q => q.vue === 'stele'), x = (l.x + s.dx + .5) * T, y = (l.y + s.dy + .5) * T;
      if (Math.hypot(p.x - x, p.y - y) < 20 || Math.hypot(p.x + Math.cos(a) * 14 - x, p.y + Math.sin(a) * 14 - y) < 14) this.secret(p);
    },
    secret(p) {
      const s = V.SECRETS[p.m]; if (p.secr.includes(p.m)) return; p.secr.push(p.m); this.honorer(p, V.HONNEUR.stele); p.stele = 0; p.ordre = []; const [nom, desc] = V.DONS[s.don];
      if (s.don === 'coeur') { p.pvMax += 2; p.pv = p.pvMax; } else if (s.don === 'or') { p.res.or += 100; p.res.diamant += 2; } else p.dons.push(s.don);
      this.fxA(p.m, p.x, p.y, ['soin', p.id]); this.maj(p); p.envoyer({ k: 'fini' }); p.envoyer({ k: 'dlg', nom: 'Secret découvert', txt: nom + ' ! ' + desc }); this.defi(p, 'secret');
    },
  });
  // Trésors des ruines : un par joueur, plus riches au loin
  Monde.prototype.tresor = function (p, x, y) {
    const i = V.tresors(p.m).findIndex(q => q[0] === x && q[1] === y), id = p.m * 2 + i, n = V.niveau(p.m); if (i < 0 || p.tres.includes(id)) return;
    if ([...this.mobs.values()].some(o => o.m === p.m && !V.MONSTRES[o.k].fuit && dist(o, p) < 70)) return this.dire(p, 'Écarte d’abord les monstres.');
    p.tres.push(id); const or = 8 + n * 6 + i * 10; p.res.or += or; const l = [or + ' or'], plus = (r, k, nom) => { if (V.RES[r]) p.res[r] += k; else p.obj[r] += k; l.push(k + ' ' + nom); };
    if (i || n > 5) plus('diamant', 1 + (n > 6 ? 1 : 0), n > 6 ? 'diamants' : 'diamant'); else plus('lingot', 1 + n, n ? 'lingots' : 'lingot'); plus('potion', 1, 'potion');
    let txt = 'Tu trouves ' + l.join(', ') + '.'; if (p.tres.length % 4 === 0 && p.pvMax < 30) { p.pvMax += 2; p.pv = p.pvMax; txt += ' Ton courage grandit : un cœur de plus !'; } else if (p.pvMax < 30) txt += ' Encore ' + (4 - p.tres.length % 4) + ' avant un nouveau cœur.';
    p.sale = true; p.envoyer({ k: 'atlas', ...this.atlas(p) }); p.envoyer({ k: 'dlg', nom: 'Trésor oublié', txt }); this.honorer(p, V.HONNEUR.tresor); this.defi(p, 'tresor'); this.quetes(p);
  };
  Monde.prototype.nbBats = function (v) { const n = {}; for (const b of this.esp.bats.values()) if (b.v === v.id) n[b.t] = (n[b.t] || 0) + 1; return n; };
  Monde.prototype.compter = function (v, t) { let n = 0; for (const b of this.esp.bats.values()) if (b.v === v.id && b.t === t) n++; return n; };
  V.Monde = Monde; V.ACTIONS = ACTIONS; V.propre = propre;
})(globalThis.V = globalThis.V || {});
