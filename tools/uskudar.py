"""Bug Avcısı: İstanbul — Üsküdar'ın elle tasarlanmış üç bölümü (gün batımı).

  4-1 İskele: iki iskele arasında gidip gelen vapurlar (alt ve üst güverte); peşindeki martılar çark kapar;
              sonda yalnız üstünde durulunca ilerleyen kayıklar. Sır vapurdan: yalnız üst güverteden iskele
              binasının saçağına atlanır
  4-2 Çarşı:  palindrom. tente → havuz → karpuz → (ortada balıkçı teknesinin babası: hatıra) → karpuz arkadan →
              havuz → tente. İkinci yarıda karpuzlar ters yöne, oyuncunun önüne yuvarlanır
  4-3 Sahil:  belli aralıkla kıyıyı basan dalgalar; yüksek suyla kalkan sallar (sır: tepe suda saldan mağaraya);
              Paket Kaybı (dev martı) dalgakıranın üstünde, bölümün ortasında; ardından sakin bir sahil ve son dalgalar
İmza düşmanı: martı ('m', dalar). Güç blokları: 4-1 çay ve disket, 4-2 kahve ve çay, 4-3 kahve.
"""
from elle import Canvas, arena, opening


def tente_(c, x, y, n=3):
    c.row(y, range(x, x + n), 'k')


