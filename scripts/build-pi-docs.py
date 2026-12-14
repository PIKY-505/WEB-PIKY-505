"""Converts the intermodular project PDFs into watermarked, low-res WebP pages.

Same idea as build-docs.sh (originals never enter the repo), but in Python so it
runs on Windows without poppler/ImageMagick. Each private-docs/PI/<name>.pdf
becomes public/docs/pi/<name>-001.webp ... plus src/assets/docs/pi/sizes.json for the viewer.
Pages go to public/ (not src/) so Vite never turns ~700 images into modules.
Usage: python scripts/build-pi-docs.py      (needs: pip install pymupdf pillow)
"""
import io
import json
from pathlib import Path

import pymupdf
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "private-docs" / "PI"  # git-ignored; never commit the originals
OUT = ROOT / "public" / "docs" / "pi"
SIZES = ROOT / "src" / "assets" / "docs" / "pi" / "sizes.json"
WIDTH = 1000  # max published width: readable on screen, poor for printing
QUALITY = 60


def watermark_tile():
    tile = Image.new("RGBA", (460, 260), (0, 0, 0, 0))
    try:
        font = ImageFont.truetype("arial.ttf", 22)
    except OSError:
        font = ImageFont.load_default(22)
    text = Image.new("RGBA", (420, 40), (0, 0, 0, 0))
    ImageDraw.Draw(text).text((210, 20), "PIKY-505 · solo visualización", font=font, fill=(0, 0, 0, 51), anchor="mm")
    text = text.rotate(25, expand=True, resample=Image.BICUBIC)
    tile.alpha_composite(text, ((460 - text.width) // 2, (260 - text.height) // 2))
    return tile


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob("*.webp"):
        old.unlink()
    tile = watermark_tile()
    sizes = {}
    for pdf in sorted(SRC.glob("*.pdf")):
        doc = pymupdf.open(pdf)
        for i, page in enumerate(doc, 1):
            zoom = WIDTH / page.rect.width
            pix = page.get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), alpha=False)
            img = Image.open(io.BytesIO(pix.tobytes("png"))).convert("RGBA")
            for y in range(0, img.height, tile.height):
                for x in range(0, img.width, tile.width):
                    img.alpha_composite(tile, (x, y))
            name = f"{pdf.stem}-{i:03d}"
            img.convert("RGB").save(OUT / f"{name}.webp", "WEBP", quality=QUALITY, method=6)
            sizes[f"pi/{name}"] = [img.width, img.height]
        print(f"  {pdf.stem}: {len(doc)} páginas")
    SIZES.parent.mkdir(parents=True, exist_ok=True)
    SIZES.write_text(json.dumps(sizes, indent=0), encoding="utf-8")


if __name__ == "__main__":
    main()
