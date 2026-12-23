"""Change les coiffures d'une bibliothèque libre en volumes de pâte : avatar/formes/<nom>.gz

Source : « Ultimate Modular Men / Women » de Quaternius, licence CC0 (domaine public).
Usage  : python3 tools/bibliotheque.py DOSSIER   (contient Female/*.glb et Male/*.glb)
Besoin : numpy scipy trimesh networkx. « couches », « couettes » et « meches » viennent d'autres
collections CC0 (voir specs/CREDITS.md), passées par le même volume() : pas refaites ici.

Format : gzip de 3 tailles (uint16), coin (3 float32), pas (float32), puis distances int8 (127 = 0.15), x le plus rapide.
Repère : celui de buste.js, unité = demi-largeur du visage, origine entre les yeux."""
import gzip, os, re, sys
import numpy as np, trimesh
from scipy import ndimage as nd
from scipy.spatial import cKDTree

MODELES = [('Female/Casual', 'carre-cote', '^Hair'), ('Female/Formal', 'chignon', '^Red$'), ('Female/SciFi', 'garconne', '^Hair|Blue'),
           ('Female/Soldier', 'mi-long', '^Hair'), ('Female/Witch', 'long', '^Hair'), ('Male/Adventurer', 'mi-long-h', '^Hair'),
           ('Male/Beach', 'piques', '^Hair'), ('Male/Casual_2', 'arriere', '^Hair'), ('Male/Casual_Hoodie', 'ebouriffe', '^Hair'),
           ('Male/King', 'boucle-court', '^Hair'), ('Male/Punk', 'crete', '^Red$'), ('Male/Suit', 'balaye', '^Hair')]
SORTIE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'avatar', 'formes')


def pose(v, femme):
    """tête du modèle -> tête de pâte"""
    haut, yeux, larg, zc, prof = (1.815, 1.692, .0915, .053, .112) if femme else (1.83, 1.697, .097, .05, .118)
    q = np.empty_like(v)
    q[:, 0] = v[:, 0] / larg * .985
    q[:, 1] = (v[:, 1] - yeux) / (haut - yeux) * 1.3
    q[:, 2] = (v[:, 2] - zc) / prof * 1.02 - .1
    q[q[:, 1] < 0, 1] *= .92
    return q


def points(v, f, pas=.018):
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    n = np.ceil(np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2 / pas ** 2 * 1.2).astype(int) + 1
    k, g = np.repeat(np.arange(len(f)), n), np.random.default_rng(1)
    u, w = g.random(len(k)), g.random(len(k))
    m = u + w > 1
    u[m], w[m] = 1 - u[m], 1 - w[m]
    return a[k] + (b - a)[k] * u[:, None] + (c - a)[k] * w[:, None]


def volume(p, ep=.03, ferme=.05, lisse=.034, pas=.03, sortie=.046):
    lo, hi = np.maximum(p.min(0) - .2, [-2.1, -3.05, -2.2]), np.minimum(p.max(0) + .2, [2.1, 2.75, 1.9])
    p = p[(p > lo - .1).all(1) & (p < hi + .1).all(1)]
    n = [int(np.ceil((hi[i] - lo[i]) / pas)) + 1 for i in range(3)]
    g = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * pas for i in range(3)], indexing='ij'), -1).reshape(-1, 3)
    d = cKDTree(p).query(g, distance_upper_bound=.35)[0]
    d[np.isinf(d)] = .35
    d = d.reshape(n) - ep
    s = d < 0
    f = nd.distance_transform_edt(~s) * pas < ferme
    f = nd.binary_fill_holes((nd.distance_transform_edt(f) * pas > ferme) | s)
    v = np.where(f, -nd.distance_transform_edt(f) * pas, nd.distance_transform_edt(~f) * pas)
    v = np.where(~f & (d > 0), np.minimum(d, v + pas), v)
    v = nd.gaussian_filter(np.clip(v, -.3, .3), lisse / pas)
    m = [int(np.floor((hi[i] - lo[i]) / sortie)) + 1 for i in range(3)]
    c = np.stack(np.meshgrid(*[np.arange(m[i]) * sortie / pas for i in range(3)], indexing='ij'))
    return nd.map_coordinates(v, c, order=1, mode='nearest'), lo, sortie


def ecrit(nom, s, lo, pas):
    w = np.argwhere(s < .12)
    a, z = np.maximum(w.min(0) - 1, 0), np.minimum(w.max(0) + 2, s.shape)
    s = s[a[0]:z[0], a[1]:z[1], a[2]:z[2]]
    q = np.clip(np.round(s / .15 * 127), -127, 127).astype(np.int8).transpose(2, 1, 0)
    d = np.array(s.shape, '<u2').tobytes() + np.array([*(lo + a * pas), pas], '<f4').tobytes() + q.tobytes()
    with open(os.path.join(SORTIE, nom + '.gz'), 'wb') as o:
        o.write(gzip.compress(d, 9, mtime=0))


def coiffure(dossier, fichier, nom, matiere):
    femme, tas, scene = fichier.startswith('F'), [], trimesh.load(os.path.join(dossier, fichier + '.glb'))
    for x in scene.graph.nodes_geometry:
        mat, g = scene.graph[x]
        m = scene.geometry[g].copy()
        m.apply_transform(mat)
        if not re.search(matiere, getattr(m.visual.material, 'name', '')) or m.bounds[1][1] < 1.6:
            continue
        m.merge_vertices(merge_tex=True, merge_norm=True)
        for c in m.split(only_watertight=False):
            v = pose(c.vertices, femme)
            lo, hi = v.min(0), v.max(0)
            ce = (lo + hi) / 2
            sourcil = hi[1] - lo[1] < .35 and .05 < ce[1] < .75 and ce[2] > .55
            barbe = ce[1] < -.35 and lo[2] > -.1 and abs(ce[0]) < .3
            joue = not femme and hi[1] < .27 and lo[1] < -.75 and lo[2] > -.15
            if not (sourcil or barbe or joue or hi[1] < -.6):
                tas.append(points(v, c.faces))
    ecrit(nom, *volume(np.vstack(tas)))


if __name__ == '__main__':
    for f, n, r in MODELES:
        coiffure(sys.argv[1], f, n, r)
        print(n)
