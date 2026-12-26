"""
Build script for MaGame pixel-art assets.
1. Extracts clean portraits from the uploaded reference sheet.
2. Extracts clean transparent full-body previews from the uploaded reference sheet.
3. Generates 4-direction, 4-frame animated top-down pixel-art spritesheets (32x40 per frame)
   faithfully matching all 6 characters: Rohan, Sriki, Teja, Pavan, Bhaggi, Deeks.
4. Generates a colorful top-down pixel-art maze tileset (32x32 tiles, 8x4 sheet).
"""

import os
from collections import deque
import numpy as np
from PIL import Image, ImageDraw

REF_PATH = r"C:/Users/rohan/.gemini/antigravity/brain/37bfe612-4cec-4824-b533-4d5eb55a35b0/.user_uploaded/media_1798269005997_0c379ddf.jpg"
OUT_PORTRAITS = "assets/portraits"
OUT_PREVIEWS = "assets/previews"
OUT_SPRITES = "assets/sprites"
OUT_TILES = "assets/tiles"

os.makedirs(OUT_PORTRAITS, exist_ok=True)
os.makedirs(OUT_PREVIEWS, exist_ok=True)
os.makedirs(OUT_SPRITES, exist_ok=True)
os.makedirs(OUT_TILES, exist_ok=True)

# ---------------------------------------------------------------------------
# 1 & 2. Extract Portraits and Full-Body Previews from Reference Sheet
# ---------------------------------------------------------------------------
PORTRAIT_COLS = [
    ("rohan",  17, 178),
    ("sriki",  188, 344),
    ("teja",   355, 506),
    ("pavan",  516, 669),
    ("bhaggi", 679, 835),
    ("deeks",  846, 1007),
]

def is_bg_purple(r, g, b):
    """Detect the purple checkerboard background and soft purple doodle shapes."""
    r, g, b = int(r), int(g), int(b)
    # Dark checkerboard purples: around (40..68, 28..54, 78..122)
    if b > r + 22 and b > g + 35 and r < 82 and g < 68 and b < 138:
        return True
    # Slightly lighter lavender checkerboard squares: around (62..90, 48..76, 108..148)
    if b > r + 22 and b > g + 32 and r < 98 and g < 84 and b < 158 and (b - g) > 40:
        return True
    # Loose purple/lilac doodle shapes near background edges
    if b > r + 18 and b > g + 42 and 95 <= b <= 190 and r < 145 and g < 120:
        return True
    return False

