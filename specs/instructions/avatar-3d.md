# Avatar 3D à partir d'une photo, et couronne du roi

État : fait. Reste à essayer avec de vrais joueurs.

## Décision (validée)
Option **B, gratuite** : le personnage 3D est assemblé sur le téléphone. L'image créée par une IA (option A) est écartée.
**Aucune question au joueur** : une photo, et l'avatar s'applique tout seul. Pas de réglage, pas de coiffure à choisir, pas d'écran de validation.

L'image d'exemple a servi d'inspiration ; elle n'est ni copiée ni mise dans ce dépôt public.

## Fonctionnement
1. `avatar/analyse.js` repère le visage et les cheveux : couleurs (peau, cheveux, yeux, vêtement), forme de la coiffure, longueur, boucles, barbe, moustache, lunettes, proportions, sourire, allure féminine ou masculine. S'il y a plusieurs personnes, le plus grand visage compte.
2. `avatar/buste.js` sculpte le buste et en fait une image de 256 px, envoyée chiffrée aux autres joueurs.
3. Sans visage visible ou en cas de panne : message court, et le personnage de départ reste.

La couronne est une image à part, au même cadrage : le roi change à chaque manche.

## Critères
- [x] Pendant une manche, seule la personne qui est roi porte la couronne (testé : numéro, vote, révélation).
- [x] Le premier du podium n'a pas de couronne, sauf vainqueur final.
- [x] La photo ne quitte pas le téléphone.
- [x] Sans avatar, on peut quand même jouer.
- [x] `npm test` passe.
- [ ] Reconnaissable par la table : essai avec au moins cinq joueurs, dont lunettes, barbe et cheveux longs.
- [ ] Durée de création correcte sur de vrais téléphones, iPhone compris.

## Limites connues
- Homme ou Femme : deviné, donc parfois faux. 94 % de justes sur 417 adultes de face (décembre 2026). Le joueur peut choisir l'autre bouton.
- Peau : une photo à l'ombre donne une peau trop foncée. Rien ne distingue assez sûrement ombre et peau foncée (blanc des yeux, reflets et couleurs essayés) : on n'éclaircit jamais tout seul, le joueur a « Peau plus claire / plus foncée ».
- Photo sombre : la peau sort plus foncée que dans la réalité.
- Visage de profil : coiffure approximative.
- Barbe peu contrastée ou lunettes fines : pas toujours vues.
