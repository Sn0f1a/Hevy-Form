"""Rebuild both the render mesh and its welded solver. Run from repository root."""
from pathlib import Path
import numpy as np
from hashlib import sha256
import json,re,gzip
from sculpt import step,unit,torso,face,bell,spot

here=Path(__file__).resolve().parent
public=here.parents[1]/'public'
binary=(public/'body4322.bin').read_bytes()
D,A=json.loads((here/'registration.json').read_text())
def data(obj,key,kind='f',width=3):
    offset,size=obj[key]
    return np.frombuffer(binary,'<'+kind,size//np.dtype(kind).itemsize,offset).reshape(-1,width).squeeze()
def put(name,content):
    path='/assets/'+name+'-'+sha256(content).hexdigest()[:12]+'.bin'
    (public/path[1:]).write_bytes(content)
    return path

inv=data(A,'inv','I',1)
rest=data(A,'p').astype(float)
tri=data(D,'i','I')
old=(public/'assets/shoulders-a32f6ab5b9b2.bin').read_bytes()
tags=np.frombuffer(old,'u1',len(inv))
arm=np.zeros(len(rest));np.maximum.at(arm,inv,tags>0)
x,y,z=rest.T
co,si=np.cos(np.pi/18),np.sin(np.pi/18)
v=(abs(x)-12.6)*si+z*co
head=(y>152.5)&(abs(x)<10)
feet=(v>11.6)&(y<7)
cut=head|feet
base=tri[~cut[inv[tri]].any(1)]
live=np.unique(base)
used=np.unique(inv[live])
remap=np.full(len(rest),-1)
remap[used]=np.arange(len(used))
alias=np.full(len(inv),-1)
alias[live]=np.arange(len(live))
index=alias[base]
weld=remap[inv[live]]
# Extract ordered seam loops after the three cuts, across UV islands.
edges=weld[index][:,[0,1,1,2,2,0]].reshape(-1,2)
_,idx,counts=np.unique(edges.min(1)*len(rest)+edges.max(1),return_index=True,return_counts=True)
rim=edges[idx[counts==1]]
chain={b:a for a,b in rim}
assert len(chain)==len(rim)
loops=[]
while chain:
    ring=[next(iter(chain))]
    while (j:=chain.pop(ring[-1]))!=ring[0]:ring.append(j)
    loops.append(ring)
assert len(loops)==3
points=torso(rest,arm)[used].tolist()
colors=[1.]*len(points)
joint=[0]*len(points)
faces=[]
def add(q,bone,tone=1):
    ids=list(range(len(points),len(points)+len(q)))
    points.extend(q);colors.extend(np.broadcast_to(tone,len(q)));joint.extend([bone]*len(q))
    return ids
def stitch(a,b):
    # Monotone zipper for two closed rings of different resolution.
    i=j=0
    while i<len(a) or j<len(b):
        l=a[i%len(a)];r=b[j%len(b)]
        if (i+.5)*len(b)<(j+.5)*len(a):
            i+=1;faces.append((l,a[i%len(a)],r))
        else:
            j+=1;faces.append((l,b[j%len(b)],r))
def cap(last,pt,bone):
    pole=add([pt],bone)[0]
    for j,k in enumerate(last):faces.append((k,last[(j+1)%len(last)],pole))
def connect(loop,new,project):
    # Parameterise the old cut by polar angle and align seam orientation.
    a,b=project(np.array([points[i] for i in loop])),project(np.array([points[i] for i in new]))
    direction=np.sign(np.median(np.diff(np.unwrap(a)))*np.median(np.diff(np.unwrap(b))))
    start=np.argmin(abs(np.angle(np.exp(1j*(a-b[0])))))
    shifted=loop[start:]+loop[:start]
    if direction<0:shifted=shifted[:1]+shifted[:0:-1]
    # The uneven source cut is not uniformly sampled. Match arcs by angle.
    u=np.unwrap(project(np.array([points[i] for i in shifted])))
    w=np.unwrap(b)
    sign=np.sign(w[-1]-w[0])
    u=np.r_[0,np.maximum.accumulate((u[1:]-u[0])*sign),2*np.pi]
    w=np.r_[0,(w[1:]-w[0])*sign,2*np.pi]
    n=len(faces);i=j=0
    while i<len(shifted) or j<len(new):
        l=shifted[i%len(shifted)];r=new[j%len(new)]
        if j==len(new) or (i<len(shifted) and u[i+1]<w[j+1]):
            i+=1;faces.append((l,shifted[i%len(shifted)],r))
        else:
            j+=1;faces.append((l,new[j%len(new)],r))
    return n,direction
def forefoot(loop,sign):
    bone=15 if sign<0 else 16
    def xyz(u,y,v):
        return [sign*(12.6+u*co+v*si),y,v*co-u*si]
    def local(q):
        return np.arctan2(q[:,1]-1.89,(np.abs(q[:,0])-12.6)*co-q[:,2]*si)
    # Opposite sides of each interior rail are shared by neighbouring toes.
    cuts=[-4.86,-2.14,-.11,1.67,3.30,4.75]
    rails=[]
    for j,u in enumerate(cuts):
        height=1.44-.086*j
        rail=add([xyz(u,1.67+height*t,12.76-.038*j*j) for t in np.linspace(-1,1,5)],bone)
        rails.append(rail)
    upper=[];lower=[];roots=[]
    for j,(u0,u1) in enumerate(zip(cuts,cuts[1:])):
        def side(t):
            return add([xyz(u0+(u1-u0)*a,1.67+t*(1.44-.086*(j+a)+.20*np.sin(a*np.pi)),12.76-.038*(j+a)**2) for a in np.arange(1,6)/6],bone)
        top=side(1);bottom=side(-1)
        upper+=top+[rails[j+1][-1]];lower+=bottom+[rails[j+1][0]]
        roots.append(rails[j][::-1]+bottom+rails[j+1]+top[::-1])
    boundary=rails[0][::-1]+lower+rails[-1][1:]+upper[:-1][::-1]
    n,orient=connect(loop,boundary,local)
    for j,root in enumerate(roots):
        c=.5*(cuts[j]+cuts[j+1])
        radius=(cuts[j+1]-cuts[j])*.475
        reach=[17.99,17.64,16.91,16.11,15.23][j]
        depth=12.76-.038*(j+.5)**2
        # The ring at the nail fold leads into a rounded distal pad.
        last=root
        for t in [.10,.22,.35,.47,.60,.71,.79,.86,.92,.966,.99]:
            ring=[];tone=[]
            end=np.sqrt(max(0,1-(max(t-.75,0)/.25)**2))
            width=radius*(.99-.14*t+.035*bell((t-.36)/.12)+.053*bell((t-.73)/.12))*end
            height=(1.34-j*.088)*(.99-.24*t+.064*bell((t-.40)/.11))*end
            for i,k in enumerate(root):
                th=np.pi*.8+2*np.pi*i/len(root)
                a,b=np.cos(th),np.sin(th)
                u=c+width*a*(1+.09*b*b)-(.10+.068*j)*t
                y=1.66-.088*j*t+.045*np.sin(t*np.pi*2)+height*b*(1+.08*a*a)
                v=depth+(reach-depth)*t
                position=np.array(xyz(u,y,v))
                ring.append(position+(points[k]-position)*.36*(1-step(.08,.27,t)))
                tone.append(1-.17*bell((t-.42)/.07)*max(b,0))
            ids=add(ring,bone,tone);stitch(last,ids);last=ids
        cap(last,xyz(c-(.10+.068*j),1.66-.088*j,reach),bone)
    if orient<0:faces[n:]=[f[::-1] for f in faces[n:]]

for loop in loops:
    if points[loop[0]][1]<10:forefoot(loop,np.sign(points[loop[0]][0]));continue
    last=None
    for ring,color in face():
        ids=add(ring,2,color)
        if last is None:n,orientation=connect(loop,ids,lambda q:np.arctan2(q[:,0],q[:,2]))
        else:stitch(last,ids)
        last=ids
    cap(last,[0,175.08,-.67],2)
    if orientation<0:faces[n:]=[f[::-1] for f in faces[n:]]
P=np.array(points);tone=np.array(colors)
# Use the existing UV representative on the original seam, one per new point.
rep=np.zeros(len(P),dtype=int)
rep[weld]=np.arange(len(live))
extra=np.arange(len(used),len(P))
rep[extra]=len(live)+np.arange(len(extra))
I=np.vstack([index,rep[np.array(faces)]])
W=np.r_[weld,extra];T=W[I]
allEdges=T[:,[0,1,1,2,2,0]].reshape(-1,2)
order=np.sort(allEdges,axis=1)
key=order[:,0]*len(P)+order[:,1]
edges,rev,cnt=np.unique(key,return_inverse=True,return_counts=True)
assert cnt.min()==cnt.max()==2
assert not np.any(np.bincount(rev,np.sign(allEdges[:,1]-allEdges[:,0])))
assert len(P)-len(edges)+len(T)==2
# The registered surface contains a tucked-in loop on either side of
# the axilla. Unfold it before computing normals, anchors and rest lengths.
from scipy.sparse import coo_matrix,diags
x,y,z=P.T;x=abs(x)
falloff=step(13,16.9,x)*step(23.5,19.5,x)*step(121,128,y)*step(147,140,y)*step(10,6.6,abs(z))
adj=coo_matrix((np.ones(len(allEdges)),allEdges.T),shape=(len(P),len(P))).tocsr()
adj=diags(1/adj.sum(1).A[:,0])@adj
for _ in range(24):
    P+=.64*falloff[:,None]*(adj@P-P)
a,b,c=P[T].transpose(1,0,2)
fn=np.cross(b-a,c-a);norm=np.zeros_like(P)
for j in range(3):np.add.at(norm,T[:,j],fn)
assert np.linalg.norm(fn,axis=1).min()>1e-8
norm=unit(norm)
print('Welded, render, faces, signed volume',len(P),len(W),len(T),np.sum(a*fn)/6)
# Reindex all solver attributes and render aliases together. New rigid parts
# keep their own skin weights. Toe bases hinge around the existing MTP axes.
payload=bytearray()
def write(meta,key,value,kind):
    raw=np.array(value,dtype='<'+kind).tobytes()
    meta[key]=[len(payload),len(raw)]
    payload.extend(raw);payload.extend(b'\0'*(-len(payload)%4))
def rigging(j,w):
    j=j.copy();w=w.copy()
    j=np.vstack([j,np.zeros((len(extra),4))]);w=np.vstack([w,np.zeros((len(extra),4))])
    j[len(j)-len(extra):,0]=np.array(joint)[extra]
    w[-len(extra):,0]=1
    for vtx,point in enumerate(extra,start=len(j)-len(extra)):
        if j[vtx,0]==2:continue
        X,Y,Z=P[point]
        a=step(11.65,15,(abs(X)-12.6)*si+Z*co)
        j[vtx,1]=8 if X<0 else 14
        w[vtx,0]=a;w[vtx,1]=1-a
    return j,w
d={'matrices':D['matrices']};art={}
J,F=rigging(data(D,'j','H',4)[live],data(D,'w','f',4)[live])
write(d,'p',P[W],'f');write(d,'i',I,'I')
write(d,'j',J,'H');write(d,'w',F,'f')
for key,fill in [('areas',255),('fade',0),('dqMix',255)]:
    write(d,key,np.r_[data(D,key,'B',1)[live],np.full(len(extra),fill)],'B')
# Unlabelled face and toe vertices share an empty atlas cell.
from PIL import Image
img=np.asarray(Image.open(public/'assets/atlas.a06c2e1ba8ef.png'))
assert img[-1,0,0]==63
write(d,'uv',np.vstack([data(D,'uv','H',2)[live],np.zeros((len(extra),2))]),'H')
write(d,'normal',np.round(norm[W]*32767),'h')
write(d,'tone',np.round(tone[W]*255),'B')
d.update(outer=d['p'],outerNormal=d['normal'])
end=len(payload)
J,F=rigging(data(A,'j','H',4)[used],data(A,'w','f',4)[used])
write(art,'p',P,'f');write(art,'j',J,'H');write(art,'w',F,'f')
write(art,'c',np.vstack([data(A,'c')[used],np.where((P[extra,1]>100)[:,None],[0,154,0],np.column_stack([np.sign(P[extra,0])*14.805,np.full(len(extra),1.85),np.full(len(extra),12.507)]))]),'f')
E=np.column_stack([edges//len(P),edges%len(P)])
# Joint length constraints are only needed around animated joints. The
# upper limb has a dedicated solve. Do not iterate over rigid head triangles.
top=P[E,1].max(1);bottom=P[E,1].min(1)
E=E[((bottom<113)&~(arm[used].take(np.minimum(E,len(used)-1)).any(1)&(top>78)&(E.max(1)<len(used)))) |
    ((bottom<158)&(top>149)&(abs(P[E,0]).min(1)<11))]
write(art,'e',E,'I');write(art,'l',np.linalg.norm(P[E[:,1]]-P[E[:,0]],axis=1),'f')
write(art,'m',np.r_[data(A,'m','f',1)[used],np.full(len(extra),.32)],'f')
write(art,'inv',W,'I');write(art,'i',T,'I')
# Carry through the seam correspondences from the earlier registration.
records=np.frombuffer(old,'<i2',offset=56924).reshape(-1,14).copy()
ids=records[:,0].view('uint16').astype(int);keep=remap[ids]>=0
records=records[keep];ids=ids[keep]
records[:,0]=remap[ids].astype('uint16').view('int16')
# Rest-space offsets follow the new contours in the low arm target. High
# targets are rebased below by the shoulder compiler.
from shoulder import anchors
records=anchors(rest,arm,ids,records,P[remap[ids]],data(A,"i","I"))
part=np.r_[tags[live],np.zeros(len(extra),dtype='u1')].tobytes()
patch=part+bytes(len(part)%2)+records.tobytes()
raw=bytes(payload)
manifest={"atlas":"/assets/atlas.a06c2e1ba8ef.png","skin":put('form',gzip.compress(raw[:end],compresslevel=6,mtime=0)),
          'motion':put('joints',gzip.compress(raw[end:],compresslevel=6,mtime=0)),
          'rig':put('complete',raw),'shoulders':put('girdle',patch)}
source=public/'model4322.js'
js=source.read_text()
for key,value in [('hfSkin439',d),('hfArticulation4314',art)]:
    js=re.sub(r'window\.'+key+r'=[^;]*;', 'window.'+key+'='+json.dumps(value,separators=(',',':'))+';',js,count=1)
block=re.search(r'const graphics = (\{[^}]+\})',js).group(1)
graphics={**json.loads(block),**manifest}
js=js.replace(block,json.dumps(graphics,indent=2))
js=re.sub(r'const surfaceEnd=\d+[^;]*;',f'const surfaceEnd={end},rigEnd={len(raw)},patchBytes={len(patch)};',js)
source.write_text(js)
print(manifest)
