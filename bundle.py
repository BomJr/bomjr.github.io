#!/usr/bin/env python3
"""Combine the multi-file Prism Seal & Backing Card Studio back into one standalone HTML file.

Automatically discovers module order from the <script src="js/..."> tags in index.html.
"""

# glues the 21 js modules + css back into one portable html file (slush-casting for web apps)
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
OUT_FILE = ROOT / "prism_seal_studio_bundled.html"

SCRIPT_TAG_RE = re.compile(r'<script\s+src="(js/[^"]+\.js)"\s*></script>')
SCRIPT_BLOCK_RE = re.compile(
    r'(?:\s*<!--\s*Studio Modules[^\n]*-->)?(?:\s*(?:<!--[^\n]*-->\s*)?<script\s+src="js/[^"]+\.js"\s*></script>)+'
)
STYLE_LINK_RE = re.compile(r'<link\s+rel="stylesheet"\s+href="styles\.css"\s*/?>')


def main():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "styles.css").read_text(encoding="utf-8")

    # Inline styles.css
    html, css_count = STYLE_LINK_RE.subn(lambda _m: f"<style>\n{css}\n  </style>", html, count=1)
    if css_count != 1:
        raise RuntimeError("Could not locate <link rel='stylesheet' href='styles.css'> in index.html")

    # Discover JS modules in exact dependency order from index.html
    js_order = SCRIPT_TAG_RE.findall(html)
    if not js_order:
        raise RuntimeError("No <script src='js/...'> tags found in index.html")

    missing = [rel for rel in js_order if not (ROOT / rel).is_file()]
    if missing:
        raise FileNotFoundError(f"Missing JS module(s) referenced in index.html: {', '.join(missing)}")

    # Combine JS files into one <script> block (keeping EMBEDDED_STATE inline right above it)
    parts = ["  <script>\n    (function () {\n      'use strict';\n"]
    for rel in js_order:
        code = (ROOT / rel).read_text(encoding="utf-8")
        code = re.sub(r"^\s*'use strict';\s*", "", code, count=1)
        parts.append(f"\n      /* === {rel} === */\n{code}\n")
    parts.append("    })();\n  </script>")
    combined_script = "".join(parts)

    # Replace the external <script src="js/..."> block using a lambda so JS backslashes stay verbatim
    new_html, count = SCRIPT_BLOCK_RE.subn(lambda _m: "\n" + combined_script, html, count=1)
    if count != 1:
        raise RuntimeError("Could not locate external <script src='js/...'> block in index.html")

    def vendor(match):
        code = (ROOT / match.group(1)).read_text(encoding="utf-8")
        return "<script>\n" + code.replace("</script", "<\\/script") + "\n</script>"
    new_html = re.sub(r'<script src="(vendor/[^"]+.js)"></script>',vendor,new_html)
    css = (ROOT / "vendor/layout.css").read_text(encoding="utf-8")
    new_html = new_html.replace('<link rel="stylesheet" href="vendor/layout.css" />','<style>'+css+'</style>')
    notices=(ROOT / "vendor/NOTICES.txt").read_text(encoding="utf-8")
    new_html=new_html.replace('</head>', '<script type="text/plain" id="licences21">'+notices.replace('</script','<\\/script')+'</script>\n</head>',1)
    OUT_FILE.write_text(new_html, encoding="utf-8")
    print(f"Bundled {len(js_order)} JS modules into: {OUT_FILE} ({OUT_FILE.stat().st_size:,} bytes)")


if __name__ == "__main__":
    main()
