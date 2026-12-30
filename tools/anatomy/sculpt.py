"""Parametric sections in rig cm. Independently authored, with no imported human assets."""
import numpy as np
from scipy.interpolate import PchipInterpolator

def step(a,b,t):
    v=np.clip((t-a)/(b-a),0,1)
    return v*v*(3-2*v)

def bell(t):return np.exp(-t*t)
def spot(x,y):return np.exp(-x*x-y*y)
def unit(q):return q/np.maximum(np.linalg.norm(q,axis=-1,keepdims=True),1e-10)

def face():
    # Cranium is deeper posteriorly. A narrower jaw has a separate chin and
    # submental shelf. Profile samples are [height, half width, front, back].
    rail=np.array([
      [152.35,6.54,6.97,-5.90],[152.85,6.12,7.53,-5.74],[153.15,5.78,8.52,-5.58],
      [153.62,5.90,8.98,-5.59],[154.17,6.22,9.19,-5.6],[155,6.64,9.18,-5.72],
      [156.2,6.84,8.94,-5.89],[157.35,6.9,9.12,-6.32],[158.6,6.93,8.95,-7.21],
      [160,7.22,8.77,-8.13],[161.5,7.51,8.68,-8.9],[163,7.36,8.28,-9.41],
      [165,7.57,8.92,-9.81],[167,7.97,8.88,-9.89],[168.8,7.95,8.39,-9.63],
      [170,7.7,7.88,-9.14],[171.5,7.07,6.92,-8.38],[172.9,6.02,5.6,-7.12],
      [174,4.48,3.98,-5.33],[174.76,2.52,1.98,-3.39],[175.08,0,-.67,-.67]])
    # Additional sampling of the anterior arc and pinna, fewer rows on scalp.
    ys=np.r_[np.linspace(152.92,155.7,9,endpoint=False),np.linspace(155.7,165.4,52,endpoint=False),
             np.linspace(165.4,173.7,17,endpoint=False),174,174.35,174.6,174.78,174.93,175.015]
    W,F,B=PchipInterpolator(rail[:,0],rail[:,1:],axis=0)(ys).T
    for i,Y in enumerate(ys):
        theta=np.r_[np.linspace(0,.82,33,endpoint=False),np.linspace(.82,1.27,8,endpoint=False),
                    np.linspace(1.27,1.88,19,endpoint=False),np.linspace(1.88,np.pi,15,endpoint=False)]
        if Y>168:theta=theta[::2 if Y<173 else 4 if Y<174.8 else 8]
        theta=np.r_[theta,np.pi,2*np.pi-theta[:0:-1]]
        X=W[i]*np.sin(theta);x=abs(X);c=np.cos(theta)
        z=(F[i]+B[i])*.5+c*(F[i]-B[i])*.5
        front=step(.16,.67,c)*step(152.85,154,Y)*step(172,168,Y)
        y=Y+(.76*step(1.8,6,x)+.24*step(5,0,z))*spot((Y-154.5)/1.57,(z-3)/5.5)
        g=lambda a,b,w,h:spot((x-a)/w,(y-b)/h)
        # Zygomatic plane, mandibular angle and masseter.
        dz=.74*g(4.5,161.18,2.04,1.32)-.46*g(4.86,158.38,1.65,1.63)
        dz+=.56*g(5.1,156.4,2,1.52)-.32*g(3.21,154.38,1.5,1.09)
        dz+=.33*g(0,154.35,2.32,1.08)-.31*g(0,155.53,1.75,.41)
        # Orbital recess, globes behind two distinct curved lid margins.
        U=(x-3.1)/1.63;V=y-163.18-.13*U
        orbit=bell((x-3.21)/2.12)
        dz-=.85*orbit*bell(V/1.26)
        dz+=.72*bell(U/.89)*bell(V/.76)
        lid=np.sqrt(np.clip(1-U*U,0,1))
        arc=step(1.12,.8,abs(U))
        top=.46*lid;low=-.32*lid
        dz+=arc*(.225*bell((V-top)/.175)+.18*bell((V-low)/.17)-.16*bell((V-top-.32)/.14))
        dz+=.69*orbit*bell((V-1.37+.2*U*U)/.66)+.22*g(.1,164.5,1.1,.95)
        # Nasal dorsum, separated alae, columella and recessed nares.
        dz+=1.24*g(0,161.73,.84,2.1)+1.48*g(0,160.15,1.13,.97)+.46*g(0,159.55,.37,.69)
        dz+=.95*g(1.16,159.55,.53,.55)-.4*g(.91,159.27,.33,.23)-.19*g(1.76,159.63,.37,.64)
        dz-=.18*g(0,158.51,.29,.58)
        # Philtrum, Cupid's bow, oral commissures, lower lip.
        mouth=156.99+.08*bell((x-.54)/.4)-.065*bell(x/.32)-.10*step(1.24,2.65,x)
        v=y-mouth;lip=step(2.86,1.34,x)
        dz+=.18*g(.43,158.04,.28,.66)+lip*(.48*bell((v-.29)/.28)+.55*bell((v+.34)/.32)-.24*bell(v/.135))
        dz-=.27*g(2.5,156.88,.45,.39)+.15*bell((x-2.16+.31*(y-158.56))/.30)*bell((y-158.1)/1.19)
        dz+=.24*g(0,167.52,4.66,1.89)
        z+=front*dz
        # Pinna is a continuous extension of the temporal surface.
        a=(z-.20-.16*(y-161))/1.55;b=(y-161.1)/3.17
        r=np.sqrt(a*a+b*b)
        pin=(.99*bell(r/.92)+.66*bell((r-.78)/.19)-.63*bell(r/.40)
             +.40*spot((a+.18)/.21,(b-.22)/.39)+.47*spot((a-.50)/.26,(b+.14)/.23)
             +.48*spot((a-.1)/.4,(b+.72)/.28))*step(5,6.8,x)
        X+=np.sign(X)*(pin-.23*spot((y-163.5)/1.7,(z-4.1)/1.63)*step(4,7,x))
        shade=1-front*(.34*lip*bell(v/.165)+.48*g(.93,159.24,.35,.23)
             +.25*arc*bell((V-top+.025)/.16)+.53*arc*bell((V+.03)/.40)*bell(U/.27)
             +.16*orbit*bell((V-1.28+.21*U*U)/.24))-.24*bell(r/.49)*step(5,7,x)
        yield np.column_stack([X,y,z]),shade

