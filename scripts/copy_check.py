#!/usr/bin/env python3
"""Check catalog-copy/*.toml, the hand-written words of the tool pages, against
the rules of catalog-copy/README.md. With names of files, checks only those.
Needs data/catalog.json (run scripts/sync.py first). Standard library only."""

from __future__ import annotations

import json
import re
import sys
import tomllib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FIELDS = {"title": str, "description": str, "intro": str, "uses": list, "ask": list, "limit": str, "related": list}
BANNED = re.compile(
    r"\b(powerful|seamless\w*|effortless\w*|easily|simply|robust|comprehensive|leverag\w*|unlock\w*|utili[sz]e\w*|"
    r"cutting-edge|world-class|best-in-class|game-chang\w*|delve|ceremon\w*)\b|—|–(?=\s)", re.I)


def main() -> int:
    catalog = json.loads((ROOT / "data" / "catalog.json").read_text(encoding="utf-8"))
    category = {t["name"]: c["slug"] for c in catalog["categories"] for t in c["tools"]}
    files = [Path(a) for a in sys.argv[1:]] or sorted((ROOT / "catalog-copy").glob("*.toml"))
    errors: list[str] = []
    seen: dict[str, str] = {}
    covered: set[str] = set()
    for f in files:
        for name, copy in tomllib.loads(f.read_text(encoding="utf-8")).items():
            def bad(why: str) -> None:
                errors.append(f"{f.name}: {name}: {why}")

            covered.add(name)
            if category.get(name) != f.stem:
                bad("not a tool of this category")
            for field in copy.keys() - FIELDS.keys():
                bad(f"unknown field {field}")
            missing = [k for k, t in FIELDS.items() if not isinstance(copy.get(k), t) or not copy[k]]
            if missing:
                bad(f"missing {', '.join(missing)}")
                continue
            title, description = copy["title"], copy["description"]
            if not 12 <= len(title) <= 48:
                bad(f"title has {len(title)} characters")
            if "_" in title or title.endswith("."):
                bad("title is a code name or ends in a full stop")
            if not 80 <= len(description) <= 155:
                bad(f"description has {len(description)} characters")
            words = len(copy["intro"].split())
            if not 25 <= words <= 75:
                bad(f"intro has {words} words")
            if len(copy["uses"]) != 3 or any(len(u.split()) > 18 for u in copy["uses"]):
                bad("uses needs 3 items of at most 18 words")
            if len(copy["ask"]) != 2:
                bad("ask needs 2 items")
            for sentence in (description, copy["intro"], copy["limit"], *copy["uses"]):
                if sentence[-1] not in ".?)":
                    bad(f"no full stop: {sentence[-40:]!r}")
            for r in copy["related"]:
                if r not in category or r == name:
                    bad(f"related: no other tool is called {r}")
            if not 2 <= len(set(copy["related"])) <= 4:
                bad("related needs 2 to 4 names")
            for text in (title, description, copy["intro"], copy["limit"], *copy["uses"], *copy["ask"]):
                m = BANNED.search(text)
                if m:
                    bad(f"word or dash to avoid: {m.group(0)!r}")
            for text in (title, description, copy["intro"], *copy["uses"]):
                key = text.casefold()
                if key in seen:
                    bad(f"same text as {seen[key]}: {text[:50]!r}")
                seen[key] = name
    if len(sys.argv) == 1:
        # Not an error: a new tool has a page before it has words of its own.
        for n in sorted(category.keys() - covered):
            print(f"warning: no copy for {n}")
    for e in errors:
        print(f"error: {e}")
    print(f"checked {len(covered)} tools: {len(errors)} errors")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
