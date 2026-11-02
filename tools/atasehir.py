"""Bug Avcısı: İstanbul — Ataşehir'in elle tasarlanmış üç bölümü (gece).

  5-1 Finans Merkezi: tek uzun fikir: borsa panoları. Belli aralıkla yanıp sönerler (yanıkken basılır, sönmeden önce
                      kırmızı titrer). Plazada öğrenilir, kulenin cephesinde yukarı tırmanılır (dikey), çatıda canlı
                      grafiğin çubuklarıyla öbür kuleye geçilir, cephe asansörüyle inilir, sonda yükseliş rallisi
  5-2 Veri Merkezi:   ortada kural değişimi. İlk yarıda lazere değmek kötü (alarm: kapılar iner, menfezden bug düşer);
                      sigorta odasından (hatıra) sonra alarm araçtır: yangın çıkışı ve yangın kapakları yalnız alarmda
                      açılır/kapanır
  5-3 Kontrol Odası:  şalterler (üstüne basınca kolu iner): elektrik gelince ızgaralar çarpar, raylı platformlar gider;
                      Fidye Yazılımı dar, basamaklı bir sunucu odasında
İmza düşmanı: virüs ('v', üstüne basılmaz). Güç blokları: kahve virüslerin önünde, çay/laptop şalterlerin yanında.
"""
from elle import Canvas, arena, opening


def stairs(c, x, n, base, ch='='):
    for i in range(n):
        c.rect(x + i, base - 1 - i, x + i, base - 1, ch)


