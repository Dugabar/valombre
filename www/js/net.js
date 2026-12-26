// Deux façons de rejoindre un monde : le serveur en ligne, ou une simulation dans la page. Une troisième est dans wifi.js.
(function (V) {
  // La brume, le guide et l'objectif suivi appartiennent à un monde : chaque monde a les siens. Sans portée, la partie hors ligne.
  V.portee = ''; const place = k => V.portee && /^valombre-(brume|suivi|guide|ouvert|lus)/.test(k) ? k + '@' + V.portee : k;
  const lire = k => { try { return localStorage.getItem(place(k)); } catch { return null; } };
  const ecrire = (k, v) => { try { localStorage.setItem(place(k), v); return true; } catch { return false; } };
  V.lire = lire; V.ecrire = ecrire; const SAUVEGARDE = 'valombre-monde', SECOURS = 'valombre-monde-secours', ABIMEE = 'valombre-monde-abimee';

  V.jeton = function () {   // identifiant secret du joueur en ligne, gardé sur l'appareil
    let j = lire('valombre-jeton'); if (!j) { j = [...crypto.getRandomValues(new Uint8Array(20))].map(b => b.toString(16).padStart(2, '0')).join(''); ecrire('valombre-jeton', j); } return j;
  };
  V.partieLocale = () => !!lire(SAUVEGARDE);
  V.effacer = (...l) => { for (const k of l) try { localStorage.removeItem(k); } catch {} };
  V.effacerPortee = p => { try { for (const k of Object.keys(localStorage)) if (/^valombre-(brume|suivi|guide|ouvert|lus)/.test(k) && (k.split('@')[1] || '') === p) localStorage.removeItem(k); } catch {} };
  /* Recommencer du début garde une copie de la partie, une seule, au cas où. Elle s'échange avec la partie en cours. */
  const AVANT = 'valombre-avant', mienne = k => k === SAUVEGARDE || /^valombre-(brume|suivi|guide|ouvert|lus)/.test(k) && !k.includes('@');
  const relever = () => { const o = {}; for (const k of Object.keys(localStorage)) if (mienne(k)) o[k] = localStorage.getItem(k); return o; };
  V.partieAvant = () => { try { return !!localStorage.getItem(AVANT); } catch { return false; } };
  V.archiverPartie = () => { try { localStorage.removeItem(SECOURS); localStorage.setItem(AVANT, JSON.stringify(relever())); return true; } catch { return false; } };
  V.retrouverPartie = () => {
    let ici, la; try { ici = relever(); la = JSON.parse(localStorage.getItem(AVANT)); if (!la || !la[SAUVEGARDE]) return false; } catch { return false; }
    const poser = o => { for (const k of Object.keys(localStorage)) if (mienne(k)) localStorage.removeItem(k); for (const k in o) if (mienne(k)) localStorage.setItem(k, o[k]); };
    try { localStorage.removeItem(SECOURS); localStorage.removeItem(AVANT); poser(la); if (ici[SAUVEGARDE]) localStorage.setItem(AVANT, JSON.stringify(ici)); return true; }
    catch { try { localStorage.removeItem(AVANT); poser(ici); localStorage.setItem(AVANT, JSON.stringify(la)); } catch {} return false; }
  };
  // Qui et où, pour rappeler ce qu'on s'apprête à effacer
  V.resumePartie = () => { try { const s = JSON.parse(localStorage.getItem(SAUVEGARDE)), p = s.joueurs.local, v = s.villages.find(q => q.id === p.village); return { nom: p.nom, village: v ? v.nom : '', cartes: (p.vus || []).length }; } catch { return null; } };
  V.effacerPartie = () => { V.effacer(SAUVEGARDE, SECOURS); V.effacerPortee(''); };

  V.Local = class {
    constructor(profil, recevoir, cles) {
      if (!cles) V.portee = ''; const { partie, secours, abimee } = this.cles = cles || { partie: SAUVEGARDE, secours: SECOURS, abimee: ABIMEE };
      this.acc = 0; this.save = 0; this.file = []; this.recevoir = recevoir; this.local = true; this.plein = false; this.vu = Date.now();
      const ouvrir = t => { this.monde = new V.Monde(t ? JSON.parse(t) : null, 42); this.j = this.monde.joindre('local', profil, m => this.file.push(JSON.parse(JSON.stringify(m)))); };
      const t = lire(partie); let perdu = false;
      try { ouvrir(t); if (t) ecrire(secours, t); }
      catch (e) {   // sauvegarde illisible : on la garde de côté et on repart de la précédente
        console.error('partie', e); ecrire(abimee, t); this.file = []; perdu = true; try { ouvrir(lire(secours)); } catch { this.file = []; ouvrir(null); }
      }
      this.vider(); if (perdu) recevoir({ k: 'info', txt: 'Ta partie était abîmée. Voici la dernière copie lisible.' });
    }
    vider() { const f = this.file; this.file = []; for (const m of f) this.recevoir(m); }
    envoyer(m) { this.monde.message(this.j, m); }
    tic(dt) { this.acc += dt; while (this.acc >= 1 / 15) { this.acc -= 1 / 15; this.monde.tic(1 / 15); } this.vider(); if ((this.save += dt) > 10) this.sauver(); }
    sauver() {
      this.save = 0; this.vu = Date.now(); const t = JSON.stringify(this.monde.serialiser()); let ok = ecrire(this.cles.partie, t);
      if (!ok) { V.effacer(this.cles.secours); ok = ecrire(this.cles.partie, t); }   // la copie de secours cède sa place
      if (!ok && !this.plein) this.recevoir({ k: 'alerte', txt: 'Impossible de sauvegarder : libère de la place sur ton appareil.' }); this.plein = !ok;
    }
    // Le jeu était resté en arrière-plan : le village a continué sans nous
    reprendre() { const avant = this.vu, snap = this.monde.cliche(this.j); this.vu = Date.now(); if (this.vu - avant < 600000) return; this.monde.rattraper(avant); this.monde.retour(this.j, avant, snap); this.vider(); }
    fermer() { this.sauver(); }
  };

  V.EnLigne = class {
    constructor(url, profil, recevoir, perdu) {
      this.fin = false; this.pret = false; V.portee = 'ligne';
      const ws = this.ws = new WebSocket(url);
      ws.onopen = () => ws.send(JSON.stringify({ k: 'salut', v: V.VERSION, jeton: V.jeton(), nom: profil.nom, look: profil.look }));
      ws.onmessage = e => { const m = JSON.parse(e.data); if (m.k === 'fin') { this.fin = true; perdu(m.txt, true); ws.close(); return; } this.pret = true; recevoir(m); };
      ws.onclose = () => { if (!this.fin) { this.fin = true; perdu(this.pret ? 'Connexion perdue. Nouvel essai…' : 'Le serveur ne répond pas.', false); } };
    }
    envoyer(m) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
    tic() {} sauver() {}
    fermer() { this.fin = true; this.ws.close(); }
  };
})(globalThis.V);
