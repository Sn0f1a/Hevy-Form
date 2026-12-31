"""One byte of local occlusion per vertex, calculated on the quantised surface."""
import numpy as np
from scipy.ndimage import maximum_filter
from scipy.sparse import coo_matrix


def occlusion(p,tri,samples=64):
    p=p.astype('f')
    p -= np.array([0,900,0],'f')
    a,b,c=p[tri].transpose((1,0,2))
    normals=np.zeros_like(p)
    cross=np.cross(b-a,c-a)
    for indices in tri.T:
        np.add.at(normals,indices,cross)
    normals/=np.maximum(1e-8,np.linalg.norm(normals,axis=1,keepdims=True))
    probes=np.concatenate([p,(a+b+c)/3])
    weight=np.zeros(len(p))
    blocked=weight.copy()
    # Fibonacci sphere. Project samples onto a 3.5 mm grid with a local
    # neighbourhood to fill the spaces between surface samples.
    for i in range(samples):
        t=i*2.39996323
        y=(2*i+1)/samples-1
        radius=np.sqrt(1-y*y)
        d=np.array([radius*np.cos(t),y,radius*np.sin(t)],'f')
        u=np.array([-np.sin(t),0,np.cos(t)],'f')
        v=np.cross(d,u)
        h=np.einsum('ij,j->i',probes,d)
        x,z=[(np.einsum('ij,j->i',probes,axis)/3.5+320).astype(int) for axis in (u,v)]
        canvas=np.full((640,640),-2000,'f')
        np.maximum.at(canvas,(x,z),h)
        hit=maximum_filter(canvas,size=3)[x[:len(p)],z[:len(p)]]
        slope=np.maximum(np.einsum('ij,j->i',normals,d),0)
        gap=hit-h[:len(p)]
        occluded=np.clip((gap-4/np.maximum(slope,.1))/7,0,1)/np.maximum(1,gap/155)
        blocked+=slope*occluded
        weight+=slope
    edges=np.vstack([tri[:,[i,(i+1)%3]]for i in range(3)])
    graph=coo_matrix((np.ones(len(edges)),edges.T),shape=(len(p),len(p))).tocsr()
    degree=np.array(graph.sum(axis=1)).ravel()
    shadow=blocked/weight
    for _ in range(3):
        shadow=.48*shadow+.52*(graph@shadow)/degree
    return np.rint(np.clip(shadow,0,1)*255).astype('u1')
