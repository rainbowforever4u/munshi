#!/usr/bin/env python3
"""
Munshi Trading & Contracting WLL — fix footer logo visibility + footer colour

Problems:
  1. Footer logo shows as a solid WHITE RECTANGLE.
     Cause: fix_footer_logo.py applied `filter: brightness(0) invert(1)`
     to make the logo white for the dark footer. That filter only works for
     TRANSPARENT logos. This logo has an OPAQUE WHITE background, so the
     filter turns the background and the logo elements all white -> solid
     white block.

  2. Footer background (#0B1F3A, near-black) clashes with the logo's dark
     blue + black elements. Dark on dark = no contrast.

Fix:
  * Remove the white filter from the footer logo.
  * Switch the footer to a light background (white, matching the header)
    so the original logo renders exactly as it does in the header.
  * Recolour footer headings, text, links, and the bottom strip for a light
    background.
  * Audit every page to confirm the footer <img> points at assets/logo.webp.

Run from the munshi-build folder (where index.html lives):

    python fix_footer_colors.py --dry-run   # preview + audit
    python fix_footer_colors.py             # apply
    python fix_footer_colors.py --revert    # undo
"""

import re
import shutil
import sys
from pathlib import Path

SITE_DIR = Path(".")
CSS_FILE = SITE_DIR / "css/style.css"
CSS_BAK  = SITE_DIR / "css/style.css.footercolors.bak"

DRY_RUN = "--dry-run" in sys.argv
REVERT  = "--revert"  in sys.argv

MARKER = "footer colour + logo fix (added by fix_footer_colors.py)"

FOOTER_IMG_RE = re.compile(
    r'<div class="brand brand--footer">\s*<img\s+src="([^"]+)"',
    re.DOTALL,
)

CSS_BLOCK = f"""

/* ============================================================
   {MARKER}
   ============================================================ */

/* 1. Remove the white-washing filter so the logo shows its real colours. */
.brand--footer .brand-logo{{
  filter:none !important;
}}

/* 2. Light footer to match the logo (and the header). */
.site-footer{{
  background:#ffffff;
  color:#4A5B71;
  border-top:1px solid #E2E8F0;
}}
.site-footer h4{{
  color:#0B1F3A;
}}
.site-footer p{{
  color:#4A5B71;
}}
.footer-list a{{
  color:#3D4C61;
}}
.footer-list a:hover{{
  color:#0E8CA6;
}}

/* 3. Bottom strip on light background too. */
.footer-bottom{{
  border-top:1px solid #E2E8F0;
  background:#F5F8FC;
}}
.footer-bottom-inner{{
  color:#5A6B80;
}}

/* 4. Prevent any inherited white from bleeding onto the img alt text. */
.brand--footer{{
  color:#0B1F3A;
}}
"""


def say(msg):
    print(("  [dry] " if DRY_RUN else "  ") + msg)


def audit_footer_logo():
    """Confirm every page's footer <img> points at assets/logo.webp."""
    pages = sorted(SITE_DIR.glob("*.html"))
    if not pages:
        sys.exit("ERROR: no .html files here. Run from the munshi-build folder.")

    print("Auditing footer logo src across pages:\n")
    issues = 0
    for page in pages:
        text = page.read_text(encoding="utf-8")
        m = FOOTER_IMG_RE.search(text)
        if not m:
            footer_pos = text.find("brand--footer")
            if footer_pos != -1 and "<svg" in text[footer_pos:footer_pos + 900]:
                say(f"{page.name}:  FOOTER STILL HAS SVG (fix_footer_logo.py did not run?)")
                issues += 1
            else:
                say(f"{page.name}:  no footer brand block found")
            continue
        src = m.group(1)
        if src == "assets/logo.webp":
            say(f"{page.name}:  OK  ({src})")
        else:
            say(f"{page.name}:  WRONG src -> {src}")
            issues += 1
    print(f"\n{issues} issue(s) found.\n")
    return issues


def patch_css():
    if not CSS_FILE.is_file():
        sys.exit("ERROR: css/style.css not found.")
    text = CSS_FILE.read_text(encoding="utf-8")
    if MARKER in text:
        say("css: already patched, skipping")
        return

    say("css: removing footer logo white filter")
    say("css: switching footer to white background")
    say("css: recolouring footer headings, text, links, bottom strip")

    if not DRY_RUN:
        if not CSS_BAK.exists():
            shutil.copy2(CSS_FILE, CSS_BAK)
        CSS_FILE.write_text(text + CSS_BLOCK, encoding="utf-8")


def revert():
    if CSS_BAK.is_file():
        shutil.move(str(CSS_BAK), str(CSS_FILE))
        print("Reverted css/style.css from .footercolors.bak")
    else:
        print("No backup found (.footercolors.bak missing).")


def main():
    if REVERT:
        revert()
        return

    print("Fixing footer logo visibility + footer colour...\n")
    audit_footer_logo()
    patch_css()
    print("\nDone. Hard-refresh: Ctrl + F5")
    if not DRY_RUN:
        print("Undo with: python fix_footer_colors.py --revert")


if __name__ == "__main__":
    main()