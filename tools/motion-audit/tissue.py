"""Generate the shared anatomical ID, confidence and fibre lookup table.

Run from the root using NumPy and Pillow. Use the actual UV-triangle mapping
so the silhouette, hit test and exercise highlights all use the same labels.
The curves are illustrative, expressed in the model's rest centimetres.
"""
from pathlib import Path
from hashlib import sha256
from io import BytesIO
import numpy as np
import sys
from PIL import Image

public=Path(__file__).resolve().parents[2]/'public'
binary=(public/'body4322.bin').read_bytes()
table=np.array(Image.open(public/'assets/atlas.000c27cf439b.png'))
xyz=np.frombuffer(binary,'<f4',56923*3).reshape(-1,3)
uv=np.frombuffer(binary,'<u2',56923*2,3363076).reshape(-1,2).astype(float)/65535
uv[:,1]=1-uv[:,1]
uv*=len(table)
joint=np.frombuffer(binary,'<u2',56923*4,1883076).reshape(-1,4)[:,0]
arm=np.isin(joint,[3,4,5,9,10,11])
tri=np.frombuffer(binary,'<u4',300000,683076).reshape(-1,3)
x,y,z=xyz.T
x=abs(x)
roi=((x<9)&(y>51)&(y<87))|((x>10)&(x<25)&(y>111)&(y<138)&(z>-5))
rebind='--rebind' in sys.argv
if rebind:
    roi|=(x>4)&(x<33)&(y>108)&(y<146)
coords=np.column_stack([xyz,arm])

# Interpolate model coordinates at the centre of each affected texel.
def samples():
    for face in tri[roi[tri].any(axis=1)]:
        corners=uv[face]
        (ax,ay),(bx,by),(cx,cy)=corners
        det=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
        if abs(det)<1e-8: continue
        lo,bot=corners.min(axis=0).astype(int)
        hi,top=np.ceil(corners.max(axis=0)).astype(int)
        j,i=np.mgrid[bot:top,lo:hi]
        dx,dy=i+.5-ax,j+.5-ay
        u=((cy-ay)*dx-(cx-ax)*dy)/det
        v=((bx-ax)*dy-(by-ay)*dx)/det
        keep=(u>=0)&(v>=0)&(u+v<=1)
        if not keep.any(): continue
        a,b,c=coords[face]
        pos=a+u[keep,None]*(b-a)+v[keep,None]*(c-a)
        yield np.column_stack((j[keep],i[keep],pos))

j,i,x,y,z,limb=np.concatenate(list(samples())).T
i,j=i.astype(int),j.astype(int)
x=abs(x)
label,strength,fibre=table[j,i,:3].T.astype(float)
def step(a,b,t):
    v=np.clip((t-a)/(b-a),0,1)
    return v*v*(3-2*v)

# Visible lower slips converge obliquely toward the fold. End at the
# thorax, leaving the neighbouring arm and pectoralis on their own labels.
slip=np.zeros_like(y)
strand=np.zeros_like(y)
for k in range(4):
    tip=7.1+.25*k
    t=step(-1.6,tip,z)
    centre=117.8+3.20*k+.50*(5-z)+.012*(z-4)**2
    width=(1.20+.40*t)*(1-step(tip-2.6,tip,z)*.88)
    d=y-centre
    band=(1-step(.52*width,width+.09,abs(d)))*step(-1.55,-.2,z)*(1-step(tip-.82,tip,z))
    strand=np.where(band>slip,128+21*np.sin(14*d/(.81+.19*t)),strand)
    slip=np.maximum(slip,band)
slip*=step(12.1,13.8,x)*(1-step(16.27,18.35,x))*(1-step(.01,.37,limb))
ribs=(label==44)|(((label==63)|(label==15))&(slip>0))
label[ribs]=np.where(slip[ribs]>.01,44,63)
strength[ribs]=np.round(slip[ribs]*255)
fibre[ribs]=np.round(np.where(slip[ribs]>.01,strand[ribs],128))

