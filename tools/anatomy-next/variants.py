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


def head(p,minimal):
    x,y,z=p.T
    result=p.copy()
    # Relax the auricle contour and narrow the outward flare of the helix.
    ear=ease((abs(x)-72)/16)*ease((y-1622)/20)*ease((1709-y)/25)*ease((63-abs(z))/22)
    result[:,0]-=np.sign(x)*(5.2 if minimal else 3.8)*ear
    # Only the anterior face, feathered before reaching the jaw and temples.
    mask=(y>1568)&(y<1742)&(z>59)&(abs(x)<65)
    u,v,w=np.abs(x[mask]),y[mask],z[mask]
    weight=ease((v-1568)/20)*ease((1742-v)/30)*ease((65-u)/16)*ease((w-59)/30)
    sy,sx=np.mgrid[1560:1758,-74:75].astype('f')
    source=face_depth(abs(sx),sy)
    def smooth(radius):
        return map_coordinates(gaussian_filter(source,radius),[v-1560,u+74],order=3)
    def g(cx,cy,sx,sy):
        return np.exp(-((u-cx)/sx)**2-((v-cy)/sy)**2)
    if minimal:
        # Simple brow, nasal ridge, cheek plane and chin. No individual eyes.
        target=smooth(12.5)
        target+=3.8*g(0,1649,11,22)+1.4*g(0,1607,24,7)
        target-=2.2*g(32,1675,24,9)+1.7*g(0,1595,24,9)
    else:
        # A soft continuous lid fold and relaxed mouth carved into the surface.
        target=smooth(3.75)
        lid=1674.5+.077*(u-32)-2.15*np.exp(-((u-32)/11)**2)
        taper=ease((u-14)/9)*ease((50-u)/8)
        target+=taper*(2.1*g(31,lid+3.1,18,4.7)-2.1*g(32,lid,22,1.42))
        target+=.9*g(37,lid-4.3,15,4.6)
        target-=1.1*g(31,lid+8.5,17,3.8)
        target+=1.3*g(13,1642,6,6)-2.3*g(10,1637,4.5,2.4)
        line=1610+.65*np.exp(-((u-6)/5)**2)-.5*np.exp(-((u-19)/6)**2)
        target-=2.6*g(0,line,25,1.55)*ease((28-u)/7)
        target+=1.2*g(0,line-4,17,4.5)+.6*g(7,line+4,17,4)
        target+=1.8*g(37,1633,23,23)
    result[mask,2]+=weight*(target-face_depth(u,v))
    return np.rint(result*16).astype('<i2')


def generate(base,destination,folder=None):
    raw=base.read_bytes()
    signature,n,m=struct.unpack_from('<4sII',raw)
    assert signature==b'HFA2'
    original=np.frombuffer(raw,'<i2',3*n,12).reshape(n,3)
    faces=np.frombuffer(raw,'<u2',3*m,12+6*n).reshape(m,3).astype(int)
    point=original.astype('f')/16
    shapes=[head(point,minimal) for minimal in (False,True)]
    ids=np.flatnonzero(np.any((shapes[0]!=original)|(shapes[1]!=original),axis=1))
    assert np.all(point[ids,1]>1568)
    record=np.zeros((len(ids),6),'<u2')
    record[:,0]=ids
    for j,key in enumerate(('sculpt','minimal')):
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
