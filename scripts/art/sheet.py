"""Contact sheet of the painted art for review: python scripts/art/sheet.py <kind> <out.png>"""
import sys
from pathlib import Path
from PIL import Image

kind, out = sys.argv[1], sys.argv[2]
files = sorted(Path("art-src/raw", kind).glob("*.png"))
ims = [Image.open(f).convert("RGBA") for f in files]
w, h = ims[0].size
cols = min(4, len(ims))
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGBA", (w * cols, h * rows), (58, 40, 40, 255))
for i, im in enumerate(ims):
    sheet.alpha_composite(im, ((i % cols) * w, (i // cols) * h))
sheet.save(out)
print(" ".join(f.stem for f in files))
