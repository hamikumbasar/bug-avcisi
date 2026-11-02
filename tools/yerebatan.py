"""Bug Avcısı: İstanbul — Yerebatan Sarnıcı'nın elle tasarlanmış üç bölümü (gece, yer altı).

  6-1 Sütunlar:    sokaktan inen giriş merdiveniyle başlar. sandallar; içine her zıplayıp inişte baktığın yana itilir,
                   su yavaşlatır, sütun diplerinde durur; akıntı sürükler, çağlayana varan sandal batar.
                   gizli yer: iskelenin altından sandalı karanlık yan galeriye, Ağlayan Sütun'a it
  6-2 Medusa:      iki kat (22 satır). Medusa başlarının bakışı: bakışa giren bug ve virüs taşa döner, basamak olur;
                   oyuncu bir an taş kesilir (kahve korur). ortada ahşap merdivenle sarnıcın dibine inilir; hatıra
                   (yedek ampul) en dipte, yan yatmış Medusa başının sütununda; bakışların kestiği tırmanışla geri çıkılır
  6-3 Karanlık Su: tek uzun fikir: bölüm boyunca su yükselir (Bellek Sızıntısı'nın sızıntısı). 24 satır; dipten
                   başlanır, taşlar ve pompalarla, yükselen suyun kaldırdığı sallarla kat kat yukarı çıkılır;
                   arena en üstte, basamaklı bir havuz dibi

İmza düşman: virüs (sarnıcın nemi). Üstüne basılmaz; suya düşer, Medusa'nın bakışında taşa döner, kahveyle yenilir.
"""
from elle import Canvas, arena, opening, stairs


def stairs_down(c, x, n, top, base, ch='='):
    """sağa doğru inen n basamak: ilki top + 1'de"""
    for i in range(n):
        c.rect(x + i, top + 1 + i, x + i, base - 1, ch)


def base_col(c, x, top, w=2, bot=13, y0=2):
    """sudan yükselen sütun dibi (katı) ve tavana uzanan gövdesi (arka plan)"""
    c.rect(x, top, x + w - 1, bot, '=')
    c.obj('sutun', x=x, y0=y0, y1=top, w=w)


