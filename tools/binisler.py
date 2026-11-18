"""Bug Avcısı: İstanbul — bonus binişlerinin odaları (88 × 14).

Her biniş kendi planına sahip: kendi yolu (çok noktalı, duraklı), kendi sahne öğeleri (props) ve kendi simit düzeni.
Plan bir oda satırı listesi döndürür ve rd'ye şunları yazar:
  rd['way']   [[x, y, bekleme_sn, hız_çarpanı], ...]  aracın sol üst köşesi (oda sütunu, tavan satırı); son nokta varış
  rd['props'] [{'k': tür, 'x': sütun, ...}]            rides.js'in odaya çizdiği sahne öğeleri
Odalar rastgelelik kullanmaz (aynı çıktı her çalıştırmada).

Harita karakterleri (bolumler.py'deki tabloyla aynı): # zemin, = sağlam, - ince platform, b çark, C kırılır, U güç bloğu,
K disket bloğu, Z çok çarklı, X gizli disket, T aracın başlangıcı, O çıkış.
"""
H, ROOM_W = 14, 88
A1, B0 = 9, 79          # A durağı son sütunu, B durağı ilk sütunu


class Room:
    def __init__(self, rd, w, under, ra, rb, ceil=None):
        self.rd, self.w, self.under, self.ra, self.rb = rd, w, under, ra, rb
        self.g = [['.'] * ROOM_W for _ in range(H)]
        self.top = 3 if under else 1
        if under:
            for x in range(ROOM_W):
                self.g[0][x] = self.g[1][x] = '='
            for y in range(H):
                self.g[y][0] = self.g[y][ROOM_W - 1] = '='
        for x in range(1 if under else 0, ROOM_W - 1 if under else ROOM_W):
            if x <= A1:
                for y in range(ra, H):
                    self.g[y][x] = '#'
            elif x >= B0:
                for y in range(rb, H):
                    self.g[y][x] = '#'
        self.g[ra - 1][A1 + 1] = 'T'
        self.g[rb - 1][ROOM_W - 3] = 'O'
        self.way = []
        self.props = []

    def put(self, x, y, ch):
        if 0 < x < ROOM_W - 1 and self.top <= y < H and self.g[y][x] == '.':
            self.g[y][x] = ch

    def row(self, y, x0, x1, ch='b', step=1):
        for x in range(x0, x1, step):
            self.put(x, y, ch)

    def trio(self, x, base, first=False):
        """alttan vurulan üç blok (ortası güç ya da disket), üstünde çark, altında beş çarklı sıra"""
        for i in range(3):
            self.put(x + 1 + i, base - 4, ('U' if first else 'K') if i == 1 else 'C')
        self.put(x + 2, base - 6, 'b')
        self.row(base - 2, x, x + 5)

    def arc(self, x, base, dys=(3, 4, 5, 5, 4, 3)):
        for i, dy in enumerate(dys):
            self.put(x + i, base - dy, 'b')

    def finish(self, way, props=()):
        self.rd['way'] = [list(p) for p in way]
        self.rd['props'] = [dict(p) for p in props]
        return [''.join(r) for r in self.g]


# ---------------------------------------------------------------- sokak ve yer altı düz yollar
def bulvar(rd):
    """1-1 Metrobüs (34): yoğun saat: yol ortada tıkanır (yavaşlar), sonra açılır; üst geçit kirişleri ve trafik"""
    w, R = rd['w'], 9
    r = Room(rd, w, False, R, R)
    r.trio(21, R, first=True)
    for x in (31, 51):
        r.arc(x, R)
    r.row(R - 3, 36, 52)                       # tıkanıklığın üstünde çark yağmuru
    r.trio(40, R)
    r.trio(61, R)
    r.put(82, R - 3, 'X')
    way = [[30, R, 0, 1.0], [44, R, 0, 0.42], [54, R, 0, 1.25], [B0 - w, R, 0, 1.0]]
    props = [{'k': 'jam', 'x': 33, 'n': 5}, {'k': 'gantry', 'x': 24}, {'k': 'gantry', 'x': 64}]
    return r.finish(way, props)


