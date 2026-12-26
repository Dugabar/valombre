// La tour sans fin : des étages de plus en plus durs, et un record à battre. Chargé après saisons.js.
(function (V) {
  const { T, C, O, hash } = V, M = V.Monde.prototype, A = V.ACTIONS, alea = Math.random;
  V.etageDe = m => m % 1000;
  Object.assign(V.DEFIS, { tour5: 'Atteindre l’étage 5 de la tour', tour15: 'Atteindre l’étage 15 de la tour', tour30: 'Atteindre l’étage 30 de la tour' });
  V.PNJ.push({ id: 'eudes', nom: 'Eudes, gardien de la tour', x: 133.5, y: 148.6, look: 13, m: 0 });
  const CX = 22, CY = 22, chef = e => e % 5 === 0, memo = new Map();
  V.planTour = m => {
    let s = memo.get(m); if (s) return s; const w = 46, h = 52, e = V.etageDe(m), boss = chef(e), rx = boss ? 5 : 8, ry = boss ? 4 : 6, cases = new Uint8Array(w * h).fill(C.MUR), obj = new Uint8Array(w * h), i = (x, y) => y * w + x, r = n => hash(e, Math.floor(m / 1000) % 997, 950 + n);
    for (let y = CY - ry; y <= CY + ry; y++) for (let x = CX - rx; x <= CX + rx; x++) cases[i(x, y)] = C.DALLE;
    for (const [a, b] of [[-rx, -ry], [rx, -ry], [-rx, ry], [rx, ry]]) obj[i(CX + a, CY + b)] = O.TORCHE;
    if (!boss) { const g = Math.floor(r(1) * 5), t = r(2) < .25 && e > 6 ? C.LAVE : r(2) < .5 ? C.FOSSE : C.MUR; for (const [a, b] of [[[4, 3], [4, 2]], [[3, 2], [5, 2], [4, 2]], [[5, 0], [4, 0], [3, 0]], [[2, 3], [3, 3], [5, 1]], [[6, 3], [2, 2]]][g]) for (const u of [-1, 1]) for (const v of [-1, 1]) cases[i(CX + a * u, CY + b * v)] = t; for (let n = 0; n < 4; n++) { const x = CX - 7 + Math.floor(r(10 + n) * 15), y = CY - 5 + Math.floor(r(20 + n) * 11); if (cases[i(x, y)] === C.DALLE && !obj[i(x, y)] && Math.abs(x - CX) > 1) obj[i(x, y)] = O.POT; } }
    // Au nord, la grille puis l'escalier ; au sud, la sortie
    for (const y of [CY - ry - 1, CY - ry - 2]) cases[i(CX, y)] = C.DALLE; obj[i(CX, CY - ry - 1)] = O.GRILLE; obj[i(CX, CY - ry - 2)] = O.SORTIE; cases[i(CX, CY + ry + 1)] = C.DALLE; obj[i(CX, CY + ry + 1)] = O.SORTIE;
    s = { w, h, cases, obj }; if (memo.size > 40) memo.clear(); memo.set(m, s); return s;
  };
  const salles = V.salles; V.salles = m => V.tour(m) ? { gardien: { x: CX - 5, y: CY - 4, cx: CX, cy: CY } } : salles(m);
  const POOL = [['gelee', 'gobelin', 'chauve', 'gelee'], ['gobelin', 'araignee', 'guepe', 'squelette'], ['squelette', 'loup', 'scorpion', 'crapaud'], ['momie', 'givre', 'salamandre', 'bouc', 'souchot'], ['ombre', 'archombre', 'momie', 'salamandre', 'feufollet', 'capombre']];
  const { fiche, joindre, moiPlus, mourir, sortirPiece, replacer, tic } = M, { parler } = A, dehors = () => { const n = V.PNJ.find(q => q.id === 'eudes'); return [n.x, n.y + 1.2]; };
  const oublier = p => { for (const k in p.drap) if (/^g\d{10}$/.test(k)) { delete p.drap[k]; p.sale = true; } };
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.tourR = p.tourR || 0; return p; },
    fiche(p) { const f = fiche.call(this, p); if (V.tour(f.m)) { const [x, y] = dehors(); f.m = 0; f.x = x * T; f.y = y * T; } if (f.drap) for (const k in f.drap) if (/^g\d{10}$/.test(k)) delete f.drap[k]; return f; },
    moiPlus(p) { return { ...moiPlus.call(this, p), tourR: p.tourR }; },
    replacer(p) { if (!V.tour(p.m)) oublier(p); replacer.call(this, p); },
    mourir(p) { if (!V.tour(p.m)) return mourir.call(this, p); const e = V.etageDe(p.m), or = p.res.or; mourir.call(this, p); p.res.or = or; p.sale = true; p.envoyer({ k: 'dlg', nom: 'La tour sans fin', txt: 'Tu tombes à l’étage ' + e + '. La tour te rend doucement au monde, sans rien te prendre. Ton record : étage ' + p.tourR + '.' }); },
    monterTour(p, m) {
      const e = V.etageDe(m), ry = chef(e) ? 4 : 6; p.m = m; p.x = (CX + .5) * T; p.y = (CY + ry - .3) * T; p.bud = 60; p.inv = this.t + 1.5; this.replacer(p); const S = this.tours || (this.tours = new Map()); if (S.has(m)) return; const l = [];
      if (chef(e)) { const o = this.naitre(e % 10 ? 'ronceroi' : 'titan', m, (CX + .5) * T, (CY - 1.5) * T, { st_t: 1.8 }); o.pv = o.pvm = Math.round(o.pv * .8); l.push(o.id); }
      else for (let i = 0, n = Math.min(9, 3 + Math.floor(e / 3)), t = POOL[Math.min(4, Math.floor(e / 4))]; i < n; i++) for (let q = 0; q < 30; q++) { const x = CX - 7 + Math.floor(alea() * 15), y = CY - 5 + Math.floor(alea() * 8); if (this.esp.c(m, x, y) === C.DALLE && !this.esp.o(m, x, y) && this.esp.libre(m, (x + .5) * T, (y + .5) * T, null, 7)) { l.push(this.naitre(t[Math.floor(alea() * t.length)], m, (x + .5) * T, (y + .5) * T, { st_t: 1 + alea() }).id); break; } }
      S.set(m, { l, fait: false });
    },
    sortirPiece(p) {
      if (!V.tour(p.m)) return sortirPiece.call(this, p); const e = V.etageDe(p.m); if (p.y < CY * T && e < 999) return this.monterTour(p, p.m + 1);
      const [x, y] = dehors(); p.m = 0; p.x = x * T; p.y = y * T; p.bud = 60; this.replacer(p); this.dire(p, 'Tu quittes la tour. Ton record : étage ' + p.tourR + '.');
    },
    ticTour() {
      for (const [m, s] of this.tours || []) {
        const J = [...this.joueurs.values()].filter(p => p.m === m); if (!J.length) { this.tours.delete(m); for (const o of [...this.mobs.values()]) if (o.m === m) this.mobs.delete(o.id); continue; }
        if (!s.fait && !s.l.some(i => this.mobs.has(i))) {
          s.fait = true; const e = V.etageDe(m); for (const o of [...this.mobs.values()]) if (o.m === m) this.mobs.delete(o.id);
          for (const p of J) { const rec = e > p.tourR; if (rec) p.tourR = e; const or = 3 + e; p.res.or += or; p.pv = Math.min(p.pvMax, p.pv + (chef(e) ? p.pvMax : 2)); this.fxA(m, p.x, p.y, ['soin', p.id]); if (chef(e)) { this.trouver(p, V.forger(m, e, e % 25 === 0 ? 4 : e % 10 === 0 ? 3 : 2)); if (rec) this.honorer(p, 10 + e); } for (const n of [5, 15, 30]) if (e >= n) this.defi(p, 'tour' + n); this.dire(p, 'Étage ' + e + ' vaincu : ' + or + ' or' + (rec ? ', nouveau record !' : '.') + ' L’escalier s’ouvre au nord.'); }
        }
        if (s.fait) for (const p of J) if (!p.drap['g' + m]) { p.drap['g' + m] = 1; p.sale = true; }
      }
    },
    tic(dt) { if (this.tours && this.tours.size && (this.accTour = (this.accTour || 0) + dt) > .3) { this.accTour = 0; this.ticTour(); } tic.call(this, dt); },
  });
  Object.assign(A, {
    parler(p, m) { const n = m.id === 'eudes' && V.PNJ.find(q => q.id === m.id); if (!n) return parler.call(this, p, m); if (p.m === n.m && Math.hypot(n.x * T - p.x, n.y * T - p.y) < 3 * T) p.envoyer({ k: 'panneau', p: 'tour' }); },
    tour(p) {
      const [x, y] = dehors(); if (p.m || Math.hypot(x * T - p.x, y * T - p.y) > 4 * T || p.pv <= 0) return this.dire(p, 'Va voir Eudes, à Valombre.'); const m = 1e9 + (this.nid++ % 7e6) * 1000 + 1, e = this.equipeDe(p), amis = e ? [...this.joueurs.values()].filter(q => q !== p && this.equipeDe(q) === e && !q.m && q.pv > 0 && Math.hypot(q.x - p.x, q.y - p.y) < 6 * T) : [];
      for (const q of [p, ...amis]) this.monterTour(q, m);
    },
  });
})(globalThis.V);
