// Mécanismes à poser (levier, dalle, herse, piège) et feu qui court sur le bois. Chargé après domaine.js.
(function (V) {
  const { T, N, O } = V, M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random;

  // ---- Les blocs. « de » : l'état d'un autre bloc, qu'on ne pose pas soi-même ----
  V.MECA = { LEVIER: 40, TIRE: 41, DALLE: 42, HERSE: 43, OUVERTE: 44, PIEGE: 45, RENTRE: 46 }; V.PORTEE_MECA = 6;
  const { LEVIER, TIRE, DALLE, HERSE, OUVERTE, PIEGE, RENTRE } = V.MECA;
  Object.assign(V.BLOCS, {
    40: { nom: 'Levier', cout: { bois: 2, pierre: 2 }, dur: 1, bas: 1, solide: 1 }, 41: { nom: 'Levier', cout: { bois: 2, pierre: 2 }, dur: 1, bas: 1, solide: 1, de: 40 },
    42: { nom: 'Dalle à ressort', cout: { pierre: 3 }, solide: 1 },
    43: { nom: 'Herse', cout: { lingot: 1, bois: 2 }, dur: 1, solide: 1 }, 44: { nom: 'Herse', cout: { lingot: 1, bois: 2 }, solide: 1, de: 43 },
    45: { nom: 'Piège à pics', cout: { lingot: 1, pierre: 2 }, solide: 1 }, 46: { nom: 'Piège à pics', cout: { lingot: 1, pierre: 2 }, solide: 1, de: 45 },
  });
  V.blocBase = b => V.BLOCS[b] && V.BLOCS[b].de || b;
  Object.assign(V.DEFIS, { herse: 'Ouvrir une herse avec un mécanisme', piege: 'Prendre un monstre dans un piège', feu: 'Éteindre un feu' });

  // ---- Le feu ----
  V.BRULE = new Set([1, 3, 6, 8, 10, 14, 17, 19]); V.DUREE_FEU = 9; V.RAYON_EAU = 9;

  const xy = c => { const i = c % 1e6; return [i % N, Math.floor(i / N)]; }, { mettreBloc, tic, exploser, vPublic, bouger } = M, { bloc } = A;
  Object.assign(M, {
    // Toutes les pièces de mécanisme, carte par carte
    mecas() { if (!this.meca) { this.meca = new Map(); for (const [c, b] of this.esp.blocs) if (b >= LEVIER && b <= RENTRE) this.noterMeca(c, b); } return this.meca; },
    noterMeca(c, b) { const m = Math.floor(c / 1e6); let l = this.meca.get(m); if (b >= LEVIER && b <= RENTRE) { if (!l) this.meca.set(m, l = new Map()); l.set(c, b); } else if (l && l.delete(c) && !l.size) this.meca.delete(m); },
    mettreBloc(c, b) { this.mecas(); mettreBloc.call(this, c, b); this.noterMeca(c, b); if (this.feux && this.feux.has(c)) this.feux.delete(c); },
    basculer(c, b) { this.esp.blocs.set(c, b); this.noterMeca(c, b); this.pour(Math.floor(c / 1e6), { k: 'bloc', c, b, s: 1 }); },
    autourMeca(m, x, y, types) { const l = this.mecas().get(m), r = []; if (l) for (const [c, b] of l) if (types.includes(b)) { const [a, q] = xy(c); if (Math.hypot(a - x, q - y) <= V.PORTEE_MECA) r.push([c, b, a, q]); } return r; },
    ticMeca() {
      this.presses = this.presses || new Map(); const J = [...this.joueurs.values()];
      // Une dalle tient les herses ouvertes tant qu'un joueur du village est dessus, et deux secondes encore
      for (const p of J) { const x = Math.floor(p.x / T), y = Math.floor(p.y / T); if (this.esp.bloc(p.m, x, y) !== DALLE || p.terre || !this.mecas().has(p.m) || !this.passe(p, x, y)) continue; for (const [c, b] of this.autourMeca(p.m, x, y, [HERSE, OUVERTE])) { this.presses.set(c, this.t + 2); if (b === HERSE) { this.basculer(c, OUVERTE); this.fxA(p.m, p.x, p.y, ['herse']); this.defi(p, 'herse'); } } }
      for (const [c, f] of this.presses) if (f < this.t) { const m = Math.floor(c / 1e6), [x, y] = xy(c); if (this.esp.bloc(m, x, y) !== OUVERTE || this.autourMeca(m, x, y, [TIRE]).length) { this.presses.delete(c); continue; } if (this.gene(m, x, y)) continue; this.presses.delete(c); this.basculer(c, HERSE); this.fxA(m, (x + .5) * T, (y + .5) * T, ['herse']); }
      // Un piège pique tout monstre hostile qui passe
      const pieges = this.pieges = this.pieges || new Map(); for (const [c, f] of pieges) if (f < this.t) pieges.delete(c);
      for (const o of [...this.mobs.values()]) { if (!this.mecas().has(o.m)) continue; const s = V.MONSTRES[o.k]; if (s.doux || s.vole || !s.deg) continue; const x = Math.floor(o.x / T), y = Math.floor(o.y / T); if (this.esp.bloc(o.m, x, y) !== PIEGE) continue; const c = this.esp.cle(o.m, x, y); if (pieges.has(c)) continue; pieges.set(c, this.t + 1.6); this.fxA(o.m, (x + .5) * T, (y + .5) * T, ['pic']); this.frapper(o, 4, 0, 0, null); for (const p of J) if (p.m === o.m && Math.hypot(p.x - o.x, p.y - o.y) < 250 && this.aDroit(p, x, y)) this.defi(p, 'piege'); }
    },
    // Dans un village, seuls ses membres font marcher les mécanismes ; ailleurs, tout le monde
    passe(p, x, y) { for (const v of this.villages.values()) if (v.m === p.m && v.id !== p.village && V.dansZone(v, x, y)) return false; return true; },

    // ---- Le feu : il prend, court de proche en proche, et s'éteint ----
    // Raison qui empêche une case de brûler, ou rien
    ignifuge(m, x, y) {
      if (!V.surf(m) || this.mouille(m)) return true; for (const b of this.esp.bats.values()) if (b.t === 'fontaine' && b.m === m && Math.hypot(b.x - x, b.y - y) <= V.RAYON_EAU) return true;
      for (const v of this.villages.values()) if (v.m === m && V.dansZone(v, x, y)) return !!v.cite || v.feu === false || ![...this.joueurs.values()].some(p => p.village === v.id); return false;
    },
    allumer(m, x, y) { const c = this.esp.cle(m, x, y); this.feux = this.feux || new Map(); if (this.feux.size > 120 || this.feux.has(c) || !V.BRULE.has(this.esp.bloc(m, x, y)) || this.ignifuge(m, x, y)) return false; this.feux.set(c, { fin: this.t + V.DUREE_FEU * (.8 + alea() * .4), saut: this.t + 2.5 }); this.feuMaj = true; return true; },
    eteindre(c) { if (this.feux && this.feux.delete(c)) this.feuMaj = true; },
    ticFeu() {
      const F = this.feux; if (F && F.size) {
        const prev = new Set(); for (const [c, f] of [...F]) {
          const m = Math.floor(c / 1e6), [x, y] = xy(c); if (!V.BRULE.has(this.esp.bloc(m, x, y)) || this.ignifuge(m, x, y)) { this.eteindre(c); continue; }
          for (const v of this.villages.values()) if (v.m === m && V.dansZone(v, x, y)) { prev.add(v); break; }
          for (const q of [...this.joueurs.values(), ...this.mobs.values()]) if (q.m === m && Math.hypot(q.x - (x + .5) * T, q.y - (y + .5) * T) < 13) q.cle ? this.t > (q.brule || 0) && (q.brule = this.t + 1.5, this.blesser(q, 1, q.x - (x + .5) * T, q.y - (y + .5) * T)) : !V.MONSTRES[q.k].doux && !V.MONSTRES[q.k].feu && alea() < .3 && this.frapper(q, 1, 0, 0, null);
          if (f.saut < this.t) { f.saut = this.t + 1.6; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if ((a || b) && alea() < (a && b ? .22 : .45)) this.allumer(m, x + a, y + b); }
          if (f.fin < this.t) { const b = this.esp.bloc(m, x, y); this.mettreBloc(c, 0); this.feuMaj = true; for (const v of this.villages.values()) if (v.m === m && V.dansZone(v, x, y)) { v.cendres = [...(v.cendres || []).filter(q => q[0] !== c), [c, b]].slice(-80); this.vSale(v); } }
        }
        for (const v of prev) if (!(v.alarme > this.t)) { v.alarme = this.t + 60; for (const p of this.joueurs.values()) if (p.village === v.id) this.dire(p, 'Au feu ! Ton village brûle. Va éteindre les flammes.'); }
        this.feuMaj = true;
      }
      if (!this.feuMaj) return; this.feuMaj = false; const par = new Map(); for (const c of F ? F.keys() : []) { const m = Math.floor(c / 1e6); if (!par.has(m)) par.set(m, []); par.get(m).push(c); }
      for (const p of this.joueurs.values()) { const l = par.get(p.m) || []; if (l.length || p.voitFeu) p.envoyer({ k: 'feux', l }); p.voitFeu = l.length > 0; }
    },
    // Une vesse qui éclate met le feu au bois qu'elle n'a pas emporté
    exploser(o) { const { m } = o, x = Math.floor(o.x / T), y = Math.floor(o.y / T); exploser.call(this, o); for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) if (Math.hypot(a, b) < 4.3 && alea() < .3) this.allumer(m, x + a, y + b); },
    // Un tir de feu enflamme le bois ; celui d'un joueur jamais dans un village
    tirsDeFeu(dt) {
      for (const f of this.tirs.values()) {
        if (f.k !== 'flamme' && (f.k !== 'boule' || f.froid) || !V.surf(f.m)) continue; const x = Math.floor((f.x + f.vx * dt * 1.5) / T), y = Math.floor((f.y + f.vy * dt * 1.5) / T); if (!V.BRULE.has(this.esp.bloc(f.m, x, y))) continue;
        const p = this.joueurs.get(f.de); if (p) { if ([...this.villages.values()].some(v => v.m === f.m && V.dansZone(v, x, y))) continue; const q = this.guerreDe(f.m); if (q && q.de === p.faction) continue; } else if (alea() > .5) continue; this.allumer(f.m, x, y);
      }
    },
    vPublic(v) { return { ...vPublic.call(this, v), feu: v.feu === false ? 0 : 1, cendres: (v.cendres || []).length }; },
    tic(dt) { this.tirsDeFeu(dt); tic.call(this, dt); if ((this.accMec = (this.accMec || 0) + dt) > .2) { this.accMec = 0; this.ticMeca(); } if ((this.accFeu = (this.accFeu || 0) + dt) > .5) { this.accFeu = 0; this.ticFeu(); } },
  });

  Object.assign(A, {
    bloc(p, m) { if (V.BLOCS[m.b | 0] && V.BLOCS[m.b | 0].de) return; bloc.call(this, p, m); },
    levier(p, m) {
      const x = m.x | 0, y = m.y | 0, b = this.esp.bloc(p.m, x, y); if (b !== LEVIER && b !== TIRE || p.cdU > this.t || Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) > 2.6 * T) return; p.cdU = this.t + .4; if (!this.passe(p, x, y)) return this.dire(p, 'Ce levier appartient à un autre village.');
      const tire = b === LEVIER; this.basculer(this.esp.cle(p.m, x, y), tire ? TIRE : LEVIER); this.fxA(p.m, (x + .5) * T, (y + .5) * T, ['levier']); let n = 0, gene = 0, reste = 0;
      for (const [c, q, a, d] of this.autourMeca(p.m, x, y, [HERSE, OUVERTE, PIEGE, RENTRE])) { const veut = q === HERSE || q === OUVERTE ? tire ? OUVERTE : HERSE : tire ? RENTRE : PIEGE; if (q === veut) continue; if (!tire && this.autourMeca(p.m, a, d, [TIRE]).length) { reste++; continue; } if (veut === HERSE && this.gene(p.m, a, d)) { gene++; this.presses = this.presses || new Map(); this.presses.set(c, this.t + 1); continue; } this.basculer(c, veut); if (veut === OUVERTE) this.defi(p, 'herse'); n++; }
      if (!n && !gene) this.dire(p, reste ? 'Un autre levier est encore tiré à côté.' : 'Rien à commander à moins de ' + V.PORTEE_MECA + ' cases.');
    },
    eteindre(p) {
      if (!this.feux || p.cdU > this.t) return; p.cdU = this.t + .35; let n = 0; for (const c of [...this.feux.keys()]) { const [x, y] = xy(c); if (Math.floor(c / 1e6) === p.m && Math.hypot((x + .5) * T - p.x, (y + .5) * T - p.y) < 2.6 * T) { this.eteindre(c); this.fxA(p.m, (x + .5) * T, (y + .5) * T, ['vapeur']); n++; } }
      if (n) { this.defi(p, 'feu'); this.feuMaj = true; }
    },
    feuVillage(p, m) { const v = this.vil(p); if (!v || !this.droit(p, 'gerer')) return; v.feu = !!m.n; this.vMaj(v); this.dire(p, v.feu ? 'Le feu peut de nouveau prendre dans ton village.' : 'Le feu ne prendra plus dans ton village.'); },
    // Rebâtir ce que le feu a pris, au même endroit
    rebatir(p) {
      const v = this.vil(p); if (!v || !(v.cendres || []).length || !this.droit(p, 'batir') || p.m !== v.m) return; let n = 0, pauvre = false; const reste = [];
      for (const [c, b] of v.cendres) { const [x, y] = xy(c), D = V.BLOCS[b]; if (this.esp.refusBloc(b, v.m, x, y)) continue; if (this.gene(v.m, x, y)) { reste.push([c, b]); continue; } if (!this.peut(p, D.cout, true)) { pauvre = true; reste.push([c, b]); continue; } this.payer(p, D.cout, true); this.mettreBloc(c, b); n++; }
      v.cendres = reste; this.bilan(v); this.vMaj(v); this.dire(p, n ? n + (n > 1 ? ' blocs rebâtis.' : ' bloc rebâti.') + (pauvre ? ' Il manque des ressources pour le reste.' : '') : pauvre ? 'Il manque des ressources.' : 'La place est déjà prise.');
    },
  });
})(globalThis.V);
