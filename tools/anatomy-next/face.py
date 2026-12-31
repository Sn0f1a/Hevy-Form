"""Anterior planes in mm. Fit the skull and each facial plane independently."""
import numpy as np
from scipy.interpolate import RectBivariateSpline
from posture import ease


def face_depth(x,y):
    # Hand-authored horizontal profiles. The septum, lips and eyelids need
    # their own depth profiles, independent of the width of the cranium.
    stations=np.array([
        # Y    median   bridge    orbit    cheekbone    temple
        #       0   6  12  18  24  32  41  50  59  67  74
        [1563, 92, 91, 87, 81, 69, 54, 35, 18,  1,-12,-25],
        [1571,102,101, 99, 95, 89, 80, 65, 48, 29, 13, -2],
        [1582,105,104,102, 98, 93, 86, 76, 62, 44, 25,  2],
        [1594,102,102,100, 97, 93, 88, 81, 70, 56, 35,  6],
        [1602,105,105,102, 98, 94, 90, 83, 73, 60, 39,  7],
        [1610,107,106,103, 99, 95, 91, 84, 74, 61, 43,  9],
        [1621,108,108,105,101, 98, 93, 86, 77, 64, 46, 12],
        [1630,108,108,105,101, 98, 94, 87, 79, 67, 49, 18],
        [1637,116,111,107,101, 98, 95, 90, 82, 70, 52, 23],
        [1644,125,122,111,102, 98, 95, 91, 84, 72, 56, 27],
        [1650,124,120,110,101, 97, 94, 91, 85, 74, 58, 31],
        [1662,117,112,104, 98, 96, 95, 92, 84, 74, 59, 34],
        [1673,111,107, 98, 94, 92, 91, 88, 81, 73, 58, 36],
        [1682,106,103, 98, 94, 93, 93, 90, 81, 72, 56, 34],
        [1693,106,105,104,102,101, 99, 95, 89, 77, 57, 34],
        [1703,107,106,104,103,102,100, 95, 87, 74, 56, 34],
        [1720,103,103,102,100, 98, 95, 90, 82, 71, 55, 33],
        [1743, 95, 95, 94, 92, 90, 87, 82, 75, 65, 50, 26],
        [1756, 90, 90, 89, 87, 85, 82, 77, 70, 60, 45, 22],
    ])
    xx=np.array([0,6,12,18,24,32,41,50,59,67,74])
    half=stations[:,1:]
    surface=RectBivariateSpline(stations[:,0],np.r_[-xx[:0:-1],xx],np.c_[half[:,:0:-1],half])
    d=surface.ev(y,x).astype('f')
    def g(cx,cy,sx,sy):
        return np.exp(-((x-cx)/sx)**2-((y-cy)/sy)**2)
    # Upper and lower lids trace two arcs around the convex corneal surface.
    u=(x-32)/15
    arch=np.maximum(0,1-u*u)
    eye=1675+.085*(x-32)
    upper=eye+4.05*arch*(1-.24*u)
    lower=eye-3.65*arch*(1+.26*u)
    fade=ease((1.13-abs(u))/.34)
    d+= 5.1*g(31,eye,17,10) + 2.55*g(32,eye,10,7)
    d+= 2.3*g(31,upper+1,19,1.94)*fade
    d+= 1.6*g(32,lower-1,19,1.9)*fade
    d-= 1.1*g(32,upper+4.4,19,1.9)*fade
    d-= .85*g(37,eye-8,16,3.8)
    d+= 1.8*g(30,1694-.011*(x-30)**2,29,7)
    d+= 1.8*g(45,1656,14,12)-1.4*g(50,1623,13,22)
    # Alar wings, columella and paired nostrils, blending to philtrum.
    d+= 4.7*g(14,1642,5.6,6) - 2.2*g(19,1641,3,7)
    d-= 5*g(9,1637,4.2,2.1)
    d+= 1.3*g(4,1627,2.6,9)-1.4*g(0,1627,2,7)
    line=1610+.88*np.exp(-((x-7)/5)**2)-.82*np.exp(-((x-18)/6)**2)
    d+= 2.8*g(6,line+3.5,20,4.5)+3.9*g(0,line-4,19,4.9)
    d-= 3.6*g(0,line,25,1.4)*ease((29-x)/6)+1.2*g(26,1610,4,4)
    d-= 1.7*g(0,1597,15,4)
    d+= 2.6*g(33,1621,19,18) + 2.6*g(30,1655,24,17)
    d-= 1.0*g(23,1623,3.8,11)
    d+= 1.4*g(0,1583,16,10)
    d+= 2.3*g(15,1626,25,11)
    d-= 2.5*g(0,1647,13,16)
    d+= 1.3*g(26,1588,19,10)
    return d


def face(f):
    a,x,y,z=f.region((0,1563,32),(74,1756,154))
    d=face_depth(x,y)
    edge=ease((y-1563)/15)*ease((1756-y)/34)*ease((71-x)/20)*ease((z-36)/34)
    a+=edge*(z-d-a)


def refine(points,tri):
    """Split long edges once on both adjacent faces. Reproject onto the
    continuous profile afterwards so a lid is independent of the body LOD."""
    positions=points.tolist()
    work=tri.tolist()
    result=[]
    halves={}
    while work:
        a,b,c=work.pop()
        pa,pb,pc=positions[a],positions[b],positions[c]
        if max(pa[1],pb[1],pc[1])<1580 or min(pa[1],pb[1],pc[1])>1712 or max(pa[2],pb[2],pc[2])<72:
            result.append((a,b,c))
            continue
        choices=[]
        for i,j,k in [(a,b,c),(b,c,a),(c,a,b)]:
            p,q=positions[i],positions[j]
            x,y,z=[(v+w)*.5 for v,w in zip(p,q)]
            x=abs(x)
            if 1587<y<1708 and z>77 and x<55:
                target=4.3
                if (1664<y<1689 and 11<x<54) or (1599<y<1620 and x<32) or (1631<y<1650 and x<22):
                    target=1.86
                length=sum((v-w)**2 for v,w in zip(p,q))
                if length>target*target:
                    choices.append((length,i,j,k))
        if not choices:
            result.append((a,b,c))
            continue
        _,i,j,k=max(choices)
        edge=min(i,j),max(i,j)
        if edge not in halves:
            halves[edge]=len(positions)
            positions.append([(v+w)*.5 for v,w in zip(positions[i],positions[j])])
        h=halves[edge]
        work.extend([(i,h,k),(h,j,k)])
    p=np.asarray(positions,'f')
    x,y,z=p.T
    x=np.abs(x)
    mask=(y>1564)&(y<1740)&(z>46)&(x<67)
    u,v,w=x[mask],y[mask],z[mask]
    weight=ease((v-1564)/22)*ease((1740-v)/25)*ease((67-u)/19)*ease((w-46)/30)
    z[mask]+=weight*(face_depth(u,v)-w)
    return p,np.asarray(result,np.int32)
