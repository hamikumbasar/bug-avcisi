"""Bug Avcısı: İstanbul — Eyüp'ün elle tasarlanmış üç bölümü (gece yarısı, oyunun sakin dünyası).

  7-1 Balat Yokuşu: tek uzun fikir: evlerin arasına gerili çamaşır ipleri. Sokak basamak basamak yükselir; ip her
                    adımda başka bir işe yarar (virüsün üstünden aşırır, ipten ipe tırmandırır, çay bloğuna kafa
                    attırır, avludaki derin ip yüksek bir damdan düşeni üst sokağa fırlatır)
  7-2 Teleferik:    dikey bölüm: Eyüp'ten Pierre Loti tepesine teleferikle çıkılır (31 satır, kamera yukarı izler);
                    direğin kolu tavandakini düşürür, ama kolun üstü de basılır (hatıra orada)
  7-3 Tepe:         sessiz tepe: düşman, süre, DEPLOY yok; yavaş bir yürüyüş, birkaç sürpriz, tepede tek kişilik bank

Eyüp'ün imza düşmanı virüs ('v'): yavaş yürür, üstüne basılmaz; ipten sekip üstünden aşılır.
"""
from elle import Canvas, opening, stairs


def stairs_down(c, x, n, top, base, ch='='):
    for i in range(n):
        c.rect(x + i, top + 1 + i, x + i, base - 1, ch)


def house(c, x0, x1, top, base=12):
    c.rect(x0, top, x1, base - 1, '=')


# ---------------------------------------------------------------- 7-1
def bolum_8_1(room=None):
    W, Hm = 176, 14
    c = Canvas(W, Hm)
    ground = lambda x0, x1, top: c.rect(x0, top, x1, Hm - 1, '#')
    ip = lambda x0, x1, y: c.obj('ip', x0=x0, x1=x1, y=y)

    # yokuş: sokak dört basamakta yükselir (12 → 11 → 10 → 9)
    ground(0, 33, 12)
    ground(34, 92, 11)
    ground(93, 122, 10)
    ground(123, W - 1, 9)

    # ---- açılış: kapı eşiğinde (seki) başlanır; eşikten ipe atlayıp virüsün üstünden dama sekilir
    opening(c, 'sekiden')

    # ---- TANIT: eşiğin önünde tek ip; altında virüs (ezilmez). ipe düş, sek, damın üstüne çık
    ip(13, 19, 9)
    c.row(4, range(14, 19, 2), 'b')
    c.put(21, 11, 'v')
    house(c, 22, 29, 6)
    c.row(9, range(20, 22), '-')                 # cumba: ipten sokağa düşen buradan dama çıkar (zeminden 3, cumbadan 3)
    c.put(31, 11, '&')                           # Balat iskelesi: Haliç vapuru Üsküdar'a (iç kapı, alt kat)
    c.row(5, range(23, 29, 2), 'b')

    # ---- GELİŞTİR: inşaat çukurunun üstünde basamak basamak üç ip; ipten ipe tırman, karşı damda bug
    c.rect(38, 11, 58, Hm - 1, '.')
    ip(38, 43, 10)
    ip(46, 51, 8)
    ip(54, 58, 6)
    c.row(4, (40, 48), 'b'); c.row(2, (56,), 'b')
    c.put(52, 1, 'g')                            # altın 1: son ipten tam sekişin tepesinde
    house(c, 59, 67, 4, 11)
    c.row(2, range(61, 67, 2), 'b')
    c.put(65, 3, 'e')
    stairs_down(c, 68, 4, 4, 11)

    # ---- sakin ara: gece hamur yoğuran fırının camı; düşman yok. kayıt noktası burada.
    #      kısa bir ip, üstündeki çay bloğuna sekip kafa atılır
    # an: Balat'ta gece hamur yoğuran bir fırın camı (okra ışık, içeride fırıncı) @ 81,8
    c.put(76, 10, 'Q')
    c.put(72, 10, 'E')                           # Balat'ın teleferik istasyonu: kabinin tavanına çıkılır (bonus biniş)
    c.put(91, 10, 'R')                           # Pierre Loti'nin alt terası; biniş burada biter
    c.row(9, range(78, 84, 2), 'b')
    ip(85, 89, 9)
    c.put(87, 4, 'U')

    # ---- TERS KÖŞE: üst sokağa ip tek başına yetmez. önce yüksek dama çık, oradan avludaki ipe düş:
    #      ne kadar yüksekten düşersen o kadar yükseğe; avlunun ipi seni istinat duvarının üstüne fırlatır
    stairs(c, 93, 3, 10)
    house(c, 96, 101, 3, 10)
    c.put(102, 6, '-')                           # dar balkon: avludan dama geri dönüş
    c.rect(103, 10, 109, 12, '.')
    ip(103, 109, 12)
    c.put(105, 1, 'g')                           # altın 2: damdan düşüp zıplamayı tutanın sekişinin tepesinde
    c.rect(110, 4, 122, Hm - 1, '#')
    c.put(114, 3, 'Q')                           # kayıt noktası: duvarın üstü, Haliç manzarası
    c.row(1, range(116, 121, 2), 'b')
    stairs_down(c, 123, 4, 4, 9)

    # ---- SINA: çukurun üstünde üç ip ve damda virüs; ipten ipe, damdan dama
    c.rect(130, 9, 152, Hm - 1, '.')
    ip(130, 134, 8)
    ip(138, 142, 6)
    ip(146, 150, 8)
    c.put(140, 0, 'g')                           # altın 3: ortadaki ipten tam sekişin tepesinde
    c.row(3, (132, 148), 'b')
    house(c, 153, 159, 4, 9)
    c.put(158, 3, 'v')
    c.row(2, range(154, 159, 2), 'b')
    stairs_down(c, 160, 4, 4, 9)
    c.put(166, 8, 'e')
    c.put(171, 8, 'G')                           # yokuşun tepesindeki meydan; merdivensiz
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    if room is None:
        return {'map': c.rows(), 'objs': c.objs, 'blok': 'ev'}
    rows = [r + room[y] for y, r in enumerate(c.rows())]
    return {'map': rows, 'room': W, 'objs': c.objs, 'blok': 'ev'}


