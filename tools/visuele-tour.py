#!/usr/bin/env python3
"""Romfix Visuals — visuele tour (Pixel / rish).

Stappen (onder → boven):
  1. Open site
  2. Swipe naar laag-tabs / tabel
  3. Ondergrond
  4. Ondergrond verbetering
  5. Fundering + overhoogte
  6. Bovenconstructie

Gebruik:
  python3 visuele-tour.py
  python3 visuele-tour.py --fast
"""
from __future__ import annotations

import argparse
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET
from pathlib import Path

RISH = str(Path.home() / "bin/rish")
URL = "https://romfix-visuals.vercel.app"
DUMP = Path("/sdcard/Download/ghome-ui.xml")
DUMP_LOCAL = Path("/storage/emulated/0/Download/ghome-ui.xml")
DUMP_HOME = Path.home() / "storage/downloads/ghome-ui.xml"


def rish(cmd: str, timeout: int = 20) -> str:
    p = subprocess.run(
        [RISH, "-c", cmd],
        capture_output=True,
        text=True,
        timeout=timeout,
    )
    return (p.stdout or "") + (p.stderr or "")


def tap_xy(x: int, y: int) -> None:
    rish(f"input tap {int(x)} {int(y)}")


def swipe(x1: int, y1: int, x2: int, y2: int, dur: int = 350) -> None:
    rish(f"input swipe {x1} {y1} {x2} {y2} {dur}")


def dump_xml() -> str:
    rish(f"uiautomator dump {DUMP}")
    for p in (DUMP_LOCAL, DUMP_HOME):
        if p.exists():
            return p.read_text(errors="replace")
    return rish(f"cat {DUMP}")


class N:
    def __init__(self, a: dict[str, str]):
        self.t = (a.get("text") or "").strip()
        self.d = (a.get("content-desc") or "").strip()
        self.c = a.get("clickable") == "true"
        m = re.findall(r"\d+", a.get("bounds") or "")
        nums = list(map(int, m)) if m else [0, 0, 0, 0]
        self.x1, self.y1, self.x2, self.y2 = (nums + [0, 0, 0, 0])[:4]
        self.cx = (self.x1 + self.x2) // 2
        self.cy = (self.y1 + self.y2) // 2

    @property
    def on(self) -> bool:
        return (
            self.y2 - self.y1 > 8
            and self.y2 > 172
            and not (self.x1 == 0 and self.y1 == 0 and self.x2 == 0 and self.y2 == 0)
        )


def nodes() -> list[N]:
    raw = dump_xml()
    root = ET.fromstring(raw)
    return [N(el.attrib) for el in root.iter("node")]


def find(ns: list[N], pred) -> N | None:
    hits = [n for n in ns if n.on and n.c and pred(n)]
    return hits[0] if hits else None


def say(msg: str) -> None:
    print(msg, flush=True)


def open_site() -> None:
    rish(
        "am start -a android.intent.action.VIEW "
        f"-d '{URL}' -p com.android.chrome"
    )
    time.sleep(2.2)


def tap_first(ns: list[N], *preds, label: str) -> bool:
    for pred in preds:
        n = find(ns, pred)
        if n:
            say(f"→ tik {label}")
            tap_xy(n.cx, n.cy)
            time.sleep(0.9)
            return True
    say(f"! niet gevonden: {label}")
    return False


def run(fast: bool) -> int:
    pause = 0.35 if fast else 0.7
    say("TOUR START — " + URL)
    open_site()
    say("1. Bovenkant: titel, pakketdikte 725 mm, profiel gewapend vs ongewapend.")
    time.sleep(pause)

    say("2. Swipe onder de vouw, naar tabs en tabel.")
    for _ in range(2):
        swipe(540, 2050, 540, 780, 320)
        time.sleep(0.35)

    ns = nodes()
    ok = tap_first(
        ns,
        lambda n: n.t == "Ondergrond",
        lambda n: n.t.startswith("Ondergrond")
        and "verbetering" not in n.t.lower()
        and "105" in n.t,
        label="Ondergrond",
    )
    if not ok:
        swipe(540, 2050, 540, 900, 320)
        time.sleep(0.4)
        ns = nodes()
        tap_first(
            ns,
            lambda n: n.t == "Ondergrond",
            lambda n: n.t.startswith("Ondergrond") and "verbetering" not in n.t.lower(),
            label="Ondergrond",
        )
    time.sleep(pause)
    say("3. Ondergrond: alleen E-modulus, 105 MPa, geen dikte.")

    ns = nodes()
    tap_first(
        ns,
        lambda n: n.t.startswith("Onderconstructie"),
        label="Onderconstructie",
    )
    time.sleep(0.4)
    ns = nodes()
    tap_first(
        ns,
        lambda n: n.t.startswith("Ondergrond verbetering")
        and ("mm" in n.t or "W" in n.t or "·" in n.t),
        lambda n: n.t.startswith("Ondergrond verbetering"),
        label="Ondergrond verbetering",
    )
    time.sleep(pause)
    say("4. Verbetering: 250 mm, steenslag 150 MPa, 148→563, wapening aan, SIF 10.")

    ns = nodes()
    tap_first(
        ns,
        lambda n: n.t.startswith("Onderconstructie"),
        label="Onderconstructie (terug)",
    )
    time.sleep(0.35)
    ns = nodes()
    tap_first(
        ns,
        lambda n: n.t.startswith("Fundering + overhoogte"),
        label="Fundering + overhoogte",
    )
    time.sleep(pause)
    say("5. Fundering: 250 mm, overhoogte 0, 150→600 (4×), werkingsdikte 250 mm.")

    ns = nodes()
    tap_first(
        ns,
        lambda n: n.t.startswith("Bovenconstructie"),
        label="Bovenconstructie",
    )
    time.sleep(0.5)
    swipe(540, 2000, 540, 1100, 300)
    time.sleep(pause)
    say("6. Boven: beton 225 mm, totaal 725 mm, E 5000 — geen Romfix.")
    say("TOUR KLAAR")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--fast", action="store_true")
    args = ap.parse_args()
    try:
        return run(fast=args.fast)
    except Exception as e:
        print("FOUT:", e, file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
