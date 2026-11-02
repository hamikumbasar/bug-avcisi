"""Bug Avcısı: İstanbul — Maslak'ın elle tasarlanmış üç bölümü.

    bolumler.py bunları 1. dünyanın bölümleri olarak kullanır.

Her bölüm kendi fikrini dört adımda işler (tanıt, geliştir, ters köşe, sına), ama her biri başka biçimde:
  1-1 Büyükdere Caddesi: cam silme sepetleri (aşağı yukarı giden platformlar). Adımlar uzunluk uzunluğa değişir;
                         gizli yol cephenin servis sepetiyle vinç koluna çıkar
  1-2 Toplantı Katı:     PALİNDROM. Kart okuyucu kapıları açar; ortadaki toplantı odasında kural döner ve bölümün
                         ikinci yarısı ilkinin aynası olur: kapılar açık durur, okuyucuya değen önündeki kapıyı kapatır
  1-3 Sunucu Katı:       yerdeki soğutma fanları yukarı iter; sıcak kabinler yakar. Kral Bug basamaklı tahtında
Maslak'ın imza düşmanı spam zarfı (s): sabahın e-postaları sokakta ve ofiste uçuşur.

Harita işaretleri (bolumler.py'deki listeye ek):
  g  altın çark (bölüm başına üç)       V  cam silme sepeti (3 karo)   :  sepetin öbür ucu (aynı sütun)
  z  bankta uyuyan bug                  q  çark hırsızı martı (altındaki çarkı kapar)
  k  gazete bayii (tentesine inen seker) y  saksı    I  cam cephe / cam duvar  t  turnike kolu (küçükken altından geçilir)
  r  kart okuyucu   D  kartla açılan kapı   d  kartla kapanan kapı   u  toplantı masası   w  toplantıdaki bug
  c  kahve makinesi (kahve çıkar)       p  kapak (asma tavan ya da yükseltilmiş taban; vurunca / aşağı basınca açılır)
  F  sürekli çalışan fan   f  aralıklı fan   H  sıcak kabin   J  soğuk kabin   n  kablo kanalında kayan bug
Kapı bağlantıları ve süreleri bölümün links, karanlık arka planlı bölgeler dark listesindedir.
Çizim ajanı için küçük anların yerleri "# an:" yorumlarındadır.
"""


from elle import Canvas, door, arena   # noqa: E402  ortak çizim tuvali


