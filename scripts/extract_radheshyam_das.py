"""Extract captions for HG Radheshyam Das's Bhakti Shastri lectures.

Reads `outputs/radheshyam-das/catalog.json` (scraped from radheshyamdas.com), maps each
lecture to its folder under `outputs/radheshyam-das/<book>/`, extracts the captions with
`app.transcript.extract_transcript`, and writes `metadata.json`. Notes are written by hand
afterwards; this script never generates commentary.

    uv run python scripts/extract_radheshyam_das.py isopanishad --only 4
    uv run python scripts/extract_radheshyam_das.py isopanishad          # whole book
    uv run python scripts/extract_radheshyam_das.py discover-yourself
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

from app.transcript import TranscriptError, extract_transcript

ROOT = Path(__file__).resolve().parent.parent
SECTION_DIR = ROOT / "outputs" / "radheshyam-das"
CATALOG_PATH = SECTION_DIR / "catalog.json"
SPEAKER = "HG Radheshyam Das"
# Īśopaniṣad classes are in English. Discover Yourself is spoken in Hindi.
BOOK_LANGUAGE = {
    "isopanishad": "en-orig,hi-orig,en",
    "discover-yourself": "hi-orig,en-orig,hi",
}
BOOK_SERIES = {"discover-yourself": "Discover Yourself"}


def isopanishad_unit(site_title: str) -> tuple[str, str]:
    """("ISO, Mantra 10 Part 1") -> ("mantra-10-part-1", "Śrī Īśopaniṣad Mantra 10 (Part 1)")."""

    text = site_title.split(",", 1)[1].strip()
    part = re.search(r"Part (\d+)", text)
    suffix_slug = f"-part-{part.group(1)}" if part else ""
    suffix_title = f" (Part {part.group(1)})" if part else ""
    mantra = re.search(r"Mantra (\d+)", text)
    if mantra:
        number = int(mantra.group(1))
        return f"mantra-{number:02d}{suffix_slug}", f"Śrī Īśopaniṣad Mantra {number}{suffix_title}"
    if text.startswith("Invocation"):
        return "invocation", "Śrī Īśopaniṣad Invocation"
    return f"introduction{suffix_slug}", f"Śrī Īśopaniṣad Introduction{suffix_title}"


def lecture_plan(book: str, sequence: int, lecture: dict) -> tuple[str, str, str]:
    """Return the folder slug, display title and short unit label for one catalog lecture."""

    if book == "isopanishad":
        unit_slug, unit_title = isopanishad_unit(lecture["site_title"])
        slug = f"iso-{sequence:02d}-{unit_slug}"
        title = f"ISO {sequence:02d} | {unit_title} | Bhakti Shastri | {SPEAKER}"
        label = unit_title.removeprefix("Śrī Īśopaniṣad ").strip()
        return slug, title, label
    if book == "discover-yourself":
        slug = lecture["slug"]
        title = f"Discover Yourself · {lecture['unit_title']} | {SPEAKER}"
        return slug, title, lecture["unit_label"]
    raise SystemExit(f"Folder naming for {book!r} is not defined yet.")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("book", help="Catalog book key, e.g. isopanishad")
    parser.add_argument(
        "--only",
        type=int,
        nargs="*",
        help="1-based sequence numbers to extract (default: every lecture in the book).",
    )
    args = parser.parse_args()

    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    lectures = catalog["books"][args.book]["lectures"]
    failures = 0
    for sequence, lecture in enumerate(lectures, start=1):
        if args.only and sequence not in args.only:
            continue
        slug, title, unit_label = lecture_plan(args.book, sequence, lecture)
        lecture_dir = SECTION_DIR / args.book / slug
        video_url = f"https://www.youtube.com/watch?v={lecture['video_id']}"
        try:
            result = extract_transcript(
                video_url,
                output_dir=lecture_dir,
                language=BOOK_LANGUAGE.get(args.book, "en-orig,hi-orig,en"),
                location=(slug, lecture_dir),
            )
        except TranscriptError as exc:
            print(f"[{sequence:03d}] {slug}: {exc}")
            failures += 1
            continue

        metadata = {
            "video_url": video_url,
            "video_id": lecture["video_id"],
            "title": title,
            "unit_label": unit_label,
            "youtube_title": result.title,
            "site_title": lecture["site_title"],
            "speaker": SPEAKER,
            "series": f"{BOOK_SERIES.get(args.book, 'Bhakti Shastri')} ({SPEAKER})",
            "sequence": sequence,
            "date": lecture["date"],
            "duration": result.duration,
            "caption_language": result.caption_language,
            "line_count": result.line_count,
            "transcript_path": str(result.transcript_path.relative_to(lecture_dir)),
            "notes_source_path": str(result.notes_source_path.relative_to(lecture_dir)),
            "notes_path": f"notes/{slug}-notes.md",
            "notes_generator": "manual-transcript-grounded-notes-vedabase-embed-only-no-gemini",
            "grounding_rule": (
                "Commentary written manually from the extracted auto-captions without Gemini; "
                "no outside commentary. Scripture text is not reproduced: each verse, text or "
                "chapter is shown only as an embedded vedabase.io page."
            ),
        }
        (lecture_dir / "metadata.json").write_text(
            json.dumps(metadata, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        print(f"[{sequence:03d}] {slug}: {result.line_count} lines, {result.duration}")
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
