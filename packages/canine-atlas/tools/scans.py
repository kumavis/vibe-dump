"""Bake the registered head fields and independent evaluation planes. See README."""
import sys, gzip, hashlib, json
from pathlib import Path
import nibabel as nb
import numpy as np
from scipy import ndimage as ndi

here=Path(__file__).resolve().parents[1]
base=Path(sys.argv[1])
skull=base/'053_A_FBUL.nii.gz'
atlas=base/'Johnson_etal_2019_Canine_Atlas'
assert hashlib.sha256(skull.read_bytes()).hexdigest()=='8e164d74c8e807e29a2d2f6886c20438f597cb7d1e07bf3faaab69a0719ecaaf'
a=np.asanyarray(nb.load(skull).dataobj)
b=np.asanyarray(nb.load(atlas/'TSMs/Canine_population_template_TSM.nii.gz').dataobj)
mri=np.asanyarray(nb.load(atlas/'Canine_population_template.nii.gz').dataobj)
assert a.shape==(413,335,499) and b.shape==mri.shape==(124,120,200)
assert set(np.unique(b))=={0,1,2,3,4}
# Column vectors take CT indices into standing model units. The two
# datasets have opposite superior-inferior axes. +z is the dog's left.
M=np.array([[0,.12,-.49],[0,.515,.12],[-.50,0,0]])
mc=np.array([165,274,0])
ic=np.array([206,165,240])
lo=np.array([24,165,-102])
shape=(264,225,204)

def grid(lo,shape,spacing=1):
    return np.moveaxis(np.indices(shape,dtype=np.float32)*spacing,0,-1)+lo

def sample(data,q,order=1,cval=0):
    return ndi.map_coordinates(data,np.moveaxis(q,-1,0),order=order,cval=cval)

def ct(p):
    return sample(a,(p-mc)@np.linalg.inv(M).T+ic,cval=-1024)

# Segment the cranial vault with an opening of the non-bone space.
# The 13-unit probe does not fit through the foramen magnum.
def cranial_cavity():
    c=np.empty(shape,np.int16)
    for i in range(0,shape[0],8):
        c[i:i+8]=ct(grid(lo+[i,0,0],(8,shape[1],shape[2])))
    # Small enclosed trabecular spaces are represented separately from
    # thresholded mineral. The more open nasal passages remain unfilled.
    bed=ndi.binary_fill_holes(ndi.binary_closing(c>-320,iterations=3))
    (here/'marrow.bin').write_bytes(gzip.compress((bed.astype('uint8')*255).tobytes(order='F'),mtime=0))
    parts=ndi.label(ndi.distance_transform_edt(c<130)>13)[0]
    label=parts[160,70,102]
    assert label>0
    cavity=ndi.distance_transform_edt(parts!=label)<=13
    assert 400000<cavity.sum()<440000
    return cavity

# From target brain centre to atlas centroid, then adjust the envelope
# along smoothed radial directions. This is an estimated inter-dog fit.
ctc=np.array([193.,246.,.3])
bc=np.array([60.7,52.2,88.34])
R=np.array([[0,.09,-.65],[0,-.863,-.115],[-.83,0,0]])
A=cranial_cavity()
def radii():
    t,h=np.meshgrid(np.arange(256)*np.pi/128,np.linspace(0,np.pi,129))
    rays=np.stack([np.cos(t)*np.sin(h),np.sin(t)*np.sin(h),np.cos(h)],2)
    s=np.arange(.5,84.,.75)
    p=rays[...,None,:]*s[:,None]
    def probe(d,q):
        return (s*(sample(d.astype('uint8'),q,0)>0)).max(-1)
    r=probe(A,p+ctc-lo)
    l=probe(b,p@np.linalg.inv(R).T+bc)
    return ndi.gaussian_filter(np.clip((l+.1)/(r+.1),.68,1.38),[2,2.8],mode=('nearest','wrap'))

S=radii()
def brain_map(p):
    q=p-ctc
    k=np.linalg.norm(q,axis=-1)
    uv=[np.arccos(np.clip(q[...,2]/(k+1e-8),-1,1))*128/np.pi,
        np.arctan2(q[...,1],q[...,0])*128/np.pi%256]
    scale=ndi.map_coordinates(S,uv,order=1,mode='grid-wrap')
    return (q*(scale[...,None]*1.026))@np.linalg.inv(R).T+bc

def bake():
    # Preserve graded CT density, especially in thin structures. A small
    # prefilter limits aliasing without turning empty sinuses into bone.
    bone=np.empty((352,300,272),np.uint8)
    filtered=ndi.gaussian_filter(a,.50)
    for i in range(0,len(bone),8):
        p=grid(lo+[.75*i,0,0],(8,300,272),.75)
        hu=sample(filtered,(p-mc)@np.linalg.inv(M).T+ic,cval=-1024)
        bone[i:i+8]=np.clip(np.rint((hu+600.)/12),0,255)
    # A second volume stores fluid, grey matter and white matter.
    # Template intensity modulates within each class only.
    neural=np.empty((176,160,144),np.uint8)
    intens=np.array([0,47,141,232,232])[b.astype(int)]
    field=np.where(b>0,intens+np.clip((mri-3.)*8,-15,15),0).astype(np.float32)
    tissue=outside=0
    for i in range(0,len(neural),8):
        p=grid(np.array([126+.75*i,189,-54]),(8,160,144),.75)
        w=sample(field,brain_map(p))
        inside=sample(A,p-lo,0)
        tissue+=np.count_nonzero(w>92)
        outside+=np.count_nonzero((w>92)&~inside)
        neural[i:i+8]=np.where(inside,np.maximum(w,42),0)
    print('Intracranial volume (mL)',round(A.sum()/18**3,2),
          'fraction of mapped neural samples outside prior to clipping',round(outside/tissue,4))
    for name,data in [('skull',bone),('neural',neural)]:
        out=here/(name+'.bin')
        out.write_bytes(gzip.compress(data.tobytes(order='F'),compresslevel=7,mtime=0))
        print(name,data.shape,out.stat().st_size)

def references():
    # Full-resolution source samples, without runtime quantization,
    # anti-aliasing, texture interpolation or clipping to the vault.
    dst=base/'sections'
    dst.mkdir(exist_ok=True)
    cases=[]
    for name,center,normal in [
        ('Midline',[160,274,0],[0,0,1]),
        ('Lateral',[160,274,24],[0,0,1]),
        ('Transverse',[184,274,0],[-1,0,0]),
        ('Dorsal',[160,242,0],[0,-1,0]),
        ('Oblique',[174,262,0],[-.54,-.25,1])]:
        n=normal/np.linalg.norm(normal)
        u=np.cross([0,1,0] if abs(n[1])<=.93 else [0,0,1],n)
        u/=np.linalg.norm(u)
        v=np.cross(n,u)
        t=(np.arange(600)-299.5)*.5
        p=center+t[None,:,None]*u+t[:,None,None]*v
        hu=ct(p)
        q=brain_map(p)
        labels=sample(b,q,0)
        grey=np.clip(np.rint((hu+620.)/12),0,255)
        ref=np.stack([grey,np.clip(51*sample(mri,q),0,255),labels,hu>=240],axis=-1).astype('uint8')
        (dst/(name+'.raw')).write_bytes(ref.tobytes())
        cases.append(dict(name=name,center=center,normal=n.tolist(),u=u.tolist(),v=v.tolist()))
    (dst/'cases.json').write_text(json.dumps(cases,indent=2))

bake()
references()
