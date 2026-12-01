#!/usr/bin/env python3
"""The four things DAEMONS never says in public, grepped for in every text file of this site. Run before every push.

The patterns are not here (they would be the leak): they are read from DAEMONS' docs/private/secrets_patterns.txt on
the author's machine. On a hit it prints the file, the line and the section, never the matched text. Where the
patterns file is absent it says so and fails, because an unchecked push is the thing this exists to stop.
Also refuses the frightening word DAEMONS is taken for, in any form, and anything that looks like a ROM.
"""
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PATTERNS = os.environ.get("DAEMONS_SECRETS",
                          os.path.join(ROOT, "..", "DAEMONS", "docs", "private", "secrets_patterns.txt"))
TEXT = {".md", ".txt", ".json", ".html", ".css", ".js", ".mjs", ".py", ".sh", ".plist", ".svg"}
SKIP = {".git", "node_modules"}


def load():
    pats, label = [], "?"
    with open(PATTERNS) as f:
        for line in f:
            line = line.rstrip("\n")
            if line.startswith("## "):
                label = line[3:].strip()
            elif line.strip() and not line.startswith("#"):
                pats.append((label, re.compile(line, re.I)))
    return pats


def main():
    if not os.path.exists(PATTERNS):
        print("check_secrets: no patterns file at", PATTERNS, "-- cannot check, so this fails.")
        return 1
    pats = load()
    # the frightening word, spelt the plain modern way, in any case; and ROM files
    pats.append(("THE OTHER WORD", re.compile(r"\bd" + "emon", re.I)))
    hits = 0
    files = 0
    for dp, dns, fns in os.walk(ROOT):
        dns[:] = [d for d in dns if d not in SKIP]
        for fn in fns:
            p = os.path.join(dp, fn)
            rel = os.path.relpath(p, ROOT)
            ext = os.path.splitext(fn)[1].lower()
            if ext in {".gba", ".gb", ".gbc", ".sav", ".bps", ".ips", ".zip"}:
                print(f"{rel}: a ROM, save or patch file has no place in this repo")
                hits += 1
                continue
            if ext not in TEXT or rel == os.path.join("tools", "check_secrets.py"):
                continue
            files += 1
            with open(p, encoding="utf-8", errors="replace") as f:
                for n, line in enumerate(f, 1):
                    for label, rx in pats:
                        if rx.search(line):
                            print(f"{rel}:{n}: matches {label}")
                            hits += 1
    print(f"check_secrets: {files} files, {len(pats)} patterns, {hits} hit(s)")
    return 1 if hits else 0


if __name__ == "__main__":
    sys.exit(main())
