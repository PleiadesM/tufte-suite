#!/usr/bin/env python3
"""Regenerate the TufteProbeBlank font embedded in build-tufte-suite.js.

The Suite's per-script font pickers decide "family X can set script Y" by
measuring Y's probe characters with the stack '"X", TufteProbeBlank': the
blank font maps every probe character of every script in COMPANION_SCRIPTS
to a ZERO-ADVANCE empty glyph, so a family that lacks the glyph measures 0
instead of falling through to some system font.

This script is the single source of the font: it reads every `probeChars`
value out of build-tufte-suite.js's COMPANION_SCRIPTS catalog, builds a
minimal TTF with fontTools, and rewrites the PROBE_BLANK_B64 constant in
place. Run it whenever a script's probeChars change:

    python3 tools/make-probe-blank.py

then rebuild the Suite (node build-tufte-suite.js).
"""

import base64
import io
import re
import sys
from pathlib import Path

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

HERE = Path(__file__).resolve().parent
GENERATOR = HERE.parent / "build-tufte-suite.js"

src = GENERATOR.read_text(encoding="utf-8")

chars = set()
for m in re.finditer(r'probeChars:\s*"([^"]+)"', src):
    for ch in m.group(1):
        chars.add(ch)
if not chars:
    sys.exit("no probeChars found in build-tufte-suite.js")

codepoints = sorted(ord(c) for c in chars)
for cp in codepoints:
    if cp > 0xFFFF:
        sys.exit("probe char U+%04X is outside the BMP; cmap format 4 cannot hold it" % cp)

fb = FontBuilder(1000, isTTF=True)
fb.setupGlyphOrder([".notdef", "blank"])
pen = TTGlyphPen(None)
empty = pen.glyph()
fb.setupGlyf({".notdef": empty, "blank": empty})
fb.setupCharacterMap({cp: "blank" for cp in codepoints})
fb.setupHorizontalMetrics({".notdef": (0, 0), "blank": (0, 0)})
fb.setupHorizontalHeader(ascent=800, descent=-200)
fb.setupNameTable({"familyName": "TufteProbeBlank", "styleName": "Regular"})
fb.setupOS2()
fb.setupPost()

buf = io.BytesIO()
fb.save(buf)
data = buf.getvalue()
b64 = base64.b64encode(data).decode("ascii")

pattern = re.compile(r'(const PROBE_BLANK_B64 = ")[^"]*(";)')
if not pattern.search(src):
    sys.exit("PROBE_BLANK_B64 constant not found in build-tufte-suite.js")
GENERATOR.write_text(pattern.sub(r"\g<1>" + b64 + r"\g<2>", src), encoding="utf-8")

print(
    "TufteProbeBlank rebuilt: %d probe characters (%s), %d bytes, base64 %d chars"
    % (
        len(codepoints),
        " ".join("U+%04X" % cp for cp in codepoints),
        len(data),
        len(b64),
    )
)
