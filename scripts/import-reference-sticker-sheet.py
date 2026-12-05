"""Split an approved artwork sheet into offline PaperBloom assets. Requires Pillow."""

import argparse
import json
from pathlib import Path

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public" / "stickers"
METADATA = ROOT / "src" / "data" / "premium-reference-artwork.json"
CATALOG = ROOT / "src" / "data" / "premium-reference-catalog.json"


def plaque_panel(tile):
    """Find a continuous, pale writing area on the lower right of an illustrated label."""
    pixels = tile.convert("RGB").resize((100, 100)).load()
    best = None
    for left in range(43, 58, 3):
        for right in (90, 93, 96):
            start = 47
            for y in range(47, 98):
                light = sum(
                    min(pixels[x, y]) >= 225 and max(pixels[x, y]) - min(pixels[x, y]) <= 28
                    for x in range(left, right)
                )
                if y < 97 and light >= (right - left) * 0.9:
                    continue
                score = (right - left) * (y - start)
                if y - start >= 18 and (best is None or score > best[0]):
                    best = (score, {
                        "x": (left + right) / 2,
                        "width": right - left - 2,
                        "top": start + 1,
                        "bottom": y - 1,
                    })
                start = y + 1
    return best[1] if best else None


def cutout(tile):
    """Remove only the near-white paper connected to the tile edges."""
    rgb = tile.convert("RGB")
    mask = rgb.convert("L").point(lambda value: 255 if value >= 244 else 0)
    for x, y in ((0, 0), (tile.width - 1, 0), (0, tile.height - 1), (tile.width - 1, tile.height - 1)):
        if mask.getpixel((x, y)) == 255:
            ImageDraw.floodfill(mask, (x, y), 128)
    rgb.putalpha(mask.point(lambda value: 0 if value == 128 else 255))
    return rgb


def grid_edges(sheet, count, across):
    """Snap equally spaced cuts to a nearby white gutter when one is visible."""
    view = sheet.convert("RGB")
    if not across:
        view = view.transpose(Image.Transpose.TRANSPOSE)
    view = view.resize((view.width, min(view.height, 160)))
    data = view.load()
    edges = [0]
    step = view.width / count
    reach = round(step * 0.085)
    for index in range(1, count):
        target = round(step * index)
        best = (0.0, target)
        for x in range(target - reach, target + reach + 1):
            white = sum(min(data[x, y]) >= 235 for y in range(view.height)) / view.height
            score = white - abs(target - x) / max(reach, 1) * 0.07
            if score > best[0]:
                best = (score, x)
        edges.append(best[1] if best[0] >= 0.59 else target)
    return edges + [view.width]


def read_metadata():
    return json.loads(METADATA.read_text(encoding="utf-8")) if METADATA.exists() else {
        "backgrounds": [], "characters": []
    }


def save_group(metadata, key, assets):
    incoming = {asset["id"] for asset in assets}
    records = [asset for asset in metadata[key] if asset["id"] not in incoming]
    records.extend(assets)
    metadata[key] = sorted(records, key=lambda asset: asset["id"])
    METADATA.write_text(json.dumps(metadata, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    write_manifest(metadata)


def write_manifest(metadata):
    references = {entry["id"]: entry["references"] for entry in json.loads(CATALOG.read_text(encoding="utf-8"))}
    original = {
        "sourceUrl": None,
        "author": "Original artwork generated with OpenAI ImageGen for PaperBloom",
        "license": "Original generated project artwork",
        "attributionRequired": False,
    }
    assets = [
        {
            "path": f"/stickers/{family}/{asset['file']}",
            "width": asset["width"],
            "height": asset["height"],
            "referenceImages": references.get(asset["id"], []),
            **asset.get("source", original),
        }
        for family in ("backgrounds", "characters")
        for asset in metadata[family]
    ]
    manifest = {"version": 1, "assets": assets}
    (PUBLIC / "asset-manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("image", type=Path)
    parser.add_argument("group")
    parser.add_argument("columns", type=int)
    parser.add_argument("rows", type=int)
    parser.add_argument("--trim", type=int, default=2, help="Pixels to remove from every tile edge")
    parser.add_argument("--cutout", action="store_true")
    parser.add_argument("--plaques", action="store_true")
    parser.add_argument("--characters", nargs="+", metavar="NAME")
    parser.add_argument("--id", help="Replace a single existing asset when importing a one-tile image")
    args = parser.parse_args()
    count = args.columns * args.rows
    if args.characters and len(args.characters) != count:
        parser.error("--characters requires one name for every tile")
    if args.id and count != 1:
        parser.error("--id can only be used with one tile")

    family = "characters" if args.characters else "backgrounds"
    folder = PUBLIC / family
    folder.mkdir(parents=True, exist_ok=True)
    assets = []
    with Image.open(args.image) as sheet:
        columns = grid_edges(sheet, args.columns, True)
        rows = grid_edges(sheet, args.rows, False)
        for index in range(count):
            y, x = divmod(index, args.columns)
            trim = args.trim
            tile = sheet.crop((
                columns[x] + trim,
                rows[y] + trim,
                columns[x + 1] - trim,
                rows[y + 1] - trim,
            ))
            asset_id = args.id or f"{args.group}-{index + 1:02}"
            if args.cutout:
                tile = cutout(tile)
            if args.characters:
                tile = tile.convert("RGBA")
                box = tile.getchannel("A").getbbox()
                if box:
                    tile = tile.crop(box)
            file = f"{asset_id}.webp"
            tile.save(folder / file, "WEBP", quality=93, method=6)
            asset = {
                "id": asset_id, "file": file, "width": tile.width, "height": tile.height,
                "transparent": args.cutout or bool(args.characters),
                "panel": plaque_panel(tile) if args.plaques else None,
            }
            if args.characters:
                asset["name"] = args.characters[index]
            assets.append(asset)
    save_group(read_metadata(), family, assets)
    print(f"Saved {len(assets)} {family} in {folder.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
