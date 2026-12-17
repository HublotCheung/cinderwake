# © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
"""Import only inspected PNG data and manifest; never execute archive scripts."""
import json
import sys
import zipfile
from pathlib import Path

with zipfile.ZipFile(sys.argv[1]) as archive:
    manifests = [n for n in archive.namelist() if n.endswith("/manifests/assets.json")]
    if len(manifests) != 1:
        raise ValueError(manifests)
    manifest = json.loads(archive.read(manifests[0]))
    root = manifests[0].split("/")[0] + "/"
    target = Path("public/art/cinderwake")
    target.mkdir(parents=True, exist_ok=True)
    for asset in manifest["assets"]:
        relative = Path(asset["file"]).relative_to("game-art")
        if ".." in relative.parts or relative.suffix != ".png":
            raise ValueError(relative)
        output = target / relative
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_bytes(archive.read(root + asset["file"]))
    manifest["copyright"] = "© 2026 Hublot_Cheung"
    (target / "art-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2))
    print(f'Imported {len(manifest["assets"])} PNG textures')