# ---------------------------------------------------------------- 6-1
def bolum_6_1(room):
    """Sütunlar. 14 satır, T1 binişi. Su 12. satırda; sandalın güvertesi zeminle aynı hizada."""
    W, Hm, FL = 226, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 1, '=')
    c.rect(0, FL, W - 1, Hm - 1, '#')

    def pool(x0, x1):
        c.rect(x0, FL, x1, Hm - 1, '.')
        c.obj('su', x0=x0, x1=x1 + 1, y=12.25)

    def boat(x, x0, x1, **kw):
        c.obj('sandal', x=x, y=12, x0=x0, x1=x1, **kw)

    # ---- açılış: sokaktan inen giriş merdiveninin sahanlığı; düşman yok, ilk sütunlar loşlukta belirir
    c.rect(0, 8, 5, 11, '=')
    c.put(2, 7, 'P')
    stairs_down(c, 6, 3, 8, FL)
    c.obj('sutun', x=11, y0=2, y1=12, w=2)

    # ---- TANIT (kısa): ilk sandal; içine zıpla, baktığın yana gider
    pool(15, 30)
    boat(15, 15, 28)
    c.row(9, range(18, 28, 2), 'b')
    c.put(36, FL - 1, 'e')

    # ---- GELİŞTİR (uzun): sütun dipleri sandalı durdurur; dipten öbür sandala. dipteki bug sandala atlayanı bekler
    pool(40, 85)
    boat(40, 40, 50)
    base_col(c, 53, 10)
    boat(55, 55, 65)
    base_col(c, 68, 10)
    c.put(68, 9, 'e')
    boat(70, 70, 83)
    c.put(61, 6, 'g')                            # altın 1: suyun ortasında, sandaldan zıplayınca
    c.row(7, (46, 48, 58, 60, 76, 78), 'b')
    # an: uzakta, arka sırada bir görevli sandaldan kepçeyle su yüzeyini temizler @ 62,11

    # ---- sakin ara: kuru yürüme yolu, kayıt noktası, çay bloğu, tramvay durağı. düşman yok
    c.put(89, FL - 1, 'Q')
    c.put(94, 8, 'U')
    c.row(10, (91, 92, 96, 97), 'b')
    c.put(100, FL - 1, 'E')

    # ---- TERS KÖŞE: akıntı sandalı çağlayana sürükler; geriye bakıp zıplayarak fren yap, taş iskeleye çık
    pool(106, 133)
    c.obj('akinti', x0=106, x1=134, v=2.0)
    boat(106, 106, 130, sink=True)
    c.row(9, range(123, 128), '-')
    c.row(7, range(123, 128), 'b')
    c.obj('sutun', x=115, y0=2, y1=12, w=2)

    # ---- yan galeri (gizli, altın 2): havuz taş iskelenin altından karanlığa uzanır. iskeleye çıkmak yerine
    # sandalı içeri itmeye devam eden, Ağlayan Sütun'un dibindeki altına varır; geri itip basamaktan çıkar
    pool(141, 165)
    boat(141, 141, 162)
    c.row(10, range(148, 151), '-')              # sandaldan iskeleye çıkan ahşap basamak
    c.rect(152, 8, 166, 8, '=')                  # taş iskele (altı açık)
    c.rect(166, 8, 172, 11, '=')
    c.dark(152, 9, 165, 11)
    c.row(11, (155, 158, 161), 'b')
    c.obj('sutun', x=163, y0=9, y1=12, w=2, cry=True)
    c.put(164, 10, 'g')                          # altın 2: Ağlayan Sütun'un dibinde
    c.put(169, 7, 'R')
    stairs_down(c, 173, 3, 8, FL)

    # ---- SINA: ters akıntı sandalları geri sürükler; sütun diplerinde virüsler nöbet tutar (üstüne basılmaz).
    # kahve bloğu havuzun hemen önünde
    c.put(179, FL - 1, 'Q')
    c.put(181, 8, 'S')
    pool(184, 214)
    c.obj('akinti', x0=184, x1=215, v=-1.2)
    boat(184, 184, 191)
    base_col(c, 194, 10)
    c.put(194, 9, 'v')
    boat(196, 196, 202)
    base_col(c, 205, 9)
    c.put(205, 8, 'v')
    boat(207, 207, 211)
    c.put(206, 4, 'g')                           # altın 3: virüslü yüksek sütun dibinin üstünde
    c.row(7, range(186, 192, 2), 'b')
    c.row(7, range(198, 204, 2), 'b')

    # ---- çıkış: sokağa çıkan merdivenin dibinde DEPLOY
    stairs(c, 218, 3, FL)
    c.put(223, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    rows = [r + room[y] for y, r in enumerate(c.rows())]
    return {'map': rows, 'room': W, 'objs': c.objs, 'dark': c.darks, 'blok': 'sutun'}


# ---------------------------------------------------------------- 6-2
def bolum_6_2():
    """Medusa. 22 satır: 0-1 tonoz, üst yürüme yolu 12. satırda; ortada sarnıcın dibi (20. satır), Medusa başları orada."""
    W, Hm, FL, LO = 212, 22, 12, 20
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 1, '=')
    c.rect(0, FL, 85, Hm - 1, '#')               # üst yol (giriş yanı)
    c.rect(86, LO, 176, Hm - 1, '#')             # sarnıcın dibi
    c.rect(177, FL, W - 1, Hm - 1, '#')          # üst yol (çıkış yanı)

    # ---- açılış: alçak bir kemerin altından çıkılır; duvar çatlağından çıkan bug'lar oyuncudan kaçar gibi sağa,
    # Medusa'ya yürür (bölüm ilk ekranda kendini anlatır)
    opening(c, 'tavan')
    c.obj('yuva', x=12, y=FL - 1, every=3.5, max=2, dir=1)
    c.obj('sutun', x=8, y0=2, y1=12, w=2)

    # ---- TANIT: yan yatmış Medusa başı; gözleri açıkken bakışı geçeni taş keser. bakışa giren bug taş olur
    base_col(c, 42, 9, bot=Hm - 1)
    c.obj('medusa', x=42, y=10, dir='l', len=12, w=2, per=4, open=2)
    c.row(6, range(32, 40, 2), 'b')

    # ---- GELİŞTİR: duvarın dibinde kısa bakış; iki taş arasında gidip gelen virüs bakışa girince taşa döner,
    # duvara onunla çıkılır
    c.put(66, FL - 1, '=')
    c.put(68, FL - 1, 'v')
    c.rect(70, 7, 71, FL - 1, '=')
    c.obj('sutun', x=70, y0=2, y1=7, w=2)
    c.obj('medusa', x=70, y=10, dir='l', len=3, w=2, per=3.6, open=2.2)
    c.put(71, 3, 'g')                            # altın 1: duvarın tepesinde
    c.row(5, (64, 66), 'b')

    # ---- sakin ara: sarnıcın dibine inen ahşap merdiven; çarklar basamak basamak aşağı akar. düşman yok
    c.put(80, FL - 1, 'Q')
    for k in range(8):
        c.rect(86 + 2 * k, FL + 1 + k, 87 + 2 * k, Hm - 1, '=')
        c.put(86 + 2 * k, FL - 1 + k, 'b')
    for x in (106, 126, 152, 167):
        c.obj('sutun', x=x, y0=2, y1=LO, w=2)

    # ---- dipte: baş aşağı Medusa çukurun üstünde (platformda taş kesilirsen taşınırsın, havada kesilirsen düşersin)
    c.rect(110, LO, 123, Hm - 1, '.')
    c.put(110, LO - 1, 'M')
    c.rect(116, 2, 117, 8, '=')
    c.obj('medusa', x=116, y=9, dir='d', len=12, w=2, per=3.4, open=1.6)
    c.row(13, (112, 114, 119, 121), 'b')

    # ---- gizli (altın 2): köşe başının bakışında taşa dönen bug duvar dibinde basamak olur; tonozdaki rafa
    # ancak o taştan çıkılır
    c.row(15, range(129, 133), '-')
    c.put(130, 14, 'g')                          # altın 2
    c.row(14, (129, 132), 'b')

    # ---- dönüm noktası: en dipteki köşe sütunu; yan yatmış Medusa başı onun dibinden bakar. hatıra (yedek ampul)
    # başın üstünde, sütun dibinin tepesinde. çatlaktan inen bug'lar bakışta taşa döner
    base_col(c, 140, 16, bot=Hm - 1, y0=2)
    c.obj('medusa', x=140, y=18, dir='l', len=10, w=2, per=4.4, open=2.4)
    c.obj('yuva', x=136, y=LO - 1, every=4, max=1, dir=-1)
    c.put(140, 15, 'h')

    # ---- TERS KÖŞE: geri yukarı. tırmanışı karşı duvardaki başın bakışı keser (havada taş kesilen düşer);
    # kahve bloğu bakıştan korur. yukarıda, kenarda çatlaktan çıkan bug nöbet tutar
    c.put(150, 16, 'S')
    c.row(17, range(158, 162), '-')
    c.row(14, range(164, 168), '-')
    c.row(12, range(171, 175), '-')
    c.rect(176, 13, 176, 17, '=')
    c.obj('medusa', x=176, y=15, dir='l', len=14, w=2, per=3.8, open=1.8, ph=0.4)
    c.obj('yuva', x=180, y=FL - 1, every=4.5, max=1, dir=-1)
    c.row(10, (165, 166, 172, 173), 'b')

    # ---- SINA: karşılıklı iki baş, sırayla bakar; aralarında virüs. altın 3 iki bakışın kesiştiği yerin üstünde
    c.put(184, FL - 1, 'Q')
    base_col(c, 190, 9, bot=FL)
    c.obj('medusa', x=191, y=10, dir='r', len=12, w=2, per=4.2, open=1.4)
    base_col(c, 204, 9, bot=FL)
    c.obj('medusa', x=204, y=10, dir='l', len=12, w=2, per=4.2, open=1.4, ph=0.5)
    c.put(198, FL - 1, 'v')
    c.row(7, range(195, 200), '-')
    c.put(197, 4, 'g')                           # altın 3
    c.put(208, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    vcam = [[0, 0, 0], [84, 0, 8], [104, 8, 8], [150, 0, 8], [178, 0, 0]]
    return {'map': c.rows(), 'vcam': vcam, 'objs': c.objs, 'blok': 'sutun'}


# ---------------------------------------------------------------- 6-3
def bolum_6_3():
    """Karanlık Su. 24 satır; dipten (22. satır) kat kat yukarı (18, 15) ve en üstte arena (12).
    Tek uzun fikir: her havuzda su yaklaşınca yükselir; bölüm boyunca hep yukarı kaçılır."""
    W, Hm = 190, 24
    F0, F1, F2, F3 = 22, 18, 15, 12
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 1, '=')
    c.rect(0, F0, 56, Hm - 1, '#')
    c.rect(63, F1, 112, Hm - 1, '#')
    c.rect(113, F2, 152, Hm - 1, '#')
    c.rect(159, F3, W - 1, Hm - 1, '#')

    def basin(x0, x1, lo, **kw):
        c.rect(x0, int(lo), x1, Hm - 1, '.')
        c.obj('taskin', x0=x0, x1=x1 + 1, y=lo + 0.6, **kw)

    def stone(x, top, w=2):
        c.rect(x, top, x + w - 1, Hm - 1, '=')

    # ---- açılış: en dipte, kuru bir taş sahanlık; suyun sesi. düşman yok
    c.put(2, F0 - 1, 'P')
    for x, y1 in ((6, F0), (31, F0), (52, F0), (115, F2), (150, F2)):
        c.obj('sutun', x=x, y0=2, y1=y1, w=2)

    # ---- TANIT: yaklaşınca su yükselir; taşlar batmadan geç. ortadaki taşta pompa: basınca su iner
    basin(10, 29, F0, hi=19.4, rate=0.3, near=2)
    stone(13, F0 - 1)
    stone(19, F0 - 1, 3)
    c.obj('pompa', x=20, y=F0 - 2, drop=4, uses=2)
    stone(26, F0 - 1)
    c.row(F0 - 4, range(14, 28, 3), 'b')
    # an: pompa çalışınca duvardaki seviye cetvelinde yeşil lamba yanar @ 21,17

    # ---- GELİŞTİR: uzun havuz, su daha hızlı; taşlardaki bug'ları su alır. adacıktaki pompa üç kez
    basin(34, 50, F0, hi=18.6, rate=0.45, near=2)
    stone(37, F0 - 1)
    stone(41, F0 - 2, 3)
    c.obj('pompa', x=42, y=F0 - 3, drop=4, uses=3)
    stone(46, F0 - 1)
    for x in (37, 46):
        c.put(x, F0 - 2, 'e')
    c.put(44, F0 - 7, 'g')                       # altın 1: adacığın üstünde, yükselen suyun tepesinde
    c.row(F0 - 4, (38, 47), 'b')

    # ---- TERS KÖŞE: kuyu. salda bekle, yükselen su seni bir üst kata taşır. sal kalkıp gittiyse
    # kuyunun ağzındaki pompa onu geri indirir
    c.obj('pompa', x=54, y=F0 - 1, drop=5, uses=9)
    basin(57, 62, F0, hi=F1 + 0.2, rate=0.8, near=1)
    c.obj('sal', x=58, y=F0 + 0.4, w=3, off=0.2)
    for y in range(F1 + 1, F0 - 1):
        c.put(60, y, 'b')

    # ---- sakin ara: kuru taş yol, kayıt noktası, lambalar. düşman yok
    c.put(66, F1 - 1, 'Q')
    c.put(71, F1 - 4, 'U')
    c.obj('sutun', x=74, y0=2, y1=F1, w=2)

    # ---- yükselen havuz ve yan kuyu (gizli, altın 2): ana yol taşlardan geçer; yan kuyudaki sal suyla
    # tonozun altındaki oyuğa kadar kalkar
    basin(79, 96, F1, hi=15.2, rate=0.4, near=2)
    for x in (82, 86, 90, 94):
        stone(x, F1 - 1)
    c.put(90, F1 - 2, 'e')
    c.row(F1 - 4, (83, 87, 91, 95), 'b')
    basin(100, 103, F1, hi=9.4, rate=0.7, near=0)
    c.obj('sal', x=100, y=F1 + 0.4, w=4, off=0.2)
    c.rect(98, 2, 99, 6, '=')
    c.rect(104, 2, 105, 6, '=')
    c.rect(100, 2, 103, 3, '=')
    c.row(6, (100, 103), 'b')
    c.obj('pompa', x=97, y=F1 - 1, drop=10, uses=9)   # kuyunun salını geri indirir
    c.put(101, 5, 'g')                           # altın 2: kuyunun tepesindeki oyukta; salın yanından aşağı inilir
    c.rect(108, F1 - 1, 109, F1 - 1, '=')

    # ---- kat atlama: kuru basamaklar
    stairs(c, 110, 3, F1)

    # ---- SINA: kuru taşta virüs; en hızlı yükselen su, seyrek taşlar, iki pompa. sonra salla en üst kata
    c.put(117, F2 - 1, 'v')
    basin(120, 145, F2, hi=11.0, rate=0.7, near=2)
    for x in (123, 133, 142):
        stone(x, F2 - 1)
    stone(128, F2 - 2, 2)
    c.obj('pompa', x=129, y=F2 - 3, drop=5, uses=3)
    stone(137, F2 - 2, 2)
    c.obj('pompa', x=138, y=F2 - 3, drop=5, uses=2)
    c.put(135, F2 - 8, 'g')                      # altın 3: iki pompanın arasında, suyun tepesinde
    c.row(F2 - 5, (124, 129, 134, 143), 'b')
    c.obj('pompa', x=148, y=F2 - 1, drop=4, uses=9)
    basin(153, 158, F2, hi=F3 + 0.2, rate=0.8, near=1)
    c.obj('sal', x=154, y=F2 + 0.4, w=3, off=0.2)

    # ---- Bellek Sızıntısı arenası: en üstte, basamaklı havuz dibi (sıçrattığı damlalar basamaklara takılır)
    c.put(163, F3 - 1, 'Q')
    ar = arena(c, 168, 'steps', width=20, top=2)
    assert ar['R'] == W - 2
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    vcam = [[0, 0, 10], [166, 0, 0]]
    return {'map': c.rows(), 'vcam': vcam, 'objs': c.objs, 'blok': 'sutun'}


def build(sec, room=None):
    return [lambda: bolum_6_1(room), bolum_6_2, bolum_6_3][sec]()
