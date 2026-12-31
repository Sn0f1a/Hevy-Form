"""Fit an independent, closed head to the HFA2 shoulder and arm study.

The input cage is a subset of the MakeHuman hm08 mesh and adult morph
(CC0). See studio_source.py and docs/ANATOMY_REBUILD.md for provenance.
"""

from pathlib import Path
import struct
import numpy as np
from scipy.sparse import coo_matrix
from light import occlusion
from posture import ease

lab = Path(__file__).resolve().parents[2] / "public/anatomy-lab"


def graph(p, q):
    return coo_matrix(
        (np.ones(q.size), (q.ravel(), np.roll(q, -1, 1).ravel())), shape=(len(p), len(p))
    ).tocsr()


def border(t):
    edges = {(a, b) for row in t for a, b in zip(row, (*row[1:], row[0]))}
    rim = {a: b for a, b in edges if (b, a) not in edges}
    ids = [min(rim)]
    while len(ids) < len(rim):
        ids.append(rim[ids[-1]])
    assert rim[ids[-1]] == ids[0] and len(set(ids)) == len(ids)
    return np.array(ids)


def warp(v):
    x, y, z = v.T
    u = abs(x)

    def g(a, b, c, d):
        return np.exp(-(((u - a) / c) ** 2) - ((y - b) / d) ** 2)

    front = ease((z - 88) / 33)
    X = u * (1 + 0.04 * ease((y - 725) / 52) * ease((u - 40) / 30))
    Y = (y - 820) * 1.045 + 1677
    Z = z - 37.3
    # Cone of the ear, taper projection to skull without flattening folds
    aur = ease((u - 56) / 16) * ease((y - 759) / 20) * ease((853 - y) / 22) * ease((89 - z) / 24)
    X -= aur * (0.34 * (u - 69) + 2.96 + 2.23 * ease((807 - y) / 24))
    Y += aur * 4.6
    Z += aur * 4.2
    X += 1.55 * g(70, 829, 15, 23) * ease((z - 58) / 35)
    # Broaden the temple and blend the soft earlobe back into the cheek.
    X -= aur * ease((790 - y) / 15) * ease((z - 44) / 17) * 1.25
    # Chiselled jaw and cheek line
    X += 4.5 * g(52, 730, 24, 27) * ease((z - 38) / 34)
    chin = ease((750 - y) / 29) * ease((z - 101) / 40)
    Z += chin * 2.35
    Y += 16.5 * ease((709 - y) / 24) + 7.1 * ease((714 - y) / 19) * ease((z - 86) / 29)
    # Eye opening follows the lid, with a shallower slope near the canthi.
    orbit = g(31, 819, 22, 17) * front
    X += 0.22 * (u - 31.7) * orbit * ease(u / 16)
    Y += orbit * (0.025 * (y - 819.5) + 0.09 * (u - 31.7) - 0.27)
    Z += 1.2 * g(34, 838, 29, 9) * front + 1.75 * g(46, 799, 18, 20) * front
    # Nose, lip volume and philtrum
    Z += front * (1.8 * g(0, 796, 9, 23) - 2 * g(0, 758, 24, 10) + 1.35 * g(0, 744, 20, 5))
    Y += 1.92 * g(22, 750, 9, 9) * front
    X += 0.082 * u * g(0, 751, 42, 12) * front
    # Rest the lips together, preserving a shallow bow in the centre.
    seam = Y - 1605.25 - 0.52 * np.exp(-(((u - 13) / 6) ** 2))
    Y -= 0.49 * seam * np.exp(-((seam / 3.15) ** 2)) * ease((29 - u) / 11) * front
    # Neck and jaw blend into the existing cervical section
    radial = np.hypot(X, Z)
    r = 1 + (58.0 / np.maximum(radial, 1) - 1) * ease((713 - y) / 26)
    X *= r
    Z *= r
    # Raise the mandibular angle and flatten the submental region.
    floor = ease((Y - 1549) / 13) * ease((1615 - Y) / 48) * ease((Z - 4) / 40)
    Y += floor * (2.7 + 6.85 * ease((118 - Z) / 58))
    Z -= floor * 8.15 * ease((90 - Z) / 40)
    X -= (
        ease((Y - 1546) / 19)
        * ease((1594 - Y) / 27)
        * ease((Z + 18) / 45)
        * ease((103 - Z) / 50)
        * ease((u - 13) / 22)
        * 2.35
    )
    return np.c_[np.sign(x) * X, Y, Z]


