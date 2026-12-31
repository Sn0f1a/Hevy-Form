"""Generate three head-only shape keys against the locked, packed study mesh."""
import argparse
from pathlib import Path
import struct
import numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates
from face import face_depth
from posture import ease
from light import occlusion


lab=Path(__file__).resolve().parents[2]/'public/anatomy-lab'


def head(p,soft):
    x,y,z=p.T
    result=p.copy()
    # Only the anterior face, feathered before reaching the jaw and temples.
    mask=(y>1568)&(y<1742)&(z>59)&(abs(x)<65)
    lateral,height,w=np.abs(x[mask]),y[mask],z[mask]
    u,v=lateral,height
    weight=ease((v-1568)/20)*ease((1742-v)/30)*ease((65-u)/16)*ease((w-59)/30)
    # Space the landmarks in the anterior plane without widening the skull.
    orbital=np.exp(-((v-1676)/21)**2)
    mouth=np.exp(-((v-1610)/14)**2)
    v=height-3.6*orbital+3.1*mouth
    u=lateral*(1-(.072*orbital+.069*mouth)*ease((58-lateral)/18))
    sy,sx=np.mgrid[1560:1758,-74:75].astype('f')
    source=face_depth(abs(sx),sy)
    def smooth(radius):
        return map_coordinates(gaussian_filter(source,radius),[v-1560,u+74],order=3)
    def g(cx,cy,sx,sy):
        return np.exp(-((u-cx)/sx)**2-((v-cy)/sy)**2)
    # Give the softer study its own identifiable eyes, nose and lips.
    target=smooth(5.9 if soft else 3.75)
    lid=1674.5+.077*(u-32)-1.9*np.exp(-((u-32)/11)**2)
    taper=ease((u-14)/9)*ease((50-u)/8)
    target+=taper*(2.15*g(31,lid+3.1,18,4.7)-2.15*g(32,lid,22,1.58))
    target+=.9*g(37,lid-4.3,15,4.6)
    target-=.9*g(31,lid+8.5,17,3.8)
    target+=1.2*g(33,1692-.008*(u-30)**2,23,6)
    target+=1.3*g(13,1642,6,6)-2.3*g(10,1637,4.5,2.4)
    line=1610+.65*np.exp(-((u-6)/5)**2)-.5*np.exp(-((u-19)/6)**2)
    line+=1.3*(u/26)**2
    target-=2.25*g(0,line,25,1.62)*ease((28-u)/7)
    target+=1.25*g(0,line-4,17,4.5)+.6*g(7,line+4,17,4)
    target+=1.8*g(37,1633,23,23)
    if soft:
        target+=1.7*g(0,1647,10,14)+1.4*g(0,1607,21,6)
        target+=1.4*g(37,1642,17,26)
    else:
        target-=.66*g(47,1626,12,17)
    result[mask,2]+=weight*(target-face_depth(lateral,height))
    # Strengthen the mandibular angle and carry a soft ridge forward to
    # the chin. Restrict changes to the jaw above the cervical junction.
    side=np.abs(x)
    boundary=1595.-.29*(z-10)
    distance=y-boundary
    gate=ease((y-1569)/13)*ease((z+12)/35)*ease((114-z)/25)
    angle=ease((side-20)/25)*gate
    ridge=np.exp(-((distance-5)/17)**2)
    beneath=np.exp(-((distance+12)/11)**2)
    result[:,0]+=np.sign(x)*angle*((3.45 if soft else 4.45)*ridge-2.25*beneath)
    chin=ease((y-1569)/10)*np.exp(-((y-1581)/10)**2-(side/27)**2)*ease((z-77)/22)
    result[:,2]+=2.5*chin
    # Carry the zygomatic arch from the lateral orbital rim towards the
    # temporal bone. Retain the masseter volume near the mandibular angle.
    strength=.78 if soft else 1.
    lateral=ease((side-26)/25)*ease((82-side)/12)*ease((z-10)/40)
    arch=np.exp(-((y-1654+.11*(z-61))/16)**2)
    hollow=np.exp(-((y-1626-.13*(z-60))/19)**2)
    result[:,0]+=np.sign(x)*strength*lateral*(2.65*arch-1.85*hollow)
    malar=np.exp(-((side-49)/18)**2)*ease((z-44)/39)
    result[:,2]+=strength*malar*(3.0*arch-1.2*hollow)
    # Lift the soft submental plane and recess its junction with the neck.
    # Preserve the front and tip of the chin, larynx and posterior cervical line.
    upper=ease((y-1525)/23)*ease((1591-y)/24)
    floor=upper*ease((z-8)/34)*ease((104-z)/35)*ease((64-side)/30)
    lift=np.exp(-((y-1560)/23)**2-((z-61)/41)**2)
    recess=np.exp(-((y-1554)/26)**2-((z-52)/30)**2)
    result[:,1]+=floor*lift*(11.8 if soft else 13.8)
    result[:,2]-=floor*recess*(10.5 if soft else 12.5)
    result[:,0]-=np.sign(x)*upper*ease((z-2)/24)*ease((82-z)/32)*ease((side-14)/27)*ease((64-side)/8)*4.5
    return np.rint(result*16).astype('<i2')


