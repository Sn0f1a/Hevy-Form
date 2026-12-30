"""Rebind thorax, scapular surface and arm in a common mirrored frame."""
import numpy as np
from scipy.sparse import coo_matrix,diags
from scipy.sparse.linalg import splu
from scipy.spatial.transform import Rotation
from sculpt import step,unit

def anchors(rest,arm,ids,records,pose,tri):
    n=len(ids);index=np.full(len(rest),-1)
    index[ids]=np.arange(n)
    faces=index[tri]
    faces=faces[faces.min(1)>=0]
    links=faces[:,[0,1,1,2,2,0]].reshape(-1,2)
    a,b=links.T
    h=pose.copy()
    h[:,0]=abs(h[:,0]);h-=[20,145,0]
    x,y,z=pose.T;x=abs(x)
    mask=step(8.6,13,x)*step(116,124,y)*step(159,154,y)
    # Metric-aware diffusion. Tiny triangles in the medial fold must not
    # absorb all the extension when the arm swings past the rib cage.
    d=np.linalg.norm(h[a]-h[b],axis=1)
    g=coo_matrix((1/(.045+d*d),(a,b)),shape=(n,n)).tocsr()
    g=(g+g.T)*.5
    L=diags(g.sum(1).A[:,0])-g
    def solve(radius):
        return splu((diags(np.ones(n))+diags(radius*mask)@L).tocsc()).solve
    limb=arm[ids,None]
    influence=solve(5.2)(limb)
    near=solve(2.55)
    u=near(h*(1-influence));v=near(h*influence)
    # Scapular attachment across the upper ribs, weighted toward the
    # acromion. Low and high targets are represented as U + R_arm V.
    axis=unit(np.array([6.1,-28.3,-1.8]))
    R=Rotation.from_matrix([[.81,.02,-.58],[.14,-.98,.15],[-.57,-.21,-.8]]).as_matrix()
    # Initialize from the closed legacy reach, preserving the rotation path,
    # then refit to the new saddle with edge-aware differential coordinates.
    high=(records[:,8:11]+records[:,11:14]@R.T)/768
    fixed=h+limb*(h@R.T-h)
    guide=mask[:,None]*high+(1-mask[:,None])*fixed
    medial=step(22,17,x)*step(8,3,abs(z))*step(119,126,y)*step(142,131,y)
    guide+=(fixed-guide)*(.12*medial[:,None])
    axis=R@axis
    # Project onto a tapered humeral envelope while relaxing tangentially.
    # Solve once offline. No sparse factorisation in the browser.
    fair=solve(.59)
    q=guide.copy()
    for iteration in range(14):
        along=q@axis
        radial=q-np.clip(along,0,29)[:,None]*axis
        norm=np.linalg.norm(radial,axis=1)
        radius=7.1-.095*np.clip(along,0,23)
        wall=np.column_stack([q[:,0]+12,np.maximum(0,q[:,1]+1),q[:,2]])
        push=unit(radial)*np.clip(radius-norm,0,2.4)[:,None]
        push+=unit(wall)*np.clip(8.55-np.linalg.norm(wall,axis=1),0,1.5)[:,None]
        q=fair(q+mask[:,None]*(.58*push+.052*(guide-q)))
    anchor=step(-.4,15.2,q@axis)[:,None]
    pairs=np.column_stack([u,v,q*(1-anchor),(q@R)*anchor])
    old=records[:,2:]/768
    # Keep the collar and top of the deltoid attached to the acromion.
    collar=step(137,147,y)[:,None]
    pairs+=collar*(old-pairs)
    # Restore the humeral shaft and posterior thorax at the end of the
    # transition instead of pulling the elbow towards its neighbours.
    base=np.column_stack([h*(1-limb),h*limb])
    end=step(130.5,118,y)*step(18.4,22,x)
    pairs+=(np.tile(base,(1,2))-pairs)*end[:,None]
    # Regularise the inner seam in both local frames before quantisation.
    adj=g.power(.56)
    adj=diags(1/np.maximum(1,adj.sum(1).A[:,0]))@adj
    medial=step(11,16,x)*step(31,23,x)*step(115,123,y)*step(145,134,y)*step(10,4,abs(z))
    for iteration in range(32):
        if iteration==13:low=pairs[:,:6].copy()
        pairs+=.86*medial[:,None]*(adj@pairs-pairs)
    pairs[:,:6]=low
    out=np.rint(pairs*768)
    assert np.abs(out).max()<32768
    records[:,1]=np.rint(mask*65535).astype('uint16').view('int16')
    records[:,2:]=out.astype('int16')
    return records
