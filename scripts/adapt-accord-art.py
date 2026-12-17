# © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
"""Adapt inspected originals. Requires Pillow; always reads the original ZIP."""
import hashlib
import io
import json
import sys
import zipfile
from collections import Counter
from pathlib import Path
from PIL import Image, ImageDraw, PngImagePlugin

target = Path("public/art/cinderwake")
manifest = json.loads((target / "art-manifest.json").read_text())
changes = []
with zipfile.ZipFile(sys.argv[1]) as archive:
    for asset in manifest["assets"]:
        key = asset["key"]
        if not (key.startswith("bg-sky-") or key.startswith("shield-") or key.startswith("spiker-")):
            continue
        original = archive.read("cinderwake-art-kit/" + asset["file"])
        image = Image.open(io.BytesIO(original)).convert("RGBA")
        if key.startswith("bg-sky-"):
            # The glow was painted with replacement alpha, punching a hole in
            # the opaque sky. Composite against each row's dominant sky color.
            pixels = image.load()
            for y in range(image.height):
                opaque = [pixels[x, y][:3] for x in range(image.width) if pixels[x, y][3] == 255]
                base = Counter(opaque).most_common(1)[0][0] if opaque else (20, 25, 31)
                for x in range(image.width):
                    r, g, b, a = pixels[x, y]
                    if a < 255:
                        pixels[x, y] = tuple(round(v*a/255 + bg*(1-a/255)) for v, bg in zip((r,g,b),base)) + (255,)
            reason = "Composite translucent sun glow over opaque row sky, removing black holes."
        else:
            frame = int(key.rsplit("-", 1)[1])
            draw = ImageDraw.Draw(image)
            if key.startswith("shield-"):
                # A travelling visor glint reads as an active sentry scan.
                draw.line((13+frame, 14, 13+frame, 15), fill="#ffe0a0", width=1)
            else:
                # Mechanical pressure lamps animate below the spike crown.
                draw.rectangle((8, 18, 14, 19), fill="#21323a")
                draw.line((8+frame, 18, 8+frame, 19), fill="#e7b67b", width=1)
            reason = "Add a six-frame visor scan / pressure-lamp cycle to repeated source frames."
        output = target / asset["file"].removeprefix("game-art/")
        metadata = PngImagePlugin.PngInfo()
        metadata.add_text("Copyright", "© 2026 Hublot_Cheung · Non-commercial study and collaborative development only.")
        image.save(output, pnginfo=metadata)
        changes.append({"key":key,"file":str(output),"sourceSha256":hashlib.sha256(original).hexdigest(),"reason":reason})

Path("docs/accord-art-adaptations.json").write_text(json.dumps({
    "owner":"Hublot_Cheung", "source":"Uploaded cinderwake-art-kit, source revision 464d2f5",
    "outputHashes":"OWNERSHIP.json (after watermark metadata)",
    "changes":changes,
}, indent=2))
print(f"Adapted {len(changes)} backgrounds / animation frames; preserved dimensions and collision origins.")
