"""Bug Avcısı: İstanbul — elle tasarlanan bölümlerin ortak tuvali.

Her dünyanın bölümleri kendi dosyasında (maslak.py, karakoy.py, ...) bu tuvalle çizilir.
Tuval harita karakterlerini tutar; karanlık bölgeler (dark) ve harita dışı nesneler (objs:
terazi, palanga, funi, kepenk...) ayrıca listelenir ve levels.js'e bölümün alanları olarak yazılır.

Yardımcılar: door (cam duvar ve kapı), stairs (basamaklar), arena (farklı biçimlerde patron arenası),
opening (farklı bölüm açılışları). Bölüm bayrakları build()'in döndürdüğü sözlükte durur; bolumler.py
bunları levels.js'e taşır: links, dark, objs, blok, dim, tente, arenaMid.

Harita dışı nesnelerden Karaköy'ünkiler (c.obj ile):
  palanga  xa, xb, y, r, inv?, w?        terazi kuralıyla çalışan iki zincirli kanca (kefe genişliği w, varsayılan 3)
  funi     x0, y0, x1, y1, w, mode, per?, ph?, wait?, sw?, s0?, loadA?, loadB?
           tek halata bağlı iki vagon: A'nın tavanının ortası (x0,y0)→(x1,y1) doğrusunda s'de, B 1-s'de.
           mode 'tarife' (zamanla, per sn yol, wait sn bekleme) ya da 'agirlik' (ağır vagon iner, denkken durur).
           sw: oyuncu bu sütunu geçince tarife ağırlığa döner (makine durur, 'funistop' olayı)
Harita işareti 'a': yük bug'ı (sırtında rulman sandığı; kefede ve vagonda 1,5 ağırlık, üstüne basılınca ezilir).
"""


class Canvas:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.g = [['.'] * w for _ in range(h)]
        self.darks = []    # karanlık arka planlı bölgeler (tavan arası, taban altı): [x0, y0, x1, y1]
        self.objs = []     # harita dışı nesneler: {'k': 'terazi', ...}

    def put(self, x, y, ch):
        assert 0 <= x < self.w and 0 <= y < self.h, (x, y, ch)
        self.g[y][x] = ch

    def rect(self, x0, y0, x1, y1, ch):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                self.put(x, y, ch)

    def dark(self, x0, y0, x1, y1):
        self.rect(x0, y0, x1, y1, '.')
        self.darks.append([x0, y0, x1, y1])

    def row(self, y, xs, ch):
        for x in xs:
            self.put(x, y, ch)

    def text(self, x, y, s):
        for i, ch in enumerate(s):
            if ch != ' ':
                self.put(x + i, y, ch)

    def obj(self, k, **kw):
        self.objs.append(dict(k=k, **kw))

    def rows(self):
        return [''.join(r) for r in self.g]


def door(c, x, y0, y1, top, ch='D'):
    """cam duvar (tavandan kapının üstüne) ve kapı"""
    if top <= y0 - 1:
        c.rect(x, top, x, y0 - 1, 'I')
    c.rect(x, y0, x, y1, ch)


def stairs(c, x, n, base, ch='='):
    """sağa doğru yükselen n basamak (base: zeminin satırı)"""
    for i in range(n):
        c.rect(x + i, base - 1 - i, x + i, base - 1, ch)


# ---------------------------------------------------------------- patron arenaları
ARENA_SHAPES = ('flat', 'pit', 'steps', 'two-tier', 'pillars', 'classic')