def cartilage(v, tt, tags):
    # Subdivide long edges shared by the ear rim and its back wall.
    edges = np.unique(np.sort(tt[:, [0, 1, 1, 2, 2, 0]].reshape(-1, 2), axis=1), axis=0)
    x, y, z = v[edges].mean(1).T
    chosen = (abs(x) > 69) & (abs(y - 1663) < 33) & (abs(z - 12) < 19)
    size = np.linalg.norm(v[edges[:, 1]] - v[edges[:, 0]], axis=1)
    refine = np.where(chosen & (size > 2.25))[0]
    mid = {tuple(edges[k]): len(v) + i for i, k in enumerate(refine)}
    work = tt.tolist()
    result = []
    while work:
        a, b, c = work.pop()
        longest = 0
        edge = None
        for i, j, k in [(a, b, c), (b, c, a), (c, a, b)]:
            h = mid.get((min(i, j), max(i, j)))
            if h is None:
                continue
            length = np.linalg.norm(v[i] - v[j])
            if length > longest:
                edge = i, j, k, h
                longest = length
        if edge:
            i, j, k, h = edge
            work.extend([[i, h, k], [h, j, k]])
        else:
            result.append([a, b, c])
    tt = np.array(result)
    v = np.vstack((v, v[edges[refine]].mean(1)))
    tags = np.r_[tags, np.zeros(len(refine))]
    G = graph(v, tt)
    L = G / G.sum(axis=1).A
    x, y, z = v.T
    pinna = ease((abs(x) - 66) / 5) * ease((38 - abs(y - 1663)) / 6) * ease((24 - abs(z - 12)) / 6)
    weight = 0.28 + 0.38 * ease((abs(y - 1663) - 17) / 11)
    for _ in range(4):
        v += (L @ v - v) * (pinna * weight)[:, None]
    return v, tt, tags


def create():
    with np.load(Path(__file__).with_name("studio-source.npz")) as cage:
        v, faces = cage["points"], cage["quads"]
        loops = [cage[k] for k in ("left", "right", "mouth")]
    # Every lid edge and edge of the lips is retained.
    v = warp(v)
    tags = np.zeros(len(v))
    tt = np.vstack((faces[:, [0, 1, 2]], faces[:, [2, 3, 0]]))

    def bridge(a, b):
        nonlocal tt
        tt = np.vstack((tt, np.c_[a, np.roll(a, -1), b], np.c_[b, np.roll(a, -1), np.roll(b, -1)]))

    def directed(l):
        return l[::-1] if ((tt == l[0]) & (np.roll(tt, -1, 1) == l[1])).any() else l

    for l in loops[:2]:
        l = directed(l)
        edge = v[l]
        tags[l] = 0.5
        sign = np.sign(edge[0, 0])
        center = np.array([31.9 * sign, 1676.2, 109.45])
        last = l
        for r in [0.86, 0.69, 0.52, 0.35, 0.18]:
            arc = (edge - center) * [1.0, 2.8, 0.0]
            theta = np.unwrap(np.arctan2(arc[:, 1], arc[:, 0]))
            even = theta[0] + np.sign(theta[-1] - theta[0]) * 2 * np.pi * np.arange(len(theta)) / len(
                theta
            )
            even += np.mean(theta - even)
            alpha = theta + (even - theta) * (1 - r) ** 1.35
            ball = center + (edge - center) * r
            ball[:, 0] = center[0] + np.cos(alpha) * r * np.linalg.norm(arc, axis=1)
            ball[:, 1] = center[1] + np.sin(alpha) * r * np.linalg.norm(arc, axis=1) / 2.8
            dx = abs(ball[:, 0]) - 31.9
            sphere = 109.5 - 0.029 * dx**2 - 0.18 * dx - 0.065 * (ball[:, 1] - center[1] - 0.1 * dx) ** 2
            ball[:, 2] += ease((1 - r) / 0.55) * (sphere - ball[:, 2])
            ids = np.arange(len(l)) + len(v)
            v = np.vstack((v, ball))
            tags = np.r_[tags, np.ones(len(l))]
            bridge(last, ids)
            last = ids
        tt = np.vstack((tt, np.c_[last, np.roll(last, -1), np.repeat(len(v), len(last))]))
        v = np.vstack((v, center))
        tags = np.r_[tags, 1.0]
    # close the lip seam
    l = loops[2]
    o = np.argmax(v[l, 0])
    l = np.roll(l, -o)
    end = np.argmin(v[l, 0])
    low = l[: end + 1]
    high = np.r_[l[0], l[: end - 1 : -1]]

    def patch(a, b):
        # connect the two arcs by shortest monotone strip
        i = j = 1
        tris = [[a[0], a[1], b[1]]]
        while i + 2 < len(a) or j + 2 < len(b):
            if j + 2 == len(b) or (
                i + 2 < len(a)
                and np.linalg.norm(v[a[i + 1]] - v[b[j]]) < np.linalg.norm(v[a[i]] - v[b[j + 1]])
            ):
                tris.append([a[i], a[i + 1], b[j]])
                i += 1
            else:
                tris.append([a[i], b[j + 1], b[j]])
                j += 1
        tris.append([a[i], a[-1], b[j]])
        return np.array(tris)

    cap = patch(low, high)
    tags[l] = 1
    tt = np.vstack((tt, cap if directed(l)[0] == l[0] else cap[:, ::-1]))
    # compact vertex list
    ids, indices = np.unique(tt, return_inverse=True)
    v, tt, tags = v[ids], indices.reshape(-1, 3), tags[ids]
    v, tt, tags = cartilage(v, tt, tags)
    rim = border(tt)
    return v, tt, tags, rim


