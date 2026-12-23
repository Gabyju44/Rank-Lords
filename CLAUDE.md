# Rank Lord

Page statique sans build, servie par GitHub Pages depuis `main` à la racine. Tout push sur `main` met le site en ligne.

- `themes.js` : les grands thèmes (`PACKS` : `n` nom, `d` description, `t` liste). Celui qui crée le salon choisit l'ambiance (`ambiances()`), son choix est gardé dans `qt-me`. `index.html` : styles, règles, réseau, écrans. `qrcode.js` (dessine), `jsqr.js` (lit) et `avatar/lib/` : bibliothèques tierces, ne pas modifier.
- `avatar/analyse.js` mesure le visage sur la photo, `avatar/buste.js` sculpte le personnage 3D (réglages dans `DEF`). Chargés seulement quand on crée un avatar. Aucune question n'est posée au joueur, et la photo ne quitte jamais son téléphone.
- `icones/` et `manifest.webmanifest` : version installable, nommée « Rank Lord ». Icônes refabriquées par `node tools/icones.js`.
- Vocabulaire : l'**owner** a créé le salon et règle la partie ; le **roi** est celui qui choisit le thème de la manche. Ne pas mélanger.
- Un seul grand thème par partie (`set.packs` n'a qu'un élément). Le classement en cours reste dans `priv()` du roi : `pub()` ne donne que le nombre de joueurs placés, jusqu'au clic « Montrer le classement aux joueurs ».
- Médailles or, argent, bronze : `classe()` range tout le monde sans ex æquo (`g.rang`), `medaille()` affiche, images faites par `node tools/medaille.js`. Seulement en « Chacun pour soi ».
- Grand thème « Créez vos questions » (`PACKS.perso`) : phase `write` avant la première manche, chacun écrit `set.nq` questions, gardées dans `g.ecrits` et jamais dans `pub()`. Jamais complétées par un autre paquet.
- L'avatar se crée et se modifie seulement sur l'accueil, pas dans le salon.
- iPhone : icône `apple-touch-icon.png`, sans transparence. Changer le nom du fichier si l'image change, iOS garde l'ancienne.
- `avatars/` : personnages de départ et couronne, refabriqués par `node tools/avatars.js`. À relancer si `buste.js` change, car la couronne et les bustes partagent le même cadrage.
- La couronne va au roi de la manche et à lui seul (`estRoi`), puis au vainqueur final.
- Le téléphone de l'owner fait autorité : `act()` valide toutes les actions, `pub()` est l'état public, `priv()` ce que seul le roi voit. Ne jamais mettre le thème secret dans `pub()` avant la révélation.
- Les joueurs passent par un serveur MQTT public (`BROKERS`), messages chiffrés avec le code de la partie. Si le format des messages change, changer aussi `kinglord/v4` (ancien nom du jeu, jamais affiché).
- Chacun joue sur son propre téléphone : pas de mode « un seul téléphone ». Dans un cadre (aperçu Claude), on renvoie vers le site.
- Un téléphone est reconnu par `qt-me` dans `localStorage` (identifiant secret, prénom, avatar, mesures du visage, jamais la photo). Reconnu, il entre directement en ouvrant le lien d'une partie. Ne pas casser ce format : les joueurs perdraient leur avatar.
- `buste.js` (version argile) : chaque partie est un volume de pâte (`Pate`, champ de distance sur grille) fondu avec `plus` / creusé avec `moins`, puis transformé en surface. Style voulu : figurine en **pâte à modeler** mignonne et simple, comme l'image de référence de la personne. Les coiffures sont **dessinées une par une** dans `coiffure()`, jamais des mèches au hasard. `traits()` ramène les écarts mesurés (`pts`) aux proportions du personnage : petits écarts seulement, sinon c'est laid. Ne jamais éclaircir une peau sur une photo bien exposée.
- `coupe` (dans `analyse.js`) : `b` naissance des cheveux et `t` leur sommet à cinq endroits du front, `c` largeur sur les côtés, `k` contraste avec la peau (rasé), `r` irrégularité. `coiffure()` choisit la coupe avec. Les anciens avatars n'ont pas `coupe` : elle est alors déduite de `out` et `line`.
- Bibliothèque : `avatar/formes/*.gz` sont des coiffures d'artistes en CC0, changées en volumes de pâte par `tools/bibliotheque.py` (crédits : `specs/CREDITS.md`). `forme(m)` choisit celle qui va avec la photo, sinon les coiffures faites main de `coiffure()` servent. Toujours appeler `await prepare(m)` avant `rendu(m)` : sans le fichier, l'avatar se fait quand même, avec une coiffure faite main. `MONTURES` : contours de lunettes. Dans « Retoucher », le joueur choisit sa coiffure dans une galerie (`m.coif`, vignettes `avatar/formes/*.webp` faites par `node tools/vignettes.js`) et fait défiler les lunettes (`m.mont`). Ajouter une coiffure : fichier `.gz` + vignette + nom dans `COIFFURES`. Si une forme change, changer son nom de fichier (cache des téléphones).
- Homme ou femme : `avatar/lib/g2/` est le petit réseau âge et genre de face-api, réentraîné sur environ 7 800 visages (`tools/atelier/genre/`), 96 % de justes sur 433 adultes d'examen. S'il change encore, nouveau dossier (`g3`) : le `.bin` et le `.json` vont ensemble et les téléphones gardent les anciens en cache.
- `noue` : cheveux attachés, vu par le petit détecteur `att` de `appris.js` à partir de la carte des cheveux autour du visage (`tour_()`). Ne compte que pour une femme (`buste()`, `forme()`). Si `tour_()` change, réapprendre `att`.
- La finesse des grilles règle la durée : garder la sculpture sous 2 secondes environ sur ordinateur.
- Mises à jour : `maj()` dans `index.html` compare les fichiers de `FICHIERS` à chaque ouverture et recharge la page s'ils ont changé. Rien à faire en publiant, mais y ajouter tout nouveau fichier de code.
- `lunettes` décrit la monture (`A` largeur, `B` hauteur, `p` forme, `e` épaisseur, `col`, `noir`), `onde` les cheveux ondulés, `curl` les boucles serrées.
- `avatar/appris.js` : coefficients de petits détecteurs (lunettes, verres foncés, barbe), fabriqués par `tools/apprendre.py`. Si `yeux()` ou `bas3()` change dans `analyse.js`, il faut les réapprendre.
- `coiffe` : casquette, bonnet, chapeau, turban ou voile vus sur la photo ; le joueur peut changer le type. `teint` et `sans` : retouches facultatives du joueur (« Retoucher »).
- Si le rendu de `buste.js` change, augmenter `VERSION` : les avatars déjà faits se redessinent tout seuls.
- Noms, thèmes et dessins sont originaux : ne pas reprendre ceux d'un jeu du commerce.
- Avant de pousser : `npm i` puis `npm test`.

## Méthode (iakaframe, allégée)

1. **Cadrer** : une idée non triviale devient une fiche dans `specs/instructions/` (`/iaka-cadre`), validée avant de coder. Une petite retouche n'en a pas besoin.
2. **Faire** : petits commits en français, sans élargir le périmètre.
3. **Vérifier** : `/iaka-qualite`.
4. **Mettre en ligne** : pousser sur `main` met le jeu en ligne tout de suite, donc seulement ce que la personne a demandé ou validé.
5. **Noter** : `/iaka-etat` en fin de séance.

Vision et décisions : `specs/PROJET.md`. La commande s'installe avec `sh tools/iakaframe.sh`. Ne pas lancer `iakaframe init --force`, `onboard` ni `update` ici : ils écrasent ce fichier ou visent un serveur Forgejo privé. Ne pas ajouter `defaultMode: bypassPermissions`.

## Backlog

- [ ] Tester avec de vrais téléphones (`specs/instructions/test-vrais-telephones.md`)
- [ ] Avatar 3D : essayer avec les visages de vrais joueurs (`specs/instructions/avatar-3d.md`)
- [ ] Icône et plein écran : vérifier sur un vrai iPhone et un vrai Android (`specs/instructions/mode-appli.md`)
