// Panneaux du rempart, des épreuves et de l'étal, et effets des potions à l'écran. Chargé après panneaux.js.
(function (V) {
  const J = V.J, { PAN, ligne, bout, cout, assez, ic } = V.pan;

  V.panRempart = (v, ici) => {
    const { f, trous, ok } = ici ? V.enceinte(J.esp, v) : { f: [], trous: 0, ok: 0 }, c = V.coutEnceinte(f);
    const etat = v.clos ? 'Fermé. Aucun monstre ne peut entrer, et la sécurité est au plus haut.' : !ici ? 'Reviens dans ton village pour cela.' : !f.length ? 'Tout est posé, mais il reste une ouverture. Ferme-la avec le bouton Blocs.' : `Un mur tout autour du village, avec des portes sur les chemins. Encore ${f.length} pans à poser${ok ? '' : ''}.${trous ? ' Quelques cases ne peuvent pas être bâties : ferme-les autrement.' : ''}`;
    return `<div class="age"><b>Rempart</b><small>${etat}</small>${ici && f.length ? cout(c) + `<small>Pose ce que tes ressources permettent, en commençant près de toi.</small>` : ''}${ici ? `<div class="rang">${f.length ? bout({ k: 'enceinte' }, 'Poser le rempart') : ''}${v.grade >= V.DROITS.gerer && ok ? bout({ sur: { k: 'demonter' }, txt: 'Démonter tout le rempart ? Tu récupères tous les matériaux.' }, 'Démonter', true) : ''}</div>` : ''}</div>
      <div class="age"><b>Décorations : ${(v.beaute || 0) / 2} sorte${v.beaute > 2 ? 's' : ''} sur ${V.DECOS.length}</b><small>Haies, fleurs, lampadaires, bancs, statues et mâts se posent avec le bouton Blocs. Chaque sorte rend les habitants un peu plus heureux.</small></div>`;
  };

  V.toutesEtoiles = () => [0, 1, 2].reduce((n, k) => n + V.etoiles((J.moi.epr && J.moi.epr[k] || { e: 0 }).e), 0);
  V.panEpreuves = PAN.epreuves = () => {
    const E = J.moi.epr || {}, n = 1 + J.eq.length, etoile = on => `<span style="color:${on ? '#ffd34d' : '#5b6b7c'}">★</span>`;
    return `<p class="note">${n > 1 ? `Votre équipe compte ${n} joueurs. Ceux qui sont près d’Hermance entreront ensemble.` : 'Tu es seul : c’est un bon entraînement, avec un peu d’or mais sans étoiles. À plusieurs, invite tes amis dans Menu, Équipe.'} On ne perd rien en tombant, mais les chutes sont comptées.</p><ul>${V.EPREUVES.map((D, k) => { const e = E[k] || { e: 0, n: 0, t: 0 }; return ligne('', D.nom, `${D.desc} Danger ${D.niv}, ${D.salles.length} salles.<br>${etoile(e.e & 1)} réussie ${etoile(e.e & 2)} sans chute ${etoile(e.e & 4)} en moins de ${Math.round(D.lim / 60)} min${e.t ? '<br>Meilleur temps : ' + V.duree(e.t) : ''}`, bout({ k: 'epreuve', n: k }, 'Entrer')); }).join('')}</ul>`;
  };

  PAN.etal = () => {
    const m = J.moi, L = Object.entries(V.ETAL), rang = ([k, prix]) => {
      const r = V.RECETTES[k], non = r.besoin && !(r.besoin === 'tir' ? V.tireur(m) : m.eq[r.besoin]); if (r.equip) return ligne(ic(V.icPiece(r), 32), r.nom, r.desc + V.pucesRecette(r) + cout({ or: prix }), non ? '<em>Il te faut un arc</em>' : bout({ k: 'acheter', r: k }, 'Acheter', m.res.or < prix));
      return ligne(ic(r.objet, 32), r.nom, r.desc + ` Tu en as ${m.obj[r.objet] || 0}.` + cout({ or: prix }), `<div class="deux">${bout({ k: 'acheter', r: k, n: 1 }, 'Acheter', m.res.or < prix)}${bout({ k: 'acheter', r: k, n: 5 }, '×5', m.res.or < prix * 5)}</div>`);
    };
    const neufs = L.filter(([k]) => { const r = V.RECETTES[k]; return r.equip && V.nivDe(r) < r.niv && V.prochaine(k); }), armes = neufs.filter(([k]) => V.ARMES[V.RECETTES[k].equip]), tenue = neufs.filter(([k]) => V.TENUE[V.RECETTES[k].equip]);
    return `<p class="note">Tu as ${Math.floor(m.res.or)} or. Fabriquer coûte moins cher, mais ici tout est déjà prêt.</p><h3>Potions, repas et flèches</h3><ul>${L.filter(([k]) => !V.RECETTES[k].equip).map(rang).join('')}</ul>
      <h3>Armes</h3>${armes.length ? `<ul>${armes.map(rang).join('')}</ul>` : ''}<h3>Casques, armures, gants, bottes et boucliers</h3>${tenue.length ? `<ul>${tenue.map(rang).join('')}</ul>` : ''}<p class="note">L’étal montre le niveau suivant de chaque genre, et le meilleur que tu peux payer. Un chiffre vert ou rouge compare avec ce que tu portes. Les pièces de diamant et d’aurore ne se vendent pas : elles se fabriquent dans Menu, Sac.</p>`;
  };

  // Effets en cours, avec les secondes qui restent
  let vu = '';
  setInterval(() => {
    const t = performance.now(), s = J.moi && !J.titre && J.eff ? Object.keys(V.EFFETS_POTION).filter(k => V.effet(k)).map(k => `<span>${ic(k, 20)}${V.EFFETS_POTION[k]} ${Math.ceil((J.eff[k] - t) / 1000)} s</span>`).join('') : '';
    if (s !== vu) document.getElementById('effets').innerHTML = vu = s;
  }, 250);
})(globalThis.V);
