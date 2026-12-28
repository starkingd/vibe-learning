"""Install pinned upstream packages, then compile the actual interactive exhibits."""
import argparse
import hashlib
import io
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path, PurePosixPath
import tarfile
import urllib.request

here = Path(__file__).resolve().parent
catalog = json.loads((here / "catalog.json").read_text("utf-8"))
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--archives", type=Path, help="Local upstream .tar.gz archives")
parser.add_argument("--dest", type=Path, default=Path.home()/".vibe-learning"/"animation-skills")
parser.add_argument("--source-only", action="store_true", help="Prepare packages without npm or gallery build")
parser.add_argument("--personal-tinycharts", action="store_true", help="Opt in to TinyCharts Free for personal, non-commercial use only")
args = parser.parse_args()
home = args.dest.resolve()

def digest(data):
    return hashlib.sha256(data).hexdigest()

def archive_for(item):
    if args.archives:
        return (args.archives/(item["source"].split("/")[-1]+".tar.gz")).read_bytes()
    url = ("https://april-zhu.com/tinycharts/tinycharts.tar.gz" if item["id"] == "tinycharts"
           else "https://codeload.github.com/{source}/tar.gz/{rev}".format(**item))
    req = urllib.request.Request(url, headers={"User-Agent": "Vibe-Learning-animation"})
    with urllib.request.urlopen(req, timeout=120) as res:
        raw = res.read(80*1024*1024)
    if len(raw) >= 80*1024*1024:
        raise ValueError("Archive too large")
    return raw

def package(item):
    prefix = "skills/seecode/" if item["id"] == "seecode" else ""
    files, size = {}, 0
    with tarfile.open(fileobj=io.BytesIO(archive_for(item)), mode="r:gz") as archive:
        for m in archive:
            name = m.name.partition("/")[2]
            if not m.isfile() or not name.startswith(prefix):
                continue
            name = name[len(prefix):]
            size += m.size
            if (not name or size > 260*1024*1024 or name in files or "\\" in name or ":" in name
                    or PurePosixPath(name).is_absolute() or ".." in PurePosixPath(name).parts):
                raise ValueError("Invalid archive")
            files[name] = archive.extractfile(m).read()
    hashes = "".join(f"{n} {digest(files[n])}\n" for n in sorted(files))
    if digest(hashes.encode()) != item["tree"] or digest(files["SKILL.md"]) != item["sha256"]:
        raise ValueError("Upstream package differs from pinned version. Review before updating.")
    folder = home / item["id"]
    folder.mkdir(exist_ok=True, parents=True)
    if folder.resolve().parent != home:
        raise ValueError("Invalid destination")
    files[".vl-manifest"] = hashes.encode()
    for name, buf in files.items():
        p = folder / name
        if not p.resolve().is_relative_to(folder.resolve()):
            raise ValueError("Unexpected symbolic link")
        if p.exists() and p.read_bytes() != buf:
            raise ValueError("Local changes, keeping file: "+name)
    for name, buf in files.items():
        p = folder / name
        if not p.exists():
            p.parent.mkdir(exist_ok=True, parents=True)
            with p.open("xb") as f:
                f.write(buf)
    print(item["id"], len(files)-1, "verified files", flush=True)

selected = [s for s in catalog if s['id'] != 'tinycharts' or args.personal_tinycharts]
for skill in selected:
    package(skill)

if not args.source_only:
    runtime = home / "_build"
    runtime.mkdir(exist_ok=True)
    for file in ("package.json", "package-lock.json"):
        shutil.copyfile(here/"runtime"/file, runtime/file)
    subprocess.run([shutil.which("npm.cmd" if os.name=="nt" else "npm"), "ci",
                    "--ignore-scripts","--no-fund","--no-audit"], cwd=runtime, check=True)
    subprocess.run(["node", str(here/"gallery.mjs"), *(s['id'] for s in selected)], check=True, env={
        **os.environ, "VIBE_LEARNING_MOTION_HOME":str(home), "VL_PYTHON":sys.executable})
