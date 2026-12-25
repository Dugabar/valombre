// Interface : accueil, affichage tête haute, panneaux, dialogues, commandes tactiles.
(function (V) {
  const J = V.J, $ = i => document.getElementById(i), T = V.T, ui = V.ui = {};
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), ic = (k, n = 20) => `<img src="${V.url[k]}" width="${n}" height="${n}" alt="">`;
  const env = m => { V.son('menu'); J.net.envoyer(m); };
  let onglet = null, dlg = null, frappe = 0, urlEnLigne = V.SERVEUR, essais = 0, profil = null, dernierHtml = '';

  // ---- Accueil ----
  const monde0 = new V.Monde(null, 42); V.nouvelEspace(monde0.esp); J.villages = monde0.villages;
  let look = +(V.lire('valombre-look') || 0) % 6; $('nom').value = V.lire('valombre-nom') || '';
  const looks = () => { $('looks').innerHTML = V.S.joueurs.map((s, i) => `<button type="button" data-l="${i}" aria-pressed="${i === look}" aria-label="Tenue ${i + 1}"><img src="${s[1][0].toDataURL()}" width="45" height="55" alt=""></button>`).join(''); };
  $('looks').onclick = e => { const b = e.target.closest('button'); if (b) { look = +b.dataset.l; looks(); } }; looks();
  const accueil = () => { $('jouerSolo').textContent = V.partieLocale() ? 'Reprendre ma partie hors ligne' : 'Jouer hors ligne'; $('jouerLigne').hidden = !urlEnLigne; $('jouerSolo').className = urlEnLigne ? 'second' : ''; };
  $('adresse').value = V.lire('valombre-serveur') || '';
  if (/^https?:$/.test(location.protocol)) fetch('etat').then(r => r.json()).then(e => { if (typeof e.joueurs !== 'number') return; urlEnLigne = location.protocol.replace('http', 'ws') + '//' + location.host + '/ws'; $('etat').textContent = e.joueurs ? e.joueurs + (e.joueurs > 1 ? ' joueurs en ligne' : ' joueur en ligne') : ''; accueil(); }).catch(() => {});
  accueil();
  const lancer = f => { profil = { nom: $('nom').value.trim(), look }; if (!profil.nom) { $('erreur').textContent = 'Choisis d’abord un nom.'; $('nom').focus(); return; } V.ecrire('valombre-nom', profil.nom); V.ecrire('valombre-look', look); $('erreur').textContent = ''; V.reveillerSon(); if (J.net) J.net.fermer(); f(); };
  $('jouerSolo').onclick = () => lancer(() => { J.net = new V.Local(profil, V.recevoir); });
  const connecter = url => {
    $('erreur').textContent = 'Connexion…';
    try { J.net = new V.EnLigne(url, profil, V.recevoir, (txt, def) => { if (def || ++essais > 6) { quitterVersAccueil(); $('erreur').textContent = txt; } else { ui.info(txt, true); setTimeout(() => connecter(url), 1000 * essais); } }); } catch { $('erreur').textContent = 'Cette adresse n’est pas valable.'; }
  };
  $('jouerLigne').onclick = () => lancer(() => connecter(urlEnLigne));
  $('fAdresse').onsubmit = e => { e.preventDefault(); let a = $('adresse').value.trim(); if (!a) return; V.ecrire('valombre-serveur', a); if (!/^wss?:/.test(a)) a = 'wss://' + a.replace(/^https?:\/\//, ''); if (!/\/ws$/.test(a)) a = a.replace(/\/+$/, '') + '/ws'; lancer(() => connecter(a)); };
  // Version installée et dernière version publiée. Le téléchargement est fait par l'application Android.
  const app = window.ValombreApp, etatMaj = { etat: app ? 'cherche' : '', nom: '' };
  function dessinerMaj() {
    const e = etatMaj.etat, t = { cherche: 'Recherche de la dernière version…', ajour: 'Dernière version : ' + etatMaj.nom + '. Ton jeu est à jour.', telecharge: 'Dernière version : ' + etatMaj.nom + '. Téléchargement… ' + (etatMaj.pct || 0) + ' %', prete: 'Dernière version : ' + etatMaj.nom + '. Prête à installer.', installe: 'Installation de la version ' + etatMaj.nom + '…', erreur: 'Dernière version inconnue. Vérifie ta connexion.' }[e];
    $('version').textContent = 'Version ' + (app ? app.version() : V.NOM_VERSION); $('derniere').textContent = t || ''; const b = $('bMaj'); b.hidden = !app; b.disabled = e === 'cherche' || e === 'telecharge' || e === 'installe'; b.textContent = e === 'prete' ? 'Mettre à jour' : 'Vérifier'; b.className = e === 'prete' ? '' : 'second';
  }
  V.maj = e => { Object.assign(etatMaj, e); dessinerMaj(); };
  $('bMaj').onclick = () => { if (etatMaj.etat === 'prete') app.installer(); else { V.maj({ etat: 'cherche' }); app.verifier(); } };
  dessinerMaj(); if (app) app.verifier();
  function quitterVersAccueil() { if (J.net) { J.net.fermer(); J.net = null; } J.titre = true; J.moi = J.vil = null; J.brumeM = -1; J.moiPos.m = 0; V.nouvelEspace(monde0.esp); J.villages = new Map(monde0.villages); ui.fermer(); $('hud').hidden = true; J.horsBloc = null; dlg = null; $('dialogue').hidden = true; $('accueil').hidden = false; $('erreur').textContent = ''; J.ents.clear(); accueil(); }
  ui.entrer = () => { essais = 0; $('accueil').hidden = true; $('hud').hidden = false; $('erreur').textContent = ''; $('journal').innerHTML = ''; document.activeElement?.blur(); setTimeout(() => { if (J.moi && J.moi.quete === 0) ui.info(matchMedia('(pointer:coarse)').matches ? 'Glisse le pouce sur l’écran pour marcher. Bouton rouge : agir.' : 'Flèches pour marcher, Espace pour agir, K pour l’objet, B pour les blocs, M pour le menu.', true); }, 700); };

  // ---- Affichage permanent ----
  const ORDRE = [0, 1, 2, 3, 4, 11, 5, 10, 6, 7, 8, 9], urls = {}, urlBloc = b => urls[b] || (urls[b] = V.S.blocs[b].toDataURL()); let barreH = '';
  let hautSec = 0;
  ui.maj = () => {
    const m = J.moi; if (!m) return; let c = ''; for (let i = 0; i < m.pvMax; i += 2) c += ic(m.pv >= i + 2 ? 'coeur' : m.pv > i ? 'coeurDemi' : 'coeurVide', 24); $('coeurs').innerHTML = c;
    $('ressources').innerHTML = Object.keys(V.RES).filter((r, i) => i < 3 || r === 'or' || J.avoir(r) > 0).map(r => `<span title="${V.RES[r]}">${ic(r, 18)}${J.avoir(r)}</span>`).join('');
    const sv = J.suivi && V.etape(J.atlas.hist, J.suivi), dj = J.moiPos.m > 1000 ? J.moiPos.m : V.DONJONS[J.suivi] ? J.suivi : 0; $('quete').textContent = dj ? butDonjon(dj) : sv ? sv.but + (sv.t === 'tuer' ? ' (' + (J.atlas.cpt[J.suivi] || 0) + '/' + sv.n + ')' : '') : V.QUETES[m.quete] || ''; const pose = J.pose;
    $('icB').src = V.url[pose ? 'menu' : J.objet]; $('nB').textContent = pose ? '' : J.objet === 'arc' ? (m.eq.arc ? m.obj.fleche : '') : m.obj[J.objet]; $('bB').classList.toggle('vide', !pose && (J.objet === 'arc' ? !m.eq.arc : !m.obj[J.objet])); $('bC').hidden = !!pose;
    const ar = V.armes(); $('bW').hidden = ar.length < 2 || !!pose || J.horsBloc !== null; $('bD').hidden = !!pose || J.horsBloc !== null; $('icW').src = V.url[J.arme];
    const bl = J.horsBloc; $('barre').hidden = bl === null; $('bBloc').setAttribute('aria-pressed', bl !== null); if (bl !== null) { $('icB').src = V.url.menu; $('nB').textContent = ''; $('bC').hidden = true; $('bB').classList.remove('vide'); const cle = bl + ':' + ORDRE.map(b => b ? Object.entries(V.BLOCS[b].cout).every(([r, n]) => J.avoir(r) >= n) : 1).join(); if (cle !== barreH) { barreH = cle; $('barre').innerHTML = '<div>' + ORDRE.map(b => `<button type="button" data-b="${b}" aria-pressed="${b === bl}" aria-label="${b ? V.BLOCS[b].nom : 'Casser'}" class="${b && !Object.entries(V.BLOCS[b].cout).every(([r, n]) => J.avoir(r) >= n) ? 'pauvre' : ''}"><img src="${b ? urlBloc(b) : V.url.casser}" height="34" alt=""></button>`).join('') + '</div><p>' + (bl ? V.BLOCS[bl].nom + cout(V.BLOCS[bl].cout) : 'Casser et récupérer') + '</p>'; $('barre').querySelector('[aria-pressed=true]').scrollIntoView({ inline: 'center', block: 'nearest' }); } }
    $('pose').hidden = !pose; if (pose) $('pose').textContent = V.BATIMENTS[pose].nom + ' : place-toi, puis bouton rouge pour bâtir, jaune pour annuler';
    if (onglet) dessinerPanneau();
  };
  $('barre').onclick = e => { const b = e.target.closest('button'); if (b) V.modeBloc(+b.dataset.b); }; $('bBloc').onclick = () => { if (!dlg) V.modeBloc(J.horsBloc === null ? 1 : null); };
  ui.secouer = () => { hautSec = .3; $('coeurs').classList.add('mal'); setTimeout(() => $('coeurs').classList.remove('mal'), 300); };
  ui.info = (txt, fort) => { const d = document.createElement('p'); d.textContent = txt; if (fort) d.className = 'fort'; const z = $('infos'); while (z.children.length > 2) z.firstChild.remove(); z.append(d); setTimeout(() => d.remove(), fort ? 5000 : 3200); };
  ui.nouvelleQuete = () => { $('quete').classList.remove('neuf'); void $('quete').offsetWidth; $('quete').classList.add('neuf'); };
  ui.age = a => { $('bandeau').innerHTML = `<b>${V.AGES[a].nom}</b><span>Ton village change de visage</span>`; $('bandeau').hidden = false; clearTimeout(ui.tb); ui.tb = setTimeout(() => { $('bandeau').hidden = true; }, 3600); };
  ui.arrivee = m => { const n = V.niveau(m); $('bandeau').innerHTML = `<b>${V.nomCarte(m)}</b><span>${V.BIOMES[V.biome(m)].nom}${n ? ', danger ' + n + ' sur ' + V.RAYON : ', chez toi'}</span>`; $('bandeau').hidden = false; clearTimeout(ui.tb); ui.tb = setTimeout(() => { $('bandeau').hidden = true; }, 2600); V.son('quete'); };
  ui.annoncer = (titre, txt) => { $('bandeau').innerHTML = `<b>${titre}</b><span>${txt}</span>`; $('bandeau').hidden = false; clearTimeout(ui.tb); ui.tb = setTimeout(() => { $('bandeau').hidden = true; }, 3000); };
  // Ce qu'il reste à faire pour un donjon
  const butDonjon = m => {
    const D = V.DONJONS[m], d = J.moi.drap, dedans = J.moiPos.m === +m; if (d['b' + m]) return dedans ? 'Donjon terminé. La sortie est au nord de la salle du Gardien' : 'Donjon terminé';
    if (D.besoin && !d[D.besoin]) return 'Il te faut d’abord : ' + V.OUTILS[D.besoin][0]; if (!dedans) return 'Entre dans le donjon : ' + D.nom + ', ' + V.nomCarte(D.m);
    return !d[D.objet] ? 'Trouve le trésor du donjon' : !d['g' + m] ? 'Avec ton nouvel objet, atteins la salle des leviers' : !d['k' + m] ? 'Prends la clé du Gardien' : 'Affronte le Gardien, au nord de la salle centrale';
  };
  ui.fondu = () => { const f = $('fondu'); f.classList.remove('va'); void f.offsetWidth; f.classList.add('va'); };
  ui.chat = m => { const d = document.createElement('p'); if (m.sys) { d.className = 'sys'; d.textContent = m.txt; } else { const b = document.createElement('b'); b.textContent = m.nom + ' '; d.append(b, m.txt); } const j = $('journal'); while (j.children.length > 3) j.firstChild.remove(); j.append(d); setTimeout(() => d.remove(), 9000); };
  ui.occupe = () => !!(onglet || dlg || !$('saisie').hidden);

  // ---- Dialogue ----
  ui.dialogue = (nom, txt, choix, rep) => { ui.fermer(); dlg = { txt, n: 0, choix, rep }; $('dlgChoix').innerHTML = ''; $('dlgChoix').hidden = true; $('dlgNom').textContent = nom; $('dlgTxt').textContent = ''; $('dialogue').hidden = false; V.manche.id = null; };
  ui.suite = () => { if (!dlg) return false; if (dlg.n < dlg.txt.length) dlg.n = dlg.txt.length; else if (!dlg.choix) { dlg = null; $('dialogue').hidden = true; } return true; };
  $('dialogue').onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return ui.suite(); const r = dlg.rep; dlg = null; $('dialogue').hidden = true; if (+b.dataset.n >= 0) env({ k: 'repondre', r, n: +b.dataset.n }); };
  let carteT = 0;
  ui.tic = dt => { if (dlg) { dlg.n = Math.min(dlg.txt.length, dlg.n + dt * 55); $('dlgTxt').textContent = dlg.txt.slice(0, Math.floor(dlg.n)); $('dlgSuite').style.opacity = dlg.n >= dlg.txt.length && !dlg.choix ? 1 : 0; if (dlg.choix && dlg.n >= dlg.txt.length && $('dlgChoix').hidden) { $('dlgChoix').innerHTML = [...dlg.choix, 'Je réfléchis encore'].map((t, i) => `<button type="button" data-n="${i < dlg.choix.length ? i : -1}" ${i < dlg.choix.length ? '' : 'class="gris"'}>${esc(t)}</button>`).join(''); $('dlgChoix').hidden = false; } } if ((carteT += dt) > .2) { carteT = 0; carte($('mini'), 26); if (onglet === 'carte' && $('grande')) carte($('grande'), 0); } };

  // ---- Carte ----
  function carte(c, rayon) {
    const g = c.getContext('2d'), N = V.N, p = J.moiPos, W = c.width; g.imageSmoothingEnabled = false;
    if (!V.interieur(p.m) && (!V.carteImage || V.carteImage.m !== p.m)) {
      const i = V.carteImage = V.toile(N, N), q = i.getContext('2d'), k = J.esp.carte(p.m), sous = V.sous(p.m), O = V.O; i.m = p.m;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const o = k.obj[y * N + x], cc = k.cases[y * N + x]; q.fillStyle = sous && cc !== 16 ? (cc === 14 || o && o !== O.TROU ? '#2b2732' : '#7a7088') : o === O.PORTAIL ? '#ffffff' : o === O.BORNE ? '#7ff0ff' : o === O.ARBRE || o === O.PALMIER ? '#3f8a4c' : o === O.SAPIN ? '#2f6f5a' : o === O.SAPINEIGE ? '#8fb3b8' : V.COL[cc]; q.fillRect(x, y, 1, 1); }
    }
    g.fillStyle = '#1d2a38'; g.fillRect(0, 0, W, W);
    if (V.interieur(p.m)) { const k = J.esp.carte(p.m), e = W / Math.max(k.w, k.h); for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) if (k.cases[y * k.w + x] !== 11) { g.fillStyle = { 1: '#3a8fb0', 12: '#12151f', 16: '#e0561f' }[k.cases[y * k.w + x]] || '#8a90ac'; g.fillRect(x * e, y * e + 4, e + 1, e + 1); } const o = V.objectif(); for (const [x, y, c] of [...(o ? [[o[0], o[1], '#ff9d3c']] : []), [p.x, p.y, '#ffd34d']]) { g.fillStyle = c; g.fillRect(x / T * e - 3, y / T * e + 1, 6, 6); } return; }
    const l = rayon ? rayon * 2 : N, x0 = rayon ? p.x / T - rayon : 0, y0 = rayon ? p.y / T - rayon : 0, e = W / l; g.drawImage(V.carteImage, x0, y0, l, l, 0, 0, W, W);
    g.fillStyle = '#1d2a38'; for (let y = Math.max(0, Math.floor(y0 / 4)); y < Math.min(64, (y0 + l) / 4); y++) for (let x = Math.max(0, Math.floor(x0 / 4)); x < Math.min(64, (x0 + l) / 4); x++) if (!J.brume[y * 64 + x]) g.fillRect(Math.floor((x * 4 - x0) * e), Math.floor((y * 4 - y0) * e), Math.ceil(4 * e) + 1, Math.ceil(4 * e) + 1);
    const pt = (x, y, col, t) => { x = (x - x0) * e; y = (y - y0) * e; if (rayon) { x = Math.max(5, Math.min(W - 5, x)); y = Math.max(5, Math.min(W - 5, y)); } g.fillStyle = '#1c2430'; g.fillRect(x - t - 1, y - t - 1, t * 2 + 2, t * 2 + 2); g.fillStyle = col; g.fillRect(x - t, y - t, t * 2, t * 2); return [x, y]; };
    if (!rayon) for (const q of V.portes(p.m)) pt(q.x + .5, q.y + .5, J.atlas.vus.includes(q.vers) ? '#bfe3ff' : '#c98bff', 5);
    if (V.surf(p.m)) for (const v of J.villages.values()) { if (v.m !== p.m || rayon && Math.hypot(v.x - p.x / T, v.y - p.y / T) > rayon) continue; const [x, y] = pt(v.x + 1.5, v.y + 1.5, J.moi && v.id === J.moi.village ? '#e2384a' : '#fff', rayon ? 3 : 4); if (!rayon) { g.font = '600 20px Pixelify, sans-serif'; g.textAlign = 'center'; g.lineWidth = 5; g.strokeStyle = '#1c2430'; g.strokeText(v.nom, x, y - 9); g.fillStyle = '#fff'; g.fillText(v.nom, x, y - 9); } }
    for (const o of J.ents.values()) if (o.k === 'j') pt(o.x / T, o.y / T, '#7fd0ff', 2); const o = V.objectif(); if (o) pt(o[0] / T, o[1] / T, '#ff9d3c', 3); pt(p.x / T, p.y / T, '#ffd34d', rayon ? 3 : 4);
  }

  // ---- Atlas de l'univers ----
  let choix = null; const RA = V.RAYON, NA = RA * 2 + 1, village = m => [...J.villages.values()].find(v => v.m === m);
  const connue = m => J.atlas.vus.includes(m), ici = () => V.surf(J.moiPos.m) ? J.moiPos.m : J.moiPos.m === 1 ? 0 : V.jumelle(J.moiPos.m);
  const pressentie = m => V.portes(m).some(q => connue(q.vers));
  const presBorne = () => { const p = J.moiPos; if (!V.surf(p.m)) return false; const [x, y] = V.borne(p.m); return Math.hypot(x + .5 - p.x / T, y + .5 - p.y / T) < 4.4; };
  function atlas(c) {
    const g = c.getContext('2d'), e = c.width / NA; g.fillStyle = '#141c27'; g.fillRect(0, 0, c.width, c.width);
    for (let y = -RA; y <= RA; y++) for (let x = -RA; x <= RA; x++) {
      const m = V.carteDe(x, y), X = (x + RA) * e, Y = (y + RA) * e, vu = connue(m); g.fillStyle = vu ? V.BIOMES[V.biome(m)].col : pressentie(m) ? '#4a5b6e' : '#202c3a'; g.fillRect(X + 2, Y + 2, e - 4, e - 4);
      if (vu && J.atlas.bornes.includes(m)) { g.fillStyle = '#1c2430'; g.fillRect(X + e / 2 - 6, Y + e / 2 - 6, 12, 12); g.fillStyle = '#7ff0ff'; g.fillRect(X + e / 2 - 4, Y + e / 2 - 4, 8, 8); }
      const v = J.moi.village && J.villages.get(J.moi.village); if (v && v.m === m) { g.fillStyle = '#e2384a'; g.fillRect(X + 4, Y + 4, 9, 9); }
      if (m === ici() || m === choix) { g.strokeStyle = m === choix ? '#fff' : '#ffd34d'; g.lineWidth = 4; g.strokeRect(X + 2, Y + 2, e - 4, e - 4); }
    }
  }
  // ---- Panneaux ----
  const ONGLETS = { sac: 'Sac', journal: 'Journal', batir: 'Bâtir', village: 'Village', ville: 'Ville', savoirs: 'Savoirs', carte: 'Carte', univers: 'Univers', moi: 'Moi' };
  const cout = c => '<span class="cout">' + Object.entries(c).map(([r, n]) => `<span class="${J.avoir(r) < n ? 'manque' : ''}">${ic(r, 16)}${n}</span>`).join('') + '</span>', assez = c => Object.entries(c).every(([r, n]) => J.avoir(r) >= n);
  const ligne = (img, titre, desc, droite) => `<li>${img}<div><b>${titre}</b><small>${desc}</small></div>${droite || ''}</li>`, bout = (a, txt, off) => `<button type="button" data-a='${JSON.stringify(a)}' ${off ? 'class="gris"' : ''}>${txt}</button>`;
  const vignette = (t, a) => { const c = V.dessinBat(t, a).c, k = Math.min(1, 52 / Math.max(c.width, c.height)); return `<img class="vig" src="${c.toDataURL()}" width="${Math.round(c.width * k)}" height="${Math.round(c.height * k)}" alt="">`; };
  const recette = k => { const r = V.RECETTES[k], c = k === 'potion' && J.vil && J.vil.savoirs.includes('herboristerie') ? { herbe: 2 } : r.cout, deja = r.equip && J.moi.eq[r.equip] >= r.niv; return ligne(ic(r.equip || r.objet || r.res, 32), r.nom, r.desc + (deja ? '' : cout(c)), deja ? '<em>Possédé</em>' : bout({ k: 'faire', r: k }, 'Faire', !assez(c))); };
  const MAT = [0, 'pierre', 'fer', 'fer', 'diamant'], jauge = n => `<i class="jauge"><u style="width:${n}%;background:${n < 40 ? '#e2654c' : n < 70 ? '#e8b63d' : '#7dbb57'}"></u></i>`;
  const PAN = {
    sac() {
      const m = J.moi, e = m.eq, x = k => m.exc[k] ? ' exceptionnelle' : '';
      return `<ul class="equip"><li>${ic('epee', 32)}${V.EPEES[e.epee]}${x('epee')}</li><li>${ic('hache', 32)}Hache de ${MAT[e.hache]}${x('hache')}</li><li>${ic('pioche', 32)}Pioche de ${MAT[e.pioche]}${x('pioche')}</li>${e.bouclier ? `<li>${ic('bouclier', 32)}Bouclier</li>` : ''}${e.armure ? `<li>${ic('armure', 32)}Armure ${e.armure > 1 ? 'de diamant' : 'de fer'}</li>` : ''}${e.baton ? `<li>${ic('baton', 32)}${e.baton > 1 ? 'Bâton de cristal' : 'Bâton de mage'}${x('baton')}</li>` : ''}${e.lanterne ? `<li>${ic('lanterne', 32)}${e.lanterne > 1 ? 'Lanterne d’aurore' : 'Lanterne de veilleur'}${x('lanterne')}</li>` : ''}${e.arc ? `<li>${ic('arc', 32)}Arc, ${m.obj.fleche} flèches</li>` : ''}${m.drap.relique ? `<li>${ic('relique', 32)}Relique de l’Aube</li>` : ''}${Object.entries(V.OUTILS).filter(([k]) => m.drap[k]).map(([k, o]) => `<li>${ic(k, 32)}<span>${o[0]}<small>${o[1]}</small></span></li>`).join('')}${J.atlas.dons.map(d => `<li>${ic('relique', 32)}<span>${V.DONS[d][0]}<small>${V.DONS[d][1]}</small></span></li>`).join('')}<li>${ic('potion', 32)}${m.obj.potion} potion${m.obj.potion > 1 ? 's' : ''}</li><li>${ic('repas', 32)}${m.obj.repas} repas</li></ul>
        ${[['Partout', k => !V.RECETTES[k].forge && !V.RECETTES[k].etabli && !V.RECETTES[k].four, ''], ['À l’établi ou à la forge', k => V.RECETTES[k].etabli || V.RECETTES[k].forge, 'Pose un établi avec le bouton Blocs, ou va à la forge de Valombre.'], ['Au fourneau ou à la forge', k => V.RECETTES[k].four, 'Le fourneau se pose avec le bouton Blocs.']].map(([t, f, n]) => `<h3>${t}</h3>${n ? `<p class="note">${n}</p>` : ''}<ul>${Object.keys(V.RECETTES).filter(f).map(recette).join('')}</ul>`).join('')}`;
    },
    journal() {
      const h = J.atlas.hist, R = Object.entries(V.RECITS), cours = R.filter(([k]) => V.etape(h, k)), finis = R.filter(([k]) => h[k] < 0), lieu = r => V.hameau(r.m).nom, n = V.eclats(h);
      const l = (k, t, d) => ligne('', t, d, String(J.suivi) === String(k) || !J.suivi && !k ? '<em>Suivie</em>' : bout({ suivre: k }, 'Suivre'));
      return `<div class="age"><b>Éclats de l’Aube : ${n} sur ${V.NB_ECLATS}</b>${jauge(n / V.NB_ECLATS * 100)}<small>Dix villages voisins ont chacun une histoire à vivre et une stèle à percer. Stèles percées : ${J.atlas.secr.length} sur ${Object.keys(V.SECRETS).length}.</small></div>
        <h3>En cours</h3><ul>${l(null, 'Ton royaume', V.QUETES[J.moi.quete])}${cours.map(([k, r]) => { const e = V.etape(h, k); return l(k, r.nom, lieu(r) + '. ' + e.but + (e.t === 'tuer' ? ` (${J.atlas.cpt[k] || 0} sur ${e.n})` : e.t === 'trouver' && e.l.length > 1 ? ` (${e.l.filter(q => J.atlas.trouv.includes(q)).length} sur ${e.l.length})` : '')); }).join('')}</ul>
        <h3>Donjons</h3><ul>${Object.entries(V.DONJONS).map(([k, D]) => J.moi.drap['b' + k] ? ligne('', D.nom, 'Gardien vaincu : ' + V.CHEFS[D.chef][0], '<em>Fini</em>') : l(k, D.nom, butDonjon(k))).join('')}</ul>
        ${finis.length ? `<h3>Terminées</h3><ul class="defis">${finis.map(([, r]) => `<li class="ok">${r.nom}, ${lieu(r)}</li>`).join('')}</ul>` : ''}`;
    },
    batir() {
      const v = J.vil; if (!v) return `<p class="note">Fonde ton village sur un terrain dégagé, à une trentaine de pas au moins de la cité et des autres villages.</p><ul>${ligne(vignette('foyer', 1), 'Foyer', V.BATIMENTS.foyer.desc + cout(V.BATIMENTS.foyer.cout), bout({ pose: 'foyer' }, 'Placer', !assez(V.BATIMENTS.foyer.cout)))}</ul>`;
      return `<ul>${Object.entries(V.BATIMENTS).filter(([t]) => t !== 'foyer').map(([t, d]) => ligne(vignette(t, Math.max(v.age, d.age)), d.nom, d.desc + cout(d.cout), d.age > v.age ? `<em>${V.AGES[d.age].nom}</em>` : bout({ pose: t }, 'Placer', !assez(d.cout)))).join('')}</ul>`;
    },
    village() {
      const v = J.vil; if (!v) return '<p class="note">Tu n’as pas encore de village. Fonde le tien depuis l’onglet Bâtir, ou va au Foyer d’un village ouvert pour le rejoindre.</p>';
      const occ = Object.values(v.postes).reduce((a, b) => a + b, 0), a = V.AGES[v.age + 1], n = { length: Object.values(v.nb).reduce((a, b) => a + b, 0) }, nb = t => v.nb[t] || 0;
      return `<div class="tete">${vignette('foyer', v.age)}<div><b>${esc(v.nom)}</b><small>${V.AGES[v.age].nom}</small><small>${v.membres.map(esc).join(', ')}</small></div></div>
        ${a ? `<div class="age"><b>Passer à l’${a.nom[0].toLowerCase() + a.nom.slice(1)}</b><small>${a.batiments ? `${Math.min(a.batiments, n.length - 1)}/${a.batiments} bâtiments. ` : ''}${a.relique ? (J.moi.drap.relique ? 'Tu as la Relique. ' : 'Il faut la Relique de la crypte. ') : ''}</small>${cout(a.cout)}${bout({ k: 'age' }, 'Avancer', !assez(a.cout) || a.batiments && n.length - 1 < a.batiments || a.relique && !J.moi.drap.relique)}</div>` : ''}
        <h3>Villageois : ${v.pop} sur ${v.cap}, ${v.pop - occ} libre${v.pop - occ > 1 ? 's' : ''}</h3>
        <ul>${Object.entries(V.POSTES).map(([p, nom]) => { const t = Object.keys(V.BATIMENTS).find(b => V.BATIMENTS[b].poste === p), max = 2 * nb(t); return ligne(ic(p, 32), nom, max ? `${v.postes[p] || 0} sur ${max} postes` : 'À bâtir : ' + V.BATIMENTS[t].nom.toLowerCase(), max ? `<span class="pm">${bout({ k: 'poste', p, d: -1 }, '−', !v.postes[p])}<b>${v.postes[p] || 0}</b>${bout({ k: 'poste', p, d: 1 }, '+', v.pop === occ)}</span>` : ''); }).join('')}
        ${ligne(ic('main', 32), 'Accueillir un villageois', cout({ vivres: 10 }), bout({ k: 'accueillir' }, 'Accueillir', !assez({ vivres: 10 }) || v.pop >= v.cap))}</ul>
        <h3>Réserve du Foyer</h3><p class="note">Commune aux membres, ${V.AGES[v.age].plafond} au plus par ressource. Tes achats y puisent tout seuls.</p><p class="reserve">${Object.keys(V.RES).map(r => `<span>${ic(r, 18)}${Math.floor(v.stock[r] || 0)}</span>`).join('')}</p>
        <div class="rang">${bout({ k: 'deposer' }, 'Tout déposer')}${v.chef ? bout({ k: 'ouvrir' }, v.ouvert ? 'Fermer aux voyageurs' : 'Ouvrir aux voyageurs') : ''}${bout({ sur: { k: 'partir' }, txt: v.membres.length > 1 ? 'Quitter ce village ?' : 'Quitter et raser ce village ? Tout sera perdu.' }, 'Quitter')}</div>`;
    },
    ville() {
      const v = J.vil; if (!v || !v.besoins) return '<p class="note">Fonde un village pour gérer ta ville.</p>'; const m = v.humeur, nm = m >= 75 ? 'Heureux' : m >= 58 ? 'Contents' : m >= 40 ? 'Partagés' : m >= 22 ? 'Mécontents' : 'En colère', pire = Object.entries(v.besoins).sort((a, b) => a[1] - b[1])[0];
      return `<div class="age"><b>Habitants : ${nm}</b>${jauge(m)}<small>${pire[1] < 70 ? V.BESOINS[pire[0]][2] : 'Tout va bien. Les maisons bien servies grandissent.'}</small></div>
        <h3>Ce qu’ils demandent</h3><ul>${Object.entries(V.BESOINS).map(([k, [n]]) => ligne(ic(k, 32), n, jauge(v.besoins[k]))).join('')}</ul>
        <h3>Impôts</h3><p class="note">Ils rapportent de l’or, mais pèsent sur l’humeur.</p><div class="rang">${V.IMPOTS.map((n, i) => bout({ k: 'impot', n: i }, n, i !== v.impot)).join('')}</div>
        <h3>Grandir</h3><p class="note">Une maison reliée par une route et servie en eau passe à deux étages. Avec des loisirs, une tour et l’âge des Artisans, elle en gagne un troisième. Des gens heureux viennent s’installer seuls et travaillent mieux.</p>`;
    },
    savoirs() { const v = J.vil; if (!v) return '<p class="note">Les savoirs s’étudient dans un village.</p>'; return `<p class="note">L’École rapporte du savoir. Tu en as ${J.avoir('savoir')}.</p><ul>${Object.entries(V.SAVOIRS).map(([k, s]) => ligne(ic('savoir', 32), s.nom, s.desc + (v.savoirs.includes(k) ? '' : cout({ savoir: s.cout })), v.savoirs.includes(k) ? '<em>Acquis</em>' : bout({ k: 'etudier', s: k }, 'Étudier', !assez({ savoir: s.cout })))).join('')}</ul>`; },
    carte() { return '<canvas id="grande" width="768" height="768"></canvas><p class="note">En jaune, toi. En blanc, les villages. En orange, ton objectif. Sur les bords, les portes : violettes si tu ne connais pas encore la carte voisine.</p>'; },
    univers() {
      const m = choix ?? ici(), vu = connue(m), n = V.niveau(m), b = J.atlas.bornes.includes(m), v = vu && village(m), T2 = V.tresors(m), pris = T2.filter((_, i) => J.atlas.tres.includes(m * 2 + i)).length;
      const aller = m === ici() ? '<em>Tu es ici</em>' : !b ? '<em>Borne endormie</em>' : bout({ voyage: m }, 'Voyager', !presBorne());
      return `<div class="tete"><div style="flex:1"><b>${vu ? V.nomCarte(m) : 'Terre inconnue'}</b><small>${vu ? V.BIOMES[V.biome(m)].nom + ', d' : 'D'}anger ${n} sur ${RA}${vu && T2.length ? `, trésors ${pris} sur ${T2.length}` : ''}${v ? ', ' + esc(v.nom) : ''}</small></div>${vu ? aller : ''}</div>
        <canvas id="atlas" width="840" height="840"></canvas><p class="note">${J.atlas.vus.length} carte${J.atlas.vus.length > 1 ? 's' : ''} découverte${J.atlas.vus.length > 1 ? 's' : ''} sur ${V.NB_CARTES}. Touche une case pour la choisir. Le carré bleu marque une borne éveillée : va près d’une borne pour voyager de l’une à l’autre.</p>`;
    },
    moi() {
      const m = J.moi; return `<h3>${esc(m.nom)}${J.net.local ? '' : `, ${m.enLigne} en ligne`}</h3><p class="note">Tes talents montent quand tu t’en sers.</p><ul class="met">${Object.entries(V.METIERS).map(([k, n]) => `<li><b>${n}</b><small>${V.titre(m.met[k])}</small><i style="--p:${m.met[k]}%"></i><span>${m.met[k].toFixed(1).replace('.', ',')}</span></li>`).join('')}</ul>
        <h3>Défis</h3><ul class="defis">${Object.entries(V.DEFIS).map(([k, n]) => `<li class="${m.drap['d_' + k] ? 'ok' : ''}">${n}</li>`).join('')}</ul><h3>Réglages</h3><p class="note">Si le téléphone chauffe, réduis les effets.</p><div class="rang">${bout({ effets: 1 }, V.effets ? 'Réduire les effets' : 'Tous les effets')}${bout({ son: 1 }, V.sonActif() ? 'Couper le son' : 'Remettre le son')}${bout({ accueil: 1 }, 'Retour à l’accueil')}${J.net.local ? bout({ sur: { effacer: 1 }, txt: 'Effacer ta partie hors ligne ? C’est définitif.' }, 'Effacer la partie') : ''}</div>`;
    },
    troc() { return `<p class="note">Ce que tu donnes, puis ce que tu reçois.</p><ul>${V.TROCS.map(([a, b], i) => ligne(ic(b[0], 32), `${b[1]} ${V.RES[b[0]].toLowerCase()}`, cout({ [a[0]]: a[1] }), bout({ k: 'troc', i }, 'Échanger', J.avoir(a[0]) < a[1]))).join('')}</ul>`; },
    bat() {
      const b = J.esp.bats.get(ui.sel); if (!b) return ''; const d = V.BATIMENTS[b.t], v = J.villages.get(b.v), mien = v && J.moi.village === v.id;
      let r = `<div class="tete">${vignette(b.t, Math.max(d.age, v ? v.age : 1))}<div><b>${d.nom}</b><small>${v ? esc(v.nom) : ''}</small><small>${d.desc}</small></div></div>`;
      if (b.t === 'foyer' && !mien) r += v.cite ? '<p class="note">Le Foyer de la cité.</p>' : v.ouvert && !J.moi.village ? `<div class="rang">${bout({ k: 'rejoindre', id: v.id }, 'Rejoindre ce village')}</div>` : `<p class="note">${v.ouvert ? 'Ce village accueille les voyageurs, mais tu as déjà le tien.' : 'Ce village n’accueille personne pour le moment.'}</p>`;
      if (mien && b.t !== 'foyer') r += `<div class="rang">${bout({ sur: { k: 'demolir', id: b.id }, txt: 'Démolir ? Tu récupères la moitié des matériaux.' }, 'Démolir')}</div>`; return r;
    },
    nommer() { return '<form id="fNom"><label for="nomV">Nom du village</label><input id="nomV" maxlength="18" autocomplete="off"><button>Fonder</button></form>'; },
    sur() { return `<p>${esc(ui.quest.txt)}</p><div class="rang">${bout(ui.quest.sur, 'Oui')}${bout({ retour: 1 }, 'Non')}</div>`; },
  };
  const TITRES = { troc: 'Marché', bat: 'Bâtiment', nommer: 'Nouveau village', sur: 'Es-tu sûr ?' };
  function dessinerPanneau(force) {
    if (onglet === 'nommer' && !force) return; const s = PAN[onglet](); if (s === dernierHtml && !force) return; dernierHtml = s; const z = $('contenu'), y = z.scrollTop;
    z.innerHTML = s; z.scrollTop = force ? 0 : y; if (onglet === 'carte') carte($('grande'), 0); if (onglet === 'univers') atlas($('atlas'));
  }
  ui.ouvrir = o => { if (!J.moi) return; if (dlg) return; if (o === 'univers') choix = null; onglet = o; V.tenirA(false); V.manche.id = null; $('panneau').hidden = false; $('titreP').textContent = TITRES[o] || ONGLETS[o]; $('onglets').hidden = !!TITRES[o]; $('onglets').innerHTML = Object.entries(ONGLETS).map(([k, n]) => `<button type="button" data-o="${k}" aria-pressed="${k === o}">${n}</button>`).join(''); dessinerPanneau(true); V.son('menu'); $('onglets').querySelector('[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); };
  ui.fermer = () => { onglet = null; $('panneau').hidden = true; $('saisie').hidden = true; };
  ui.batiment = b => { const v = J.villages.get(b.v), mien = v && v.id === J.moi.village; if (b.t === 'marche') return ui.ouvrir('troc'); if (b.t === 'forge' && !mien) return ui.ouvrir('sac'); if (b.t === 'foyer' && mien) return ui.ouvrir('village'); ui.sel = b.id; ui.ouvrir('bat'); };
  ui.nommer = (x, y) => { ui.site = [x, y]; ui.ouvrir('nommer'); const f = $('fNom'); $('nomV').value = 'Village de ' + J.moi.nom.slice(0, 7); f.onsubmit = e => { e.preventDefault(); env({ k: 'fonder', x, y, nom: $('nomV').value }); J.pose = null; ui.fermer(); ui.maj(); }; };
  $('onglets').onclick = e => { const b = e.target.closest('button'); if (b) ui.ouvrir(b.dataset.o); };
  $('contenu').onclick = e => {
    if (e.target.id === 'atlas') { const q = e.target.getBoundingClientRect(), x = Math.floor((e.clientX - q.left) / q.width * NA) - RA, y = Math.floor((e.clientY - q.top) / q.height * NA) - RA; choix = V.carteDe(x, y); if (choix < 0) choix = null; const z = $('contenu').scrollTop; dessinerPanneau(true); $('contenu').scrollTop = z; return; }
    const b = e.target.closest('button[data-a]'); if (!b) return; const a = JSON.parse(b.dataset.a);
    if (a.suivre !== undefined) { V.suivre(a.suivre); ui.maj(); }
    else if (a.voyage !== undefined) { if (!presBorne()) return ui.info('Approche-toi d’une borne pour voyager.'); ui.fermer(); env({ k: 'voyager', c: a.voyage }); }
    else if (a.pose) { J.pose = a.pose; J.horsBloc = null; ui.fermer(); ui.maj(); } else if (a.sur) { ui.quest = a; ui.avant = onglet; ui.ouvrir('sur'); } else if (a.retour) ui.ouvrir(ui.avant);
    else if (a.effets) { V.effets = !V.effets; V.ecrire('valombre-effets', V.effets ? 'tous' : 'reduits'); dessinerPanneau(); }
    else if (a.son) { V.basculerSon(); dessinerPanneau(); } else if (a.accueil) quitterVersAccueil(); else if (a.effacer) { quitterVersAccueil(); V.effacerPartie(); V.suivre(null); try { for (const k of Object.keys(localStorage)) if (k.startsWith('valombre-brume')) localStorage.removeItem(k); } catch {} accueil(); }
    else { env(a); if (onglet === 'sur') ui.fermer(); if (a.k === 'rejoindre') ui.fermer(); }
  };
  $('fermer').onclick = ui.fermer; $('panneau').onclick = e => { if (e.target === $('panneau')) ui.fermer(); };
  V.retour = () => { if (dlg) { ui.suite(); return true; } if (onglet || !$('saisie').hidden) { ui.fermer(); return true; } if (J.horsBloc !== null) { V.modeBloc(null); return true; } if (J.pose) { J.pose = null; ui.maj(); return true; } return false; };

  // ---- Discussion ----
  ui.ecrire = () => { if (dlg || onglet) return; $('saisie').hidden = false; $('msg').value = ''; $('msg').focus(); };
  $('saisie').onsubmit = e => { e.preventDefault(); const t = $('msg').value.trim(); if (t) J.net.envoyer({ k: 'chat', txt: t }); $('msg').blur(); $('saisie').hidden = true; }; $('msg').onblur = () => setTimeout(() => { $('saisie').hidden = true; }, 150);
  $('bChat').onclick = ui.ecrire; $('bMenu').onclick = () => ui.ouvrir('sac'); $('mini').onclick = () => ui.ouvrir('carte');

  // ---- Manche et boutons tactiles ----
  const z = $('zone'), M = V.manche, R = 46;
  z.onpointerdown = e => { V.reveillerSon(); if (M.id !== null) return; M.id = e.pointerId; M.x0 = e.clientX; M.y0 = e.clientY; M.x = M.y = 0; try { z.setPointerCapture(e.pointerId); } catch {} montre(); };
  z.onpointermove = e => { if (e.pointerId !== M.id) return; let x = e.clientX - M.x0, y = e.clientY - M.y0; const d = Math.hypot(x, y); if (d > R) { M.x0 += x * (1 - R / d); M.y0 += y * (1 - R / d); x *= R / d; y *= R / d; } M.x = x / R; M.y = y / R; montre(); };
  z.onpointerup = z.onpointercancel = e => { if (e.pointerId === M.id) { M.id = null; M.x = M.y = 0; $('manche').hidden = true; } };
  const montre = () => { const m = $('manche'); m.hidden = false; m.style.transform = `translate(${M.x0 - 58}px,${M.y0 - 58}px)`; m.firstElementChild.style.transform = `translate(${M.x * R}px,${M.y * R}px)`; };
  const A = $('bA'); A.onpointerdown = e => { e.preventDefault(); V.reveillerSon(); try { A.setPointerCapture(e.pointerId); } catch {} if (!ui.suite()) V.tenirA(true); A.classList.add('bas'); }; A.onpointerup = A.onpointercancel = () => { V.tenirA(false); A.classList.remove('bas'); };
  $('bD').onpointerdown = e => { e.preventDefault(); V.esquiver(); }; $('bW').onpointerdown = e => { e.preventDefault(); V.changerArme(); }; $('icD').src = V.url.esquive;
  $('bB').onpointerdown = e => { e.preventDefault(); V.boutonB(); }; $('bC').onpointerdown = e => { e.preventDefault(); V.changerObjet(); };
  addEventListener('contextmenu', e => { if (!e.target.matches('input')) e.preventDefault(); });
})(globalThis.V);
