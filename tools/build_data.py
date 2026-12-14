#!/usr/bin/env python3
"""Pull what the site shows out of DAEMONS and the companion, into public/.

Run from the repo root:  python3 tools/build_data.py [--daemons ../DAEMONS] [--companion ../daemons-companion]

It reads the companion at origin/main (`git show`), never its working tree, because a checkout can be stale.
Everything it writes under public/data and public/img is generated: edit the sources, then run it again.
Nothing it copies is a ROM or a Nintendo graphic: daemon sprites, the deck and the book covers are the project's own art,
and the screenshots are the ones already published in DAEMONS' player's manual.
"""
import argparse
import json
import os
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "public")

# What each type does, in one clause (DAEMONS tools/gbachart.py, the design bible's one-clause test, 2.6)
CLAUSE = {
    "CONTENT": "the thing itself, with nothing read into it",
    "LOGIC": "formal rules applied step by step; proof, not intuition",
    "VECTOR": "a direction that never touches the ground",
    "CORRUPT": "data that has been tampered with",
    "STRATUM": "the physical layer everything else runs on",
    "LEGACY": "old material that everything else has had time to work on",
    "SWARM": "many small agents; no single one matters",
    "LATENT": "running below the surface, unobserved",
    "ENTROPY": "noise and heat; disorder that spreads",
    "FLOW": "everything running downhill to the lowest point",
    "GROWTH": "training: fitting to whatever it is fed",
    "SIGNAL": "raw current, before anything interprets it",
    "CONTEXT": "the frame you read a thing in: what makes the same thing mean differently",
    "FROZEN": "locked to what it already saw, unable to move",
    "EMERGENT": "the behaviour nobody designed and nobody can account for",
    "HARDENED": "material chosen to resist, and it gave up everything else to do it",
    "OPAQUE": "a box you cannot see inside",
}
# The type colours the sprites are drawn in (DAEMONS tools/gbasprite.py TYPE_COLOR)
COLOR = {
    "VECTOR": (206, 70, 70), "ENTROPY": (222, 158, 46), "LATENT": (92, 70, 118), "FROZEN": (166, 206, 222),
    "CONTENT": (198, 188, 168), "LOGIC": (96, 122, 158), "CORRUPT": (84, 92, 52), "STRATUM": (158, 122, 78),
    "LEGACY": (130, 130, 138), "SWARM": (128, 148, 72), "FLOW": (70, 106, 176), "GROWTH": (92, 158, 96),
    "SIGNAL": (86, 190, 190), "CONTEXT": (176, 86, 158), "EMERGENT": (53, 125, 110), "HARDENED": (196, 170, 96),
    "OPAQUE": (40, 40, 46),
}
# The manual's screenshots the home page plays through, with what each shows
FRAMES = [
    ("hello", "Hello."),
    ("crystal", "CRYSTAL CLEAR studies DAEMONS as a profession."),
    ("bedroom", "Home, before anything starts."),
    ("town", "A town, every tile of it drawn again."),
    ("follower-talk", "Your daemon walks behind you, and has opinions."),
    ("battle", "A battle: L reads the INDEX, R changes your PERSPECTIVE."),
    ("lean", "Carry THE SUBTLE LAYER and you start to get leans."),
    ("read", "A read, on arriving somewhere."),
    ("notice-line", "Words under words."),
    ("keywheel", "PLAY: an instrument, and a SONGBOOK."),
    ("songbook-write", "Write a song down and keep it."),
    ("sky-autumn", "The seasons follow the real calendar."),
    ("sky-snow", "Snow."),
    ("sky-night", "Night."),
    ("sky-storm", "Weather is rare, and special."),
    ("index-toc", "THE INDEX files everything it can measure."),
    ("sum-info", "Every daemon remembers where you met."),
    ("usercard", "Your USER CARD, and the MARKS on it."),
    ("under", "Come back."),
]


def git_show(repo, path):
    return subprocess.run(["git", "-C", repo, "show", f"origin/main:{path}"], check=True, capture_output=True).stdout


