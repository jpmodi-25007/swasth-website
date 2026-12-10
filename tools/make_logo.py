"""Writes assets/logo.svg and assets/favicon.svg.

The shapes and numbers copy paintLogoMark in the app
(swasth-app: lib/core/widgets/illustrations.dart); keep the two in step.
Run: python3 tools/make_logo.py
"""
import os

S = 512.0
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets')


def f(v):
    return f'{v:.1f}'.rstrip('0').rstrip('.')


def heart(ox, oy, h):
    return (f'M{f(ox)} {f(oy + h * .95)}'
            f'C{f(ox - h * 1.55)} {f(oy - h * .05)} {f(ox - h * .85)} {f(oy - h * 1.35)} {f(ox)} {f(oy - h * .5)}'
            f'C{f(ox + h * .85)} {f(oy - h * 1.35)} {f(ox + h * 1.55)} {f(oy - h * .05)} {f(ox)} {f(oy + h * .95)}Z')


def svg(detail):
    ox, oy, h = S * .47, S * .56, S * .285
    fx, fy, fh = S * .74, S * .29, S * .12
    pts = [(-.68, -.02), (-.38, -.02), (-.24, -.36), (-.04, .32), (.58, -.38)]
    line = 'M' + ' L'.join(f'{f(ox + h * x)} {f(oy + h * y)}' for x, y in pts)
    r = S * .23
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">',
             '<defs>',
             f'<clipPath id="t"><rect width="512" height="512" rx="{f(r)}"/></clipPath>',
             '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">'
             '<stop offset="0" stop-color="#0A5C55"/><stop offset=".55" stop-color="#0E7C72"/>'
             '<stop offset="1" stop-color="#2BB3A1"/></linearGradient>',
             '<linearGradient id="fam" x1="0" y1="0" x2="1" y2="1">'
             '<stop offset="0" stop-color="#FFB27A"/><stop offset="1" stop-color="#E8664A"/></linearGradient>',
             '<linearGradient id="hf" x1="0" y1="0" x2="0" y2="1">'
             '<stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#DDF1ED"/></linearGradient>',
             f'<linearGradient id="ln" gradientUnits="userSpaceOnUse" x1="{f(ox - h * .68)}" y1="0" x2="{f(ox + h * .58)}" y2="0">'
             '<stop offset="0" stop-color="#F4A259"/><stop offset="1" stop-color="#E5533F"/></linearGradient>']
    if detail:
        parts += ['<radialGradient id="glow" cx=".15" cy=".1" r=".9">'
                  '<stop offset="0" stop-color="#8FE8D8" stop-opacity=".35"/>'
                  '<stop offset="1" stop-color="#8FE8D8" stop-opacity="0"/></radialGradient>',
                  '<filter id="sh" x="-20%" y="-20%" width="140%" height="150%">'
                  f'<feGaussianBlur stdDeviation="{f(S * .025)}"/></filter>']
    parts.append('</defs><g clip-path="url(#t)">')
    parts.append('<rect width="512" height="512" fill="url(#bg)"/>')
    if detail:
        parts.append('<rect width="512" height="512" fill="url(#glow)"/>')
        for rad, a in ((.37, .10), (.47, .06)):
            parts.append(f'<circle cx="{f(S * .47)}" cy="{f(S * .54)}" r="{f(S * rad)}" fill="none" '
                         f'stroke="#fff" stroke-opacity="{a}" stroke-width="{f(S * .014)}"/>')
    parts.append(f'<path d="{heart(fx, fy, fh)}" fill="url(#fam)" transform="rotate(14.9 {f(fx)} {f(fy)})"/>')
    if detail:
        parts.append(f'<path d="{heart(ox, oy + S * .025, h)}" fill="#053B36" fill-opacity=".35" filter="url(#sh)"/>')
    parts.append(f'<path d="{heart(ox, oy, h)}" fill="url(#hf)"/>')
    parts.append(f'<path d="{line}" fill="none" stroke="url(#ln)" stroke-width="{f(h * .16)}" '
                 'stroke-linecap="round" stroke-linejoin="round"/>')
    if detail:
        sx, sy, k = S * .18, S * .22, S * .05
        parts.append(f'<path d="M{f(sx)} {f(sy - k)}Q{f(sx)} {f(sy)} {f(sx + k)} {f(sy)}Q{f(sx)} {f(sy)} {f(sx)} {f(sy + k)}'
                     f'Q{f(sx)} {f(sy)} {f(sx - k)} {f(sy)}Q{f(sx)} {f(sy)} {f(sx)} {f(sy - k)}Z" fill="#fff" fill-opacity=".9"/>')
        parts.append(f'<circle cx="{f(S * .27)}" cy="{f(S * .13)}" r="{f(S * .012)}" fill="#fff" fill-opacity=".7"/>')
    parts.append('</g></svg>\n')
    return ''.join(parts)


with open(os.path.join(OUT, 'logo.svg'), 'w') as fh_:
    fh_.write(svg(True))
with open(os.path.join(OUT, 'favicon.svg'), 'w') as fh_:
    fh_.write(svg(False))
print('wrote logo.svg and favicon.svg')
