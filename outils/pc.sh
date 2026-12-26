#!/bin/sh
# Prépare le serveur pour PC : le moteur signé, que les logiciels installés viennent chercher, et sur demande le dossier complet pour Windows.
# Usage : CLE_SERVEUR=/chemin/serveur.pem outils/pc.sh [complet]
#   « complet » demande aussi mcs (Mono), ImageMagick, zip et une connexion, et refait telechargement/Serveur-Valombre-PC.zip.
set -e
cd "$(dirname "$0")/.."
[ -f "${CLE_SERVEUR:?Indique la clé qui signe le moteur du serveur}" ]
node outils/moteur.js telechargement
[ "$1" = complet ] || exit 0
NODE=v22.24.0 EMPREINTE=f691be7921d1e32d13307f3ed4ef16958d2ea36b69586c5a51043cbd220ca825
B=pc/build D="$PWD/pc/build/Serveur Valombre"
mkdir -p $B && rm -rf "$D" && mkdir -p "$D/moteur"
[ -f $B/node.exe ] || curl -sfL -o $B/node.exe https://nodejs.org/dist/$NODE/win-x64/node.exe
echo "$EMPREINTE  $B/node.exe" | sha256sum -c --quiet
[ -f $B/licence.txt ] || curl -sfL -o $B/licence.txt https://raw.githubusercontent.com/nodejs/node/$NODE/LICENSE
convert android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png -define icon:auto-resize=256,64,48,32,16 $B/valombre.ico
mcs -nologo -target:winexe -platform:anycpu -optimize+ -win32icon:$B/valombre.ico -r:System.Windows.Forms -r:System.Drawing -out:"$D/Serveur Valombre.exe" pc/Fenetre.cs
cp $B/node.exe pc/demarrage.js pc/cle-publique.pem telechargement/serveur.js telechargement/serveur.json "$D/moteur/"
cp $B/licence.txt "$D/moteur/LICENCE-NODE.txt"
sed 's/$/\r/' pc/LISEZ-MOI.txt > "$D/LISEZ-MOI.txt"
rm -f telechargement/Serveur-Valombre-PC.zip
(cd $B && zip -q -9 -r ../../telechargement/Serveur-Valombre-PC.zip "Serveur Valombre")
ls -l telechargement/Serveur-Valombre-PC.zip
