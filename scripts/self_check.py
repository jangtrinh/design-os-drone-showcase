#!/usr/bin/env python3
"""Offline check that the showcase page, its frames and the plugin files hold together."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
NAME = "design-os-drone-showcase"

MANIFESTS = (
    ".claude-plugin/plugin.json",
    ".claude-plugin/marketplace.json",
    ".codex-plugin/plugin.json",
    ".agents/plugins/marketplace.json",
    ".factory-plugin/plugin.json",
    ".factory-plugin/marketplace.json",
)
GOVERNANCE = (
    "README.md",
    "LICENSE",
    "PRIVACY.md",
    "SECURITY.md",
    "CONTRIBUTING.md",
    "CODE_OF_CONDUCT.md",
    "CHANGELOG.md",
    "llms.txt",
)

issues: list[str] = []


def read(rel: str) -> str:
    """Text of a repository file; a missing or empty file is reported and read as empty."""
    path = ROOT / rel
    text = path.read_text(encoding="utf-8") if path.is_file() else ""
    if not text.strip():
        issues.append(f"missing or empty file: {rel}")
    return text


def check_manifests() -> None:
    versions: dict[str, str] = {}
    for rel in MANIFESTS:
        text = read(rel)
        if not text:
            continue
        try:
            data = json.loads(text)
        except json.JSONDecodeError as exc:
            issues.append(f"invalid JSON in {rel}: {exc}")
            continue
        if not isinstance(data, dict):
            issues.append(f"{rel}: expected a JSON object")
            continue
        if data.get("name") != NAME:
            issues.append(f'{rel}: name is {data.get("name")!r}, expected {NAME!r}')
        if "version" in data:
            versions[rel] = data["version"]
    if len(set(versions.values())) > 1:
        issues.append(f"manifests disagree on the version: {versions}")


def check_skill() -> None:
    rel = f"skills/{NAME}/SKILL.md"
    header = re.match(r"---\n(.*?)\n---\n", read(rel), re.S)
    fields = dict(re.findall(r"^(\w+):[ \t]*(.*)$", header[1], re.M)) if header else {}
    if fields.get("name") != NAME:
        issues.append(f"{rel}: frontmatter name must be {NAME}")
    if not fields.get("description", "").strip("\"' "):
        issues.append(f"{rel}: frontmatter description is missing")
    if read("commands/doctor.md") != read("prompts/doctor.md"):
        issues.append("commands/doctor.md and prompts/doctor.md must be identical")


def check_page() -> None:
    page = read("site/index.html")
    ids = set(re.findall(r'\sid="([^"]+)"', page))
    for target in re.findall(r'\s(?:href|src)="([^"]+)"', page):
        if target.startswith("#"):
            if target[1:] not in ids:
                issues.append(f"site/index.html: {target} points at no section")
        elif not re.match(r"(https?|data):", target) and not (ROOT / "site" / target).is_file():
            issues.append(f"site/index.html: file not found: {target}")
    for sheet in sorted((ROOT / "site").glob("*.css")):
        for target in re.findall(r"url\(['\"]?([^'\")#?]+)", sheet.read_text(encoding="utf-8")):
            if not re.match(r"(https?|data):", target) and not (ROOT / "site" / target).is_file():
                issues.append(f"site/{sheet.name}: file not found: {target}")

    total = check_frames()
    for stated in re.findall(r"(\d+)(?: WebP)? frames", page):
        if int(stated) != total:
            issues.append(f"site/index.html says {stated} frames, the scenes hold {total}")
    lines = len(read("site/scrub-section.js").splitlines())
    for stated in re.findall(r"(\d+)-line engine|engine, (\d+) lines", page):
        if int("".join(stated)) != lines:
            issues.append(f"site/index.html says a {''.join(stated)}-line engine, it has {lines}")


def check_frames() -> int:
    """Every scene in page.js has all its frames in both quality tiers. Returns the frame total."""
    scenes = re.findall(
        r"frames: '([^']+)', framesLQ: '([^']+)', frameCount: (\d+)", read("site/page.js")
    )
    if len(scenes) != 3:
        issues.append(f"site/page.js: found {len(scenes)} scenes, expected 3")
    for *folders, count in scenes:
        expected = {f"{i:04d}.webp" for i in range(1, int(count) + 1)}
        for folder in folders:
            wrong = expected ^ {f.name for f in (ROOT / "site" / folder).glob("*.webp")}
            if wrong:
                issues.append(f"site/{folder}: missing or unexpected frames: {sorted(wrong)[:5]}")
    return sum(int(count) for *_, count in scenes)


def check_readme_links() -> None:
    readme = read("README.md")
    targets = re.findall(r"\]\(([^)#\s]+)", readme) + re.findall(r'(?:href|src)="([^"#]+)"', readme)
    for target in sorted(set(targets)):
        if not re.match(r"(https?|mailto):", target) and not (ROOT / target).exists():
            issues.append(f"README.md: file not found: {target}")


def main() -> int:
    for rel in GOVERNANCE:
        read(rel)
    check_manifests()
    check_skill()
    check_page()
    check_readme_links()
    for issue in dict.fromkeys(issues):
        print(f"FAIL: {issue}", file=sys.stderr)
    if issues:
        return 1
    print(f"ok: {NAME} self-check passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
