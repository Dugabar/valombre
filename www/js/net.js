// Deux façons de rejoindre un monde : le serveur en ligne, ou une simulation dans la page.
(function (V) {
  const lire = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
  V.lire = lire; V.ecrire = ecrire; const SAUVEGARDE = 'valombre-monde', SECOURS = 'valombre-monde-secours', ABIMEE = 'valombre-monde-abimee';

  V.jeton = function () {   // identifiant secret du joueur en ligne, gardé sur l'appareil
    let j = lire('valombre-jeton'); if (!j) { j = [...crypto.getRandomValues(new Uint8Array(20))].map(b => b.toString(16).padStart(2, '0')).join(''); ecrire('valombre-jeton', j); } return j;
  };
  V.partieLocale = () => !!lire(SAUVEGARDE);
  V.effacerPartie = () => { for (const k of [SAUVEGARDE, SECOURS]) try { localStorage.removeItem(k); } catch {} };

  V.Local = class {
    constructor(profil, recevoir) {
      this.acc = 0; this.save = 0; this.file = []; this.recevoir = recevoir; this.local = true; this.plein = false; this.vu = Date.now();
      const ouvrir = t => { this.monde = new V.Monde(t ? JSON.parse(t) : null, 42); this.j = this.monde.joindre('local', profil, m => this.file.push(JSON.parse(JSON.stringify(m)))); };
      const t = lire(SAUVEGARDE); let perdu = false;
      try { ouvrir(t); if (t) ecrire(SECOURS, t); }
      catch (e) {   // sauvegarde illisible : on la garde de côté et on repart de la précédente
        console.error('partie', e); ecrire(ABIMEE, t); this.file = []; perdu = true; try { ouvrir(lire(SECOURS)); } catch { this.file = []; ouvrir(null); }
      }
      this.vider(); if (perdu) recevoir({ k: 'info', txt: 'Ta partie était abîmée. Voici la dernière copie lisible.' });
    }
    vider() { const f = this.file; this.file = []; for (const m of f) this.recevoir(m); }
    envoyer(m) { this.monde.message(this.j, m); }
    tic(dt) { this.acc += dt; while (this.acc >= 1 / 15) { this.acc -= 1 / 15; this.monde.tic(1 / 15); } this.vider(); if ((this.save += dt) > 10) this.sauver(); }
    sauver() {
      this.save = 0; this.vu = Date.now(); const t = JSON.stringify(this.monde.serialiser()); let ok = ecrire(SAUVEGARDE, t);
      if (!ok) { try { localStorage.removeItem(SECOURS); } catch {} ok = ecrire(SAUVEGARDE, t); }   // la copie de secours cède sa place
      if (!ok && !this.plein) this.recevoir({ k: 'alerte', txt: 'Impossible de sauvegarder : libère de la place sur ton appareil.' }); this.plein = !ok;
    }
    // Le jeu était resté en arrière-plan : le village a continué sans nous
    reprendre() { const avant = this.vu, snap = this.monde.cliche(this.j); this.vu = Date.now(); if (this.vu - avant < 600000) return; this.monde.rattraper(avant); this.monde.retour(this.j, avant, snap); this.vider(); }
    fermer() { this.sauver(); }
  };

  V.EnLigne = class {
    constructor(url, profil, recevoir, perdu) {
      this.fin = false; this.pret = false;
      const ws = this.ws = new WebSocket(url);
      ws.onopen = () => ws.send(JSON.stringify({ k: 'salut', v: V.VERSION, jeton: V.jeton(), nom: profil.nom, look: profil.look }));
      ws.onmessage = e => { const m = JSON.parse(e.data); if (m.k === 'fin') { this.fin = true; perdu(m.txt, true); ws.close(); return; } this.pret = true; recevoir(m); };
      ws.onclose = () => { if (!this.fin) { this.fin = true; perdu(this.pret ? 'Connexion perdue. Nouvel essai…' : 'Le serveur ne répond pas.', !this.pret); } };
    }
    envoyer(m) { if (this.ws.readyState === 1) this.ws.send(JSON.stringify(m)); }
    tic() {} sauver() {}
    fermer() { this.fin = true; this.ws.close(); }
  };
})(globalThis.V);