def arena(c, a, shape='flat', width=18, top=0, pit=6, goal=True, spawn=None, hoist=None, FL=12):
    """Patron arenası kurar ve sınırlarını döndürür.

    Motorun kuralları (core.js: arenaWall, spawnBoss):
      * a sütunu arenanın girişidir ('A', zeminin bir üstünde). Oyuncu a + 3.5'i geçince arkasında a + 2'ye duvar iner.
      * Arenanın sağ duvarı A'nın sağındaki ilk TAM BOY katı sütundur (0..11. satırların hepsi katı). Burada a + width.
        Arenanın içinde (a + 3 .. a + width - 1) 0..11. satırları tümden dolu başka bir sütun olmamalı.
      * Patron 12. satırın zeminine doğar; arena haritanın üst 14 satırında olmalı. 'B' doğduğu sütun (zemin + 1 üstte).
      * Patronlar platformlara basmaz (yalnız katı karoda yürür); uçanlar her yüzeyin üstüne iner.
    width: 15..26 (A'dan sağ duvara). top: tavanın satır sayısı (iç mekân; 0 = açık hava, duvar yine tam boy).
    shape:
      'flat'     düz zemin
      'pit'      ortada pit genişliğinde çukur (Kilitlenme için: iki gövde iki yanda durur); hoist verilirse
                 çukurun üstüne bir palanga kurulur (kancalar çukurun iki yarısında, y = hoist)
      'steps'    iki duvarın dibinde birer, ortada iki basamak (patron basamaklarda da yürür)
      'two-tier' ortada zeminden 4 yukarıda uzun ince bir raf (uçanlara karşı yükselti)
      'pillars'  iki alçak katı sütun (2 karo); yürüyenler üstlerine zıplar
      'classic'  eski kalıp: a+6..8 ve a+13..15'te iki ince platform
    goal: True ise DEPLOY (G) arenanın içinde, duvarın iki solunda; False ise arenaMid için: G bölümün ilerisinde
      konmalı ve levels.js'te bölüme 'arenaMid': True yazılmalı (patrondan sonra sağ duvar açılır).
    spawn: patronun sütunu (varsayılan: arenanın 2/3'ü; çukurlu arenada çukurun sağı).
    Dönüş: {'A': a, 'R': sağ duvar, 'L': a + 3, 'B': (x, y), 'G': (x, y) ya da None, 'pit': (x0, x1) ya da None}
    """
    assert shape in ARENA_SHAPES, shape
    assert 15 <= width <= 26, width
    R = a + width
    assert R < c.w, (R, c.w)
    c.rect(a + 1, top, R - 1, FL - 1, '.')
    if top:
        c.rect(a, 0, R, top - 1, '=')
    c.rect(a, FL, R, c.h - 1, '#')
    c.rect(R, 0, R, FL - 1, '=')
    c.put(a, FL - 1, 'A')
    L = a + 3
    pit_x = None
    if shape == 'pit':
        p0 = (L + R) // 2 - pit // 2
        pit_x = (p0, p0 + pit - 1)
        c.rect(p0, FL, p0 + pit - 1, c.h - 1, '.')
        if hoist is not None:
            half = pit // 2
            c.obj('palanga', xa=p0, xb=p0 + half, y=hoist, r=1, w=half)
    elif shape == 'steps':
        c.put(L, FL - 1, '=')
        c.put(R - 1, FL - 1, '=')
        m = (L + R) // 2
        c.rect(m - 1, FL - 1, m, FL - 1, '=')
    elif shape == 'two-tier':
        c.row(FL - 4, range(L + 3, R - 3), '-')
    elif shape == 'pillars':
        for x in (L + (R - L) // 3, L + 2 * (R - L) // 3):
            c.rect(x, FL - 2, x, FL - 1, '=')
    elif shape == 'classic':
        c.row(FL - 4, range(a + 6, a + 9), '-')
        c.row(FL - 4, range(a + 13, a + 16), '-')
    if spawn is None:
        spawn = pit_x[1] + 3 if pit_x else L + 2 * (R - L) // 3
        if shape in ('steps', 'pillars') and c.g[FL - 1][spawn] != '.':
            spawn -= 1
    c.put(spawn, FL - 2, 'B')
    g = None
    if goal:
        g = (R - 3, FL - 1)
        c.put(*g, 'G')
    return {'A': a, 'R': R, 'L': L, 'B': (spawn, FL - 2), 'G': g, 'pit': pit_x}


# ---------------------------------------------------------------- açılışlar
OPENINGS = ('sokak', 'dusman', 'sekiden', 'cukurdan', 'tavan')


def opening(c, kind='sokak', FL=12, x0=0):
    """Bölümün ilk ~10 sütununu kurar, oyuncuyu ('P') koyar ve açılışın bittiği sütunu döndürür.

    Bütün bölümler (8, 8)'deki tek komut bloğuyla açılmasın diye birkaç farklı başlangıç:
      'sokak'    düşmansız düz zemin; manzara anı için boş bırakılır (süs nesnesini bölüm dosyası koyar)
      'dusman'   ilk ekranda karşıdan gelen bir bug; ezip başla
      'sekiden'  oyuncu yüksek bir sekide başlar (zeminden 3 yukarı), aşağı inilir
      'cukurdan' oyuncu alçak bir oyukta başlar, iki basamakla sokağa çıkar
      'tavan'    alçak tavanlı bir girişten (kapı altı, han kapısı) çıkılır: ilk 6 sütunda tavan zeminden 3 yukarıda
    Zemin (FL ve altı) daha önce çizilmiş olmalı.
    """
    assert kind in OPENINGS, kind
    if kind == 'sokak':
        c.put(x0 + 2, FL - 1, 'P')
        return x0 + 10
    if kind == 'dusman':
        c.put(x0 + 2, FL - 1, 'P')
        c.put(x0 + 11, FL - 1, 'e')
        return x0 + 13
    if kind == 'sekiden':
        c.rect(x0, FL - 3, x0 + 5, FL - 1, '=')
        c.put(x0 + 2, FL - 4, 'P')
        return x0 + 10
    if kind == 'cukurdan':
        c.rect(x0, FL, x0 + 5, FL, '.')
        c.rect(x0, FL + 1, x0 + 5, FL + 1, '#')
        c.put(x0 + 2, FL, 'P')
        return x0 + 10
    # tavan
    c.rect(x0, FL - 4, x0 + 5, FL - 4, '=')
    c.put(x0 + 2, FL - 1, 'P')
    return x0 + 10
