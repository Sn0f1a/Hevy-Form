"""Generate a closed study surface and write compact indexed triangles."""
import argparse
from pathlib import Path
import struct
import numpy as np
import vtk
from vtk.util.numpy_support import numpy_to_vtk, vtk_to_numpy

from field import Field
from posture import align, relax
from face import refine
from detail import refine_head
from light import occlusion
from sculpt import head, trunk, arms, hands, legs, feet


OUT = Path(__file__).resolve().parents[2]/'public/anatomy-lab/body.bin'


def extract(step):
    f=Field(step)
    for part in (trunk,head,arms,hands,legs,feet):
        part(f)
    grid=vtk.vtkImageData()
    grid.SetSpacing(step,step,step)
    grid.SetOrigin(-step*(len(f.axes[0])-1),f.axes[1][0],f.axes[2][0])
    data=np.concatenate([f.values[:,:, :0:-1], f.values], axis=2)
    grid.SetDimensions(*data.shape[::-1])
    grid.GetPointData().SetScalars(numpy_to_vtk(data.ravel()))
    iso=vtk.vtkFlyingEdges3D()
    iso.SetInputData(grid)
    iso.ComputeNormalsOff()
    iso.ComputeScalarsOff()
    iso.SetValue(0,.001)
    iso.Update()
    return iso.GetOutput()


def mesh(step, target):
    raw=extract(step)
    print('extracted',raw.GetNumberOfPolys(),flush=True)
    smooth=vtk.vtkWindowedSincPolyDataFilter()
    smooth.SetInputData(raw)
    smooth.NormalizeCoordinatesOn()
    smooth.SetNumberOfIterations(28)
    smooth.SetPassBand(.055)
    smooth.FeatureEdgeSmoothingOff()
    smooth.Update()
    reduce=vtk.vtkQuadricDecimation()
    reduce.SetInputData(smooth.GetOutput())
    reduce.VolumePreservationOn()
    reduce.SetTargetReduction(1-target/raw.GetNumberOfPolys())
    reduce.Update()
    out=reduce.GetOutput()
    points=vtk_to_numpy(out.GetPoints().GetData()).astype('f')
    faces=vtk_to_numpy(out.GetPolys().GetConnectivityArray()).reshape(-1,3)
    a,b,c=points[faces].transpose(1,0,2)
    if np.einsum('ij,ij->',a,np.cross(b,c))<0:
        faces=faces[:,::-1]
    return points,faces


def write(points,faces,path):
    points,faces=refine(relax(points,faces),faces)
    points=align(points)
    # Pin soles to zero without changing the registered facial landmarks.
    points[:,1]-=points[:,1].min()*np.clip((150-points[:,1])/50,0,1)
    if len(points)>65535 or abs(points).max()>=2048:
        raise ValueError('exceeded packed format')
    packed=np.rint(points*16).astype('<i2')
    packed,faces=refine_head(packed,faces)
    shadow=occlusion(packed.astype('f')/16,faces)
    with path.open('wb') as out:
        out.write(struct.pack('<4sII',b'HFA2',len(packed),len(faces)))
        out.write(packed.tobytes())
        out.write(faces.astype('<u2').tobytes())
        out.write(shadow.tobytes())
    print(path,len(packed),len(faces),path.stat().st_size)


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--step',type=float,default=2)
    p.add_argument('--out',type=Path,default=OUT)
    options=p.parse_args()
    write(*mesh(options.step,97500),options.out)
