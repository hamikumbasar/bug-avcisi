"""Bug Avcısı: İstanbul — Boğaz Köprüsü'nün elle tasarlanmış üç bölümü (gece).

  7-1 Ayak:     kule ayağında, belli aralıkla esen yan rüzgâr (havadakini tam, yerdekini az iter); arkadan esince
                uzun atlayış, önden esince kısalır; sert rüzgârda kirişlerin altına sığın. ortada sakin bir ara.
                gizli yer: kule payandasından arka rüzgârla uçulan kiriş ucu
  7-2 Halatlar: palindrom (24 satır). A kulesinin tepesinden ana halat boyunca köprünün ortasına inilir (makaralar
                yokuş aşağı kayar), ortadaki bakım iskelesinde hatıra (boya fırçası) durur; öbür yarıda aynı halat
                B kulesine tırmanılır: kısa dik makaraların tamponu yukarı fırlatır
  7-3 Tepe:     sarkaç gibi sallanan bakım sepetleri; rüzgârsız durgun duranlar rüzgârla sallanır. DDoS Bulutu
                bölümün ortasında, iki katlı bir arenada (raf yağan paketlere siper); patrondan sonra rüzgâr diner,
                bölüm sakin bir yürüyüşle biter

İmza düşman: martı (gece köprünün halatlarında). Rüzgârda süzülür, üstüne dalar.
"""
from elle import Canvas, arena, opening


def stairs(c, x, n, base, ch='='):
    for i in range(n):
        c.rect(x + i, base - 1 - i, x + i, base - 1, ch)


# ---------------------------------------------------------------- 7-1
def bolum_7_1():
    W, Hm, FL = 186, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    gap = lambda x0, x1: c.rect(x0, FL, x1, Hm - 1, '.')

    # ---- açılış: kule ayağının dibinde bakım yolu; düşman yok, çay bloğu
    c.rect(0, 2, 1, FL - 1, '=')
    c.put(4, FL - 1, 'P')
    c.put(10, 8, 'U')
    c.row(7, (14, 15), 'b')

    # ---- TANIT (kısa): boşluk tek atlayışa uzun; arkadan rüzgâr esince atla
    gap(22, 30)
    c.obj('ruzgar', x0=17, x1=38, v=5, per=4, on=2.2)
    c.row(7, range(24, 30, 2), 'b')

    # ---- GELİŞTİR: kiriş uçları arasında; önden esen rüzgâr atlayışı kısaltır, dinmesini bekle. kirişlerin
    # üstünde martı süzülür
    gap(42, 73)
    for x in (44, 50, 56, 62, 68):
        c.rect(x, 10, x + 1, Hm - 1, '=')
    c.obj('ruzgar', x0=38, x1=76, v=-4.5, per=3.4, on=1.5)
    c.row(7, (45, 51, 57, 63, 69), 'b')
    c.put(59, 4, 'g')                            # altın 1: kirişlerin üstünde, rüzgâr yokken yüksek atlayışla
    c.put(53, 4, 'm')

    # ---- sakin ara: kirişin altında rüzgârsız bir köşe, kayıt noktası. düşman yok
    c.rect(78, 4, 88, 5, '=')
    c.put(80, FL - 1, 'Q')
    c.row(9, range(82, 87), 'b')
    # an: üstteki kirişte kafa lambasıyla civataları kontrol eden biri (ışığı kirişte gezinir) @ 84,3

    # ---- TERS KÖŞE: sert rüzgâr seni geri savurur; kirişlerin altına sığın, dinince koş. ince yürüme yolunda boşluklar
    gap(92, 125)
    c.row(10, [x for x in range(92, 126) if x not in (99, 100, 108, 109, 117, 118)], '-')
    for x in (97, 106, 115, 124):
        c.rect(x, 5, x + 1, 7, '=')
    c.obj('ruzgar', x0=90, x1=127, v=-9, per=3.4, on=1.3)
    c.row(8, (99, 100, 108, 109, 117, 118), 'b')

    # ---- gizli (altın 2): kule payandasının tepesinden, arka rüzgâr eserken koşup atlayan uzaktaki kiriş ucuna konar
    stairs(c, 129, 4, FL)
    c.rect(133, 7, 135, FL - 1, '=')
    c.obj('ruzgar', x0=133, x1=152, y0=0, y1=8, v=7, per=4.2, on=1.6)
    c.rect(147, 6, 150, 6, '=')
    c.put(149, 5, 'g')                           # altın 2
    c.row(5, (147, 148), 'b')
    c.put(143, FL - 1, 'e')

    # ---- SINA: arkadan rüzgârla uzun atlayış, martı, sonra önden rüzgârda kiriş ucuna
    c.put(155, FL - 1, 'Q')
    gap(159, 167)
    c.obj('ruzgar', x0=153, x1=171, v=5, per=3.6, on=1.8)
    c.put(163, 5, 'g')                           # altın 3: rüzgârla uzun atlayışın tepesinde
    c.put(170, 5, 'm')
    gap(172, 179)
    c.rect(175, 10, 176, Hm - 1, '=')
    c.obj('ruzgar', x0=170, x1=182, v=-6, per=3, on=1.2, ph=0.5)
    # bitiş: kule ayağının öbür yanındaki bakım kapısında DEPLOY
    c.put(182, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'objs': c.objs, 'blok': 'celik'}


