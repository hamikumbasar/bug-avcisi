"""Bug Avcısı: İstanbul — Tünel (Karaköy, 1875) dünyasının üç bölümü. GEÇİCİ TASLAK.

Bölüm tasarımı yeniden yazılacak; bu dosya motorun yeni düzeneklerini geçerli (geçilebilir, testlerden geçen)
basit bölümlerde kullanır:
  2-1 Tersane Caddesi: palangalar (terazi kuralı, zincirli kanca), yük bug'ları ('a'), T1 tramvay binişi
  2-2 Tünel:           iki vagonlu füniküler (funi); ikincisinde makine sw sütununda durur (tarife → ağırlık)
  2-3 İstiklal:        Kilitlenme arenası (çukur ve palanga) bölümün ortasında; patrondan sonra duvar açılır (arenaMid)
"""
from elle import Canvas, arena, opening, stairs


# ---------------------------------------------------------------- 2-1
def bolum_2_1(room):
    W, Hm, FL = 196, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    opening(c, 'dusman')
    c.text(13, 8, 'CUC')
    c.row(5, range(13, 16), 'b')

    # ---- TANIT: palanga; sol kancaya basınca sağdaki kalkar, kalkan kancadan dükkânın üstüne
    c.obj('palanga', xa=26, xb=32, y=9, r=2.5)
    c.rect(37, 6, 44, 11, '=')
    c.row(5, range(38, 44), 'b')

    # ---- GELİŞTİR: çukurun üstünde iki palanga, kancadan kancaya
    c.rect(48, FL, 71, Hm - 1, '.')
    c.obj('palanga', xa=50, xb=55, y=9, r=2)
    c.obj('palanga', xa=61, xb=66, y=9, r=2)
    c.row(6, (51, 52, 56, 57, 62, 63, 67, 68), 'b')

    # ---- yük bug'ı: sırtındaki sandık kancayı iner; öbür kanca kalkar
    stairs(c, 76, 4, FL)
    c.row(7, range(80, 83), '-')
    c.obj('palanga', xa=83, xb=89, y=10, r=2)
    c.put(90, 9, 'a')
    c.rect(95, 4, 100, 4, '=')
    c.rect(95, 5, 95, 6, '='); c.rect(100, 5, 100, 6, '=')
    c.text(95, 7, '=CC==')
    c.put(100, 7, '=')
    c.put(97, 5, 'g'); c.put(98, 6, 'b')

    # ---- cadde: kayıt noktası, tramvay durağı
    c.put(106, FL - 1, 'Q')
    c.put(110, FL - 1, 'E')
    c.text(114, 8, 'CKC')
    c.put(117, FL - 1, 'a')
    c.row(2, range(121, 152), '-')
    c.put(119, 8, '='); c.put(120, 5, '=')
    c.row(1, range(124, 150, 3), 'b')
    c.put(141, 1, 'g')

    # ---- TERS KÖŞE: ters palanga; basılan kanca kalkar
    c.obj('palanga', xa=131, xb=125, y=9, r=3, inv=True)
    c.put(126, 8, 'e')
    c.rect(136, 4, 139, 11, '=')
    c.row(3, (137, 138), 'b')
    c.put(148, FL - 1, 'R')
    c.put(153, FL - 1, 'e')

    # ---- SINA
    c.put(158, FL - 1, 'Q')
    c.rect(162, FL, 172, Hm - 1, '.')
    c.obj('palanga', xa=164, xb=169, y=9, r=2)
    c.put(167, 4, 'g')
    stairs(c, 176, 5, FL)
    c.rect(181, 7, 181, 11, '=')
    c.put(188, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    rows = c.rows()
    rows = [r + room[y] for y, r in enumerate(rows)]
    return {'map': rows, 'room': W, 'vcam': [[0, 0, 0]], 'objs': c.objs, 'blok': 'demir'}


# ---------------------------------------------------------------- 2-2
def bolum_2_2():
    """Tünelin içi: tavanlı, 14 satır. İki füniküler; ikincisinde makine durur."""
    W, Hm, FL = 150, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 1, '=')
    c.rect(0, FL, W - 1, Hm - 1, '#')
    opening(c, 'tavan')

    # ---- TANIT: tarifeli füniküler çukurun üstünden ileri ve yukarı taşır
    c.rect(20, FL, 44, Hm - 1, '.')
    c.obj('funi', x0=18, y0=12, x1=46, y1=6, w=4, mode='tarife', per=6, wait=1.5)
    c.rect(47, 6, 54, 11, '=')
    c.put(32, 5, 'g')                            # altın 1: vagon geçerken, çukurun ortasında yukarıda
    c.row(4, range(48, 54), 'b')
    c.put(58, FL - 1, 'Q')
    c.put(61, FL - 1, 'e')

    # ---- TERS KÖŞE: makine durur (sw); vagonlar artık ağırlıkla oynar. merdiven de var, vagon kestirme
    c.obj('funi', x0=72, y0=11, x1=100, y1=5, w=4, mode='tarife', per=5, wait=1, sw=68)
    for k in range(6):                           # bakım yolu: basamak basamak yukarı
        c.rect(74 + k * 4, FL - 1 - k, 77 + k * 4, FL - 1, '=')
    c.rect(98, 6, 110, 11, '=')
    c.put(84, FL - 4, 'a')
    c.put(104, 3, 'g')                           # altın 2: üst peronda, tavanın altında

    # ---- hatıra parçasının köşesi, kayıt noktası
    c.put(114, FL - 1, 'Q')
    c.row(9, (118, 119), '-')
    c.row(6, range(121, 125), '-')
    c.put(123, 5, 'h')
    c.put(126, 3, 'g')                           # altın 3: köşenin üstünde
    c.put(130, FL - 1, 'e')
    stairs(c, 136, 4, FL)
    c.put(144, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'objs': c.objs, 'blok': 'demir'}


# ---------------------------------------------------------------- 2-3
def bolum_2_3():
    """Tünel Meydanı ve İstiklal: Kilitlenme arenası bölümün ortasında, ardından sakin bir cadde."""
    W, Hm, FL = 150, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    opening(c, 'sekiden')
    c.put(16, FL - 1, 'a')
    c.obj('palanga', xa=22, xb=28, y=10, r=2)
    c.rect(33, 7, 36, 11, '=')
    c.put(34, 4, 'g')                            # altın 1
    c.put(42, FL - 1, 'Q')

    # ---- Kilitlenme: çukurun iki yanında iki gövde; çukurun üstünde palanga
    ar = arena(c, 50, 'pit', width=20, pit=6, hoist=FL, goal=False)
    c.put(ar['L'] + 1, 5, 'g')                   # altın 2: arenanın sol üstünde, rafın üstünde
    c.rect(ar['L'], 8, ar['L'] + 2, 8, '-')

    # ---- İstiklal: patrondan sonra açılan duvarın ardında sakin cadde
    x = ar['R'] + 1
    c.put(x + 6, FL - 1, 'Q')
    c.put(x + 14, FL - 1, 'e')
    c.obj('palanga', xa=x + 20, xb=x + 26, y=10, r=2)
    c.put(x + 23, 4, 'g')                        # altın 3
    stairs(c, x + 34, 4, FL)
    c.rect(x + 38, 8, x + 38, 11, '=')
    c.put(x + 46, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    assert x + 46 < W - 1
    return {'map': c.rows(), 'objs': c.objs, 'blok': 'demir', 'arenaMid': True}


def build(sec, room=None):
    return [lambda: bolum_2_1(room), bolum_2_2, bolum_2_3][sec]()
