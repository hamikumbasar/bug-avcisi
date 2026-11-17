"""Bug Avcısı: İstanbul — Çamlıca'nın elle tasarlanmış üç bölümü (şafaktan önce, kule).

  11-1 Tepe Yolu:   tepeye tırmanan yol (dikey: iki büyük set); cam teraslar neredeyse görünmez, üstünden sis geçerken
                    çiy tutup belirir. Gizli: sis ancak arada bir uğrar, yolun üstündeki cam iskele o zaman görünür
  11-2 Asansör:     tek kule (dikey, kısa ve yüksek): kulenin cam boşluğunda dolap asansörlerle kat kat yukarı;
                    ortadaki katta yayın teknisyeninin odası ve hatıra parçası; inen sütundaki kabin gizli bir nişe uğrar
  11-3 Yayın Odası: vericilerden yayılan dalga halkaları değeni dışarı doğru fırlatır, spam zarflarını düşürür; Mavi Ekran
İmza düşman: spam zarfı (yayının gürültüsü); yayın dalgası onları da düşürür.
"""
from elle import Canvas, arena


def stairs_down(c, x, n, top, base, ch='='):
    for i in range(n):
        c.rect(x + i, top + 1 + i, x + i, base - 1, ch)


# ---------------------------------------------------------------- 11-1
def bolum_11_1(room):
    """Tepe Yolu. 22 satır: yol 20. satırdan başlar, iki büyük setle 14'e ve 8'e çıkar (Kule'nin dibi).
    Setler arasındaki uçurumlar haritanın dibine iner. Taksi durağı orta sette."""
    W, Hm = 226, 22
    c = Canvas(W, Hm)
    ground = lambda x0, x1, s: c.rect(x0, s, x1, Hm - 1, '#')
    cam = lambda x0, x1, y: c.obj('cam', x0=x0, x1=x1, y=y)
    sis = lambda x0, x1, **kw: c.obj('sis', x0=x0, x1=x1, y1=Hm, **kw)
    A, B, C = 20, 14, 8                          # üç setin yol satırı

    # ---- açılış: tepenin eteğinde, fıstık çamlarının altında; düşmansız
    # an: yolda turuncu tepe lambalı belediye aracı geçer @ 8,16
    ground(0, 13, A)
    c.put(2, A - 1, 'P')
    c.row(A - 3, range(6, 12, 2), 'b')

    # ---- TANIT: uçurumun üstünde cam köprü; görünmez ama sağlam. sis geçince belirir
    cam(14, 26, A)
    sis(10, 30, w=10, per=7)
    c.row(A - 3, range(16, 26, 3), 'b')
    ground(27, 45, A)
    c.put(38, A - 6, 's')

    # ---- GELİŞTİR: birinci set; havada cam basamaklarla yukarı (altın 1 en yüksek camın üstünde)
    cam(47, 48, A - 2); cam(51, 52, A - 4); cam(55, 56, A - 6)
    sis(40, 62, w=12, per=8, ph=0.3)
    for x, y in ((47, A - 4), (51, A - 6), (55, A - 8)):
        c.put(x, y, 'b')
    c.put(52, A - 10, 'g')                       # altın 1
    ground(58, 134, B)

    # ---- orta set: sakin ara (düşmansız), kayıt noktası, çay bloğu, taksi durağı
    c.put(63, B - 1, 'Q')
    c.put(69, B - 4, 'U')
    c.put(74, B - 1, 'E')
    # gizli (düzenekten): yolun üstünde cam iskele; seyrek gelen sis ancak arada bir gösterir (altın 2)
    cam(78, 79, B - 3)
    cam(81, 90, B - 5)
    sis(70, 96, w=6, per=13, ph=0.6)
    c.put(89, B - 7, 'g')                        # altın 2

    # ---- TERS KÖŞE: uçurumun üstünde uzun cam labirent; sis yavaşça ilerler, peşinden yürü
    c.rect(96, B, 126, Hm - 1, '.')
    cam(96, 100, B + 1); cam(101, 101, B); cam(102, 106, B - 1); cam(107, 107, B); cam(108, 112, B + 1); cam(113, 113, B)
    cam(114, 118, B - 1); cam(119, 119, B); cam(120, 126, B + 1)
    sis(90, 124, w=9, per=16)
    c.put(110, B - 6, 's')
    c.row(B - 4, range(98, 126, 4), 'b')
    c.put(131, B - 1, 'R')

    # ---- SINA: ikinci set; cam basamaklar, kayalık, iki sis, spam
    c.rect(135, B, 159, Hm - 1, '.')
    cam(136, 138, B - 1); cam(141, 142, B - 3); cam(145, 147, B - 5)
    c.rect(150, B - 4, 151, Hm - 1, '=')
    c.put(150, B - 5, 'e')
    cam(154, 155, B - 5); cam(157, 158, C + 1)
    sis(128, 152, w=10, per=6)
    sis(146, 164, w=10, per=6.6, ph=0.5)
    c.put(146, B - 10, 'g')                      # altın 3: en yüksek camın üstünde
    c.put(165, C - 6, 's')
    ground(160, W - 1, C)

    # ---- Kule'nin dibi: kayıt noktası, düz yolda DEPLOY
    # an: Çamlıca Kulesi'nin servis kapısı @ 212,5
    c.put(168, C - 1, 'Q')
    c.row(C - 3, range(176, 190, 3), 'b')
    c.put(184, C - 1, 'e')
    c.put(206, C - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    rows = c.rows()
    # taksi binişi: haritanın altındaki 14 satıra eklenir, üstü kapalı
    rows = [r + ('=' * len(room[0]) if y < Hm - 14 else room[y - (Hm - 14)]) for y, r in enumerate(rows)]
    vcam = [[0, 0, Hm - 14, 10], [W, Hm - 14, Hm - 14]]
    return {'map': rows, 'room': W, 'vcam': vcam, 'objs': c.objs, 'blok': 'kaya'}


# ---------------------------------------------------------------- 11-2
def bolum_11_2():
    """Asansör. Tek kule: 40 satır, 100 sütun. Zemin 38; katlar 31, 24, 17 ve en üstte 10 (yayın katı).
    Her kat bir dolap asansörüyle bir üstüne bağlanır; kat kat zikzak. Ortadaki katta (17) teknisyenin odası."""
    W, Hm, FL = 100, 40, 38
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 2, '=')
    c.rect(0, FL, W - 1, Hm - 1, '#')
    c.rect(0, 0, 0, Hm - 1, '=')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    dolap = lambda x, top, bot, **kw: c.obj('dolap', x=x, top=top, bot=bot, **kw)
    F1, F2, F3, F4 = 31, 24, 17, 10

    # ---- giriş katı: kulenin dibinde cam lobi
    c.put(3, FL - 1, 'P')
    c.row(FL - 3, range(6, 16, 3), 'b')
    c.put(14, FL - 1, 'e')

    # ---- TANIT: dolap asansör; sol sütunda yukarı çıkan kabine bin, tepede birinci kata in
    dolap(20, F1 - 1, FL - 1, gap=4, n=4, v=1.8)
    c.rect(26, F1, 58, F1, '=')
    c.put(30, F1 - 1, 'Q')
    c.row(F1 - 3, range(34, 48, 3), 'b')
    c.put(46, F1 - 1, 'e')
    c.put(52, F1 - 6, 's')

    # ---- GELİŞTİR: kat ucundaki asansöre dipten bin (kabinler dipte sola geçer), ikinci kata çık
    dolap(61, F2 - 1, F1 - 1, gap=4, n=4, v=2)
    c.rect(67, F2, 92, F2, '=')
    c.row(F2 - 3, (70, 73, 76), 'b')
    c.put(84, F2 - 1, 'e')
    c.put(75, F2 - 4, 'g')                       # altın 1: ikinci katın üstünde, kabinden zıplayınca
    # gizli (düzenekten): inen sütundaki kabin kulenin duvarındaki bakım nişine uğrar (altın 2)
    c.rect(69, F1 - 4, 72, F1 - 4, '=')
    c.put(70, F1 - 6, 'g')                       # altın 2: inen kabinin önündeki niş

    # ---- TERS KÖŞE: katın sonundaki asansörün tepesinden geri dön: üst kat ters yönde, kablolar katın ortasında
    dolap(94, F3 - 1, F2 - 1, gap=3, n=4, v=1.8)
    c.rect(40, F3, 92, F3, '=')
    c.row(F2 - 1, range(78, 82), '^')
    # ortadaki kat: yayın teknisyeninin odası; sakin, düşmansız; hatıra parçası tezgâhında
    # an: teknisyenin odası, masada eski radyo, termos @ 62,15
    c.put(80, F3 - 1, 'Q')
    c.rect(60, F3 - 1, 63, F3 - 1, '=')
    c.put(62, F3 - 2, 'h')
    c.row(F3 - 3, range(44, 56, 3), 'b')

    # ---- SINA: en üst kata (yayın katı); hızlı dolap, spam; DEPLOY kulenin sol köşesinde
    dolap(33, F4 - 1, F3 - 1, gap=4, n=5, v=2.2)
    c.put(35, F4 - 5, 'g')                       # altın 3: asansörün tepesinde, kabinden zıplayınca
    c.rect(2, F4, 31, F4, '=')
    c.put(18, F4 - 4, 's')
    c.put(14, F4 - 1, 'e')
    c.row(F4 - 3, range(10, 30, 4), 'b')
    c.put(5, F4 - 1, 'G')
    vcam = [[0, 0, Hm - 14, 9]]
    # DEPLOY kulenin sol köşesinde: üst kata sağdaki asansörden çıkılır, direğe sağdan gelinir
    return {'map': c.rows(), 'vcam': vcam, 'objs': c.objs, 'blok': 'beton', 'goalDir': -1}


