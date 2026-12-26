// Vivre ensemble en ligne : échanges entre joueurs, discussion surveillée, signalements et modération. Chargé en dernier.
(function (V) {
  const { T } = V, M = V.Monde.prototype, A = V.ACTIONS, possede = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  // Tout ce qui se donne de la main à la main : ressources, puis richesses de guerre (préfixe b_)
  V.ECHANGEABLES = [...Object.keys(V.RES).filter(r => r !== 'savoir'), ...Object.keys(V.RICHESSES).map(r => 'b_' + r)];
  V.nomEchange = r => r.startsWith('b_') ? V.RICHESSES[r.slice(2)].nom : V.RES[r];
  Object.assign(V.DEFIS, { echange: 'Faire un échange avec un autre joueur' });

  // ---- Des mots propres ----
  const MOTS = ['connard', 'connasse', 'salope', 'pute', 'putain', 'encule', 'enculer', 'fdp', 'ntm', 'batard', 'pede', 'negre', 'bougnoule', 'youpin', 'tapette', 'nique', 'niquer', 'suce', 'bite', 'couille', 'merde', 'fuck', 'bitch', 'nigger', 'faggot', 'cunt'], sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's' }, nu = s => sansAccent(s).replace(/[013457@$]/g, c => LEET[c]).replace(/[^a-z]/g, '').replace(/(.)\1{2,}/g, '$1');
  V.vilain = mot => { const n = nu(mot); return MOTS.includes(n) || n.length > 3 && MOTS.includes(n.replace(/s$/, '')); };
  V.adoucir = txt => txt.replace(/\S+/g, m => V.vilain(m) ? '•'.repeat(Math.min(6, m.length)) : m);

  const { joindre, quitter, serialiser, moiPlus, tic } = M, { chat } = A;
  Object.assign(M, {
    joindre(cle, msg, envoyer) {
      if (msg && typeof msg.nom === 'string' && msg.nom.split(/\s+/).some(V.vilain)) msg = { ...msg, nom: 'Voyageur' }; if (!this.signal) this.signal = (this.sauveSignal || []).slice(-300);
      const p = joindre.call(this, cle, msg, envoyer); p.muetJ = p.muetJ || 0; p.dits = []; return p;
    },
    quitter(p) { this.finEchange(p, 'L’autre joueur est parti.'); quitter.call(this, p); },
    serialiser() { const s = serialiser.call(this); s.signal = this.signal || this.sauveSignal || []; return s; },
    moiPlus(p) { return { ...moiPlus.call(this, p), modo: p.modo ? 1 : 0 }; },
    // Le serveur demande ceci avant de laisser entrer
    banni(cle) { const f = this.fiches.get(cle); return !!f && (f.ban || 0) > Date.now(); },

    // ---- Échanges ----
    stockDe(p, r) { return Math.floor(r.startsWith('b_') ? (p.biens || {})[r.slice(2)] || 0 : p.res[r] || 0); },
    bouger1(p, r, n) { if (r.startsWith('b_')) { const k = r.slice(2); p.biens[k] = (p.biens[k] || 0) + n; } else p.res[r] += n; p.sale = true; },
    direEchange(e) { for (const [i, p] of e.j.entries()) { const q = e.j[1 - i]; p.envoyer({ k: 'echange', avec: q.nom, moi: e.o[i], lui: e.o[1 - i], okMoi: e.ok[i], okLui: e.ok[1 - i] }); } },
    finEchange(p, txt) { const e = p.ech; if (!e) return; for (const q of e.j) { q.ech = null; q.envoyer({ k: 'echange', fin: 1 }); if (txt && q !== p) this.dire(q, txt); } },
    tic(dt) { tic.call(this, dt); if ((this.accEnt = (this.accEnt || 0) + dt) > 1) { this.accEnt = 0; for (const p of this.joueurs.values()) if (p.ech) { const q = p.ech.j.find(o => o !== p); if (q.m !== p.m || dist(p, q) > 8 * T || p.pv <= 0) this.finEchange(p, 'Vous êtes trop loin l’un de l’autre.'); } } },
  });
  // Les signalements d'une ancienne sauvegarde
  const Ancien = V.Monde; V.Monde = class extends Ancien { constructor(s, ...a) { super(s, ...a); this.sauveSignal = s && s.signal || []; } };
  const autre = (w, p, id) => { const q = w.joueurs.get(id); return q && q !== p ? q : null; };
  Object.assign(A, {
    proposer(p, m) {
      const q = autre(this, p, m.id); if (!q) return; if (q.m !== p.m || dist(p, q) > 6 * T) return this.dire(p, 'Approche-toi de ' + q.nom + '.'); if (p.ech || q.ech) return this.dire(p, 'Un échange est déjà en cours.');
      if (q.veut && q.veut[0] === p.id && q.veut[1] > this.t) { q.veut = null; const e = { j: [p, q], o: [{}, {}], ok: [0, 0] }; p.ech = q.ech = e; return this.direEchange(e); }
      if (p.cdE > this.t) return; p.cdE = this.t + 5; p.veut = [q.id, this.t + 30]; q.envoyer({ k: 'veutEchange', id: p.id, nom: p.nom }); this.dire(p, 'Tu proposes un échange à ' + q.nom + '.');
    },
    offre(p, m) {
      const e = p.ech; if (!e || !V.ECHANGEABLES.includes(m.r)) return; const i = e.j.indexOf(p), n = Math.max(0, Math.min(this.stockDe(p, m.r), m.n | 0)); if (n) e.o[i][m.r] = n; else delete e.o[i][m.r];
      e.ok = [0, 0]; e.des = this.t + 1.5; this.direEchange(e);   // toute retouche annule les deux accords
    },
    accord(p) {
      const e = p.ech; if (!e || (e.des || 0) > this.t) return; e.ok[e.j.indexOf(p)] = 1; if (!e.ok[0] || !e.ok[1]) return this.direEchange(e);
      if (e.j.some((q, i) => Object.entries(e.o[i]).some(([r, n]) => this.stockDe(q, r) < n))) { e.ok = [0, 0]; for (const q of e.j) this.dire(q, 'L’un de vous n’a plus tout ce qu’il propose.'); return this.direEchange(e); }
      const donne = e.o.some(o => Object.keys(o).length); for (const [i, q] of e.j.entries()) for (const [r, n] of Object.entries(e.o[i])) { this.bouger1(q, r, -n); this.bouger1(e.j[1 - i], r, n); }
      for (const q of e.j) { if (donne) this.defi(q, 'echange'); this.dire(q, 'Échange conclu.'); } this.finEchange(p);
    },
    finir(p) { this.finEchange(p, p.nom + ' a annulé l’échange.'); },

    // ---- Discussion ----
    chat(p, m) {
      if (p.muetJ > Date.now()) return this.dire(p, 'Tu ne peux pas parler pendant encore ' + Math.ceil((p.muetJ - Date.now()) / 60000) + ' min.');
      const txt = V.adoucir(V.propre(m.txt, 120)), t = Date.now(); if (!txt) return; p.dits = p.dits.filter(d => t - d[0] < 600000).slice(-7);
      const proches = p.dits.filter(d => t - d[0] < 12000); if (proches.length >= 6 || proches.filter(d => d[1] === txt).length >= 2) { p.muetJ = t + 30000; return this.dire(p, 'Doucement ! Attends trente secondes avant de reparler.'); }
      p.dits.push([t, txt]); chat.call(this, p, { ...m, txt });
    },
    signaler(p, m) {
      const q = autre(this, p, m.id), t = Date.now(); if (!q || p.cdS > t) return; p.cdS = t + 20000; if (this.signal.some(s => s.par === p.cle && s.cle === q.cle && t - s.t < 3600000)) return this.dire(p, 'Tu as déjà signalé ce joueur.');
      this.signal.push({ t, par: p.cle, nomPar: p.nom, cle: q.cle, nom: q.nom, dits: q.dits.map(d => d[1]) }); if (this.signal.length > 300) this.signal.shift(); this.dire(p, 'Merci. Ce joueur est signalé, avec ses derniers messages.');
      if (new Set(this.signal.filter(s => s.cle === q.cle && t - s.t < 3600000).map(s => s.par)).size >= 3 && q.muetJ < t) { q.muetJ = t + 900000; q.sale = true; this.dire(q, 'Plusieurs joueurs t’ont signalé. Tu ne peux plus parler pendant 15 minutes.'); }
    },
    // Réservé aux modérateurs, désignés par le serveur
    moderer(p, m) {
      if (!p.modo) return; if (m.q === 'liste') return p.envoyer({ k: 'signal', l: this.signal.slice(-40).reverse().map((s, i) => ({ i, t: s.t, par: s.nomPar, nom: s.nom, dits: s.dits, cle: s.cle.slice(0, 12) })) });
      const cle = typeof m.cle === 'string' && m.cle.length >= 12 && [...this.fiches.keys(), ...[...this.joueurs.values()].map(q => q.cle)].find(c => c.startsWith(m.cle)); if (!cle || cle === p.cle) return; const q = [...this.joueurs.values()].find(o => o.cle === cle), f = q || this.fiches.get(cle), H = 3600000; if (!f) return;
      if (m.q === 'muet') f.muetJ = Date.now() + H; else if (m.q === 'ban') f.ban = Date.now() + 7 * 24 * H; else if (m.q === 'pardon') { f.muetJ = 0; f.ban = 0; this.signal = this.signal.filter(s => s.cle !== cle); } else return;
      this.dire(p, f.nom + ' : ' + { muet: 'muet pendant une heure.', ban: 'banni pendant sept jours.', pardon: 'pardonné.' }[m.q]); if (q) { q.sale = true; if (m.q === 'ban') q.envoyer({ k: 'fin', txt: 'Un modérateur t’a exclu pendant sept jours.' }); }
    },
  });
})(globalThis.V);
