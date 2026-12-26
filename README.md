# Valombre

Jeu Android en pixels : aventure à la Zelda, métiers à la Ultima Online, blocs et mines à la Minecraft, villages qui deviennent des villes à la SimCity et passent d'âge en âge.

**[Télécharger la dernière version pour Android](https://github.com/Dugabar/valombre/raw/main/telechargement/Valombre.apk)**

Ouvre le fichier sur le téléphone et autorise l'installation. Ensuite, le jeu se met à jour tout seul : il télécharge les nouvelles versions publiées ici et propose de les installer. L'écran d'accueil montre la version installée, la dernière version disponible et un bouton pour l'installer tout de suite.

L'univers compte 441 cartes de 256 cases de côté, chacune avec son sous-sol, reliées par des portes. Elles sont recréées à partir d'une graine : seules les cartes utiles sont en mémoire, et seuls les changements des joueurs sont sauvegardés.

- `www/` : le jeu, en HTML5 et JavaScript, sans étape de compilation.
- `www/js/shared/` : les règles (`data.js` pour l'équilibrage, `world.js` pour la carte, `sim.js` pour la simulation). Le serveur et le mode hors ligne utilisent les mêmes fichiers.
- `server/` : le serveur du monde partagé (Node 20 ou plus).
- `android/` : l'application Android (Android Studio, ou `gradle assembleRelease`).

## Jouer en Wi-Fi

Sans serveur : dans l'application, un appareil touche « Jouer en Wi-Fi », puis « Héberger une partie ». Son monde tourne dans sa page (`V.Hote`, `www/js/wifi.js`) et les autres le rejoignent (`V.Invite`). `Wifi.java` transporte des lignes JSON en TCP sur le port 47115, et répond en UDP, sur le même port, à ceux qui cherchent une partie. Seuls les appareils du réseau local sont acceptés, et l'hôte confirme chaque nouveau venu.

## Serveur pour PC

**[Télécharger le serveur pour Windows](https://github.com/Dugabar/valombre/raw/main/telechargement/Serveur-Valombre-PC.zip)**

Extraire tout le dossier, ouvrir « Serveur Valombre », puis autoriser Node.js sur le réseau quand Windows le demande. Les appareils du même Wi-Fi le trouvent dans « Jouer en Wi-Fi », sous le nom « Partie de ton PC ». Le monde reste ouvert tant que la fenêtre l'est, et il est gardé dans `%LOCALAPPDATA%\Valombre Serveur`.

- `pc/Fenetre.cs` : la fenêtre (.NET Framework 4), qui lance le moteur et lui parle par des lignes de texte.
- `pc/serveur.js` : le moteur, avec les mêmes règles que le jeu et le même langage que `Wifi.java`. `outils/moteur.js` l'assemble et le signe.
- `pc/demarrage.js` : choisit le moteur le plus récent. Le serveur prend sur GitHub la version du jeu qui vient de sortir, vérifie sa signature et l'installe quand plus personne ne joue.
- `outils/pc.sh complet` refait le dossier pour Windows ; `node pc/test.js` vérifie le tout.

## Lancer le serveur en ligne

    cd server && npm install && npm start

Puis ouvrir http://localhost:8080. Le monde est sauvegardé toutes les 30 secondes dans `server/donnees/monde.json`.
Vérifier les règles : `npm test`.

En ligne, le mettre derrière un proxy HTTPS (Caddy par exemple), avec `PROXY=1`, puis écrire l'adresse `wss://…/ws` dans `www/js/config.js` et refaire l'APK.

Modérateurs : `MODOS` reçoit les empreintes sha256 de leurs codes de récupération (en minuscules, sans tirets), séparées par des virgules. Les signalements s'ouvrent ensuite dans Menu, Moi.

## Publier une version

1. Augmenter `versionCode` et `versionName` dans `android/app/build.gradle`, et `NOM_VERSION` dans `www/js/shared/data.js`.
2. `CLE_VALOMBRE=/chemin/cle.properties CLE_SERVEUR=/chemin/serveur.pem outils/publier.sh "Ce qui change"`
3. Pousser `telechargement/` sur `main` : les jeux installés la trouveront.

La clé de signature n'est pas dans le dépôt et ne doit jamais y être. Sans elle, l'APK compilé est signé avec une clé locale et ne peut pas remplacer la version officielle.

## Polices

Pixelify Sans et Alegreya Sans, sous licence SIL Open Font 1.1 (`www/fonts/licences/`).

## Pas encore fait

Comptes récupérables sur un autre téléphone, modération de la discussion, échanges directs entre joueurs.