# ---------------------------------------------------------------- 4-1
def bolum_4_1(room):
    W, Hm, FL = 232, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    sea = lambda x0, x1: c.rect(x0, FL, x1, Hm - 1, '.')

    # ---- açılış: iskele meydanı, düşmansız. gazete bayiinin tezgâhı sektirir; tepesinde altın
    opening(c, 'sokak')
    c.put(9, FL - 1, 'k'); c.put(10, FL - 1, 'k')
    c.put(10, 3, 'g')                            # altın 1: bayiden en yüksek sekişte (bölümün başında)
    c.row(5, (8, 12), 'b')

    # ---- TANIT (kısa): vapur iskeleye yanaşır, bekler, karşıya geçer
    # an: gemici palamarı atar, iskele görevlisi babaya volta eder @ 16,11 (her yanaşmada)
    sea(16, 33)
    c.obj('vapur', x0=16, x1=24, y=FL, w=10, wait=2.5, v=3)
    c.row(7, range(20, 30, 3), 'b')

    # ---- karşı iskele: çay; dalan martı
    c.put(40, 8, 'U')
    c.put(45, 6, 'm')

    # ---- GELİŞTİR (uzun): iki vapur, ortada aktarma. ikincinin üst güvertesinden iskele binasının saçağına
    sea(50, 81)
    c.obj('vapur', x0=50, x1=56, y=FL, w=10, wait=2.2, v=3)
    c.obj('vapur', x0=66, x1=72, y=FL, w=10, wait=3.6, v=3)
    c.row(8, range(58, 66, 2), 'b')
    # saçak: yerden yetişilmez (6 karo), üst güverteden atlanır
    c.row(6, range(83, 92), '=')
    c.put(88, 6, 'L')                            # saçağın altında disket (alttan vurulur)
    c.row(5, range(84, 89), 'b')
    c.put(90, 5, 'g')                            # altın 2: saçakta, yalnız vapurun üst güvertesinden
    c.put(97, FL - 1, 'e')

    # ---- kayıt noktası (sakin iskele), Marmaray girişi
    c.put(94, FL - 1, 'Q')
    c.put(102, FL - 1, 'E')

    # ---- TERS KÖŞE: uzun yolculuk; peşindeki martılar dalıp çarkını kapar (kaçarken ez, geri al)
    sea(108, 137)
    c.obj('vapur', x0=108, x1=126, y=FL, w=12, wait=2.5, v=3.2)
    c.obj('martilar', x0=110, x1=136, n=3, y=3)
    c.row(6, range(112, 134, 3), 'b')

    # ---- karşı iskele: Marmaray çıkışı, martı
    c.put(142, FL - 1, 'R')
    c.put(149, 6, 'm')
    c.put(153, FL - 1, 'Q')

    # ---- SINA: yalnız üstünde durunca ilerleyen kayıklar; dubada bug, tepede dalan martı
    sea(158, 175)
    c.obj('vapur', x0=158, x1=171, y=FL, w=4, v=3.4, kayik=True)
    c.put(168, 6, 'g')                           # altın 3: kayıktan zıplayınca, suyun üstünde
    c.put(178, FL - 1, 'e')
    sea(181, 196)
    c.obj('vapur', x0=181, x1=193, y=FL, w=4, v=3.4, kayik=True)
    c.put(189, 5, 'm')
    c.row(8, range(183, 195, 3), 'b')

    # ---- son: Üsküdar iskelesinin ucu, düz; DEPLOY iskelede (merdivensiz)
    c.row(9, range(206, 211), 'b')
    c.put(222, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    rows = [r + room[y] for y, r in enumerate(c.rows())]
    return {'map': rows, 'room': W, 'objs': c.objs}


# ---------------------------------------------------------------- 4-2
def bolum_4_2():
    """Palindrom: A tente · B havuz · C karpuz | balıkçı teknesinin babası (hatıra) | C' karpuz · B' havuz · A' tente."""
    W, Hm, FL = 186, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    tente = lambda x, y, n=3: tente_(c, x, y, n)

    # ---- açılış: çarşının kemerli girişinden (alçak tavan)
    opening(c, 'tavan')

    # ---- A: tente sektirir; yalnız böyle balkona çıkılır, duvarın üstünden geçilir
    tente(17, 9)
    c.row(4, range(22, 27), '=')
    c.rect(27, 4, 28, 11, '=')
    c.row(3, range(23, 27), 'b')
    c.put(33, FL - 1, 'Q')

    # ---- B: çeşmenin havuzu; tenteden tenteye
    c.rect(38, FL, 60, Hm - 1, '.')
    tente(39, 10); tente(46, 8); tente(54, 9)
    c.put(47, 1, 'g')                            # altın 1: ortadaki tentenin üstünde, en yüksek sekişte
    c.row(4, (42, 43, 50, 51, 58), 'b')
    c.put(64, 5, 'm')

    # ---- C: kasadan karpuzlar karşıdan yuvarlanır; tentelerle üstünden atla. önüne çıkan bug'ı da devirir
    c.put(66, 8, 'S')                            # kahve: karpuzların arasından dokunulmaz geç
    tente(70, 9); tente(78, 9)
    c.put(74, FL - 1, 'e'); c.put(82, FL - 1, 'e')
    c.obj('kasa', x=86, y=FL - 1, every=2.4, dir=-1)
    c.rect(87, 9, 88, 11, '=')
    c.row(5, range(71, 81, 3), 'b')

    # ---- ortası: balıkçı teknesinin babası. sakin; tenteden direğe, palamar düğümü direğin tepesinde
    # an: balıkçı teknesi iskeleye bağlı, palamarı babaya sarılı @ 94,11
    tente(91, 10)
    c.row(4, range(94, 98), '-')
    c.put(96, 3, 'h')
    c.put(101, FL - 1, 'Q')

    # ---- C': kasa arkada kalır, karpuzlar oyuncunun önüne, ileri yuvarlanır; arkalarından atla.
    # öndeki bug'ı onlar devirir
    c.rect(104, 9, 105, 11, '=')
    c.obj('kasa', x=106, y=FL - 1, every=2.0, dir=1)
    tente(112, 9); tente(120, 9)
    c.put(116, 3, 'g')                           # altın 2: tentenin üstünde, karpuzların yolunda
    c.put(118, FL - 1, 'e'); c.put(125, FL - 1, 'e')
    c.put(110, 8, 'U')
    c.rect(130, 10, 130, 11, '=')                # karpuzlar burada kırılır

    # ---- B': havuz, tentelerin sırası ters (alçak, yüksek, alçak); üstünde dalan martı
    c.rect(133, FL, 153, Hm - 1, '.')
    tente(134, 9); tente(141, 8); tente(149, 10)
    c.put(144, 4, 'm')
    c.row(5, (137, 138, 152), 'b')

    # ---- A': tente, balkon ve duvar; balkonun ucunda altın
    tente(157, 9)
    c.row(4, range(162, 168), '=')
    c.rect(168, 4, 169, 11, '=')
    c.put(166, 1, 'g')                           # altın 3: balkonun ucunda, tentenin tepesinden
    c.row(3, range(162, 165), 'b')

    c.put(178, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'objs': c.objs, 'tente': True}


# ---------------------------------------------------------------- 4-3
def bolum_4_3():
    W, Hm, FL = 200, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    kaya = lambda x, top=9, w=2: c.rect(x, top, x + w - 1, FL - 1, '=')

    # ---- açılış: rıhtım duvarının üstünden kumsala inilir
    opening(c, 'sekiden')

    # ---- TANIT: dalga kumsalı basar; kayada bekle, su çekilince koş
    kaya(14); kaya(24); kaya(34)
    c.obj('dalga', x0=16, x1=34, lo=12.8, hi=10.2, per=7, high=2)
    c.row(10, range(17, 24, 2), 'b')

    # ---- GELİŞTİR: uzun kumsal, aralıklı kayalar; dalga bug'ları da alıp götürür. kayanın tepesinde martı
    kaya(42); kaya(51); kaya(60, 10); kaya(69); kaya(78)
    c.obj('dalga', x0=44, x1=78, lo=12.8, hi=10.0, per=6.4, high=1.8, ph=0.3)
    c.put(48, FL - 1, 'e'); c.put(65, FL - 1, 'e')
    c.put(56, 4, 'g')                            # altın 1: iki kaya arasında yüksekte
    c.put(70, 5, 'm')
    c.put(84, 8, 'S')

    # ---- TERS KÖŞE: yüksek su salı kaldırır; sal yükselince falezin tepesine.
    # sır: en yüksek suda soldaki saldan kayanın oyuğuna (yalnız tepe suda yetişilir)
    c.obj('dalga', x0=88, x1=110, lo=12.8, hi=7.0, per=9, high=3)
    kaya(86)
    c.obj('sal', x=93, y=12.6, w=3)
    c.obj('sal', x=102, y=12.6, w=3)
    c.row(3, range(95, 99), '=')
    c.put(97, 2, 'g')                            # altın 2: oyukta
    c.row(2, (95, 96), 'b')
    c.rect(110, 6, 115, 11, '=')
    c.row(5, range(111, 115), 'b')
    c.put(118, FL - 1, 'Q')

    # ---- Paket Kaybı (dev martı): dalgakıranın üstünde, geniş gökyüzü; ortada uzun ince iskele rafı (dalışından kaçılır). bölümün ortasında
    ar = arena(c, 122, 'two-tier', width=24, goal=False)

    # ---- sakin sahil: patrondan sonra açılan duvarın ardında; düşman yok
    x = ar['R'] + 1
    c.put(x + 5, FL - 1, 'Q')
    # an: sahilde ağ onaran bir balıkçı @ 154,11
    c.row(9, range(x + 9, x + 15, 2), 'b')

    # ---- SINA: son dalga, iki sal, kayalar; tepede martı
    kaya(163)
    c.obj('dalga', x0=165, x1=186, lo=12.8, hi=9.4, per=5.6, high=1.6)
    c.obj('sal', x=168, y=12.6, w=2)
    kaya(173, 10)
    c.obj('sal', x=178, y=12.6, w=2)
    c.put(179, 5, 'g')                           # altın 3: yüksek suda salın tepesinde
    c.put(176, FL - 1, 'e')
    c.put(182, 5, 'm')
    kaya(186)

    # ---- son: Kız Kulesi'ne bakan iskele, düz
    c.put(194, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'objs': c.objs, 'blok': 'kaya', 'arenaMid': True}


def build(sec, room=None):
    return [lambda: bolum_4_1(room), bolum_4_2, bolum_4_3][sec]()