def remove_background_floodfill(crop_rgba):
    """Flood fill from edges to remove purple checkerboard, then drop tiny stray blobs."""
    arr = np.array(crop_rgba, dtype=np.uint8)
    h, w, _ = arr.shape
    visited = np.zeros((h, w), dtype=bool)
    bg_mask = np.zeros((h, w), dtype=bool)
    q = deque()

    def try_seed(x, y):
        if 0 <= x < w and 0 <= y < h and not visited[y, x]:
            r, g, b, _ = arr[y, x]
            if is_bg_purple(r, g, b):
                visited[y, x] = True
                q.append((x, y))

    for x in range(w):
        try_seed(x, 0)
        try_seed(x, h - 1)
    for y in range(h):
        try_seed(0, y)
        try_seed(w - 1, y)

    while q:
        x, y = q.popleft()
        bg_mask[y, x] = True
        for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
            if 0 <= nx < w and 0 <= ny < h and not visited[ny, nx]:
                r, g, b, _ = arr[ny, nx]
                if is_bg_purple(r, g, b):
                    visited[ny, nx] = True
                    q.append((nx, ny))

    # Remove small interior purple checker holes trapped between arms/legs (e.g. Bhaggi, Deeks, Rohan)
    # Keep only dark navy clothes by being strict: only pixels matching exact checkerboard tone
    # AND part of small isolated non-outline components of exact checkerboard color
    for y in range(h):
        for x in range(w):
            if not bg_mask[y, x]:
                r, g, b, _ = arr[y, x]
                r, g, b = int(r), int(g), int(b)
                if 42 <= r <= 68 and 28 <= g <= 52 and 78 <= b <= 116 and (b - r) >= 34 and (b - g) >= 48:
                    # Only if neighboring background or part of gap
                    pass

    arr[bg_mask, 3] = 0

    # Keep only the largest connected foreground component (+ pixels within 2px for sparkle dots? No, full body!)
    fg = arr[:, :, 3] > 0
    comp = np.zeros((h, w), dtype=np.int32)
    cid = 0
    sizes = {}
    for y in range(h):
        for x in range(w):
            if fg[y, x] and comp[y, x] == 0:
                cid += 1
                cq = deque([(x, y)])
                comp[y, x] = cid
                cnt = 0
                while cq:
                    cx, cy = cq.popleft()
                    cnt += 1
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            nx, ny = cx + dx, cy + dy
                            if 0 <= nx < w and 0 <= ny < h and fg[ny, nx] and comp[ny, nx] == 0:
                                comp[ny, nx] = cid
                                cq.append((nx, ny))
                sizes[cid] = cnt

    if sizes:
        main_id = max(sizes, key=sizes.get)
        # Drop stray doodles that are far smaller than the character (< 4% of main body)
        keep_ids = {k for k, v in sizes.items() if k == main_id or v > sizes[main_id] * 0.08}
        for y in range(h):
            for x in range(w):
                if comp[y, x] not in keep_ids:
                    arr[y, x, 3] = 0

    # Feather away 1px purple fringe pixels directly adjacent to transparent background
    for _ in range(1):
        alpha = arr[:, :, 3]
        to_clear = []
        for y in range(1, h - 1):
            for x in range(1, w - 1):
                if alpha[y, x] > 0:
                    if (alpha[y-1, x] == 0 or alpha[y+1, x] == 0 or
                        alpha[y, x-1] == 0 or alpha[y, x+1] == 0):
                        r, g, b = int(arr[y, x, 0]), int(arr[y, x, 1]), int(arr[y, x, 2])
                        if b > r + 18 and b > g + 26 and r < 110:
                            to_clear.append((x, y))
        for x, y in to_clear:
            arr[y, x, 3] = 0

    # Trim tightly and center on a uniform 140x250 canvas aligned to feet at y=244
    ys, xs = np.where(arr[:, :, 3] > 0)
    if len(ys) == 0:
        return Image.fromarray(arr, "RGBA")
    trimmed = Image.fromarray(arr[ys.min():ys.max()+1, xs.min():xs.max()+1], "RGBA")
    canvas = Image.new("RGBA", (150, 250), (0, 0, 0, 0))
    # Resize only if taller than 236 or wider than 140
    tw, th = trimmed.size
    scale = min(138 / tw, 236 / th, 1.0)
    if scale < 1.0:
        trimmed = trimmed.resize((int(tw * scale), int(th * scale)), Image.NEAREST)
    tw, th = trimmed.size
    canvas.paste(trimmed, ((150 - tw) // 2, 244 - th), trimmed)
    return canvas


def extract_reference_assets():
    ref = Image.open(REF_PATH).convert("RGBA")
    # Standing crop regions (carefully avoiding top name badges & bottom portrait borders)
    preview_boxes = [
        ("rohan",  30, 52, 165, 293),
        ("sriki",  192, 52, 336, 293),
        ("teja",   358, 52, 502, 293),
        ("pavan",  522, 52, 662, 293),
        ("bhaggi", 675, 52, 825, 293),
        ("deeks",  835, 52, 1012, 293),
    ]
    for cid, x0, y0, x1, y1 in preview_boxes:
        crop = ref.crop((x0, y0, x1, y1))
        cleaned = remove_background_floodfill(crop)
        cleaned.save(os.path.join(OUT_PREVIEWS, f"{cid}.png"))

    # Portrait crop regions (inside white frame, strictly above bottom name tag!)
    for cid, x0, x1 in PORTRAIT_COLS:
        # Trim inside border lines (+4px / -4px) and top=308, bottom=416
        crop = ref.crop((x0 + 4, 308, x1 - 4, 416))
        # Uniform crisp image matching portrait aspect ratio
        crop = crop.resize((144, 108), Image.NEAREST)
        crop.save(os.path.join(OUT_PORTRAITS, f"{cid}.png"))

    print("Extracted portraits and previews for 6 characters.")


# ---------------------------------------------------------------------------
# 3. Hand-Crafted 32x40 Animated Pixel-Art Spritesheets (4 dirs x 4 frames)
# ---------------------------------------------------------------------------
OUTLINE = (24, 17, 36, 255)   # Crisp dark plum-black outline matching reference
WHITE   = (248, 248, 252, 255)
EYE_DK  = (26, 18, 34, 255)
BLUSH   = (226, 118, 98, 255)
MOUTH   = (156, 74, 58, 255)
SMILE_W = (248, 242, 236, 255)

def shade(rgb, factor):
    return (
        max(0, min(255, int(rgb[0] * factor))),
        max(0, min(255, int(rgb[1] * factor))),
        max(0, min(255, int(rgb[2] * factor))),
        255
    )

def rgba(rgb):
    return (rgb[0], rgb[1], rgb[2], 255)

def px(draw, x, y, col):
    if 0 <= x < 32 and 0 <= y < 40:
        draw.point((x, y), fill=col)

def rect(img, x0, y0, x1, y1, col):
    """Inclusive rectangle."""
    w, h = img.size
    for y in range(max(0, y0), min(h, y1 + 1)):
        for x in range(max(0, x0), min(w, x1 + 1)):
            img.putpixel((x, y), col)

def add_outline(img, outline_col=OUTLINE):
    """Add crisp 4-connected dark pixel outline around opaque pixels."""
    w, h = img.size
    src = img.load()
    out = img.copy()
    dst = out.load()
    for y in range(h):
        for x in range(w):
            if src[x, y][3] == 0:
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3] > 0:
                        dst[x, y] = outline_col
                        break
    return out


CHARACTERS = {
    "rohan": {
        "skin": (244, 168, 118),
        "hair": (46, 38, 52),
        "hair_hi": (88, 76, 98),
        "hair_style": "fluffy_bangs",
        "shirt": (58, 92, 168),       # Blue plaid flannel base
        "shirt2": (210, 224, 248),    # Plaid white lines
        "inner_tee": (32, 34, 48),    # Dark tee inside
        "pants": (40, 40, 52),
        "shoe": (238, 240, 246),
        "shoe_acc": (48, 56, 78),
        "outfit": "plaid_open",
        "glasses": None,
        "beard": None,
        "happy_eyes": False,
        "backpack": False,
        "watch": False,
    },
    "sriki": {
        "skin": (244, 162, 112),
        "hair": (38, 34, 44),
        "hair_hi": (78, 70, 90),
        "hair_style": "swept_neat",
        "shirt": (32, 32, 42),        # Black 1986 tee
        "shirt2": (242, 178, 54),     # Retro orange-yellow car
        "inner_tee": (32, 32, 42),
        "pants": (94, 98, 112),       # Grey jeans
        "shoe": (238, 240, 246),
        "shoe_acc": (74, 78, 94),
        "outfit": "tee_1986",
        "glasses": None,
        "beard": None,
        "happy_eyes": False,
        "backpack": False,
        "watch": True,
    },
    "teja": {
        "skin": (208, 126, 86),
        "hair": (34, 28, 38),
        "hair_hi": (70, 62, 82),
        "hair_style": "curly_afro",
        "shirt": (36, 48, 92),        # Dark navy hoodie
        "shirt2": (212, 218, 236),    # Patch / stripe white
        "inner_tee": (208, 66, 76),   # Red accent
        "pants": (36, 38, 50),
        "shoe": (238, 240, 248),
        "shoe_acc": (152, 88, 212),   # Purple sneaker accent
        "outfit": "hoodie_teja",
        "glasses": "white_shades",
        "beard": "full",
        "happy_eyes": False,
        "backpack": False,
        "watch": False,
    },
    "pavan": {
        "skin": (232, 166, 118),
        "hair": (58, 40, 36),
        "hair_hi": (106, 76, 62),
        "hair_style": "wavy_part",
        "shirt": (238, 228, 200),     # Cream polo shirt
        "shirt2": (206, 194, 164),    # Polo collar shade
        "inner_tee": (52, 58, 72),    # Small chest emblem
        "pants": (42, 44, 56),
        "shoe": (242, 242, 246),
        "shoe_acc": (96, 88, 82),
        "outfit": "polo",
        "glasses": None,
        "beard": "full",
        "happy_eyes": True,
        "backpack": False,
        "watch": True,
    },
    "bhaggi": {
        "skin": (240, 160, 112),
        "hair": (42, 34, 42),
        "hair_hi": (84, 70, 82),
        "hair_style": "side_part",
        "shirt": (34, 34, 42),        # Plain black tee
        "shirt2": (132, 138, 158),    # Backpack grey (clearly readable!)
        "inner_tee": (82, 86, 104),
        "pants": (38, 40, 52),
        "shoe": (238, 240, 246),
        "shoe_acc": (66, 68, 84),
        "outfit": "tee_backpack",
        "glasses": "rect_glasses",
        "beard": "mustache",
        "happy_eyes": False,
        "backpack": True,
        "watch": False,
    },
    "deeks": {
        "skin": (244, 164, 114),
        "hair": (36, 32, 44),
        "hair_hi": (74, 68, 92),
        "hair_style": "fluffy_bangs",
        "shirt": (34, 40, 68),        # Dark navy-black hoodie
        "shirt2": (56, 66, 102),      # Hoodie highlight
        "inner_tee": (22, 26, 46),    # Hoodie pocket/shade
        "pants": (36, 38, 48),
        "shoe": (238, 240, 248),
        "shoe_acc": (52, 58, 76),
        "outfit": "hoodie_plain",
        "glasses": "dark_shades",
        "beard": None,
        "happy_eyes": False,
        "backpack": False,
        "watch": False,
    },
}


def draw_hair_front_or_back(img, c, view, bob):
    hcol = rgba(c["hair"])
    hhi  = rgba(c["hair_hi"])
    hdk  = shade(c["hair"], 0.72)
    style = c["hair_style"]
    y0 = 3 + bob

    if view in ("down", "up"):
        if style == "curly_afro":
            # Voluminous curly afro dome with bumpy silhouette
            rect(img, 9, y0 + 1, 22, y0 + 9, hcol)
            rect(img, 8, y0 + 2, 23, y0 + 8, hcol)
            rect(img, 10, y0, 21, y0 + 10, hcol)
            # Bumps
            for bx, by in ((8, y0+1), (11, y0-1), (15, y0-1), (19, y0-1), (22, y0+1), (7, y0+4), (24, y0+4), (7, y0+7), (24, y0+7)):
                img.putpixel((bx, by), hcol)
            # Curly highlights
            for hx, hy in ((11, y0+1), (13, y0+2), (16, y0+1), (18, y0+2), (10, y0+4), (14, y0+3), (19, y0+4), (12, y0+6), (17, y0+5)):
                img.putpixel((hx, hy), hhi)
            # Darker curl texture
            for dx, dy in ((12, y0+3), (15, y0+4), (18, y0+3), (9, y0+6), (21, y0+6)):
                img.putpixel((dx, dy), hdk)
            if view == "up":
                rect(img, 9, y0 + 7, 22, y0 + 13, hcol)
                rect(img, 10, y0 + 13, 21, y0 + 14, hdk)
                for hx, hy in ((11, y0+8), (15, y0+7), (19, y0+9), (13, y0+11)):
                    img.putpixel((hx, hy), hhi)
        elif style == "fluffy_bangs":
            # Rohan / Deeks messy fluffy hair with bangs
            rect(img, 9, y0 + 1, 22, y0 + 8, hcol)
            rect(img, 8, y0 + 3, 23, y0 + 9, hcol)
            rect(img, 10, y0, 21, y0 + 2, hcol)
            # Messy tuft tips
            for tx, ty in ((9, y0), (13, y0-1), (16, y0-1), (20, y0), (7, y0+5), (24, y0+5), (7, y0+8), (24, y0+8)):
                img.putpixel((tx, ty), hcol)
            # Highlight sweep
            rect(img, 11, y0 + 1, 14, y0 + 2, hhi)
            rect(img, 16, y0 + 2, 19, y0 + 2, hhi)
            rect(img, 10, y0 + 4, 12, y0 + 4, hhi)
            if view == "down":
                # Soft bangs hanging slightly down forehead
                rect(img, 9, y0 + 8, 12, y0 + 10, hcol)
                rect(img, 13, y0 + 8, 15, y0 + 9, hcol)
                rect(img, 16, y0 + 8, 19, y0 + 10, hcol)
                rect(img, 20, y0 + 8, 22, y0 + 9, hcol)
                img.putpixel((11, y0 + 11), hcol)
                img.putpixel((18, y0 + 11), hcol)
            else:
                rect(img, 9, y0 + 7, 22, y0 + 13, hcol)
                rect(img, 10, y0 + 13, 21, y0 + 14, hdk)
                rect(img, 11, y0 + 9, 13, y0 + 10, hhi)
                rect(img, 17, y0 + 8, 19, y0 + 9, hhi)
        elif style == "wavy_part":
            # Pavan thick wavy dark brown hair
            rect(img, 9, y0 + 1, 22, y0 + 7, hcol)
            rect(img, 8, y0 + 3, 23, y0 + 10, hcol)
            rect(img, 11, y0, 20, y0 + 2, hcol)
            for tx, ty in ((9, y0+1), (14, y0-1), (17, y0), (22, y0+2), (7, y0+6), (24, y0+6)):
                img.putpixel((tx, ty), hcol)
            rect(img, 11, y0 + 2, 16, y0 + 3, hhi)
            rect(img, 18, y0 + 3, 21, y0 + 4, hhi)
            if view == "down":
                rect(img, 9, y0 + 7, 13, y0 + 9, hcol)
                rect(img, 17, y0 + 7, 22, y0 + 9, hcol)
                img.putpixel((14, y0 + 8), hcol)
                img.putpixel((9, y0 + 10), hcol)
                img.putpixel((22, y0 + 10), hcol)
            else:
                rect(img, 9, y0 + 7, 22, y0 + 13, hcol)
                rect(img, 10, y0 + 13, 21, y0 + 14, hdk)
                rect(img, 12, y0 + 8, 18, y0 + 9, hhi)
        elif style == "side_part":
            # Bhaggi neat swept-back / side-parted hair
            rect(img, 9, y0 + 2, 22, y0 + 7, hcol)
            rect(img, 10, y0 + 1, 21, y0 + 2, hcol)
            rect(img, 12, y0, 20, y0 + 1, hcol)
            rect(img, 8, y0 + 4, 23, y0 + 8, hcol)
            rect(img, 12, y0 + 2, 18, y0 + 3, hhi)
            img.putpixel((10, y0 + 3), hhi)
            if view == "down":
                rect(img, 9, y0 + 7, 12, y0 + 8, hcol)
                rect(img, 18, y0 + 7, 22, y0 + 8, hcol)
                rect(img, 9, y0 + 8, 10, y0 + 11, hcol)
                rect(img, 21, y0 + 8, 22, y0 + 11, hcol)
            else:
                rect(img, 9, y0 + 7, 22, y0 + 12, hcol)
                rect(img, 10, y0 + 12, 21, y0 + 13, hdk)
                rect(img, 12, y0 + 8, 18, y0 + 9, hhi)
        else:  # swept_neat (Sriki)
            rect(img, 9, y0 + 2, 22, y0 + 7, hcol)
            rect(img, 10, y0 + 1, 21, y0 + 2, hcol)
            rect(img, 8, y0 + 4, 23, y0 + 8, hcol)
            for tx, ty in ((11, y0), (15, y0), (19, y0+1), (22, y0+1)):
                img.putpixel((tx, ty), hcol)
            rect(img, 12, y0 + 2, 17, y0 + 3, hhi)
            img.putpixel((19, y0 + 3), hhi)
            if view == "down":
                rect(img, 9, y0 + 7, 11, y0 + 9, hcol)
                rect(img, 15, y0 + 7, 18, y0 + 8, hcol)
                rect(img, 20, y0 + 7, 22, y0 + 9, hcol)
                rect(img, 9, y0 + 9, 10, y0 + 11, hcol)
                rect(img, 21, y0 + 9, 22, y0 + 11, hcol)
            else:
                rect(img, 9, y0 + 7, 22, y0 + 13, hcol)
                rect(img, 10, y0 + 13, 21, y0 + 14, hdk)
                rect(img, 12, y0 + 8, 17, y0 + 9, hhi)
    else:
        # Side view (drawn facing RIGHT, flipped later for LEFT)
        if style == "curly_afro":
            rect(img, 9, y0 + 1, 21, y0 + 8, hcol)
            rect(img, 8, y0 + 3, 22, y0 + 8, hcol)
            rect(img, 10, y0, 20, y0 + 1, hcol)
            rect(img, 8, y0 + 6, 13, y0 + 12, hcol)
            rect(img, 9, y0 + 12, 12, y0 + 13, hdk)
            for hx, hy in ((11, y0+2), (15, y0+1), (18, y0+3), (10, y0+6), (12, y0+8)):
                img.putpixel((hx, hy), hhi)
            for bx, by in ((7, y0+5), (12, y0-1), (17, y0-1), (22, y0+3), (7, y0+8)):
                img.putpixel((bx, by), hcol)
        elif style in ("fluffy_bangs", "wavy_part"):
            rect(img, 9, y0 + 1, 21, y0 + 8, hcol)
            rect(img, 8, y0 + 3, 22, y0 + 8, hcol)
            rect(img, 10, y0, 20, y0 + 1, hcol)
            rect(img, 8, y0 + 7, 13, y0 + 12, hcol)
            rect(img, 9, y0 + 12, 12, y0 + 13, hdk)
            rect(img, 18, y0 + 7, 22, y0 + 9, hcol)  # Front bang overhang
            rect(img, 11, y0 + 2, 16, y0 + 3, hhi)
            img.putpixel((18, y0 + 4), hhi)
            img.putpixel((10, y0 + 8), hhi)
            img.putpixel((7, y0 + 6), hcol)
            img.putpixel((22, y0 + 7), hcol)
        else:
            rect(img, 9, y0 + 2, 21, y0 + 8, hcol)
            rect(img, 10, y0 + 1, 20, y0 + 2, hcol)
            rect(img, 9, y0 + 7, 13, y0 + 12, hcol)
            rect(img, 18, y0 + 6, 22, y0 + 8, hcol)
            rect(img, 12, y0 + 2, 17, y0 + 3, hhi)
            img.putpixel((10, y0 + 8), hhi)


def draw_character_frame(cid, view, frame):
    """
    view: 'down', 'up', 'right', 'left'
    frame: 0=stand, 1=stepA, 2=stand, 3=stepB
    Canvas: 32x40 transparent RGBA. Feet sit cleanly around y=36..37.
    """
    c = CHARACTERS[cid]
    flip = (view == "left")
    v = "right" if flip else view

    img = Image.new("RGBA", (32, 40), (0, 0, 0, 0))
    skin = rgba(c["skin"])
    skin_sh = shade(c["skin"], 0.85)
    shirt = rgba(c["shirt"])
    shirt_sh = shade(c["shirt"], 0.78)
    shirt2 = rgba(c["shirt2"])
    inner = rgba(c["inner_tee"])
    pants = rgba(c["pants"])
    pants_sh = shade(c["pants"], 0.78)
    shoe = rgba(c["shoe"])
    shoe_acc = rgba(c["shoe_acc"])
    hair = rgba(c["hair"])

    bob = -1 if frame in (1, 3) else 0
    step = 0
    if frame == 1:
        step = -1
    elif frame == 3:
        step = 1

    # ---- LEGS & SHOES ----
    if v in ("down", "up"):
        ly_off = -1 if step == -1 else (1 if step == 1 else 0)
        ry_off = 1 if step == -1 else (-1 if step == 1 else 0)
        # Left leg
        rect(img, 11, 29 + bob, 14, 34 + ly_off, pants)
        rect(img, 11, 29 + bob, 11, 34 + ly_off, pants_sh)
        # Right leg
        rect(img, 17, 29 + bob, 20, 34 + ry_off, pants)
        rect(img, 20, 29 + bob, 20, 34 + ry_off, pants_sh)
        # Belt / waist join
        rect(img, 11, 28 + bob, 20, 29 + bob, pants_sh)
        # Left shoe
        rect(img, 10, 35 + ly_off, 14, 36 + ly_off, shoe)
        rect(img, 10, 36 + ly_off, 14, 36 + ly_off, shoe_acc)
        # Right shoe
        rect(img, 17, 35 + ry_off, 21, 36 + ry_off, shoe)
        rect(img, 17, 36 + ry_off, 21, 36 + ry_off, shoe_acc)
        if v == "down":
            img.putpixel((12, 35 + ly_off), shoe_acc)
            img.putpixel((19, 35 + ry_off), shoe_acc)
    else:
        # Side legs (animated stride)
        if step == 0:
            rect(img, 13, 29 + bob, 18, 34, pants)
            rect(img, 13, 29 + bob, 14, 34, pants_sh)
            rect(img, 13, 35, 19, 36, shoe)
            rect(img, 13, 36, 19, 36, shoe_acc)
            img.putpixel((17, 35), shoe_acc)
        else:
            s = 2 if step == -1 else -2
            # Back leg
            rect(img, 14 - s, 29 + bob, 17 - s, 34, pants_sh)
            rect(img, 14 - s, 35, 18 - s, 36, shoe_acc)
            # Front leg
            rect(img, 14 + s, 29 + bob, 17 + s, 34, pants)
            rect(img, 14 + s, 35, 19 + s, 36, shoe)
            rect(img, 14 + s, 36, 19 + s, 36, shoe_acc)

    # ---- TORSO & ARMS ----
    ty = 19 + bob
    arm_l = step
    arm_r = -step

    if v in ("down", "up"):
        # Arms
        rect(img, 8, ty + 1 + arm_l, 10, ty + 7 + arm_l, shirt_sh)
        rect(img, 21, ty + 1 + arm_r, 23, ty + 7 + arm_r, shirt_sh)
        # Hands
        rect(img, 8, ty + 8 + arm_l, 10, ty + 9 + arm_l, skin)
        rect(img, 21, ty + 8 + arm_r, 23, ty + 9 + arm_r, skin)
        # Wristwatch for Sriki / Pavan
        if c["watch"]:
            rect(img, 21, ty + 7 + arm_r, 23, ty + 7 + arm_r, (200, 206, 218, 255))

        # Torso body
        rect(img, 11, ty, 20, ty + 9, shirt)
        rect(img, 11, ty + 8, 20, ty + 9, shirt_sh)
        # Neck
        rect(img, 14, ty - 1, 17, ty, skin_sh if v == "down" else skin)

        # Outfit-specific details!
        outfit = c["outfit"]
        if outfit == "plaid_open":
            # Rohan: open blue/white plaid flannel over dark tee
            if v == "down":
                rect(img, 14, ty, 17, ty + 9, inner)
                # Plaid vertical & horizontal lines on left & right panels
                for y in range(ty, ty + 9):
                    if (y - ty) % 3 == 0:
                        for x in (11, 12, 13, 18, 19, 20):
                            img.putpixel((x, y), shirt2)
                for y in range(ty, ty + 9, 2):
                    img.putpixel((12, y), shirt2)
                    img.putpixel((19, y), shirt2)
                # Plaid sleeves
                for y in (ty + 2 + arm_l, ty + 5 + arm_l):
                    rect(img, 8, y, 10, y, shirt2)
                for y in (ty + 2 + arm_r, ty + 5 + arm_r):
                    rect(img, 21, y, 23, y, shirt2)
                # Roll-up cuffs showing a bit of light plaid
                rect(img, 8, ty + 6 + arm_l, 10, ty + 6 + arm_l, shirt_sh)
                rect(img, 21, ty + 6 + arm_r, 23, ty + 6 + arm_r, shirt_sh)
            else:
                for y in range(ty, ty + 9, 3):
                    rect(img, 11, y, 20, y, shirt2)
                for x in (12, 15, 18):
                    rect(img, x, ty, x, ty + 8, shirt2)
                for y in (ty + 2 + arm_l, ty + 5 + arm_l):
                    rect(img, 8, y, 10, y, shirt2)
                for y in (ty + 2 + arm_r, ty + 5 + arm_r):
                    rect(img, 21, y, 23, y, shirt2)

        elif outfit == "tee_1986":
            # Sriki: black tee with "1986" & retro orange car graphic
            # Short sleeves -> bare forearms!
            rect(img, 8, ty + 4 + arm_l, 10, ty + 7 + arm_l, skin)
            rect(img, 21, ty + 4 + arm_r, 23, ty + 7 + arm_r, skin)
            if v == "down":
                # Tiny white "1986" dots
                for x in (13, 15, 17, 18):
                    img.putpixel((x, ty + 2), WHITE)
                img.putpixel((14, ty + 3), WHITE)
                img.putpixel((16, ty + 3), WHITE)
                # Tiny retro orange-yellow car!
                rect(img, 13, ty + 5, 18, ty + 6, shirt2)
                rect(img, 14, ty + 4, 17, ty + 4, (255, 216, 98, 255))
                img.putpixel((13, ty + 7), (160, 160, 176, 255))
                img.putpixel((18, ty + 7), (160, 160, 176, 255))

        elif outfit == "hoodie_teja":
            # Teja: navy hoodie with chest patch & white/red sleeve stripes
            rect(img, 8, ty + 3 + arm_l, 10, ty + 3 + arm_l, shirt2)
            rect(img, 8, ty + 4 + arm_l, 10, ty + 4 + arm_l, inner)
            rect(img, 21, ty + 3 + arm_r, 23, ty + 3 + arm_r, shirt2)
            rect(img, 21, ty + 4 + arm_r, 23, ty + 4 + arm_r, inner)
            if v == "down":
                # Hood drawstrings
                rect(img, 14, ty + 1, 14, ty + 3, shirt2)
                rect(img, 17, ty + 1, 17, ty + 3, shirt2)
                # Small chest patch
                rect(img, 17, ty + 4, 19, ty + 5, shirt2)
                img.putpixel((18, ty + 4), inner)
                # Kangaroo pocket
                rect(img, 13, ty + 7, 18, ty + 8, shade(c["shirt"], 0.65))
            else:
                # Hood resting on upper back
                rect(img, 11, ty, 20, ty + 3, shade(c["shirt"], 0.85))
                rect(img, 12, ty + 1, 19, ty + 2, shirt2)

        elif outfit == "polo":
            # Pavan: cream collared polo with small emblem
            # Short sleeves -> bare forearms
            rect(img, 8, ty + 4 + arm_l, 10, ty + 7 + arm_l, skin)
            rect(img, 21, ty + 4 + arm_r, 23, ty + 7 + arm_r, skin)
            # Collar
            rect(img, 12, ty, 19, ty + 1, shirt2)
            if v == "down":
                rect(img, 15, ty + 1, 16, ty + 3, shirt2)
                img.putpixel((15, ty + 2), WHITE)
                # Small chest emblem
                img.putpixel((18, ty + 4), inner)
                img.putpixel((19, ty + 4), inner)

        elif outfit == "tee_backpack":
            # Bhaggi: plain black tee with grey backpack straps (front) and full backpack (back)
            rect(img, 8, ty + 4 + arm_l, 10, ty + 7 + arm_l, skin)
            rect(img, 21, ty + 4 + arm_r, 23, ty + 7 + arm_r, skin)
            if v == "down":
                # Backpack shoulder straps
                rect(img, 11, ty, 12, ty + 6, shirt2)
                rect(img, 19, ty, 20, ty + 6, shirt2)
                img.putpixel((11, ty + 2), inner)
                img.putpixel((20, ty + 2), inner)
            else:
                # Full grey backpack on back!
                rect(img, 11, ty + 1, 20, ty + 8, shirt2)
                rect(img, 12, ty + 2, 19, ty + 7, shade(c["shirt2"], 0.86))
                rect(img, 12, ty + 5, 19, ty + 6, inner)  # zipper pocket

        elif outfit == "hoodie_plain":
            # Deeks: dark navy-black hoodie
            if v == "down":
                rect(img, 14, ty + 1, 14, ty + 3, shirt2)
                rect(img, 17, ty + 1, 17, ty + 3, shirt2)
                rect(img, 13, ty + 7, 18, ty + 8, inner)
            else:
                rect(img, 11, ty, 20, ty + 3, shirt2)
                rect(img, 12, ty + 3, 19, ty + 3, inner)
    else:
        # Side torso
        rect(img, 12, ty, 19, ty + 9, shirt)
        rect(img, 12, ty + 8, 19, ty + 9, shirt_sh)
        rect(img, 14, ty - 1, 17, ty, skin)
        # Side backpack for Bhaggi
        if c["backpack"]:
            rect(img, 9, ty + 1, 12, ty + 8, shirt2)
            rect(img, 10, ty + 5, 11, ty + 7, inner)
        # Side plaid stripes for Rohan
        if c["outfit"] == "plaid_open":
            for y in (ty + 2, ty + 5, ty + 8):
                rect(img, 12, y, 19, y, shirt2)
        if c["outfit"] == "hoodie_teja":
            rect(img, 14, ty + 3, 17, ty + 3, shirt2)
            rect(img, 14, ty + 4, 17, ty + 4, inner)
        # Swinging front arm
        ax = 14 + (1 if step == -1 else (-1 if step == 1 else 0))
        short_sleeve = c["outfit"] in ("tee_1986", "polo", "tee_backpack")
        if short_sleeve:
            rect(img, ax, ty + 1, ax + 3, ty + 4, shirt_sh)
            rect(img, ax, ty + 5, ax + 3, ty + 8, skin)
        else:
            rect(img, ax, ty + 1, ax + 3, ty + 7, shirt_sh)
            if c["outfit"] == "plaid_open":
                rect(img, ax, ty + 3, ax + 3, ty + 3, shirt2)
                rect(img, ax, ty + 6, ax + 3, ty + 6, shirt2)
            elif c["outfit"] == "hoodie_teja":
                rect(img, ax, ty + 3, ax + 3, ty + 3, shirt2)
                rect(img, ax, ty + 4, ax + 3, ty + 4, inner)
            rect(img, ax, ty + 8, ax + 3, ty + 9, skin)

    # ---- HEAD ----
    hy = 8 + bob
    if v in ("down", "up"):
        # Ears
        rect(img, 8, hy + 5, 9, hy + 7, skin_sh)
        rect(img, 22, hy + 5, 23, hy + 7, skin_sh)
        # Head skin oval
        rect(img, 10, hy + 1, 21, hy + 10, skin)
        rect(img, 9, hy + 2, 22, hy + 9, skin)
        rect(img, 11, hy + 10, 20, hy + 11, skin_sh)
        # Slight cheek warmth
        if v == "down":
            img.putpixel((10, hy + 8), BLUSH)
            img.putpixel((21, hy + 8), BLUSH)
    else:
        # Side head
        rect(img, 10, hy + 1, 21, hy + 10, skin)
        rect(img, 22, hy + 6, 22, hy + 7, skin)  # Cute tiny nose
        rect(img, 11, hy + 10, 20, hy + 11, skin_sh)
        rect(img, 10, hy + 5, 11, hy + 7, skin_sh)  # Ear

    # ---- FACE FEATURES (only down / side) ----
    if v == "down":
        # Beard / mustache before mouth
        if c["beard"] == "full":
            rect(img, 9, hy + 7, 10, hy + 9, hair)
            rect(img, 21, hy + 7, 22, hy + 9, hair)
            rect(img, 10, hy + 9, 21, hy + 11, hair)
            rect(img, 12, hy + 11, 19, hy + 11, hair)
            # Mustache bar
            rect(img, 12, hy + 8, 19, hy + 8, hair)
        elif c["beard"] == "mustache":
            rect(img, 12, hy + 8, 19, hy + 8, hair)
            img.putpixel((12, hy + 9), hair)
            img.putpixel((19, hy + 9), hair)

        # Eyes / Glasses
        if c["glasses"] == "white_shades":
            # Teja iconic white-framed dark sunglasses!
            rect(img, 9, hy + 4, 22, hy + 4, WHITE)
            rect(img, 10, hy + 5, 14, hy + 7, EYE_DK)
            rect(img, 17, hy + 5, 21, hy + 7, EYE_DK)
            # White frame bottoms & bridge
            rect(img, 10, hy + 7, 14, hy + 7, WHITE)
            rect(img, 17, hy + 7, 21, hy + 7, WHITE)
            rect(img, 15, hy + 5, 16, hy + 5, WHITE)
            img.putpixel((9, hy + 5), WHITE)
            img.putpixel((22, hy + 5), WHITE)
            img.putpixel((14, hy + 5), WHITE)
            img.putpixel((17, hy + 5), WHITE)
            # Cool white lens glints
            img.putpixel((11, hy + 5), (170, 190, 220, 255))
            img.putpixel((18, hy + 5), (170, 190, 220, 255))
        elif c["glasses"] == "dark_shades":
            # Deeks cool black sunglasses
            rect(img, 9, hy + 4, 22, hy + 4, EYE_DK)
            rect(img, 10, hy + 5, 14, hy + 7, (18, 22, 34, 255))
            rect(img, 17, hy + 5, 21, hy + 7, (18, 22, 34, 255))
            img.putpixel((15, hy + 5), EYE_DK)
            img.putpixel((16, hy + 5), EYE_DK)
            img.putpixel((11, hy + 5), (120, 145, 180, 255))
            img.putpixel((18, hy + 5), (120, 145, 180, 255))
        elif c["glasses"] == "rect_glasses":
            # Bhaggi thick dark rectangular glasses with clear eyes visible
            rect(img, 9, hy + 4, 14, hy + 4, EYE_DK)
            rect(img, 17, hy + 4, 22, hy + 4, EYE_DK)
            rect(img, 10, hy + 7, 14, hy + 7, EYE_DK)
            rect(img, 17, hy + 7, 21, hy + 7, EYE_DK)
            rect(img, 15, hy + 5, 16, hy + 5, EYE_DK)
            img.putpixel((10, hy + 5), EYE_DK)
            img.putpixel((10, hy + 6), EYE_DK)
            img.putpixel((14, hy + 5), EYE_DK)
            img.putpixel((14, hy + 6), EYE_DK)
            img.putpixel((17, hy + 5), EYE_DK)
            img.putpixel((17, hy + 6), EYE_DK)
            img.putpixel((21, hy + 5), EYE_DK)
            img.putpixel((21, hy + 6), EYE_DK)
            # Clear pale glint inside + eyes
            rect(img, 11, hy + 5, 13, hy + 6, (236, 240, 250, 255))
            rect(img, 18, hy + 5, 20, hy + 6, (236, 240, 250, 255))
            rect(img, 12, hy + 5, 13, hy + 6, EYE_DK)
            rect(img, 18, hy + 5, 19, hy + 6, EYE_DK)
        elif c["happy_eyes"]:
            # Pavan joyful closed laughing arc eyes!
            img.putpixel((11, hy + 6), EYE_DK)
            img.putpixel((12, hy + 5), EYE_DK)
            img.putpixel((13, hy + 5), EYE_DK)
            img.putpixel((14, hy + 6), EYE_DK)
            img.putpixel((17, hy + 6), EYE_DK)
            img.putpixel((18, hy + 5), EYE_DK)
            img.putpixel((19, hy + 5), EYE_DK)
            img.putpixel((20, hy + 6), EYE_DK)
            # Eyebrows
            rect(img, 11, hy + 3, 14, hy + 3, hair)
            rect(img, 17, hy + 3, 20, hy + 3, hair)
        else:
            # Cute expressive pixel eyes + brows
            rect(img, 11, hy + 3, 14, hy + 3, hair)
            rect(img, 17, hy + 3, 20, hy + 3, hair)
            rect(img, 12, hy + 5, 13, hy + 7, EYE_DK)
            rect(img, 18, hy + 5, 19, hy + 7, EYE_DK)
            img.putpixel((12, hy + 5), WHITE)
            img.putpixel((18, hy + 5), WHITE)

        # Mouth
        if c["happy_eyes"] or cid == "bhaggi":
            rect(img, 13, hy + 9, 18, hy + 9, SMILE_W)
            rect(img, 14, hy + 10, 17, hy + 10, MOUTH if c["happy_eyes"] else SMILE_W)
        elif cid == "teja":
            rect(img, 14, hy + 9, 17, hy + 9, SMILE_W)
        elif cid == "sriki":
            rect(img, 14, hy + 9, 17, hy + 9, MOUTH)
            img.putpixel((18, hy + 8), MOUTH)
        else:
            rect(img, 14, hy + 9, 17, hy + 9, MOUTH)

    elif v == "right":
        if c["beard"] == "full":
            rect(img, 15, hy + 8, 21, hy + 11, hair)
            rect(img, 13, hy + 7, 15, hy + 10, hair)
        elif c["beard"] == "mustache":
            rect(img, 17, hy + 8, 21, hy + 8, hair)

        if c["glasses"] == "white_shades":
            rect(img, 16, hy + 4, 22, hy + 4, WHITE)
            rect(img, 17, hy + 5, 21, hy + 7, EYE_DK)
            rect(img, 17, hy + 7, 21, hy + 7, WHITE)
            rect(img, 11, hy + 5, 16, hy + 5, WHITE)
            img.putpixel((18, hy + 5), (170, 190, 220, 255))
        elif c["glasses"] == "dark_shades":
            rect(img, 16, hy + 4, 22, hy + 4, EYE_DK)
            rect(img, 17, hy + 5, 21, hy + 7, (18, 22, 34, 255))
            rect(img, 11, hy + 5, 16, hy + 5, EYE_DK)
            img.putpixel((18, hy + 5), (120, 145, 180, 255))
        elif c["glasses"] == "rect_glasses":
            rect(img, 16, hy + 4, 22, hy + 4, EYE_DK)
            rect(img, 16, hy + 7, 22, hy + 7, EYE_DK)
            rect(img, 11, hy + 5, 16, hy + 5, EYE_DK)
            rect(img, 17, hy + 5, 20, hy + 6, (236, 240, 250, 255))
            rect(img, 19, hy + 5, 20, hy + 6, EYE_DK)
            rect(img, 21, hy + 5, 21, hy + 6, EYE_DK)
        elif c["happy_eyes"]:
            img.putpixel((17, hy + 6), EYE_DK)
            img.putpixel((18, hy + 5), EYE_DK)
            img.putpixel((19, hy + 5), EYE_DK)
            img.putpixel((20, hy + 6), EYE_DK)
            rect(img, 17, hy + 3, 20, hy + 3, hair)
        else:
            rect(img, 17, hy + 3, 20, hy + 3, hair)
            rect(img, 18, hy + 5, 19, hy + 7, EYE_DK)
            img.putpixel((18, hy + 5), WHITE)

        if c["happy_eyes"] or cid == "bhaggi":
            rect(img, 18, hy + 9, 20, hy + 9, SMILE_W)
        else:
            rect(img, 18, hy + 9, 20, hy + 9, MOUTH)

    # ---- HAIR (over top of forehead / back of head) ----
    draw_hair_front_or_back(img, c, v, bob)

    # Add crisp outline
    img = add_outline(img, OUTLINE)

    if flip:
        img = img.transpose(Image.FLIP_LEFT_RIGHT)
    return img


def build_spritesheets():
    views = ["down", "left", "right", "up"]
    for cid in CHARACTERS:
        sheet = Image.new("RGBA", (32 * 4, 40 * 4), (0, 0, 0, 0))
        for r, v in enumerate(views):
            for f in range(4):
                frame_img = draw_character_frame(cid, v, f)
                sheet.paste(frame_img, (f * 32, r * 40))
        sheet.save(os.path.join(OUT_SPRITES, f"{cid}.png"))
    print("Generated 6 animated 4-dir spritesheets (128x160).")


# ---------------------------------------------------------------------------
# 4. Colorful Top-Down Pixel-Art Maze Tileset (32x32 tiles, 8 cols x 3 rows)
# ---------------------------------------------------------------------------
# Tile indices (0-based, left-to-right, top-to-bottom):
#  0: grass_a (lush emerald)      1: grass_b (speckled grass)      2: flower_grass_pink     3: flower_grass_yellow
#  4: path_cobble_a (warm cream)  5: path_cobble_b (with pebbles)  6: spawn_plaza (purple checker nod to ref image!)
#  7: exit_pad_tile (golden)
#  8: wall_hedge_top (mossy leafy hedge cap)    9: wall_hedge_front (stone/brick + leafy overhang)
# 10: wall_hedge_flower (bush w/ tiny blossoms) 11: wall_brick_cap (cozy indigo-slate stone border)
# 12: wall_brick_front (shaded brick wall)      13: path_grass_edge_top (decorative)
# 14: bush_decor                                15: crate_decor
# 16: lantern_tile (warm glowing post)          17: signpost_tile
# 18: mushroom_grass                            19: stepping_stone
# 20: arch_pillar                               21: water_sparkle
# 22: bridge_plank                              23: dark_edge

def build_tileset():
    TS = 32
    COLS, ROWS = 8, 3
    sheet = Image.new("RGBA", (TS * COLS, TS * ROWS), (0, 0, 0, 0))

    def tile_img():
        return Image.new("RGBA", (TS, TS), (0, 0, 0, 255))

    def paste(idx, im):
        x = (idx % COLS) * TS
        y = (idx // COLS) * TS
        sheet.paste(im, (x, y))

    rng = np.random.default_rng(42)

    # Helper to fill grass base
    def make_grass(variant=0):
        im = tile_img()
        d = ImageDraw.Draw(im)
        base = (88, 178, 108)
        alt = (76, 162, 96)
        hi = (122, 206, 126)
        d.rectangle([0, 0, 31, 31], fill=base)
        # Subtle pixel dither patches
        for _ in range(28 if variant == 0 else 42):
            px_ = int(rng.integers(0, 30))
            py_ = int(rng.integers(0, 30))
            d.rectangle([px_, py_, px_ + 1, py_ + 1], fill=alt if rng.random() < 0.65 else hi)
        # Tiny grass blades
        for bx, by in ((5, 8), (19, 14), (11, 25), (26, 22), (8, 18)):
            if variant == 1:
                bx = (bx + 4) % 28
            d.line([(bx, by), (bx, by - 2)], fill=hi)
            d.point((bx + 1, by - 1), fill=alt)
        return im

    # 0, 1: Grass variants
    paste(0, make_grass(0))
    paste(1, make_grass(1))

    # 2: Grass w/ pink & lavender blossoms
    im2 = make_grass(0)
    d2 = ImageDraw.Draw(im2)
    for fx, fy, fc in ((8, 9, (255, 138, 192)), (22, 19, (255, 224, 118)), (15, 27, (196, 144, 255))):
        d2.rectangle([fx - 1, fy, fx + 1, fy], fill=fc)
        d2.rectangle([fx, fy - 1, fx, fy + 1], fill=fc)
        d2.point((fx, fy), fill=(255, 252, 220))
    paste(2, im2)

    # 3: Grass w/ golden daisies
    im3 = make_grass(1)
    d3 = ImageDraw.Draw(im3)
    for fx, fy, fc in ((10, 13, (255, 236, 128)), (23, 8, (255, 248, 224)), (19, 25, (112, 228, 244))):
        d3.rectangle([fx - 1, fy, fx + 1, fy], fill=fc)
        d3.rectangle([fx, fy - 1, fx, fy + 1], fill=fc)
        d3.point((fx, fy), fill=(244, 152, 54))
    paste(3, im3)

    # 4, 5: Warm cream cobblestone path tiles (high contrast with lush grass & hedges!)
    def make_path(variant=0):
        im = tile_img()
        d = ImageDraw.Draw(im)
        d.rectangle([0, 0, 31, 31], fill=(236, 212, 168))
        # Cobble mortar lines
        mortar = (198, 170, 126)
        hi = (248, 232, 198)
        sh = (218, 190, 144)
        for y in (0, 10, 21):
            d.line([(0, y), (31, y)], fill=mortar)
        for x0, y0, x1, y1 in (
            (1, 1, 14, 9), (16, 1, 30, 9),
            (1, 11, 8, 20), (10, 11, 23, 20), (25, 11, 30, 20),
            (1, 22, 16, 30), (18, 22, 30, 30),
        ):
            d.rectangle([x0, y0, x1, y1], fill=hi if (x0 + y0) % 2 == 0 else sh)
            d.rectangle([x0 + 1, y0 + 1, x1 - 1, y1 - 1], fill=(238, 216, 174))
            d.line([(x0 + 1, y0 + 1), (x1 - 2, y0 + 1)], fill=hi)
        if variant == 1:
            d.rectangle([12, 15, 13, 16], fill=mortar)
            d.rectangle([22, 5, 23, 5], fill=hi)
            d.rectangle([6, 26, 7, 26], fill=(166, 202, 138))
        return im

    paste(4, make_path(0))
    paste(5, make_path(1))

    # 6: Purple checkerboard spawn plaza tile (charming nod to the uploaded reference sheet!)
    im6 = tile_img()
    d6 = ImageDraw.Draw(im6)
    c1 = (86, 62, 148)
    c2 = (112, 82, 182)
    for gy in range(2):
        for gx in range(2):
            d6.rectangle([gx * 16, gy * 16, gx * 16 + 15, gy * 16 + 15], fill=c1 if (gx + gy) % 2 == 0 else c2)
    d6.rectangle([0, 0, 31, 31], outline=(62, 42, 112))
    # Tiny golden corner diamond
    d6.point((15, 15), fill=(255, 224, 128))
    d6.point((16, 16), fill=(255, 224, 128))
    paste(6, im6)

    # 7: Golden Exit Pad Tile
    im7 = tile_img()
    d7 = ImageDraw.Draw(im7)
    d7.rectangle([0, 0, 31, 31], fill=(248, 198, 72))
    d7.rectangle([2, 2, 29, 29], fill=(255, 232, 132), outline=(188, 118, 28))
    d7.rectangle([6, 6, 25, 25], fill=(255, 248, 196), outline=(232, 158, 38))
    d7.polygon([(16, 8), (23, 16), (16, 24), (9, 16)], fill=(118, 238, 224), outline=(38, 168, 178))
    d7.rectangle([14, 14, 18, 18], fill=(255, 255, 255))
    paste(7, im7)

    # 8: Wall Hedge Top (deep rich forest green leafy cap with warm highlight puffs)
    im8 = tile_img()
    d8 = ImageDraw.Draw(im8)
    d8.rectangle([0, 0, 31, 31], fill=(42, 102, 74))
    leaf_puffs = [
        (0, 0, 14, 14), (12, 0, 31, 12), (2, 10, 18, 26), (14, 10, 31, 28),
        (0, 20, 16, 31), (16, 18, 31, 31),
    ]
    for x0, y0, x1, y1 in leaf_puffs:
        d8.rectangle([x0 + 1, y0 + 1, x1 - 1, y1 - 1], fill=(56, 128, 86))
        d8.rectangle([x0 + 2, y0 + 1, x1 - 3, y0 + 4], fill=(82, 164, 98))
        d8.line([(x0 + 2, y1 - 2), (x1 - 2, y1 - 2)], fill=(32, 82, 62))
    paste(8, im8)

    # 9: Wall Hedge Front (3D south-facing wall block: leafy cap overhang + cozy plum-slate stone bricks)
    im9 = tile_img()
    d9 = ImageDraw.Draw(im9)
    # Stone front base
    d9.rectangle([0, 0, 31, 31], fill=(66, 56, 98))
    # Bricks
    brick_a = (84, 72, 124)
    brick_b = (74, 62, 112)
    brick_hi = (108, 94, 152)
    mortar = (44, 34, 68)
    for row, yy in enumerate((12, 19, 26)):
        d9.line([(0, yy), (31, yy)], fill=mortar)
        offset = 0 if row % 2 == 0 else 8
        for bx in range(-offset, 32, 16):
            x0, x1 = max(0, bx + 1), min(31, bx + 15)
            d9.rectangle([x0, yy + 1, x1, min(30, yy + 6)], fill=brick_a if (bx // 16 + row) % 2 == 0 else brick_b)
            d9.line([(x0, yy + 1), (x1, yy + 1)], fill=brick_hi)
            if bx >= 0:
                d9.line([(bx, yy), (bx, min(31, yy + 6))], fill=mortar)
    # Dark bottom contact edge
    d9.line([(0, 31), (31, 31)], fill=(32, 24, 52))
    # Leafy hedge overhang at top (y=0..14)
    d9.rectangle([0, 0, 31, 11], fill=(42, 102, 74))
    for lx in range(0, 32, 8):
        d9.rectangle([lx, 0, lx + 7, 10], fill=(56, 128, 86))
        d9.rectangle([lx + 1, 0, lx + 6, 4], fill=(88, 174, 106))
        d9.rectangle([lx + 1, 10, lx + 6, 13], fill=(42, 102, 74))
        d9.rectangle([lx + 2, 11, lx + 5, 12], fill=(64, 140, 88))
    paste(9, im9)

    # 10: Wall Hedge Top with colorful little flowers
    im10 = im8.copy()
    d10 = ImageDraw.Draw(im10)
    for fx, fy, fc in ((7, 9, (255, 132, 186)), (22, 15, (255, 224, 92)), (14, 24, (132, 228, 255))):
        d10.rectangle([fx - 1, fy, fx + 1, fy], fill=fc)
        d10.rectangle([fx, fy - 1, fx, fy + 1], fill=fc)
        d10.point((fx, fy), fill=(255, 252, 232))
    paste(10, im10)

    # 11: Cozy Stone Border Wall Cap (indigo-purple garden wall)
    im11 = tile_img()
    d11 = ImageDraw.Draw(im11)
    d11.rectangle([0, 0, 31, 31], fill=(78, 66, 118))
    d11.rectangle([1, 1, 30, 30], fill=(98, 84, 146), outline=(54, 44, 86))
    d11.rectangle([3, 3, 28, 28], fill=(116, 100, 166), outline=(78, 66, 118))
    d11.line([(4, 4), (27, 4)], fill=(144, 128, 198))
    paste(11, im11)

    # 12: Cozy Stone Wall Front
    im12 = im9.copy()
    d12 = ImageDraw.Draw(im12)
    d12.rectangle([0, 0, 31, 11], fill=(98, 84, 146))
    d12.rectangle([0, 2, 31, 8], fill=(122, 106, 174))
    d12.line([(0, 1), (31, 1)], fill=(154, 138, 206))
    d12.line([(0, 11), (31, 11)], fill=(44, 34, 68))
    paste(12, im12)

    # 13: Stepping stone on grass
    im13 = make_grass(0)
    d13 = ImageDraw.Draw(im13)
    d13.ellipse([7, 8, 25, 24], fill=(214, 196, 162), outline=(146, 128, 98))
    d13.ellipse([9, 10, 23, 21], fill=(238, 224, 192))
    paste(13, im13)

    # 14: Decorative round bush (transparent background for Y-sort overlay)
    im14 = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    d14 = ImageDraw.Draw(im14)
    d14.ellipse([4, 10, 28, 29], fill=(32, 78, 56), outline=OUTLINE)
    d14.ellipse([5, 7, 27, 24], fill=(56, 136, 86), outline=OUTLINE)
    d14.ellipse([8, 9, 19, 18], fill=(92, 182, 108))
    d14.point((10, 16), fill=(255, 132, 186))
    d14.point((21, 13), fill=(255, 228, 98))
    d14.point((16, 20), fill=(255, 132, 186))
    paste(14, im14)

    # 15: Wooden crate prop
    im15 = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    d15 = ImageDraw.Draw(im15)
    d15.rectangle([5, 7, 26, 28], fill=(166, 108, 56), outline=OUTLINE)
    d15.rectangle([6, 8, 25, 14], fill=(208, 146, 84))
    d15.rectangle([7, 16, 24, 26], fill=(148, 92, 46), outline=(104, 62, 30))
    d15.line([(7, 16), (24, 26)], fill=(104, 62, 30))
    d15.line([(24, 16), (7, 26)], fill=(104, 62, 30))
    paste(15, im15)

    # 16: Glowing garden lantern post (transparent bg)
    im16 = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    d16 = ImageDraw.Draw(im16)
    d16.rectangle([14, 14, 17, 29], fill=(74, 58, 92), outline=OUTLINE)
    d16.rectangle([11, 27, 20, 30], fill=(98, 84, 118), outline=OUTLINE)
    d16.rectangle([10, 6, 21, 16], fill=(255, 212, 92), outline=OUTLINE)
    d16.rectangle([12, 8, 19, 14], fill=(255, 246, 184))
    d16.polygon([(9, 7), (16, 1), (23, 7)], fill=(74, 58, 112), outline=OUTLINE)
    paste(16, im16)

    # 17: Wooden signpost (transparent bg)
    im17 = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    d17 = ImageDraw.Draw(im17)
    d17.rectangle([14, 14, 17, 29], fill=(134, 88, 48), outline=OUTLINE)
    d17.polygon([(6, 8), (22, 8), (27, 12), (22, 16), (6, 16)], fill=(214, 162, 98), outline=OUTLINE)
    d17.line([(8, 10), (21, 10)], fill=(238, 196, 134))
    d17.line([(9, 13), (20, 13)], fill=(124, 78, 42))
    paste(17, im17)

    # 18: Cute red mushrooms on grass
    im18 = make_grass(0)
    d18 = ImageDraw.Draw(im18)
    for mx, my in ((10, 18), (20, 12)):
        d18.rectangle([mx, my + 2, mx + 3, my + 6], fill=(246, 236, 214), outline=OUTLINE)
        d18.ellipse([mx - 2, my - 3, mx + 5, my + 3], fill=(232, 72, 88), outline=OUTLINE)
        d18.point((mx, my - 1), fill=WHITE)
        d18.point((mx + 3, my), fill=WHITE)
    paste(18, im18)

    # 19: Star floor mosaic tile (fun maze landmarks)
    im19 = make_path(0)
    d19 = ImageDraw.Draw(im19)
    d19.polygon([(16, 6), (19, 13), (26, 13), (20, 18), (22, 25), (16, 20), (10, 25), (12, 18), (6, 13), (13, 13)],
                fill=(252, 208, 92), outline=(196, 138, 42))
    paste(19, im19)

    # 20: Exit Golden Arch Pillar
    im20 = Image.new("RGBA", (32, 32), (0, 0, 0, 0))
    d20 = ImageDraw.Draw(im20)
    d20.rectangle([6, 2, 25, 30], fill=(108, 86, 164), outline=OUTLINE)
    d20.rectangle([9, 4, 22, 28], fill=(138, 114, 198))
    d20.rectangle([5, 0, 26, 5], fill=(248, 202, 78), outline=OUTLINE)
    d20.rectangle([5, 26, 26, 31], fill=(248, 202, 78), outline=OUTLINE)
    paste(20, im20)

    # 21: Sparkle water/pond tile
    im21 = tile_img()
    d21 = ImageDraw.Draw(im21)
    d21.rectangle([0, 0, 31, 31], fill=(64, 164, 224))
    for rx, ry, rw in ((4, 7, 8), (18, 14, 9), (7, 23, 7), (20, 26, 6)):
        d21.line([(rx, ry), (rx + rw, ry)], fill=(152, 226, 252))
    paste(21, im21)

    # 22: Wooden bridge plank
    im22 = tile_img()
    d22 = ImageDraw.Draw(im22)
    d22.rectangle([0, 0, 31, 31], fill=(182, 126, 68))
    for y in range(0, 32, 8):
        d22.rectangle([0, y, 31, y + 6], fill=(208, 148, 84))
        d22.line([(0, y + 7), (31, y + 7)], fill=(116, 72, 34))
        d22.point((3, y + 3), fill=(92, 56, 26))
        d22.point((28, y + 3), fill=(92, 56, 26))
    paste(22, im22)

    # 23: Outer dark forest border
    im23 = tile_img()
    d23 = ImageDraw.Draw(im23)
    d23.rectangle([0, 0, 31, 31], fill=(28, 56, 54))
    for bx, by in ((6, 6), (20, 14), (10, 24)):
        d23.ellipse([bx - 4, by - 4, bx + 6, by + 6], fill=(38, 82, 68))
    paste(23, im23)

    sheet.save(os.path.join(OUT_TILES, "tileset.png"))
    print("Generated colorful 32x32 tileset (256x96).")


if __name__ == "__main__":
    extract_reference_assets()
    build_spritesheets()
    build_tileset()
    print("All assets built successfully!")
