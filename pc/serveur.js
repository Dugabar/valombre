// Le monde du PC : il tourne sans écran de jeu, et les téléphones du même réseau le trouvent dans « Jouer en Wi-Fi ».
// Il parle comme un appareil qui héberge (Wifi.java et www/js/wifi.js), et à la fenêtre par des lignes de texte :
// « mot<TAB>valeur… » dans les deux sens.
const fs = require('fs'), path = require('path'), net = require('net'), dgram = require('dgram'), os = require('os'), crypto = require('crypto');
const { donnees, recu, valable, fiche } = globalThis.SERVEUR, V = globalThis.V;
const PORT = +process.env.VALOMBRE_PORT || 47115, PLACES = 16, LIGNE = 4096, TAMPON = 65536, FILE_MAX = 6 << 20, MUET = 25000;
const SOURCE = process.env.VALOMBRE_SOURCE || 'https://raw.githubusercontent.com/Dugabar/valombre/main/telechargement/';
const F = { monde: path.join(donnees, 'monde.json'), reglages: path.join(donnees, 'reglages.json'), copies: path.join(donnees, 'copies') };
const dire = (...l) => process.stdout.write(l.map(x => String(x).replace(/[\t\r\n]+/g, ' ')).join('\t') + '\n');
fs.mkdirSync(F.copies, { recursive: true });

// ---- Sauvegarde ----
const ecrire = (f, t) => { const tmp = f + '.tmp', d = fs.openSync(tmp, 'w'); try { fs.writeSync(d, t); fs.fsyncSync(d); } finally { fs.closeSync(d); } fs.renameSync(tmp, f); };
const copies = () => fs.readdirSync(F.copies).filter(n => /^monde-.*\.json$/.test(n)).sort();
const date = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; };
const reglages = { id: crypto.randomBytes(6).toString('hex'), nouveaux: true, bloques: {} };
try { Object.assign(reglages, JSON.parse(fs.readFileSync(F.reglages, 'utf8'))); } catch { /* premier lancement */ }
const garder = () => ecrire(F.reglages, JSON.stringify(reglages)); garder();

let monde, souci = '';
function ouvrir() {
  if (!fs.existsSync(F.monde)) { monde = new V.Monde(null, 42); return; }
  try { monde = new V.Monde(JSON.parse(fs.readFileSync(F.monde, 'utf8')), 42); return; } catch (e) { console.error('monde', e); }
  // Sauvegarde illisible : on la met de côté, et on repart de la copie la plus récente. Jamais d'un monde vide sans le dire.
  const abime = path.join(donnees, 'monde-abime-' + Date.now() + '.json');
  for (const n of copies().reverse()) try { monde = new V.Monde(JSON.parse(fs.readFileSync(path.join(F.copies, n), 'utf8')), 42); fs.renameSync(F.monde, abime); dire('info', 'La sauvegarde était abîmée. Le monde reprend à la copie du ' + n.slice(6, 16) + '.'); return; } catch (e) { console.error(n, e); }
  throw new Error('La sauvegarde du monde est illisible, et aucune copie ne marche. Rien n’a été effacé.');
}
function sauver() {
  try {
    const t = JSON.stringify(monde.serialiser()); ecrire(F.monde, t); souci = '';
    const n = path.join(F.copies, 'monde-' + date() + '.json'); if (!fs.existsSync(n)) { ecrire(n, t); for (const v of copies().slice(0, -7)) fs.unlinkSync(path.join(F.copies, v)); }
  } catch (e) { console.error('sauvegarde', e); souci = 'Impossible de sauvegarder : vérifie la place libre sur le disque.'; }
}
ouvrir();

