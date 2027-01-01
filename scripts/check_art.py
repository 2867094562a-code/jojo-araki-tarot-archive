"""Read-only artwork audit. Run from any directory with Python 3.10+.

    python scripts/check_art.py
    python scripts/check_art.py --strict    # also fail on disconnected assets

Checks source records and headers, not decoded pixels or audio quality. The few
TypeScript extractors below target the project's literal data tables, not JS code.
"""
from collections import Counter
from pathlib import Path
import argparse
import json
import re
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
SRC, PUBLIC = ROOT / "src", ROOT / "public"
PLATES = SRC / "assets" / "svg"
EXPECTED = {"SVG": 88, "STILLS34": 68, "P4 MP3": 13}
ISSUES, WARNINGS = [], []
URL = re.compile(r"""url\(\s*['"]?([^)'"]+)['"]?\s*\)""", re.I)
ASSET = re.compile(r"""['"](\./(?:stills|voices)/[^'"\r\n]*?\.(?:mp3|webp))['"]""")
NS = "{http://www.w3.org/2000/svg}"


def compare(label, expected, actual):
    missing = sorted(expected - actual)
    if missing:
        ISSUES.append(f"{label} missing: {', '.join(missing)}")


def count(label, actual):
    if actual != EXPECTED[label]:
        ISSUES.append(f"{label}: expected {EXPECTED[label]}, found {actual}")


def duplicates(label, values):
    dup = sorted(k for k, n in Counter(values).items() if n > 1)
    if dup:
        ISSUES.append(f"{label} repeated: {', '.join(dup)}")


def svg(path, owner):
    raw = path.read_text(encoding="utf-8-sig")
    # Match malformed path coordinates like MNaN while allowing dominant-baseline.
    if re.search(r"NaN|(?i:\bnan\b|undefined|Infinity|<!DOCTYPE|<\?xml-stylesheet|@import)", raw):
        raise ValueError("non-finite value, undefined, or external declaration")
    root = ET.fromstring(raw)
    height = "580" if path.stem == "tonio_pasta" else "720"
    if root.tag != NS + "svg" or root.get("viewBox", "").split() != ["0", "0", "600", height]:
        raise ValueError(f"expected SVG with viewBox 0 0 600 {height}")
    ids, refs = set(), set()
    for node in root.iter():
        tag = node.tag.rsplit("}", 1)[-1]
        if tag in {"image", "script", "foreignObject", "feImage"}:
            raise ValueError(f"non-vector dependency <{tag}>")
        if "id" in node.attrib:
            key = node.attrib["id"]
            if not key or key in owner:
                raise ValueError(f"empty or duplicate ID {key!r}, first in {owner.get(key)}")
            owner[key] = path.name
            ids.add(key)
        values = list(node.attrib.values())
        if tag == "style":
            values.append(node.text or "")
        for attr, value in node.attrib.items():
            if attr.rsplit("}", 1)[-1] in {"href", "src", "base"}:
                refs.add(value)
        for value in values:
            refs.update(link.strip() for link in URL.findall(value))
    for ref in sorted(refs):
        if not ref.startswith("#") or ref[1:] not in ids:
            raise ValueError(f"missing or external reference {ref!r}")
    if root.find(".//" + NS + "path") is None:
        raise ValueError("no paths")


def webp(path):
    with path.open("rb") as stream:
        h = stream.read(30)
    if (len(h) < 30 or h[:4] != b"RIFF" or h[8:12] != b"WEBP"
            or int.from_bytes(h[4:8], "little") + 8 != path.stat().st_size):
        raise ValueError("bad RIFF/WEBP header or truncated file")
    size = int.from_bytes(h[16:20], "little")
    if size < 5 or 20 + size > path.stat().st_size:
        raise ValueError("bad first WebP chunk size")
    if h[12:16] == b"VP8 " and h[23:26] == b"\x9d\x01\x2a" and size >= 10:
        return
    if h[12:16] == b"VP8L" and h[20] == 0x2F:
        return
    if h[12:16] == b"VP8X" and size == 10:
        return
    raise ValueError("bad VP8/VP8L/VP8X header")


def mp3(path):
    with path.open("rb") as stream:
        header = stream.read(10)
        if header.startswith(b"ID3"):
            # ID3v2 uses a four-byte syncsafe integer for the tag size.
            size = 0
            for byte in header[6:10]:
                size = (size << 7) | byte
            stream.seek(10 + size)
            header = stream.read(4)
        if (len(header) < 4 or header[0] != 255 or header[1] & 0xE6 != 0xE2
                or header[2] & 0xF0 == 0xF0 or header[2] & 0x0C == 0x0C
                or path.stat().st_size <= stream.tell() + 32):
            raise ValueError("missing MPEG Layer III frame after optional ID3v2 tag")


def check_file(fn, path, *args):
    try:
        fn(path, *args)
    except (OSError, ET.ParseError, ValueError) as exc:
        ISSUES.append(f"{path.relative_to(ROOT).as_posix()}: {exc}")


