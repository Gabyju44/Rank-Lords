# Rank Lord

## Vision
Jouer entre amis dans la même pièce, sans boîte de jeu : on scanne un QR code et on joue. Le roi classe les autres selon un thème secret, la table devine lequel.

## Principes
- Rien à installer et pas de compte pour rejoindre une partie.
- 3 à 12 joueurs, chacun sur son propre téléphone, tous reliés, avec un écran selon son rôle.
- Nom, thèmes et dessins originaux.
- Facile à modifier : pas de compilation, thèmes dans leur propre fichier.

## Décisions
- **Page statique sur GitHub Pages** : gratuit, et chaque envoi sur `main` met le site à jour.
- **Le téléphone de l'owner fait tourner la partie** : aucun serveur à payer. En contrepartie, sa page doit rester ouverte.
- **Serveurs MQTT publics, messages chiffrés avec le code de la partie** : gratuits, mais sans garantie de disponibilité.
- **Avatar 3D fabriqué sur le téléphone**, gratuit et sans aucune question au joueur : la photo d'origine n'est jamais envoyée. Option IA payante écartée.
- **Pas de mode un seul téléphone** : retiré à la demande.
- **Téléphone reconnu sans compte** : identifiant secret gardé dans le navigateur. Pas l'adresse IP, partagée par tout le wifi et changeante.
- **Deux boutons Homme / Femme** sous l'avatar terminé : le sculpteur présélectionne ce qu'il a vu sur la photo, le joueur change s'il veut. Femme : jamais de barbe.
- **Ambiance** : à la création du salon, on choisit **un seul** grand thème parmi 11 (10 de 35 questions, et « Créez vos questions »), dont humour noir et +18. Tout le monde voit l'ambiance avant de jouer.
- **QR code lu dans le jeu** : fenêtre par-dessus la page, caméra arrière, image jamais envoyée.
- **Nom** : Rank Lord (avant : King Lord, Qui trône ?). L'adresse garde Rank-Lords.
- **Questions des joueurs** : plus d'ajout libre dans le salon ; un grand thème « Créez vos questions », avec 1 à 5 questions par personne choisies par l'owner.
- **Médailles** 3D or, argent et bronze sur les trois premiers ; à égalité, celui qui était déjà devant le reste.
- **Classement caché** jusqu'à ce que le roi le montre.
- **Style pâte à modeler** pour tous les avatars : mèches et barbes en gros boudins, matière mate un peu irrégulière.
- **Couronne** : seulement sur le roi de la manche, puis sur le vainqueur final.
- **Pas de Tauri** : il faudrait installer une application avant de jouer.
- **iakaframe allégé** : commandes adaptées au projet, sans serveur Forgejo et sans le réglage qui supprime les demandes d'autorisation.
