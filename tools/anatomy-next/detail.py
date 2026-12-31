"""Refine the external ear locally on the quantised HFA2 foundation."""
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree
from posture import ease


def subdivide(p, tri, step=2.44):
    # Apply the same rule to both triangles of each edge to avoid cracks.
    # Retain original point IDs, including the muscular landmarks.
    points=p.tolist()
    work=tri[::-1].tolist()
    result=[]
    halves={}
    while work:
        a,b,c=work.pop()
        longest=step*step
        edge=None
        for i,j,k in ((a,b,c),(b,c,a),(c,a,b)):
            u,v=points[i],points[j]
            y=(u[1]+v[1])*.5
            z=(u[2]+v[2])*.5
            if abs(u[0]+v[0])<130 or not 1628<y<1700 or abs(z-16+.21*(y-1664))>20:
                continue
            d=sum((x-w)**2 for x,w in zip(u,v))
            if d>longest:
                longest=d
                edge=i,j,k
        if not edge:
            result.append((a,b,c))
            continue
        i,j,k=edge
        name=min(i,j),max(i,j)
        if name not in halves:
            halves[name]=len(points)
            points.append([(x+w)*.5 for x,w in zip(points[i],points[j])])
        h=halves[name]
        work.extend([(i,h,k),(h,j,k)])
    return np.array(points),np.array(result,np.int32)


def ear(points,tri):
    # Use the local sagittal plane as a chart. Relax the previous deep
    # fold in the chart before giving each ridge its own depth.
    x,y,z=points.T
    mask=(np.abs(x)>62)&(abs(y-1664)<45)&(abs(z-16+.21*(y-1664))<27)
    ids=np.flatnonzero(mask)
    edges=np.vstack([tri[:,[i,(i+1)%3]]for i in range(3)])
    graph=coo_matrix((np.ones(len(edges)),edges.T),shape=(len(x),len(x))).tocsr()[ids]
    degree=np.array(graph.sum(axis=1))
    fade=ease((abs(x[ids])-62)/8)
    fade*=ease((44-abs(y[ids]-1664))/8)*ease((27-abs(z[ids]-16+.21*(y[ids]-1664)))/7)
    for _ in range(48):
        points[ids,1:]+=(graph@points[:,1:]/degree-points[ids,1:])*.63*fade[:,None]
    h=y[ids]-1664
    s=z[ids]-16+.21*h  # positive towards the face
    def g(a,b,w,r):
        return np.exp(-((s-a)/w)**2-((h-b)/r)**2)
    def line(path,width):
        t=np.arange(len(path))
        curve=CubicSpline(t,path,bc_type='natural')(np.linspace(0,t[-1],320))
        d=cKDTree(curve).query(np.c_[s,h])[0]
        return np.exp(-(d/width)**2)
    # Blend back into the side of the cranium beyond the pinna.
    skull=75.1+.053*h-.0015*h*h+.058*s-.00185*s*s
    # Posterior rim stands further off the mastoid than the anterior root.
    rim=line([(12,5),(14,15),(10,24),(2,29),(-8,27),(-14,18),(-15,5),
              (-13,-7),(-10,-16),(-7,-22),(-4,-25)],4.6)
    helix_root=line([(13,7),(9,4),(4,2),(1,0)],2.3)
    branch=line([(2,-14),(-4,-9),(-7,1),(-6,9),(-3,15),(1,21)],3.25)
    fork=line([(-5,11),(0,12),(7,10)],2.45)
    dish=np.sqrt(((s+1)/17)**2+((h-4)/28)**2)
    depth=(7.25-.18*s)*ease((1.27-dish)/.47)
    depth+=rim*(5.65-.084*s)+helix_root*2.7
    depth+=4.35*branch+2.55*fork-1.75*g(5,16,5,4.5)
    depth-=4.9*g(2,-4,6.6,8.2)+2.6*g(3,6,6,4)
    depth+=4.55*g(11,-6,3.8,5.4)+2.0*g(0,-14,4.8,4.5)
    depth-=2.2*g(6,-14,3,4)
    depth+=9.0*g(2,-26,9.4,8.5)+1.2*g(5,-28,6,5)
    # Round off the outer silhouette while keeping the cartilage folds.
    envelope=13.55-3.1*ease((-h-6)/20)-2.0*ease((h-19)/12)
    depth-=1.4*np.logaddexp(0,(depth-envelope)/1.4)
    target=skull+depth
    x[ids]+=np.sign(x[ids])*fade*(target-abs(x[ids]))
    for _ in range(4):
        points[ids]+=(graph@points/degree-points[ids])*.5*fade[:,None]


def refine_head(packed,tri):
    p,tri=subdivide(packed.astype(float)/16,tri)
    ear(p,tri)
    x,y,z=p.T
    # A straighter dorsum tapering into two rounded tip cartilages.
    # Split the wings from the cheeks and recess the nares on both sides
    # of the central columella. The closed surface is retained.
    mask=(abs(x)<27)&(z>98)&(y>1626)&(y<1693)
    u,v=abs(x[mask]),y[mask]
    def g(a,b,w,r):
        return np.exp(-((u-a)/w)**2-((v-b)/r)**2)
    nose=2.9*g(0,1660,8.4,20)+2.95*g(1.1,1644,8.25,7.3)
    nose-=1.0*g(11,1657,3.9,12)+1.1*g(10,1644,2.6,4.7)
    nose+=2.95*g(14.1,1641.5,4.6,5.8)-1.95*g(18.9,1642.5,2.7,6.3)
    nose+=1.3*g(0,1638,3.1,5.2)-2.6*g(9,1637.3+.11*(u-9),4.6,1.9)
    z[mask]+=nose*ease((27-u)/6)*ease((v-1626)/6)*ease((1693-v)/10)
    if len(p)>65535 or len(tri)>120000:
        raise ValueError(f'Head mesh budget exceeded: {len(p)}, {len(tri)}')
    return np.rint(p*16).astype('<i2'),tri
