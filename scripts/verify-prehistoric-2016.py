"""Verify the pinned archive and compatibility assets without network access."""
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "media/default/prehistoric2016"


def main():
    manifest = json.loads((ASSETS / "sources.json").read_text(encoding="utf-8"))
    paths = set()
    for name, entry in manifest.items():
        path = ASSETS / entry["path"]
        if not path.resolve().is_relative_to(ASSETS.resolve()) or path in paths:
            raise ValueError(f"Invalid or duplicate path: {name}")
        paths.add(path)
        data = path.read_bytes()
        if data[:3] not in (b"FWS", b"CWS", b"ZWS"):
            raise ValueError(f"Invalid SWF signature: {path}")
        if hashlib.sha256(data).hexdigest() != entry["sha256"]:
            raise ValueError(f"SHA256 mismatch: {path}")
    derived = json.loads((ASSETS / "compat/sha256.json").read_text(encoding="utf-8"))
    for name, digest in derived.items():
        data = (ASSETS / "compat" / name).read_bytes()
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError(f"Compatibility asset mismatch: {name}")
    features = json.loads((ASSETS / "compat/January2016Features.json").read_text(encoding="utf-8"))["featureSettings"]
    assert [q["questTaskId"] for q in features["questSettingList"]] == list(range(11))
    assert [q["dateLock"] for q in features["questSettingList"]] == [0, 64, 64, 66, 66, 68, 68, 70, 70, 72, 73]
    assert [int(t["transformId"]) for t in features["transformationList"]] == list(range(1000, 1005))
    print(f"WADDLE_PREHISTORIC_2016_ASSETS=PASS originals={len(paths)} compatibility={len(derived)}")


if __name__ == "__main__":
    main()
