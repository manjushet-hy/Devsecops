"""Verify documentation link integrity, docs/00-INDEX.md completeness, and zero placeholders."""

from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DOCS = ROOT / "docs"

EXCLUDED_PARTS = {".venv", "node_modules", "test-results", ".git", "dist"}
LINK_RE = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
PLACEHOLDER_RE = re.compile(
    r"\b(TODO|FIXME|TBD|XXX|WIP)\b|Coming in M\d|Pending M\d|\[insert [^\]]+\]"
)


def main() -> int:
    md_files = sorted(
        path
        for path in ROOT.rglob("*.md")
        if not any(part in EXCLUDED_PARTS for part in path.parts)
    )

    broken_links: list[tuple[str, int, str, str]] = []
    hardcoded_links: list[tuple[str, int, str]] = []
    todo_hits: list[tuple[str, int, str]] = []

    for md in md_files:
        text = md.read_text(encoding="utf-8", errors="ignore")
        for idx, line in enumerate(text.splitlines(), 1):
            if PLACEHOLDER_RE.search(line):
                # DESIGN_BRIEF_v2.md & 04-DESIGN-SYSTEM.md explicitly document forbidden UI copy examples
                if (
                    md.name in ("DESIGN_BRIEF_v2.md", "04-DESIGN-SYSTEM.md")
                    and "Coming in M3" in line
                ):
                    pass
                else:
                    todo_hits.append((str(md.relative_to(ROOT)), idx, line.strip()))

            for match in LINK_RE.finditer(line):
                target = match.group(1).strip()
                if target.startswith(("http://", "https://", "mailto:", "#")):
                    continue
                if target.startswith("file://"):
                    hardcoded_links.append((str(md.relative_to(ROOT)), idx, target))
                    continue
                target_no_anchor = target.split("#")[0]
                if not target_no_anchor:
                    continue
                resolved = (md.parent / target_no_anchor).resolve()
                if not resolved.exists():
                    broken_links.append(
                        (str(md.relative_to(ROOT)), idx, target, str(resolved))
                    )

    index_text = (DOCS / "00-INDEX.md").read_text(encoding="utf-8")
    unlisted_docs: list[str] = []
    for doc in sorted(DOCS.rglob("*.md")):
        if doc.name not in index_text:
            unlisted_docs.append(str(doc.relative_to(ROOT)))

    print(f"Markdown files scanned: {len(md_files)}")
    print(f"Broken relative links: {len(broken_links)}")
    for item in broken_links:
        print("  BROKEN:", item)
    print(f"Hardcoded file:// links: {len(hardcoded_links)}")
    for item in hardcoded_links:
        print("  HARDCODED:", item)
    print(f"Unlisted docs in 00-INDEX.md: {len(unlisted_docs)}")
    for item in unlisted_docs:
        print("  UNLISTED:", item)
    print(f"TODO / placeholder hits: {len(todo_hits)}")
    for item in todo_hits:
        print("  TODO_HIT:", item)

    if broken_links or hardcoded_links or unlisted_docs or todo_hits:
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())

