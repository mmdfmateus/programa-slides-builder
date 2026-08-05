#!/usr/bin/env python3
"""Regenerate data/song-library-seed.json from data/sources/livrinho-de-cifras.md."""

from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data" / "sources" / "livrinho-de-cifras.md"
OUT = ROOT / "data" / "song-library-seed.json"

CHORD_TOKEN = re.compile(
    r"^[A-G](?:#|b)?(?:maj|min|dim|aug|sus|add|m|M)?(?:[0-9]+)?(?:/(?:[A-G](?:#|b)?))?$"
)
TITLE_RE = re.compile(r"^\*\*(\d+)-\s*(.+?)\*\*\s*$", re.M)
TITLE_RE2 = re.compile(r"^##\s*\*\*(\d+)-\s*(.+?)\*\*\s*$", re.M)


def is_chord_token(t: str) -> bool:
    t = t.strip()
    if t.lower() in {"x2", "x3", "x4", "…", "..."}:
        return True
    return bool(CHORD_TOKEN.match(t))


def is_chord_line(line: str) -> bool:
    s = line.strip()
    if not s:
        return False
    if re.match(r"^(Intr\.?|Intro|Passagem|Solo|Riff)\s*:?", s, re.I):
        rest = re.sub(r"^(Intr\.?|Intro|Passagem|Solo|Riff)\s*:?\s*", "", s, flags=re.I)
        toks = re.findall(
            r"[A-G][#b]?(?:maj|min|dim|aug|sus|add|m|M)?\d*(?:/[A-G][#b]?)?",
            rest,
            re.I,
        )
        words = re.findall(r"[A-Za-zÀ-ú]{3,}", rest)
        lyricish = [w for w in words if not re.match(r"^(maj|min|dim|aug|sus|add)$", w, re.I)]
        if toks and len(toks) >= max(1, len(lyricish)):
            return True
    if re.fullmatch(r"\([^)]*\)\s*", s) and re.search(r"[A-G]", s):
        inner = s.strip("() ")
        parts = [p for p in re.split(r"[\s\-–—x×]+", inner) if p]
        if parts and all(is_chord_token(p) for p in parts):
            return True
    cleaned = re.sub(r"[|()\.–—]", " ", s).replace("-", " ")
    toks = cleaned.split()
    if not toks:
        return False
    chordish = sum(1 for t in toks if is_chord_token(t))
    long_words = [
        t for t in toks if len(re.sub(r"[^A-Za-zÀ-ú]", "", t)) >= 4 and not is_chord_token(t)
    ]
    if chordish >= 1 and chordish >= len(toks) * 0.7 and not long_words:
        return True
    if chordish >= 2 and not long_words:
        return True
    if len(toks) == 1 and is_chord_token(toks[0]):
        return True
    return False


def clean_lyric_line(line: str) -> str:
    s = line.strip().replace("**", "")
    s = re.sub(r"(?<!\w)\*(?!\w)", "", s)
    # Only strip a leading run of 2+ chord tokens (avoid eating "A vida...")
    m = re.match(
        r"^((?:[A-G](?:#|b)?(?:maj|min|dim|aug|sus|add|m|M)?\d*(?:/[A-G](?:#|b)?)?\s+){2,})(.+)$",
        s,
    )
    if m:
        rest = m.group(2).strip()
        prefix = m.group(1).split()
        if all(is_chord_token(t) for t in prefix) and re.search(
            r"[a-záéíóúãõâêôçÀ-ú]", rest, re.I
        ):
            s = rest
    return re.sub(r"[ \t]{2,}", " ", s).strip()


def parse_songs(text: str) -> list[dict]:
    text = (
        text.replace("\u00a0", " ")
        .replace("\\-", "-")
        .replace("\\!", "!")
        .replace("\\#", "#")
    )
    matches = list(TITLE_RE.finditer(text))
    for m in TITLE_RE2.finditer(text):
        if not any(abs(m.start() - x.start()) < 5 for x in matches):
            matches.append(m)
    matches.sort(key=lambda m: m.start())

    songs: list[dict] = []
    for i, m in enumerate(matches):
        num, title = m.group(1), m.group(2).strip()
        title = re.sub(r"\*+", "", title).strip()
        title = re.sub(r"\s+", " ", title)
        body = text[m.end() : matches[i + 1].start() if i + 1 < len(matches) else len(text)]
        lyric_lines: list[str] = []
        for raw in body.splitlines():
            if not raw.strip():
                if lyric_lines and lyric_lines[-1] != "":
                    lyric_lines.append("")
                continue
            if is_chord_line(raw) or raw.strip().startswith("##"):
                continue
            cleaned = clean_lyric_line(raw)
            if not cleaned or is_chord_line(cleaned):
                continue
            lyric_lines.append(cleaned)
        out: list[str] = []
        for line in lyric_lines:
            if line == "":
                if out and out[-1] != "":
                    out.append("")
            else:
                out.append(line)
        while out and out[-1] == "":
            out.pop()
        chunks: list[str] = []
        cur: list[str] = []
        for line in out:
            if line == "":
                if cur:
                    chunks.append("\n".join(cur))
                    cur = []
            else:
                cur.append(line)
        if cur:
            chunks.append("\n".join(cur))
        if len(chunks) == 1 and chunks[0].count("\n") >= 5:
            lines = chunks[0].split("\n")
            chunks = ["\n".join(lines[j : j + 4]) for j in range(0, len(lines), 4)]
        songs.append(
            {"sourceNumber": int(num), "title": title, "lyricChunks": chunks}
        )
    return songs


def main() -> None:
    songs = parse_songs(SOURCE.read_text(encoding="utf-8"))
    meta = {
        "source": "data/sources/livrinho-de-cifras.md",
        "note": (
            "Chords stripped automatically from the COMU cifras booklet. "
            "Chunks are heuristic (blank-line paragraphs, else ~4 lines). "
            "Review/edit in Biblioteca after seed import."
        ),
        "songCount": len(songs),
        "songs": songs,
    }
    OUT.write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {OUT} ({len(songs)} songs)")


if __name__ == "__main__":
    main()