def torso(p,arm):
    X,y,z=p.T;x=abs(X);s=np.sign(X)
    # Lift the underarm saddle in the bind pose, leaving the elbow and
    # thoracolumbar fascia outside the field. Narrow the lateral thorax.
    fold=spot((x-18.2)/3.9,z/5.38)*step(112,125,y)*step(150,125,y)
    dy=8.15*fold
    dx=-1.05*spot((x-16.8)/3.1,z/5.3)*step(109,127,y)*step(145,130,y)
    dx+=.68*step(10,16,x)*step(22,16,x)*step(0,-6,z)*spot((y-120)/9,(z+6.6)/4.2)
    dx-=.44*step(7,12,x)*step(18,14,x)*bell((y-107)/6.7)
    a=step(98,105,y)*step(151.5,145,y)
    chest=step(4.5,9,z)*step(21,16.3,x)
    back=step(-3,-8,z)*step(22,16.5,x)
    g=lambda u,v,w,h:spot((x-u)/w,(y-v)/h)
    dz=chest*(.57*g(9,136,7.8,4.6)-.42*bell(x/1.03)*bell((y-136)/7.6)
       +.37*bell((y-144.45-.18*x+.65*np.sin(x*.31))/.74)-.19*g(8.7,146.52,6,1.14))
    dz+=step(4.4,8,z)*(.24*bell((x-2.68)/2)*bell((y-115)/10)-.17*bell(x/.52)*bell((y-114)/12)
         -.16*bell((x-5.3)/.57)*bell((y-115)/11))
    dz+=back*(.42*bell(x/1.24)-.54*g(11.9,137.6,4.9,5.23)-.39*g(10,120,5.92,7.11)
              +.23*bell((x-7-.22*(y-133))/.67)*bell((y-134)/5.7))
    dz+=step(10,14,x)*step(18,15,x)*step(-1,4,z)*step(9,5,z)*bell((y-124)/6)*.17*np.cos((y+.47*z)*1.95)
    dx+=.28*g(27,142,3.56,5.1)-.25*g(29.5,116,2.7,2.3)
    # A narrower epicondylar line and a distinct posterior olecranon.
    u=x-26.1+.21*(y-116.7)
    dz+=arm*(.38*bell((y-126.7)/5.1)*step(2,5,z)-.23*bell((y-128)/5)*step(-3,-6,z)
          -.69*step(-3,-5,z)*spot(u/1.8,(y-116.2)/1.58)-.38*step(1,3,z)*bell((y-116)/1.38))
    dx+=arm*.24*np.tanh(u)*bell((y-116.5)/1.11)*step(3,1,abs(z+1.6))
    return p+np.stack([s*dx*a,dy,dz*a],axis=1)
