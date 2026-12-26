// Jouer à plusieurs sur le même Wi-Fi : un appareil héberge le monde, les autres le trouvent et le rejoignent.
// Le transport est fait par l'application Android (Wifi.java) ; ici, qui entre, qui sort et ce qu'on se dit.
(function (V) {
  const J = V.J, app = window.ValombreApp, $ = i => document.getElementById(i), ui = V.ui, { PAN, bout, esc } = V.pan;
  const PLACES = 8, MUET = 25, ATTENTE = 40, TAMPON = 65536, CLES = { partie: 'valombre-wifi', secours: 'valombre-wifi-secours', abimee: 'valombre-wifi-abimee' };
  const hasard = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join(''), s1 = n => n > 1 ? 's' : '';
  const garde = (cle, n) => { let v = V.lire(cle); if (!v) V.ecrire(cle, v = hasard(n)); return v; };
  // Ce que l'application a reçu depuis la dernière fois : [signe, lien, texte]
  const releve = () => { const t = app.wifiLire(); return t ? t.split('\n').map(l => { const i = l.indexOf(' '); return [l[0], +l.slice(1, i), l.slice(i + 1)]; }) : []; };
  const lisible = t => { try { const m = JSON.parse(t); return m && typeof m === 'object' ? m : null; } catch { return null; } };

  // ---- Celui qui héberge : son monde tourne ici, et les autres y entrent ----
  V.Hote = class extends V.Local {
    constructor(profil, recevoir) {
      const adresses = app.wifiHeberger('{}'); if (adresses[0] === '!') throw new Error(adresses);
      V.portee = 'wifi'; super(profil, recevoir, CLES); this.local = false; this.wifi = this.hote = true;
      this.id = garde('valombre-wifi-id', 6); this.adresses = adresses.split(' ').filter(Boolean); this.liens = new Map(); this.renvoyes = new Set(); this.moment = performance.now(); this.annoncer();
    }
    annoncer() { app.wifiFiche(JSON.stringify({ id: this.id, nom: this.j.nom, n: this.monde.joueurs.size, max: PLACES, v: V.VERSION })); }
    vers(l, m) { if (l.clos || m.k === 's' && l.attend > TAMPON) return; l.file.push(JSON.stringify(m)); if (m.k === 'fin') this.couper(l); }
    couper(l) { if (l.clos) return; l.clos = true; this.poster(l); app.wifiFermer(l.id); this.partir(l); }
    partir(l) { this.liens.delete(l.id); l.clos = true; J.invits = J.invits.filter(i => i.lien !== l.id); if (l.p) { const p = l.p; l.p = null; this.monde.quitter(p); this.annoncer(); } }
    poster(l) { if (l.file.length) { const n = app.wifiEnvoyer(l.id, l.file.join('\n')); l.file = []; l.attend = Math.max(0, n); } else if (l.attend) l.attend = Math.max(0, l.attend - 4096); }
    recu(l, t) {
      const h = performance.now(); l.credit = Math.min(60, l.credit + (h - l.vu) * .04); l.vu = h; if (--l.credit < 0) return; const m = lisible(t); if (!m || m.k === 'la') return;
      if (l.p) return this.monde.message(l.p, m);
      if (m.k !== 'salut' || l.salut || typeof m.jeton !== 'string' || !/^[0-9a-f]{40}$/.test(m.jeton)) return this.couper(l);
      if (m.v !== V.VERSION) return this.vers(l, { k: 'fin', txt: 'Vos deux jeux n’ont pas la même version. Mettez-les à jour.' });
      l.salut = m; l.cle = 'w' + m.jeton;
      if (this.monde.fiches.has(l.cle) && !this.renvoyes.has(l.cle)) return this.entrer(l);   // déjà venu : il retrouve son personnage
      l.fin = h + ATTENTE * 1000; this.vers(l, { k: 'attente' }); const nom = V.adoucir(String(m.nom || '').replace(/\s+/g, ' ').trim().slice(0, 16)) || 'Voyageur';
      V.son('quete'); J.invits.push({ t: 'wifi', nom, lien: l.id, fin: J.horloge + ATTENTE }); ui.invitations();
    }
    repondre(id, oui) { const l = this.liens.get(id); if (!l || l.p) return; if (oui) { this.renvoyes.delete(l.cle); this.entrer(l); } else this.vers(l, { k: 'fin', txt: 'L’hôte n’a pas accepté ta demande.' }); }
    entrer(l) {
      if (this.monde.joueurs.size >= PLACES && ![...this.monde.joueurs.values()].some(p => p.cle === l.cle)) return this.vers(l, { k: 'fin', txt: 'La partie est complète.' });
      l.fin = 0; l.p = this.monde.joindre(l.cle, { nom: l.salut.nom, look: l.salut.look }, m => this.vers(l, m)); this.annoncer();
    }
    renvoyer(id) { for (const l of this.liens.values()) if (l.p && l.p.id === id) { this.renvoyes.add(l.cle); return this.vers(l, { k: 'fin', txt: 'L’hôte t’a retiré de la partie.' }); } }
    pomper() {
      const h = performance.now(); if (h - this.moment > 4000) for (const l of this.liens.values()) { l.vu = h; if (l.fin) l.fin = h + ATTENTE * 1000; } this.moment = h;   // on revient d'une pause
      for (const [q, id, t] of releve()) {
        if (q === '+') { const l = { id, p: null, file: [], attend: 0, credit: 60, vu: h, ne: h, fin: 0 }; this.liens.set(id, l); this.vers(l, { k: 'monde', id: this.id, v: V.VERSION }); continue; }
        const l = this.liens.get(id); if (!l) continue;
        if (q === '-') this.partir(l); else if (q === '>') try { this.recu(l, t); } catch (e) { console.error('wifi', e); }
      }
      for (const l of [...this.liens.values()]) if (l.fin && h > l.fin) this.repondre(l.id, 0); else if (h - l.vu > MUET * 1000 || !l.salut && h - l.ne > 10000) this.couper(l);
    }
    tic(dt) { this.pomper(); super.tic(dt); for (const l of this.liens.values()) this.poster(l); }
    fermer() { for (const l of [...this.liens.values()]) this.vers(l, { k: 'fin', txt: 'L’hôte a arrêté la partie. Votre monde est gardé sur son appareil.' }); super.fermer(); app.wifiArreter(); }
  };

  // ---- Celui qui rejoint ----
  V.Invite = class {
    constructor(adresse, profil, recevoir, perdu) {
      Object.assign(this, { profil, recevoir, perdu, wifi: true, fin: false, pret: false, pause: false, vu: performance.now(), dit: 0 }); app.wifiRejoindre(adresse); this.h = setInterval(() => this.pomper(), 50);
    }
    pomper() {
      if (this.fin) return; const h = performance.now(); if (h - this.dit > 5000) { if (h - this.dit > 15000) this.vu = h; this.dit = h; if (this.relie) this.envoyer({ k: 'la' }); }
      for (const [q, , t] of releve()) { if (this.fin) return; if (q === 'o') this.relie = true; else if (q === '-') return this.lacher('Connexion perdue. Nouvel essai…', 'La partie ne répond pas. Vérifie que vous êtes sur le même Wi-Fi.'); else if (q === '>') { this.vu = h; const m = lisible(t); if (m) this.lire(m); } }
      if (!this.pause && h - this.vu > (this.demande ? ATTENTE + 10 : 15) * 1000) this.lacher('Connexion perdue. Nouvel essai…', 'La partie ne répond pas.');
    }
    lire(m) {
      if (m.k === 'monde') { const id = String(m.id).replace(/[^0-9a-f]/g, '').slice(0, 12); V.portee = 'w' + id; return this.envoyer({ k: 'salut', v: V.VERSION, jeton: garde('valombre-jeton-w' + id, 20), nom: this.profil.nom, look: this.profil.look }); }
      if (m.k === 'attente') { this.demande = true; $('erreur').textContent = 'Demande envoyée. L’hôte doit t’accepter…'; return; }
      if (m.k === 'pause') { this.pause = !m.fini; $('attente').hidden = m.fini || !this.pret; return; }
      if (m.k === 'fin') { const p = this.perdu; this.fermer(); return p(String(m.txt), true); }
      if (!this.pret) this.demande = false; this.pret = true; this.recevoir(m);
    }
    lacher(encours, jamais) { const p = this.perdu, t = this.pret ? encours : jamais; this.fermer(); p(t, false); }
    envoyer(m) { if (!this.fin) app.wifiEnvoyer(0, JSON.stringify(m)); }
    tic() { this.pomper(); } sauver() {}
    fermer() { if (this.fin) return; this.fin = true; clearInterval(this.h); $('attente').hidden = true; app.wifiArreter(); }
  };
  $('attenteNon').onclick = () => ui.accueillir();

  // ---- Accueil ----
  if (app && app.wifiLire) {
    const parties = new Map(); let ouvert = false, n = 0; $('jouerWifi').hidden = false;
    const dessiner = () => {
      const l = [...parties.values()].filter(p => performance.now() - p.vu < 9000);
      $('parties').innerHTML = l.map(p => `<button type="button" class="partie" data-p="${esc(p.adr)}" ${p.v !== V.VERSION || p.n >= p.max ? 'disabled' : ''}><b>Partie de ${esc(p.nom)}</b><small>${p.v !== V.VERSION ? 'Autre version du jeu : mettez-vous à jour' : p.n + ' joueur' + s1(p.n) + ' sur ' + p.max + (p.n >= p.max ? ', complète' : '')}</small></button>`).join('') || `<p class="note">${n < 3 ? 'Recherche sur le Wi-Fi…' : 'Aucune partie trouvée. L’autre appareil doit avoir touché « Héberger une partie » et garder le jeu ouvert.'}</p>`;
    };
    setInterval(() => {
      if (!ouvert || J.net || !J.titre || document.hidden) return; if (n++ % 6 === 0) app.wifiChercher();
      for (const [q, , t] of releve()) { if (q !== 'p') continue; const i = t.indexOf(' '), f = lisible(t.slice(i + 1)); if (f && f.id) parties.set(String(f.id), { adr: t.slice(0, i), nom: String(f.nom).slice(0, 16), n: +f.n || 0, max: +f.max || PLACES, v: f.v, vu: performance.now() }); } dessiner();
    }, 500);
    $('jouerWifi').onclick = () => { ouvert = !ouvert; n = 0; $('wifi').hidden = !ouvert; $('jouerWifi').setAttribute('aria-expanded', ouvert); $('heberger').textContent = V.lire(CLES.partie) ? 'Reprendre notre partie Wi-Fi' : 'Héberger une partie'; dessiner(); };
    $('heberger').onclick = () => ui.lancer(() => { try { J.net = new V.Hote(ui.profil(), V.recevoir); } catch (e) { console.error('wifi', e); app.wifiArreter(); $('erreur').textContent = 'Impossible d’ouvrir la partie. Vérifie que le Wi-Fi est allumé.'; return; } ui.info('Ta partie est ouverte. Les autres peuvent la rejoindre.', true); });
    const rejoindre = adr => ui.lancer(() => ui.connecter((...a) => new V.Invite(adr, ...a)));
    $('parties').onclick = e => { const b = e.target.closest('button'); if (b) rejoindre(b.dataset.p); };
    $('fWifi').onsubmit = e => { e.preventDefault(); const a = $('adrWifi').value.trim().replace(',', '.'); if (/^\d{1,3}(\.\d{1,3}){3}(:\d{1,5})?$/.test(a)) rejoindre(a); else $('erreur').textContent = 'L’adresse ressemble à 192.168.1.20.'; };
  }

  // ---- En jeu ----
  const equipe = PAN.equipe; PAN.equipe = () => {
    const h = J.net; if (!h || !h.hote) return equipe(); const l = [...h.liens.values()].filter(q => q.p);
    return `<div class="age"><b>Ta partie en Wi-Fi est ouverte</b><small>${h.adresses.length ? 'Les autres la trouvent depuis l’accueil, avec « Jouer en Wi-Fi ». Sinon, ils peuvent écrire cette adresse : ' + esc(h.adresses[0]) + '.' : 'Aucun Wi-Fi trouvé. Connecte cet appareil, puis héberge de nouveau.'}</small><small>Elle se met en pause quand tu quittes le jeu, et reprend à ton retour.</small></div>${l.length ? `<ul>${l.map(q => `<li><div><b>${esc(q.p.nom)}</b></div>${bout({ sur: { renvoyer: q.p.id }, txt: 'Retirer ' + q.p.nom + ' de la partie ? Il devra te redemander pour revenir.' }, 'Retirer', true)}</li>`).join('')}</ul>` : ''}` + equipe();
  };
  const reglages = PAN.reglages; PAN.reglages = () => reglages() + (J.net && J.net.hote ? `<div class="rang">${bout({ sur: { effacerWifi: 1 }, txt: 'Effacer le monde Wi-Fi, avec les personnages de tout le monde ? C’est définitif. Ta partie hors ligne n’est pas touchée.' }, 'Effacer le monde Wi-Fi')}</div>` : '');
  V.effacerWifi = () => { V.effacer(CLES.partie, CLES.secours, 'valombre-wifi-id'); V.effacerPortee('wifi'); };
})(globalThis.V);
