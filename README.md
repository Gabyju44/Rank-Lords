# Qui trône ?

Jeu d'ambiance pour 3 à 12 joueurs dans la même pièce, chacun sur son téléphone.
Le roi classe les autres selon un thème secret, la table devine lequel.

**Jouer : https://gabyju44.github.io/Rank-Lords/**

## Modifier le jeu

- **Les thèmes** : ouvre [`themes.js`](themes.js), touche le crayon, change les lignes, puis « Commit changes ».
- **Le reste** (règles, écrans, couleurs) : `index.html`.

Le site se met à jour tout seul après chaque modification de la branche `main`.

`qrcode.js` : QR Code Generator, (c) Kazuhiko Arase, licence MIT.
`jsqr.js` : [jsQR](https://github.com/cozmo/jsQR), licence Apache 2.0.
`avatar/lib/` : [three.js](https://threejs.org), licence MIT, et [MediaPipe](https://github.com/google-ai-edge/mediapipe) avec ses modèles, (c) Google, licence Apache 2.0, et [face-api](https://github.com/vladmandic/face-api) (`genre.mjs`, `age_gender_model*`), licence MIT, avec TensorFlow.js, licence Apache 2.0.

## Avatars

Une photo devient un personnage 3D, directement sur le téléphone : elle n'est envoyée nulle part. Le premier avatar télécharge environ 17 Mo. Le téléphone retient ensuite le prénom et l'avatar, sans compte.

## Suivre le projet

Dans Claude Code : `/iaka-brief` (où on en est), `/iaka-cadre` (préparer une idée), `/iaka-qualite` (vérifier), `/iaka-etat` (noter où on s'arrête), `/iaka-recap` (résumer la séance).
Ces commandes s'appuient sur [iakaframe](https://github.com/iakasju/iakaframe), licence MIT.
