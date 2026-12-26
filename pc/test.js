// Essaie le serveur du PC de bout en bout : recherche, entrée, refus, sauvegarde, reprise, mise à jour signée. Lancer : node pc/test.js
const assert = require('assert'), fs = require('fs'), path = require('path'), os = require('os'), net = require('net'), dgram = require('dgram'), http = require('http'), crypto = require('crypto'), { spawn } = require('child_process');
const D = fs.mkdtempSync(path.join(os.tmpdir(), 'valombre-pc-')), M = path.join(D, 'livre'), donnees = path.join(D, 'donnees'), web = path.join(D, 'web'), PORT = 47990, attendre = ms => new Promise(r => setTimeout(r, ms));
for (const d of [M, web]) fs.mkdirSync(d, { recursive: true });
const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519'), R = path.join(__dirname, '..'), corps = fs.readFileSync(path.join(R, 'telechargement/serveur.js'), 'utf8');
const poser = (d, code, nom, js, cle = privateKey) => { fs.writeFileSync(path.join(d, 'serveur.js'), js); fs.writeFileSync(path.join(d, 'serveur.json'), JSON.stringify({ code, nom, signature: crypto.sign(null, Buffer.from(code + ':' + crypto.createHash('sha256').update(js).digest('hex')), cle).toString('base64') })); };
fs.copyFileSync(path.join(__dirname, 'demarrage.js'), path.join(M, 'demarrage.js')); fs.writeFileSync(path.join(M, 'cle-publique.pem'), publicKey.export({ type: 'spki', format: 'pem' })); poser(M, 10, 'essai', corps);
globalThis.window = undefined; require(path.join(R, 'www/js/shared/data.js')); const VERSION = globalThis.V.VERSION;

const lancer = async (source = 'non') => {
  const p = spawn(process.execPath, [path.join(M, 'demarrage.js')], { env: { ...process.env, VALOMBRE_DONNEES: donnees, VALOMBRE_PORT: PORT, VALOMBRE_SOURCE: source } }), s = { p, lignes: [], etat: {}, fin: new Promise(r => p.on('exit', r)) }; let t = '';
  p.stderr.on('data', d => { s.err = (s.err || '') + d; });
  p.stdout.on('data', d => { t += d; let i; while ((i = t.indexOf('\n')) >= 0) { const m = t.slice(0, i).split('\t'); t = t.slice(i + 1); s.lignes.push(m); if (m[0] === 'etat') s.etat = { j: m.filter(x => x.startsWith('j=')).map(x => x.slice(2).split('|')), ...Object.fromEntries(m.slice(1).filter(x => !x.startsWith('j=')).map(x => x.split('='))) }; } });
  s.dire = x => p.stdin.write(x + '\n'); for (let i = 0; i < 100 && !s.etat.version; i++) await attendre(100); return s;
};
const joueur = (jeton, nom, v = VERSION) => new Promise((ok, non) => {
  const s = net.connect(PORT, '127.0.0.1'), j = { s, recus: [], ferme: false, dire: m => s.write(JSON.stringify(m) + '\n'), de: k => j.recus.filter(m => m.k === k).pop() }; let t = ''; s.setEncoding('utf8'); s.on('error', non); s.on('close', () => { j.ferme = true; });
  s.on('data', d => { t += d; let i; while ((i = t.indexOf('\n')) >= 0) { const m = JSON.parse(t.slice(0, i)); t = t.slice(i + 1); j.recus.push(m); if (m.k === 'monde') { j.dire({ k: 'salut', v, jeton, nom, look: 1 }); setTimeout(() => ok(j), 500); } } });
});
const chercher = () => new Promise(r => { const d = dgram.createSocket('udp4'); d.on('message', b => { d.close(); r(b.toString()); }); d.send('VALOMBRE?', PORT, '127.0.0.1'); setTimeout(() => r(''), 2000).unref(); });

