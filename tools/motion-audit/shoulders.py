"""Build the closed exercise surface from the existing H/FORM bind pose.

Run from repository root with Python, NumPy and SciPy. Only the motion view
needs the two shoulder targets. Dimensions are rig centimetres. The radii and
relaxation constants are illustration choices, not clinical measurements.
"""
from pathlib import Path
from hashlib import sha256
import gzip
import re
import numpy as np
from scipy.sparse import coo_matrix,diags
from scipy.sparse.linalg import spsolve
from scipy.spatial.transform import Rotation

public=Path(__file__).resolve().parents[2]/'public'
b=(public/'body4322.bin').read_bytes()

def d(offset,size,kind='f',width=3):
    dtype=np.dtype('<'+kind)
    return np.frombuffer(b,dtype,count=size//dtype.itemsize,offset=offset).reshape(-1,width).squeeze()

# The previous split motion mesh supplies segment labels, never positions or faces.
r=d(10858840,250712,'i',1)
j=d(11109552,62678,'B',1)
inv=d(8302944,227692,'I',1)
rest=d(4046156,600024)
tri=d(8530636,1200000,'I')
N=len(rest)
tag=np.zeros(N,dtype=np.uint8)
np.maximum.at(tag,inv[r[r>=0]],j[r>=0])
x,y,z=rest.T
x=abs(x)
h=np.stack([x-20,y-145,z],1)
def smooth(t):
 t=np.clip(t,0,1)
 return t*t*(3-2*t)
arm=(tag>0)
zone=(x>7)&(y>111)&(y<161)
mask=smooth((x-8)/5)*smooth((160-y)/5)*smooth((y-112)/9)
edges=np.vstack([tri[:,[0,1]],tri[:,[1,2]],tri[:,[2,0]]]).astype(int)
edges=edges[zone[edges[:,0]]|zone[edges[:,1]]]
g=coo_matrix((np.ones(len(edges)),edges.T),shape=(N,N)).tocsr()
L=diags(g.sum(1).A[:,0])-g
def diffuse(pos,amount):
 return spsolve((diags(np.ones(N))+diags(amount)@L).tocsc(),pos)
ww=diffuse(arm.astype(float),mask*9)
def affine(amount,w):
 u=np.column_stack([h,np.ones(N)])
 return diffuse(np.column_stack([u*(1-w[:,None]),u*w[:,None]]),mask*amount)

ids=np.nonzero(mask>0)[0]

def normal(v):
 return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-10)
def basis(axis,front):
 a=normal(np.array(axis))
 r=normal(np.cross(a,front))
 return np.column_stack([r,a,np.cross(r,a)])
base=basis([6.1,-28.3,-1.8],[0,0,1.])
def matrix(d,f):
 return basis(d,f)@base.T
# Include one ring outside the moving area.
sel=np.unique(edges.ravel())
tr=np.full(N,-1)
tr[sel]=np.arange(len(sel))
G=g[sel,:][:,sel].tocsr()
deg=G.sum(axis=1).A
G=diags(1/np.maximum(deg[:,0],1))@G
t=tr[tri]
t=t[np.all(t>=0,axis=1)]
flip=rest[sel[t[:,0]],0]<0
t[flip]=t[flip,::-1]
h0=h[sel].astype(float)
m=mask[sel,None]
mw=(ww[sel,None]*m+arm[sel,None]*(1-m))
# Follow a representative overhead pull in small steps. Each pass relaxes
# the welded one-ring graph against humeral and upper thorax envelopes.
# Projection uses a mix of the area normal and the moving radial direction.
def field(d,f,stages=18):
 R=matrix(d,f)
 delta=Rotation.from_rotvec(Rotation.from_matrix(R).as_rotvec()/stages).as_matrix()
 pos=h0.copy()
 D=np.eye(3)
 for stage in range(stages):
  D=delta@D
  axis=D@base[:,1]
  pos+=(pos@delta.T-pos)*mw*.62
  target=h0+arm[sel,None]*(h0@D.T-h0)
  for step in range(40):
   A,B,C=pos[t[:,0]],pos[t[:,1]],pos[t[:,2]]
   norm=np.cross(B-A,C-A)
   n=normal(np.column_stack([np.bincount(t.ravel(),np.repeat(nc,3),minlength=len(pos)) for nc in norm.T]))
   # inflate a minimal surface around the humerus and across both axillary folds
   along=pos@axis
   r=np.linalg.norm(pos-np.clip(along,0,22)[:,None]*axis,axis=1)
   rad=7.65-.103*np.clip(along,0,22)
   pressure=np.clip(.10*(rad-r)+.02,-.002,.38)
   spread=np.column_stack([pos[:,0]+12, np.maximum(0,pos[:,1]+1),pos[:,2]])
   torso=normal(spread)*np.clip(8.7-np.linalg.norm(spread,axis=1),0,1.3)[:,None]
   radial=normal(pos-np.clip(along,0,29)[:,None]*axis)
   push=(G@pos-pos)*.78+.18*torso+(.40*n+.6*radial)*pressure[:,None]
   pos=pos+m*push+(target-pos)*.12*(1-m)
 # store basis points in each anchor's local frame
 a=smooth((pos@axis-1)/16)[:,None]
 out=np.zeros((N,8))
 out[sel,:3]=pos*(1-a)
 out[sel,4:7]=pos@D*a
 return out
e=field([.17,.97,.16],[-.47,.24,-.85])
# Pre-smooth anchor coordinates instead of iterating on the phone.
low=affine(6,ww)
# u16 index and blend, then two pairs of xyz offsets per target.
# 1/768 cm resolution with a signed range of 42 cm.
cols=[0,1,2,4,5,6]
offsets=np.rint(np.column_stack([low[ids][:,cols],e[ids][:,cols]])*768)
assert np.max(np.abs(offsets))<32768 and ids.max()<65536
packed=np.column_stack([ids,np.rint(mask[ids]*65535),offsets]).astype('<i2')
patch=tag[inv].tobytes()+bytes(1)+packed.tobytes()
motion=gzip.compress(b[4046156:9730636],compresslevel=9,mtime=0)
source=public/'model4322.js'
js=source.read_text()
for key,data in [('shoulders',patch),('motion',motion)]:
    path='/assets/'+key+'-'+sha256(data).hexdigest()[:12]+'.bin'
    (public/path[1:]).write_bytes(data)
    js,count=re.subn('("'+key+'": ")[^"]+',r'\g<1>'+path,js,count=1)
    assert count==1
    print(key,len(data),path)
# The old shoulder generator is retained for reproducing the registration.
if 'patchBytes=' not in js:
    source.write_text(js)
else:
    print('Registration only. Rebuild the live geometry using tools/anatomy/build.py.')
