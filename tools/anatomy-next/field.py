"""Half-volume modelling primitives. Coordinates in mm, +Z anterior, +Y superior."""
import numpy as np
from scipy.interpolate import PchipInterpolator


def blend(a, b, width):
    if not width:
        return np.minimum(a, b)
    return np.minimum(a, b) - np.maximum(0, width - np.abs(a-b))**2 / (4*width)


class Field:
    def __init__(self, step):
        self.step = step
        self.axes = [np.arange(a, b, step, dtype='f') for a, b in
                     ((0, 569), (-12, 1813), (-216, 256))]
        self.values = np.full([len(v) for v in self.axes[::-1]], 100, 'f')

    def region(self, low, high, pad=0):
        s = tuple(slice(*axis.searchsorted([lo-pad, hi+pad])) for axis, lo, hi in
                  zip(self.axes, low, high))
        x, y, z = [axis[i] for axis, i in zip(self.axes, s)]
        return self.values[s[::-1]], x[None, None, :], y[None, :, None], z[:, None, None]

    def sections(self, rows, k=12, power=2., foot=False):
        # station, lateral centre, lateral radius, rear and front limits.
        # For feet, stations run along Z and limits are the sole and instep.
        p = np.array(rows, 'f')
        lo = [np.min(p[:, 1]-p[:, 2]), p[0, 0], np.min(p[:, 3])]
        hi = [np.max(p[:, 1]+p[:, 2]), p[-1, 0], np.max(p[:, 4])]
        if foot:
            lo[1:], hi[1:] = lo[1:][::-1], hi[1:][::-1]
        a, x, y, z = self.region(lo, hi, k+44)
        if foot:
            y, z = z, y
        t = np.clip(y, p[0, 0], p[-1, 0])
        cx, rx, rear, front = np.moveaxis(PchipInterpolator(p[:, 0], p[:, 1:])(t).astype('f'), -1, 0)
        rz = (front-rear)*.5
        u, v = (x-cx)/rx, (z-(rear+front)*.5)/rz
        r = (u*u+v*v)**.5 if power == 2 else (abs(u)**power+abs(v)**power)**(1/power)
        distance = (r-1)*np.minimum(rx, rz)
        a[:] = blend(a, np.maximum(distance, abs(y-t)-np.minimum(t-p[0, 0], p[-1, 0]-t)), k)

    def form(self, start, end, width, depth=None, k=6, carve=False):
        """Oriented ellipsoid between two tips. Depth runs along projected Z."""
        depth = depth or width
        p, q = np.array(start, 'f'), np.array(end, 'f')
        mid, delta = (p+q)*.5, q-p
        length = np.linalg.norm(delta)
        u = delta / length
        v = np.cross(u, [0., 0., 1.] if abs(u[2]) < .99 else [0., 1., 0.])
        v = (v / np.linalg.norm(v)).astype('f')
        w = np.cross(u, v)
        ext = np.sqrt((delta*.5)**2 + (width*v)**2 + (depth*w)**2)
        a, x, y, z = self.region(mid-ext, mid+ext, k+15)
        def project(vec):
            return ((x-mid[0])*vec[0]+(y-mid[1])*vec[1]+(z-mid[2])*vec[2])
        r = ((project(u)*2/length)**2+(project(v)/width)**2+(project(w)/depth)**2)**.5
        d = (r-1)*min(width, depth, length*.5)
        a[:] = -blend(-a, d, k) if carve else blend(a, d, k)

    def relief(self, start, end, width, height):
        """Soft ridge on the surface, tapered at both ends. Negative for a groove."""
        p, q = np.asarray(start, 'f'), np.asarray(end, 'f')
        delta = q-p
        r = np.array([width*2.7, width*2.7, width*2.7], 'f')
        a, x, y, z = self.region(np.minimum(p, q)-r, np.maximum(p, q)+r)
        x, y, z = x-p[0], y-p[1], z-p[2]
        t = np.clip((x*delta[0]+y*delta[1]+z*delta[2])/np.dot(delta, delta), 0, 1)
        dist = (x-t*delta[0])**2 + (y-t*delta[1])**2 + (z-t*delta[2])**2
        a -= height*np.exp(-dist/(width*width))*(4*t*(1-t))**1.5
