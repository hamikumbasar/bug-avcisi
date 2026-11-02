"""Bug Avcısı: İstanbul — Dudullu sanayisinin elle tasarlanmış üç bölümü (gece vardiyası, şafaktan önce).

  10-1 İMES:    tek uzun fikir: bölüm baştan sona bir üretim hattı. Yürüyen bantlar (üstündekini taşır: oyuncu, bug, koli),
                bandın ucundan düşen koliler yığılır, basamak olur; hat ilerledikçe zorlaşır. Ortada düşmansız CNC salonu.
  10-2 DES:     palindrom, dikey: depo rafları. Gidişte hidrolik kaldırma tablalarına (pres) binip raf raf yukarı çıkılır;
                tepedeki ara katta hatıra parçası; dönüşte aynı presler bu kez tepende, raf raf aşağı inilir
  10-3 Kadosan: atölye sırası: tornacının talaş bandı, kalıpçının şahmerdanı (yerdekileri sıçratır, vurduğu an zıplayan
                çok yükseğe uçar; virüsleri devirir), motorcunun palangaları (yükseğe düşülen kanca öbüründekini fırlatır),
                kabloların arasından Spagetti Kod
İmza düşman: virüs (üstüne basılmaz; pres ezer, şahmerdan devirir, palanga fırlatır).
"""
from elle import Canvas, arena, opening, stairs


def stairs_down(c, x, n, top, base, ch='='):
    for i in range(n):
        c.rect(x + i, top + 1 + i, x + i, base - 1, ch)