# ---------------------------------------------------------------- 1-1
def bolum_1_1(room):
    """Büyükdere Caddesi. 23 satır: 0-5 çatı üstü gökyüzü, 6-19 cadde bandı, 20-22 çukurların dibi.
    Cadde 18. satırda; kamera çoğu yerde 6. satırdan bakar."""
    W, Hm, ST = 232, 23, 18
    c = Canvas(W, Hm)
    c.rect(0, ST, W - 1, Hm - 1, '#')

    # ---- açılış: metrobüsten inilen kaldırım; ilk ekranda karşıdan uçan bir spam zarfı, çay bloklu sıra
    c.put(3, ST - 1, 'P')
    c.put(9, ST - 1, 'y')
    c.text(13, 14, 'CUC')
    c.put(21, 13, 's')
    c.put(25, ST - 1, 'y')
    c.row(15, range(28, 32), 'b')

    # ---- bankta çay bardağıyla uyuyan bug: yaklaşınca irkilir, kaçar, saksıya çarpıp geri döner
    c.put(37, ST - 1, 'z')
    c.row(14, (40, 41), 'b')
    c.put(46, ST - 1, 'y')

    # ---- TANIT (uzun): temel çukuru ve ilk sepet. Kule A'nın tepesine yalnız sepetle çıkılır; çukura düşen
    # dipte bekleyip sepete biner (çukurun dibi 22. satır)
    c.rect(50, ST, 56, 21, '.')
    c.rect(57, 11, 62, 17, 'I')
    c.put(53, 10, 'V'); c.put(53, 20, ':')
    c.row(9, range(58, 62), 'b')
    c.row(21, (51, 52), 'b')
    c.put(64, ST - 1, 'Q')                       # kayıt: kulenin dibinde, sakin kaldırımda

    # ---- çark hırsızı: sıranın son çarkını kapar; havada ezilirse beş çark bırakır
    c.row(15, range(68, 74), 'b')
    c.put(73, 9, 'q')

    # ---- sakin ara: düşman yok; gazete bayiinin tentesi kule 1'in tepesine kadar sektirir
    # an: cephe temizlik sepeti (BMU) arka plandaki kulede yavaşça iner @ 80,6
    c.put(83, ST - 1, 'k'); c.put(84, ST - 1, 'k')
    c.put(85, 13, 'b'); c.put(86, 11, 'b'); c.put(87, 9, 'b')
    c.rect(87, 11, 92, 17, 'I')

    # ---- GELİŞTİR (kısa): iki kule arasında aynı hızda inip çıkan iki sepet; aşağısı boşluk
    c.rect(93, ST, 103, Hm - 1, '.')
    c.put(94, 10, 'V'); c.put(94, 15, ':')
    c.put(99, 10, 'V'); c.put(99, 15, ':')
    c.row(8, (97, 98), 'b')
    c.rect(104, 11, 109, 17, 'I')
    # altın 1: kule 2'nin tepesinden koşarak uzun atlayış, reklam panosunun üstü
    c.row(12, range(119, 122), '-')
    c.put(120, 11, 'g')

    # ---- cadde: metrobüs durağı, bloklar, saksılar arasında bug ve alçaktan uçan spam
    c.put(114, ST - 1, 'E')
    c.text(123, 14, 'CKC')
    c.put(128, ST - 1, 'y')
    c.put(130, 14, 's'); c.put(134, ST - 1, 'e')
    c.put(137, ST - 1, 'y')
    # gizli yol: cephenin servis sepeti kaldırımdan vinç koluna çıkar (sepetleri atlayan kestirme)
    c.put(140, 15, 'V'); c.put(140, 2, ':')
    c.row(3, range(144, 175), '-')
    c.row(2, range(147, 158, 2), 'b')
    c.put(166, 2, 'g')                           # altın 2: vinç kolunun ucuna doğru
    c.put(152, 0, 'L')                           # kolun üstünde disket bloğu
    c.row(2, range(169, 173), 'b')

    # ---- TERS KÖŞE: kule 3 ile 4 arasında ters yönde giden iki sepet
    c.put(146, ST - 1, '='); c.rect(147, 16, 147, 17, '='); c.rect(148, 15, 148, 17, '=')
    c.rect(149, 14, 154, 17, 'I')
    c.rect(155, ST, 169, Hm - 1, '.')
    c.put(157, 10, 'V'); c.put(157, 16, ':')     # A: tepeden başlar
    c.put(164, 16, 'V'); c.put(164, 10, ':')     # B: dipten başlar
    c.put(161, 7, 'g')                           # altın 3: A tepedeyken zıplayıp B'ye düşerken
    c.rect(170, 11, 175, 17, 'I')

    # ---- cadde: metrobüsten çıkış, kayıt noktası, çok çarklı blok, kahve bloğu, spam sürüsü
    c.put(181, ST - 1, 'R')
    c.put(184, ST - 1, 'Q')
    c.text(189, 14, 'CZC')
    c.put(194, ST - 1, 'y')
    c.put(197, ST - 1, 'e'); c.put(200, 13, 's'); c.put(203, 15, 's')
    c.put(199, 10, 'S')
    c.put(206, ST - 1, 'y')

    # ---- SINA: bitiş merdiveni ve antenin yanından yükselen sepet: tepesinden atlayan antenin ucuna değer
    c.put(210, ST - 1, '='); c.rect(211, 16, 211, 17, '='); c.rect(212, 15, 212, 17, '='); c.rect(213, 14, 213, 17, '=')
    c.put(215, 16, 'V'); c.put(215, 7, ':')
    c.row(6, range(217, 221), 'b')
    c.put(224, ST - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    rows = c.rows()
    # metrobüs binişi: haritanın altındaki 14 satıra eklenir, üstü kapalı
    rows = [r + ('=' * len(room[0]) if y < Hm - 14 else room[y - (Hm - 14)]) for y, r in enumerate(rows)]
    # çatı yolunda kamera ancak oyuncu kulelerin üstüne çıkınca kalkar (ayaklar ekranın 8. satırında)
    vcam = [[0, 6, 6], [49, 6, 9], [57, 6, 6], [138, 0, 6, 8], [176, 6, 6], [W, Hm - 14, Hm - 14]]
    return {'map': rows, 'room': W, 'vcam': vcam}


# ---------------------------------------------------------------- 1-2
def bolum_1_2():
    """Toplantı Katı: palindrom. 14 satır: 0-1 tavan, 2-11 ofis, 12-13 taban. Orta (90) toplantı odası.

    İlk yarı (lobi → toplantı odası): okuyucular D kapılarını açar. Toplantı odasında okuyucu odayı açar ama
    çıkışı kilitler; hatıra parçası (cam çekçeği) odanın pencere pervazında. Odadan sonra her şey aynalanır:
    aynı turnike, aynı cam kabin, aynı raf, ama kapılar d (açık) ve okuyucular önündeki kapıyı kapatır."""
    W, Hm, FL = 180, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 1, '=')
    c.rect(0, FL, W - 1, Hm - 1, '#')
    links = []

    # ================= ilk yarı =================
    # ---- açılış ve TANIT: lobi; okuyucu kapının hemen yanında
    c.put(2, FL - 1, 'P')
    c.put(5, FL - 1, 'y')
    c.put(9, FL - 1, 'r')
    door(c, 12, 9, 11, 2)
    links.append({'r': [9, 11], 'doors': [[12, 9]], 'dur': 3})

    # ---- personel turnikesi: çay bloğu hemen önünde. küçükken kolun altından alt salona, büyükken merdivenle asma kata
    c.put(15, 8, 'U')
    c.put(18, 11, '='); c.rect(19, 10, 19, 11, '='); c.rect(20, 9, 20, 11, '=')
    c.put(23, 9, 'I'); c.put(23, 10, 't')
    c.row(8, range(23, 38), '-')
    c.rect(37, 9, 37, 11, 'I')
    c.row(11, range(24, 37), 'b')
    c.row(6, range(26, 31), 'b')
    c.put(33, 7, 'e')
    c.put(40, FL - 1, 'Q')

    # ---- GELİŞTİR: okuyucu yüksek rafta, kapılar uzakta (koşmak gerekir); yoldaki camlı kabinde altın 1
    c.rect(42, 10, 42, 11, '=')
    c.row(7, range(44, 48), '-')
    c.put(46, 6, 'r')
    c.row(9, range(48, 52), 'b')
    c.row(8, range(54, 58), '=')
    door(c, 54, 9, 11, 9)
    c.rect(57, 9, 57, 11, 'I')
    c.put(55, 11, 'g')
    c.put(60, 6, 's')
    c.put(62, FL - 1, 'e')
    door(c, 66, 9, 11, 2)
    links.append({'r': [46, 6], 'doors': [[54, 9], [66, 9]]})

    # ---- gizli: dolabın tepesindeki okuyucu, asma kattaki arşiv odasının kapısını açar (altın 2, disket)
    c.rect(70, 9, 70, 11, '=')
    c.rect(72, 6, 73, 11, '=')
    c.put(73, 5, 'r')
    c.row(7, range(76, 82), '=')
    door(c, 76, 4, 6, 2)
    c.rect(81, 2, 81, 6, 'I')
    c.put(79, 6, 'g')
    c.put(78, 3, 'L')
    links.append({'r': [73, 5], 'doors': [[76, 4]], 'dur': 4})
    c.row(11, range(76, 81, 2), 'b')

    # ---- TERS KÖŞE (orta): okuyucu toplantı odasının kapısını açar ama çıkış kapısını kilitler; süre bitene dek
    # odada masadaki bug'larla kalınır. hatıra: pencere pervazında, cephe temizlikçisinin unuttuğu cam çekçeği
    # an: camın dışında cephe sepeti asılı, iki temizlikçi cam siler @ 92,3
    c.put(84, FL - 1, 'r')
    door(c, 86, 9, 11, 2)
    c.put(91, FL - 1, 'u')
    for x in (89, 90, 94):
        c.put(x, FL - 1, 'w')
    c.row(8, (88, 89), '-')
    c.row(5, range(91, 94), '-')
    c.put(92, 4, 'h')
    door(c, 96, 9, 11, 2, 'd')
    links.append({'r': [84, 11], 'doors': [[86, 9], [96, 9]], 'dur': 5})

    # ================= ikinci yarı: ayna (x → 180 - x), kural ters =================
    c.put(100, FL - 1, 'Q')
    # ---- arşiv odasının aynası: kapısız cam oda (içi boş masalar), önünde dolap
    c.row(7, range(99, 105), '=')
    c.rect(99, 2, 99, 6, 'I'); c.rect(104, 2, 104, 6, 'I')
    c.rect(106, 10, 106, 11, '=')
    c.rect(108, 8, 109, 11, '=')
    c.row(11, range(100, 105, 2), 'b')

    # ---- GELİŞTİR'in aynası: kapılar açık; yerdeki okuyucuya değen cam kabinin kapısını kapatır (üstünden atla)
    door(c, 114, 9, 11, 2, 'd')
    c.put(118, FL - 1, 'e')
    c.put(120, 7, 's')
    c.put(121, FL - 1, 'r')
    door(c, 123, 9, 11, 9, 'd')
    c.row(8, range(123, 127), '=')
    c.rect(126, 9, 126, 11, 'I')
    c.row(11, (124, 125), 'b')
    links.append({'r': [121, 11], 'doors': [[123, 9], [114, 9]], 'dur': 3})
    # yüksek raftaki okuyucu: altın 3 hemen yanında; rafa çıkan lobinin çıkış kapısını bir süre kilitler
    c.row(9, range(128, 132), 'b')
    c.row(7, range(133, 137), '-')
    c.put(134, 6, 'r')
    c.put(136, 6, 'g')

    # ---- turnikenin aynası: asma kattan inilir; turnike bu kez öbür yönden
    c.put(139, FL - 1, 'Q')
    c.rect(141, 10, 141, 11, '=')
    c.rect(143, 9, 143, 11, 'I')
    c.row(8, range(143, 158), '-')
    c.put(157, 9, 'I'); c.put(157, 10, 't')
    c.row(11, range(144, 157), 'b')
    c.row(6, range(150, 155), 'b')
    c.put(147, 7, 'e')
    c.rect(160, 9, 160, 11, '='); c.rect(161, 10, 161, 11, '='); c.put(162, 11, '=')

    # ---- TANIT'in aynası: lobinin çıkış kapısı; önündeki okuyucunun üstünden atla
    c.put(165, FL - 1, 'r')
    door(c, 168, 9, 11, 2, 'd')
    links.append({'r': [165, 11], 'doors': [[168, 9]], 'dur': 3})
    links.append({'r': [134, 6], 'doors': [[168, 9]], 'dur': 6})
    c.put(175, FL - 1, 'y')

    # ---- bitiş: lobinin çıkışında düz zemin, DEPLOY
    c.put(172, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'links': links}


