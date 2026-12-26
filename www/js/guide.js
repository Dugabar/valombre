// Les premières minutes, pas à pas. Seulement pour une nouvelle partie, et on peut le passer.
(function (V) {
  const { T, O } = V, J = V.J, $ = i => document.getElementById(i), CLE = 'valombre-guide', doigt = matchMedia('(pointer:coarse)').matches, rouge = doigt ? 'garde le bouton rouge appuyé' : 'garde Espace enfoncé';
  let n = -1, dep = null, roule = false, cache = { t: -9, c: null }, vu = '';
  // La chose la plus proche, revue deux fois par seconde
  const pres = (f, r = 26) => { if (J.horloge - cache.t < .5) return cache.c; const X = Math.floor(J.moiPos.x / T), Y = Math.floor(J.moiPos.y / T); let c = null, d = 1e9; if (V.surf(J.moiPos.m)) for (let y = Y - r; y <= Y + r; y++) for (let x = X - r; x <= X + r; x++) { const e = Math.hypot(x - X, y - Y); if (e < d && f(J.esp.o(J.moiPos.m, x, y))) { d = e; c = [(x + .5) * T, (y + .5) * T]; } } cache = { t: J.horloge, c }; return c; };
  const arbre = () => pres(o => o === O.ARBRE || o === O.SAPIN), roche = () => pres(o => o === O.ROCHER);
  // Un bel endroit pour fonder le village : plat, vide et assez loin de la cité
  let site; const terrain = () => {
    if (site !== undefined) return site; site = null; const m = 0; for (let r = 33; r < 62 && !site; r += 2) for (let i = 0; i < 40 && !site; i++) { const a = i / 40 * Math.PI * 2 + .8, x = Math.round(V.CITE.x + Math.cos(a) * r), y = Math.round(V.CITE.y + Math.sin(a) * r); let ok = 0; for (let v = -4; v < 7; v++) for (let u = -4; u < 7; u++) if (J.esp.c(m, x + u, y + v) === V.C.PRE) ok++; if (ok > 112 && !J.esp.refus(m, 'foyer', x, y)) site = [(x + 1.5) * T, (y + 1.5) * T]; } return site;
  };
  const q = k => J.moi.quete >= k, pas = [
    { txt: doigt ? 'Glisse le pouce sur l’écran pour marcher.' : 'Marche avec les flèches du clavier.', ok: () => Math.hypot(J.moiPos.x - dep[0], J.moiPos.y - dep[1]) > 44 },
    { txt: 'Suis la flèche jaune jusqu’à Maëlle, puis ' + (doigt ? 'touche le bouton rouge' : 'appuie sur Espace') + ' pour lui parler.', ok: () => q(1), but: () => [V.PNJ[0].x * T, V.PNJ[0].y * T], b: 'bA' },
    { txt: 'Place-toi devant un arbre et ' + rouge + '. Il te faut un peu de bois.', ok: () => J.moi.res.bois >= 3 || q(2), but: arbre, b: 'bA' },
    { txt: 'Fais pareil devant un rocher pour avoir de la pierre.', ok: () => J.moi.res.pierre >= 2 || q(2), but: roche, b: 'bA' },
    { txt: 'Des monstres rôdent dehors. ' + (doigt ? 'Touche le bouton vert' : 'Appuie sur Maj') + ' pour rouler et éviter leurs coups.', ok: () => roule, b: 'bD' },
    { txt: () => 'Réunis 20 bois et 8 pierres pour ton village. Tu en es à ' + Math.min(20, J.moi.res.bois) + ' et ' + Math.min(8, J.moi.res.pierre) + '. Perdu des cœurs ? Le bouton jaune te fait manger.', ok: () => q(2), but: () => J.moi.res.bois < 20 ? arbre() : roche() },
    { txt: 'Suis la flèche : cet endroit est parfait pour ton village.', ok: () => { const s = terrain(); return q(3) || !s || Math.hypot(s[0] - J.moiPos.x, s[1] - J.moiPos.y) < 5 * T; }, but: terrain },
    { txt: 'Ouvre le menu, choisis Village, puis Bâtir, et place ton Foyer.', ok: () => q(3), b: 'bMenu' },
    { txt: 'Bravo, tu as ton village ! Rouvre Village, Bâtir, et ajoute une maison pour loger du monde.', ok: () => q(4), b: 'bMenu' },
    { txt: 'Tu sais l’essentiel. Touche la phrase en haut de l’écran pour savoir quoi faire ensuite. Et Bérengère, à l’est de la place, vend des montures.', ok: () => false, fin: true },
  ];
  const garder = () => V.ecrire(CLE, n < 0 ? 'fini' : String(n)), finir = () => { n = -1; garder(); montrer(); };
  function montrer() {
    const e = pas[n], z = $('guide'), actif = !!e && !J.titre && !!J.moi; z.hidden = !actif || V.ui.occupe(); $('quete').hidden = actif; for (const b of document.querySelectorAll('.montre')) b.classList.remove('montre');
    if (!actif) { vu = ''; return; } const t = typeof e.txt === 'function' ? e.txt() : e.txt; if (t !== vu) { vu = t; $('guideTxt').textContent = t; $('guideNon').textContent = e.fin ? 'Compris' : 'Passer le guide'; $('guideN').textContent = n + 1 + ' sur ' + pas.length; } if (e.b) $(e.b).classList.add('montre');
  }
  // Une partie neuve commence le guide ; une partie en cours le reprend où il en était
  V.guideDebut = () => {
    const s = V.lire(CLE), m = J.moi; if (!m || dep && n >= 0) return; dep = [J.moiPos.x, J.moiPos.y]; roule = false; site = undefined; cache.t = -9;
    if (m.quete === 0 && !m.drap.maelle && !m.village && m.honneur === 0) n = 0; else if (s && s !== 'fini' && m.quete < 5) n = Math.max(0, Math.min(pas.length - 1, +s || 0)); else n = -1; garder(); montrer();
  };
  V.guideFin = () => { dep = null; n = -1; montrer(); };
  V.guideBut = () => { const e = pas[n]; return e && e.but && J.moi && J.moiPos.m === 0 ? e.but() : null; };
  const esq = V.esquiver; V.esquiver = () => { esq(); roule = true; };
  $('guideNon').onclick = finir;
  setInterval(() => { if (J.titre || !J.moi) return; if (!dep) V.guideDebut(); const e = pas[n]; if (e && !J.moi.terre && e.ok()) { n++; cache.t = -9; garder(); V.son('quete'); } montrer(); }, 250);
})(globalThis.V);