# Blend the proximal medial strap into the pelvis with a curved edge.
# Keep the more anterior sartorius and hip flexors untouched.
# Follow the medial plane through the otherwise unlabelled rectangle.
inner=((label==63)|(label==41)|(label==40))&(y>64)&(y<82.5)&(z<5)&(z>-6)&(x<4)
w=step(64,72,y)*(1-step(2.6,4,x))*step(-6,-3.2,z)*(1-step(3,5,z))
line=1.25-.27*(y-74)
width=2.2-.65*step(75,81,y)
strap=(1-step(.72*width,width,abs(z-line)))*(1-step(76,81,y+.38*(z-line)**2))
medial=step(line+.76*width,line+width+.35,z)*(1-step(74,81,y+.12*(z-3)**2))
newlabel=np.where(z>line+width,40,41)
strength[inner]=((1-w)*strength+w*255*np.maximum(strap,medial))[inner]
change=inner&((label==63)|(w>.5))
label[change]=newlabel[change]
fibre[change]=(128+16*np.sin(14*(z-line)))[change]
gracilis=label==41
adductor=label==40
centre=1.36+.157*(81-y)
edge=abs(x-centre)
prox=1-step(76.4,82.6,y+.94*edge+.08*(z+4)**2)
strength[gracilis]*=(prox*step(51,58,y))[gracilis]
strength[adductor]*=(1-step(74,82.5,y+.09*(z-6)**2))[adductor]
ham=(label==35)&(x<6)&(y>76)
strength[ham]*=(1-step(79.4,84.6,y+.28*(x-3)**2))[ham]
# Suppress sub-pixel colour bleed across UV island edges.
strength[(label==41)&(y>81.5)]=0
if rebind:
    # Preserve the registration coordinates. Do not project these boundaries
    # onto a moving arm or choose a muscle by its proximity in the current pose.
    # Fade the shorter belly into the distal tendon, narrow both upper-arm
    # groups medially, and separate their fibres from the rib cage.
    anterior=(label==5)|(label==6)
    posterior=(label==8)|(label==9)
    upper=anterior|posterior
    local=x-26.1+.21*(y-116.7)
    taper=step(116.8,121.3,y-.09*local**2)*step(141,136,y)
    taper*=step(.12,.79,limb)*step(16.8,20.7,x)
    strength[upper]*=taper[upper]
    # The posterior axillary fold sweeps from the lateral thorax
    # towards the humerus. Follow its curve instead of a vertical cut.
    rib=step(.73,.05,limb)
    arc=123.6+.94*(x-10)-.059*(x-15)**2
    distance=y-arc
    size=1.2+5.25*step(20,11,x)
    tip=step(11,15.2,x)*step(19.72,18.64,x)*step(-2.2,-4.65,z)*rib
    tip*=step(size+.4,.68*size,abs(distance))
    extend=((label==63)|(label==24)|((label==8)&(limb<.35)))&(tip>.015)
    old=np.where(label==24,strength,0)
    add=extend&(255*tip>old)
    label[add]=24
    strength[add]=255*tip[add]
    fibre[add]=128+15*np.sin(12*distance[add])
    lat=label==24
    strength[lat]*=(rib*step(19.86,17.92,x+.041*distance**2*step(11,16,x)))[lat]
    strength[np.isin(label,[0,1,22,23,44,47])]*=rib[np.isin(label,[0,1,22,23,44,47])]
data=np.column_stack([label,strength,fibre]).round().clip(0,255).astype('uint8')
changed=(table[j,i,:3]!=data).any(axis=1)
table[j,i,:3]=data
inside=np.zeros(table.shape[:2],dtype=bool)
inside[j,i]=True
for dx,dy in [(1,1),(1,-1),(-1,1),(-1,-1),(0,-1),(-1,0),(1,0),(0,1)]:
    xx,yy=i[changed]+dx,j[changed]+dy
    valid=(xx>=0)&(xx<len(table))&(yy>=0)&(yy<len(table))
    xx,yy=xx[valid],yy[valid]
    pad=~inside[yy,xx]
    table[yy[pad],xx[pad]]=table[yy[pad]-dy,xx[pad]-dx]
out=BytesIO()
Image.fromarray(table).save(out,format='PNG',compress_level=8)
raw=out.getvalue()
path=public/'assets'/('atlas.'+sha256(raw).hexdigest()[:12]+'.png')
path.write_bytes(raw)
print(path,len(raw))
