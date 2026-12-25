#!/bin/sh
# Prépare une version : APK signé + version.json, à joindre à une version GitHub nommée v<nom>.
# Usage : CLE_VALOMBRE=/chemin/cle.properties outils/publier.sh "Ce qui change"
set -e
cd "$(dirname "$0")/.."
[ -f "${CLE_VALOMBRE:?Indique le fichier de réglages de la clé}" ]
(cd server && node test.js)
(cd android && gradle --no-daemon -q ${GRADLE_OPTIONS:-} assembleRelease)
code=$(sed -n 's/.*versionCode \([0-9]*\).*/\1/p' android/app/build.gradle)
nom=$(sed -n "s/.*versionName '\([^']*\)'.*/\1/p" android/app/build.gradle)
mkdir -p sortie && cp android/app/build/outputs/apk/release/app-release.apk sortie/Valombre.apk
CODE="$code" NOM="$nom" NOTES="$1" node -e '
const fs = require("fs"), e = process.env, h = require("crypto").createHash("sha256").update(fs.readFileSync("sortie/Valombre.apk")).digest("hex");
fs.writeFileSync("sortie/version.json", JSON.stringify({ code: +e.CODE, nom: e.NOM, nouveautes: e.NOTES, sha256: h, apk: `https://github.com/Dugabar/valombre/releases/download/v${e.NOM}/Valombre.apk` }, null, 2) + "\n");'
echo "Prêt dans sortie/ : version $nom ($code)"