def neck(body, t, v, tt, rim):
    low = t[(body[t, 1] <= 1542).all(1)]
    old, indices = np.unique(low, return_inverse=True)
    cut = indices.reshape(-1, 3)
    root = border(cut)
    coordinates = np.vstack((body[old], v))
    j = len(old)

    def orient(r):
        x, y, z = coordinates[r].T
        theta = np.arctan2(x, z)

        sign = np.sign(np.median(np.sin(np.roll(theta, -1) - theta)))
        r = r[:: int(sign)]
        return np.roll(r, -np.argmin(abs(np.arctan2(coordinates[r, 0], coordinates[r, 2])))), sign

    a, d = orient(root)
    b, e = orient(rim + j)
    assert d == -e
    i = k = 0
    stitch = []
    while i < len(a) or k < len(b):
        A, B = a[i % len(a)], b[k % len(b)]
        C, D = a[(i + 1) % len(a)], b[(k + 1) % len(b)]
        if k == len(b) or (
            i < len(a)
            and np.linalg.norm(coordinates[C] - coordinates[B])
            < np.linalg.norm(coordinates[A] - coordinates[D])
        ):
            stitch.append([A, C, B])
            i += 1
        else:
            stitch.append([A, D, B])
            k += 1
    all_t = np.vstack((cut, tt + j, np.array(stitch)[:, :: int(-d)]))
    G = graph(coordinates, all_t)
    y = coordinates[:, 1]
    w = ease((y - 1518) / 18) * ease((1579 - y) / 25)
    L = G / G.sum(axis=1).A
    for _ in range(16):
        coordinates += 0.50 * (L @ coordinates - coordinates) * w[:, None]
    b = coordinates[all_t[-len(stitch) :]]
    d = np.cross(b[:, 1] - b[:, 0], b[:, 2] - b[:, 0])
    bad = np.sum(d * b.mean(1) * [1, 0, 1], 1) < 0
    fixed = np.unique(cut[(coordinates[cut, 1] <= 1518).all(1) & (body[old][cut, 1] <= 1518).all(1)])
    rest = np.setdiff1d(np.arange(j), fixed)
    remap = np.arange(len(coordinates))
    remap[np.r_[fixed, rest]] = np.arange(j)
    assert not bad.any() and (G - G.T).nnz == 0 and G.max() == 1
    return coordinates[np.argsort(remap)], remap[all_t], len(fixed)


def build():
    raw = (lab / "body.bin").read_bytes()
    magic, n, m = struct.unpack_from("<4sII", raw)
    assert magic == b"HFA2"
    body = np.frombuffer(raw, "<i2", 3 * n, 12).reshape(-1, 3) / 16
    triangles = np.frombuffer(raw, "<u2", 3 * m, 12 + 6 * n).reshape(-1, 3).astype(int)
    v, tt, tags, rim = create()
    points, faces, cut = neck(body, triangles, v, tt, rim)
    assert len(points) < 65536 and len(faces) == 2 * len(points) - 4 and len(faces) <= 120000
    packed = np.rint(points * 16).astype("<i2")
    shade = occlusion(packed.astype("f") / 16, faces)
    # Old points form the prefix in source ID order, as in studio.js.
    # The rest is the bridge, the new head and one byte for the two
    # disjoint surface details (eye and mouth coverage).
    mask = np.r_[np.zeros(len(points) - cut - len(tags)), tags]
    head = faces[np.max(faces, axis=1) >= cut]
    data = struct.pack("<4sIII", b"HFS1", cut, len(mask), len(head))
    data += packed[cut:].tobytes() + head.astype("<u2").tobytes()
    data += shade[cut:].tobytes() + np.rint(mask * 255).astype("u1").tobytes()
    (lab / "studio.bin").write_bytes(data)
    print(len(points), "vertices", len(faces), "triangles", len(data), "patch bytes")


if __name__ == "__main__":
    build()