# ---------------------------------------------------------------- 5-1
def bolum_5_1(room):
    """24 satır: 22. satır cadde. Kulenin cephesinde yukarı (dikey kamera), çatılarda öbür kuleye, asansörle aşağı."""
    W, Hm, FL = 236, 24, 22
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    pit = lambda x0, x1: c.rect(x0, FL, x1, Hm - 1, '.')
    pano = lambda x0, y, **kw: c.obj('pano', x0=x0, x1=x0 + kw.pop('w', 3) - 1, y=y, **kw)

    # ---- açılış = TANIT: plazanın ilk panosu; saksının duvarına yalnız onunla çıkılır
    c.put(2, FL - 1, 'P')
    pano(6, 19, per=3.4, on=2.2, sym=1)
    c.rect(10, 16, 13, FL - 1, '=')
    c.row(15, range(10, 14), 'b')
    c.put(20, FL - 1, 'v')                       # virüs: üstüne basılmaz, atla

    # ---- GELİŞTİR: kazılmış caddenin üstünde iki ritimle yanan panolar; biri sönerken öbürü yanar
    pit(28, 56)
    for k, x in enumerate(range(29, 54, 5)):
        pano(x, 20 if k % 2 == 0 else 19, per=3.0, on=1.8, ph=0 if k % 2 == 0 else 0.5, sym=k % 3)
    c.row(16, range(34, 51, 5), 'b')
    c.put(62, 17, 'S')                           # kahve: kulenin dibindeki virüslerden önce
    c.put(66, FL - 1, 'v')
    c.put(66, 15, 's')

    # ---- kulenin cephesi: panolar zikzak yukarı (her biri bir öncekinin söndüğü an yanar)
    c.rect(86, 9, 103, FL - 1, '=')              # A kulesi (çatı 8. satırda)
    steps = [(72, 19, 0), (78, 16, 0.6), (73, 13, 1.2), (79, 10, 1.8)]
    for x, y, ph in steps:
        pano(x, y, per=4.0, on=2.4, ph=-ph, sym=1)
    c.row(9, range(83, 86), '-')                 # cephe saçağı
    c.put(74, 9, 'g')                            # altın 1: cephenin sol üstünde, son panodan geri sıçrayınca
    c.put(92, 8, 'Q')                            # çatı: kayıt noktası (tırmanışın ödülü)

    # ---- TERS KÖŞE: çatıdan çatıya canlı grafik; çubuklar dalga gibi inip kalkar. altı boşluk
    pit(104, 121)
    c.rect(104, 0, 121, Hm - 1, '.')
    c.obj('grafik', x=105, y=11, amp=5, n=8, per=4, lag=0.09, bot=FL)
    c.row(4, range(107, 120, 3), 'b')
    c.rect(122, 9, 139, FL - 1, '=')             # B kulesi
    c.put(112, 3, 's')                           # grafiğin üstünde uçan spam

    # ---- sır: dev LED cephenin tepesi; kısa yanan tek pano (yalnız bir an basılır)
    pano(128, 5, w=2, per=4.6, on=0.9, sym=2)
    c.rect(132, 2, 136, 2, '=')
    c.row(1, range(132, 135), 'b')
    c.put(135, 1, 'g')                           # altın 2: LED cephenin üstünde

    # ---- cephe asansörü: B kulesinin sağ yüzünde iner kalkar
    c.obj('ray', x=140, y0=9, y1=21, w=3, grp='f', v=2.4)
    # an: uzak kulenin camında gece teknisyeni panoyu açık bırakmış @ 146,12

    # ---- cadde: kayıt noktası, minibüs durağı
    c.put(150, FL - 1, 'Q')
    c.put(160, FL - 1, 'E')
    c.put(156, 19, 'K')

    # ---- SINA: yükseliş rallisi; panolar soldan sağa sırayla yanar, dalgayla birlikte koş. ortada sütun
    pit(167, 203)
    xs = [168, 171, 174, 177, 180, 186, 189, 192, 195, 198]
    for k, x in enumerate(xs):
        pano(x, 20 if k % 2 == 0 else 19, w=2, per=3.2, on=1.5, ph=-k * 0.16, sym=k % 3)
    c.rect(183, 19, 184, Hm - 1, '=')            # dinlenme sütunu
    c.put(184, 18, 'e')
    c.put(191, 14, 'g')                          # altın 3: rallinin ortasında yüksekte
    c.row(16, (169, 175, 181, 193, 199), 'b')
    c.put(208, FL - 1, 'R')

    # ---- son: plazanın ucu, düz; DEPLOY kulelerin önünde
    c.put(226, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    top = Hm - 14
    rows = [r + ('=' * len(room[0]) if y < top else room[y - top]) for y, r in enumerate(c.rows())]
    vcam = [[0, top, top], [68, 0, top], [146, top, top], [W, top, top]]
    return {'map': rows, 'room': W, 'vcam': vcam, 'objs': c.objs}


# ---------------------------------------------------------------- 5-2
def bolum_5_2():
    """Veri merkezi: 0-1 tavan, 2-11 salon, 12-13 döşeme. Ortadaki sigorta odasında kural döner."""
    W, Hm, FL = 178, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 1, '=')
    c.rect(0, FL, W - 1, Hm - 1, '#')
    rack = lambda x, top, w=1, ch='J': c.rect(x, top, x + w - 1, FL - 1, ch)

    # ---- açılış = TANIT: kapının hemen ardında yanıp sönen lazer; değersen ileride kapı iner, menfezden bug düşer
    c.put(2, FL - 1, 'P')
    c.obj('lazer', x=9, y0=2, y1=11, per=3, on=1.7)
    c.obj('menfez', x=13, y=1)
    c.obj('alarmkapi', x=19, y0=2, y1=11)
    c.row(9, range(11, 18, 2), 'b')

    # ---- GELİŞTİR: yerde sürekli lazer (üstünden atla), aşağı yukarı tarayan ışın; raflar arasında virüs
    rack(24, 9, 2)
    c.obj('lazer', x0=28, x1=31, y=11)
    c.row(8, range(28, 32), 'b')
    rack(34, 9)
    c.put(38, 7, 'S')                            # kahve: virüslerin önünde
    c.obj('lazer', x0=37, x1=47, y=3, ya=3, yb=11, per=3.2)
    c.obj('menfez', x=43, y=1)
    c.put(44, FL - 1, 'v')
    rack(49, 9)
    c.put(49, 4, 'g')                            # altın 1: tarayıcının ucundaki kabinin üstünde
    # şaka: bug yerdeki lazere takılır, inen kapı onu ezer
    rack(54, 10)
    c.obj('lazer', x0=58, x1=58, y=11)
    c.obj('alarmkapi', x=58, y0=2, y1=11)
    c.put(63, FL - 1, 'e')
    c.put(67, FL - 1, 'v')

    # ---- ortası: sigorta odası. sakin; dolabın tepesinde sigorta (hatıra). kural burada döner
    # an: sigorta panosunun önünde kafa lambalı gece teknisyeni @ 82,11
    c.rect(72, 2, 72, 6, '=')                    # odanın kapı üstü
    c.put(76, FL - 1, 'Q')
    rack(79, 9, 2)
    c.rect(83, 6, 85, FL - 1, '=')               # sigorta dolabı
    c.row(5, range(83, 86), '.')
    c.put(84, 5, 'h')
    # yangın çıkışı: yalnız alarm çalarken açılır. önündeki lazere bilerek değ
    c.obj('lazer', x=89, y0=7, y1=11)
    c.obj('alarmkapi', x=93, y0=2, y1=11, inv=True)

    # ---- TERS KÖŞE: kablo kuyusunun kapağı yok; yangın kapakları yalnız alarm çalınca kapanır.
    # lazere değ, kapaklar kapanınca koş. kapak kapanınca menfezden bug iner
    c.obj('lazer', x=98, y0=2, y1=11)
    c.rect(102, FL, 113, Hm - 1, '.')
    c.obj('alarmkapi', x0=102, x1=113, y0=FL, y1=FL)
    c.obj('menfez', x=110, y=1)
    c.row(9, range(103, 113, 2), 'b')

    # ---- sır: tavan arasındaki soğutma odası; kapısı yangın çıkışı (yalnız alarmda açılır)
    rack(117, 8, 2)
    c.rect(121, 2, 131, 2, '=')
    c.rect(121, 6, 131, 6, '=')
    c.rect(131, 3, 131, 5, '=')
    c.obj('alarmkapi', x=121, y0=3, y1=5, inv=True)
    c.obj('lazer', x0=119, x1=120, y=7)          # rafın tepesindeki ışın: değince oda açılır
    c.put(126, 2, 'L')
    c.row(5, range(123, 130, 2), 'b')
    c.put(129, 5, 'g')                           # altın 2: soğutma odasında
    c.put(127, FL - 1, 'v')

    # ---- SINA: sırayla yanan lazerler; kapakları açık kuyu (alarm gerekir) ve ardından inen kapı (alarm biter beklenir)
    c.put(136, FL - 1, 'Q')
    for k, x in enumerate((140, 144, 148)):
        c.obj('lazer', x=x, y0=2, y1=11, per=2.4, on=1.3, ph=k * 0.22)
    c.obj('menfez', x=146, y=1)
    c.rect(152, FL, 159, Hm - 1, '.')
    c.obj('alarmkapi', x0=152, x1=159, y0=FL, y1=FL)
    c.put(155, 6, 'g')                           # altın 3: kuyunun üstünde, kapaktan zıplayınca
    rack(161, 9, 1, 'H')
    c.obj('alarmkapi', x=164, y0=2, y1=11)
    c.obj('menfez', x=158, y=1)

    c.put(171, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'objs': c.objs, 'blok': 'veri'}