// ---- Réseau local ----
const nombre = a => a.split('.').reduce((n, x) => n * 256 + +x, 0);
const cartes = () => Object.entries(os.networkInterfaces()).flatMap(([nom, l]) => l.filter(a => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.')).map(a => ({ ...a, nom })));
// Les réseaux virtuels (machines virtuelles, VPN) passent après le vrai Wi-Fi ou le vrai câble
const adresses = () => cartes().map(a => ({ a: a.address, r: /virtual|vethernet|vmware|vbox|docker|wsl|hyper|vpn|tap|tun|tailscale|zerotier/i.test(a.nom) ? 2 : a.address.startsWith('192.168.') ? 0 : 1 })).sort((x, y) => x.r - y.r).map(x => x.a);
const proche = brut => {
  const ip = String(brut || '').replace(/^::ffff:/, ''); if (!net.isIPv4(ip)) return ip === '::1'; const n = nombre(ip);
  return ip.startsWith('127.') || ip.startsWith('10.') || ip.startsWith('192.168.') || ip.startsWith('169.254.') || n >= nombre('172.16.0.0') && n < nombre('172.32.0.0') || cartes().some(c => { const m = nombre(c.netmask); return m >= nombre('255.255.0.0') && Math.floor(n / (2 ** 32 - m)) === Math.floor(nombre(c.address) / (2 ** 32 - m)); });
};

// ---- Joueurs ----
const liens = new Set(); let porte = null, guet = null, arret = false;
const horloge = () => performance.now(), fin = (l, txt) => { envoyer(l, { k: 'fin', txt }); couper(l); };
function envoyer(l, m) {
  if (l.clos || m.k === 's' && l.s.writableLength > TAMPON) return; l.s.write(JSON.stringify(m) + '\n'); if (m.k === 'fin') couper(l); else if (l.s.writableLength > FILE_MAX) l.s.destroy();
}
function couper(l) { if (l.clos) return; l.clos = true; liens.delete(l); l.s.end(); setTimeout(() => l.s.destroy(), 3000).unref(); if (l.p) { const p = l.p; l.p = null; monde.quitter(p); } }
function recu1(l, t) {
  const h = horloge(); l.credit = Math.min(60, l.credit + (h - l.vu) * .04); l.vu = h; if (--l.credit < 0) return; let m; try { m = JSON.parse(t); } catch { return; } if (!m || typeof m !== 'object' || m.k === 'la') return;
  if (l.p) return monde.message(l.p, m);
  if (m.k !== 'salut' || typeof m.jeton !== 'string' || !/^[0-9a-f]{40}$/.test(m.jeton)) return couper(l);
  if (m.v !== V.VERSION) { if (m.v > V.VERSION) chercher(); return fin(l, m.v > V.VERSION ? 'Ton jeu est plus récent que le serveur du PC. Il se met à jour : réessaie dans une minute.' : 'Mets le jeu à jour pour rejoindre le serveur du PC.'); }
  const cle = 'w' + crypto.createHash('sha256').update(m.jeton).digest('hex');
  if (Object.hasOwn(reglages.bloques, cle)) return fin(l, 'Tu as été retiré de ce monde.');
  if (!monde.fiches.has(cle) && !reglages.nouveaux) return fin(l, 'Ce serveur n’accepte pas de nouveau joueur pour l’instant.');
  if (monde.joueurs.size >= PLACES && ![...monde.joueurs.values()].some(p => p.cle === cle)) return fin(l, 'La partie est complète.');
  l.p = monde.joindre(cle, { nom: m.nom, look: m.look }, q => envoyer(l, q)); etat();
}
function accueillir(s) {
  if (!proche(s.remoteAddress) || liens.size >= PLACES + 8) return s.destroy(); s.setNoDelay(true); s.on('error', () => {});
  const h = horloge(), l = { s, p: null, clos: false, credit: 60, vu: h, ne: h }; let reste = Buffer.alloc(0); liens.add(l);
  s.on('data', b => {
    let d = 0, i; while (!l.clos && (i = b.indexOf(10, d)) >= 0) { const t = Buffer.concat([reste, b.subarray(d, i)]); reste = Buffer.alloc(0); d = i + 1; if (t.length > LIGNE) return couper(l); try { recu1(l, t.toString('utf8')); } catch (e) { console.error('message', e); } }
    reste = Buffer.concat([reste, b.subarray(d)]); if (reste.length > LIGNE) couper(l);
  });
  s.on('close', () => { couper(l); etat(); }); envoyer(l, { k: 'monde', id: reglages.id, v: V.VERSION });
}
function ecouter(port) {
  porte = net.createServer(accueillir); porte.on('error', e => { console.error('porte', e.code); if (port && e.code === 'EADDRINUSE') ecouter(0); else if (!arret) { dire('erreur', 'Impossible d’ouvrir le serveur (' + e.code + ').'); quitter(3); } });
  porte.listen(port, '0.0.0.0', () => { guetter(); etat(); });
}
// Répond aux téléphones qui cherchent une partie
function guetter() {
  if (arret) return; const d = guet = dgram.createSocket({ type: 'udp4', reuseAddr: true });
  d.on('message', (b, de) => {
    if (b.toString() !== 'VALOMBRE?' || !proche(de.address)) return; if (Date.now() - cherche > 120000) chercher();
    d.send(`VALOMBRE! ${porte.address().port} ` + JSON.stringify({ id: reglages.id, nom: 'ton PC', n: monde.joueurs.size, max: PLACES, v: V.VERSION }), de.port, de.address, () => {});
  });
  d.on('error', e => { console.error('guet', e.code); try { d.close(); } catch { /* déjà fermé */ } setTimeout(guetter, 5000); }); d.bind(PORT);
}

// ---- Rester à la même version que les téléphones ----
let cherche = 0, prete = null, occupe = false;
async function chercher() {
  if (occupe || prete || arret || SOURCE === 'non') return; occupe = true; cherche = Date.now();
  try {
    const prendre = async n => { const r = await fetch(SOURCE + n, { signal: AbortSignal.timeout(60000), cache: 'no-store' }); if (!r.ok) throw new Error(n + ' ' + r.status); return Buffer.from(await r.arrayBuffer()); };
    const f = JSON.parse(await prendre('serveur.json')); if (!(f.code > fiche.code)) return;
    const js = await prendre('serveur.js?v=' + f.code); if (!valable(f, js)) throw new Error('signature refusée');
    fs.mkdirSync(recu, { recursive: true }); fs.rmSync(path.join(recu, 'serveur.json'), { force: true }); ecrire(path.join(recu, 'serveur.js'), js.toString('utf8')); ecrire(path.join(recu, 'serveur.json'), JSON.stringify(f)); prete = f;
  } catch (e) { console.error('mise à jour', e.message); } finally { occupe = false; etat(); }
}

// ---- La fenêtre ----
let dernier = '';
function etat(tout) {
  if (!monde || !porte || !porte.address()) return; const la = [...monde.joueurs.values()], port = porte.address().port;
  const l = ['etat', 'version=' + fiche.nom, 'adresses=' + adresses().map(a => a + (port === PORT ? '' : ':' + port)).join(' '), 'nouveaux=' + (reglages.nouveaux ? 1 : 0), 'prete=' + (prete ? prete.nom : ''), 'souci=' + souci, 'connus=' + monde.fiches.size,
    ...la.map(p => `j=${p.cle}|1|${p.niv || 1}|${p.nom}`), ...Object.entries(reglages.bloques).map(([c, n]) => `j=${c}|0|0|${n}`)], t = l.join('\t'); if (t !== dernier || tout) { dernier = t; dire(...l); }
}
const ORDRES = {
  etat: () => etat(true), arreter: () => quitter(0),
  nouveaux: n => { reglages.nouveaux = n === '1'; garder(); },
  retirer: c => { for (const l of [...liens]) if (l.p && l.p.cle === c) { reglages.bloques[c] = l.p.nom; garder(); fin(l, 'Tu as été retiré de ce monde.'); } },
  rendre: c => { delete reglages.bloques[c]; garder(); },
  // L'ancien monde est gardé à côté. Un nouvel identifiant fait oublier leur ancienne carte aux téléphones.
  recommencer: () => { for (const l of [...liens]) fin(l, 'Le monde du PC recommence du début.'); sauver(); if (souci) return; fs.renameSync(F.monde, path.join(donnees, `ancien-monde-${date()}-${Date.now()}.json`)); reglages.id = crypto.randomBytes(6).toString('hex'); reglages.bloques = {}; garder(); monde = new V.Monde(null, 42); sauver(); },
};
let entree = ''; process.stdin.setEncoding('utf8');
process.stdin.on('data', t => { entree += t; let i; while ((i = entree.indexOf('\n')) >= 0) { const [k, a] = entree.slice(0, i).trim().split('\t'); entree = entree.slice(i + 1); if (Object.hasOwn(ORDRES, k)) try { ORDRES[k](a); etat(); } catch (e) { console.error(k, e); } } });
process.stdin.on('end', () => quitter(0));   // la fenêtre a disparu : on sauvegarde et on s'arrête

function quitter(code) {
  if (arret) return; arret = true; clearInterval(coeur); for (const l of [...liens]) fin(l, code === 75 ? 'Le serveur du PC se met à jour. Reviens dans quelques secondes.' : 'Le serveur du PC est arrêté. Votre monde est gardé dessus.');
  sauver(); if (porte) porte.close(); if (guet) try { guet.close(); } catch { /* déjà fermé */ } setTimeout(() => process.exit(code), 400);
}
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => quitter(0));
process.on('uncaughtException', e => { console.error('imprévu', e); }); process.stdout.on('error', () => quitter(0));

let avant = horloge(), sauve = Date.now(), seconde = 0;
const coeur = setInterval(() => {
  const h = horloge(), ecart = h - avant, dt = Math.min(.2, ecart / 1000); avant = h; if (ecart > 4000) for (const l of liens) l.vu = l.ne = h;   // le PC sort de veille
  try { if (monde.joueurs.size) monde.tic(dt); else { monde.t += dt; if ((monde.accEco += dt) > 10) { monde.accEco = 0; monde.economie(); } } } catch (e) { console.error('tic', e); }
  if (h - seconde < 1000) return; seconde = h;
  for (const l of [...liens]) if (h - l.vu > MUET || !l.p && h - l.ne > 10000) couper(l);
  if (Date.now() - sauve > 30000) { sauve = Date.now(); sauver(); } if (Date.now() - cherche > 900000) chercher(); if (prete && !monde.joueurs.size) return quitter(75); etat();
}, 1000 / 15);
ecouter(PORT);
