#!/usr/bin/env python3
"""Schneidet eine Aufnahme (Wörter mit Pausen dazwischen) in einzelne Wörter, entfernt Rauschen,
gleicht die Lautstärke an und speichert jedes Wort als kleine .m4a-Datei in public/audio/.

Aufruf:
  python3 scripts/audio_schneiden.py AUFNAHME.m4a wort-id-1 wort-id-2 ...
Die Wort-IDs in der Reihenfolge der Sprechliste. Bricht ab, wenn die Anzahl der gefundenen
Wörter nicht passt (dann ohne Änderungen). Nur macOS-Bordmittel (afconvert), kein numpy.
Ist ein Wort falsch abgegrenzt (z. B. Geräusch direkt danach), kann man den Sprachteil von Hand
setzen: wort-id@3.50-4.12 (Sekunden in der Aufnahme).
"""
import array
import cmath
import math
import os
import struct
import subprocess
import sys
import tempfile

HOP = 480  # 10 ms bei 48 kHz
SR = 48000
ZIEL_RMS_DB = -19.0
ZIEL_SPITZE_DB = -1.5
VOR_MS, NACH_MS = 150, 260


def lesen(pfad):
    d = open(pfad, 'rb').read()
    i = 12
    while i < len(d):
        cid = d[i:i + 4]
        size = struct.unpack('<I', d[i + 4:i + 8])[0]
        if cid == b'data':
            a = array.array('h')
            a.frombytes(d[i + 8:i + 8 + size])
            return [x / 32768 for x in a]
        i += 8 + size + (size & 1)
    raise SystemExit('Keine Audiodaten gefunden')


def schreiben(pfad, x):
    a = array.array('h', (max(-32767, min(32767, int(round(v * 32767)))) for v in x))
    daten = a.tobytes()
    kopf = b'RIFF' + struct.pack('<I', 36 + len(daten)) + b'WAVEfmt ' + struct.pack(
        '<IHHIIHH', 16, 1, 1, SR, SR * 2, 2, 16) + b'data' + struct.pack('<I', len(daten))
    open(pfad, 'wb').write(kopf + daten)


def db(rms):
    return 20 * math.log10(rms + 1e-9)


def huelle(x):
    return [db(math.sqrt(sum(v * v for v in x[i:i + HOP]) / HOP)) for i in range(0, len(x) - HOP, HOP)]


