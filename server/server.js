// Serveur du monde partagé : sert le jeu en HTTP et fait vivre le monde par WebSocket.
//   PORT (8080) et DONNEES (./donnees) se règlent par variables d'environnement.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { WebSocketServer } = require('ws');
const WWW = [path.join(__dirname, '../www'), path.join(__dirname, 'www')].find(d => fs.existsSync(d));
for (const f of ['data', 'world', 'recits', 'donjons', 'contes', 'contes-lieux', 'sim', 'societe', 'vivant', 'objets', 'guerre', 'montures', 'betes', 'mer', 'logis', 'livre', 'saisons', 'tour', 'reflet', 'conquete', 'voies', 'entraide', 'coffre', 'confort', 'cite', 'epreuves', 'boutique', 'equipement', 'variete', 'niveaux', 'domaine','mecanique','partage']) require(path.join(WWW, 'js/shared', f + '.js'));

// MODOS : empreintes sha256 des jetons des modérateurs, séparées par des virgules
const MODOS = new Set((process.env.MODOS || '').split(',').map(s => s.trim()).filter(Boolean));
const PORT = +process.env.PORT || 8080, DOSSIER = process.env.DONNEES || path.join(__dirname, 'donnees');
const FICHIER = path.join(DOSSIER, 'monde.json'), MAX_JOUEURS = +process.env.MAX_JOUEURS || 200, MAX_PAR_IP = +process.env.MAX_PAR_IP || 8;
fs.mkdirSync(DOSSIER, { recursive: true });
// Une sauvegarde illisible doit arrêter le serveur, jamais être remplacée par un monde vide.
const monde = new V.Monde(fs.existsSync(FICHIER) ? JSON.parse(fs.readFileSync(FICHIER, 'utf8')) : null, +process.env.GRAINE || 42);

function sauver() { const tmp = FICHIER + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(monde.serialiser())); fs.renameSync(tmp, FICHIER); }
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.woff2': 'font/woff2', '.png': 'image/png' };
const serveur = http.createServer((req, res) => {
  let u; try { u = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400).end(); return; }
  if (u === '/etat') { res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ joueurs: monde.joueurs.size, villages: [...monde.villages.values()].filter(v => !v.cite).length })); return; }
  if (u.includes('\0')) { res.writeHead(400).end(); return; }
  const f = path.join(WWW, u === '/' ? 'index.html' : path.normalize(u));
  if (!f.startsWith(WWW + path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(f, (e, d) => e ? res.writeHead(404).end('Introuvable') : res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }).end(d));
});

const wss = new WebSocketServer({ server: serveur, path: '/ws', maxPayload: 4096 }), parIp = new Map();
wss.on('connection', (ws, req) => {
  // Derrière un proxy de confiance (PROXY=1), l'adresse réelle est la dernière de x-forwarded-for
  const ip = process.env.PROXY && String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() || req.socket.remoteAddress;
  const n = (parIp.get(ip) || 0) + 1; parIp.set(ip, n);
  let p = null, credit = 60, avant = Date.now(); ws.vivant = true;
  const envoyer = m => { if (ws.readyState !== 1 || m.k === 's' && ws.bufferedAmount > 65536) return; ws.send(JSON.stringify(m)); if (m.k === 'fin') ws.close(); };
  ws.on('close', () => { const r = parIp.get(ip) - 1; r > 0 ? parIp.set(ip, r) : parIp.delete(ip); if (p) monde.quitter(p); });
  ws.on('error', () => ws.terminate());
  ws.on('pong', () => { ws.vivant = true; });
  if (n > MAX_PAR_IP) return envoyer({ k: 'fin', txt: 'Trop de connexions depuis cette adresse.' });
  const delai = setTimeout(() => p || ws.close(), 10000);
  ws.on('message', brut => {
    const t = Date.now(); credit = Math.min(60, credit + (t - avant) * .04); avant = t; if (--credit < 0) return;
    let m; try { m = JSON.parse(brut); } catch { return; }
    try {
      if (p) return monde.message(p, m);
      if (!m || m.k !== 'salut' || typeof m.jeton !== 'string' || m.jeton.length < 24 || m.jeton.length > 80) return ws.close();
      if (m.v !== V.VERSION) return envoyer({ k: 'fin', txt: 'Une nouvelle version du jeu est nécessaire.' });
      if (monde.joueurs.size >= MAX_JOUEURS) return envoyer({ k: 'fin', txt: 'Le royaume est plein, réessaie bientôt.' });
      const cle = crypto.createHash('sha256').update(m.jeton).digest('hex'); if (monde.banni(cle)) return envoyer({ k: 'fin', txt: 'Un modérateur t’a exclu de ce monde pour quelques jours.' });
      clearTimeout(delai);
      p = monde.joindre(cle, m, envoyer); if (MODOS.has(cle)) { p.modo = 1; p.sale = true; }
    } catch (e) { console.error('message', e); }
  });
});

let avant = performance.now(), dernier = Date.now(); const charge = { n: 0, ms: 0, max: 0 };
setInterval(() => {
  const t = performance.now(), dt = Math.min(.2, (t - avant) / 1000); avant = t;
  try { if (monde.joueurs.size) monde.tic(dt); else { monde.t += dt; if ((monde.accEco += dt) > 10) { monde.accEco = 0; monde.economie(); } } } catch (e) { console.error('tic', e); }
  const d = performance.now() - t; charge.n++; charge.ms += d; charge.max = Math.max(charge.max, d);
  if (Date.now() - dernier > 30000) { dernier = Date.now(); try { sauver(); } catch (e) { console.error('sauvegarde', e); } console.log(new Date().toISOString(), 'joueurs', monde.joueurs.size, 'tic moyen', (charge.ms / charge.n).toFixed(2) + ' ms', 'max', charge.max.toFixed(1) + ' ms'); charge.n = charge.ms = charge.max = 0; }
}, 1000 / 15);
setInterval(() => { for (const ws of wss.clients) { if (!ws.vivant) { ws.terminate(); continue; } ws.vivant = false; ws.ping(); } }, 20000);
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { sauver(); process.exit(0); });
serveur.listen(PORT, () => console.log('Valombre écoute sur le port ' + PORT));
