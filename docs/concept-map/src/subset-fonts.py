#!/usr/bin/env python3
"""
Ricava da Inter i font WOFF2 della mappa concettuale: Regular, SemiBold, Bold
ed ExtraBold, ridotti ai caratteri latini e ai pochi simboli che la mappa usa
(①-⑥, ★, ◆, frecce).

    python3 docs/concept-map/src/subset-fonts.py [cartella con i file Inter-*.otf]

Servono fontTools e brotli (pip install fonttools brotli). La cartella
predefinita è quella del pacchetto Debian fonts-inter.

Il PDF e l'app usano gli stessi file, così il testo va a capo negli stessi
punti ovunque. Lo script scrive anche charset.json, l'elenco dei caratteri
coperti: build.js si ferma se la mappa ne contiene uno che manca.
"""
import json
import pathlib
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parents[3]
OUT = ROOT / 'data' / 'concept-map' / 'fonts'
SRC = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path('/usr/share/fonts/opentype/inter')
LICENSE_SRC = pathlib.Path('/usr/share/doc/fonts-inter/copyright')

WEIGHTS = {400: 'Regular', 600: 'SemiBold', 700: 'Bold', 800: 'ExtraBold'}
RANGES = [
    (0x0020, 0x007E),  # latino di base
    (0x00A0, 0x00FF),  # latino-1: lettere accentate, ·, «»
    (0x0152, 0x0153),  # Œ œ
    (0x2010, 0x2027),  # trattini, virgolette, puntini
    (0x2030, 0x203A),
    (0x20AC, 0x20AC),  # €
    (0x2190, 0x2193),  # frecce
    (0x2212, 0x2212),  # segno meno
    (0x2460, 0x2473),  # cifre cerchiate
    (0x25A0, 0x25FF),  # forme geometriche (◆)
    (0x2605, 0x2606),  # stelle
]
UNICODES = [c for a, b in RANGES for c in range(a, b + 1)]


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features += ['cv11']   # la mappa usa la "a" a un solo occhiello
    opts.name_IDs = ['*']               # copyright e licenza restano nel font
    opts.name_languages = ['*']
    covered = None
    for weight, name in WEIGHTS.items():
        font = TTFont(SRC / ('Inter-%s.otf' % name))
        sub = subset.Subsetter(opts)
        sub.populate(unicodes=UNICODES)
        sub.subset(font)
        target = OUT / ('inter-%d.woff2' % weight)
        subset.save_font(font, str(target), opts)
        cmap = set(font.getBestCmap())
        covered = cmap if covered is None else covered & cmap
        print('scritto %s - %d byte, %d caratteri' % (target.relative_to(ROOT), target.stat().st_size, len(cmap)))
    (OUT / 'charset.json').write_text(json.dumps(sorted(covered)) + '\n')
    write_license()


def write_license():
    """Il testo dell'OFL dal file di copyright del pacchetto, in forma leggibile."""
    lines = LICENSE_SRC.read_text().splitlines()
    copyright_line = next(l for l in lines if l.startswith('Copyright:')).split(':', 1)[1].strip()
    start = lines.index('License: OFL-1.1') + 1
    body = []
    for line in lines[start:]:
        if line and not line.startswith(' '):
            break
        body.append('' if line.strip() == '.' else line[1:])
    text = ('Inter: Copyright (c) %s\n'
            'https://github.com/rsms/inter\n\n'
            'I file in questa cartella sono sottoinsiemi di Inter in formato WOFF2,\n'
            'ricavati con docs/concept-map/src/subset-fonts.py. Sono distribuiti con\n'
            'la SIL Open Font License, versione 1.1, riportata qui sotto.\n\n'
            'SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007\n\n' % copyright_line) + '\n'.join(body).strip() + '\n'
    (OUT / 'LICENSE.txt').write_text(text)
    print('scritto %s' % (OUT / 'LICENSE.txt').relative_to(ROOT))


if __name__ == '__main__':
    main()
