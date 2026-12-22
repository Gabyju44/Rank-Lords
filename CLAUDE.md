# Qui trône ?

Page statique sans build, servie par GitHub Pages depuis `main` à la racine. Tout push sur `main` met le site en ligne.

- `themes.js` : les paquets de thèmes (`PACKS`). `index.html` : styles, règles, réseau, écrans. `qrcode.js` : bibliothèque tierce, ne pas modifier.
- Le téléphone de l'hôte fait autorité : `act()` valide toutes les actions, `pub()` est l'état public, `priv()` ce que seul le roi voit. Ne jamais mettre le thème secret dans `pub()` avant la révélation.
- Les joueurs passent par un serveur MQTT public (`BROKERS`), messages chiffrés avec le code de la partie. Si le format des messages change, changer aussi `quitrone/v2`.
- Dans un cadre (aperçu Claude), seul le mode « un seul téléphone » est proposé.
- Noms, thèmes et dessins sont originaux : ne pas reprendre ceux d'un jeu du commerce.
- Avant de pousser : `npm i` puis `npm test`.
