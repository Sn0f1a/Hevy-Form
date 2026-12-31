"""Optional re-import of the CC0 MakeHuman hm08 face cage.
Usage: python3 studio_source.py base.obj caucasian-male-young.target
URLs and licenses are listed in docs/ANATOMY_REBUILD.md.
"""

import hashlib
from pathlib import Path
import sys
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from studio import graph


def verified(path, digest):
    raw = Path(path).read_bytes()
    if hashlib.sha256(raw).hexdigest() != digest:
        raise ValueError(f"Unsupported topology or morph: {path}")
    return raw.decode()


def subdivide(p, q):
    # Catmull-Clark on the closed all-quad base, before the neck cut.
    e = q[:, [0, 1, 1, 2, 2, 3, 3, 0]].reshape(-1, 2)
    edges, idx = np.unique(np.sort(e, axis=1), axis=0, return_inverse=True)
    F = p[q].mean(1)
    g = coo_matrix(
        (np.ones(q.size), (q.ravel(), np.repeat(np.arange(len(q)), 4))), shape=(len(p), len(q))
    ).tocsr()
    k = np.maximum(g.sum(axis=1).A, 1)
    B = coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(p), len(p))).tocsr()
    V = (g @ F / k + B @ p / k + (k - 2) * p) / k
    E = (p[edges].sum(1) + F[np.argsort(idx.ravel()).reshape(-1, 2) // 4].sum(1)) * 0.25
    r = idx.ravel().reshape(-1, 4) + len(V)
    return np.vstack((V, E, F)), np.stack(
        (q, r, np.repeat((np.arange(len(F)) + len(V) + len(E))[:, None], 4, axis=1), np.roll(r, 1, 1)),
        axis=2,
    ).reshape(-1, 4)


def extract(mesh, morph):
    lines = (
        verified(mesh, "8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c")
        .split("g helper-tights")[0]
        .splitlines()
    )
    q = np.array([[int(v.split("/")[0]) - 1 for v in l.split()[1:]] for l in lines if l.startswith("f ")])
    p = np.array([[float(v) for v in l.split()[1:]] for l in lines if l.startswith("v ")])
    d = np.loadtxt(
        verified(morph, "70e228ba7164737dae664454394536fc5935fa48d333c1a97d77e2dc6eacc5f5").splitlines()
    )
    p[d[:, 0].astype(int)] += d[:, 1:]
    p = p[: q.max() + 1] * 100
    adj = graph(p, q)

    def ring(a, b):
        ids = [a, b]
        while len(ids) < 200:
            i, j = ids[-2:]
            s = [
                k
                for k in adj[j].indices
                if not np.any((q == i).any(1) & (q == j).any(1) & (q == k).any(1)) and k != i
            ]
            if len(s) != 1:
                break
            if s[0] == a:
                return np.array(ids)
            ids.append(s[0])
        raise ValueError("Open edge loop")

    v, faces = subdivide(p, q)
    loops = [ring(7761, 7760), ring(1069, 1068), ring(493, 7242)]
    G = graph(v, faces)

    def split(l):
        out = []
        for a, b in zip(l, np.roll(l, -1)):
            (h,) = set(G[a].indices) & set(G[b].indices)
            out.extend([a, h])
        return np.array(out)

    loops = [split(l) for l in loops]
    use = v[:, 1] >= 686
    use[np.concatenate(loops)] = False
    ids = np.nonzero(use)[0]
    n, com = connected_components(G[ids][:, ids])
    assert n == 4  # outer face, oral cavity and two sockets
    keep = np.zeros(len(v), bool)
    keep[ids[com == np.bincount(com).argmax()]] = True
    faces = faces[keep[faces].any(axis=1)]

    ids, idx = np.unique(faces, return_inverse=True)
    l, r, m = [np.searchsorted(ids, loop) for loop in loops]
    np.savez_compressed(
        Path(__file__).with_name("studio-source.npz"),
        points=v[ids],
        quads=idx.reshape(-1, 4),
        left=l,
        right=r,
        mouth=m,
    )


if __name__ == "__main__":
    extract(*sys.argv[1:])
