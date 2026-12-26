// Vivre ensemble : factions, titres d'honneur, guildes et équipes. Chargé après sim.js.
// Tous les droits sont vérifiés ici, donc par le serveur ; l'interface ne fait que les refléter.
(function (V) {
  const T = V.T, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), jour = () => Math.floor(Date.now() / 864e5);
  const possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);

  // qg : région centrale du quartier général, qui couvre 3 cartes sur 3
  V.FACTIONS = {
    givrefer: { nom: 'Givrefer', col: '#7fb8e0', qg: [-3, -7], lieu: 'les neiges du nord', metier: 'Une chance sur cinq de tirer une pierre ou un minerai de plus.', dit: 'La lumière ne s’attrape pas, elle se forge. Et ce qu’on a forgé, on le garde derrière de bons murs. Givrefer tient le nord, et l’Ombre s’y casse les dents.' },
    vertebrume: { nom: 'Vertebrume', col: '#6fbf73', qg: [7, 0], lieu: 'les marais et les îles de l’est', metier: 'Une chance sur cinq de cueillir une herbe ou des vivres de plus.', dit: 'La lumière pousse, comme le reste. Il suffit de ne pas l’étouffer. À Vertebrume, on connaît des sentiers que l’Ombre n’a jamais trouvés.' },
    ambre: { nom: 'Ambre', col: '#e8a93d', qg: [-3, 7], lieu: 'les déserts du sud', metier: 'Un peu plus de marchandise à chaque échange au marché.', dit: 'La lumière voyage avec ceux qui osent partir. Ambre va partout où il y a une route, et trace les autres. L’Ombre, elle, ne sait pas marchander.' },
  };
  V.zoneFaction = m => { const [x, y] = V.region(m); return Object.keys(V.FACTIONS).find(k => { const [a, b] = V.FACTIONS[k].qg; return Math.abs(a - x) < 2 && Math.abs(b - y) < 2; }) || null; };
  V.PNJ.push(
    { id: 'em_givrefer', nom: 'Hilda', x: 126.5, y: 158.6, look: 1, m: 0, faction: 'givrefer' },
    { id: 'em_vertebrume', nom: 'Sylvain', x: 129.5, y: 158.6, look: 2, m: 0, faction: 'vertebrume' },
    { id: 'em_ambre', nom: 'Safia', x: 132.5, y: 158.6, look: 4, m: 0, faction: 'ambre' });

  // L'honneur ne baisse jamais. Un titre ouvre des droits, jamais de la force au combat.
  V.TITRES = [['Errant', 0], ['Habitant', 40], ['Écuyer', 120], ['Chevalier', 300], ['Baron', 600], ['Comte', 1000], ['Duc', 1600], ['Prince', 2500]];
  V.rangHonneur = h => { let i = 0; while (V.TITRES[i + 1] && h >= V.TITRES[i + 1][1]) i++; return i; };
  V.titreHonneur = h => V.TITRES[V.rangHonneur(h)][0];
  V.HONNEUR = { recit: 40, conte: 25, page: 8, stele: 25, gardien: 60, relique: 40, tresor: 4, borne: 3, defi: 5, quete: 5, batir: 4, age: 30, relever: 3 };

  V.GRADES = ['Recrue', 'Membre', 'Vétéran', 'Officier', 'Capitaine'];
  V.DROITS = { batir: 1, inviter: 2, gerer: 3, admettre: 3, exclure: 3, promouvoir: 3, banniere: 4, ceder: 4 };
  V.RETRAIT = [0, 40, 120, Infinity, Infinity];                  // de chaque ressource, par jour
  V.PRECIEUX = { diamant: .1, lingot: .25 };                    // part du plafond pour ce qui est rare
  V.plafondRetrait = (g, r) => Math.floor(V.RETRAIT[g] * (V.PRECIEUX[r] || 1));
  V.PLACES = [6, 30];                                           // un village, une guilde
  V.ABSENCE = 14;                                               // jours avant de remplacer un Capitaine disparu
  V.BANNIERES = { couleurs: ['#c8452f', '#2f6fb5', '#3f8f4f', '#8a4fa3', '#d08a2a', '#39424e'], signes: ['Soleil', 'Arbre', 'Couronne', 'Tour', 'Étoile', 'Goutte'] };
  V.EQUIPE_MAX = 5;

  const A = V.ACTIONS;
  Object.assign(V.Monde.prototype, {
    // ---- Honneur ----------------------------------------------------------
    honorer(p, n) {
      const a = V.rangHonneur(p.honneur); p.honneur += n; p.sale = true; const b = V.rangHonneur(p.honneur);
      if (b > a) { p.envoyer({ k: 'titre', t: b }); this.redire(p); this.annonce(p.nom + ' reçoit le titre de ' + V.TITRES[b][0] + '.', p); }
    },
    // Les parties d'avant la 0.8 reçoivent l'honneur de tout ce qu'elles ont déjà accompli
    honneurAcquis(p) {
      const H = V.HONNEUR, d = Object.keys(p.drap);
      return V.eclats(p.hist) * H.recit + p.secr.length * H.stele + d.filter(k => /^b\d+$/.test(k)).length * H.gardien + (p.drap.relique ? H.relique : 0) + p.tres.length * H.tresor + Math.max(0, p.bornes.length - 1) * H.borne + d.filter(k => k.startsWith('d_')).length * H.defi + p.quete * H.quete;
    },
    // Un petit compteur par jour réel : retraits du coffre et entraide
    duJour(p) { const j = jour(); if (!p.ret || p.ret.j !== j) p.ret = { j }; return p.ret; },
    // Ce que les autres voient de lui a changé
    redire(p) { for (const q of this.joueurs.values()) q.connus.delete(p.id); },
    carteVisite(p) { const v = this.vil(p); return [p.id, p.nom, p.look, p.eq.epee, V.rangHonneur(p.honneur), p.faction || '', v && v.guilde ? v.guilde.nom : v ? v.nom : '']; },

    // ---- Village et guilde ------------------------------------------------
    // Remet d'aplomb un village venu d'une ancienne sauvegarde
    reglerVillage(v) {
      v.jrn = v.jrn || []; v.dem = v.dem || []; v.hb = v.hb || {}; if (!v.grades) { v.grades = {}; v.membres.forEach((c, i) => { v.grades[c] = i ? 2 : 4; }); }
      for (const c of Object.keys(v.grades)) if (!v.membres.includes(c)) delete v.grades[c];
      for (const c of v.membres) v.grades[c] ??= 0;
    },
    gradeDe(v, cle) { return v && v.grades && v.membres.includes(cle) ? v.grades[cle] : -1; },
    droit(p, d, muet) {
      const v = this.vil(p), n = V.DROITS[d]; if (v && this.gradeDe(v, p.cle) >= n) return true;
      if (!muet) this.dire(p, v ? 'Il faut être ' + V.GRADES[n] + ' pour cela.' : 'Tu n’as pas de village.'); return false;
    },
    ficheDe(cle) { return [...this.joueurs.values()].find(p => p.cle === cle) || this.fiches.get(cle) || null; },
    membre(v, nom) { return typeof nom === 'string' ? v.membres.find(c => this.nomDe(c) === nom) : undefined; },
    // Ce qu'il lui reste à prendre aujourd'hui dans la réserve commune
    reste(p, v, r) { const l = V.plafondRetrait(Math.max(0, this.gradeDe(v, p.cle)), r); return l === Infinity ? l : Math.max(0, l - (this.duJour(p)[r] || 0)); },
    noter(v, nom, a, r, n) {
      const j = jour(); let l = v.jrn.find(q => q.j === j && q.nom === nom && q.a === a); if (l) v.jrn.splice(v.jrn.indexOf(l), 1); else l = { j, nom, a, r: {} };
      l.r[r] = (l.r[r] || 0) + n; v.jrn.unshift(l); v.jrn.length = Math.min(v.jrn.length, 60);
    },
    detail(p, v) {
      const g = this.gradeDe(v, p.cle), dispo = {}; for (const r in V.RES) { const n = this.reste(p, v, r); dispo[r] = n === Infinity ? -1 : n; }
      const la = new Set([...this.joueurs.values()].map(q => q.cle));
      return { grade: g, dispo, jrn: v.jrn.slice(0, 20), hab: v.hab || [], dem: g >= V.DROITS.admettre ? v.dem.map(d => d.nom) : [], gens: v.membres.map(c => { const f = this.ficheDe(c); return [f ? f.nom : '?', this.gradeDe(v, c), V.rangHonneur(f && f.honneur || 0), la.has(c) ? 1 : 0]; }).sort((a, b) => b[1] - a[1]) };
    },
    places(v) { return V.PLACES[v.guilde ? 1 : 0]; },
    // Pourquoi il ne peut pas entrer dans ce village, ou rien
    refusEntree(f, v) {
      if (f.village) return f.nom + ' a déjà un village.'; if (v.membres.length >= this.places(v)) return v.guilde ? 'La guilde est complète.' : 'Le village est complet. Une guilde accueille plus de monde.';
      return v.guilde && f.faction && f.faction !== v.guilde.fac ? 'Cette guilde sert ' + V.FACTIONS[v.guilde.fac].nom + ', une autre faction.' : null;
    },
    entrer(cle, v) {
      const f = this.ficheDe(cle); if (!f) return; v.membres.push(cle); v.grades[cle] = 0; v.dem = v.dem.filter(d => d.cle !== cle); f.village = v.id; if (v.guilde && !f.faction) f.faction = v.guilde.fac;
      this.annonce(f.nom + ' rejoint ' + (v.guilde ? v.guilde.nom : v.nom) + '.'); if (f.envoyer) { f.sale = f.saleV = true; this.redire(f); this.quetes(f); } this.vMaj(v);
    },
    sortir(cle, v) {
      const f = this.ficheDe(cle), chef = v.grades[cle] === 4; v.membres = v.membres.filter(c => c !== cle); delete v.grades[cle];
      if (f) { f.village = 0; if (f.envoyer) { f.sale = f.saleV = true; this.redire(f); } } if (chef && v.membres.length) this.succeder(v); this.vMaj(v);
    },
    // Le plus haut grade prend la suite ; à égalité, le plus ancien
    succeder(v, parmi = v.membres) {
      const n = parmi.reduce((a, c) => a === null || v.grades[c] > v.grades[a] ? c : a, null); if (n === null) return false;
      for (const c of v.membres) if (v.grades[c] === 4) v.grades[c] = 3; v.grades[n] = 4; this.vMaj(v); this.annonce(this.nomDe(n) + ' prend la tête de ' + (v.guilde ? v.guilde.nom : v.nom) + '.'); return true;
    },
    veillerCapitaines() {
      const t = Date.now(), la = new Set([...this.joueurs.values()].map(p => p.cle)), absent = c => !la.has(c) && t - ((this.fiches.get(c) || {}).vu || t) > V.ABSENCE * 864e5;
      for (const v of this.villages.values()) if (!v.cite && v.membres.length > 1) { const c = v.membres.find(q => v.grades[q] === 4); if (c && !absent(c)) continue; this.succeder(v, v.membres.filter(q => q !== c && !absent(q) && v.grades[q] === 3)); }
    },

    // ---- Équipes ----------------------------------------------------------
    equipeDe(p) { return p.equipe ? this.equipes.get(p.equipe) || null : null; },
    equipiers(p) { const e = this.equipeDe(p); return e ? [...this.joueurs.values()].filter(q => q !== p && q.equipe === e.id) : []; },
    retrouverEquipe(p) { p.equipe = 0; p.invits = []; for (const e of this.equipes.values()) if (e.m.includes(p.cle)) { p.equipe = e.id; e.abs.delete(p.cle); } },
    dire2(e, txt) { for (const q of this.joueurs.values()) if (q.equipe === e.id) this.dire(q, txt); },
    sortirEquipe(cle) {
      for (const e of [...this.equipes.values()]) {
        if (!e.m.includes(cle)) continue; const f = this.ficheDe(cle); e.m = e.m.filter(c => c !== cle); e.abs.delete(cle); if (f && f.envoyer) { f.equipe = 0; f.envoyer({ k: 'eq', l: [] }); }
        if (e.m.length < 2) { for (const q of this.joueurs.values()) if (q.equipe === e.id) { q.equipe = 0; q.envoyer({ k: 'eq', l: [] }); this.dire(q, 'L’équipe est dissoute.'); } this.equipes.delete(e.id); }
        else { if (e.chef === cle) e.chef = e.m.find(c => !e.abs.has(c)) || e.m[0]; this.dire2(e, (f ? f.nom : 'Un équipier') + ' quitte l’équipe.'); }
      }
    },
    inviter(p, q, t) {   // t : 'eq' ou 'vil'. Une seule invitation à la fois entre deux joueurs
      if (p.cdI > this.t) return this.dire(p, 'Attends un instant avant d’inviter encore.'); q.invits = q.invits.filter(i => i.fin > this.t); if (q.invits.length > 3 || q.invits.some(i => i.de === p.id && i.t === t)) return this.dire(p, q.nom + ' n’a pas encore répondu.');
      p.cdI = this.t + 2; const v = t === 'vil' && this.vil(p); q.invits.push({ t, de: p.id, v: v ? v.id : 0, fin: this.t + 60 });
      q.envoyer({ k: 'invite', t, de: p.id, nom: p.nom, v: v ? v.guilde ? v.guilde.nom : v.nom : '', fac: v && v.guilde && !q.faction ? v.guilde.fac : '' }); this.dire(p, 'Invitation envoyée à ' + q.nom + '.');
    },
    diffuserEquipes() {
      for (const e of this.equipes.values()) {
        const l = [...this.joueurs.values()].filter(q => q.equipe === e.id), r = Math.round;
        for (const p of l) p.envoyer({ k: 'eq', chef: e.chef === p.cle ? 1 : 0, l: l.filter(q => q !== p).map(q => [q.id, q.nom, q.look, Math.max(0, q.pv), q.pvMax, q.m, r(q.x), r(q.y), q.terre ? 1 : 0, e.chef === q.cle ? 1 : 0]) });
      }
    },
    // À plusieurs, une récolte en donne parfois davantage ; la faction aide aussi selon son métier
    bonusRecolte(p, r) {
      let n = 0; const f = p.faction, h = Math.random; if (h() < .2 && (f === 'givrefer' && (r === 'pierre' || r === 'minerai') || f === 'vertebrume' && (r === 'herbe' || r === 'vivres'))) n++;
      if (r !== 'diamant' && p.equipe && h() < .25 && this.equipiers(p).some(q => q.m === p.m && dist(p, q) < 200)) n++; return n + this.aide(p, r);
    },

    // ---- À terre ----------------------------------------------------------
    // Un équipier proche peut encore le relever ; sinon il tombe pour de bon
    secourable(p) { return p.sauve > 0 || this.equipiers(p).some(q => q.m === p.m && q.pv > 0 && !q.terre && dist(p, q) < 420); },
    tomber(p) { if (this.secours(p)) { p.pv = 0; p.terre = this.t + 6; p.sale = true; return; } if (!this.secourable(p)) return this.mourir(p); p.pv = 0; p.terre = this.t + 25; p.rel = 0; p.sale = true; for (const q of this.equipiers(p)) q.envoyer({ k: 'alerte', txt: p.nom + ' est à terre ! Va le relever.' }); },

    ticSociete(dt) {
      for (const p of [...this.joueurs.values()]) if (p.terre && (p.terre < this.t || !this.secourable(p))) this.mourir(p);
      if ((this.accEq = (this.accEq || 0) + dt) > .5) { this.accEq = 0; if (this.equipes.size) this.diffuserEquipes(); }
      if ((this.accCap = (this.accCap ?? 50) + dt) > 60) { this.accCap = 0; this.veillerCapitaines(); }
      for (const e of [...this.equipes.values()]) for (const [c, t] of [...e.abs]) if (t < this.t) this.sortirEquipe(c);
    },
  });

  const autre = (M, p, m) => { const q = M.joueurs.get(m.id); return q && q !== p ? q : null; };
  Object.assign(A, {
    // ---- Équipe ----
    inviter(p, m) {
      const q = autre(this, p, m), e = this.equipeDe(p); if (!q) return this.dire(p, 'Ce joueur n’est plus là.');
      if (q.equipe) return this.dire(p, q.nom + ' a déjà une équipe.'); if (e && e.m.length >= V.EQUIPE_MAX) return this.dire(p, 'L’équipe est complète.'); this.inviter(p, q, 'eq');
    },
    inviterVil(p, m) {
      const q = autre(this, p, m), v = this.vil(p); if (!q || !this.droit(p, 'inviter')) return; const non = this.refusEntree(q, v); if (non) return this.dire(p, non); this.inviter(p, q, 'vil');
    },
    reponse(p, m) {
      const i = p.invits.find(o => o.de === m.de && o.t === m.t), q = i && this.joueurs.get(i.de); if (!i) return; p.invits = p.invits.filter(o => o !== i);
      if (i.fin < this.t || !q) return this.dire(p, 'Cette invitation n’est plus valable.'); if (!m.oui) return this.dire(q, p.nom + ' refuse pour le moment.');
      if (i.t === 'vil') { const v = this.villages.get(i.v); if (!v || q.village !== v.id || !this.droit(q, 'inviter', true)) return this.dire(p, 'Cette invitation n’est plus valable.'); const non = this.refusEntree(p, v); return non ? this.dire(p, non) : this.entrer(p.cle, v); }
      if (p.equipe) return this.dire(p, 'Quitte d’abord ton équipe.'); let e = this.equipeDe(q);
      if (!e) { e = { id: this.nid++, chef: q.cle, m: [q.cle], abs: new Map() }; this.equipes.set(e.id, e); q.equipe = e.id; } if (e.m.length >= V.EQUIPE_MAX) return this.dire(p, 'L’équipe est complète.');
      e.m.push(p.cle); p.equipe = e.id; this.dire2(e, p.nom + ' rejoint l’équipe.'); this.diffuserEquipes();
    },
    quitterEq(p) { this.sortirEquipe(p.cle); },
    exclureEq(p, m) { const e = this.equipeDe(p), q = autre(this, p, m); if (e && q && e.chef === p.cle && q.equipe === e.id) this.sortirEquipe(q.cle); },
    rejoindreEq(p, m) {
      const q = this.equipiers(p).find(o => o.id === m.id); if (!q) return; const c = V.surf(q.m) ? q.m : q.m === 1 ? 0 : V.jumelle(q.m), [x, y] = V.borne(p.m); if (!V.surf(p.m) || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 4.5 * T) return this.dire(p, 'Approche-toi d’une borne pour rejoindre ' + q.nom + '.');
      const [a, b] = V.borne(c); this.poserEn(p, c, a, b + 1);
    },
    relever(p, m) {
      const q = this.equipiers(p).find(o => o.id === m.id); if (!q || !q.terre || q.m !== p.m || dist(p, q) > 2.4 * T || p.cdU > this.t) return; p.cdU = this.t + .45; this.fxA(q.m, q.x, q.y, ['soin', q.id]);
      if (++q.rel < 4) return; q.terre = 0; q.pv = Math.ceil(q.pvMax / 3); q.inv = this.t + 2.5; q.sale = true; this.dire(q, p.nom + ' t’a relevé.'); const d = this.duJour(p); if ((d.aide = (d.aide || 0) + 1) <= 5) this.honorer(p, V.HONNEUR.relever);
    },
    abandon(p) { if (p.terre) this.mourir(p); },
    liste(p) { p.envoyer({ k: 'liste', l: [...this.joueurs.values()].filter(q => q !== p).slice(0, 80).map(q => [...this.carteVisite(q), q.equipe ? 1 : 0, q.village ? 1 : 0]) }); },
    chat(p, m) {
      const txt = V.propre(m.txt, 120), c = ['eq', 'vil', 'fac'].includes(m.c) ? m.c : ''; if (!txt || p.cdC > this.t) return; p.cdC = this.t + .7;
      if (c === 'eq' && !p.equipe || c === 'vil' && !p.village || c === 'fac' && !p.faction) return this.dire(p, 'Personne ne t’entendrait ici.');
      for (const q of this.joueurs.values()) if (!c || c === 'eq' && q.equipe === p.equipe || c === 'vil' && q.village === p.village || c === 'fac' && q.faction === p.faction) q.envoyer({ k: 'chat', id: p.id, nom: p.nom, txt, c });
    },

    // ---- Village et guilde ----
    ouvrir(p) { if (!this.droit(p, 'gerer')) return; const v = this.vil(p); v.ouvert = !v.ouvert; this.vMaj(v); },
    // Village ouvert : on entre. Village fermé : on laisse une demande
    rejoindre(p, m) {
      const v = this.villages.get(m.id); if (!v || v.cite || p.village || p.m !== v.m || Math.hypot((v.x + 1.5) * T - p.x, (v.y + 1.5) * T - p.y) > 7 * T) return; const non = this.refusEntree(p, v); if (non) return this.dire(p, non);
      if (v.ouvert) return this.entrer(p.cle, v); if (v.dem.some(d => d.cle === p.cle)) return this.dire(p, 'Ta demande attend déjà une réponse.'); if (v.dem.length >= 20) return this.dire(p, 'Trop de demandes attendent déjà.');
      v.dem.push({ cle: p.cle, nom: p.nom }); this.vSale(v); this.dire(p, 'Demande envoyée.'); for (const q of this.joueurs.values()) if (q.village === v.id && this.droit(q, 'admettre', true)) q.envoyer({ k: 'alerte', txt: p.nom + ' demande à rejoindre ' + v.nom + '.' });
    },
    admettre(p, m) {
      if (!this.droit(p, 'admettre')) return; const v = this.vil(p), d = v.dem.find(q => q.nom === m.nom), f = d && this.ficheDe(d.cle); if (!d) return; v.dem = v.dem.filter(q => q !== d); this.vSale(v); if (!m.oui || !f) return; const non = this.refusEntree(f, v); if (non) return this.dire(p, non); this.entrer(d.cle, v);
    },
    partir(p) {
      const v = this.vil(p); if (!v) return; if (v.membres.length > 1) return this.sortir(p.cle, v); p.village = 0; p.sale = p.saleV = true; this.redire(p);
      for (const b of [...this.esp.bats.values()]) if (b.v === v.id) { this.esp.oter(b); this.pour(b.m, { k: 'bat-', id: b.id }); } this.villages.delete(v.id); this.tous({ k: 'vil-', id: v.id });
    },
    grade(p, m) {
      if (!this.droit(p, 'promouvoir')) return; const v = this.vil(p), c = this.membre(v, m.nom), moi = this.gradeDe(v, p.cle); if (!c || c === p.cle) return; const a = v.grades[c], b = a + (m.d > 0 ? 1 : -1);
      if (b < 0 || b > 3 || a >= moi || b >= moi) return this.dire(p, 'Ton grade ne te le permet pas.'); v.grades[c] = b; this.vSale(v); const f = this.ficheDe(c); if (f.envoyer) this.dire(f, 'Te voilà ' + V.GRADES[b] + ' de ' + (v.guilde ? v.guilde.nom : v.nom) + '.');
    },
    exclure(p, m) { if (!this.droit(p, 'exclure')) return; const v = this.vil(p), c = this.membre(v, m.nom); if (!c || v.grades[c] >= this.gradeDe(v, p.cle)) return; const f = this.ficheDe(c); this.sortir(c, v); if (f && f.envoyer) this.dire(f, 'Tu ne fais plus partie de ' + (v.guilde ? v.guilde.nom : v.nom) + '.'); },
    ceder(p, m) { if (!this.droit(p, 'ceder')) return; const v = this.vil(p), c = this.membre(v, m.nom); if (!c || c === p.cle) return; this.succeder(v, [c]); },
    retirer(p, m) {
      const v = this.vil(p), r = m.r; if (!v || !possede(V.RES, r) || r === 'savoir') return; const b = this.batProche(p, 'foyer', 7); if (!b || b.v !== v.id) return this.dire(p, 'Approche-toi du Foyer.');
      const n = Math.min(10, Math.floor(v.stock[r] || 0), this.reste(p, v, r)); if (n < 1) return this.dire(p, this.reste(p, v, r) < 1 ? 'Tu as déjà pris ta part du jour.' : 'La réserve est vide.');
      v.stock[r] -= n; p.res[r] += n; p.sale = true; if (V.RETRAIT[this.gradeDe(v, p.cle)] !== Infinity) { const d = this.duJour(p); d[r] = (d[r] || 0) + n; } this.noter(v, p.nom, 'pris', r, n); this.vSale(v);
    },
    guilde(p, m) {
      const v = this.vil(p); if (!this.droit(p, 'banniere')) return; const nom = V.propre(m.nom, 20), c = m.c | 0, s = m.s | 0; if (c < 0 || c > 5 || s < 0 || s > 5) return;
      if (v.guilde) { v.guilde.c = c; v.guilde.s = s; return this.vMaj(v); }
      if (V.rangHonneur(p.honneur) < 2) return this.dire(p, 'Il faut le titre d’Écuyer pour fonder une guilde.'); if (!p.faction) return this.dire(p, 'Choisis d’abord une faction, auprès des émissaires de Valombre.');
      if (nom.length < 3) return this.dire(p, 'Donne un nom d’au moins trois lettres.'); if ([...this.villages.values()].some(q => q.guilde && q.guilde.nom.toLowerCase() === nom.toLowerCase())) return this.dire(p, 'Une guilde porte déjà ce nom.');
      const g = v.membres.map(q => this.ficheDe(q)).find(f => f && f !== p && f.faction !== p.faction); if (g) return this.dire(p, g.nom + ' doit d’abord rejoindre ' + V.FACTIONS[p.faction].nom + '.');
      v.guilde = { nom, c, s, fac: p.faction, ne: jour() }; this.vMaj(v); for (const q of this.joueurs.values()) if (q.village === v.id) this.redire(q); this.annonce(p.nom + ' fonde la guilde ' + nom + ' pour ' + V.FACTIONS[p.faction].nom + '.'); p.envoyer({ k: 'fini', n: nom, d: 'Nouvelle guilde' });
    },
    repondre(p, m) {
      const f = typeof m.r === 'string' && m.r.startsWith('fac_') ? m.r.slice(4) : null; if (!f) return this.choisir(p, m); if (!possede(V.FACTIONS, f) || (m.n | 0) !== 0 || p.faction === f) return;
      const n = V.PNJ.find(q => q.faction === f); if (p.m !== n.m || Math.hypot(n.x * T - p.x, n.y * T - p.y) > 4 * T) return; const non = this.refusFaction(p); if (non) return p.envoyer({ k: 'dlg', nom: n.nom, txt: non });
      const neuf = !p.faction; p.faction = f; p.facT = Date.now(); if (neuf) this.honorer(p, 10); p.sale = true; this.redire(p); p.envoyer({ k: 'fini', n: V.FACTIONS[f].nom, d: 'Ta faction' }); p.envoyer({ k: 'dlg', nom: n.nom, txt: 'Bienvenue parmi nous ! ' + V.FACTIONS[f].metier + ' Notre quartier général se trouve dans ' + V.FACTIONS[f].lieu + ' : regarde Menu, Univers.' });
    },
  });
  Object.assign(V.Monde.prototype, {
    refusFaction(p) {
      const v = this.vil(p); if (v && v.guilde) return 'Ta guilde sert ' + V.FACTIONS[v.guilde.fac].nom + '. Quitte-la d’abord, si ton cœur est ailleurs.';
      const j = p.faction ? Math.ceil(7 - (Date.now() - (p.facT || 0)) / 864e5) : 0; return j > 0 ? 'Tu viens de prêter serment ailleurs. Reviens dans ' + j + ' jour' + (j > 1 ? 's' : '') + '.' : null;
    },
    emissaire(p, n) {
      const f = n.faction, F = V.FACTIONS[f], qui = n.nom + ', émissaire ' + (f === 'ambre' ? 'd’' : 'de ') + F.nom; if (p.faction === f) return p.envoyer({ k: 'dlg', nom: qui, txt: 'Content de te voir ! L’Ombre gagne du terrain aux frontières. Douze territoires se disputent la lumière, et nous comptons sur toi. Regarde Menu, Guerre.' });
      const non = this.refusFaction(p); p.envoyer({ k: 'dlg', nom: qui, txt: F.dit + ' ' + (non || F.metier + (p.faction ? ' Quitterais-tu ' + V.FACTIONS[p.faction].nom + ' pour nous ?' : ' Veux-tu nous rejoindre ?')), ...(non ? {} : { choix: ['Rejoindre ' + F.nom], rep: 'fac_' + f }) });
    },
  });
})(globalThis.V);
