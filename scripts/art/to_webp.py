"""Convert a source PNG in art-src/ to a game WebP in src/assets/art/<kind>/<id>.webp.

Usage: python scripts/art/to_webp.py <src.png> <kind> <id> <max_w> <max_h>
"""
import sys
from pathlib import Path

from PIL import Image

src, kind, art_id, max_w, max_h = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
out = Path('src/assets/art') / kind / f'{art_id}.webp'
out.parent.mkdir(parents=True, exist_ok=True)
img = Image.open(src).convert('RGB')
img.thumbnail((max_w, max_h), Image.LANCZOS)
img.save(out, 'WEBP', quality=82, method=6)
print(out, img.size, out.stat().st_size // 1024, 'KB')
