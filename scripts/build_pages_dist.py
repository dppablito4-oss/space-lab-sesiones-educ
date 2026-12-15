#!/usr/bin/env python3
"""Assemble a minimal, allowlisted static bundle in `dist/` for GitHub Pages.

Excludes repository internals (`database_setup.sql`, `backend/`, `supabase/`,
`SKILLs/`, `plantilla.html`, `tests/`, `scripts/`, `docs/`, `assets/references/`,
`assets/vendor/`, `assets/templates/`, `assets/sesion plantilla.docx`).
"""
from __future__ import annotations

import argparse
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

PUBLIC_ROOT_FILES = (
    "index.html",
    "admin.html",
    "conexion.html",
    "descargas_landing.html",
    "google52b6e2b65c1ebc4e.html",
    "robots.txt",
    "sitemap.xml",
    "CNAME",
    ".nojekyll",
    "app-version.json",
)

PUBLIC_DIRS = (
    "css",
    "js",
    "data",
)

PUBLIC_ASSET_FILES = (
    "assets/favicon.svg",
    "assets/logo.ico",
    "assets/logo.png",
    "assets/minedu-header.jpg",
)

PUBLIC_ASSET_DIRS = (
    "assets/react-ui",
    "assets/react-admin",
    "assets/icons",
)

FORBIDDEN_PATHS = (
    "database_setup.sql",
    "plantilla.html",
    "backend",
    "supabase",
    "SKILLs",
    "tests",
    "scripts",
    "docs",
    "assets/references",
    "assets/vendor",
    "assets/templates",
    "assets/sesion plantilla.docx",
)

HTML_ENTRYPOINTS = (
    "index.html",
    "admin.html",
    "conexion.html",
    "descargas_landing.html",
)


def copy_file(src: Path, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)


def build_dist(out_dir: Path) -> None:
    if out_dir.exists():
        shutil.rmtree(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    for rel in PUBLIC_ROOT_FILES:
        src = ROOT / rel
        if not src.is_file():
            raise FileNotFoundError(f"Missing required public file: {rel}")
        copy_file(src, out_dir / rel)

    for rel in PUBLIC_DIRS:
        src = ROOT / rel
        if not src.is_dir():
            raise FileNotFoundError(f"Missing required public dir: {rel}")
        shutil.copytree(src, out_dir / rel)

    for rel in PUBLIC_ASSET_FILES:
        src = ROOT / rel
        if not src.is_file():
            raise FileNotFoundError(f"Missing required public asset: {rel}")
        copy_file(src, out_dir / rel)

    for rel in PUBLIC_ASSET_DIRS:
        src = ROOT / rel
        if not src.is_dir():
            raise FileNotFoundError(f"Missing required public asset dir: {rel}")
        shutil.copytree(src, out_dir / rel)


def verify_dist(out_dir: Path) -> None:
    for forbidden in FORBIDDEN_PATHS:
        if (out_dir / forbidden).exists():
            raise AssertionError(f"Forbidden path leaked into dist: {forbidden}")

    missing_refs: list[str] = []
    ref_pattern = re.compile(r'(?:src|href)=["\']([^"\'#]+)["\']')
    for html_name in HTML_ENTRYPOINTS:
        html_path = out_dir / html_name
        content = html_path.read_text(encoding="utf-8")
        for ref in ref_pattern.findall(content):
            if ref.startswith(("http://", "https://", "mailto:", "data:", "javascript:", "tel:")):
                continue
            clean_ref = ref.split("?", 1)[0].strip()
            if not clean_ref or clean_ref in ("./", "/"):
                continue
            target = (out_dir / clean_ref.lstrip("/")).resolve()
            if not target.exists():
                missing_refs.append(f"{html_name} -> {ref}")

    if missing_refs:
        raise AssertionError("Broken local references in dist:\n  - " + "\n  - ".join(missing_refs))


def main() -> int:
    parser = argparse.ArgumentParser(description="Build allowlisted GitHub Pages dist/ directory.")
    parser.add_argument("--out", default=str(ROOT / "dist"), help="Output directory (default: dist/)")
    parser.add_argument("--verify", action="store_true", help="Verify isolation and HTML local references")
    args = parser.parse_args()

    out_dir = Path(args.out).resolve()
    build_dist(out_dir)
    if args.verify:
        verify_dist(out_dir)

    file_count = sum(1 for p in out_dir.rglob("*") if p.is_file())
    total_bytes = sum(p.stat().st_size for p in out_dir.rglob("*") if p.is_file())
    print(f"dist built cleanly at {out_dir}: {file_count} files ({total_bytes / (1024 * 1024):.2f} MB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
