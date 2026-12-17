"""Package only Git-tracked application files and explicit, reviewed overlays."""
import argparse
import hashlib
import io
import json
import subprocess
import tarfile
from pathlib import Path, PurePosixPath

CONFIG = ("package.json", "package-lock.json", "next.config.ts", "next-env.d.ts",
          "tsconfig.json", "postcss.config.mjs", "tailwind.config.ts", "eslint.config.mjs")
PUBLIC_TYPES = {".jpg", ".jpeg", ".png", ".webp", ".svg", ".gif", ".avif",
                ".mp4", ".pdf", ".doc", ".docx", ".ico", ".woff2"}


def allowed(name):
    path = PurePosixPath(name)
    if (path.is_absolute() or any(part.startswith(".") for part in path.parts)
            or any(char in name for char in "\n\r\\")):
        return False
    if name in CONFIG:
        return True
    if path.parts[0] == "public":
        return path.suffix.lower() in PUBLIC_TYPES
    return path.parts[0] == "src" and path.suffix.lower() in {
        ".ts", ".tsx", ".js", ".jsx", ".css", ".scss", ".json", ".md", ".txt",
        ".woff2", ".woff", ".svg", ".png", ".jpg", ".webp", ".ico",
    }


def add_blob(archive, name, data, hashes):
    if name in hashes:
        raise SystemExit(f"Duplicate release path: {name}")
    item = tarfile.TarInfo(name)
    item.mode = 0o644
    item.size = len(data)
    archive.addfile(item, io.BytesIO(data))
    hashes[name] = hashlib.sha256(data).hexdigest()


parser = argparse.ArgumentParser()
parser.add_argument("commit")
parser.add_argument("output", type=Path)
parser.add_argument("--overlay", type=Path)
args = parser.parse_args()
root = Path.cwd().resolve()
overlays = {}
if args.overlay:
    for raw in args.overlay.read_text().splitlines():
        name = raw.strip()
        if not name or name.startswith("#"):
            continue
        path = root / name
        if not allowed(name) or not path.is_file() or path.resolve() != path:
            raise SystemExit(f"Unsafe or missing overlay path: {name}")
        if name in overlays:
            raise SystemExit(f"Duplicate overlay path: {name}")
        overlays[name] = path.read_bytes()

with subprocess.Popen(["git", "archive", args.commit, "--", "src", "public", *CONFIG],
                      stdout=subprocess.PIPE) as tracked:
    with tarfile.open(fileobj=tracked.stdout, mode="r|") as source:
        with tarfile.open(args.output, "w:gz", compresslevel=4) as bundle:
            hashes = {}
            for entry in source:
                name = entry.name
                if not allowed(name) or name in overlays or entry.isdir():
                    continue
                if not entry.isfile():
                    raise SystemExit(f"Non-regular release path: {name}")
                add_blob(bundle, name, source.extractfile(entry).read(), hashes)
            for name, data in overlays.items():
                add_blob(bundle, name, data, hashes)
            if not set(CONFIG).issubset(hashes):
                raise SystemExit("Required build configuration missing")
            index = "".join(f"{digest}  {name}\n" for name, digest in sorted(hashes.items()))
            identity = {
                "base_commit": args.commit,
                "overlay": {name: hashes[name] for name in sorted(overlays)},
                "source_manifest_sha256": hashlib.sha256(index.encode()).hexdigest(),
                "files": len(hashes),
            }
            add_blob(bundle, "release-files.sha256", index.encode(), {})
            add_blob(bundle, "release-manifest.json", (json.dumps(identity, indent=2) + "\n").encode(), {})
    if tracked.wait():
        raise SystemExit("Git could not export the requested ref")

print(f"Packaged {len(hashes)} files from {args.commit}, including {len(overlays)} explicit overlays.")
for name in sorted(overlays):
    print(f"  working tree overlay: {name}")