def audit():
    files = {p: p.read_text(encoding="utf-8-sig") for p in SRC.rglob("*.ts*")
             if p.suffix in {".ts", ".tsx"}}
    data = SRC / "data"
    cast = files[data / "characters.ts"]
    morioh = files[data / "morioh.ts"]
    stills = files[data / "stills34.ts"]
    src = "\n".join(files.values())

    # P1–3 entries have explicit svgId/standSvgId/altSvgId fields. P4 uses
    # id for the actor and element 4 of the stand tuple for the optional stand.
    wanted = set(re.findall(r"""\b(?:svgId|altSvgId|standSvgId)\s*:\s*['"](\w+)['"]""", cast))
    parts = dict(re.findall(r"""\bid:\s*['"](\w+)['"],\s*svgId:.*?\bpart:\s*([123]),""", cast, re.S))
    profiles = re.findall(r"""\{\s*id:\s*['"](\w+)['"],(.*?)\}\s*,?""", morioh, re.S)
    if not re.search(r"""['"]\./voices/p4_['"]\s*\+\s*p\.id\s*\+\s*['"]\.mp3['"]""", morioh):
        ISSUES.append("Morioh voice URL template missing or changed")
    duplicates("Morioh profile", [key for key, _ in profiles])
    fourth = {key for key, _ in profiles}
    count("P4 MP3", len(fourth))
    for key, body in profiles:
        wanted.add(key)
        stand = re.search(r"stand\s*:\s*\[([^]]*)]", body)
        fields = re.findall(r"""['"]([^'"]*)['"]""", stand[1]) if stand else []
        if len(fields) == 4:
            wanted.add(fields[3])
        elif len(fields) != 3:
            ISSUES.append(f"{key}: missing or invalid stand tuple")
        if re.search(r"\baudio\s*:\s*false", body):
            WARNINGS.append(f"{key}: voice file checked, audio disabled in profile")
    if re.search(r"""['"]koichi_awake['"]""", src):
        wanted.add("koichi_awake")

    wanted.update(re.findall(r"""getSvgUrl\(['"](\w+)['"]\)""", src))
    paths = sorted(PLATES.glob("*.svg"))
    found = {p.stem for p in paths}
    count("SVG", len(paths))
    duplicates("SVG normalized filename", [p.stem.lower() for p in paths])
    compare("SVG", wanted, found)
    if found - wanted:
        WARNINGS.append("No source binding found for: " + ", ".join(sorted(found - wanted)))
    owner = {}
    for path in paths:
        check_file(svg, path, owner)

    groups = re.findall(r"(?m)^\s*(\w+)\s*:\s*\[(.*?)^\s*\]", stills, re.S)
    keys = [key for key, _ in groups]
    duplicates("STILLS34 profile", keys)
    required = {key for key, part in parts.items() if part == "3"} | fourth
    compare("STILLS34", required, set(keys))
    compare("characters", set(keys), required)
    frames = []
    for key, group in groups:
        # The generated array rows are JSON objects with a trailing comma.
        rows = json.loads("[" + group.rstrip().removesuffix(",") + "]")
        if len(rows) != 2:
            ISSUES.append(f"{key}: expected two stills, found {len(rows)}")
        for row in rows:
            uri = row.get("src", "")
            frames.append(uri)
            if not re.fullmatch(rf"\./stills/{re.escape(key)}_hd[12]\.webp", uri):
                ISSUES.append(f"{key}: invalid still path {uri!r}")
                continue
            season = "04" if key in fourth else "03"
            if not row.get("caption", "").strip() or not row.get("episode", "").startswith("S" + season + " "):
                ISSUES.append(f"{uri}: missing caption or incorrect season")
            check_file(webp, PUBLIC / uri)
    duplicates("STILLS34 URL", frames)
    count("STILLS34", len(frames))

    ours = {f"p4_{key}.mp3" for key in fourth}
    voices = sorted((PUBLIC / "voices").glob("p4_*.mp3"))
    count("P4 MP3", len(voices))
    compare("Morioh voices", ours, {p.name for p in voices})
    for path in voices:
        check_file(mp3, path)

    # Compare actual spellings, including on case-insensitive filesystems.
    literals = set(ASSET.findall(src))
    public = {"./" + p.relative_to(PUBLIC).as_posix()
              for d in ("stills", "voices") for p in (PUBLIC / d).iterdir() if p.is_file()}
    compare("public URLs", literals | set(frames), public)
    print(f"SVG {len(paths)} ({len(wanted)} bindings, {len(owner)} IDs), "
          f"STILLS34 {len(frames)}, P4 MP3 {len(voices)}, public URL literals {len(literals)}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--strict", action="store_true", help="fail on warnings")
    options = parser.parse_args()
    try:
        audit()
    except (OSError, ValueError, KeyError, TypeError) as error:
        ISSUES.append(f"Cannot read asset data: {error}")
    for message in WARNINGS:
        print("WARN:", message)
    for message in ISSUES:
        print("ERROR:", message, file=sys.stderr)
    print(f"Art check: {len(ISSUES)} errors, {len(WARNINGS)} warnings")
    sys.exit(1 if ISSUES or (options.strict and WARNINGS) else 0)
