"""Pixel-art boards and rope for the "Who is coming along?" trail sign (home page, phones).

The art is drawn at its pixel size and then saved enlarged by SCALE with hard edges. The browser then only ever
shrinks it a little with normal smoothing, so every pixel stays crisp and the same width at any screen size.
Usage: python generate.py OUTPUT_DIR, then copy the PNGs to public/images/pixel.
Needs numpy and Pillow.
"""
import math, os, random, sys
import numpy as np
from PIL import Image

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
SCALE = 4
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16


class Canvas:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.a = np.zeros((h, w, 4), np.uint8)

    def put(self, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < self.w and 0 <= y < self.h:
            self.a[y, x] = (*c, 255)

    def get(self, x, y):
        return self.a[int(y), int(x), 3] > 0 if 0 <= x < self.w and 0 <= y < self.h else False

    def save(self, name):
        img = Image.fromarray(self.a, "RGBA").resize((self.w * SCALE, self.h * SCALE), Image.NEAREST)
        img.save(os.path.join(OUT, name), optimize=True)


# Warm wood, darkest to lightest. Kept close to the site's marigold and navy so the sign sits in the page.
WOOD = [(66, 40, 24), (92, 59, 35), (117, 79, 47), (138, 95, 58), (156, 110, 68), (174, 126, 80), (196, 149, 98), (216, 174, 120)]


def wood(i):
    return WOOD[max(0, min(len(WOOD) - 1, int(i)))]


def tone(value, x, y):
    """Turns a smooth tone (0 to 7) into a palette step, dithering the fraction so gradients stay smooth."""
    base = math.floor(value)
    return base + (1 if value - base > BAYER[y % 4, x % 4] else 0)


def board(seed, W, H):
    """Weathered plank: lit top edge, shaded thickness, long grain lines, knots with rings, rough ends and cracks."""
    rng = random.Random(seed)
    cv = Canvas(W, H)
    face = H - 4  # the bottom rows are the board's thickness, in shade

    # Rough ends: a gentle random walk so the ends look sawn and worn, not jagged.
    left, right, a, b = [], [], rng.uniform(0, 2), rng.uniform(0, 2)
    for y in range(H):
        a = max(0, min(4, a + rng.uniform(-0.9, 0.9)))
        b = max(0, min(4, b + rng.uniform(-0.9, 0.9)))
        left.append(round(a))
        right.append(W - 1 - round(b))
    for corner in rng.sample(["tl", "tr", "bl", "br"], 2):  # chip two corners
        rows = range(0, 4) if corner[0] == "t" else range(H - 1, H - 5, -1)
        for k, y in enumerate(rows):
            if corner[1] == "l":
                left[y] += 5 - k
            else:
                right[y] -= 5 - k

    phase = rng.uniform(0, 10)
    # Knots stay towards the ends, clear of the lettering in the middle.
    knots = [(rng.choice([rng.uniform(W * 0.1, W * 0.26), rng.uniform(W * 0.74, W * 0.9)]), rng.uniform(5, face - 5), rng.uniform(2.2, 3.4))
             for _ in range(rng.randint(1, 2))]

    for y in range(H):
        for x in range(left[y], right[y] + 1):
            if y >= face:
                v = 1.6 - (y - face) * 0.5  # thickness, darker towards the bottom
            else:
                # Broad light across the face, brighter at the top, with slow streaks.
                v = 4.3 - (y / face) * 1.1
                v += 0.55 * math.sin(x * 0.045 + phase + y * 0.55) + 0.35 * math.sin(x * 0.11 + y * 1.3 + phase * 2)
                for kx, ky, kr in knots:  # grain swirls around each knot
                    d = math.hypot((x - kx) / 2.2, y - ky)
                    if d < kr * 2.6:
                        v += 0.6 * math.sin(d * 1.7)
                if y <= 1:
                    v = 6.6 - y * 0.8  # lit top edge
            c = wood(tone(v, x, y))
            if rng.random() < 0.006:
                c = (128, 116, 102)  # weathered grey fleck
            cv.put(x, y, c)
        # Ends: dark sawn edge with a lit corner.
        cv.put(left[y], y, wood(0 if y >= face else 1))
        cv.put(right[y], y, wood(0))
        if y < face:
            cv.put(right[y] - 1, y, wood(2))

    # Long grain lines.
    for _ in range(int(W * face / 260)):
        x, y = rng.uniform(0, W), rng.uniform(3, face - 2)
        for _ in range(rng.randint(16, 60)):
            if left[int(y)] + 1 < x < right[int(y)] - 1:
                cv.put(x, y, wood(2))
            x += 1
            y = max(3, min(face - 2, y + rng.choice([0, 0, 0, 0, 0.5, -0.5])))
    # Knots: dark heart, ring and a lighter rim.
    for kx, ky, kr in knots:
        for dy in range(-4, 5):
            for dx in range(-8, 9):
                d = math.hypot(dx / 1.9, dy)
                x, y = int(kx + dx), int(ky + dy)
                if 2 < y < face - 1 and cv.get(x, y):
                    if d < kr * 0.55:
                        cv.put(x, y, wood(0))
                    elif d < kr * 0.85:
                        cv.put(x, y, wood(1))
                    elif d < kr * 1.05:
                        cv.put(x, y, wood(5))
    # Cracks running in from the ends, with a lit lower lip.
    for _ in range(rng.randint(1, 3)):
        y = rng.randint(5, face - 4)
        from_left = rng.random() < 0.5
        x = left[y] + 1 if from_left else right[y] - 1
        for _ in range(rng.randint(10, 26)):
            cv.put(x, y, wood(0))
            cv.put(x, y + 1, wood(5))
            x += 1 if from_left else -1
            if rng.random() < 0.12:
                y = max(4, min(face - 4, y + rng.choice([-1, 1])))
    return cv


def rope():
    """4 by 8 tile of twisted rope, repeated down the page."""
    cv = Canvas(4, 8)
    light, mid, dark, deep = (150, 114, 74), (118, 88, 56), (84, 60, 38), (58, 40, 24)
    rows = [(mid, light, light, dark), (light, light, mid, dark), (light, mid, mid, deep), (mid, mid, dark, deep),
            (dark, mid, light, mid), (deep, light, light, mid), (deep, mid, light, light), (dark, dark, mid, light)]
    for y, row in enumerate(rows):
        for x, c in enumerate(row):
            cv.put(x, y, c)
    return cv


for i in range(5):
    board(200 + i, 180, 28).save(f"plank-{i}.png")
board(300, 192, 32).save("beam.png")
rope().save("rope.png")
print("done", sorted(os.listdir(OUT)))
