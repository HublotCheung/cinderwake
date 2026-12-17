#!/usr/bin/env python3
"""© 2026 Hublot_Cheung. Derive world silhouettes from the supplied icon kit.

Requires Pillow. Original portrait PNGs remain byte-for-byte unchanged.
The masks describe this kit's card layers, not a general dark-color key.
"""
import hashlib
import json
from pathlib import Path
from PIL import Image, PngImagePlugin

ROOT = Path(__file__).resolve().parents[1] / "public/art/cinderwake"
manifest = json.loads((ROOT / "art-manifest.json").read_text())
source = [a for a in manifest["assets"] if a["key"].startswith(
    ("equipment-", "artifact-", "accord-cache", "accord-curse"))]
derived = []
for asset in source:
    key = asset["key"]
    image = Image.open(ROOT / asset["file"].removeprefix("game-art/")).convert("RGBA")
    original = image.copy()
    if key.startswith("artifact-memory-"):
        # The central inscribed tablet is the object; its display plinth is UI.
        keep = lambda x, y: 6 <= x < 26 and 6 <= y < 24
    else:
        artifact = key.startswith("artifact-")
        top, bottom = (4, 27) if artifact else (3, 28)
        bg = original.getpixel((3, 6)) if artifact else original.getpixel((2, 6))
        border = (11, 20, 26, 255)
        highlight = (82, 103, 106, 255)
        rivet = (119, 121, 106, 255)
        shadow = (17, 27, 33, 255)
        def keep(x, y):
            pixel = original.getpixel((x, y))
            if pixel in (bg, border):
                return False
            if y == top and pixel == highlight:
                return False
            if y == bottom and pixel == shadow:
                return False
            if y in (top + 1, bottom - 1) and x in ((5, 26) if artifact else (4, 27)) and pixel == rivet:
                return False
            return True
    for y in range(image.height):
        for x in range(image.width):
            if not keep(x, y):
                image.putpixel((x, y), (0, 0, 0, 0))
    out_key = key.replace("equipment-", "held-") if key.startswith("equipment-") else f"world-{key}"
    relative = f"world/{out_key}.png"
    path = ROOT / relative
    path.parent.mkdir(exist_ok=True)
    meta = PngImagePlugin.PngInfo()
    meta.add_text("Copyright", "Copyright 2026 Hublot_Cheung. Non-commercial study and collaborative development only. Third-party dependencies retain their licenses.")
    meta.add_text("Source", f"{asset['file']}; card layers removed for CINDERWAKE 5.2.1")
    image.save(path, pnginfo=meta)
    derived.append({
        "key": out_key, "file": f"game-art/{relative}", "width": image.width, "height": image.height,
        "category": "world", "source": f"derived-from:{key}", "author": "Hublot_Cheung",
        "sha256": hashlib.sha256(path.read_bytes()).hexdigest()
    })
keys = {a["key"] for a in derived}
manifest["assets"] = [a for a in manifest["assets"] if a["key"] not in keys] + derived
manifest["counts"] = {"expectedRuntime": 521 + len(derived),
                      "renderedRegistry": 522 + len(derived), "pngFiles": 522 + len(derived)}
manifest["derivatives"] = {"owner": "Hublot_Cheung", "version": "5.2.1", "count": len(derived),
                           "recipe": "scripts/derive-world-art.py", "originalAssetsPreserved": 522}
(ROOT / "art-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
print(f"Derived {len(derived)} transparent world/held sprites; preserved all original cards.")