def write_json(rel, obj):
    p = os.path.join(PUB, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p + ".tmp", "w") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
    os.replace(p + ".tmp", p)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--daemons", default=os.path.join(ROOT, "..", "DAEMONS"))
    ap.add_argument("--companion", default=os.path.join(ROOT, "..", "daemons-companion"))
    ap.add_argument("--eudaimonia", default=os.path.join(ROOT, "..", "daemons-eudaimonia"))
    a = ap.parse_args()
    D, C = os.path.abspath(a.daemons), os.path.abspath(a.companion)
    subprocess.run(["git", "-C", C, "fetch", "-q", "origin"], check=True)

    # Daemons: the companion's species table, which holds what the game prints
    species = json.loads(git_show(C, "server/data/species.json"))
    os.makedirs(os.path.join(PUB, "img", "daemons"), exist_ok=True)
    out = []
    for k in sorted(species, key=int):
        s = species[k]
        name = s.get("name", "")
        types = [t for t in s.get("types", []) if t in CLAUSE]
        front = (s.get("art") or {}).get("front")
        if not name or name.startswith("?") or not types or len(types) != len(s.get("types", [])):
            continue  # unnamed slots, and the one type the manual does not teach
        src = os.path.join(D, front) if front else None
        if not src or not os.path.exists(src):
            continue
        slug = os.path.basename(front).replace("_front.png", "")
        shutil.copyfile(src, os.path.join(PUB, "img", "daemons", slug + ".png"))
        entry = s.get("entry") or {}
        out.append({
            "n": int(k), "name": name, "types": types, "category": s.get("category", ""),
            "content": " ".join((entry.get("CONTENT") or "").split()),
            "context": " ".join((entry.get("CONTEXT") or "").split()),
            "said": s.get("said", ""), "img": slug,
        })
    write_json("data/daemons.json", out)
    write_json("data/types.json", {t: {"clause": CLAUSE[t], "rgb": COLOR[t]} for t in CLAUSE})

    # THE d-SUITE (2026-12-14): EUDAIMONIA keeps the one list of the house's apps (web/apps.json); every launcher draws
    # from it, this one too. Read at origin/main, as the companion is.
    E = os.path.abspath(a.eudaimonia)
    subprocess.run(["git", "-C", E, "fetch", "-q", "origin"], check=True)
    apps = json.loads(git_show(E, "web/apps.json"))
    for row in apps["apps"]:
        if not os.path.exists(os.path.join(PUB, "img", "daemons", row["face"]["img"] + ".png")):
            sys.exit(f"apps.json: {row['id']}'s face {row['face']['img']} is not among the daemons")
    write_json("data/apps.json", apps)
    print(f"apps: {len(apps['apps'])}")
    print(f"daemons: {len(out)}")

    # The deck: the companion's arcana, each face with its daemon drawn on it (C-272, C-313)
    arc = json.loads(git_show(C, "server/data/arcana.json"))
    byname = {d["name"]: d["img"] for d in out}
    faces = ["reason", "instinct", "above", "below", "dawn"]
    deck = []
    for c in arc["cards"]:
        card = {"n": c["n"], "roman": c["roman"]}
        for f in faces:
            v = c.get(f)
            if not v:
                continue
            card[f] = {"keyword": v.get("keyword", ""), "phrase": v.get("phrase", ""),
                       "img": byname.get(v.get("species", ""))}  # the prophecy is the app's alone (C-272)
        deck.append(card)
    write_json("data/deck.json", deck)
    os.makedirs(os.path.join(PUB, "img", "cards"), exist_ok=True)
    for f in faces + ["back"]:
        with open(os.path.join(PUB, "img", "cards", f + ".png"), "wb") as fh:
            fh.write(git_show(C, f"server/data/art/arcana_{f}.png"))
    print(f"deck: {len(deck)} cards")

    # Book covers and a few pictures from inside them
    os.makedirs(os.path.join(PUB, "img", "books"), exist_ok=True)
    for name, path in [("guide", "server/data/art/guide_cover.png"), ("subtle", "server/data/art/books/subtle.png"),
                       ("textbook", "server/data/art/books/textbook.png"), ("word", "server/data/art/books/word.png"),
                       ("subtle-container", "server/data/art/subtle_container_0.png"),
                       ("subtle-seam", "server/data/art/subtle_seam_0.png")]:
        try:
            data = git_show(C, path)
        except subprocess.CalledProcessError:
            print("missing", path, file=sys.stderr)
            continue
        with open(os.path.join(PUB, "img", "books", name + ".png"), "wb") as fh:
            fh.write(data)

    # The game, played: the player's manual's own screenshots
    os.makedirs(os.path.join(PUB, "img", "play"), exist_ok=True)
    for name, _ in FRAMES:
        shutil.copyfile(os.path.join(D, "docs", "manual", "frames", name + ".png"),
                        os.path.join(PUB, "img", "play", name + ".png"))
    write_json("data/frames.json", [{"img": n, "caption": c} for n, c in FRAMES])

    # The cast, for the story page
    os.makedirs(os.path.join(PUB, "img", "cast"), exist_ok=True)
    for src, dst in [("style_a.jpeg", "crystal"), ("scorn.jpeg", "scorn"), ("holt.jpeg", None)]:
        if dst:
            cutout(os.path.join(D, "gfx", "characters", src), os.path.join(PUB, "img", "cast", dst + ".png"))
    share_images(out)
    print("done")