# ---------------------------------------------------------------- 5-3
def salter(c, x, y, grp, on=None, pulse=None):
    """şalter: kaidesi zeminde, kolu x,y'de (üstüne basılır). pulse: yaylı, o kadar saniye sonra geri döner"""
    kw = {} if on is None else {'on': on}
    if pulse:
        kw['pulse'] = pulse
    c.obj('salter', x=x, y=y, grp=grp, **kw)
    if y + 1 < 12:
        c.rect(x, y + 1, x, 11, '=')


def bolum_5_3():
    W, Hm, FL = 192, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 1, '=')
    c.rect(0, FL, W - 1, Hm - 1, '#')

    # ---- açılış: kontrol masasının sekisinden inilir
    opening(c, 'sekiden')

    # ---- TANIT: elektrikli ızgara çarpar; şaltere bas, elektrik kesilsin, geç. alçak tavan üstünden atlatmaz
    # an: şalter inince uzaktaki camın ardında teknisyen başparmağını kaldırır @ 30,4
    salter(c, 12, 10, 'a', on=True)
    c.obj('izgara', x0=16, x1=28, y=FL, grp='a')
    c.rect(14, 2, 30, 6, '=')
    c.row(9, range(17, 28, 2), 'b')

    # ---- TERS KÖŞE (erken): bug sürüsü elektriksiz ızgarada; yukarıdaki yaylı şaltere bas, hepsi çarpılsın;
    # şalter kendiliğinden geri döner, ızgaradan geç
    stairs(c, 34, 3, FL)
    c.rect(37, 9, 40, FL - 1, '=')
    salter(c, 39, 8, 'c', on=False, pulse=2.5)
    c.obj('izgara', x0=43, x1=56, y=FL, grp='c')
    c.rect(41, 9, 42, FL - 1, '=')
    for x in (45, 48, 51, 54):
        c.put(x, FL - 1, 'e')
    c.put(50, FL - 1, 'v')
    c.rect(57, 9, 58, FL - 1, '=')
    c.row(6, range(45, 56, 3), 'b')

    # ---- sakin ara: gece vardiyasının masası, düşman yok
    # an: kontrol odasında termoslu gece vardiyası, ekranların önünde @ 66,11
    c.put(64, FL - 1, 'Q')
    c.put(70, 8, 'U')
    c.row(9, range(67, 74, 2), 'b')

    # ---- GELİŞTİR: raylı platform elektriksiz durur; şalteri aç, platform gider ama ötedeki ızgara da çarpar.
    # karşıdaki şalterle kapat
    salter(c, 78, 11, 'b', on=False)
    c.rect(81, FL, 99, Hm - 1, '.')
    c.obj('ray', x0=81, x1=96, y=10, w=3, grp='b', v=2.4)
    salter(c, 101, 10, 'b')
    c.obj('izgara', x0=102, x1=114, y=FL, grp='b')
    c.rect(95, 2, 117, 5, '=')
    c.row(7, range(83, 97, 3), 'b')
    c.put(90, 4, 'g')                            # altın 1: platformun yolunun üstünde
    c.put(108, FL - 1, 'v')

    # ---- sır: kablo kanalına giden raylı asansör; elektriği yalnız rafın üstündeki şalter verir
    c.rect(118, 9, 120, FL - 1, '=')
    salter(c, 120, 8, 'e', on=False)
    c.obj('ray', x=122, y0=4, y1=11, w=2, grp='e', v=2)
    c.row(4, range(124, 131), '=')
    c.row(3, range(125, 130, 2), 'b')
    c.put(130, 3, 'g')                           # altın 2: kablo kanalında

    # ---- SINA: ızgaralı zemin elektrikli; raylı platformla üstünden geç, duvarı raylı asansörle tırman
    c.put(134, FL - 1, 's')
    c.obj('izgara', x0=137, x1=154, y=FL, grp='d')
    c.obj('ray', x0=137, x1=151, y=9, w=3, grp='d', v=2.6)
    c.put(147, 4, 'g')                           # altın 3: platformun üstünde yüksekte
    c.rect(158, 6, 162, FL - 1, '=')
    c.obj('ray', x=155, y0=6, y1=11, w=3, grp='d', v=2)
    c.rect(155, FL, 157, FL, '=')
    c.row(4, range(158, 162), 'b')
    c.rect(163, 9, 163, FL - 1, '=')
    c.put(167, FL - 1, 'Q')

    # ---- Fidye Yazılımı: dar, basamaklı sunucu odası (kilitlerini farklı yüksekliklere atar)
    arena(c, 172, 'steps', width=17, top=2)
    c.rect(W - 2, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'objs': c.objs}


def build(sec, room=None):
    return [lambda: bolum_5_1(room), bolum_5_2, bolum_5_3][sec]()
