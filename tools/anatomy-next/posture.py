"""Rest alignment. Apply after surface extraction, before quantisation."""
import numpy as np
from scipy.interpolate import CubicSpline


def ease(t):
    t = np.clip(t,0,1)
    return t*t*(3-2*t)


def align(points):
    p=points.copy()
    x,y,z=p.T
    sign=np.sign(x)
    lateral=np.abs(x)
    # The upper thorax sits behind the cervical curve. Keep ankle over the heel.
    z += CubicSpline([0,160,490,890,1080,1350,1460,1580,1680,1800],
                     [0,0,8,-5,4,-12,-12,7,16,17],bc_type='natural')(y)
    # Slightly turned-out feet, with the whole forefoot following the heel.
    a=.125*ease((485-y)/370)
    x[:]=sign*(142+(lateral-142)*np.cos(a)+z*np.sin(a))
    z[:]=z*np.cos(a)-(lateral-142)*np.sin(a)
    # Neutral wrists. At the hand the thumb lies in front of the fifth metacarpal.
    arm=(y>620)&(y<1310)&(lateral>np.where(y<1120,230,198))
    a=.94*ease((1140-y[arm])/335)
    center=418+.328*(866-y[arm])
    u,v=lateral[arm]-center,z[arm]-30
    x[arm]=sign[arm]*(center+u*np.cos(a)-v*np.sin(a)-41*ease((1305-y[arm])/550))
    z[arm]=30+u*np.sin(a)+v*np.cos(a)+12*ease((1120-y[arm])/330)
    # Shorten each segment separately. Taper around the shoulder attachment
    # and keep the palm and phalanges close to their unscaled length.
    gain = np.interp(y[arm],[670,854,1119,1285,1310],[94,86,45,0,0])
    x[arm]-=sign[arm]*gain*.27
    y[arm]+=gain
    return p


def relax(p,tri):
    """Soften junctions at the mandible and armpits without rounding off digits."""
    from scipy.sparse import coo_matrix
    edges=np.vstack([tri[:,[i,(i+1)%3]]for i in range(3)])
    graph=coo_matrix((np.ones(len(edges)),edges.T),shape=(len(p),len(p))).tocsr()
    degree=np.array(graph.sum(axis=1))
    x,y,z=p.T
    mask=ease((y-112)/90)
    mask*=1-ease((abs(x)-245)/54)*ease((970-y)/108)
    mask*=1-ease((y-1590)/35)*ease((abs(x)-65)/14)
    amount=.31*mask[:,None]
    for _ in range(6):
        p+=(graph@p/degree-p)*amount
    return p
