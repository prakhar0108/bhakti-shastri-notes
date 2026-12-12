"""Structural check for lecture notes written in the layered template.

Usage: uv run python scripts/check_layered_note.py <lecture-dir> [<lecture-dir> ...]

Checks each `notes/*-notes.md` and `notes/*-notes.hi.md` in the lecture folder: template markers,
numbered sections with time ranges, In short / Takeaway per section, MDX-safe component tags,
verse markers preserved from the committed note, and English/Hindi section parity.
"""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent
TIME = r"\d{1,2}:\d{2}(?::\d{2})?"
SECTION_RE = re.compile(rf"^## (\d+)\. (.+?) \[({TIME})(?: – ({TIME}))?\]$")
BLOCKS = ["InShort", "Takeaway", "Analogy", "Story", "Practice", "Quote", "QA", "Recall", "Deep"]
OPEN_RE = re.compile(rf"^<({'|'.join(BLOCKS)})((?: [a-zA-Z]+=\"[^\"]*\")*)>$")
VERSE_RE = re.compile(r"<!--\s*(?:verse|vedabase):[^>]*?-->")


def seconds(t: str) -> int:
    total = 0
    for part in t.split(":"):
        total = total * 60 + int(part)
    return total


def committed(path: Path) -> str:
    rel = path.relative_to(REPO).as_posix()
    result = subprocess.run(
        ["git", "show", f"HEAD:{rel}"], cwd=REPO, capture_output=True, text=True
    )
    return result.stdout if result.returncode == 0 else ""


def plain_len(text: str) -> int:
    text = re.sub(r"^## Transcript Verification Flags[\s\S]*", "", text, flags=re.M)
    text = re.sub(r"<[^>]+>|[`*_|#>-]", " ", text)
    return len(text.split())


def check_file(path: Path, lang: str) -> tuple[list[str], list[str], list[tuple[str, str]]]:
    errors: list[str] = []
    warnings: list[str] = []
    text = path.read_text(encoding="utf8")
    lines = text.split("\n")

    glance = "## At a Glance" if lang == "en" else "## एक नज़र में"
    for marker in [glance, "<!-- lecture-timeline -->", "<!-- analogy-deck -->", "> **Source note:**"]:
        if marker not in text:
            errors.append(f"missing `{marker}`")
    argmap = re.search(r"^\*\*One-Line Argument Map:\*\* (.+)$", text, re.M)
    if not argmap or "->" not in argmap.group(1):
        errors.append("missing `**One-Line Argument Map:** a -> b -> …` line")
    if "<Callout" in text:
        errors.append("old `<Callout>` blocks remain; use <Takeaway>")
    if not re.search(r"^## Transcript Verification Flags", text, re.M):
        warnings.append("no `## Transcript Verification Flags` section")

    sections: list[tuple[str, str]] = []
    expected = 1
    last_start = -1
    current: dict | None = None
    in_fence = False
    stack: list[tuple[str, int]] = []
    in_fence = False

    def close_section():
        if current is None:
            return
        body = current["body"]
        n = current["n"]
        if "<InShort>" not in body:
            errors.append(f"section {n}: no <InShort>")
        if "<Takeaway>" not in body:
            errors.append(f"section {n}: no <Takeaway>")
        if "<InShort>" in body and "<Takeaway>" in body and body.index("<InShort>") > body.index("<Takeaway>"):
            errors.append(f"section {n}: <InShort> must come before <Takeaway>")

    for i, line in enumerate(lines, 1):
        if line.startswith("```"):
            in_fence = not in_fence
        if in_fence:
            continue
        m = SECTION_RE.match(line)
        if m:
            close_section()
            n = int(m.group(1))
            if n != expected:
                errors.append(f"line {i}: section numbered {n}, expected {expected}")
            expected = n + 1
            start = seconds(m.group(3))
            if start < last_start:
                errors.append(f"line {i}: section {n} starts before the previous section")
            last_start = start
            sections.append((m.group(3), m.group(4) or ""))
            current = {"n": n, "body": ""}
            continue
        if re.match(r"^## \d+\.", line):
            errors.append(f"line {i}: numbered heading without `[mm:ss – mm:ss]` range: {line}")
        if line.startswith("## ") or line.strip() == "---":
            close_section()
            current = None
        if current is not None:
            current["body"] += line + "\n"

        stripped = line.strip()
        open_m = OPEN_RE.match(stripped)
        if open_m:
            if stripped != line:
                errors.append(f"line {i}: component tag must start at column 0")
            stack.append((open_m.group(1), i))
            if i < len(lines) and lines[i].strip() != "":
                errors.append(f"line {i}: blank line required after <{open_m.group(1)}>")
            continue
        if re.match(rf"^<({'|'.join(BLOCKS)})\b", stripped):
            errors.append(f"line {i}: malformed opening tag (attribute quoting?): {stripped[:80]}")
            continue
        close_m = re.match(rf"^</({'|'.join(BLOCKS)})>$", stripped)
        if close_m:
            name = close_m.group(1)
            if not stack or stack[-1][0] != name:
                errors.append(f"line {i}: </{name}> does not match the open tag")
            else:
                stack.pop()
            if lines[i - 2].strip() != "":
                errors.append(f"line {i}: blank line required before </{name}>")
        elif re.search(rf"</?({'|'.join(BLOCKS)})\b", line):
            errors.append(f"line {i}: component tag must be on its own line")
        if re.search(rf"(?<!`)\[{TIME}(?: – {TIME})?\]", line) and not line.startswith("#"):
            warnings.append(f"line {i}: old-style [mm:ss] timestamp; use `mm:ss`")
        if line.lstrip().startswith("```"):
            in_fence = not in_fence
        elif not in_fence:
            prose = re.sub(r"`[^`]*`|<!--.*?-->", "", line)
            if re.search(r"<(?![A-Za-z/!\s])|[{}]", prose):
                errors.append(f"line {i}: bare `<`, `{{` or `}}` breaks MDX (use ←, ≤ or words): {stripped[:80]}")
    close_section()
    for name, i in stack:
        errors.append(f"line {i}: <{name}> is never closed")
    if not sections:
        errors.append("no numbered `## N. Title [mm:ss – mm:ss]` sections")

    old = committed(path)
    if old:
        old_verses = sorted(set(VERSE_RE.findall(old)))
        new_verses = sorted(set(VERSE_RE.findall(text)))
        missing = [v for v in old_verses if v not in new_verses]
        if missing:
            errors.append(f"verse markers dropped: {missing}")
        ratio = plain_len(text) / max(plain_len(old), 1)
        if ratio < 0.8:
            warnings.append(f"content is {ratio:.0%} of the committed note's word count — check nothing was dropped")
    return errors, warnings, sections


def main() -> int:
    failed = False
    for arg in sys.argv[1:]:
        lecture = Path(arg).resolve()
        notes = sorted((lecture / "notes").glob("*-notes*.md"))
        results = {}
        for note in notes:
            lang = "hi" if note.name.endswith(".hi.md") else "en"
            errors, warnings, sections = check_file(note, lang)
            results[lang] = sections
            status = "FAIL" if errors else "ok"
            print(f"[{status}] {note.relative_to(REPO)}")
            for e in errors:
                print(f"    error: {e}")
            for w in warnings:
                print(f"    warn:  {w}")
            failed |= bool(errors)
        if "en" in results and "hi" in results and results["en"] != results["hi"]:
            print(f"[FAIL] {lecture.name}: English and Hindi sections differ")
            print(f"    en: {results['en']}")
            print(f"    hi: {results['hi']}")
            failed = True
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