# ---------------------------------------------------------------- 11-3
def bolum_11_3():
    """Yayın Odası. 14 satır, 175 sütun; kısa. Asansörden çıkar çıkmaz ilk verici; en sonda Mavi Ekran
    geniş ve bomboş yayın stüdyosunda."""
    W, Hm, FL = 175, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 1, '=')
    c.rect(0, FL, W - 1, Hm - 1, '#')
    gap = lambda x0, x1: c.rect(x0, FL, x1, Hm - 1, '.')
    verici = lambda x, y=12.0, **kw: c.obj('verici', x=x, y=y, **kw)

    # ---- açılış (tanıt): asansörün kapısı açılır, hemen önde verici; dalgası seni galeriye fırlatır
    c.put(2, FL - 1, 'P')
    verici(12.5, per=2.6)
    c.rect(16, 5, 22, FL - 1, '=')
    c.row(4, range(17, 22, 2), 'b')
    stairs_down(c, 23, 6, 5, FL)

    # ---- GELİŞTİR: çukurun kıyısındaki vericiler seni karşıya savurur; ortada bir direk
    gap(32, 48)
    verici(30.5, per=2.4, force=16)
    c.rect(39, 8, 40, Hm - 1, '=')
    verici(39.5, y=8.0, per=2.4, ph=0.5, force=15)
    c.put(43, 3, 'g')                            # altın 1
    c.row(6, range(33, 48, 3), 'b')
    c.put(54, FL - 1, 'Q')

    # ---- TERS KÖŞE: spam sürüsü havada; vericinin dalgası hepsini düşürür (beklemek doğru hamle)
    for x, y in ((62, 7), (66, 5), (70, 8), (74, 6)):
        c.put(x, y, 's')
    verici(68.5, per=2.2, max=10)
    c.row(9, range(60, 78, 3), 'b')
    c.put(80, 8, 'S')

    # ---- gizli (düzenekten): tavanda kablo kanalının ağzı; altındaki verici seni kanala fırlatır (altın 2)
    verici(90.5, per=3, force=18)
    c.rect(85, 0, 96, 1, '.')
    c.rect(84, 0, 84, 1, '='); c.rect(97, 0, 97, 1, '=')
    c.rect(85, 2, 88, 2, '='); c.rect(93, 2, 96, 2, '=')
    c.put(86, 1, 'g')                            # altın 2: kablo kanalında
    c.row(1, (94, 95), 'b')

    # ---- SINA: vericiler, çukurlar, virüs ve spam
    c.put(102, FL - 1, 'Q')
    gap(108, 116)
    verici(105.5, per=2.4, force=16)
    verici(120.5, per=2.6, ph=0.3)
    c.rect(124, 6, 127, FL - 1, '=')
    gap(133, 141)
    verici(130.5, per=2.4, force=16, ph=0.6)
    c.put(137, 3, 'g')                           # altın 3
    c.put(146, FL - 1, 'v')
    c.put(140, 6, 's')
    c.put(148, FL - 1, 'Q')

    # ---- Mavi Ekran: yayın stüdyosunun geniş, bomboş zemini; mavi ekranın önünde saklanacak yer yok
    ar = arena(c, 152, 'flat', width=22)
    assert ar['R'] == W - 1
    return {'map': c.rows(), 'objs': c.objs, 'blok': 'beton'}


def build(sec, room=None):
    return [lambda: bolum_11_1(room), bolum_11_2, bolum_11_3][sec]()
