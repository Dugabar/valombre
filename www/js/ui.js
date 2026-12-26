// Interface : accueil, affichage tête haute, panneaux, dialogues, commandes tactiles.
(function (V) {
  const J = V.J, $ = i => document.getElementById(i), T = V.T, ui = V.ui = {};
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), ic = (k, n = 20) => `<img src="${V.url[k]}" width="${n}" height="${n}" alt="">`;
  const env = m => { V.son('menu'); J.net.envoyer(m); };
  let onglet = null, dlg = null, frappe = 0, urlEnLigne = V.SERVEUR, essais = 0, profil = null, dernierHtml = '';

  // ---- Accueil ----
  const monde0 = new V.Monde(null, 42); V.nouvelEspace(monde0.esp); J.villages = monde0.villages;
  let look = +(V.lire('valombre-look') || 0) % 6; $('nom').value = V.lire('valombre-nom') || '';
  const looks = () => { $('looks').innerHTML = V.S.joueurs.map((s, i) => `<button type="button" data-l="${i}" aria-pressed="${i === look}" aria-label="Tenue ${i + 1}"><img src="${V.vue(s[1][0])}" width="45" height="55" alt=""></button>`).join(''); };
  $('looks').onclick = e => { const b = e.target.closest('button'); if (b) { look = +b.dataset.l; looks(); } }; looks();
  const accueil = () => { $('jouerSolo').textContent = V.partieLocale() ? 'Reprendre ma partie hors ligne' : 'Jouer hors ligne'; $('jouerLigne').hidden = !urlEnLigne; $('jouerSolo').className = urlEnLigne ? 'second' : ''; $('raz').hidden = true; $('recommencer').hidden = !V.partieLocale(); $('retrouver').hidden = !V.partieAvant(); };
  // Recommencer du début : on rappelle ce qui va disparaître, et on garde une copie
  let sansCopie = false; ui.recommencer = () => {
    const s = V.resumePartie(); sansCopie = false; $('razTxt').textContent = 'Tu repars de zéro dans le monde hors ligne' + (s ? ' : ' + s.nom + (s.village ? ', le village ' + s.village : '') + ' et ' + (s.cartes > 1 ? s.cartes + ' cartes découvertes' : 'tes affaires') + ' disparaissent' : '') + '. Une copie reste sur l’appareil, pour revenir en arrière.' + (V.partieAvant() ? ' Elle remplace la copie précédente.' : '') + ' Le monde Wi-Fi n’est pas touché.';
    $('razOui').textContent = 'Oui, recommencer'; $('raz').hidden = false; $('recommencer').hidden = $('retrouver').hidden = true; $('raz').scrollIntoView({ block: 'nearest' });
  };
  $('recommencer').onclick = ui.recommencer; $('razNon').onclick = () => accueil();
  $('razOui').onclick = () => {
    V.portee = ''; if (!sansCopie && !V.archiverPartie()) { sansCopie = true; $('razTxt').textContent = 'Il n’y a pas assez de place pour garder une copie. Si tu continues, ta partie sera effacée pour toujours.'; $('razOui').textContent = 'Effacer pour toujours'; return; }
    V.effacerPartie(); V.suivre(null); accueil(); $('erreur').textContent = 'C’est fait. Choisis ton nom et ta tenue, puis joue.';
  };
  $('retrouver').onclick = () => { V.portee = ''; const ok = V.retrouverPartie(), s = ok && V.resumePartie(); J.suivi = V.lire('valombre-suivi') || null; accueil(); if (s) $('nom').value = s.nom; $('erreur').textContent = ok ? 'Ta partie d’avant est revenue.' : 'La copie n’a pas pu être reprise.'; };
  $('adresse').value = V.lire('valombre-serveur') || '';
  if (/^https?:$/.test(location.protocol)) fetch('etat').then(r => r.json()).then(e => { if (typeof e.joueurs !== 'number') return; urlEnLigne = location.protocol.replace('http', 'ws') + '//' + location.host + '/ws'; $('etat').textContent = e.joueurs ? e.joueurs + (e.joueurs > 1 ? ' joueurs en ligne' : ' joueur en ligne') : ''; accueil(); }).catch(() => {});
  accueil();
  const lancer = f => { profil = { nom: $('nom').value.trim(), look }; if (!profil.nom) { $('erreur').textContent = 'Choisis d’abord un nom.'; $('nom').focus(); return; } V.ecrire('valombre-nom', profil.nom); V.ecrire('valombre-look', look); $('erreur').textContent = ''; V.reveillerSon(); if (J.net) J.net.fermer(); f(); };
  $('jouerSolo').onclick = () => lancer(() => { J.net = new V.Local(profil, V.recevoir); });
  // f fabrique la connexion. Une coupure en pleine partie donne droit à quelques essais, un refus n'en donne pas.
  const connecter = f => {
    $('erreur').textContent = 'Connexion…';
    try { J.net = f(profil, V.recevoir, (txt, def) => { if (def || J.titre || ++essais > 6) { quitterVersAccueil(); $('erreur').textContent = txt; } else { ui.info(txt, true); setTimeout(() => { if (!J.titre) connecter(f); }, 1000 * essais); } }); } catch { $('erreur').textContent = 'Cette adresse n’est pas valable.'; }
  };
  const enLigne = url => (...a) => new V.EnLigne(url, ...a); ui.connecter = connecter; ui.lancer = lancer; ui.profil = () => profil; ui.accueillir = () => quitterVersAccueil();
  $('jouerLigne').onclick = () => lancer(() => connecter(enLigne(urlEnLigne)));
  $('fAdresse').onsubmit = e => { e.preventDefault(); let a = $('adresse').value.trim(); if (!a) return; V.ecrire('valombre-serveur', a); if (!/^wss?:/.test(a)) a = 'wss://' + a.replace(/^https?:\/\//, ''); if (!/\/ws$/.test(a)) a = a.replace(/\/+$/, '') + '/ws'; lancer(() => connecter(enLigne(a))); };
  // Version installée et dernière version publiée. Le téléchargement est fait par l'application Android.
  const app = window.ValombreApp, etatMaj = { etat: app ? 'cherche' : '', nom: '' };
  function dessinerMaj() {
    const e = etatMaj.etat, t = { cherche: 'Recherche de la dernière version…', ajour: 'Dernière version : ' + etatMaj.nom + '. Ton jeu est à jour.', telecharge: 'Dernière version : ' + etatMaj.nom + '. Téléchargement… ' + (etatMaj.pct || 0) + ' %', prete: 'Dernière version : ' + etatMaj.nom + '. Prête à installer.', installe: 'Installation de la version ' + etatMaj.nom + '…', erreur: 'Dernière version inconnue. Vérifie ta connexion.' }[e];
    $('version').textContent = 'Version ' + (app ? app.version() : V.NOM_VERSION); $('derniere').textContent = t || ''; const b = $('bMaj'); b.hidden = !app; b.disabled = e === 'cherche' || e === 'telecharge' || e === 'installe'; b.textContent = e === 'prete' ? 'Mettre à jour' : 'Vérifier'; b.className = e === 'prete' ? '' : 'second';
  }
  V.maj = e => { Object.assign(etatMaj, e); dessinerMaj(); };
  $('bMaj').onclick = () => { if (etatMaj.etat === 'prete') app.installer(); else { V.maj({ etat: 'cherche' }); app.verifier(); } };
  dessinerMaj(); if (app) app.verifier();
  function quitterVersAccueil() { V.guideFin(); if (J.net) { J.net.fermer(); J.net = null; } J.titre = true; J.invits = []; ui.invitations(); J.moi = J.vil = null; J.brumeM = -1; J.moiPos.m = 0; V.nouvelEspace(monde0.esp); J.villages = new Map(monde0.villages); ui.fermer(); $('hud').hidden = true; J.horsBloc = null; dlg = null; $('dialogue').hidden = true; $('accueil').hidden = false; $('erreur').textContent = ''; J.ents.clear(); accueil(); }
  ui.entrer = () => { essais = 0; $('accueil').hidden = true; $('hud').hidden = false; $('erreur').textContent = ''; $('journal').innerHTML = ''; document.activeElement?.blur();  };

  // ---- Affichage permanent ----
  const ORDRE = [0, 1, 2, 3, 4, 11, 5, 10, 6, 7, 8, 9, 12, 13, 14, 15, 16, 17, 18, 19], urls = {}, urlBloc = b => urls[b] || (urls[b] = V.vue(V.S.blocs[b])); let barreH = '';
  let hautSec = 0;
  ui.maj = () => {
    const m = J.moi; if (!m) return; if (V.POTIONS[J.objet] && !m.obj[J.objet]) J.objet = 'potion'; let c = ''; for (let i = 0; i < m.pvMax; i += 2) c += ic(m.pv >= i + 2 ? 'coeur' : m.pv > i ? 'coeurDemi' : 'coeurVide', 24); $('coeurs').innerHTML = c; { const n = V.nivXp(m.xp), a = V.xpPour(n), b = V.xpPour(n + 1); $('niveau').innerHTML = `<b>Niv. ${n}</b><i><u style="width:${n < V.NIV_MAX ? Math.floor((m.xp - a) / (b - a) * 100) : 100}%"></u></i>`; }
    $('ressources').innerHTML = Object.keys(V.RES).filter((r, i) => i < 3 || r === 'or' || J.avoir(r) > 0).map(r => `<span title="${V.RES[r]}">${ic(r, 18)}${J.avoir(r)}</span>`).join('');
    const sv = J.suivi && V.etape(J.atlas.hist, J.suivi), dj = V.DONJONS[J.moiPos.m] ? J.moiPos.m : V.DONJONS[J.suivi] ? J.suivi : 0; const ga = assautIci(); const bi = V.butIdee(); $('quete').textContent = ga ? ga : bi ? bi : /^r:/.test(J.suivi) && V.RECITS[J.suivi.slice(2)] && J.atlas.hist[J.suivi.slice(2)] === undefined ? 'Rends-toi à ' + V.hameau(V.RECITS[J.suivi.slice(2)].m).nom + ', ' + V.nomCarte(V.RECITS[J.suivi.slice(2)].m) : V.butSeigneur(String(J.suivi)) ? 'Trouve le repaire ' + V.SEIGNEURS[J.suivi.slice(2)].art + ', ' + V.nomCarte(V.butSeigneur(J.suivi).m) : J.suivi === 'corbeau' && J.guerre.corb ? 'Trouve le nid du Corbeau, ' + V.nomCarte(J.guerre.corb.m) : /^g:/.test(J.suivi) ? 'Rejoins le brasier, ' + V.nomCarte(+J.suivi.slice(2)) : J.suivi === 'av' && m.av && m.av.cours && !(J.moiPos.m > 1000) ? V.butAventure(m.av.cours) : dj ? butDonjon(dj) : sv ? sv.but + (sv.t === 'tuer' ? ' (' + (J.atlas.cpt[J.suivi] || 0) + '/' + sv.n + ')' : '') : (m.quete >= V.QUETES.length - 1 && !J.suivi && V.conseils && V.conseils()[0] || [V.QUETES[m.quete] || ''])[0]; const pose = J.pose || J.meuble;
    $('icB').src = V.url[pose ? 'menu' : J.objet]; $('nB').textContent = pose ? '' : J.objet === 'arc' ? (m.eq.arc ? m.obj.fleche : '') : m.obj[J.objet]; $('bB').classList.toggle('vide', !pose && (J.objet === 'arc' ? !m.eq.arc : !m.obj[J.objet])); $('bC').hidden = !!pose;
    const ar = V.armes(); $('bW').hidden = ar.length < 2 || !!pose || J.horsBloc !== null; $('bD').hidden = !!pose || J.horsBloc !== null; $('icW').src = V.url[J.arme]; $('bM').setAttribute('aria-pressed', !!(m.selle || m.drap.vogue));
    const bl = J.horsBloc; $('barre').hidden = bl === null; $('bBloc').setAttribute('aria-pressed', bl !== null); if (bl !== null) { $('icB').src = V.url.menu; $('nB').textContent = ''; $('bC').hidden = true; $('bB').classList.remove('vide'); const cle = bl + ':' + ORDRE.map(b => b ? Object.entries(V.BLOCS[b].cout).every(([r, n]) => J.avoir(r) >= n) : 1).join(); if (cle !== barreH) { barreH = cle; $('barre').innerHTML = '<div>' + ORDRE.map(b => `<button type="button" data-b="${b}" aria-pressed="${b === bl}" aria-label="${b ? V.BLOCS[b].nom : 'Casser'}" class="${b && !Object.entries(V.BLOCS[b].cout).every(([r, n]) => J.avoir(r) >= n) ? 'pauvre' : ''}"><img src="${b ? urlBloc(b) : V.url.casser}" height="34" alt=""></button>`).join('') + '</div><p>' + (bl ? V.BLOCS[bl].nom + cout(V.BLOCS[bl].cout) : 'Casser et récupérer') + '</p>'; $('barre').querySelector('[aria-pressed=true]').scrollIntoView({ inline: 'center', block: 'nearest' }); } }
    $('pose').hidden = !pose; if (pose) $('pose').textContent = J.meuble ? V.MEUBLES[J.meuble].nom + ' : tourne-toi vers une case libre, bouton rouge pour poser, jaune pour finir' : V.BATIMENTS[pose].nom + ' : place-toi, puis bouton rouge pour ' + (J.depl ? 'le poser ici' : 'bâtir') + ', jaune pour annuler';
    ui.terre(); if (V.engins) V.engins(); if (onglet) dessinerPanneau();
  };
  $('barre').onclick = e => { const b = e.target.closest('button'); if (b) V.modeBloc(+b.dataset.b); }; $('bBloc').onclick = () => { if (!dlg) V.modeBloc(J.horsBloc === null ? 1 : null); };
  ui.secouer = () => { hautSec = .3; $('coeurs').classList.add('mal'); setTimeout(() => $('coeurs').classList.remove('mal'), 300); };
  ui.info = (txt, fort) => { const d = document.createElement('p'); d.textContent = txt; if (fort) d.className = 'fort'; const z = $('infos'); while (z.children.length > 2) z.firstChild.remove(); z.append(d); setTimeout(() => d.remove(), fort ? 5000 : 3200); };
  ui.nouvelleQuete = () => { $('quete').classList.remove('neuf'); void $('quete').offsetWidth; $('quete').classList.add('neuf'); };
  ui.age = a => { $('bandeau').innerHTML = `<b>${V.AGES[a].nom}</b><span>Ton village change de visage</span>`; $('bandeau').hidden = false; clearTimeout(ui.tb); ui.tb = setTimeout(() => { $('bandeau').hidden = true; }, 3600); };
  ui.arrivee = m => { const n = V.niveau(m); $('bandeau').innerHTML = `<b>${V.nomCarte(m)}</b><span>${V.BIOMES[V.biome(m)].nom}${n ? ', danger ' + n + ' sur ' + V.RAYON : ', chez toi'}</span>`; $('bandeau').hidden = false; clearTimeout(ui.tb); ui.tb = setTimeout(() => { $('bandeau').hidden = true; }, 2600); V.son('quete'); };
  ui.annoncer = (titre, txt) => { $('bandeau').innerHTML = `<b>${titre}</b><span>${txt}</span>`; $('bandeau').hidden = false; clearTimeout(ui.tb); ui.tb = setTimeout(() => { $('bandeau').hidden = true; }, 3000); };
  const minutes = s => Math.floor(Math.max(0, s) / 60) + ':' + String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0');
  // L'assaut en cours, d'abord celui de la carte où l'on se trouve
  const assautIci = () => {
    const G = J.guerre, f = J.moi.faction; if (!G || !f) return ''; const l = Object.entries(G.t).filter(([, t]) => t.as && (t.de === f || t.as.qui === f)), e = l.find(([m]) => +m === J.moiPos.m) || l[0]; if (!e) return ''; const [m, t] = e, a = t.as, ici = +m === J.moiPos.m;
    return a.s === 'tenir' && !a.n ? V.nomCarte(+m) + ' va être attaqué dans ' + minutes(a.fin - J.t) : (a.s === 'tenir' ? 'Défends le brasier' : a.s === 'raid' ? 'Bats les gardes' : 'Prends le brasier') + (ici ? '' : ', ' + V.nomCarte(+m)) + (a.s === 'raid' ? ' : ' : ' : vague ' + a.n + ' sur 3, ') + a.l + ' ennemi' + (a.l > 1 ? 's' : '') + ', ' + minutes(a.fin - J.t) + (a.s === 'tenir' ? ', feu ' + Math.max(0, t.feu) + ' %' : '');
  };
  // Ce qu'il reste à faire pour un donjon
  const butDonjon = m => {
    const D = V.DONJONS[m], d = J.moi.drap, dedans = J.moiPos.m === +m; if (d['b' + m]) return dedans ? 'Donjon terminé. La sortie est au nord de la salle du Gardien' : 'Donjon terminé';
    if (D.besoin && !d[D.besoin]) return 'Il te faut d’abord : ' + V.OUTILS[D.besoin][0]; if (!dedans) return 'Entre dans le donjon : ' + D.nom + ', ' + V.nomCarte(D.m);
    return !d[D.objet] ? 'Trouve le trésor du donjon' : !d['g' + m] ? 'Avec ton nouvel objet, atteins la salle des leviers' : !d['k' + m] ? 'Prends la clé du Gardien' : 'Affronte le Gardien, au nord de la salle centrale';
  };
  const CANAUX = { '': 'Tous', eq: 'Équipe', vil: 'Village', fac: 'Faction' };
  ui.fondu = () => { const f = $('fondu'); f.classList.remove('va'); void f.offsetWidth; f.classList.add('va'); };
  ui.chat = m => { const d = document.createElement('p'); if (m.sys) { d.className = 'sys'; d.textContent = m.txt; } else { if (m.c) { d.className = 'c-' + m.c; d.append('[' + CANAUX[m.c] + '] '); } const b = document.createElement('b'); b.textContent = m.nom + ' '; d.append(b, m.txt); } const j = $('journal'); while (j.children.length > 3) j.firstChild.remove(); j.append(d); setTimeout(() => d.remove(), 9000); };
  // ---- Équipe, invitations, à terre ----
  const barreVie = (a, b) => `<i class="vie"><u style="width:${Math.max(0, a / b * 100)}%"></u></i>`;
  ui.equipe = change => { $('equipe').innerHTML = J.eq.map(q => `<p class="${q.terre ? 'bas' : ''}"><b>${esc(q.nom)}</b>${barreVie(q.pv, q.pvMax)}${q.terre ? '<span>À terre</span>' : q.m !== J.moiPos.m ? '<span>Ailleurs</span>' : ''}</p>`).join(''); if (onglet === 'equipe' && (change || J.eq.length)) dessinerPanneau(); };
  ui.invitations = () => {
    J.invits = J.invits.filter(i => i.fin > J.horloge); const i = J.invits[0], z = $('invit'); z.hidden = !i; if (!i) return;
    $('invitTxt').textContent = i.nom + (i.t === 'wifi' ? ' veut entrer dans ta partie.' : i.t === 'ech' ? ' te propose un échange.' : i.t === 'eq' ? ' t’invite dans son équipe.' : ' t’invite à rejoindre ' + i.v + '.' + (i.fac ? ' Tu entreras aussi dans la faction ' + V.FACTIONS[i.fac].nom + '.' : ''));
  };
  setInterval(() => { if (J.invits.length) ui.invitations(); }, 1000);
  const repondreInvit = oui => { const i = J.invits.shift(); if (i && i.t === 'wifi') { if (J.net.repondre) J.net.repondre(i.lien, oui); } else if (i && i.t === 'ech') { if (oui) env({ k: 'proposer', id: i.de }); } else if (i) env({ k: 'reponse', t: i.t, de: i.de, oui }); ui.invitations(); };
  $('invitOui').onclick = () => repondreInvit(1); $('invitNon').onclick = () => repondreInvit(0);
  ui.terre = () => { $('terre').hidden = !(J.moi && J.moi.terre); }; $('abandon').onclick = () => env({ k: 'abandon' });
  setInterval(() => { if (J.moi && J.moi.terre) $('terreT').textContent = J.moi.sauve ? 'Ton compagnon accourt pour te relever.' : 'Un équipier peut te relever. Encore ' + Math.max(0, Math.ceil(J.moi.terre - J.t)) + ' s.'; }, 250);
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
    if (J.moi && V.surf(p.m)) {
      if (V.sombre(p.m) || V.REFLETS[p.m]) { const f = V.REFLETS[V.sombre(p.m) ? p.m - 2000 : p.m].f; pt(f[0] + .5, f[1] + .5, '#c89aff', 3); } for (const k in V.GEANTS) { const q = V.geantVu(k); if (q.m === p.m && q.x && !q.mort) pt(q.x + .5, q.y + .5, '#ff5a78', 4); }
      if (J.repere && J.repere.m === p.m) pt(J.repere.x + .5, J.repere.y + .5, '#8ef08a', 3); if (J.moi.nav && J.moi.nav.c && !V.sombre(p.m)) V.epaves(J.esp.seed, p.m).forEach(([a, b], i) => { if (!J.moi.epa.includes(p.m * 4 + i) && J.brume[Math.floor(b / 4) * 64 + Math.floor(a / 4)]) pt(a + .5, b + .5, '#e8c290', 2); });
    }
    for (const o of J.eq) if (o.m === p.m) pt(o.x / T, o.y / T, o.terre ? '#ff7a6a' : '#8ef08a', 3);
    for (const o of J.ents.values()) if (o.k === 'j') pt(o.x / T, o.y / T, '#7fd0ff', 2); const o = V.objectif(); if (o) pt(o[0] / T, o[1] / T, '#ff9d3c', 3); pt(p.x / T, p.y / T, '#ffd34d', rayon ? 3 : 4);
  }

  // ---- Atlas de l'univers ----
  let choix = null; const RA = V.RAYON, NA = RA * 2 + 1, village = m => [...J.villages.values()].find(v => v.m === m);
  const connue = m => J.atlas.vus.includes(m), ici = () => V.sombre(J.moiPos.m) ? J.moiPos.m - 2000 : V.chez(J.moiPos.m) && J.villages.get(J.moiPos.m - 1e8) ? J.villages.get(J.moiPos.m - 1e8).m : V.surf(J.moiPos.m) ? J.moiPos.m : J.moiPos.m === 1 ? 0 : V.jumelle(J.moiPos.m);
  const pressentie = m => V.portes(m).some(q => connue(q.vers));
  const presBorne = () => { const p = J.moiPos; if (!V.surf(p.m)) return false; const [x, y] = V.borne(p.m); return Math.hypot(x + .5 - p.x / T, y + .5 - p.y / T) < 4.4; };
  function atlas(c) {
    const g = c.getContext('2d'), e = c.width / NA; g.fillStyle = '#141c27'; g.fillRect(0, 0, c.width, c.width);
    for (let y = -RA; y <= RA; y++) for (let x = -RA; x <= RA; x++) {
      const m = V.carteDe(x, y), X = (x + RA) * e, Y = (y + RA) * e, vu = connue(m); g.fillStyle = vu ? V.BIOMES[V.biome(m)].col : pressentie(m) ? '#4a5b6e' : '#202c3a'; g.fillRect(X + 2, Y + 2, e - 4, e - 4);
      if (vu && J.atlas.bornes.includes(m)) { g.fillStyle = '#1c2430'; g.fillRect(X + e / 2 - 6, Y + e / 2 - 6, 12, 12); g.fillStyle = '#7ff0ff'; g.fillRect(X + e / 2 - 4, Y + e / 2 - 4, 8, 8); }
      const v = J.moi.village && J.villages.get(J.moi.village); if (v && v.m === m) { g.fillStyle = '#e2384a'; g.fillRect(X + 4, Y + 4, 9, 9); }
      if (vu && V.hameau(m)) { const f = Object.keys(V.RECITS).find(k => V.RECITS[k].m === m), z = J.atlas.hist[f]; g.fillStyle = '#1c2430'; g.fillRect(X + 4, Y + e - 15, 11, 11); g.fillStyle = z === undefined ? '#ffd34d' : z < 0 ? '#8ef08a' : '#7fb8ff'; g.fillRect(X + 6, Y + e - 13, 7, 7); }
      if (J.eq.some(q => (V.surf(q.m) ? q.m : q.m === 1 ? 0 : V.jumelle(q.m)) === m)) { g.fillStyle = '#8ef08a'; g.fillRect(X + e - 13, Y + 4, 9, 9); }
      if (m === ici() || m === choix) { g.strokeStyle = m === choix ? '#fff' : '#ffd34d'; g.lineWidth = 4; g.strokeRect(X + 2, Y + 2, e - 4, e - 4); }
    }
    if (J.guerre) for (const k in J.guerre.t) { const [x, y] = V.region(+k), X = (x + RA) * e, Y = (y + RA) * e, t = J.guerre.t[k]; g.fillStyle = V.CAMPS[t.de][1]; g.beginPath(); g.moveTo(X + e / 2, Y + 3); g.lineTo(X + e - 3, Y + e / 2); g.lineTo(X + e / 2, Y + e - 3); g.lineTo(X + 3, Y + e / 2); g.fill(); g.strokeStyle = t.as ? '#fff' : '#1c2430'; g.lineWidth = 3; g.stroke(); }
    const nid = J.guerre && J.guerre.corb; if (nid) { const [x, y] = V.region(nid.m); g.fillStyle = '#1c2430'; g.beginPath(); g.arc((x + RA + .5) * e, (y + RA + .5) * e, 11, 0, 7); g.fill(); g.fillStyle = '#ff5a78'; g.beginPath(); g.arc((x + RA + .5) * e, (y + RA + .5) * e, 6, 0, 7); g.fill(); }
    // Les trois quartiers généraux, à la couleur de leur faction
    for (const F of Object.values(V.FACTIONS)) { const X = (F.qg[0] - 1 + RA) * e, Y = (F.qg[1] - 1 + RA) * e; g.strokeStyle = F.col; g.lineWidth = 5; g.strokeRect(X, Y, e * 3, e * 3); g.font = '600 24px Pixelify, sans-serif'; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = '#141c27'; g.strokeText(F.nom, X + e * 1.5, Y - 8); g.fillStyle = F.col; g.fillText(F.nom, X + e * 1.5, Y - 8); }
  }
  // ---- Panneaux ----
  let com = false; const av = r => com ? J.avoirC(r) : J.avoir(r);   // les panneaux du village comptent toute la réserve
  const ONGLETS = { sac: 'Sac', tenue: 'Tenue', objets: 'Objets', talents: 'Talents', journal: 'Journal', livre: 'Grand livre', betes: 'Animaux', bateaux: 'Bateaux', batir: 'Bâtir', village: 'Village', maison: 'Maison', ville: 'Ville', reglages: 'Réglages', guerre: 'Guerre', guilde: 'Guilde', equipe: 'Équipe', savoirs: 'Savoirs', carte: 'Carte', univers: 'Univers', moi: 'Moi' };
  const GROUPES = [['Héros', 'epee', ['sac', 'tenue', 'objets', 'talents', 'moi', 'betes', 'bateaux']], ['Aventure', 'savoir', ['journal', 'livre']], ['Village', 'logis', ['village', 'batir', 'ville', 'maison', 'savoirs']], ['Monde', 'pioche', ['carte', 'univers', 'guerre']], ['Groupe', 'parler', ['equipe', 'guilde']], ['Réglages', 'menu', ['reglages']]];
  ui.ONGLETS = ONGLETS; const visible = k => !V.ouvert || V.ouvert(k), neuf = k => k === 'objets' && J.neufs || k === 'talents' && talentLibre() || !!V.jamaisLu && V.jamaisLu(k);
  let dernier = 'sac'; ui.menu = () => ui.ouvrir(visible(dernier) ? dernier : 'sac');
  const cout = c => '<span class="cout">' + Object.entries(c).map(([r, n]) => `<span class="${av(r) < n ? 'manque' : ''}">${ic(r, 16)}${n}</span>`).join('') + '</span>', assez = c => Object.entries(c).every(([r, n]) => av(r) >= n);
  const ligne = (img, titre, desc, droite) => `<li>${img}<div><b>${titre}</b><small>${desc}</small></div>${droite || ''}</li>`, bout = (a, txt, off) => `<button type="button" data-a="${esc(JSON.stringify(a))}" ${off ? 'class="gris"' : ''}>${txt}</button>`;
  const vignette = (t, a) => { const c = V.dessinBat(t, a).c, k = Math.min(1, 52 / Math.max(c.width, c.height)); return `<img class="vig" src="${V.vue(c)}" width="${Math.round(c.width * k)}" height="${Math.round(c.height * k)}" alt="">`; };
  // Chiffres d'une pièce. Avec « comparer », l'écart avec celle du même genre qu'on porte déjà.
  const nb = x => String(x).replace('.', ','), puce = ([, nom, v, u], d) => `<span>${nom} <b>${u === ' %' && v >= 0 && !['Coups bloqués', 'Coups doublés', 'Ralentir'].includes(nom) ? '+' : ''}${nb(v)}${u}</b>${d ? `<i class="${d > 0 ? 'mieux' : 'moins'}">${d > 0 ? '+' : '−'}${nb(Math.abs(d))}</i>` : ''}</span>`;
  // Les points forts de la pièce portée que l'autre n'a pas comptent aussi comme une perte.
  const puces = (t, n, exc, comparer = true, fam = '') => { const p = V.TENUE[t] ? V.pieceMise(J.moi, t) : { n: J.moi.eq[t], exc: J.moi.exc[t] }, a = comparer ? V.caracs(t, p.n, p.exc, p.fam) : null, l = V.caracs(t, n, exc, fam); if (a) for (const c of a) if (!l.some(q => q[0] === c[0])) l.push([c[0], c[1], 0, c[3]]); return `<span class="car">${l.map(c => { const v = a && a.length ? (a.find(q => q[0] === c[0]) || [0, 0, 0])[2] : c[2]; return puce(c, Math.round((c[2] - v) * 10) / 10); }).join('')}</span>`; };
  const recette = (k, ou) => { const r = V.RECETTES[k], c = k === 'potion' && J.vil && J.vil.savoirs.includes('herboristerie') ? { herbe: 2 } : r.cout, deja = r.equip && V.nivDe(r) >= r.niv; return ligne(ic(V.icPiece(r), 32), r.nom, r.desc + (r.equip && !deja ? V.pucesRecette(r) : '') + (ou && !deja ? ` <em>${ou}.</em>` : '') + (deja ? '' : cout(c)), deja ? '<em>Possédé</em>' : r.equip ? bout({ k: 'faire', r: k }, 'Faire', !assez(c)) : `<div class="deux">${bout({ k: 'faire', r: k }, 'Faire', !assez(c))}${bout({ k: 'faire', r: k, n: 5 }, '×5', !assez(Object.fromEntries(Object.entries(c).map(([a, n]) => [a, n * 2]))))}</div>`); };
  const MAT = [0, 'pierre', 'fer', 'fer', 'diamant'], jauge = n => `<i class="jauge"><u style="width:${n}%;background:${n < 40 ? '#e2654c' : n < 70 ? '#e8b63d' : '#7dbb57'}"></u></i>`;
  const NOMS_EFFET = { force: 'Dégâts', crit: 'Coups doublés', soif: 'Cœurs repris', gel: 'Ralentir', garde: 'Parer', vitesse: 'Vitesse', regen: 'Guérison', recolte: 'Récolte', bourse: 'Or', flair: 'Trouvailles' };
  const PAN = {
    sac() {
      const m = J.moi, e = m.eq, x = k => m.exc[k] ? ' exceptionnelle' : '';
      const LIEU = k => { const r = V.RECETTES[k]; return r.forge ? 'À la forge' : r.four ? 'Au fourneau ou à la forge' : r.etabli ? 'À l’établi ou à la forge' : ''; }, utile = k => { const r = V.RECETTES[k]; return !r.equip || r.niv >= e[r.equip] && (!V.ARMES[r.equip] || V.proche(k)); };
      const TYPES = [...Object.keys(V.ARMES), ...Object.keys(V.TENUE)], rang = k => { const r = V.RECETTES[k]; return r.equip ? TYPES.indexOf(r.equip) * 10 + r.niv : 0; };
      const GR = [['Repas, potions et flèches', k => !!V.RECETTES[k].objet], ['Matières', k => !!V.RECETTES[k].res], ['Armes', k => V.ARMES[V.RECETTES[k].equip]], ['Outils', k => ['hache', 'pioche'].includes(V.RECETTES[k].equip)]];
      const main = V.ARMES[J.arme] && e[J.arme] ? J.arme : 'epee', B = V.bilanTenue({ ...J.rares, eq: e, exc: m.exc, cou: m.cou, mis: m.mis, fam: m.fam, xp: m.xp, dons: J.atlas.dons }, main, V.effet), porte = (t, nom, droite) => ligne(ic(t, 32), nom + x(t), puces(t, e[t], m.exc[t], false), droite);
      const bilan = [['', 'Vie', m.pvMax / 2, ' cœurs'], ['', 'Protection', B.prot, ''], ['', 'Coups bloqués', B.parade, ' %'], ['', 'Dégâts', B.force, ' %'], ...(B.crit ? [['', 'Coups doublés', B.crit, ' %']] : []), ['', 'Vitesse', B.vitesse, ' %']];
      return `<div class="age"><b>En tout, avec ${{ epee: 'l’épée', lance: 'la lance', masse: 'la masse', arc: 'l’arc', baton: 'le bâton', lanterne: 'la lanterne', dague: 'la dague', faux: 'la faux', arbalete: 'l’arbalète', sceptre: 'le sceptre' }[main]}</b><span class="car">${bilan.map(c => puce(c)).join('')}</span><small>Dix points de protection enlèvent un demi-cœur à chaque coup reçu, qui en coûte toujours au moins un. Objets rares et talents sont comptés.</small></div>
        <h3>Tes armes</h3><ul>${Object.keys(V.ARMES).filter(a => e[a]).map(a => porte(a, V.NOMS_ARME[a][e[a]] + (a === 'arc' || a === 'arbalete' ? ', ' + m.obj.fleche + ' flèches' : ''), `<div class="piles">${a === main ? '<em>En main</em>' : bout({ fait: 'prendre', arme: a }, 'Prendre') + bout({ fait: 'rangerArme', arme: a }, V.rangee(a) ? 'Ressortir' : 'Ranger', true)}</div>`)).join('')}</ul><p class="note">Une arme rangée ne passe plus quand tu changes d’arme en combat.</p>
        <h3>Ta tenue</h3><ul>${ligne(ic('armure', 32), Object.keys(V.TENUE).filter(t => V.pieceMise(m, t).n).length + ' pièces portées sur 5', 'Casques, armures, gants, bottes et boucliers, avec leurs trois familles.', bout({ ouvre: 'tenue' }, 'Ouvrir'))}</ul>
        <h3>Tes outils</h3><ul class="equip">${['hache', 'pioche'].map(t => porte(t, (t === 'hache' ? 'Hache' : 'Pioche') + ' de ' + MAT[e[t]])).join('')}${m.drap.relique ? `<li>${ic('relique', 32)}Relique de l’Aube</li>` : ''}${Object.entries(V.OUTILS).filter(([k]) => m.drap[k]).map(([k, o]) => `<li>${ic(k, 32)}<span>${o[0]}<small>${o[1]}</small></span></li>`).join('')}${J.atlas.dons.map(d => `<li>${ic('relique', 32)}<span>${V.DONS[d][0]}<small>${V.DONS[d][1]}</small></span></li>`).join('')}</ul>
        <h3>À boire et à manger</h3><ul>${['potion', 'repas', ...Object.keys(V.POTIONS)].filter(k => m.obj[k] > 0).map(k => ligne(ic(k, 32), V.OBJETS[k] + ' : ' + m.obj[k], V.RECETTES[k].desc, bout({ k: 'manger', o: k }, k === 'repas' ? 'Manger' : 'Boire'))).join('') || '<li><div><small>Rien pour l’instant. Mirabelle en vend sur la place de Valombre.</small></div></li>'}</ul>
        <p class="note">Un établi et un fourneau se posent avec le bouton Blocs. Il y a une forge à Valombre.</p>${GR.map(([t, f]) => `<h3>${t}</h3><ul>${Object.keys(V.RECETTES).filter(k => f(k) && utile(k)).sort((a, b) => rang(a) - rang(b)).map(k => recette(k, LIEU(k))).join('')}</ul>`).join('')}<p class="note">Pour chaque arme, tu vois le niveau suivant, et les plus hauts que tu peux déjà payer.</p>`;
    },
    journal() {
      const h = J.atlas.hist, R = Object.entries(V.RECITS), cours = R.filter(([k]) => V.etape(h, k)), finis = R.filter(([k]) => h[k] < 0), lieu = r => V.hameau(r.m).nom, n = V.eclats(h);
      const l = (k, t, d) => ligne('', t, d, String(J.suivi) === String(k) || !J.suivi && !k ? '<em>Suivie</em>' : bout({ suivre: k }, 'Suivre'));
      return `${V.conseils ? `<h3 style="margin-top:0">Et maintenant ?</h3><ul class="conseils">${V.conseils().map(([t, d, a, n]) => ligne('', t, d, a ? bout(a, n) : '')).join('')}</ul>` : ''}<div class="age"><b>Éclats de l’Aube : ${n} sur ${V.NB_ECLATS}</b>${jauge(n / V.NB_ECLATS * 100)}<small>Dix villages voisins ont chacun une histoire à vivre et une stèle à percer. Stèles percées : ${J.atlas.secr.length} sur ${Object.keys(V.SECRETS).length}.</small></div>
        <h3>En cours</h3><ul>${l(null, 'Ton royaume', V.QUETES[J.moi.quete])}${J.moi.av && J.moi.av.cours ? l('av', J.moi.av.cours.titre, V.butAventure(J.moi.av.cours)) : ''}${cours.map(([k, r]) => { const e = V.etape(h, k); return l(k, r.nom, lieu(r) + '. ' + e.but + (e.t === 'tuer' ? ` (${J.atlas.cpt[k] || 0} sur ${e.n})` : e.t === 'trouver' && e.l.length > 1 ? ` (${e.l.filter(q => J.atlas.trouv.includes(q)).length} sur ${e.l.length})` : '')); }).join('')}</ul>
        <h3>Rumeurs</h3><p class="note">Au loin, d’autres villages ont leurs histoires. Voici les plus proches.</p><ul>${V.rumeurs(h, ici(), 4).map(k => { const r = V.RECITS[k]; return l('r:' + k, r.nom, V.hameau(r.m).nom + ', ' + V.nomCarte(r.m) + ', danger ' + V.niveau(r.m)); }).join('')}</ul>
        <h3>Donjons</h3><ul>${Object.entries(V.DONJONS).map(([k, D]) => J.moi.drap['b' + k] ? ligne('', D.nom, 'Gardien vaincu : ' + V.CHEFS[D.chef][0], '<em>Fini</em>') : l(k, D.nom, butDonjon(k))).join('')}</ul>
        ${V.panEpreuves ? '<h3>Épreuves à plusieurs</h3><ul>' + ligne('', 'Hermance, à Valombre', 'Trois épreuves pour 2 à 5 joueurs. Étoiles : ' + V.toutesEtoiles() + ' sur 9.', bout({ suivre: 'pnj:hermance' }, 'M’y guider')) + '</ul>' : ''}<h3>Pierres de mémoire : ${V.pagesLues(J.atlas.trouv).length} sur ${V.CHRONIQUE.length}</h3>${V.pagesLues(J.atlas.trouv).length ? `<div class="pages">${V.pagesLues(J.atlas.trouv).map(n => `<p><b>${n + 1}</b> ${V.CHRONIQUE[n]}</p>`).join('')}</div>` : '<p class="note">Des pierres gravées racontent l’origine du monde. Quand tu arrives sur leur carte, elles murmurent.</p>'}
        ${finis.length ? `<h3>Terminées</h3><ul class="defis">${finis.map(([, r]) => `<li class="ok">${r.nom}, ${lieu(r)}</li>`).join('')}</ul>` : ''}`;
    },
    batir() {
      const v = J.vil; if (!v) return `<p class="note">Fonde ton village sur un terrain plat, à une trentaine de pas au moins de la cité et des autres villages.</p><ul>${ligne(vignette('foyer', 1), 'Foyer', V.BATIMENTS.foyer.desc + cout(V.BATIMENTS.foyer.cout), bout({ pose: 'foyer' }, 'Placer', !assez(V.BATIMENTS.foyer.cout)))}</ul>`;
      const ici = J.moiPos.m === v.m && Math.hypot(J.moiPos.x / V.T - v.x - 1.5, J.moiPos.y / V.T - v.y - 1.5) < V.ZONE + 4;
      return `<div class="age"><b>Terrain</b><small>Les arbres, buissons et rochers s’enlèvent tout seuls là où tu bâtis, et plus rien ne repousse dans ton village. Tu peux aussi faire de la place d’avance.</small>${ici ? `<div class="rang">${bout({ k: 'degager' }, 'Dégager autour de moi', true)}${bout({ sur: { k: 'degager', tout: 1 }, txt: 'Enlever tous les arbres et rochers du village ? Ils ne repousseront pas.' }, 'Dégager tout le village', true)}</div>` : '<small>Reviens dans ton village pour cela.</small>'}</div>
        ${V.panRempart ? V.panRempart(v, ici) : ''}<ul>${Object.entries(V.BATIMENTS).filter(([t]) => t !== 'foyer').map(([t, d]) => ligne(vignette(t, Math.max(v.age, d.age)), d.nom, d.desc + cout(d.cout), d.age > v.age ? `<em>${V.AGES[d.age].nom}</em>` : bout({ pose: t }, 'Placer', !assez(d.cout)))).join('')}</ul>`;
    },
    village() {
      const v = J.vil; if (!v) return '<p class="note">Tu n’as pas encore de village. Fonde le tien depuis l’onglet Bâtir, ou va au Foyer d’un village ouvert pour le rejoindre.</p>';
      const occ = Object.values(v.postes).reduce((a, b) => a + b, 0), a = V.AGES[v.age + 1], n = { length: Object.values(v.nb).reduce((a, b) => a + b, 0) }, nb = t => v.nb[t] || 0;
      return `<div class="tete">${vignette('foyer', v.age)}<div><b>${esc(v.nom)}</b><small>${V.AGES[v.age].nom}</small><small>${v.guilde ? esc(v.guilde.nom) + ', ' + V.FACTIONS[v.guilde.fac].nom : v.gens.length > 1 ? v.gens.length + ' membres' : 'Tu y es seul pour l’instant'}</small></div></div>
        ${a ? `<div class="age"><b>Passer à l’${a.nom[0].toLowerCase() + a.nom.slice(1)}</b><small>${a.batiments ? `${Math.min(a.batiments, n.length - 1)}/${a.batiments} bâtiments. ` : ''}${a.relique ? (J.moi.drap.relique ? 'Tu as la Relique. ' : 'Il faut la Relique de la crypte. ') : ''}</small>${cout(a.cout)}${bout({ k: 'age' }, 'Avancer', !assez(a.cout) || a.batiments && n.length - 1 < a.batiments || a.relique && !J.moi.drap.relique)}</div>` : ''}
        <h3>Villageois : ${v.pop} sur ${v.cap}, ${v.pop - occ} libre${v.pop - occ > 1 ? 's' : ''}</h3>
        <ul>${Object.entries(V.POSTES).map(([p, nom]) => { const t = Object.keys(V.BATIMENTS).find(b => V.BATIMENTS[b].poste === p), max = 2 * nb(t); return ligne(ic(p, 32), nom, max ? `${v.postes[p] || 0} sur ${max} postes` : 'À bâtir : ' + V.BATIMENTS[t].nom.toLowerCase(), max ? `<span class="pm">${bout({ k: 'poste', p, d: -1 }, '−', !v.postes[p])}<b>${v.postes[p] || 0}</b>${bout({ k: 'poste', p, d: 1 }, '+', v.pop === occ)}</span>` : ''); }).join('')}
        ${ligne(ic('main', 32), 'Accueillir un habitant', cout({ vivres: 10 }), bout({ k: 'accueillir' }, 'Accueillir', !assez({ vivres: 10 }) || v.pop >= v.cap))}</ul>
        <h3>Habitants</h3><p class="note">Chacun préfère un métier, et y travaille mieux. Touche un nom pour faire connaissance ou l’emmener avec toi.</p><ul>${v.hab.map(h => ligne(`<img src="${V.vue(V.S.villageois[h.look][1][0])}" width="36" height="44" alt="">`, h.nom + (h.id === J.moi.comp ? ', avec toi' : ''), 'Aime ' + V.METIER_HAB[h.met] + '. ' + (h.id === J.moi.comp ? 'En voyage' : h.p ? V.POSTES[h.p] + (h.p === h.met ? ', à sa place' : '') : 'Sans poste'), bout({ hab: h.id }, 'Voir', true))).join('')}</ul>
        <h3>Réserve du Foyer</h3><p class="note">Commune aux membres, ${V.AGES[v.age].plafond} au plus par ressource. Tes achats y puisent tout seuls${v.dispo.bois < 0 ? '' : ', dans la limite de ta part du jour : encore ' + v.dispo.bois + ' de chaque ressource courante'}. Près du Foyer, touche une ressource pour en prendre 10.</p><p class="reserve">${Object.keys(V.RES).map(r => r === 'savoir' ? `<span>${ic(r, 18)}${Math.floor(v.stock[r] || 0)}</span>` : bout({ k: 'retirer', r }, ic(r, 18) + Math.floor(v.stock[r] || 0), true)).join('')}</p>
        <div class="rang">${bout({ k: 'entrer', f: 1 }, 'Entrer chez toi')}${bout({ k: 'deposer' }, 'Tout déposer')}${bout({ k: 'avVoir' }, 'Petites aventures')}${v.grade >= V.DROITS.gerer ? bout({ k: 'ouvrir' }, v.ouvert ? 'Fermer aux voyageurs' : 'Ouvrir aux voyageurs') : ''}${bout({ sur: { k: 'partir' }, txt: v.gens.length > 1 ? 'Quitter ce village ?' : 'Quitter et raser ce village ? Tout sera perdu.' }, 'Quitter')}</div>`;
    },
    ville() {
      const v = J.vil; if (!v || !v.besoins) return '<p class="note">Fonde un village pour gérer ta ville.</p>'; const m = v.humeur, nm = m >= 75 ? 'Heureux' : m >= 58 ? 'Contents' : m >= 40 ? 'Partagés' : m >= 22 ? 'Mécontents' : 'En colère', pire = Object.entries(v.besoins).sort((a, b) => a[1] - b[1])[0];
      return `<div class="age"><b>Habitants : ${nm}</b>${jauge(m)}<small>${pire[1] < 70 ? V.BESOINS[pire[0]][2] : 'Tout va bien. Les maisons bien servies grandissent.'}</small></div>
        <h3>Ce qu’ils demandent</h3><ul>${Object.entries(V.BESOINS).map(([k, [n]]) => ligne(ic(k, 32), n, jauge(v.besoins[k]))).join('')}</ul>
        <h3>Impôts</h3><p class="note">Ils rapportent de l’or, mais pèsent sur l’humeur.</p><div class="rang">${V.IMPOTS.map((n, i) => bout({ k: 'impot', n: i }, n, i !== v.impot)).join('')}</div>
        <h3>Part des joueurs</h3><p class="note">Ce que chaque membre reçoit dans son coffre personnel, sur les récoltes et les impôts du village. Elle se partage à égalité, sauf pour les Recrues.${v.gens.length < 2 ? ' Tu es seul ici : tout reste dans la réserve.' : ''}</p><div class="rang">${V.PARTS.map(([n], i) => bout({ k: 'part', n: i }, n, i !== v.part)).join('')}</div>
        <h3>Grandir</h3><p class="note">Une maison reliée par une route et servie en eau passe à deux étages. Avec des loisirs, une tour et l’âge des Artisans, elle en gagne un troisième. Des gens heureux viennent s’installer seuls et travaillent mieux.</p>`;
    },
    habitant() {
      const v = J.vil, h = v && v.hab.find(q => q.id === ui.qui); if (!h) return ''; const c = V.CARACTERES[h.car], R = V.COMPAGNONS[h.met], avec = J.moi.comp === h.id, n = V.niveauComp(h.xp), b = Object.entries(v.besoins || {}).sort((a, b) => a[1] - b[1])[0];
      return `<div class="tete"><img src="${V.vue(V.S.villageois[h.look][1][0])}" width="54" height="66" alt=""><div><b>${h.nom}</b><small>${c[0]}</small><small>Aime ${V.METIER_HAB[h.met]}</small></div></div><p>« ${b && b[1] < 45 && h.id % 2 ? V.BESOINS[b[0]][2] : h.p && h.p !== h.met ? 'Je fais de mon mieux, mais je préférerais ' + V.METIER_HAB[h.met] + '.' : c[1][ui.replique % c[1].length]} »</p>
        <h3>En voyage : ${R[0].toLowerCase()}</h3><p class="note">${R[1]} Et si tu tombes, te relève, une fois de temps en temps.</p>${jauge(n < 3 ? (h.xp || 0) % 40 / 40 * 100 : 100)}<p class="note" style="margin-top:6px">Assurance : ${n} sur 3. Elle grandit en t’accompagnant.</p>
        <div class="rang">${avec ? bout({ k: 'compagnon', id: 0 }, 'Laisser rentrer au village') : bout({ k: 'compagnon', id: h.id }, 'Partir ensemble')}${bout({ ouvre: 'village' }, 'Voir le village', true)}</div>`;
    },
    aventures() {
      const a = J.moi.av; if (!a) return ''; const c = a.cours; return (c ? `<div class="age"><b>${c.titre}</b><small>${V.butAventure(c)}</small><div class="rang">${bout({ k: 'avLaisser' }, 'Abandonner', true)}</div></div>` : '<p class="note">De petites demandes à finir en quelques minutes, sans date limite. On peut aussi les lire au Foyer de chaque village.</p>')
        + (c ? '' : `<ul>${a.offres.map((o, n) => ligne('', o.titre, o.txt + `<span class="cout"><span>${ic('or', 16)}${o.or}</span></span>`, bout({ k: 'avPrendre', n }, 'Accepter'))).join('')}</ul><div class="rang">${bout({ k: 'avAutres' }, 'D’autres demandes', true)}</div>`) + `<p class="note" style="margin-top:12px">Aventures réussies : ${a.faits}</p>`;
    },
    guilde() {
      const v = J.vil, m = J.moi, r = V.rangHonneur(m.honneur); if (!v) return `<p class="note">Une guilde naît dans un village. Fonde le tien, ou rejoins celui d’un autre joueur en allant à son Foyer.</p>`;
      const g = v.guilde, moi = v.grade, d = (k, ok) => `<li class="${ok ? 'ok' : ''}">${k}</li>`, jour = Math.floor(Date.now() / 864e5), quand = j => j === jour ? 'Aujourd’hui' : j === jour - 1 ? 'Hier' : 'Il y a ' + (jour - j) + ' jours', VERBE = { pris: 'a pris', mis: 'a déposé', bati: 'a dépensé pour le village' };
      const tete = g ? `<div class="tete"><img class="ban" src="${V.vue(V.banniere(g.c, g.s, g.fac))}" width="51" height="84" alt=""><div><b>${esc(g.nom)}</b><small>Faction ${V.FACTIONS[g.fac].nom}</small><small>${v.gens.length} membre${v.gens.length > 1 ? 's' : ''} sur ${V.PLACES[1]}. Ton grade : ${V.GRADES[moi]}</small></div></div>`
        : `<p class="note">Une guilde donne à ton village un nom, une bannière et ${V.PLACES[1]} places au lieu de ${V.PLACES[0]}.</p><ul class="defis">${d('Titre d’Écuyer (honneur : ' + m.honneur + ' sur ' + V.TITRES[2][1] + ')', r >= 2)}${d('Une faction, choisie auprès des émissaires de Valombre', !!m.faction)}${d('Être Capitaine du village', moi === 4)}</ul>${r >= 2 && m.faction && moi === 4 ? `<div class="rang">${bout({ creer: 1 }, 'Fonder ma guilde')}</div>` : ''}`;
      return tete + (v.dem.length ? `<h3>Demandes</h3><ul>${v.dem.map(n => ligne('', esc(n), 'Veut vous rejoindre', `<span class="pm">${bout({ k: 'admettre', nom: n, oui: 1 }, '✓')}${bout({ k: 'admettre', nom: n, oui: 0 }, '×', true)}</span>`)).join('')}</ul>` : '')
        + `<h3>Membres</h3><ul>${v.gens.map(([n, gr, h, la]) => ligne('', esc(n) + (la ? '' : ' <small style="display:inline">(absent)</small>'), V.GRADES[gr] + ', ' + V.TITRES[h][0], n !== m.nom && moi >= V.DROITS.promouvoir && gr < moi ? bout({ membre: n }, 'Gérer', true) : '')).join('')}</ul>`
        + (g && moi === 4 ? `<div class="rang">${bout({ creer: 1 }, 'Changer la bannière', true)}</div>` : '')
        + `<h3>Journal de la réserve</h3>${v.jrn.length ? `<ul class="jrn">${v.jrn.map(l => `<li><div><b>${esc(l.nom)}</b> ${VERBE[l.a]}<small>${quand(l.j)}</small></div><span class="cout">${Object.entries(l.r).map(([k, n]) => `<span>${ic(k, 16)}${n}</span>`).join('')}</span></li>`).join('')}</ul>` : '<p class="note">Rien pour l’instant. Chaque retrait et chaque dépôt sera inscrit ici, visible de tous.</p>'}
        <h3>Les grades</h3><ul class="jrn">${[['Recrue', 'Discute et dépose à la réserve.'], ['Membre', 'Bâtit au village et prend jusqu’à 40 de chaque ressource par jour.'], ['Vétéran', 'Invite de nouveaux joueurs, et prend jusqu’à 120 par jour.'], ['Officier', 'Gère le village, accepte ou exclut, promeut jusqu’à Vétéran.'], ['Capitaine', 'Nomme les Officiers, choisit la bannière, peut céder sa place. Après 14 jours d’absence, un Officier le remplace.']].map(([a, b]) => `<li><div><b>${a}</b><small>${b}</small></div></li>`).join('')}</ul>`;
    },
    membre() {
      const v = J.vil, q = v && v.gens.find(l => l[0] === ui.qui); if (!q) return ''; const [n, gr] = q, moi = v.grade, a = (k, t, off) => bout({ k, nom: n, ...(k === 'grade' ? { d: off } : {}) }, t);
      return `<div class="tete"><div><b>${esc(n)}</b><small>${V.GRADES[gr]}</small></div></div><div class="rang">${gr < 3 && gr + 1 < moi ? a('grade', 'Promouvoir ' + V.GRADES[gr + 1], 1) : ''}${gr > 0 ? a('grade', 'Rétrograder ' + V.GRADES[gr - 1], -1) : ''}${bout({ sur: { k: 'exclure', nom: n }, txt: 'Exclure ' + n + ' ?' }, 'Exclure', true)}${moi === 4 ? bout({ sur: { k: 'ceder', nom: n }, txt: 'Donner ta place de Capitaine à ' + n + ' ?' }, 'Céder ma place', true) : ''}${bout({ ouvre: 'guilde' }, 'Retour', true)}</div>`;
    },
    creer() {
      const g = J.vil && J.vil.guilde, b = ui.ban; return `${g ? '' : '<form id="fGuilde"><label for="nomG">Nom de la guilde</label><input id="nomG" maxlength="20" autocomplete="off"></form>'}<div class="tete" style="margin-top:12px"><img class="ban" src="${V.vue(V.banniere(b.c, b.s, J.moi.faction))}" width="68" height="112" alt=""><div style="flex:1"><b>Bannière</b><div class="rang">${V.BANNIERES.couleurs.map((c, i) => `<button type="button" class="pastille" data-a='{"ban":"c","n":${i}}' aria-pressed="${i === b.c}" aria-label="Couleur ${i + 1}" style="background:${c}"></button>`).join('')}</div></div></div><div class="rang">${V.BANNIERES.signes.map((n, i) => bout({ ban: 's', n: i }, n, i !== b.s)).join('')}</div><div class="rang">${bout({ guilder: 1 }, g ? 'Garder cette bannière' : 'Fonder la guilde')}</div>`;
    },
    equipe() {
      if (J.net.local) return `<p class="note">Une équipe réunit 2 à ${V.EQUIPE_MAX} joueurs en ligne ou sur le même Wi-Fi : cœurs et position des équipiers à l’écran, discussion privée, et quelqu’un pour te relever quand tu tombes. Hors ligne, tu joues seul : rien ici ne t’est nécessaire.</p>`;
      const eq = J.eq, libres = J.enLigne.filter(q => !eq.some(o => o.id === q.id)), peut = J.vil && J.vil.grade >= V.DROITS.inviter;
      return (eq.length ? `<h3>Mon équipe</h3><ul>${eq.map(q => ligne('', esc(q.nom) + (q.chef ? ' (chef)' : ''), (q.terre ? 'À terre' : V.interieur(q.m) ? 'Dans un donjon' : V.nomCarte(V.surf(q.m) ? q.m : V.jumelle(q.m))) + barreVie(q.pv, q.pvMax), `<span class="deux">${q.m !== J.moiPos.m ? bout({ borne: q.id }, 'Rejoindre', !presBorne()) : ''}${J.chefEq ? bout({ k: 'exclureEq', id: q.id }, '×', true) : ''}</span>`)).join('')}</ul><p class="note">Pour rejoindre un équipier parti loin, place-toi près d’une borne.</p><div class="rang">${bout({ k: 'quitterEq' }, 'Quitter l’équipe', true)}</div>` : `<p class="note">Invite jusqu’à ${V.EQUIPE_MAX - 1} joueurs, dans cette liste ou en touchant quelqu’un à l’écran.</p>`)
        + `<h3>En ligne</h3>${libres.length ? `<ul>${libres.map(q => ligne('', esc(q.nom), V.TITRES[q.titre][0] + (q.fac ? ', ' + V.FACTIONS[q.fac].nom : '') + (q.grp ? ', ' + esc(q.grp) : ''), `<span class="deux">${bout({ fiche: q.id }, 'Voir', true)}${q.eq ? '' : bout({ k: 'inviter', id: q.id }, 'Inviter')}</span>`)).join('')}</ul>` : '<p class="note">Personne d’autre pour le moment.</p>'}`;
    },
    joueur() {
      const q = J.qui.get(ui.qui) || J.enLigne.find(o => o.id === ui.qui); if (!q) return ''; const muet = J.muets.has(q.nom), l = J.enLigne.find(o => o.id === ui.qui), peut = J.vil && J.vil.grade >= V.DROITS.inviter;
      return `<div class="tete"><img src="${V.vue(V.vetir(q)[1][0])}" width="54" height="66" alt=""><div><b>${esc(q.nom)}</b><small>${V.TITRES[q.titre][0]}${q.fac ? ', faction ' + V.FACTIONS[q.fac].nom : ''}</small><small>${q.grp ? esc(q.grp) : 'Sans village'}</small></div></div><div class="rang">${J.eq.some(o => o.id === ui.qui) ? '' : bout({ k: 'inviter', id: ui.qui }, 'Inviter dans l’équipe', !!(l && l.eq))}${peut && !q.grp ? bout({ k: 'inviterVil', id: ui.qui }, J.vil.guilde ? 'Inviter dans la guilde' : 'Inviter au village') : ''}${bout({ muet: q.nom }, muet ? 'Ne plus masquer' : 'Masquer ses messages', true)}</div>`;
    },
    savoirs() { const v = J.vil; if (!v) return '<p class="note">Les savoirs s’étudient dans un village.</p>'; return `<p class="note">L’École rapporte du savoir. Tu en as ${J.avoir('savoir')}.</p><ul>${Object.entries(V.SAVOIRS).map(([k, s]) => ligne(ic('savoir', 32), s.nom, s.desc + (v.savoirs.includes(k) ? '' : cout({ savoir: s.cout })), v.savoirs.includes(k) ? '<em>Acquis</em>' : bout({ k: 'etudier', s: k }, 'Étudier', !assez({ savoir: s.cout })))).join('')}</ul>`; },
    carte() { return `<canvas id="grande" width="768" height="768"></canvas>${(() => { const m = J.moiPos.m, q = V.meteo(m, J.t), t = V.TEMPS[q.k]; return V.surf(m) ? `<p class="note"><b>${t[0]}</b>${t[1] ? '. ' + t[1] : ''}${q.k !== 'clair' ? ` Encore ${Math.max(1, Math.round(q.reste / 60))} min environ.` : ''}</p>` : ''; })()}<p class="note">En jaune, toi. En blanc, les villages. En orange, ton objectif. Sur les bords, les portes : violettes si tu ne connais pas encore la carte voisine.</p>`; },
    ecurie() {
      const m = J.moi, a = m.mon.a; return `<p class="note">Chacune a son allure, comparée à la marche. Celles que tu as déjà t’attendent ici.</p><ul>${Object.entries(V.MONTURES).sort((x, y) => x[1].v - y[1].v).map(([k, q]) => { const o = V.montureOuverte(m, k), s = V.S.montures[k][0][0]; return ligne(`<img src="${V.vue(s)}" width="68" height="56" alt="">`, q.nom, `Va ${String(q.v).replace('.', ',')} fois plus vite` + jauge((q.v - 1) / 1.1 * 100) + (a.includes(k) ? '' : o ? cout(q.cout) : '<br>' + (q.dit || 'Pour la faction ' + V.FACTIONS[q.faction].nom)), a.includes(k) ? m.mon.c === k ? '<em>Avec toi</em>' : bout({ k: 'acheterMonture', t: k }, 'Prendre') : o ? bout({ k: 'acheterMonture', t: k }, 'Choisir', !assez(q.cout)) : ''); }).join('')}</ul>`;
    },
    univers() {
      const m = choix ?? ici(), vu = connue(m), n = V.niveau(m), b = J.atlas.bornes.includes(m), v = vu && village(m), T2 = V.tresors(m), pris = T2.filter((_, i) => J.atlas.tres.includes(m * 2 + i)).length;
      const aller = m === ici() ? '<em>Tu es ici</em>' : !b ? '<em>Borne endormie</em>' : bout({ voyage: m }, 'Voyager', !presBorne());
      return `<div class="tete"><div style="flex:1"><b>${vu ? V.nomCarte(m) : 'Terre inconnue'}</b><small>${vu ? V.BIOMES[V.biome(m)].nom + ', d' : 'D'}anger ${n} sur ${RA}${vu && T2.length ? `, trésors ${pris} sur ${T2.length}` : ''}${v ? ', ' + esc(v.nom) : ''}</small></div>${vu ? aller : ''}</div>
        <canvas id="atlas" width="840" height="840"></canvas><p class="note">${J.atlas.vus.length} carte${J.atlas.vus.length > 1 ? 's' : ''} découverte${J.atlas.vus.length > 1 ? 's' : ''} sur ${V.NB_CARTES}. Touche une case pour la choisir. Le carré bleu marque une borne éveillée : va près d’une borne pour voyager de l’une à l’autre. Les grands cadres sont les quartiers généraux des trois factions, les losanges les territoires disputés, et le point rouge le nid du Corbeau. En bas à gauche d’une case, un carré jaune signale un village dont tu ne connais pas encore l’histoire.</p>`;
    },
    moi() {
      const m = J.moi; const h = V.rangHonneur(m.honneur), s = V.TITRES[h + 1], F = V.FACTIONS[m.faction]; return `<h3>${esc(m.nom)}${J.net.local ? '' : `, ${m.enLigne} en ligne`}</h3>${(() => { const n = V.nivXp(m.xp), a = V.xpPour(n), b = V.xpPour(n + 1), q = V.gainNiveau(n), max = n >= V.NIV_MAX; return `<div class="age"><b>Niveau ${n}</b>${jauge(max ? 100 : Math.max(1, (m.xp - a) / (b - a) * 100))}<small>${max ? 'Tu as atteint le plus haut niveau.' : `Expérience : ${m.xp - a} sur ${b - a}. Au niveau ${n + 1} : ${V.texteNiveau(n + 1).toLowerCase()}.`}</small><span class="car"><span>Dégâts <b>+${q.force} %</b></span><span>Protection <b>+${q.prot}</b></span><span>Cœurs <b>+${q.coeurs}</b></span></span><small>Combats, histoires, donjons, récoltes et constructions font monter de niveau. Un monstre bien plus faible que toi rapporte moins.</small></div>`; })()}<div class="age"><b>${V.TITRES[h][0]}</b>${jauge(s ? (m.honneur - V.TITRES[h][1]) / (s[1] - V.TITRES[h][1]) * 100 : 100)}<small>Honneur : ${m.honneur}${s ? `. Prochain titre : ${s[0]}, à ${s[1]}` : ''}. Histoires, donjons, découvertes, constructions et entraide en rapportent, et il ne baisse jamais.${h < 2 ? ' Le titre d’Écuyer permet de fonder une guilde.' : ''}</small></div><h3>Faction${F ? ' : ' + F.nom : ''}</h3><p class="note">${F ? F.metier + ' Quartier général dans ' + F.lieu + '.' : 'Aucune pour l’instant. Trois émissaires t’attendent au sud de la place de Valombre.'}</p><h3>Savoir-faire</h3><p class="note">Ils montent quand tu t’en sers.</p><ul class="met">${Object.entries(V.METIERS).map(([k, n]) => `<li><b>${n}</b><small>${V.titre(m.met[k])}</small><i style="--p:${m.met[k]}%"></i><span>${m.met[k].toFixed(1).replace('.', ',')}</span></li>`).join('')}</ul>
        <h3>Défis</h3><ul class="defis">${Object.entries(V.DEFIS).map(([k, n]) => `<li class="${m.drap['d_' + k] ? 'ok' : ''}">${n}</li>`).join('')}</ul>`;
    },
    reglages() {
      const d = J.moi.diff ?? 1, solo = J.net.local && !J.net.hote;
      return `<h3>Difficulté</h3><p class="note">Elle ne change que pour toi, quand tu veux. Entre joueurs, tout le monde reste à égalité.</p><div class="rang">${V.DIFFICULTES.map((q, i) => bout({ k: 'difficulte', n: i }, q.nom, i !== d)).join('')}</div><p class="note" style="margin-top:9px">${V.DIFFICULTES[d].desc}</p>
        <h3>Confort</h3><p class="note">Si l’appareil chauffe, coupe les effets.</p><div class="rang">${[['effets', 'Effets', V.effets], ['son', 'Sons', V.sonActif()], ['musique', 'Musique', V.musiqueActive()], ['regle', 'Vibrations', V.reglages.vibre, 'vibre'], ['regle', 'Grands boutons', V.reglages.grands, 'grands'], ['regle', 'Main gauche', V.reglages.gaucher, 'gaucher']].map(([k, n, oui, v]) => `<button type="button" class="regle" data-a="${esc(JSON.stringify({ [k]: v || 1 }))}" aria-pressed="${oui}">${n} : ${oui ? 'oui' : 'non'}</button>`).join('')}${V.toutOuvert && !V.toutOuvert() ? bout({ toutOuvrir: 1 }, 'Afficher tous les menus', true) : ''}</div>
        <h3>Ta partie</h3><div class="rang">${bout({ accueil: 1 }, 'Retour à l’accueil')}${solo ? bout({ recommencer: 1 }, 'Recommencer du début', true) : ''}</div>`;
    },
    objets() {
      // Ce qui changerait si on portait cet objet à la place de l'autre
      const ecart = o => { const a = J.rares.rar.find(q => q.t === o.t && J.rares.porte[q.t] === q.i); if (!a) return ''; const l = Object.keys({ ...o.e, ...a.e }).map(k => [k, (o.e[k] || 0) - (a.e[k] || 0)]).filter(q => q[1]); return l.length ? `<span class="car"><span>À la place du tien :</span>${l.map(([k, d]) => `<span>${NOMS_EFFET[k]} <i class="${d > 0 ? 'mieux' : 'moins'}">${k === 'regen' ? d > 0 ? 'mieux' : 'moins bien' : (d > 0 ? '+' : '−') + Math.abs(d)}</i></span>`).join('')}</span>` : ''; };
      const R = J.rares; J.neufs = false; const porte = o => R.porte[o.t] === o.i, fiche = (o, boutons) => `<li class="rare" style="--c:${V.QUALITES[o.q][1]}">${ic(o.t, 32)}<div><b>${V.nomObjet(o)}</b><small>${V.QUALITES[o.q][0]}, ${V.PORTER[o.t].toLowerCase()}</small><small>${V.texteEffets(o.e).join('<br>')}</small>${porte(o) ? '' : ecart(o)}</div>${boutons}</li>`;
      const sac = R.rar.filter(o => !porte(o)).sort((a, b) => b.q - a.q || b.n - a.n), prix = o => Object.entries(V.recyclage(o)).map(([r, n]) => n + ' ' + V.RES[r].toLowerCase()).join(', ');
      return `<p class="note">Les monstres en laissent parfois, les trésors et les gardiens plus souvent. Plus la carte est dangereuse, plus ils sont forts.</p><h3>Sur toi</h3><ul>${Object.keys(V.PORTER).map(t => { const o = R.rar.find(q => q.t === t && porte(q)); return o ? fiche(o, bout({ k: 'porter', i: o.i }, 'Ôter', true)) : ligne(ic(t, 32), V.PORTER[t], 'Emplacement libre'); }).join('')}</ul>
        <h3>Dans ton sac : ${R.rar.length} sur ${V.SAC_RARE}</h3>${sac.length ? `<ul>${sac.map(o => fiche(o, `<div class="piles">${bout({ k: 'porter', i: o.i }, 'Porter')}${bout(o.q > 2 ? { sur: { k: 'recycler', i: o.i }, txt: 'Vendre ' + V.nomObjet(o) + ' contre ' + prix(o) + ' ?' } : { k: 'recycler', i: o.i }, 'Vendre<br><small>' + prix(o) + '</small>', true)}</div>`)).join('')}</ul>` : '<p class="note">Rien d’autre pour l’instant.</p>'}`;
    },
    talents() {
      const m = J.moi, tal = J.rares.tal; return `<p class="note">Chaque arme ouvre trois choix, à ${V.PALIERS.join(', ')} dans son savoir-faire. Le premier choix est offert, en changer coûte 30 or.</p>` + Object.entries(V.TALENTS).map(([a, [met, ...rangs]]) => { const n = V.placesTalent(m, a), l = tal[a] || []; return `<h3>${V.ARMES[a].nom}, ${Math.floor(m.met[met])} sur 100</h3>${rangs.map((r, i) => `<div class="voies">${r.map(([nom, d], c) => `<button type="button" data-a="${esc(JSON.stringify({ k: 'talent', a, n: i, c }))}" aria-pressed="${l[i] === c}" ${i >= n || i > l.length ? 'disabled' : ''}><b>${nom}</b>${d}${i >= n ? ` <em>À ${V.PALIERS[i]}</em>` : ''}</button>`).join('')}</div>`).join('')}`; }).join('');
    },
    troc() { const c = J.cours || {}, bonus = n => J.moi.faction === 'ambre' ? n + Math.max(1, Math.round(n * .1)) : n, l = V.TROCS.map(([a, b], i) => [a, b, i, bonus(b[0] === 'or' ? V.vente(b[1], c[a[0]] || 0) : b[1])]); return `<p class="note">Le nombre en gras est ce que tu reçois. Vendre beaucoup de la même chose fait baisser son prix ici. Il remonte tout seul, et les autres marchés gardent le leur.</p><ul>${l.map(([a, b, i, n]) => ligne(ic(b[0], 32), `${n} ${V.RES[b[0]].toLowerCase()}${b[0] === 'or' && n < bonus(b[1]) ? ` <span class="manque">au lieu de ${bonus(b[1])}</span>` : ''}`, cout({ [a[0]]: a[1] }), bout({ k: 'troc', i }, 'Échanger', J.avoir(a[0]) < a[1]))).join('')}</ul>`; },
    bat() {
      const b = J.esp.bats.get(ui.sel); if (!b) return ''; const d = V.BATIMENTS[b.t], v = J.villages.get(b.v), mien = v && J.moi.village === v.id;
      let r = `<div class="tete">${vignette(b.t, Math.max(d.age, v ? v.age : 1))}<div><b>${d.nom}</b><small>${v ? esc(v.nom) : ''}</small><small>${d.desc}</small></div></div>`;
      if (b.t === 'foyer' && !mien) r += v.cite ? '<p class="note">Le Foyer de la cité.</p>' : v.ouvert && !J.moi.village ? `<div class="rang">${bout({ k: 'rejoindre', id: v.id }, 'Rejoindre ce village')}</div>` : J.moi.village ? '<p class="note">Tu as déjà ton village.</p>' : `<p class="note">L’entrée se fait sur demande.</p><div class="rang">${bout({ k: 'rejoindre', id: v.id }, 'Demander à entrer')}</div>`;
      if (d.betail && mien) r += `<p class="note">Troupeau : ${b.n || 2} sur 6. Il grandit tout seul quand la réserve a assez de vivres.</p><div class="rang">${bout({ k: 'soigner', id: b.id }, d.betail === 'laine' ? 'Tondre les moutons' : 'Ramasser les œufs')}</div>`;
      if (b.t === 'foyer' && !mien && !v.cite && v.ouvert) r += `<div class="rang">${bout({ k: 'entrer', f: 1 }, 'Visiter la maison', true)}</div>`;
      if (b.t === 'foyer' && v && v.cite) r += `<div class="rang">${bout({ k: 'avVoir' }, 'Petites aventures')}</div>`;
      if (mien && b.t !== 'foyer') r += `<div class="rang">${bout({ pose: b.t, depl: b.id }, 'Déplacer')}${bout({ sur: { k: 'demolir', id: b.id }, txt: 'Démolir ? Tu récupères la moitié des matériaux.' }, 'Démolir')}</div>`; return r;
    },
    nommer() { return '<form id="fNom"><label for="nomV">Nom du village</label><input id="nomV" maxlength="18" autocomplete="off"><button>Fonder</button></form>'; },
    sur() { return `<p>${esc(ui.quest.txt)}</p><div class="rang">${bout(ui.quest.sur, 'Oui')}${bout({ retour: 1 }, 'Non')}</div>`; },
  };
  V.pan = { recette, puces, PAN, ligne, bout, cout, assez, jauge, ic, esc };
  const TITRES = { echange: 'Échange', signal: 'Signalements', tour: 'La tour sans fin', epreuves: 'Les Épreuves', etal: 'L’étal de Mirabelle', meuble: 'Meuble',  ecurie: 'Écurie de Bérengère', troc: 'Marché', bat: 'Bâtiment', nommer: 'Nouveau village', membre: 'Membre', creer: 'Guilde', joueur: 'Joueur', habitant: 'Habitant', aventures: 'Petites aventures', sur: 'Es-tu sûr ?' };
  function dessinerPanneau(force) {
    if ((onglet === 'nommer' || onglet === 'creer') && !force) return; com = ['batir', 'village', 'savoirs'].includes(onglet); const s = (V.aide ? V.aide(onglet) : '') + PAN[onglet](); if (s === dernierHtml && !force) return; dernierHtml = s; const z = $('contenu'), y = z.scrollTop;
    z.innerHTML = s; z.scrollTop = force ? 0 : y; if (onglet === 'carte') carte($('grande'), 0); if (onglet === 'univers') atlas($('atlas')); if (V.apresPanneau) V.apresPanneau(onglet);
  }
  ui.ouvrir = o => { if (!J.moi) return; if (dlg) return; if (o === 'univers') choix = null; onglet = o; V.tenirA(false); V.manche.id = null; if (o === 'equipe' && !J.net.local) J.net.envoyer({ k: 'liste' }); $('panneau').hidden = false; $('titreP').textContent = TITRES[o] || ONGLETS[o]; const G = !TITRES[o] && GROUPES.find(q => q[2].includes(o)); if (G) { dernier = o; if (V.montrerOnglet) V.montrerOnglet(o); }
    $('groupes').hidden = !G; $('onglets').hidden = !G || G[2].filter(visible).length < 2;
    if (G) {
      $('groupes').innerHTML = GROUPES.filter(q => q[2].some(visible)).map(q => `<button type="button" data-o="${q[2].find(k => visible(k) && neuf(k)) || q[2].find(visible)}" aria-pressed="${q === G}" class="${q[2].some(k => visible(k) && neuf(k)) ? 'neuf' : ''}">${ic(q[1], 26)}${q[0]}</button>`).join('');
      $('onglets').innerHTML = G[2].filter(visible).map(k => `<button type="button" data-o="${k}" aria-pressed="${k === o}" class="${neuf(k) ? 'neuf' : ''}">${ONGLETS[k]}</button>`).join('');
    }
    dessinerPanneau(true); V.son('menu'); $('onglets').querySelector('[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); };
  const talentLibre = () => Object.keys(V.TALENTS).some(a => V.placesTalent(J.moi, a) > ((J.rares.tal || {})[a] || []).length);
  ui.habitant = id => { if (dlg) return; ui.qui = id; ui.replique = (ui.replique || 0) + 1; ui.ouvrir('habitant'); };
  ui.joueur = id => { if (ui.occupe()) return; ui.qui = id; ui.ouvrir('joueur'); };
  ui.meuble = c => { const mien = c.q === 'coffre' && J.vil && J.moiPos.m === V.numMaison(J.vil.id); ui.vise = c; if (mien) { J.coffre = null; env({ k: 'coffreVoir' }); } ui.ouvrir('meuble'); if (mien) $('titreP').textContent = 'Mon coffre'; };
  ui.fermer = () => { onglet = null; $('panneau').hidden = true; $('saisie').hidden = true; };
  ui.batiment = b => { const v = J.villages.get(b.v), mien = v && v.id === J.moi.village; if (b.t === 'marche') { env({ k: 'cours' }); return ui.ouvrir('troc'); } if (b.t === 'forge' && !mien) return ui.ouvrir('sac'); if (b.t === 'foyer' && mien) return ui.ouvrir('village'); ui.sel = b.id; ui.ouvrir('bat'); };
  ui.nommer = (x, y) => { ui.site = [x, y]; ui.ouvrir('nommer'); const f = $('fNom'); $('nomV').value = 'Village de ' + J.moi.nom.slice(0, 7); f.onsubmit = e => { e.preventDefault(); env({ k: 'fonder', x, y, nom: $('nomV').value }); J.pose = null; ui.fermer(); ui.maj(); }; };
  $('groupes').onclick = $('onglets').onclick = e => { const b = e.target.closest('button'); if (b) ui.ouvrir(b.dataset.o); };
  ui.ouvert = () => onglet; const redessiner = () => { const z = $('contenu').scrollTop; dessinerPanneau(true); $('contenu').scrollTop = z; };
  $('contenu').onclick = e => {
    if (e.target.id === 'carteG') { V.gestes.carteG(e, e.target.getBoundingClientRect()); return redessiner(); }
    if (e.target.id === 'atlas') { const q = e.target.getBoundingClientRect(), x = Math.floor((e.clientX - q.left) / q.width * NA) - RA, y = Math.floor((e.clientY - q.top) / q.height * NA) - RA; choix = V.carteDe(x, y); if (choix < 0) choix = null; const z = $('contenu').scrollTop; dessinerPanneau(true); $('contenu').scrollTop = z; return; }
    const b = e.target.closest('button[data-a]'); if (!b) return; const a = JSON.parse(b.dataset.a);
    if (a.fait) { V.gestes[a.fait](a); return a.fait === 'terr' ? dessinerPanneau(true) : redessiner(); }
    if (a.suivre !== undefined) { V.suivre(a.suivre); ui.maj(); }
    else if (a.voyage !== undefined) { if (!presBorne()) return ui.info('Approche-toi d’une borne pour voyager.'); ui.fermer(); env({ k: 'voyager', c: a.voyage }); }
    else if (a.creer) { const g = J.vil.guilde; ui.ban = g ? { c: g.c, s: g.s } : { c: 1, s: 0 }; ui.ouvrir('creer'); } else if (a.ouvre) ui.ouvrir(a.ouvre); else if (a.membre) { ui.qui = a.membre; ui.ouvrir('membre'); } else if (a.hab) ui.habitant(a.hab); else if (a.fiche) { ui.qui = a.fiche; ui.ouvrir('joueur'); }
    else if (a.ban) { ui.ban[a.ban] = a.n; const n = $('nomG') && $('nomG').value; dessinerPanneau(true); if (n) $('nomG').value = n; }
    else if (a.guilder) { env({ k: 'guilde', nom: $('nomG') ? $('nomG').value : '', ...ui.ban }); ui.ouvrir('guilde'); }
    else if (a.borne) { if (!presBorne()) return ui.info('Approche-toi d’une borne pour rejoindre ton équipier.'); ui.fermer(); env({ k: 'rejoindreEq', id: a.borne }); }
    else if (a.muet) { J.muets.has(a.muet) ? J.muets.delete(a.muet) : J.muets.add(a.muet); V.ecrire('valombre-muets', [...J.muets].join('\n')); dessinerPanneau(); }
    else if (a.meuble) { J.meuble = a.meuble; J.pose = null; J.horsBloc = null; ui.fermer(); ui.maj(); }
    else if (a.pose) { J.pose = a.pose; J.depl = a.depl || null; J.meuble = null; J.horsBloc = null; ui.fermer(); ui.maj(); } else if (a.sur) { ui.quest = a; ui.avant = onglet; ui.ouvrir('sur'); } else if (a.retour) ui.ouvrir(ui.avant);
    else if (a.effets) { V.effets = !V.effets; V.ecrire('valombre-effets', V.effets ? 'tous' : 'reduits'); dispatchEvent(new Event('resize')); dessinerPanneau(); }
    else if (a.son) { V.basculerSon(); dessinerPanneau(); } else if (a.musique) { V.basculerMusique(); dessinerPanneau(); } else if (a.regle) { V.regler(a.regle); dessinerPanneau(); } else if (a.accueil) quitterVersAccueil(); else if (a.recommencer) { quitterVersAccueil(); ui.recommencer(); } else if (a.toutOuvrir) { V.toutOuvrir(); ui.ouvrir('reglages'); } else if (a.compris) { V.compris(a.compris); dessinerPanneau(true); }
    else if (a.effacerWifi) { quitterVersAccueil(); V.effacerWifi(); accueil(); } else if (a.renvoyer) { J.net.renvoyer(a.renvoyer); ui.ouvrir('equipe'); }
    else { env(a); if (a.f || ['ranger', 'reposer', 'tour', 'epreuve'].includes(a.k)) ui.fermer(); if (onglet === 'sur') { if (a.k === 'recycler') ui.ouvrir('objets'); else if (a.k === 'victoire') ui.ouvrir('guerre'); else ui.fermer(); } if (['compagnon', 'rejoindre', 'inviter', 'inviterVil'].includes(a.k)) ui.fermer(); if (a.k === 'grade') setTimeout(() => onglet === 'membre' && ui.ouvrir('guilde'), 200); }
  };
  $('fermer').onclick = () => ui.fermer(); $('panneau').onclick = e => { if (e.target === $('panneau')) ui.fermer(); };
  V.retour = () => { if (dlg) { ui.suite(); return true; } if (onglet || !$('saisie').hidden) { ui.fermer(); return true; } if (J.horsBloc !== null) { V.modeBloc(null); return true; } if (J.pose || J.meuble) { J.pose = J.meuble = null; ui.maj(); return true; } return false; };

  // ---- Discussion ----
  ui.ecrire = () => { if (dlg || onglet) return; $('saisie').hidden = false; canal(); $('msg').value = ''; $('msg').focus(); };
  $('saisie').onsubmit = e => { e.preventDefault(); const t = $('msg').value.trim(); if (t) J.net.envoyer({ k: 'chat', txt: t, c: J.canal }); $('msg').blur(); $('saisie').hidden = true; }; $('msg').onblur = () => setTimeout(() => { $('saisie').hidden = true; }, 150);
  const canal = () => { const l = canaux(); if (!l.includes(J.canal)) J.canal = ''; $('canal').textContent = CANAUX[J.canal]; $('canal').hidden = l.length < 2; }, canaux = () => ['', ...(J.eq.length ? ['eq'] : []), ...(J.moi.village ? ['vil'] : []), ...(J.moi.faction ? ['fac'] : [])];
  $('canal').onpointerdown = e => { e.preventDefault(); const l = canaux(); J.canal = l[(l.indexOf(J.canal) + 1) % l.length]; canal(); };
  $('bChat').onclick = ui.ecrire; $('bMenu').onclick = () => ui.menu(); $('quete').onclick = () => { if (!dlg) ui.ouvrir('journal'); }; $('mini').onclick = () => ui.ouvrir('carte');

  // ---- Manche et boutons tactiles ----
  const z = $('zone'), M = V.manche, R = 46;
  z.onpointerdown = e => { V.reveillerSon(); if (M.id !== null) return; M.id = e.pointerId; M.x0 = M.dx = e.clientX; M.y0 = M.dy = e.clientY; M.t0 = e.timeStamp; M.loin = false; M.x = M.y = 0; try { z.setPointerCapture(e.pointerId); } catch {} montre(); };
  z.onpointermove = e => { if (e.pointerId !== M.id) return; let x = e.clientX - M.x0, y = e.clientY - M.y0; const d = Math.hypot(x, y); if (d > 10) M.loin = true; if (d > R) { M.x0 += x * (1 - R / d); M.y0 += y * (1 - R / d); x *= R / d; y *= R / d; } M.x = x / R; M.y = y / R; montre(); };
  z.onpointerup = z.onpointercancel = e => { if (e.pointerId === M.id) { if (!M.loin && e.type === 'pointerup' && e.timeStamp - M.t0 < 350) V.toucherJoueur(M.dx, M.dy); M.id = null; M.x = M.y = 0; $('manche').hidden = true; } };
  const montre = () => { const m = $('manche'); m.hidden = false; m.style.transform = `translate(${M.x0 - 58}px,${M.y0 - 58}px)`; m.firstElementChild.style.transform = `translate(${M.x * R}px,${M.y * R}px)`; };
  const A = $('bA'); A.onpointerdown = e => { e.preventDefault(); V.reveillerSon(); try { A.setPointerCapture(e.pointerId); } catch {} if (!ui.suite()) V.tenirA(true); A.classList.add('bas'); }; A.onpointerup = A.onpointercancel = () => { V.tenirA(false); A.classList.remove('bas'); };
  $('bD').onpointerdown = e => { e.preventDefault(); V.esquiver(); }; $('bW').onpointerdown = e => { e.preventDefault(); V.changerArme(); }; $('icD').src = V.url.esquive; $('bM').onpointerdown = e => { e.preventDefault(); V.monter(); }; 
  $('bB').onpointerdown = e => { e.preventDefault(); V.boutonB(); }; $('bC').onpointerdown = e => { e.preventDefault(); V.changerObjet(); };
  addEventListener('contextmenu', e => { if (!e.target.matches('input')) e.preventDefault(); });
})(globalThis.V);
