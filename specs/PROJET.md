# Qui trône ?

## Vision
Jouer entre amis dans la même pièce, sans boîte de jeu : on scanne un QR code et on joue. Le roi classe les autres selon un thème secret, la table devine lequel.

## Principes
- Rien à installer et pas de compte pour rejoindre une partie.
- 3 à 12 joueurs, chacun son écran selon son rôle, ou un seul téléphone pour tous.
- Nom, thèmes et dessins originaux.
- Facile à modifier : pas de compilation, thèmes dans leur propre fichier.

## Décisions
- **Page statique sur GitHub Pages** : gratuit, et chaque envoi sur `main` met le site à jour.
- **Le téléphone de l'hôte fait tourner la partie** : aucun serveur à payer. En contrepartie, sa page doit rester ouverte.
- **Serveurs MQTT publics, messages chiffrés avec le code de la partie** : gratuits, mais sans garantie de disponibilité.
- **Avatar 3D fabriqué sur le téléphone**, gratuit et sans aucune question au joueur : la photo d'origine n'est jamais envoyée. Option IA payante écartée.
- **Couronne** : seulement sur le roi de la manche, puis sur le vainqueur final.
- **Pas de Tauri** : il faudrait installer une application avant de jouer.
- **iakaframe allégé** : commandes adaptées au projet, sans serveur Forgejo et sans le réglage qui supprime les demandes d'autorisation.
