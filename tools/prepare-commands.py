"""Fetch the pinned Apache-2.0 Vosk English model at build time; never on the phone."""
from pathlib import Path
import hashlib,urllib.request,zipfile,shutil
root=Path(__file__).resolve().parents[1]
archive=root/'delivery/vosk-model-small-en-us-0.15.zip'
archive.parent.mkdir(exist_ok=True)
if not archive.exists():
 urllib.request.urlretrieve('https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip',archive)
if hashlib.sha256(archive.read_bytes()).hexdigest()!='30f26242c4eb449f948e42cb302dd7a686cb29a3423a8367f99ff41780942498':
 raise RuntimeError('Voice model checksum mismatch')
target=root/'android/app/src/main/assets/command-model'
target.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(archive) as z:
 for item in z.infolist():
  parts=Path(item.filename).parts[1:]
  if not parts or item.is_dir():continue
  dest=target.joinpath(*parts).resolve()
  if not dest.is_relative_to(target.resolve()):raise RuntimeError('Unsafe archive path')
  dest.parent.mkdir(parents=True,exist_ok=True)
  with z.open(item) as src, dest.open('wb') as out:shutil.copyfileobj(src,out)
print('Offline command model verified and prepared.')