def share_images(mons):
    """The tab icon (a daemon) and the picture a link shows when it is shared."""
    from PIL import Image, ImageDraw, ImageFont
    import random
    d = os.path.join(PUB, "img", "daemons")
    Image.open(os.path.join(d, "rovercub.png")).convert("RGBA").resize((128, 128), Image.NEAREST).save(os.path.join(PUB, "img", "icon.png"))
    W, H = 1200, 630
    og = Image.new("RGB", (W, H), (16, 12, 31))
    px = og.load()
    for x in range(W):  # CONTENT's red to CONTEXT's blue, through the purple where they meet
        t = x / W
        c = (int(206 * (1 - t) + 70 * t), int(70 * (1 - t) + 100 * t), int(70 * (1 - t) + 176 * t))
        for y in range(0, 10):
            px[x, H - 1 - y] = c
    rnd = random.Random(7)
    picks = rnd.sample(mons, 16)
    for i, m in enumerate(picks):
        sp = Image.open(os.path.join(d, m["img"] + ".png")).convert("RGBA").resize((128, 128), Image.NEAREST)
        x = 40 + (i % 8) * 142
        y = 26 if i < 8 else H - 170
        fade = sp.copy()
        fade.putalpha(Image.eval(sp.getchannel("A"), lambda a: a * 45 // 100))
        og.paste(fade, (x, y), fade)
    dr = ImageDraw.Draw(og)
    try:
        big = ImageFont.truetype("/System/Library/Fonts/Menlo.ttc", 150, index=1)
        small = ImageFont.truetype("/System/Library/Fonts/Menlo.ttc", 30)
    except OSError:
        big = small = ImageFont.load_default()
    t = "DAEMONS"
    w = dr.textlength(t, font=big)
    dr.text(((W - w) / 2, 205), t, font=big, fill=(236, 230, 255))
    s = "said DAY-mons  .  a theory of mind in a type chart"
    w2 = dr.textlength(s, font=small)
    dr.text(((W - w2) / 2, 395), s, font=small, fill=(168, 159, 204))
    og.save(os.path.join(PUB, "img", "og.png"), optimize=True)


def cutout(src, dst, height=560, tol=46):
    """The character on a transparent ground: flood the backdrop in from the edges, then trim and shrink."""
    from PIL import Image, ImageDraw
    im = Image.open(src).convert("RGB")
    w, h = im.size
    mask = Image.new("L", (w, h), 0)
    px = im.load()
    seen = bytearray(w * h)
    stack = [(x, y) for x in range(0, w, 8) for y in (0, h - 1)] + [(x, y) for y in range(0, h, 8) for x in (0, w - 1)]
    ref = px[2, 2]
    mp = mask.load()
    while stack:
        x, y = stack.pop()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        r, g, b = px[x, y]
        # the backdrop is one flat-ish colour with a soft floor shadow a shade off it
        if abs(r - ref[0]) + abs(g - ref[1]) + abs(b - ref[2]) > tol * 2:
            continue
        mp[x, y] = 255
        if x > 0: stack.append((x - 1, y))
        if x < w - 1: stack.append((x + 1, y))
        if y > 0: stack.append((x, y - 1))
        if y < h - 1: stack.append((x, y + 1))
    out = im.convert("RGBA")
    alpha = Image.eval(mask, lambda v: 255 - v)
    out.putalpha(alpha)
    bbox = alpha.getbbox()
    out = out.crop(bbox)
    out.thumbnail((height * 2, height), Image.LANCZOS)
    out.save(dst, optimize=True)


if __name__ == "__main__":
    main()