def natural(p,sculpted,triangles):
    """Refine the profile, globe and pinna as a single additional shape."""
    result=sculpted.astype('f')/16
    x,y,z=p.T
    mask=(y>1570)&(y<1735)&(z>46)&(abs(x)<69)
    u,h,w=abs(x[mask]),y[mask],z[mask]
    weight=ease((h-1570)/19)*ease((1735-h)/27)*ease((69-u)/14)*ease((w-46)/32)
    sy,sx=np.mgrid[1560:1758,-74:75].astype('f')
    source=face_depth(abs(sx),sy)
    def g(a,b,c,d):
        return np.exp(-((u-a)/c)**2-((h-b)/d)**2)
    def smooth(radius):
        return map_coordinates(gaussian_filter(source,radius),[h-1560,u+74],order=3)
    plane=smooth(4.65)
    # Convex lid margins and a recessed crease following the open eye.
    t=(u-32.5)/15.4
    arch=np.maximum(0,1-t*t)
    eye=1676.8+.106*(u-32.5)
    upper=eye+4.65*arch*(1-.18*t)
    lower=eye-4.1*arch*(1+.18*t)
    fade=ease((1.17-abs(t))/.38)
    plane+=-1.6*g(32,eye,19,12)+1.7*g(32,eye,9.7,7.8)
    plane+=fade*(1.65*g(32,upper+1,19,2.4)+1.05*g(32,lower-1.1,18,2.5))
    plane-=fade*(1.4*g(32,upper+4.5,17,1.8)+.78*g(33,lower-5.7,19,3.2))
    plane+=3.8*g(27,1689-.006*(u-29)**2,25,7.3) + .82*g(9,1685,7,10)
    # Fit the palpebral opening to an ellipsoidal cap. The orbital rim
    # continues over it, with a narrow edge where each lid leaves the globe.
    rr=((u-32.5)/15.9)**2+((h-eye-.45)/12.1)**2
    cornea=89.85+11.6*np.sqrt(np.maximum(.01,1-rr))-.084*(u-32.5)
    margin=np.minimum(upper-h,h-lower)
    cover=ease((margin+4.4)/4.45)*ease((1.05-abs(t))/.40)
    plane+=cover*(cornea-plane)
    plane+=fade*(.63*g(32,upper+1,19,1.3)+.36*g(32,lower-1,18,1.4))
    # Retain nasal relief from detail.py. The cheeks blend into the
    # lateral alar grooves and the sides of the philtrum.
    plane+=2.0*g(0,1661,7,23)+2.9*g(0,1646,9,7)
    plane+=1.85*g(13.5,1642,5.6,6.3)-2.15*g(9,1637,4.7,2.25)
    plane+=.9*g(4,1626,3,7)-.55*g(0,1625,3,8)
    plane+=2.75*g(43,1651,20,20)+.94*g(42,1622,19,22)
    # Closed, relaxed mouth. Taper both vermilion borders at the corners.
    line=1609.2+.67*np.exp(-((u-6)/5)**2)-.45*np.exp(-((u-16)/7)**2)+1.2*(u/26)**2
    fade=ease((28-u)/10)
    plane+=fade*(2.7*g(7,line+3.45,17,3.3)+3.6*g(0,line-4,20,4.1)-2.15*g(0,line,35,1.46))
    plane-=1.01*g(25,1610,4.5,3.5)+1.45*g(0,1597,14,4.4)
    plane+=3.85*g(0,1583,24,12)
    plane+=1.55*g(0,1607,22,10)-1.9*g(0,1627,13,9)
    # Fill the lower cheek where the oral plane joins the masseter.
    plane+=1.3*g(27,1622,19,20)-.95*g(20,1632,5.5,10)
    target=w+plane-face_depth(u,h)
    result[mask,2]+=weight*(target-result[mask,2])
    # Taper the lower masseter without moving the chin, throat or ears.
    side=ease((abs(x)-23)/31)*ease((y-1569)/17)*ease((z+10)/34)*ease((108-z)/38)
    side*=np.exp(-((y-1596+.22*(z-10))/23)**2)
    result[:,0]-=np.sign(x)*side*4.8*ease((1628-y)/15)
    # Carry the front of the chin into a short, nearly flat submental
    # plane, stopping before either the larynx or the mandibular angle.
    floor=ease((1590-y)/21)*ease((y-1540)/22)*ease((z-35)/36)
    floor*=ease((56-abs(x))/32)
    result[:,2]+=floor*(3.25*ease((z-61)/25)-1.55*ease((86-z)/23))
    result[:,2]+=1.45*floor*ease((z-90)/16)*np.exp(-((y-1571)/7.5)**2)
    result[:,1]+=floor*1.15*ease((102-z)/24)
    # The outer rim needs a back surface. First flare the helix, then
    # fold the rear strip forward towards the mastoid and back out again.
    # Preserve connectivity, the tragus and the root at the face.
    h=y-1664
    s=z-16+.21*h
    base=75.1+.053*h-.0015*h*h+.058*s-.00185*s*s
    band=ease((h+28)/22)*ease((34-h)/17)
    blend=band*ease((abs(x)-65)/6)*ease((s+32)/9)*ease((2-s)/13)
    flare=5.8*blend*ease((abs(x)-base-1)/10)
    outward=abs(x)+flare-base
    fold=11.8*ease((outward+1)/4)-17.9*ease((outward-4)/9)
    result[:,0]+=np.sign(x)*flare
    result[:,2]+=blend*fold
    # Round off the folded helix and the underside of the chin along
    # mesh edges. Preserve the attachment, concha and mandibular angle.
    from scipy.sparse import coo_matrix
    edges=np.vstack([triangles[:,[j,(j+1)%3]] for j in range(3)])
    graph=coo_matrix((np.ones(len(edges)),edges.T),shape=(len(p),len(p))).tocsr()
    jaw=floor*ease((104-z)/10)*ease((z-57)/18)
    result[:,1]+=2.85*jaw*np.exp(-((z-93)/11)**2)
    # Leave pinna heights locked to the original sample rows.
    amount=.56*blend[:,None]*[1,0,1]+.35*jaw[:,None]
    degree=np.array(graph.sum(axis=1))
    for _ in range(5):
        result+=(graph@result/degree-result)*amount
    return np.rint(result*16).astype('<i2')


