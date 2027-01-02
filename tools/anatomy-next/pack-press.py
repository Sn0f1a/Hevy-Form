"""Bake shoulder offsets for both head topologies. Run as a standalone tool."""
import numpy as np
from scipy import sparse
from scipy.sparse.linalg import factorized
from pathlib import Path
import tempfile
import subprocess
import os

here=Path(__file__).resolve().parent
output=here.parents[1]/'public/anatomy-lab/press.bin'
angles=[65,82,94,100,107,118,130,142,153,162]
temp=tempfile.TemporaryDirectory()
os.chdir(temp.name)
subprocess.run(['node',str(here/'press-frames.cjs'),*map(str,angles)],check=True)
p=np.fromfile('rest.bin','f').astype(float).reshape(-1,3)
idx=np.fromfile('index.bin',np.uint16).reshape(-1,3).astype('i')
x,y,z=p.T
region=(abs(x)>70)&(y>1150)&(y<1515)
edges=idx[:,[0,1,1,2,2,0]].reshape(-1,2)
edges=edges[region[edges].any(axis=1)&(edges[:,0]<edges[:,1])]
ids,edges=np.unique(edges,return_inverse=True)
i,j=edges.reshape(-1,2).T
delta=p[ids[i]]-p[ids[j]]
n=len(ids)
length=np.linalg.norm(delta,axis=1)[:,None]
row=np.arange(len(i))
G=sparse.coo_matrix((np.tile([1.,-1.],len(i)),(row.repeat(2),np.stack([i,j],axis=1).ravel())),shape=(len(i),n)).tocsc()
A=G.T@G
pin=.006+4*(np.clip((1220-y[ids])/70,0,1)**2)+1e6*(1-region[ids])
solver=factorized(1.25*A+sparse.diags(pin))
def solve(t):
 # Split the local edge projection from the global sparse solve. Penalize
 # deviation from both the smoothed pose and its original edge vectors.
 # Limit stretching and retain a positive component in the posed direction.
 q=t[ids].astype(float)
 goal=q.copy()
 f=G@q
 u=0; base=pin[:,None]*goal+.25*(A@goal)
 for k in range(180):
  v=G@q+u
  ratio=np.linalg.norm(v,axis=1)[:,None]/length
  h=v*np.clip(ratio,0,2.12)/np.maximum(.0001,ratio)
  h+=f*np.maximum(0,.35*length/np.linalg.norm(f,axis=1)[:,None]-(h*f).sum(axis=1)[:,None]/(f*f).sum(axis=1)[:,None])
  q=solver(G.T@(h-u)+base)
  u=u+G@q-h
 out=t.copy()
 out[ids]=q
 lens=np.linalg.norm(q[i]-q[j],axis=1)/length.ravel()
 print(len(ids),len(q[abs(q-goal).max(axis=1)>.05]),abs(q-goal).max(),'stretch',lens.min(),lens.max(),flush=True)
 return out
base=np.fromfile('map.bin','i')
keys=[]
for a in angles:
 t=np.fromfile(str(a)+'.bin','f').reshape(-1,3)
 raw=np.fromfile('raw'+str(a)+'.bin','f').reshape(-1,3)
 keys.append(np.rint((solve(t)-t)*32)+np.rint((t-raw)*32))
q=np.stack(keys,axis=1).astype('<i2')

used=np.where(q.any(axis=(1,2)))[0]
rev=np.full(len(p),-1)
rev[base[base>=0]]=np.where(base>=0)[0]
assert min(rev[used])>=0
with open(output,'wb') as file:
 np.array([len(angles),len(used),*angles],'<u2').tofile(file)
 np.stack([used,rev[used]],axis=1).astype('<u2').tofile(file)
 q[used].tofile(file)
