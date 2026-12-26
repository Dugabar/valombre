#!/bin/sh
# Prépare une version dans telechargement/. Une fois poussée sur main, les jeux installés la proposent.
# Usage : CLE_VALOMBRE=/chemin/cle.properties CLE_SERVEUR=/chemin/serveur.pem outils/publier.sh "Ce qui change"
set -e
cd "$(dirname "$0")/.."
[ -f "${CLE_VALOMBRE:?Indique le fichier de réglages de la clé}" ]
[ -f "${CLE_SERVEUR:?Indique la clé qui signe le serveur pour PC}" ]
(cd server && node test.js)
outils/pc.sh
node pc/test.js
(cd android && gradle --no-daemon -q ${GRADLE_OPTIONS:-} assembleRelease)
code=$(sed -n 's/.*versionCode \([0-9]*\).*/\1/p' android/app/build.gradle)
nom=$(sed -n "s/.*versionName '\([^']*\)'.*/\1/p" android/app/build.gradle)
mkdir -p telechargement && cp android/app/build/outputs/apk/release/app-release.apk telechargement/Valombre.apk
CODE="$code" NOM="$nom" NOTES="$1" node -e '
const fs = require("fs"), e = process.env, h = require("crypto").createHash("sha256").update(fs.readFileSync("telechargement/Valombre.apk")).digest("hex");
fs.writeFileSync("telechargement/version.json", JSON.stringify({ code: +e.CODE, nom: e.NOM, nouveautes: e.NOTES, sha256: h, apk: `https://raw.githubusercontent.com/Dugabar/valombre/main/telechargement/Valombre.apk?v=${e.CODE}` }, null, 2) + "\n");'
echo "Prêt dans telechargement/ : version $nom ($code)"
