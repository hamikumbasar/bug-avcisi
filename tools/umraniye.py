"""Bug Avcısı: İstanbul — Ümraniye'nin elle tasarlanmış üç bölümü (şafak ve sabah; eve dönüş).

  12-1 Çarşı:          şafak ışığı soldan ilerler: değdiği kepenkler kalkar, bankta uyuyan bug'lar uyanır, esnaf
                       tezgâhını açar (tezgâhın tentesi sektirir); fırının önünden başlar, ortada çay ocağı (sakin ara)
  12-2 Yeni Plazalar:  dikey: inşaattaki plazanın iskeleti; vinç kancalarıyla kat kat yukarı, çatıda işçinin kahvaltısı
                       (hatıra parçası), havada buluşan iki kancayla öbür plazaya, oradan meydana ve M5'e
  12-3 Çatı:           eve giden yol: her dünyadan bir düzenek, sırayla ve kısa kısa (fan, palanga, asansör, tente,
                       pano, su deposunda sandal, rüzgâr, çamaşır ipi, köpük, bant ve pres, sis ve cam); kendi
                       apartmanının dar çatısında Teknik Borç
İmza düşman: bankta uyuyan bug'lar (şafakla uyanır); çatılarda martılar.
"""
from elle import Canvas, arena, opening


def stairs_down(c, x, n, top, base, ch='='):
    for i in range(n):
        c.rect(x + i, top + 1 + i, x + i, base - 1, ch)


