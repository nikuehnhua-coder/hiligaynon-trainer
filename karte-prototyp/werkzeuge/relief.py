# Relief aus SRTM-Höhendaten (AWS Terrain Tiles, Terrarium-Kodierung, Zoom 11):
# Höhenraster in Kartenkoordinaten, Reliefschattierung (Licht von oben links) und Einfärbung nach Höhe.
# Aufruf: python3 -I relief.py <kachelordner> <zielordner>
# Ergebnis: relief-a.png (weiche Höhenstufen), relief-b.png (flächige Terrassen), hoehe.json (Raster für die Platzierung)
import json, math, os, struct, sys, zlib

ORDNER, ZIEL = sys.argv[1], sys.argv[2]
LON0, LAT1 = 121.85, 11.25
C = math.cos(math.radians(10.8))
K = 1500.0
Z = 11
# Ausschnitt in Karteneinheiten (wie GEBIET in geodaten.ts, mit Rand)
X0, Y0, X1, Y1 = -92, 30, 1533, 1495
SCHRITT = 1.0  # eine Rasterzelle = eine Karteneinheit (~74 m)
NX = int((X1 - X0) / SCHRITT)
NY = int((Y1 - Y0) / SCHRITT)


def png_lesen(pfad):
    d = open(pfad, 'rb').read()
    assert d[:8] == b'\x89PNG\r\n\x1a\n'
    pos, idat = 8, b''
    while pos < len(d):
        n, typ = struct.unpack('>I4s', d[pos:pos + 8])
        teil = d[pos + 8:pos + 8 + n]
        if typ == b'IHDR':
            w, h, tiefe, farbe = struct.unpack('>IIBB', teil[:10])
            assert tiefe == 8 and farbe in (2, 6)
            bpp = 3 if farbe == 2 else 4
        elif typ == b'IDAT':
            idat += teil
        pos += 12 + n
    roh = zlib.decompress(idat)
    zeile = w * bpp
    out = bytearray(h * zeile)
    vor = bytearray(zeile)
    i = 0
    for y in range(h):
        f = roh[i]
        z = bytearray(roh[i + 1:i + 1 + zeile])
        i += 1 + zeile
        for x in range(zeile):
            a = z[x - bpp] if x >= bpp else 0
            b = vor[x]
            c = vor[x - bpp] if x >= bpp else 0
            if f == 1:
                z[x] = (z[x] + a) & 255
            elif f == 2:
                z[x] = (z[x] + b) & 255
            elif f == 3:
                z[x] = (z[x] + (a + b) // 2) & 255
            elif f == 4:
                p = a + b - c
                pa, pb, pc = abs(p - a), abs(p - b), abs(p - c)
                z[x] = (z[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        out[y * zeile:(y + 1) * zeile] = z
        vor = z
    hoehen = [0.0] * (w * h)
    for k in range(w * h):
        r, g, b = out[k * bpp], out[k * bpp + 1], out[k * bpp + 2]
        hoehen[k] = r * 256 + g + b / 256 - 32768
    return hoehen


kacheln = {}
for name in os.listdir(ORDNER):
    if name.endswith('.png'):
        z, x, y = map(int, name[:-4].split('_'))
        kacheln[(x, y)] = png_lesen(os.path.join(ORDNER, name))


def kachelpixel(lon, lat):
    n = 2 ** Z
    r = math.radians(lat)
    fx = (lon + 180) / 360 * n * 256
    fy = (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * n * 256
    return fx, fy


def probe(px, py):
    tx, ix = divmod(int(px), 256)
    ty, iy = divmod(int(py), 256)
    t = kacheln.get((tx, ty))
    return t[iy * 256 + ix] if t else 0.0


# Höhenraster (bilinear)
H = [0.0] * (NX * NY)
for j in range(NY):
    y = Y0 + (j + 0.5) * SCHRITT
    lat = LAT1 - y / K
    for i in range(NX):
        x = X0 + (i + 0.5) * SCHRITT
        lon = LON0 + x / (C * K)
        fx, fy = kachelpixel(lon, lat)
        fx -= 0.5
        fy -= 0.5
        x0, y0 = int(math.floor(fx)), int(math.floor(fy))
        u, v = fx - x0, fy - y0
        a, b = probe(x0, y0), probe(x0 + 1, y0)
        c, d = probe(x0, y0 + 1), probe(x0 + 1, y0 + 1)
        H[j * NX + i] = max(0.0, (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v)
print('Höhen', round(max(H)), 'm', file=sys.stderr)


def weichzeichnen(feld, r, durchgaenge=2):
    for _ in range(durchgaenge):
        neu = [0.0] * len(feld)
        for j in range(NY):
            zeile = feld[j * NX:(j + 1) * NX]
            s = sum(zeile[0:r + 1]) + zeile[0] * r
            for i in range(NX):
                neu[j * NX + i] = s / (2 * r + 1)
                s += zeile[min(NX - 1, i + r + 1)] - zeile[max(0, i - r)]
        feld = neu
        neu = [0.0] * len(feld)
        for i in range(NX):
            spalte = feld[i::NX]
            s = sum(spalte[0:r + 1]) + spalte[0] * r
            for j in range(NY):
                neu[j * NX + i] = s / (2 * r + 1)
                s += spalte[min(NY - 1, j + r + 1)] - spalte[max(0, j - r)]
        feld = neu
    return feld


HW = weichzeichnen(H, 1)  # leicht geglättet gegen Rauschen
# Reliefschattierung: Licht von oben links (Nordwesten), 45° hoch, Höhe leicht überhöht
ZELLE_M = 74.0 * SCHRITT
UEBER = 4.0
az = math.radians(315)
lx, ly, lz = -math.cos(math.radians(45)) * 0.7071, -math.cos(math.radians(45)) * 0.7071, math.sin(math.radians(45))
SCH = [1.0] * (NX * NY)
for j in range(1, NY - 1):
    for i in range(1, NX - 1):
        k = j * NX + i
        dzdx = (HW[k + 1] - HW[k - 1]) / (2 * ZELLE_M) * UEBER
        dzdy = (HW[k + NX] - HW[k - NX]) / (2 * ZELLE_M) * UEBER
        n = math.sqrt(dzdx * dzdx + dzdy * dzdy + 1)
        # Normale (-dzdx, -dzdy, 1)/n; Licht kommt aus (-x,-y) → Vektor zum Licht (lx, ly, lz)
        SCH[k] = max(0.0, (-dzdx * lx - dzdy * ly + lz) / n)
flach = lz  # Helligkeit einer ebenen Fläche
SCH = weichzeichnen(SCH, 1, 1)


def hex2rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


# Höhenstufen: Küstenebene hell und warm → Hügel satter → Berge kühles Blaugrün
STUFEN = [
    (0, hex2rgb('#b4dc6c')),
    (25, hex2rgb('#9ad35c')),
    (90, hex2rgb('#72bd50')),
    (250, hex2rgb('#4fa058')),
    (600, hex2rgb('#3f8676')),
    (1200, hex2rgb('#4d7d86')),
]


def farbe_weich(h):
    for (h0, c0), (h1, c1) in zip(STUFEN, STUFEN[1:]):
        if h <= h1:
            t = max(0.0, (h - h0) / (h1 - h0))
            t = t * t * (3 - 2 * t)
            return tuple(c0[q] + (c1[q] - c0[q]) * t for q in range(3))
    return STUFEN[-1][1]


def farbe_stufig(h):
    # Flächige Terrassen: harte Stufen mit nur schmalem weichem Saum
    for (h0, c0), (h1, c1) in zip(STUFEN, STUFEN[1:]):
        if h <= h1:
            t = (h - h0) / (h1 - h0)
            t = max(0.0, min(1.0, (t - 0.86) / 0.14))
            return tuple(c0[q] + (c1[q] - c0[q]) * t for q in range(3))
    return STUFEN[-1][1]


def png_schreiben(pfad, w, h, pixel):
    roh = b''.join(b'\x00' + bytes(pixel[y * w * 3:(y + 1) * w * 3]) for y in range(h))
    def chunk(t, d):
        return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    open(pfad, 'wb').write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))
                           + chunk(b'IDAT', zlib.compress(roh, 9)) + chunk(b'IEND', b''))


HF = weichzeichnen(H, 3)  # für die Farbstufen etwas weicher als für das Relief
TERRASSEN = [0, 15, 40, 80, 140, 220, 330, 480, 700, 1000]


def farbe_terrasse(h):
    # Flächige Terrassen: jede Höhenstufe eine einzige Farbe
    st = 0
    while st + 1 < len(TERRASSEN) and h >= TERRASSEN[st + 1]:
        st += 1
    return farbe_weich(TERRASSEN[st] + (TERRASSEN[min(st + 1, len(TERRASSEN) - 1)] - TERRASSEN[st]) * 0.5)


def stufe_licht(d):
    # nur drei Lichtstufen: Lichtseite, Fläche, Schattenseite
    return 0.1 if d > 0.07 else -0.16 if d < -0.07 else 0.0


for name, farbe, staerke in (('a', farbe_weich, 1.15), ('b', farbe_terrasse, 1.0)):
    pix = bytearray(NX * NY * 3)
    for k in range(NX * NY):
        r, g, b = farbe(HF[k])
        # Schatten kühl abdunkeln, Lichtseite warm aufhellen (Ebene bleibt unverändert)
        d = (SCH[k] - flach) * staerke
        if name == 'b':
            d = stufe_licht(d)
        if d >= 0:
            r, g, b = r + (255 - r) * d * 0.55, g + (250 - g) * d * 0.5, b + (215 - b) * d * 0.35
        else:
            r, g, b = r * (1 + d * 1.05), g * (1 + d * 0.85), b * (1 + d * 0.55)
        pix[k * 3] = max(0, min(255, int(r)))
        pix[k * 3 + 1] = max(0, min(255, int(g)))
        pix[k * 3 + 2] = max(0, min(255, int(b)))
    png_schreiben(os.path.join(ZIEL, f'relief-{name}.png'), NX, NY, pix)

# Grobes Höhenraster (4 Einheiten) für die Platzierung der Bergsymbole
G = 4
gx, gy = NX // G, NY // G
grob = [round(max(HF[(j * G + G // 2) * NX + i * G + G // 2] for _ in (0,))) for j in range(gy) for i in range(gx)]
json.dump({'x0': X0, 'y0': Y0, 'schritt': SCHRITT * G, 'nx': gx, 'ny': gy, 'h': grob}, open(os.path.join(ZIEL, 'hoehe.json'), 'w'))
print('fertig', NX, NY, file=sys.stderr)
