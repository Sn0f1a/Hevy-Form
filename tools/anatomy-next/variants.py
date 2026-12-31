"""Generate two head-only shape keys against the locked, packed study mesh."""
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
    # Relax the auricle contour and narrow the outward flare of the helix.
    ear=ease((abs(x)-72)/16)*ease((y-1622)/20)*ease((1709-y)/25)*ease((63-abs(z))/22)
    result[:,0]-=np.sign(x)*(5.2 if soft else 3.8)*ear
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
    return np.rint(result*16).astype('<i2')


def generate(base,destination,folder=None):
    raw=base.read_bytes()
    signature,n,m=struct.unpack_from('<4sII',raw)
    assert signature==b'HFA2'
    original=np.frombuffer(raw,'<i2',3*n,12).reshape(n,3)
    faces=np.frombuffer(raw,'<u2',3*m,12+6*n).reshape(m,3).astype(int)
    point=original.astype('f')/16
    shapes=[head(point,soft) for soft in (False,True)]
    ids=np.flatnonzero(np.any((shapes[0]!=original)|(shapes[1]!=original),axis=1))
    assert np.all(point[ids,1]>1568)
    record=np.zeros((len(ids),6),'<u2')
    record[:,0]=ids
    for j,key in enumerate(('sculpt','soft')):
        mesh=shapes[j]
        shade=occlusion(mesh.astype('f')/16,faces)
        record[:,1+2*j:3+2*j]=mesh[ids][:,[0,2]]
        record[:,5]|=shade[ids].astype('<u2')<<(8*j)
        if folder:
            folder.mkdir(parents=True,exist_ok=True)
            data=bytearray(raw)
            data[12:12+6*n]=mesh.tobytes()
            (folder/(key+'.bin')).write_bytes(data)
    destination.write_bytes(struct.pack('<4sII',b'HFF1',n,len(ids))+record.tobytes())
    print(destination,len(ids),'head vertices',destination.stat().st_size,'bytes')


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--check-dir',type=Path)
    args=parser.parse_args()
    generate(lab/'body.bin',lab/'faces.bin',args.check_dir)
