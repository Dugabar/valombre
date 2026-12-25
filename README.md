# Valombre

Jeu Android en pixels : aventure à la Zelda, métiers à la Ultima Online, blocs et mines à la Minecraft, villages qui deviennent des villes à la SimCity et passent d'âge en âge.

**[Télécharger la dernière version pour Android](https://github.com/Dugabar/valombre/releases/latest/download/Valombre.apk)**

Ouvre le fichier sur le téléphone et autorise l'installation. Ensuite, le jeu se met à jour tout seul : il télécharge les nouvelles versions publiées ici et propose de les installer.

- `www/` : le jeu, en HTML5 et JavaScript, sans étape de compilation.
- `www/js/shared/` : les règles (`data.js` pour l'équilibrage, `world.js` pour la carte, `sim.js` pour la simulation). Le serveur et le mode hors ligne utilisent les mêmes fichiers.
- `server/` : le serveur du monde partagé (Node 20 ou plus).
- `android/` : l'application Android (Android Studio, ou `gradle assembleRelease`).

## Lancer le serveur

    cd server && npm install && npm start

Puis ouvrir http://localhost:8080. Le monde est sauvegardé toutes les 30 secondes dans `server/donnees/monde.json`.
Vérifier les règles : `npm test`.

En ligne, le mettre derrière un proxy HTTPS (Caddy par exemple), avec `PROXY=1`, puis écrire l'adresse `wss://…/ws` dans `www/js/config.js` et refaire l'APK.

## Publier une version

1. Augmenter `versionCode` et `versionName` dans `android/app/build.gradle`.
2. `CLE_VALOMBRE=/chemin/cle.properties outils/publier.sh "Ce qui change"`
3. Créer la version GitHub `v<nom>` avec `sortie/Valombre.apk` et `sortie/version.json`.

La clé de signature n'est pas dans le dépôt et ne doit jamais y être. Sans elle, l'APK compilé est signé avec une clé locale et ne peut pas remplacer la version officielle.

## Polices

Pixelify Sans et Alegreya Sans, sous licence SIL Open Font 1.1 (`www/fonts/licences/`).

## Pas encore fait

Comptes récupérables sur un autre téléphone, modération de la discussion, échanges directs entre joueurs.