# ---------------------------------------------------------------- 7-2
def pylon(c, x, arm):
    """teleferik direği: kolu kabin tavanının iki üstünde (ayakta duranı düşürür; kolun üstüne basılır)"""
    c.rect(x, arm, x + 1, arm, '=')
    c.obj('direk', x=x, y=arm)


def bolum_8_2():
    """Dikey: 31 satır. Alt istasyon 29. satırda, Pierre Loti'nin tepesi 10. satırda; kamera ayakları izler."""
    W, Hm = 166, 31
    c = Canvas(W, Hm)
    ground = lambda x0, x1, top: c.rect(x0, top, x1, Hm - 1, '#')
    hat = lambda x0, y0, x1, y1, **kw: c.obj('teleferik', x0=x0, y0=y0, x1=x1, y1=y1, **kw)
    liney = lambda x0, y0, x1, y1, x: y0 + (y1 - y0) * (x - x0) / (x1 - x0)

    # ---- açılış: alt istasyonun alçak saçağının altından çıkılır
    ground(0, 21, 29)
    opening(c, 'tavan', FL=29)
    c.put(15, 28, 'v')

    # ---- TANIT: kabinin tavanına bin, yamaçtaki istasyona çık
    hat(19, 29, 44, 23, n=3, v=2.2)
    for x in range(26, 41, 4):
        c.put(x, int(liney(19, 29, 44, 23, x)) - 3, 'b')
    # mezarlık duvarının tepesi: kabinin tavanından zıplayınca (altın 2)
    c.row(21, range(36, 39), '-')
    c.put(37, 20, 'g')
    ground(42, 52, 23)
    c.put(48, 22, 'Q')
    ground(53, 55, 23)
    stairs(c, 53, 3, 23)
    ground(56, 62, 20)

    # ---- GELİŞTİR: daha dik ve hızlı hat; yukarıdaki ara istasyona
    hat(61, 20, 87, 15, n=3, v=2.4)
    c.put(75, 13, 'g')                           # altın 1: hattın ortasında, kabinden zıplayınca
    for x in range(66, 85, 5):
        c.put(x, int(liney(61, 20, 87, 15, x)) - 4, 'b')
    ground(86, 97, 15)

    # ---- sakin ara: ara istasyonun sekisi; düşman yok, disket bloğu
    c.put(90, 14, 'Q')
    c.put(94, 10, 'L')

    # ---- TERS KÖŞE: vadinin üstünde düz hat; direğin kolu tavandakini düşürür. ama kolun tepesi de bir yer:
    #      kabinden kolun üstüne zıpla (hatıra: çaycının son çayı), sonra arkadan gelen kabine in
    hat(96, 15, 125, 15, n=3, v=2.2)
    pylon(c, 110, 13)
    c.put(110, 12, 'h')
    c.row(11, range(100, 108, 2), 'b'); c.row(11, range(114, 122, 2), 'b')
    ground(124, 130, 15)

    # ---- SINA: uzun hat, iki direk; tepedeki istasyona
    hat(129, 15, 158, 10, n=2, v=2.4)
    pylon(c, 138, 11)
    pylon(c, 148, 9)
    c.put(153, 6, 'g')                           # altın 3: ikinci direğin ardında
    c.row(8, range(141, 147, 2), 'b')
    ground(157, W - 1, 10)
    c.put(161, 9, 'e')
    c.put(W - 6, 9, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'vcam': [[0, 0, Hm - 14]], 'objs': c.objs, 'blok': 'celik'}