# ---------------------------------------------------------------- 10-1
def bolum_10_1(room):
    """İMES. Tek uzun fikir: üretim hattı. 14 satır, 236 sütun; minibüs durağı CNC salonunun çıkışında."""
    W, Hm, FL = 236, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    gap = lambda x0, x1: c.rect(x0, FL, x1, Hm - 1, '.')
    bant = lambda x0, x1, y, v: c.obj('bant', x0=x0, x1=x1, y=y, v=v)
    koli = lambda x, y, **kw: c.obj('koli', x=x, y=y, **kw)

    # ---- açılış: vardiya kapısı. hattın ilk bandı ayağının altında başlar, seni salona taşır (düşmansız)
    # an: vardiya kapısı, kart basma saati @ 3,9
    c.put(2, FL - 1, 'P')
    bant(5, 18, FL, 2)
    c.row(9, range(8, 18, 3), 'b')

    # ---- hat 1 (tanıt): bandın ucunda koliler yığılır; yığından rafa çık
    bant(22, 31, FL, 3)
    koli(22, 11, every=1.4, max=3)
    c.rect(33, 6, 38, FL - 1, '=')
    c.row(5, range(34, 38), 'b')
    stairs_down(c, 39, 4, 7, FL)

    # ---- hat 2: geri akan bant karşıdan bug getirir; üstte iki raf, altın 1 en üstte
    bant(45, 60, FL, -3)
    c.put(58, FL - 1, 'e')
    c.row(9, range(48, 52), '-')
    c.row(6, range(53, 56), '-')
    c.put(54, 2, 'g')                            # altın 1: geri akan bandın üstündeki rafta
    c.row(8, (49, 50, 54), 'b')

    # ---- hat 3: çukurun üstünde bantlar; koliler bantta yürüyen basamak
    gap(64, 92)
    bant(65, 70, 10, 2.5)
    bant(74, 79, 10, -2)
    bant(83, 89, 10, 3)
    koli(65, 9, every=2.4)
    c.row(7, range(66, 89, 3), 'b')

    # ---- sakin ara: CNC salonu (düşman yok); çay bloğu, kayıt noktası, minibüs durağı
    # an: CNC tezgâhı başında gece vardiyasının tornacısı @ 104,11
    c.put(98, FL - 1, 'Q')
    c.put(101, 8, 'U')
    c.text(105, 8, 'KZ')
    c.put(110, FL - 1, 'E')

    # ---- hat 4 (gizli, düzenekten): ters akan bant kolileri geri getirir; yığılınca üstteki kanala çıkılır (altın 2)
    bant(122, 128, FL, -2)
    koli(128, 11, every=1.2, max=3)
    c.rect(115, 6, 119, 6, '=')
    c.put(117, 4, 'g')                           # altın 2: koli yığınından çıkılan havalandırma kanalının üstünde
    c.row(5, (116, 118), 'b')

    # ---- hat 5 (sına): kahve bloğu; çukurun üstünde bantlarda virüsler (basılmaz), ortada bir ada
    c.put(134, 8, 'S')
    gap(140, 182)
    bant(141, 147, 10, 3)
    c.put(146, 9, 'v')
    c.rect(150, 9, 153, Hm - 1, '=')
    c.put(151, 8, 'Q')
    bant(157, 163, 8, -2.5)
    c.put(159, 7, 'v')
    bant(167, 173, 10, 3.5)
    koli(167, 9, every=2)
    bant(177, 180, 8, 2)
    c.put(170, 4, 'g')                           # altın 3: virüslü bantların üstünde
    c.row(5, range(142, 180, 4), 'b')
    c.put(188, FL - 1, 'R')

    # ---- bitiş: son bant seni yükleme rampasına taşır; DEPLOY rampanın üstünde
    bant(196, 206, FL, 3)
    c.rect(209, 9, W - 2, FL - 1, '=')
    c.row(7, range(212, 220, 2), 'b')
    c.put(217, 8, 'e')
    c.put(224, 8, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    rows = [r + room[y] for y, r in enumerate(c.rows())]
    return {'map': rows, 'room': W, 'objs': c.objs, 'blok': 'beton'}


# ---------------------------------------------------------------- 10-2
def bolum_10_2():
    """DES. Palindrom, dikey: 24 satır. Zemin 22, raf katları 16 ve 10, tepedeki ara kat 5.
    Gidişte kaldırma tablalarına binilir, dönüşte aynı tablalar tepende iner. Ortada ara kat ve hatıra."""
    W, Hm, FL = 170, 24, 22
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 0, '=')
    c.rect(0, FL, W - 1, Hm - 1, '#')
    pres = lambda x, top, bot, **kw: c.obj('pres', x=x, top=top, bot=bot, **kw)
    T1, T2, T3 = 16, 10, 5

    # ---- açılış: yükleme kapısı; tanıt: pres altından geç, önündeki virüsü ezer
    c.put(2, FL - 1, 'P')
    pres(10, 14, FL - 1, per=3.4)
    c.put(17, FL - 1, 'v')
    # gizli (düzenekten): presin kafasına bin, kalkınca kapının üstündeki palet rafına geç (altın 2)
    c.rect(3, 14, 7, 14, '=')
    c.put(4, 12, 'g')                            # altın 2
    c.row(13, (5, 6), 'b')

    # ---- gidiş: kaldırma tablası A, birinci raf
    pres(20, T1 - 1, FL - 1, per=4.4, ph=0.3)
    c.rect(22, T1, 46, T1, '=')
    c.put(28, T1 - 1, 'Q')
    c.put(36, T1 - 1, 'e')
    c.row(T1 - 3, range(30, 42, 3), 'b')

    # ---- kaldırma tablası B, ikinci raf: ortası boş (altın 1 boşluğun üstünde), virüs
    pres(44, T2 - 1, T1 - 1, per=4.6)
    c.rect(46, T2, 53, T2, '=')
    c.rect(58, T2, 69, T2, '=')
    c.put(55, 6, 'g')                            # altın 1: rafın boşluğunun üstünde
    c.put(64, T2 - 1, 'v')
    c.row(T2 - 3, (48, 50, 60, 62), 'b')

    # ---- kaldırma tablası C, ara kat: tavandan inen presler, ortada tornacının tezgâhı ve hatıra parçası
    pres(67, T3 - 1, T2 - 1, per=5)
    c.rect(69, T3, 100, T3, '=')
    c.rect(84, T3 + 1, 85, FL - 1, '=')          # ortadaki duvar: zemin iki yarıya ayrılır
    pres(75, 1, T3 - 1, per=3)
    c.put(80, T3 - 1, 'Q')
    # an: ara katta tornacının tezgâhı; tezgâhta talaş @ 85,3
    c.rect(84, T3 - 1, 86, T3 - 1, '=')
    c.put(85, T3 - 2, 'h')
    pres(93, 1, T3 - 1, per=3, ph=0.5)
    c.row(T3 - 2, (72, 78, 90, 96), 'b')

    # ---- dönüş: aynı tablalar bu kez tepende iner; raf raf aşağı
    pres(101, T3 - 2, T2 - 1, per=4)
    c.rect(100, T2, 111, T2, '=')
    c.rect(116, T2, 123, T2, '=')
    c.put(105, T2 - 1, 'v')
    c.row(T2 - 3, (106, 108, 118, 120), 'b')
    pres(123, T2 - 1, T1 - 1, per=4.2, ph=0.4)
    c.rect(121, T1, 147, T1, '=')
    c.row(FL - 1, range(86, 147), '^')           # raf altında kopuk kablolar (dönüşte rafsız iniş yok)
    for x in (127, 135, 143):                    # rafın ayakları
        c.rect(x, T1 + 1, x, FL - 1, '=')
    c.put(134, T1 - 1, 'e')
    c.put(140, T1 - 1, 'Q')
    c.row(T1 - 3, range(128, 140, 3), 'b')
    pres(148, T1 - 1, FL - 1, per=4.4)

    # ---- bitiş: girişin aynası; presin kafasıyla rafa (altın 3), DEPLOY kapının önünde
    pres(157, 14, FL - 1, per=3.4, ph=0.5)
    c.put(152, FL - 1, 'v')
    c.rect(160, 14, 164, 14, '=')
    c.put(163, 12, 'g')                          # altın 3
    c.put(167, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'vcam': [[0, 0, Hm - 14, 9]], 'objs': c.objs, 'blok': 'beton'}


