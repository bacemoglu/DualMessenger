import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from fontTools import subset
from fontTools.ttLib import TTFont
SRC = '/usr/share/fonts/opentype/inter/'
OUT = os.path.join(os.path.dirname(__file__), '..', 'static', 'fonts')
# Vietnamese (ơ ư, ạ … ỹ and the combining tone marks) and Romanian (ș ț): the letters the Latin files do not have
UNI = "U+01A0-01A1,U+01AF-01B0,U+0218-021B,U+0300-0301,U+0303,U+0309,U+0323,U+1EA0-1EF9"
for src, out in [('InterDisplay-Bold.otf', 'inter-display-700-ext.woff2'), ('Inter-Regular.otf', 'inter-400-ext.woff2'),
                 ('Inter-Medium.otf', 'inter-500-ext.woff2'), ('Inter-SemiBold.otf', 'inter-600-ext.woff2')]:
    o = os.path.join(OUT, out)
    subset.main([SRC + src, '--unicodes=' + UNI, '--flavor=woff2', '--output-file=' + o,
                 '--layout-features+=tnum,case', '--name-IDs=*', '--no-hinting'])
    f = TTFont(o); print(out, os.path.getsize(o), 'bytes | glyphs', len(f.getGlyphOrder()))