# ---------------------------------------------------------------- 12-1
def bolum_12_1(room):
    """Çarşı. 14 satır, 214 sütun. Fırının önünde başlar; şafak ışığı peşinden gelir."""
    W, Hm, FL = 214, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    gap = lambda x0, x1: c.rect(x0, FL, x1, Hm - 1, '.')
    tente = lambda x, y=FL - 1: c.obj('sabahtente', x0=x, x1=x + 2, y=y)

    def gate(x, top=3):
        """çarşı kapısı: kemer (katı) ve altında şafakta kalkan kepenk"""
        c.rect(x, top, x, 6, '=')
        c.obj('kepenk', x=x, y0=7, y1=FL - 1, dawn=True)

    # ---- açılış: fırının önü; sokakta yanan tek ışık fırınınki. düşmansız
    # an: fırının okra ışığı, fırıncı raflara tepsi sürer @ 6,8
    c.obj('safak', x0=8, v=4.2)
    c.put(2, FL - 1, 'P')

    # ---- TANIT: çarşının kapısı şafakta açılır; bankta uyuyan bug'lar ışık değince irkilir
    gate(22)
    c.put(27, FL - 1, 'z'); c.put(32, FL - 1, 'z')
    c.row(9, range(24, 37, 3), 'b')

    # ---- GELİŞTİR: bakkalın yüksek duvarı; bakkal şafakta tezgâhını açar, tentesinden sekip duvarı aş
    tente(44)
    c.rect(49, 5, 60, FL - 1, '=')
    c.row(4, range(51, 60, 2), 'b')
    c.put(56, 1, 'g')                            # altın 1: duvarın tepesinde, yüksek sekişle
    stairs_down(c, 61, 6, 5, FL)

    # ---- sakin ara: çay ocağı. kayıt noktası, çay bloğu, minibüs durağı
    # an: çay ocağı, çaycı semaveri yakar; önünde tabureler yok, ocak tezgâhı @ 74,9
    c.put(70, FL - 1, 'Q')
    c.put(75, 8, 'U')
    c.put(82, FL - 1, 'E')

    # ---- TERS KÖŞE: çukurun üstündeki tezgâhlar ışık geldikçe sırayla açılır; ışığın peşinden tenteden tenteye
    gap(90, 114)
    for x in (92, 98, 104, 110):
        tente(x, 10)
    c.row(5, range(93, 113, 3), 'b')

    # ---- gizli (düzenekten): ara sokakta manav tezgâhı; açılınca tentesinden erik ağacının dalına (altın 2)
    # an: erik ağacı, beyaz çiçekli dalı @ 125,3
    tente(120)
    c.row(4, range(123, 128), '-')
    c.put(125, 2, 'g')                           # altın 2

    # ---- SINA: kapılar, tenteler, uyuyan ve uyanık bug'lar, çatıda martı
    c.put(136, FL - 1, 'Q')
    gate(140)
    c.put(144, FL - 1, 'e')
    tente(148)
    c.rect(153, 5, 160, FL - 1, '=')
    c.put(158, 1, 'm')
    c.put(155, 2, 'g')                           # altın 3: martının altında, duvarın tepesinde
    stairs_down(c, 161, 6, 5, FL)
    gate(170)
    c.put(175, FL - 1, 'z')
    c.put(184, FL - 1, 'R')

    # ---- bitiş: mahallenin meydanı; DEPLOY düz zeminde
    c.row(9, range(190, 200, 3), 'b')
    c.put(204, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    rows = [r + room[y] for y, r in enumerate(c.rows())]
    return {'map': rows, 'room': W, 'objs': c.objs, 'blok': 'tas'}


# ---------------------------------------------------------------- 12-2
def bolum_12_2(room):
    """Yeni Plazalar. 22 satır: zemin 20; inşaattaki A plazasının katları 15, 10 ve çatısı 5; temel çukurunun ötesinde
    B plazasının çatısı 5; oradan vinçle meydana inilir. M5 girişi meydanda."""
    W, Hm, S0 = 210, 22, 20
    c = Canvas(W, Hm)
    c.rect(0, S0, W - 1, Hm - 1, '#')
    vinc = lambda ax, ay, bx, by, top, **kw: c.obj('vinc', ax=ax, ay=ay, bx=bx, by=by, top=top, **kw)
    F1, F2, F3 = 15, 10, 5

    # ---- açılış: şantiyenin kapısı; düşmansız
    c.put(2, S0 - 1, 'P')

    # ---- TANIT: şantiye çiti; vincin kirişine bin, çitin üstünden öbür yana taşısın
    vinc(8, S0 - 3, 26, S0 - 3, 10, v=4.6, wait=1.2)
    c.rect(17, 12, 20, S0 - 1, '=')
    c.row(11, range(17, 21), 'b')
    c.put(32, S0 - 1, 'Q')
    c.put(35, S0 - 1, 'e')

    # ---- GELİŞTİR: A plazasının iskeleti; kancalarla kat kat yukarı
    c.rect(40, F1, 64, F1, '=')
    c.rect(52, F2, 76, F2, '=')
    c.rect(64, F3, 96, F3, '=')
    vinc(36, S0 - 2, 41, F1 - 1, 12, v=4.2, wait=1.2)
    vinc(48, F1 - 2, 54, F2 - 1, 7, v=4.2, wait=1.2, t0=1)
    c.put(51, 6, 'g')                            # altın 1: ikinci kancanın yolunda
    vinc(60, F2 - 2, 68, F3 - 1, 2, v=4.2, wait=1.2, t0=2)
    c.row(F1 - 3, (55, 60), 'b')
    c.put(62, F1 - 1, 'e')
    # gizli (düzenekten): kanca tepeye çıktığında sola atla; iskelenin üstündeki kalıp tahtaları (altın 2)
    c.rect(42, 3, 45, 3, '=')
    c.put(43, 1, 'g')                            # altın 2

    # ---- A'nın çatısı: kayıt noktası; işçinin kahvaltısı (hatıra parçası, demir kirişlerin üstünde)
    # an: işçinin kahvaltı molası: kirişin üstünde sıcak ekmek ve termos; doğan güneş @ 88,3
    c.put(74, F3 - 1, 'Q')
    c.rect(86, F3 - 1, 89, F3 - 1, '=')
    c.put(88, F3 - 2, 'h')
    c.row(F3 - 3, range(78, 85, 3), 'b')

    # ---- TERS KÖŞE: temel çukurunun üstünde iki vinç havada buluşur; kirişler yan yana gelince öbürüne geç
    c.rect(97, S0, 120, Hm - 1, '.')
    L = 14
    vinc(97, F3 - 1, 107, F3 - 1, 2, v=4.6, wait=1.6)
    vinc(111, F3 - 1, 121, F3 - 1, 2, v=4.6, wait=1.6, t0=L / 4.6 + 1.6)
    c.row(1, range(100, 122, 3), 'b')
    c.rect(121, F3, 140, F3, '=')
    c.rect(121, F3 + 1, 121, S0 - 1, '=')
    c.put(130, F3 - 1, 'Q')
    c.put(136, F3 - 4, 'm')

    # ---- SINA: B'nin çatısından vinçle meydana; çukurun üstünde iki kanca, ortada direk
    vinc(141, F3 - 1, 150, S0 - 2, 2, v=4.4, wait=1.2)
    c.rect(158, S0, 182, Hm - 1, '.')
    vinc(156, S0 - 2, 165, S0 - 4, 13, v=4.4, wait=1)
    c.rect(169, S0 - 3, 170, Hm - 1, '=')
    c.put(169, S0 - 4, 'e')
    vinc(173, S0 - 4, 182, S0 - 2, 13, v=4.4, wait=1, t0=1.5)
    c.put(170, 10, 'g')                          # altın 3: direğin üstünde, yüksekte
    c.row(S0 - 6, range(160, 182, 4), 'b')

    # ---- meydan: M5 girişi, DEPLOY
    c.put(188, S0 - 1, 'E')
    c.put(196, S0 - 1, 'R')
    c.put(203, S0 - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    rows = c.rows()
    rows = [r + ('=' * len(room[0]) if y < Hm - 14 else room[y - (Hm - 14)]) for y, r in enumerate(rows)]
    vcam = [[0, 0, Hm - 14, 10], [W, Hm - 14, Hm - 14]]
    return {'map': rows, 'room': W, 'vcam': vcam, 'objs': c.objs, 'blok': 'beton'}


# ---------------------------------------------------------------- 12-3
def bolum_12_3():
    """Eve giden yol: çatıdan çatıya, her dünyadan bir düzenek, dünyaların sırasıyla. Sonda kendi apartmanının
    dar çatısı (18 karo; su depolarının üstünde uzun bir iskele): Teknik Borç."""
    W, Hm, FL = 215, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    gap = lambda x0, x1: c.rect(x0, FL, x1, Hm - 1, '.')

    # açılış: komşu çatının su deposunun üstünden
    opening(c, 'sekiden')

    # 1 Maslak: soğutma fanı seni duvarın üstüne kaldırır
    c.put(13, FL, 'F'); c.put(14, FL, 'F')
    c.rect(16, 5, 19, FL - 1, '=')
    c.put(17, 4, 's')
    stairs_down(c, 20, 4, 7, FL)
    # 2 Tünel: palanga; karşıda sırtında sandık taşıyan yük bug'ı
    gap(26, 37)
    c.obj('palanga', xa=27, xb=33, y=9, r=2)
    c.put(41, FL - 1, 'a')
    # 3 Şişli: asansör apartmanın çatı katına çıkarır
    c.obj('asansor', x=45, floors=[5, FL], start=1)
    c.rect(45, FL, 47, FL, '.')
    c.rect(48, 5, 55, FL - 1, '=')
    c.row(4, range(49, 55, 2), 'b')
    stairs_down(c, 56, 5, 6, FL)
    c.put(62, FL - 1, 'Q')
    # 4 Üsküdar: gazete bayiinin tentesi seker; tentenin üstünde martı
    gap(66, 75)
    c.row(10, range(68, 71), 'k')
    c.put(72, 4, 'm')
    # 5 Ataşehir: borsa panoları yanıp söner
    gap(78, 90)
    for k, x in enumerate((79, 83, 87)):
        c.obj('pano', x0=x, x1=x + 1, y=10 - k % 2, per=3, on=1.7, ph=k * 0.33)
    c.put(84, 5, 'g')                            # altın 1
    # 6 Yerebatan: çatıdaki su deposunda sandal
    # an: çatıda su deposuna bakan kapıcı @ 98,9
    gap(94, 106)
    c.obj('su', x0=94, x1=107, y=12.25)
    c.obj('sandal', x=94, y=12, x0=94, x1=104)
    # 7 Köprü: yan rüzgâr; bacaların arkası korunaklı
    gap(110, 123)
    c.row(10, [x for x in range(110, 124) if x not in (114, 115, 119, 120)], '-')
    for x in (112, 117, 122):
        c.rect(x, 5, x + 1, 7, '=')
    c.obj('ruzgar', x0=108, x1=126, v=-8, per=3.2, on=1.2)
    # 8 Eyüp: çamaşır ipi; yüksekten düşen çok yükseğe seker
    c.obj('ip', x0=128, x1=133, y=10)
    c.put(130, 2, 'g')                           # altın 2: ipin sektirdiği en yükseğe, çatı antenine
    c.rect(135, 6, 139, FL - 1, '=')
    stairs_down(c, 140, 5, 6, FL)
    c.put(147, FL - 1, 'Q')
    # 9 Şile: köpük baloncukları asansör gibi kaldırır
    c.obj('kopuk', x=151, y=FL - 1, every=1.3, v=1.4, top=3)
    c.rect(153, 4, 157, FL - 1, '=')
    stairs_down(c, 158, 4, 7, FL)
    # 10 Sanayi: ters bant, iki pres
    c.obj('bant', x0=163, x1=177, y=FL, v=-2.5)
    c.obj('pres', x=167, w=2, top=4, bot=FL - 1, per=2.8)
    c.obj('pres', x=173, w=2, top=4, bot=FL - 1, per=2.8, ph=0.5)
    c.put(176, FL - 1, 'v')
    # 11 Çamlıca: sis ve görünmez cam köprü
    gap(180, 192)
    c.obj('cam', x0=180, x1=192, y=FL)
    c.obj('sis', x0=176, x1=196, w=10, per=7)
    c.put(186, 7, 'g')                           # altın 3: cam köprünün üstünde
    # ---- kendi apartmanının çatısı: kayıt noktası, Teknik Borç (dar çatı; su depolarının üstünde uzun bir iskele)
    c.put(194, FL - 1, 'Q')
    ar = arena(c, 196, 'two-tier', width=18)
    assert ar['R'] == W - 1
    return {'map': c.rows(), 'objs': c.objs, 'blok': 'beton'}


def build(sec, room=None):
    return [lambda: bolum_12_1(room), lambda: bolum_12_2(room), bolum_12_3][sec]()
