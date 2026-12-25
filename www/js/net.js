// Deux façons de rejoindre un monde : le serveur en ligne, ou une simulation dans la page.
(function (V) {
  const lire = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } };
  V.lire = lire; V.ecrire = ecrire; const SAUVEGARDE = 'valombre-monde';

  V.jeton = function () {   // identifiant secret du joueur en ligne, gardé sur l'appareil
    let j = lire('valombre-jeton'); if (!j) { j = [...crypto.getRandomValues(new Uint8Array(20))].map(b => b.toString(16).padStart(2, '0')).join(''); ecrire('valombre-jeton', j); } return j;
  };
  V.partieLocale = () => !!lire(SAUVEGARDE);
  V.effacerPartie = () => { try { localStorage.removeItem(SAUVEGARDE); } catch {} };

  V.Local = class {
    constructor(profil, recevoir) {
      let s = null; try { s = JSON.parse(lire(SAUVEGARDE)); } catch {}
      this.monde = new V.Monde(s, 42); this.acc = 0; this.save = 0; this.file = []; this.recevoir = recevoir; this.local = true;
      this.j = this.monde.joindre('local', profil, m => this.file.push(JSON.parse(JSON.stringify(m)))); this.vider();
    }
    vider() { const f = this.file; this.file = []; for (const m of f) this.recevoir(m); }
    envoyer(m) { this.monde.message(this.j, m); }
    tic(dt) { this.acc += dt; while (this.acc >= 1 / 15) { this.acc -= 1 / 15; this.monde.tic(1 / 15); } this.vider(); if ((this.save += dt) > 10) this.sauver(); }
    sauver() { this.save = 0; ecrire(SAUVEGARDE, JSON.stringify(this.monde.serialiser())); }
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
