// Réunit les règles du jeu et le serveur du PC dans un seul fichier, et le signe.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), R = path.join(__dirname, '..'), lire = f => fs.readFileSync(path.join(R, f), 'utf8');
const ordre = [...lire('www/index.html').matchAll(/js\/shared\/([\w-]+)\.js/g)].map(m => m[1]);
const js = Buffer.from('// Valombre, serveur pour PC. Fichier assemblé par outils/moteur.js : ne pas le modifier.\n' + [...ordre.map(f => `www/js/shared/${f}.js`), 'pc/serveur.js'].map(f => `// ${f}\n(function () {\n${lire(f)}\n}).call(globalThis);\n`).join(''));
const g = lire('android/app/build.gradle'), code = +/versionCode (\d+)/.exec(g)[1], nom = /versionName '([^']+)'/.exec(g)[1], sha256 = crypto.createHash('sha256').update(js).digest('hex');
const cle = crypto.createPrivateKey(fs.readFileSync(process.env.CLE_SERVEUR)), signature = crypto.sign(null, Buffer.from(code + ':' + sha256), cle);
if (!crypto.verify(null, Buffer.from(code + ':' + sha256), lire('pc/cle-publique.pem'), signature)) throw new Error('La clé ne correspond pas à pc/cle-publique.pem');
const d = path.resolve(R, process.argv[2]); fs.writeFileSync(path.join(d, 'serveur.js'), js); fs.writeFileSync(path.join(d, 'serveur.json'), JSON.stringify({ code, nom, signature: signature.toString('base64') }, null, 2) + '\n');
console.log(`Moteur du serveur : ${nom} (${code}), ${ordre.length} fichiers de règles, ${(js.length / 1024) | 0} Ko`);