def ara_istasyon(rd):
    """3-1 Metro (M2): yolda bir ara istasyon (Osmanbey): tren durur, kapılar açılır; peron çarkları o sırada toplanır"""
    w, R = rd['w'], 9
    r = Room(rd, w, True, R, R)
    r.trio(19, R, first=True)
    r.row(R - 3, 30, 52)                       # istasyon üstünde uzun sıra
    r.row(R - 5, 34, 48, 'b', 2)
    r.trio(56, R)
    r.arc(66, R)
    r.put(82, R - 3, 'X')
    sx = 34
    way = [[sx, R, 2.6, 1.0], [B0 - w, R, 0, 1.0]]
    props = [{'k': 'station', 'x': sx - 5, 'x1': sx + w + 5, 'name': 'OSMANBEY'}]
    return r.finish(way, props)


def deniz_alti(rd):
    """4-1 Marmaray (B1): Boğaz'ın altında tüp: ortada ışıklar söner, yalnız farlar ve parlayan çarklar kalır"""
    w, R = rd['w'], 9
    r = Room(rd, w, True, R, R)
    r.trio(19, R, first=True)
    for x in (30, 40, 50):                     # karanlıkta ok biçimi çarklar
        r.put(x, R - 3, 'b'); r.put(x + 1, R - 4, 'b'); r.put(x + 2, R - 5, 'b'); r.put(x + 3, R - 4, 'b'); r.put(x + 4, R - 3, 'b')
    r.trio(57, R)
    r.put(82, R - 3, 'X')
    way = [[28, R, 0, 1.0], [34, R, 0, 1.35], [60, R, 0, 1.35], [B0 - w, R, 0, 1.0]]
    props = [{'k': 'deniz', 'x': 32, 'x1': 62}]
    return r.finish(way, props)


def isiklar(rd):
    """5-1 Minibüs (gece, Üsküdar → Ataşehir): iki trafik ışığında kırmızıda bekler; yeşil yanınca kalkar"""
    w, R = rd['w'], 10
    r = Room(rd, w, False, R, R)
    r.trio(19, R, first=True)
    r.arc(33, R, (4, 5, 6, 6, 5, 4)); r.arc(54, R, (4, 5, 6, 6, 5, 4))
    r.row(R - 2, 40, 48)
    r.trio(60, R)
    r.put(82, R - 3, 'X')
    s1, s2 = 28, 50
    way = [[s1, R, 2.8, 1.0], [s2, R, 2.8, 1.1], [B0 - w, R, 0, 1.0]]
    props = [{'k': 'light', 'x': s1 + w + 1, 'i': 0}, {'k': 'light', 'x': s2 + w + 1, 'i': 1}, {'k': 'cars', 'x': 44}]
    return r.finish(way, props)