# ---------------------------------------------------------------- 7-3
def bolum_8_3():
    """Sessiz tepe: düşman, süre, kayıt noktası ve DEPLOY yok; tepedeki tek kişilik bankta biter.
    Yol yürüyerek ve küçük zıplamalarla çıkılır; altınlar yolun kenarındaki küçük sürprizlerde."""
    W, Hm, FL = 112, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')

    c.put(2, FL - 1, 'P')
    c.row(9, (10, 12), 'b')
    stairs(c, 16, 2, FL)
    c.rect(18, 10, 30, FL - 1, '=')
    c.row(7, (22, 24, 26), 'b')
    # çukurun üstüne gerili çamaşır ipi: üstünden yürünür; zıplayıp düşersen seker, yukarıda altın
    c.rect(34, FL, 38, Hm - 1, '.')
    c.obj('ip', x0=34, x1=39, y=12)
    c.put(36, 4, 'g')                            # altın 1: ipin yukarısında
    stairs(c, 45, 2, FL)
    c.rect(47, 10, 58, FL - 1, '=')
    c.put(52, 6, 'K')
    c.put(52, 2, 'g')                            # altın 2: kutunun üstünde
    stairs(c, 59, 3, FL)
    c.rect(62, 9, 74, FL - 1, '=')
    # bahçe duvarından taşan incir dalı: üstüne çıkılır
    c.row(6, range(66, 69), '-')
    c.put(67, 2, 'g')                            # altın 3: dalın üstünden zıplayınca
    c.rect(75, 8, 104, FL - 1, '=')
    c.row(5, (80, 82, 84), 'b')
    # an: titreyen sokak lambası burada sabit yanıyor (7-1 ve 7-2'de titriyordu; değiştireni görmeyiz) @ 90,2
    c.put(96, 7, 'W')                            # tek kişilik bank
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'objs': c.objs, 'blok': 'tas'}


def build(sec, room=None):
    return [lambda: bolum_8_1(room), bolum_8_2, bolum_8_3][sec]()