# ---------------------------------------------------------------- 7-2
def bolum_7_2():
    """Halatlar. 24 satır: kulelerin tepesi 8. satırda, ana halatın en alçak yeri (bakım iskelesi) 20. satırda."""
    W, Hm = 200, 24
    TOP, MID = 8, 20
    c = Canvas(W, Hm)
    makara = lambda x0, y0, x1, y1, **kw: c.obj('makara', x0=x0, y0=y0, x1=x1, y1=y1, **kw)
    band = lambda x0, x1, y: c.rect(x0, y, x1, y, '=')   # halat kelepçesi

    # ---- açılış: A kulesinin tepesi; ana halat aşağı, karşıda B kulesi. düşman yok
    c.rect(0, TOP, 13, Hm - 1, '=')
    c.put(3, TOP - 1, 'P')

    # ---- TANIT: halatın başındaki makaraya bin; yokuş aşağı kayar, uçta tampon seni ileri atar
    makara(15, TOP, 34, TOP + 2)
    c.row(TOP - 2, range(18, 33, 3), 'b')
    band(38, 41, TOP + 3)

    # ---- GELİŞTİR: makaradan makaraya, halat iniyor; kayarken zıplarsan hızın sürer
    makara(43, TOP + 3, 57, TOP + 5.5)
    band(61, 63, TOP + 6)
    makara(65, TOP + 6, 80, TOP + 8.5)
    c.put(72, TOP + 3, 'g')                      # altın 1: ikinci makaranın üstünde, kayarken zıplayınca
    band(84, 86, TOP + 9)
    c.put(85, TOP + 8, 'm')
    makara(88, TOP + 9, 94, MID - 1)
    c.row(TOP + 4, range(46, 56, 3), 'b')

    # ---- orta: köprünün ortasında, ana halatın en alçak yerinde bakım iskelesi. kayıt noktası, laptop bloğu;
    # hatıra (boya fırçası) boya ekibinin askısında. buradan sonra her şey aynadaki gibi, ama yukarı
    band(97, 107, MID)
    c.put(99, MID - 1, 'Q')
    c.put(102, MID - 4, 'U')
    c.row(MID - 3, range(105, 108), '-')
    c.put(106, MID - 4, 'h')

    # ---- TERS KÖŞE: kısa dik makara; uçtaki tampon seni yukarı fırlatır, bir üst kelepçeye
    makara(109, MID, 114, MID + 1.5, fling=20)
    band(119, 124, MID - 4)
    # gizli (altın 2): kelepçenin sol ucundan geri, sola inen makara; tamponu seni ortadaki askının
    # üstündeki halat eyerine atar
    makara(118, MID - 4, 114, MID - 2.5, fling=24)
    band(108, 111, TOP + 1)
    c.put(109, TOP, 'g')                         # altın 2
    c.row(TOP, (110, 111), 'b')
    makara(126, MID - 4, 131, MID - 2.5, fling=20)
    band(137, 142, MID - 8)
    c.put(139, MID - 9, 'Q')

    # ---- SINA: önden rüzgâr, martılar; iki fırlatışla B kulesine
    makara(144, MID - 8, 150, MID - 6.5, fling=20)
    band(156, 160, TOP + 1)
    c.put(158, TOP - 3, 'm')
    makara(162, TOP + 1, 168, TOP + 2.5, fling=21)
    c.obj('ruzgar', x0=151, x1=161, v=-3, per=4.4, on=1.6)
    c.put(171, 1, 'g')                           # altın 3: son fırlatışın yayının tepesinde
    c.row(TOP - 3, range(150, 156, 2), 'b')

    # ---- bitiş: B kulesinin tepesi
    c.rect(174, TOP, W - 1, Hm - 1, '=')
    c.put(194, TOP - 1, 'G')
    c.rect(W - 1, 0, W - 1, TOP - 1, '=')

    vcam = [[0, 0, 10]]
    return {'map': c.rows(), 'vcam': vcam, 'objs': c.objs, 'blok': 'celik'}