def yokus_tram(rd):
    """6-1 Tramvay (T1, gece, Sirkeci → Sultanahmet): Divanyolu yokuşu: yavaş çıkar, Gülhane durağında bekler"""
    w, R = rd['w'], 9
    r = Room(rd, w, False, R, R)
    r.trio(19, R, first=True)
    for i in range(7):                         # yokuşu anlatan merdiven çark sırası
        r.put(30 + i * 2, R - 2 - (i + 1) // 2, 'b')
    r.row(R - 3, 40, 50)
    for i in range(7):
        r.put(52 + i * 2, R - 5 + (i + 1) // 2, 'b')
    r.trio(63, R)
    r.put(82, R - 3, 'X')
    sx = 38
    way = [[26, R, 0, 0.55], [sx, R, 2.4, 0.55], [B0 - w, R, 0, 1.0]]
    props = [{'k': 'tramstop', 'x': sx + w + 2, 'name': 'GÜLHANE'}]
    return r.finish(way, props)


def kirlar(rd):
    """9-1 Dolmuş (gece, Üsküdar → Şile): ıssız yol, hızlı; tepe ve vadilerde hız değişir; km tabelaları"""
    w, R = rd['w'], 10
    r = Room(rd, w, False, R, R)
    r.trio(19, R, first=True)
    for x in range(30, 66, 12):                # dalga gibi uzun çark yayları
        r.arc(x, R, (3, 5, 6, 6, 5, 3))
    r.trio(66, R)
    r.put(82, R - 3, 'X')
    way = [[28, R, 0, 1.25], [42, R, 0, 0.75], [54, R, 0, 1.3], [B0 - w, R, 0, 1.0]]
    props = [{'k': 'km', 'x': 26, 'name': 'ŞİLE 38'}, {'k': 'km', 'x': 56, 'name': 'ŞİLE 12'}]
    return r.finish(way, props)


def gecit(rd):
    """10-1 Minibüs (gece, Şile → Dudullu): hemzemin geçit: bariyer iner, yük treni geçer; minibüs bekler"""
    w, R = rd['w'], 10
    r = Room(rd, w, False, R, R)
    r.trio(19, R, first=True)
    r.arc(30, R)
    for i in range(6):                         # ray traversleri gibi zikzak
        r.put(46 + i * 2, R - 3 - (i % 2) * 2, 'b')
    r.trio(60, R)
    r.row(R - 2, 70, 76)
    r.put(82, R - 3, 'X')
    sx = 36
    way = [[sx, R, 4.2, 1.0], [B0 - w, R, 0, 1.2]]
    props = [{'k': 'cross', 'x': sx + w + 3, 'i': 0}]
    return r.finish(way, props)


def inis_taksi(rd):
    """11-1 Taksi (gece, Çamlıca → Kısıklı): virajlı iniş yolu, çok hızlı; radar çakar"""
    w, R = rd['w'], 11
    r = Room(rd, w, False, R, R)
    r.trio(19, R, first=True)
    for x in (31, 41):                         # viraj okları
        for i in range(4):
            r.put(x + i, R - 3 - (i if i < 2 else 3 - i), 'b')
    r.row(R - 2, 47, 63, 'b', 2)
    r.trio(64, R)
    r.put(82, R - 3, 'X')
    way = [[26, R, 0, 1.55], [58, R, 0, 1.55], [B0 - w, R, 0, 1.0]]
    props = [{'k': 'radar', 'x': 48}, {'k': 'chevron', 'x': 33}, {'k': 'chevron', 'x': 43}]
    return r.finish(way, props)


def duraklar(rd):
    """12-1 Minibüs (şafak, Kısıklı → Ümraniye): sabah yolcuları: iki durakta bekler, yolcular biner"""
    w, R = rd['w'], 10
    r = Room(rd, w, False, R, R)
    r.trio(19, R, first=True)
    s1, s2 = 30, 52
    for sx in (s1, s2):
        r.arc(sx + 1, R, (4, 5, 6, 6, 5, 4))
    r.row(R - 2, 40, 48)
    r.trio(62, R)
    r.put(82, R - 3, 'X')
    way = [[s1, R, 2.2, 1.0], [s2, R, 2.2, 1.0], [B0 - w, R, 0, 1.0]]
    props = [{'k': 'busstop', 'x': s1 + w + 1, 'i': 0}, {'k': 'busstop', 'x': s2 + w + 1, 'i': 1}]
    return r.finish(way, props)


def kampus(rd):
    """13-1 Ring servisi (öğle, Ayazağa → Teknokent): kampüsün elektrikli servisi. Güvenlik bariyerinde kart okutur,
    bariyer kalkınca kampüs yolunda hızlanır; şarj istasyonunun önünden geçer"""
    w, R = rd['w'], 10
    r = Room(rd, w, False, R, R)
    r.trio(17, R, first=True)
    s1 = 34
    r.row(R - 5, s1 + 2, s1 + 9)               # bariyerin üstünde bekleyen çark sırası
    r.arc(47, R, (3, 5, 6, 6, 5, 3))
    r.trio(58, R)
    r.row(R - 2, 66, 76, 'b', 2)
    r.put(83, R - 4, 'X')
    way = [[s1, R, 1.6, 1.0], [B0 - w, R, 0, 1.2]]
    props = [{'k': 'bariyer', 'x': s1 + w + 2, 'i': 0}, {'k': 'sarj', 'x': 64}]
    return r.finish(way, props)


def apron(rd):
    """14-1 Apron otobüsü (gün batımı, kapı 204 → uçak): yolcuları kapıdan uçağa taşır. Yolda taksi yapan uçağın
    önünden geçmez: yer görevlisi ışıklı çubuklarıyla durdurur, uçak geçince el sallar, otobüs yoluna devam eder"""
    w, R = rd['w'], 9
    r = Room(rd, w, False, R, R)
    r.trio(18, R, first=True)
    s1 = 34
    r.row(R - 2, 26, 33)                       # bekleme çizgisine kadar çark sırası
    r.arc(47, R, (3, 4, 6, 6, 4, 3))
    r.trio(58, R)
    r.row(R - 5, 66, 77, 'b', 2)
    r.put(83, R - 3, 'X')
    way = [[s1, R, 2.6, 1.0], [B0 - w, R, 0, 1.1]]
    props = [{'k': 'marshal', 'x': s1 + w + 3, 'i': 0}, {'k': 'taksi', 'x': s1 + w + 8, 'i': 0}]
    return r.finish(way, props)


# ---------------------------------------------------------------- yukarı çıkışlar
def tunel(rd):
    """2-1 Füniküler (Tünel, Karaköy → Beyoğlu): dik tünelde 6 satır yukarı; ortada karşıdan inen vagon"""
    w, RA, RB = rd['w'], 11, 5
    r = Room(rd, w, True, RA, RB)
    ex = B0 - w
    def roof(cx):                              # vagon merkezi cx iken tavan satırı
        k = min(1, max(0, (cx - w / 2 - 10) / (ex - 10)))
        return RA + (RB - RA) * k
    r.trio(20, round(roof(23)), first=True)
    for i in range(7):
        r.put(30 + i * 5, round(roof(33 + i * 5)) - 3, 'b')
    r.trio(54, round(roof(57)))
    r.put(82, RB - 3, 'X')
    way = [[ex, RB, 0, 1.0]]
    props = [{'k': 'karsi', 'x': 10, 'x1': ex}]
    return r.finish(way, props)


def teleferik(rd):
    """7-1 Teleferik (Eyüp → Pierre Loti): kabin halata asılı yukarı çıkar; direklerden geçerken yavaşlar ve sallanır"""
    w, RA, RB = rd['w'], 11, 5
    r = Room(rd, w, False, RA, RB)
    ex = B0 - w
    def roof(cx):
        k = min(1, max(0, (cx - w / 2 - 10) / (ex - 10)))
        return RA + (RB - RA) * k
    r.trio(19, round(roof(22)), first=True)
    for i in range(6):
        r.put(28 + i * 8, round(roof(31 + i * 8)) - 4, 'b')
    r.trio(58, round(roof(61)))
    r.put(82, RB - 3, 'X')
    way = [[ex, RB, 0, 1.0]]
    props = [{'k': 'pylon', 'x': 34}, {'k': 'pylon', 'x': 56}]
    return r.finish(way, props)


def asansor(rd):
    """12-2 Cam asansör (Yeni Plazalar): kabinin tavanına çık; 2. katta durur (seki çarkları), tepede teras"""
    w = rd['w']
    ra, mid, rb = 11, 8, 5
    r = Room(rd, w, False, ra, rb)
    r.g = [['.'] * ROOM_W for _ in range(H)]
    r.g[ra - 1][A1 + 1] = 'T'
    for x in range(0, A1 + 1):                 # zemin kat lobisi
        for y in range(ra, H):
            r.g[y][x] = '#'
    for x in range(16, 25):                    # teras (kabin tepede buraya hizalanır)
        r.g[rb][x] = r.g[rb + 1][x] = '#'
    for x in range(16, 23):                    # 2. kat sekisi (ince): kabin burada da durur
        r.g[mid][x] = '-'
    for y in range(H):                         # terasın ucunda cam korkuluk duvarı
        r.g[y][25] = r.g[y][26] = '='
    r.g[rb - 1][22] = 'O'
    r.put(5, 7, 'U'); r.row(9, 2, 9, 'b', 2)   # lobide güç bloğu
    r.row(mid - 2, 17, 22)                     # 2. kat seki çarkları
    r.row(rb - 2, 17, 24, 'b', 2)              # teras çarkları
    r.put(19, 1, 'K')                          # teras üstü disket bloğu
    r.put(23, rb - 4, 'X')                     # gizli disket: terasın ucunda
    way = [[10, mid, 1.8, 0.9], [10, rb, 0, 0.9]]
    props = [{'k': 'shaft', 'x': 9.5, 'x1': 16, 'floors': [ra, mid, rb]}]
    return r.finish(way, props)


PLANS = {
    'bulvar': bulvar, 'ara_istasyon': ara_istasyon, 'deniz_alti': deniz_alti, 'isiklar': isiklar,
    'yokus_tram': yokus_tram, 'kirlar': kirlar, 'gecit': gecit, 'inis_taksi': inis_taksi, 'duraklar': duraklar,
    'kampus': kampus, 'apron': apron,
    'tunel': tunel, 'teleferik': teleferik, 'asansor': asansor,
}
