# Icône et plein écran

État : maquette faite, en attente de validation.

## Problème
Retrouver le jeu demande de garder un lien, et la barre du navigateur prend de la place.

## Décision
Rendre la page installable (PWA). Tauri est écarté : il obligerait chaque joueur à installer une application avant de jouer.

À trancher :
- l'icône : roi, couronne ou podium (couronne conseillée) ;
- l'invitation à installer : sur l'accueil ou à la fin d'une partie (fin de partie conseillée).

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
- [ ] `npm test` passe
