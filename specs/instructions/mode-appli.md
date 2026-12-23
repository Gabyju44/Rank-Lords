# Icône et plein écran

État : fait. Reste à vérifier sur de vrais téléphones.

## Problème
Retrouver le jeu demande de garder un lien, et la barre du navigateur prend de la place.

## Décision
Rendre la page installable (PWA). Tauri est écarté : il obligerait chaque joueur à installer une application avant de jouer.

- Icône : notre couronne 3D et « RANK LORD », dans le style du jeu. Pas de reprise du logo d'un jeu du commerce.
- Un simple lien sur l'accueil et en fin de partie, caché si le jeu est déjà installé.
- Pas de cache hors ligne : l'appli installée affiche toujours la dernière version.

## Périmètre
- Inclus : manifeste, icônes, plein écran, invitation à installer, aide pour iPhone.
- Exclu : App Store, Play Store, jeu en ligne sans connexion.

## Étapes
1. Dessiner l'icône retenue aux tailles utiles.
2. Ajouter le manifeste et les balises pour iPhone.
3. Ajouter l'invitation, masquée si le jeu est déjà installé.

## Critères
- [ ] Le QR code et le lien ouvrent toujours le jeu directement, sans étape en plus.
- [ ] L'icône installée ouvre le jeu en plein écran sur un iPhone et un Android.
- [ ] Une mise à jour du site apparaît aussi dans la version installée.
- [x] `npm test` passe
