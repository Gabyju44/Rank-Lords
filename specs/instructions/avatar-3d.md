# Avatar 3D à partir d'une photo, et couronne du roi

État : cadré, en attente de validation. Aucun code écrit.

## Problème
L'avatar actuel est une photo découpée avec un effet dessin. On veut un vrai personnage 3D qui ressemble à la personne : buste, visage lisse et doux, cheveux en volume, grands yeux, pull, fond uni. Et on doit reconnaître le roi de la manche au premier coup d'œil.

## Ce qui existe
- Prise de photo, cadrage et envoi chiffré de l'avatar aux autres joueurs : à garder.
- La couronne est posée sur le **premier du podium** et sur le vainqueur final. Pendant le vote et la révélation, elle est donc sur la mauvaise personne : le roi, lui, n'est pas affiché.

## Décision proposée
### Avatar
| | A. Image créée par une IA | B. Personnage 3D assemblé sur le téléphone |
|---|---|---|
| Ressemblance | Forte | Moyenne : traits et couleurs repris, coiffure à choisir dans une liste |
| Rendu 3D voulu | Très proche | Plus simple |
| Coût | Quelques centimes par essai, sur un compte à créer | Gratuit |
| Photo | Envoyée à un service d'IA | Reste sur le téléphone |
| À installer | Un petit serveur qui garde la clé secrète | Rien |

Conseillé : **A**, seule à donner le rendu demandé. À trancher par la personne.

Dans les deux cas :
- le style est décrit par nos propres consignes ; l'image d'exemple sert d'inspiration, elle n'est ni copiée ni mise dans ce dépôt public ;
- même cadrage pour tous : buste de face, fond uni, place libre au-dessus de la tête.

### Couronne
- Elle est réservée au **roi de la manche**, partout où il apparaît, et retirée du premier du podium.
- Le roi est ajouté aux écrans de vote et de révélation, à côté du podium.
- C'est une image à part, en 3D elle aussi, posée sur l'avatar : le roi change à chaque manche, donc elle n'est jamais incluse dans l'image générée.
- En fin de partie, le vainqueur garde une couronne : il n'y a plus de roi à ce moment-là.

## Périmètre
- Inclus : création de l'avatar, nouvel essai, couronne, avatars 3D par défaut pour ceux qui n'ont pas de photo.
- Exclu : avatar animé ou qui tourne, vêtements à choisir, galerie d'avatars.

## Étapes (option A)
1. Couronne sur le roi et roi visible au vote et à la révélation. Indépendant du reste, livrable tout de suite.
2. Serveur minimal : reçoit la photo, demande l'avatar, renvoie l'image, ne garde rien.
3. Écran : photo, accord, attente, résultat, « Réessayer » ou « C'est moi ».
4. Réduction à 256 px, puis envoi chiffré par le circuit actuel.
5. Avatars 3D par défaut dessinés pour le jeu.

## Risques
- **Clé volée ou facture** : la clé reste sur le serveur, jamais dans la page. Plafond par jour, essais limités par joueur, accès réservé à une partie en cours.
- **Vie privée** : écran d'accord avant l'envoi, qui nomme le service. On photographie seulement soi-même ou quelqu'un qui est d'accord.
- **Attente ou panne** : on peut jouer pendant la création ; en cas d'échec, l'avatar actuel prend le relais.
- **Couronne mal placée** : cadrage imposé, et vérification sur plusieurs coiffures.

## Critères
- [ ] Pendant une manche, une seule couronne est visible et c'est celle du roi, sur tous les écrans.
- [ ] Le premier du podium n'a pas de couronne.
- [ ] Une photo donne un buste 3D reconnaissable par la table ; essai avec au moins cinq personnes d'accord, dont lunettes, barbe et cheveux longs.
- [ ] La clé n'apparaît ni dans la page ni dans le dépôt.
- [ ] Sans réseau d'IA, on peut quand même jouer avec un avatar.
- [ ] `npm test` passe, avec un test de la couronne.