# ---------------------------------------------------------------- 7-3
def bolum_7_3():
    W, Hm, FL = 205, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    gap = lambda x0, x1: c.rect(x0, FL, x1, Hm - 1, '.')
    sepet = lambda x, **kw: c.obj('sepet', x=x, y=kw.pop('y', 2), **kw)

    # ---- açılış: bakım arabasının rayından inilir
    opening(c, 'sekiden')
    c.row(5, range(10, 14), 'b')

    # ---- TANIT: sallanan bakım sepeti; boşluğun ortasına gelince bin, öbür uca gelince in
    gap(16, 30)
    sepet(23, len=8, amp=0.55, per=3.2)
    c.row(6, range(20, 27, 2), 'b')

    # ---- GELİŞTİR: iki sepet, ters zamanlı; arada kiriş, tepede martı
    gap(36, 64)
    sepet(43, len=8, amp=0.6, per=3.4)
    sepet(56, len=8, amp=0.6, per=3.4, ph=0.5)
    c.rect(49, 10, 50, Hm - 1, '=')
    c.put(49, 4, 'g')                            # altın 1: iki sepetin arasında yüksekte
    c.put(53, 3, 'm')
    c.row(7, (41, 45, 54, 58), 'b')

    # ---- TERS KÖŞE: rüzgârsız sepet sallanmaz; rüzgâr esince sallanır, ancak o zaman karşıya ulaşır
    c.put(68, FL - 1, 'Q')
    gap(72, 89)
    sepet(80, len=8, amp=0.75, per=3, wind=True)
    c.obj('ruzgar', x0=70, x1=91, v=3, per=5, on=3)
    c.row(5, range(76, 86, 3), 'b')
    # gizli (altın 2): sepet rüzgârda en uca savrulunca yukarıdaki kiriş ucuna sıçranır
    c.rect(86, 4, 88, 4, '=')
    c.put(87, 3, 'g')

    # ---- SINA: sepet zinciri, önden rüzgâr, kirişte bug; kahve bloğu önde
    c.put(93, 8, 'S')
    gap(96, 132)
    sepet(103, len=8.5, amp=0.74, per=3.4)
    c.rect(110, 9, 111, Hm - 1, '=')
    c.put(110, 8, 'e')
    sepet(118, len=7, amp=0.7, per=3)
    sepet(127, len=8, amp=0.66, per=3.2, ph=0.3)
    c.obj('ruzgar', x0=112, x1=133, v=-2.5, per=4.5, on=1.5)
    c.put(122, 4, 'g')                           # altın 3
    c.put(136, FL - 1, 'Q')

    # ---- DDoS Bulutu arenası, bölümün ortasında: iki katlı (uzun raf yağan paketlere siper). patrondan sonra
    # sağ duvar açılır
    ar = arena(c, 140, 'two-tier', width=22, goal=False)
    R = ar['R']

    # ---- dönüş: rüzgâr dindi; bakım ekibi sepetlere döner. sakin yürüyüş, durgun sepetin üstünde çarklar
    c.put(R + 4, FL - 1, 'Q')
    sepet(178, len=7, amp=0.7, per=3.2, wind=True)
    c.row(7, range(176, 181, 2), 'b')
    c.put(186, 8, 'L')
    # an: rüzgâr dinince yelekli iki işçi sepete binip işine döner (sepet 178,9 civarında) @ 178,3
    c.put(199, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'objs': c.objs, 'blok': 'celik', 'arenaMid': True}


def build(sec, room=None):
    return [bolum_7_1, bolum_7_2, bolum_7_3][sec]()
