// Le côté de l'Ombre : huit cartes ont un reflet sombre, où l'on entre par une faille. Chargé après tour.js.
(function (V) {
  const { T, C, O, N } = V, M = V.Monde.prototype, A = V.ACTIONS;
  Object.assign(V.DEFIS, { faille: 'Passer de l’autre côté', reflet: 'Vaincre ton reflet', reflets: 'Apaiser les huit reflets' }); Object.assign(V.HONNEUR, { reflet: 30 });
  V.MONSTRES.reflet = { pv: 20, v: 54, vue: 320, deg: 2, r: 7, or: 25, elan: 46, elanT: .42, tir: ['flamme', 100, 70, 190, 2.2], lourd: true };
  V.FAUNE.ombre = { jour: ['ombre', 'feufollet', 'ombre', 'archombre', 'souchot'], nuit: ['ombre', 'archombre', 'feufollet', 'ombre', 'araignee'] };
  // Trois souvenirs par reflet, lus dans l'ordre où on les trouve
  V.SOUVENIRS = [
    ['Le bois du dernier été', ['Ici, un enfant a gravé son nom sur un arbre. De ce côté, l’arbre s’en souvient encore.', 'Une balançoire bouge sans vent. Elle attend quelqu’un.', 'Le nom gravé, c’était celui du premier Gardien.']],
    ['La maison sans porte', ['Une table dressée pour deux. La soupe est encore tiède.', 'Sur le mur, une seule ombre, assise. Elle te fait signe d’approcher.', 'Elle n’était pas méchante. Elle avait oublié comment on sort.']],
    ['Le puits qui parle', ['« Ne lance pas de pièce, dit une voix au fond. Lance une histoire. »', 'Tu racontes ta première journée à Valombre. Le puits rit.', '« Merci. Il faisait si sombre, sans personne à écouter. »']],
    ['Le soldat qui veille', ['Une armure vide monte la garde. Ses gants sont usés jusqu’à la trame.', 'On lui avait dit d’attendre la relève. C’était il y a trois cents ans.', 'Tu dis : « Repos. » L’armure s’assoit enfin.']],
    ['Le marché de minuit', ['Les étals sont pleins de choses perdues : des clés, des dents de lait, des promesses.', 'Le marchand d’ombre ne prend pas d’or. Il veut savoir ce que tu regrettes.', 'Tu le lui dis. Il l’emballe avec soin, et te le rend plus léger.']],
    ['La lettre jamais lue', ['« Ma chère Maëlle, si tu lis ceci, c’est que j’ai trouvé le passage. »', '« De ce côté, les jours ne passent pas. Je t’attends, mais ne viens pas. »', 'Au dos, une autre écriture : « Je sais. Je t’ai entendu à chaque aube. »']],
    ['Le chien du passeur', ['Des traces de pattes tournent en rond autour d’une barque sans eau.', 'Il ne sait pas que son maître est passé de l’autre côté.', 'Il te suit jusqu’à la faille, s’arrête, puis court vers une lumière que tu ne vois pas.']],
    ['Le miroir de la Reine', ['Un miroir plus grand que toi. Il ne te montre pas, il te regarde.', '« J’avais un visage, dit-il. Je l’ai donné pour que la nuit ait des étoiles. »', 'Tu poses la main sur le verre. Pendant un instant, la Reine sans Visage sourit.']],
  ];
  V.REFLETS = {};
  V.monterReflets = l => l.forEach(([m, f, s], i) => { V.REFLETS[m] = { i, nom: V.SOUVENIRS[i][0], f }; V.ajouterLieu('faille' + m, m, f[0], f[1], 'faille'); V.ajouterLieu('retour' + m, m + 2000, f[0], f[1], 'faille'); s.forEach(([x, y], n) => V.ajouterLieu('souv' + m + '_' + n, m + 2000, x, y, 'souvenir')); });
  V.planReflet = (s, m) => {
    const cases = s.cases.slice(), obj = s.obj.slice(), mort = new Set([O.ARBRE, O.SAPIN, O.SAPINEIGE, O.PALMIER, O.CACTUS]);
    for (let k = 0; k < cases.length; k++) { const o = obj[k]; if (mort.has(o)) obj[k] = O.ARBREMORT; else if (o === O.PORTAIL) { obj[k] = 0; cases[k] = C.FALAISE; } else if ([O.TROU, O.BORNE, O.PILIER, O.LUEUR, O.MONUMENT, O.ANTRE, O.COFFRE].includes(o)) obj[k] = 0; if (cases[k] === C.PRE) cases[k] = C.MARAIS; }
    for (const l of V.lieux(m)) { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const k = (l.y + b) * N + l.x + a; if (cases[k] <= C.EAU || cases[k] === C.FALAISE || cases[k] === C.LAVE) cases[k] = C.MARAIS; obj[k] = 0; } } for (const l of V.lieux(m)) obj[l.y * N + l.x] = l.vue === 'souvenir' ? O.LUEUR : O.MONUMENT;
    return { ...s, cases, obj, entrees: [] };
  };
  const { joindre, moiPlus, prise } = M, idS = m => [0, 1, 2].map(n => 'souv' + m + '_' + n), lus = (p, m) => idS(m).filter(i => p.trouv.includes(i)).length; V.souvenirsLus = (trouv, m) => idS(m).filter(i => trouv.includes(i)).length;
  Object.assign(M, {
    joindre(...a) { const p = joindre.apply(this, a); p.ref = p.ref || []; return p; },
    moiPlus(p) { return { ...moiPlus.call(this, p), ref: p.ref }; },
    traverser(p, l) {
      const som = V.sombre(p.m), b = som ? p.m - 2000 : p.m, R = V.REFLETS[b]; if (p.cdF > this.t) return; p.cdF = this.t + 1; if (som && lus(p, b) === 3 && !p.ref.includes(b) && ![...this.mobs.values()].some(o => o.k === 'reflet' && o.m === p.m)) return this.appelerReflet(p, l);
      if (!som && !p.eq.lanterne) return this.dire(p, 'La faille frémit, puis se referme. Il te faudrait une lanterne de veilleur, qui se fabrique à l’établi.'); this.descendre(p); this.fxA(p.m, p.x, p.y, ['l', p.id, 50]); this.poserEn(p, som ? b : b + 2000, l.x, l.y + 1); this.defi(p, 'faille');
      if (!som) p.envoyer({ k: 'fini', n: R.nom, d: 'De l’autre côté' });
    },
    appelerReflet(p, l) { const a = this.arrivee(p, p.m, l.x, l.y) || [p.x, p.y]; this.naitre('reflet', p.m, a[0], a[1] - 2, { st_t: 1.5, de: p.id }); this.fxA(p.m, a[0], a[1], ['q']); p.inv = this.t + 1.5; p.envoyer({ k: 'alerte', txt: 'Ton reflet sort de l’ombre !' }); },
    souvenir(p, l) {
      const b = p.m - 2000; if (!V.sombre(p.m) || p.trouv.includes(l.id)) return; p.trouv.push(l.id); const n = lus(p, b), [nom, t] = V.SOUVENIRS[V.REFLETS[b].i]; this.fxA(p.m, p.x, p.y, ['soin', p.id]); p.res.savoir += 4; this.maj(p); p.sale = true;
      p.envoyer({ k: 'dlg', nom, txt: t[n - 1] + (n < 3 ? ' (Souvenir ' + n + ' sur 3)' : ' (Les trois souvenirs sont réunis. Quelque chose approche…)') }); if (n === 3) this.appelerReflet(p, l);
    },
    prise(p, mob) {
      prise.call(this, p, mob); const b = mob.m - 2000; if (mob.k !== 'reflet' || !V.REFLETS[b] || p.ref.includes(b) || lus(p, b) < 3) return; p.ref.push(b); p.res.diamant += 2; p.sale = true; this.honorer(p, V.HONNEUR.reflet); this.defi(p, 'reflet'); const n = p.ref.length;
      if (n === 4 || n === 8) { p.pvMax += 2; p.pv = p.pvMax; } this.trouver(p, V.forger(mob.m, 0, n === 8 ? 4 : 3)); if (n === 8) this.defi(p, 'reflets'); p.envoyer({ k: 'fini', n: 'Reflet apaisé', d: V.REFLETS[b].nom }); this.dire(p, n + ' reflet' + (n > 1 ? 's' : '') + ' sur 8' + (n === 4 || n === 8 ? '. Tu gagnes un cœur !' : '. La faille te ramènera.'));
    },
  });
})(globalThis.V);
// carte, faille, souvenirs : chaque lieu est atteignable à pied
globalThis.V.monterReflets([
  [481,[164,129],[[204,142],[161,176],[105,177]]],
  [365,[87,139],[[164,91],[102,187],[140,110]]],
  [535,[86,125],[[49,91],[81,76],[128,179]]],
  [273,[131,130],[[49,159],[158,137],[163,106]]],
  [265,[134,121],[[117,66],[86,108],[146,71]]],
  [557,[100,145],[[53,115],[123,170],[160,153]]],
  [705,[155,94],[[89,125],[80,74],[167,140]]],
  [689,[157,110],[[148,166],[168,145],[101,123]]],
]);
