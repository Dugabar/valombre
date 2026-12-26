// Lance le moteur du serveur : le plus récent des deux, celui livré avec le logiciel ou celui reçu de GitHub.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const donnees = process.env.VALOMBRE_DONNEES || path.join(process.env.LOCALAPPDATA || require('os').homedir(), 'Valombre Serveur');
const CLE = process.env.VALOMBRE_CLE || fs.readFileSync(path.join(__dirname, 'cle-publique.pem'), 'utf8'), recu = path.join(donnees, 'moteur');
fs.mkdirSync(recu, { recursive: true });

/** Un moteur reçu n'est accepté que signé par la clé de Valombre. */
const valable = (f, js) => {
  try { return Number.isInteger(f.code) && crypto.verify(null, Buffer.from(f.code + ':' + crypto.createHash('sha256').update(js).digest('hex')), CLE, Buffer.from(f.signature, 'base64')); } catch { return false; }
};
const lire = d => { try { const f = JSON.parse(fs.readFileSync(path.join(d, 'serveur.json'), 'utf8')), js = fs.readFileSync(path.join(d, 'serveur.js')); return valable(f, js) ? { f, d } : null; } catch { return null; } };

const ici = lire(__dirname), la = lire(recu), l = [la, ici].filter(Boolean).sort((a, b) => b.f.code - a.f.code);
if (!l.length) { console.log('erreur\tIl manque des fichiers. Décompresse de nouveau tout le dossier du serveur.'); process.exit(3); }
globalThis.SERVEUR = { donnees, recu, valable, fiche: l[0].f };
try { require(path.join(l[0].d, 'serveur.js')); }
catch (e) {
  console.error(e); if (l[0] !== la || !ici) { console.log('erreur\t' + String(e.message).replace(/\s+/g, ' ')); process.exit(3); }
  fs.rmSync(recu, { recursive: true, force: true }); process.exit(75);   // le moteur reçu ne démarre pas : on reprend celui du logiciel
}