def generate(base,destination,folder=None):
    raw=base.read_bytes()
    signature,n,m=struct.unpack_from('<4sII',raw)
    assert signature==b'HFA2'
    original=np.frombuffer(raw,'<i2',3*n,12).reshape(n,3)
    faces=np.frombuffer(raw,'<u2',3*m,12+6*n).reshape(m,3).astype(int)
    point=original.astype('f')/16
    shapes=[head(point,soft) for soft in (False,True)]
    shapes.insert(0,natural(point,shapes[0],faces))
    ids=np.flatnonzero(np.any(np.asarray(shapes)!=original,axis=(0,2)))
    assert np.all(point[ids,1]>1525)
    under=point[ids][point[ids,1]<=1568]
    assert np.all((abs(under[:,0])<65)&(under[:,2]>2))
    record=np.zeros((len(ids),12),'<u2')
    record[:,0]=ids
    # Preserve the former normal filter and occlusion domain for each
    # previous style when only the new shape modifies a vertex.
    legacy=np.any(np.asarray(shapes[1:])!=original,axis=(0,2))
    record.view(np.uint8)[:,23]=legacy[ids]
    for j,key in enumerate(('natural','sculpt','soft')):
        mesh=shapes[j]
        shade=occlusion(mesh.astype('f')/16,faces)
        record[:,1+3*j:4+3*j]=mesh[ids]
        record.view(np.uint8)[:,20+j]=shade[ids]
        if folder:
            folder.mkdir(parents=True,exist_ok=True)
            data=bytearray(raw)
            data[12:12+6*n]=mesh.tobytes()
            (folder/(key+'.bin')).write_bytes(data)
    destination.write_bytes(struct.pack('<4sII',b'HFF3',n,len(ids))+record.tobytes())
    print(destination,len(ids),'head vertices',destination.stat().st_size,'bytes')


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--check-dir',type=Path)
    args=parser.parse_args()
    generate(lab/'body.bin',lab/'faces.bin',args.check_dir)