# ---------------------------------------------------------------- 10-3
def bolum_10_3():
    """Kadosan: bir atölye sırası. Tornacı (talaş bandı), kalıpçı (şahmerdan), motorcu (palangalar ve muayene kanalı),
    kablocular (dolaşık kablolar); en sonda makinelerin arasında Spagetti Kod."""
    W, Hm, FL = 238, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    gap = lambda x0, x1: c.rect(x0, FL, x1, Hm - 1, '.')
    pres = lambda x, **kw: c.obj('pres', x=x, w=2, top=kw.pop('top', 4), bot=FL - 1, **kw)
    palanga = lambda xa, xb, y, **kw: c.obj('palanga', xa=xa, xb=xb, y=y, **kw)

    # ---- açılış: yarı açık kepengin altından atölye sırasına çık
    x = opening(c, 'tavan')

    # ---- tornacı: talaş bandı; çalışan tezgâhın önünden geçerken bandın ucunda koliler (talaş kasaları) yığılır
    # an: tornacı dükkânı, tezgâhta dönen iş parçası @ 16,9
    c.obj('bant', x0=x + 4, x1=x + 12, y=FL, v=2.5)
    c.obj('koli', x=x + 4, y=FL - 1, every=1.6, max=2)
    c.rect(x + 14, 8, x + 17, FL - 1, '=')
    c.put(x + 15, 7, 'e')
    c.row(5, range(x + 14, x + 18), 'b')
    c.text(x + 22, 8, 'CKC')
    c.put(x + 28, FL - 1, 'e')

    # ---- kalıpçı (tanıt): şahmerdan; yanında dururken sıçratır, vurduğu an zıplarsan duvarın tepesine uçarsın
    # an: kalıpçı dükkânı, raflarda kalıplar @ 52,6
    c.put(40, FL - 1, 'Q')
    pres(52, top=4, per=3.2, shock=5)
    c.rect(56, 4, 61, FL - 1, '=')
    c.row(3, range(57, 61, 2), 'b')
    c.put(59, 0, 'g')                            # altın 1: duvarın tepesinde, yüksek sıçrayışla
    stairs_down(c, 62, 7, 4, FL)

    # ---- kalıpçı (ters köşe): virüs sürüsü; basılmazlar ama şahmerdan vurunca hepsi devrilir
    pres(78, top=4, per=2.8, shock=8)
    for xx in (73, 75, 82, 85):
        c.put(xx, FL - 1, 'v')
    c.row(8, range(72, 88, 3), 'b')

    # ---- motorcu (geliştir): muayene kanalının üstünde motor palangaları; kancadan kancaya
    # an: motorcu, palangada asılı bir motor bloğu @ 100,6
    gap(94, 118)
    palanga(95, 101, 9, r=2)
    palanga(107, 113, 9, r=2)
    c.row(6, (96, 97, 102, 103, 108, 109, 114, 115), 'b')

    # ---- motorcu (ters köşe): rafın tepesinden kancaya düş; öbür kancadaki virüs fırlar (sapan)
    stairs(c, 119, 4, FL)
    c.rect(123, 5, 126, FL - 1, '=')
    c.row(4, range(123, 127), 'b')
    gap(127, 138)
    palanga(128, 134, 9, r=2)
    c.put(135, 7, 'v')
    c.rect(139, 8, 143, FL - 1, '=')
    c.put(135, 3, 'g')                           # altın 2: virüsün kancasının üstünde; kancadan kancaya sekerken
    stairs_down(c, 144, 4, 7, FL)

    # ---- kablocular (sına): yerde kopuk kablolar, şahmerdan, palanga
    c.put(149, FL - 1, 'Q')
    c.row(FL - 1, range(157, 165), '^')
    pres(154, top=4, per=3, shock=6)
    c.rect(165, 6, 168, FL - 1, '=')
    gap(169, 179)
    palanga(170, 176, 8, r=2)
    c.put(172, 3, 'g')                           # altın 3: kablocu dükkânının önünde, palanganın üstünde

    # ---- Spagetti Kod: makinelerin arasındaki atölye; iki alçak tezgâh (sütun). Patron yenilince atölyenin arka
    # kapısı açılır (arenaMid): şafakta sokak, vardiya değişir
    ar = arena(c, 182, 'pillars', width=24, goal=False)
    x = ar['R'] + 1
    # an: şafakta vardiya değişimi: gece dükkânlarının kepengi iner, sabahçılarınki kalkar @ 214,8
    c.put(x + 5, FL - 1, 'Q')
    c.row(9, range(x + 9, x + 15, 2), 'b')
    c.put(x + 23, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    assert x + 23 < W - 2
    return {'map': c.rows(), 'objs': c.objs, 'blok': 'beton', 'arenaMid': True}


def build(sec, room=None):
    return [lambda: bolum_10_1(room), bolum_10_2, bolum_10_3][sec]()