(async () => {
  const A = 'a'.repeat(40), B = 'b'.repeat(40); let s = await lancer(); assert.equal(s.etat.version, 'essai');
  const f = await chercher(); assert(f.startsWith(`VALOMBRE! ${PORT} {`), f); const fi = JSON.parse(f.slice(f.indexOf('{'))); assert.equal(fi.nom, 'ton PC'); assert.equal(fi.v, VERSION); assert.equal(fi.n, 0);

  const a = await joueur(A, 'Léa'), b = await joueur(B, 'Tom'); assert(a.de('init') && a.de('moi') && a.de('s')); assert.equal(s.etat.j.length, 2); assert.equal(s.etat.j[0][3], 'Léa'); assert.equal(JSON.parse((await chercher()).slice(f.indexOf('{'))).n, 2);
  const vieux = await joueur('c'.repeat(40), 'Vieux', VERSION - 1); assert(/à jour/.test(vieux.de('fin').txt)); const neuf = await joueur('c'.repeat(40), 'Neuf', VERSION + 1); assert(/plus récent/.test(neuf.de('fin').txt));
  a.dire({ k: 'chat', txt: 'Bonjour' }); a.s.write('pas du json\n{"k":"chat"}\nnull\n[1]\n'); await attendre(300); assert(!a.ferme);
  const gros = await joueur('d'.repeat(40), 'Gros'); gros.s.write('x'.repeat(9000)); await attendre(300); assert(gros.ferme, 'une ligne trop longue ferme le lien');

  // Retirer, réadmettre, fermer la porte aux nouveaux
  const cb = s.etat.j.find(j => j[3] === 'Tom')[0]; s.dire('retirer\t' + cb); await attendre(400); assert(/retiré/.test(b.de('fin').txt)); assert.equal(s.etat.j.find(j => j[0] === cb)[1], '0'); assert(/retiré/.test((await joueur(B, 'Tom')).de('fin').txt));
  s.dire('rendre\t' + cb); s.dire('nouveaux\t0'); await attendre(300); const b2 = await joueur(B, 'Tom'); assert(b2.de('init')); assert(/nouveau joueur/.test((await joueur('e'.repeat(40), 'Zoé')).de('fin').txt)); s.dire('nouveaux\t1');

  // Arrêt propre, puis reprise : même monde, mêmes joueurs
  s.dire('arreter'); assert.equal(await s.fin, 0); assert(/arrêté/.test(a.de('fin').txt)); const m = JSON.parse(fs.readFileSync(path.join(donnees, 'monde.json'), 'utf8')); assert.equal(Object.keys(m.joueurs).filter(k => k.startsWith('w')).length, 3);
  s = await lancer(); assert.equal(JSON.parse((await chercher()).slice(f.indexOf('{'))).id, fi.id); assert.equal(s.etat.connus, '3');
  s.p.stdin.end(); assert.equal(await s.fin, 0);   // la fenêtre disparaît

  // Sauvegarde abîmée : on reprend la copie du jour, l'autre est gardée
  fs.writeFileSync(path.join(donnees, 'monde.json'), '{abîmé'); s = await lancer(); assert(s.lignes.some(l => l[0] === 'info')); assert(fs.readdirSync(donnees).some(n => n.startsWith('monde-abime'))); assert(+s.etat.connus >= 0);
  const c = await joueur(A, 'Léa'); s.dire('recommencer'); await attendre(800); assert(c.de('fin')); assert.equal(s.etat.connus, '0'); assert(fs.readdirSync(donnees).some(n => n.startsWith('ancien-monde'))); assert.notEqual(JSON.parse((await chercher()).slice(f.indexOf('{'))).id, fi.id); s.dire('arreter'); await s.fin;

  // Mises à jour : une fausse signature est refusée, une vraie attend que tout le monde soit parti
  const h = http.createServer((q, r) => { try { r.end(fs.readFileSync(path.join(web, q.url.split('?')[0]))); } catch { r.writeHead(404).end(); } }).listen(0); await attendre(50); const source = `http://127.0.0.1:${h.address().port}/`;
  poser(web, 11, 'piège', corps, crypto.generateKeyPairSync('ed25519').privateKey); s = await lancer(source); await attendre(2500); assert.equal(s.etat.prete, ''); assert(/signature/.test(s.err)); s.dire('arreter'); await s.fin;
  poser(web, 11, 'suivante', corps.replace("'ton PC'", "'ton PC neuf'")); s = await lancer(source); const d = await joueur(A, 'Léa'); await attendre(2500); assert.equal(s.etat.prete, 'suivante'); assert(!d.ferme); d.s.end(); assert.equal(await s.fin, 75);
  s = await lancer(); assert.equal(s.etat.version, 'suivante'); assert(/PC neuf/.test(await chercher())); s.dire('arreter'); await s.fin;
  poser(path.join(donnees, 'moteur'), 12, 'cassée', 'throw new Error("cassé")'); s = await lancer(); assert.equal(await s.fin, 75); s = await lancer(); assert.equal(s.etat.version, 'essai'); s.dire('arreter'); await s.fin;
  h.close(); fs.rmSync(D, { recursive: true, force: true }); console.log('Serveur du PC : tout passe.'); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