# ---------------------------------------------------------------- 1-3
def bolum_1_3():
    """Sunucu Katı. 20 satır: 0-1 tavan, 2-11 salon, 12-13 yükseltilmiş taban, 14-17 soğuk hava boşluğu (gizli), 18-19 beton."""
    W, Hm, FL = 209, 20, 12
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 1, '=')
    c.rect(0, FL, W - 1, Hm - 1, '#')

    # ---- açılış: soğuk kabinin tepesinde başlanır; aşağıda kablo kanalından bir spam zarfı gelir
    c.rect(1, 9, 3, 11, 'J')
    c.put(2, 8, 'P')
    c.row(6, (6, 7, 8), 'b')
    c.put(15, 8, 's')
    c.rect(18, 10, 18, 11, 'J')
    c.row(8, (17, 19), 'b')

    # ---- TANIT (kısa): tek fan, yanında boyu aşılamayan kabin; fan tepesine taşır
    c.put(26, FL, 'F'); c.put(27, FL, 'F')
    c.rect(29, 6, 30, 11, 'J')
    c.row(5, (29, 30), 'b')
    c.put(26, 8, 'b'); c.put(27, 6, 'b')
    c.put(36, FL - 1, 'e')

    # ---- GELİŞTİR (uzun): açık taban üstünde fandan fana süzülme
    c.rect(46, FL, 66, Hm - 1, '.')
    for x in (50, 55, 60, 64):
        c.put(x, FL, 'F'); c.put(x + 1, FL, 'F')
        c.put(x, FL + 1, '#'); c.put(x + 1, FL + 1, '#')
        c.row(7, (x, x + 1), 'b')
    c.put(58, 4, 'g')                            # altın 1: iki fanın arasında, yüksekte
    c.put(62, 6, 's')

    # ---- sakin ara: kayıt noktası; raflar
    # an: teknisyen bir sunucunun diskini değiştirir; rafın ışığı kırmızıdan yeşile döner @ 72,8
    c.put(70, FL - 1, 'Q')
    # ---- kablo kanalında sağa kayan bug'lar oyuncunun önüne düşer; ilk sıcak kabin (yanındaki bug ezilince soğur)
    c.row(6, range(78, 93), '-')
    c.put(78, 5, 'n'); c.put(80, 5, 'n')
    c.rect(100, 10, 101, 11, 'H')
    c.put(104, FL - 1, 'e')
    c.put(109, 8, 'S')                           # kahve: sıcak kabinlerin önünde dokunulmazlık

    # ---- TERS KÖŞE: aralıklı fanlar, tepelerinde sıcak kabinler; aradaki ada da sıcak, üstündeki bug ezilince soğur
    c.rect(113, FL, 126, Hm - 1, '.')
    c.put(115, FL, 'f'); c.put(116, FL, 'f'); c.put(115, FL + 1, '#'); c.put(116, FL + 1, '#')
    c.rect(119, 11, 120, 13, 'H')
    c.put(119, 10, 'e')
    c.put(123, FL, 'f'); c.put(124, FL, 'f'); c.put(123, FL + 1, '#'); c.put(124, FL + 1, '#')
    c.rect(114, 2, 117, 4, 'H')
    c.rect(122, 2, 125, 4, 'H')
    c.row(8, (115, 116, 123, 124), 'b')

    # ---- gizli: yükseltilmiş taban kapağından soğuk hava boşluğuna. içeride çark yok: kablo demetleri boyunca
    # kayan bug'lar, fanın tavana ittiği disket bloğu, kablo tavasında altın 2; çıkışta fan kapağa vurdurur
    c.rect(134, 12, 135, 13, 'p')
    c.dark(132, 14, 156, 17)
    c.put(137, 17, 'n'); c.put(140, 17, 'n')
    c.put(144, 18, 'F'); c.put(145, 18, 'F')
    c.put(144, 14, 'L')
    c.row(16, range(148, 151), '-')
    c.put(149, 15, 'g')                          # altın 2: kablo tavasının üstünde
    c.put(153, 18, 'F'); c.put(154, 18, 'F')
    c.rect(153, 12, 154, 13, 'p')
    # üstteki yol: sıcak kabin, bug'lar, kabin yığını
    c.rect(140, 10, 140, 11, 'H')
    c.put(143, FL - 1, 'e')
    c.rect(148, 9, 149, 11, 'J')
    c.put(148, 5, 'K')
    c.put(157, FL - 1, 'e')

    # ---- SINA: iki sıcak kabin arası, tavandaki sıcak kabinin hemen altında altın 3; kayıt noktası biraz önce
    c.put(161, FL - 1, 'Q')
    c.rect(167, 9, 167, 11, 'H')
    c.rect(174, 9, 174, 11, 'H')
    c.put(171, FL - 1, 'e')
    c.rect(170, 2, 171, 4, 'H')
    c.put(170, 6, 'g')
    c.put(164, 7, 's')

    # ---- Kral Bug arenası: basamaklı taht salonu (22 geniş); basamakların arasındaki fanlar
    # (ikinci evrede kesik kesik çalışır) oyuncuyu kralın başına taşır
    ar = arena(c, 186, 'steps', 22, top=2)
    c.put(193, FL, 'F'); c.put(203, FL, 'F')
    assert ar['R'] == W - 1

    vcam = [[0, 0, 0], [132, 0, 6], [158, 0, 0]]
    return {'map': c.rows(), 'vcam': vcam, 'dark': c.darks}


def build(sec, room=None):
    return [lambda: bolum_1_1(room), bolum_1_2, bolum_1_3][sec]()
