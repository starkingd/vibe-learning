"""Install the seven reviewed instruction files as local data. No third-party setup hooks."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import tarfile
import urllib.request

catalog = json.loads(Path(__file__).with_name("catalog.json").read_text("utf-8"))
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--archives", type=Path, help="Use previously downloaded project tar.gz files")
parser.add_argument("--dest", type=Path, default=Path.home()/".vibe-learning"/"animation-skills")
args = parser.parse_args()

def fetch(url, limit):
    req = urllib.request.Request(url, headers={"User-Agent": "Vibe-Learning-skill-reader"})
    with urllib.request.urlopen(req, timeout=35) as res:
        data = res.read(limit + 1)
    if len(data) > limit:
        raise ValueError("Download exceeds size limit")
    return data

def files(item):
    tiny = item["id"] == "tinycharts"
    sub = "skills/seecode/" if item["id"] == "seecode" else ""
    names = ["SKILL.md", "LICENSE"] + (["NOTICE.md"] if tiny else [])
    if not tiny and not args.archives:
        base = "https://raw.githubusercontent.com/{source}/{rev}/".format(**item)
        return {k: fetch(base + sub + k, 131072) for k in names}
    if args.archives:
        raw = (args.archives / (item["source"].split("/")[-1]+".tar.gz")).read_bytes()
    else:
        raw = fetch("https://april-zhu.com/tinycharts/tinycharts.tar.gz", 2000000)
    result = {}
    with tarfile.open(fileobj=io.BytesIO(raw), mode="r:gz") as archive:
        for member in archive:
            path = member.name.partition("/")[2]
            if member.isfile() and member.size < 131072 and path in {sub+k for k in names}:
                result[path[len(sub):]] = archive.extractfile(member).read()
    if set(names) != set(result):
        raise ValueError("Missing skill or licence")
    return result

failed = []
for item in catalog:
    key = item["id"]
    try:
        data = files(item)
        if hashlib.sha256(data["SKILL.md"]).hexdigest() != item["sha256"]:
            raise ValueError("The upstream skill changed. Review it before updating catalog.json.")
        folder = args.dest / key
        folder.mkdir(exist_ok=True, parents=True)
        for name, buf in data.items():
            out = folder / name
            if out.exists():
                if out.read_bytes() != buf:
                    raise ValueError("Local file already exists, keeping it: "+name)
            else:
                with out.open("xb") as f:
                    f.write(buf)
        print(key, "OK")
    except (OSError, ValueError, tarfile.TarError) as err:
        failed.append(key)
        print(key, err)
if failed:
    raise SystemExit("Skipped: " + ", ".join(failed))