def finde_woerter(h, anzahl):
    """Sucht Schwelle und Mindestpause so, dass genau `anzahl` Wörter herauskommen."""
    rausch = sorted(h)[len(h) // 10]
    for plus in (8, 10, 6, 12, 5):
        for luecke in (25, 30, 35, 20, 40, 50):
            thr = rausch + plus
            roh, s = [], None
            for i, d in enumerate(h):
                if d > thr and s is None:
                    s = i
                if d <= thr and s is not None:
                    roh.append([s, i])
                    s = None
            if s is not None:
                roh.append([s, len(h)])
            roh = [r for r in roh if r[1] - r[0] >= 4]
            if not roh:
                continue
            seg = [roh[0][:]]
            for r in roh[1:]:
                if r[0] - seg[-1][1] < luecke:
                    seg[-1][1] = r[1]
                else:
                    seg.append(r[:])
            seg = [w for w in seg if w[1] - w[0] >= 15]
            if len(seg) == anzahl:
                return seg, thr
    return None, None


def fft(x):
    n = len(x)
    if n == 1:
        return x
    g, u = fft(x[0::2]), fft(x[1::2])
    t = [cmath.exp(-2j * math.pi * k / n) * u[k] for k in range(n // 2)]
    return [g[k] + t[k] for k in range(n // 2)] + [g[k] - t[k] for k in range(n // 2)]


def ifft(X):
    n = len(X)
    return [v.conjugate() / n for v in fft([v.conjugate() for v in X])]


N = 1024
FENSTER = [math.sqrt(0.5 - 0.5 * math.cos(2 * math.pi * i / N)) for i in range(N)]


def spektren(x):
    for start in range(0, len(x) - N, N // 2):
        yield start, fft([complex(x[start + i] * FENSTER[i]) for i in range(N)])


def rauschprofil(x, stille):
    """Mittleres Betragsspektrum aus den Pausen."""
    summe, n = [0.0] * N, 0
    for a, b in stille:
        for start, X in spektren(x[a:b]):
            for k in range(N):
                summe[k] += abs(X[k])
            n += 1
    return [s / max(1, n) for s in summe]


def entrauschen(x, profil):
    """Spektrale Subtraktion mit Untergrenze und zeitlicher Glättung (gegen „Zwitschern“)."""
    aus = [0.0] * (len(x) + N)
    vorher = [1.0] * N
    for start, X in spektren(x + [0.0] * N):
        neu = []
        for k in range(N):
            m = abs(X[k]) + 1e-9
            g = max(0.12, 1 - 1.6 * profil[k] / m)
            g = 0.55 * vorher[k] + 0.45 * g
            neu.append(g)
        vorher = neu
        y = ifft([X[k] * neu[k] for k in range(N)])
        for i in range(N):
            aus[start + i] += y[i].real * FENSTER[i]
    return aus[:len(x)]


def hochpass(x, f=80.0):
    w0 = 2 * math.pi * f / SR
    al = math.sin(w0) / (2 * 0.707)
    b0, b1, b2 = (1 + math.cos(w0)) / 2, -(1 + math.cos(w0)), (1 + math.cos(w0)) / 2
    a0, a1, a2 = 1 + al, -2 * math.cos(w0), 1 - al
    y, x1, x2, y1, y2 = [], 0.0, 0.0, 0.0, 0.0
    for v in x:
        o = (b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
        x2, x1, y2, y1 = x1, v, y1, o
        y.append(o)
    return y


def main():
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    quelle, ids = sys.argv[1], sys.argv[2:]
    hand = {}
    for i, wid in enumerate(ids):
        if '@' in wid:
            wid, bereich = wid.split('@')
            von, bis = (float(t) for t in bereich.split('-'))
            hand[i] = (round(von * 100), round(bis * 100))
            ids[i] = wid
    ziel = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'audio')
    os.makedirs(ziel, exist_ok=True)
    tmp = tempfile.mkdtemp()
    wav = os.path.join(tmp, 'roh.wav')
    subprocess.run(['afconvert', '-f', 'WAVE', '-d', 'LEI16@48000', '-c', '1', quelle, wav], check=True)
    x = hochpass(lesen(wav))
    h = huelle(x)
    seg, thr = finde_woerter(h, len(ids))
    if not seg:
        raise SystemExit(f'Konnte nicht genau {len(ids)} Wörter finden – bitte Aufnahme prüfen.')
    for i, (a, b) in hand.items():
        seg[i] = (a, b)

    # Pausen (deutlich unter der Schwelle, nicht am Wortrand) für das Rauschprofil
    stille, s = [], None
    for i, d in enumerate(h):
        leise = d < thr - 3
        if leise and s is None:
            s = i
        if not leise and s is not None:
            if i - s >= 15:
                stille.append(((s + 3) * HOP, (i - 3) * HOP))
            s = None
    profil = rauschprofil(x, stille)
    rausch_vorher = sorted(h)[len(h) // 10]

    vor, nach = VOR_MS * SR // 1000, NACH_MS * SR // 1000
    for n, ((a, b), wid) in enumerate(zip(seg, ids)):
        start, ende = a * HOP - vor, b * HOP + nach
        if n > 0:
            start = max(start, (seg[n - 1][1] * HOP + a * HOP) // 2)
        if n < len(seg) - 1:
            ende = min(ende, (b * HOP + seg[n + 1][0] * HOP) // 2)
        stueck = entrauschen(x[max(0, start):min(len(x), ende)], profil)


        # Lautstärke: Sprachteil auf Ziel-RMS, Spitzen begrenzen
        start = max(0, start)
        sprache = stueck[a * HOP - start:b * HOP - start]
        rms = math.sqrt(sum(v * v for v in sprache) / max(1, len(sprache)))
        spitze = max(abs(v) for v in stueck)
        faktor = min(10 ** ((ZIEL_RMS_DB - db(rms)) / 20), 10 ** (ZIEL_SPITZE_DB / 20) / spitze)
        stueck = [v * faktor for v in stueck]
        ein, aus = int(0.02 * SR), int(0.06 * SR)
        for i in range(ein):
            stueck[i] *= i / ein
        for i in range(aus):
            stueck[-1 - i] *= i / aus

        tw = os.path.join(tmp, f'{wid}.wav')
        schreiben(tw, stueck)
        ausgabe = os.path.join(ziel, f'{wid}.m4a')
        subprocess.run(['afconvert', '-f', 'm4af', '-d', 'aac', '-b', '64000', tw, ausgabe], check=True)
        rand = huelle(stueck[:int(0.08 * SR)] + stueck[-int(0.08 * SR):])
        print(f'{wid:16s} {a / 100:5.2f}–{b / 100:5.2f}s  {len(stueck) / SR:4.2f}s  '
              f'Verstärkung {db(faktor):+5.1f} dB  Rand {max(rand):6.1f} dB  {os.path.getsize(ausgabe) // 1024} KB')
    print(f'Grundrauschen der Aufnahme: {rausch_vorher:.1f} dB')


if __name__ == '__main__':
    main()
