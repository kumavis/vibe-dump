"""Retrieve only the two CC0 inputs used by scans.py. See README for provenance."""
from hashlib import sha256
from pathlib import Path
import sys
from urllib.request import Request, urlopen
from zipfile import ZipFile

out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)

def checked(name, data, digest):
    if sha256(data).hexdigest()!=digest:
        raise ValueError(f'Unexpected data for {name}. Check the dataset version.')
    (out/name).write_bytes(data)

# Byte range for the stored (already gzipped) NIfTI entry of the v1
# ZIP64 collection. Avoid fetching the other 430 specimens.
url='https://ndownloader.figshare.com/files/47187529'
start=18321259571+30+31+32
length=77257311
request=Request(url,headers={'Range':f'bytes={start}-{start+length-1}'})
with urlopen(request,timeout=120) as response:
    if response.status!=206:
        raise ValueError('This server did not provide a partial response. Use the individual CT link in the README.')
    checked('053_A_FBUL.nii.gz',response.read(length+1),
            '8e164d74c8e807e29a2d2f6886c20438f597cb7d1e07bf3faaab69a0719ecaaf')
url='https://ecommons.cornell.edu/server/api/core/bitstreams/7908237d-56b5-48d3-a0a8-419727343192/content'
with urlopen(url,timeout=120) as response:
    checked('brain.zip',response.read(4324473),
            '3dfbaeff68b630f1a45aece2af0c6d26239d9115b47bb12a808e7462170af5c4')
with ZipFile(out/'brain.zip') as atlas:
    for name in ('TSMs/Canine_population_template_TSM.nii.gz','Canine_population_template.nii.gz'):
        atlas.extract('Johnson_etal_2019_Canine_Atlas/'+name,out)
