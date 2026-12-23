Scripts d'atelier : coiffures MakeHuman (packs Hair 01, 02, 03) -> volumes de pâte. Pas utilisés par le jeu.

- `mh4.py` : la liste des coiffures et leurs réglages (`G`), l'écartement des mèches du visage, les marques de peigne. `python3 mh4.py nom1,nom2` écrit `out/g-<nom>.gz`.
- Il faut dans le dossier courant : `mh/hair01_cc0.zip`, `mh/hair02_ccby.zip`, `mh/hair03_ccby.zip` (static.makehumancommunity.org/assets/assetpacks), `mh/liste.json` (nom, zip, dir, obj, auteur, licence) et `out/`. `VRMAK` = copie de github.com/ffunch/vrm-avatar-maker (corps de référence).
- Ne prendre que les coiffures où la fiche et le fichier `.mhclo` donnent une licence CC0 ou CC BY. Celles marquées AGPL sont écartées.
