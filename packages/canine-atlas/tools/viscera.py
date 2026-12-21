"""Fit CT-derived Vet Atlas surfaces, then bake signed distances. See TORSO.md."""
import gzip
import sys
from pathlib import Path

import numpy as np
from scipy import ndimage as ndi
from scipy.spatial import ConvexHull

source = Path(sys.argv[1])
dest = Path(__file__).resolve().parents[1] / 'viscera.bin'
origin = np.array([264, 390, -126])
step = 1.5
shape = (168, 168, 288)  # z, y, x
Z, Y, X = [o + a * step for a, o in zip(np.ogrid[:168, :168, :288], origin[::-1])]


def register(name, vertices):
    x, y, z = vertices.T
    if name == 'heart':
        return 382 + (x+131)*1.87, 541 + (y+345)*1.88, 1 + (z-11)*2.41 - .15*(y+345)
    if name.startswith('lungs'):
        # The donor has a narrower chest. Open the cranial lobes to
        # follow the Frenchie's ribs and bring their bases to the dome.
        left = name.endswith('L')
        levels = [-203, -180, -160, -140, -120, -100, -80, -60, -15]
        mapped = np.interp(x, levels, [281, 311, 342, 367, 393, 421, 449, 478, 535])
        width = [1.35, 1.8, 2, 2.05, 1.98, 1.85, 1.83, 1.75, 1.67] if left else [
            1.6, 2.32, 2.65, 2.75, 2.66, 2.43, 2.24, 2.1, 1.94]
        height = np.interp(x, levels, [1.5, 2, 2.16, 2, 1.82, 1.56, 1.36, 1.32, 1.26])
        top = np.interp(x, levels, [482, 453, 434, 425, 415, 408, 409, 411, 417])
        dorsal = np.interp(x, levels, [-419, -426, -432, -437, -442, -447, -447, -447, -447])
        return mapped, top+(y-dorsal-(0 if left else 4))*height, z*np.interp(x, levels, width)
    if name == 'liver':
        return 549+x*1.17, 404+(y+412)*1.52, (z-6)*1.96
    if name == 'stomach':
        # The modelled pylorus turns to the right, cranial to the
        # body. Keep the fundus on the left beneath the diaphragm.
        antrum = np.clip((y+376)/58, 0, 1) * np.clip((18-z)/30, 0, 1)
        return 569+x*1.22-23*antrum, 430+(y+435)*.88, 11+z*1.31
    if name == 'kidneys_L':
        return 614+(x-57)*1.43, 435+(y+402)*1.28, 54+(z-29)*1.36
    if name == 'kidneys_R':
        return 569+(x-12)*1.51, 426+(y+410)*1.11, -40+(z+29)*1.38
    raise ValueError(name)


def raster(name):
    # Intersect rays parallel to z with all triangles. Count crossings
    # before each voxel, including those beyond the edges of the box.
    points = np.fromfile(source/(name+'.xyz'), '<f4').reshape(-1, 3).astype(float)
    faces = np.fromfile(source/(name+'.tri'), '<u4').reshape(-1, 3)
    coords = (np.column_stack(register(name, points)) - origin) / step
    if name == 'heart':
        # The upstream split leaves deep slots at vessel roots. Reconstruct
        # an outer pericardial envelope spanning these openings.
        faces = ConvexHull(coords).simplices
    tri = coords[faces] + [1e-6, -2e-6, 0]
    lo = np.ceil(tri[:, :, :2].min(1)).astype(int)
    size = np.floor(tri[:, :, :2].max(1)).astype(int) + 1 - lo
    n = size.prod(1)
    ids = np.repeat(np.arange(len(n)), n)
    offset = np.arange(len(ids)) - (np.cumsum(n)-n)[ids]
    x = lo[ids, 0] + offset % size[ids, 0]
    y = lo[ids, 1] + offset // size[ids, 0]
    a, b, c = tri[ids].transpose(1, 2, 0)
    u, v = b-a, c-a
    dx, dy = x-a[0], y-a[1]
    with np.errstate(invalid='ignore', divide='ignore'):
        det = u[0]*v[1]-u[1]*v[0]
        s = (dx*v[1]-dy*v[0])/det
        t = (dy*u[0]-dx*u[1])/det
        ok = (s >= 0) & (t >= 0) & (s+t <= 1)
        ok &= (x >= 0) & (x < shape[2]) & (y >= 0) & (y < shape[1])
        z = np.ceil((a[2]+u[2]*s+v[2]*t)[ok]).astype(int)
    crossings = np.zeros(shape, 'uint8')
    np.add.at(crossings, (np.clip(z, 0, shape[0]-1), y[ok], x[ok]), 1)
    mask = np.cumsum(crossings, axis=0, dtype='uint8') % 2 != 0
    if name.startswith('kidneys'):
        # Atlas meshes include long procedural ureters. Use the viewer's
        # continuous lumen paths instead and retain only the renal bodies.
        mask &= X < (673 if name.endswith('L') else 624)
    box, = ndi.find_objects(mask.astype('uint8'))
    region = mask[box]
    if name.startswith('kidneys'):
        region = ndi.binary_opening(region, iterations=2)
    if name in ('liver','kidneys_L','kidneys_R'):
        # Bridge gaps in the patchy contrast segmentation, keeping the
        # larger impressions. Pad before closing so edges stay intact.
        r = 12 if name == 'liver' else 6
        padded = np.pad(region, r+1)
        dilated = ndi.distance_transform_edt(~padded) <= r
        region = (ndi.distance_transform_edt(dilated) > r)[r+1:-r-1, r+1:-r-1, r+1:-r-1]
    mask[box] = ndi.binary_fill_holes(region)
    print(name, round(mask.sum()*(step/1.8)**3/1000, 1), 'ml')
    return mask


def distance(mask):
    bounds, = ndi.find_objects(mask.astype('uint8'))
    box = tuple(slice(max(0, r.start-16), r.stop+16) for r in bounds)
    field = np.full(shape, -22, 'float32')
    m = mask[box]
    d = ndi.distance_transform_edt(m) - ndi.distance_transform_edt(~m)
    field[box] = ndi.gaussian_filter((d-.5*np.sign(d))*step, .78)
    return field


heart = distance(raster('heart'))
kidneys = distance(raster('kidneys_L') | raster('kidneys_R'))
lungs = distance(raster('lungs_L') | raster('lungs_R'))
liver = distance(raster('liver'))
stomach = distance(raster('stomach'))
# Heart and kidneys are separated by more than twice the saturated band.
assert not np.any((heart > -21) & (kidneys > -21))
packed = np.stack([lungs, liver, np.maximum(heart, kidneys), stomach], axis=-1)
packed = np.clip(np.rint(127.5 + 6*packed), 0, 255).astype('uint8')
assert all(a.max() < 128 for i in range(3) for a in np.take(packed, [0, -1], axis=i))
dest.write_bytes(gzip.compress(packed.tobytes(), compresslevel=6, mtime=0))
