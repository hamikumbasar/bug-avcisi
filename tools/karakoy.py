"""Bug Avcısı: İstanbul — Tünel (Karaköy, 1875) dünyasının üç bölümü.

Üç bölüm tek bir öğretme yayıdır ve tek bir yokuştur: deniz kıyısından Beyoğlu'na.
  2-1 Tersane Caddesi (20 satır, iki katlı: cadde ve dükkânların üst kat depoları):
      palanga tanıtılır ve geliştirilir; yük bug'ı ('a') ağırlık olarak işe yarar (kafesli kancada karşı ağırlık);
      ortada düşmansız bir köşe (Bankalar Caddesi, Kamondo Merdivenleri); ters makara; sonunda füniküler ilk kez
      tarifeyle görünür ve istasyonun peronuna taşır. DEPLOY istasyonda, düz yerde.
  2-2 Tünel (32 satır, baştan sona çapraz yokuş, kamera eğimi izler): KURAL ORTADA DEĞİŞİR.
      İlk yarı tarife (vagonlar kendiliğinden gider gelir), orta istasyonda makine durur (sw, kayıt noktası),
      ikinci yarıda vagonları ağırlık oynatır: oyuncunun ağırlığı vagonu çukurun üstünden karşıya taşır.
      Tünel jetonu ('h') vagonların karşılaştığı yerde, duvardaki bakım nişinde; oraya yalnız giden vagondan atlanır.
  2-3 İstiklal (14 satır): makine dairesi, Kilitlenme arenası bölümün ORTASINDA (arenaMid, çukurlu, palanga),
      ardından İstiklal Caddesi'nde sakin bir dönüş ve DEPLOY metro girişinin yanında, düz yerde.

Funi rayı haritada oyulur (funi()): vagonların gövdesi hiçbir karonun içinden geçmez, tavanında duranın başı
tünelin tavanına değmez; rayın altı çukurdur (düşen ölür).
Çizim ajanı için yer işaretleri yorum satırlarında: "# an: <ne> @ x,y".
"""
import math

from elle import Canvas, arena, opening


# ---------------------------------------------------------------- ortak
def funi(c, x0, y0, x1, y1, w=4, head=3, ch=1.6, **kw):
    """Füniküler nesnesini kurar ve rayın yolunu haritada oyar.
    Her sütunda o sütunun üstünden geçen vagon tavanlarının en yükseğinden head satır yukarısı ile haritanın
    dibi arasındaki karolar boşalır (vagon gövdesi + üstündekinin başı + rayın altındaki çukur)."""
    c.obj('funi', x0=x0, y0=y0, x1=x1, y1=y1, w=w, **kw)
    lo, hi = math.floor(min(x0, x1) - w / 2), math.ceil(max(x0, x1) + w / 2)
    for x in range(lo, hi):
        tops = []
        for k in range(401):
            s = k / 400
            cx, cy = x0 + (x1 - x0) * s, y0 + (y1 - y0) * s
            if cx - w / 2 < x + 1 and cx + w / 2 > x:
                tops.append(cy)
        if tops:
            c.rect(x, max(0, math.floor(min(tops)) - head), x, c.h - 1, '.')


# ---------------------------------------------------------------- 2-1
def bolum_2_1(room):
    """Tersane Caddesi. 20 satır: cadde 17. satırda; 11. satırda dükkânların üst kat deposu (altı kemerli geçit),
    7. satırda çıkmaların damı. Kamera caddede 6. satırdan bakar, depoya ve damlara çıkınca kalkar."""
    W, Hm, ST = 180, 20, 17
    c = Canvas(W, Hm)
    c.rect(0, ST, W - 1, Hm - 1, '#')

    # ---- açılış (kalıp yok): hırdavatçının loş içinden, kepengin altından çıkılır. tavanında çay
    c.rect(0, 8, 8, 13, '=')
    c.put(5, 13, 'U')                            # dükkânın tavanında çay: ilk güç dükkânın içinde
    c.put(2, ST - 1, 'P')
    # an: esnaf yarı açık kepengin rayını yağlar @ 9,13

    # ---- TANIT (%7): palanga; sol kancaya basınca sağdaki kalkar, kalkan kancadan deponun ağzına
    c.obj('palanga', xa=13, xb=19, y=14, r=2)
    c.row(9, (20, 21), 'b')

    # ---- üst kat deposu: altında kemerli geçit (cadde sürer), üstünde depo; iki yol da ileri gider
    c.rect(24, 11, 58, 12, '=')                  # deponun döşemesi
    c.rect(27, 5, 56, 6, '=')                    # deponun damı
    c.text(32, 8, 'CSC')                         # depoda kahve
    c.row(9, range(28, 31), 'b')
    # GELİŞTİR: döşemedeki yük ağzında iki palanga yan yana; düşen caddeye iner (ölmez)
    c.rect(41, 11, 46, 12, '.')
    c.obj('palanga', xa=41, xb=44, y=11, r=2)
    c.row(8, range(49, 55), 'b')
    c.put(36, ST - 1, 'e')                       # geçitte bug
    c.put(52, ST - 1, 'a')                       # geçitte yük bug'ı: ağır, yavaş
    c.row(15, range(44, 48), 'b')

    # ---- karşı ağırlık (%33): asılı kafeste bir kanca; içine düşen yük bug'ı (1,5) kafesten çıkamaz,
    # kancayı indirir, öbür kanca yukarıda kalır. oyuncu binince ancak yarıya iner: çıkmanın damına sıçranır.
    # yük bug'ı ezilirse öbür kanca oyuncuyla dibe iner (altın 1 kaçar, yol sürer)
    c.rect(60, 8, 60, 13, '=')
    c.rect(64, 8, 64, 13, '=')
    c.obj('palanga', xa=61, xb=67, y=11, r=2)
    c.put(62, 9, 'a')
    c.rect(72, 7, 86, 7, '=')                    # çıkmanın damı (altından cadde geçer)
    c.row(6, range(74, 79), 'b')
    c.put(82, 6, 'g')                            # altın 1: çıkmanın damında
    # an: kafesli palanga, zincir torbası @ 62,8

    # ---- cadde: yük bug'ı, bloklar, T1 tramvay durağı
    c.put(75, ST - 1, 'e')
    c.put(88, ST - 1, 'a')
    c.text(90, 13, 'CKC')
    c.put(96, ST - 1, 'E')

    # ---- sakin ara (%57): Bankalar Caddesi köşesi; düşman yok. kayıt noktası düzeneğin önünde değil, köşede
    c.put(103, ST - 1, 'R')
    c.put(106, ST - 1, 'Q')
    # an: gölgede bir sandık, sağ yukarıda Galata Kulesi'nin silueti @ 110,16
    # Kamondo Merdivenleri: S biçimli çift kollu merdivenin sahanlıkları; tepede altın 2
    c.row(13, range(112, 116), '-')
    c.row(10, range(108, 112), '-')
    c.row(7, range(112, 117), '-')
    c.row(7, range(117, 125), '-')
    c.row(6, range(113, 117), 'b')
    c.put(122, 6, 'g')                           # altın 2: Kamondo'nun üst sahanlığında
    # an: Kamondo Merdivenleri (sahanlıklar 112,13 / 108,10 / 112,7) @ 112,7

    # ---- TERS KÖŞE (%71): tersane kızağı; ters makaralı palanga: basılan kanca kalkar
    c.rect(128, ST, 139, Hm - 1, '.')
    c.obj('palanga', xa=134, xb=129, y=13, r=3, inv=True)
    c.row(8, range(133, 137), 'b')
    c.rect(140, 10, 148, 16, '=')                # rıhtım duvarı
    c.put(144, 9, 'Q')
    c.put(147, 9, 'a')

    # ---- SINA (%86): Tünel'in Karaköy istasyonu; füniküler tarifeyle iner çıkar, peron yukarıda
    # vagonların tavanı peronların bir basamak altında durur: kenarda bekleyen vagonla sürüklenmez
    funi(c, 156, 18, 170, 13, w=4, mode='tarife', per=3, wait=1.5)
    c.put(163, 12, 'g')                          # altın 3: vagon yolun ortasındayken tavanından
    c.rect(172, 12, W - 2, 16, '=')              # peron
    c.rect(160, 4, W - 1, 5, '=')                # istasyonun damı
    c.put(176, 11, 'G')                          # DEPLOY: gişenin yanında, peronda
    # an: eski gişe ve turnike @ 174,11
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    rows = c.rows()
    # T1 binişi: haritanın altındaki 14 satıra eklenir, üstü kapalı
    rows = [r + ('=' * len(room[0]) if y < Hm - 14 else room[y - (Hm - 14)]) for y, r in enumerate(rows)]
    vcam = [[0, 6, 6], [22, 2, 6, 10], [100, 1, 6, 10], [126, 6, 6], [W, Hm - 14, Hm - 14]]
    return {'map': rows, 'room': W, 'vcam': vcam, 'objs': c.objs, 'blok': 'demir'}


# ---------------------------------------------------------------- 2-2
def bolum_2_2():
    """Tünel'in içi: 32 satır, soldan sağa tırmanan çapraz tünel (alt istasyon 29. satırda, üst istasyon 7.).
    İlk yarı tarife, orta istasyonda (sw) makine durur; ikinci yarı ağırlık."""
    W, Hm = 180, 32
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, Hm - 1, '#')             # kaya; tünel ve peronlar içinden oyulur

    # ---- açılış: Karaköy alt istasyonunun peronu; vagon bekliyor (düzenek %0'da, düşman yok)
    c.rect(0, 22, 8, 28, '.')
    c.put(2, 28, 'P')
    # an: alt istasyonun tuğla tonozu ve turnike @ 3,24

    # ---- TANIT: tarifeli füniküler çukurun üstünden yukarı taşır; inen vagon ortada karşılaşır
    # vagonların tavanı her peronun bir basamak altında durur (kenarda bekleyen vagonla sürüklenmez)
    funi(c, 11, 30, 39, 23, w=4, head=7, mode='tarife', per=4, wait=2, sw=92)
    c.put(25, 23, 'g')                           # altın 1: yolun ortasında, vagonun tavanından sıçrayınca

    # ---- birinci sahanlık: virüs, kahve
    c.rect(41, 15, 53, 21, '.')
    c.text(45, 18, 'CSC')
    c.put(49, 21, 'v')
    c.row(17, (51, 52), 'b')

    # ---- GELİŞTİR: daha dik, kısa beklemeli ikinci hat; üst ucu sahanlıktan alçak (vagondan sıçranır).
    # yolun ortasında duvarda bir raf: yalnız geçen vagondan çıkılır, geçen vagona inilir
    funi(c, 56, 23, 80, 17, w=4, head=7, mode='tarife', per=3, wait=0.8, sw=92)
    c.rect(82, 6, 82, 15, '.')
    c.row(17, range(66, 70), '-')
    c.put(67, 16, 'g')                           # altın 3: duvardaki rafta
    c.row(16, range(68, 70), 'b')

    # ---- orta istasyon (%50): makine burada durur. kayıt noktası tam kural değişiminde
    c.rect(83, 6, 98, 12, '.')
    c.put(94, 12, 'Q')
    c.row(9, range(86, 90), 'b')
    # an: orta istasyonun kumanda kabini, makine durunca acil lambaları @ 90,9

    # ---- TERS KÖŞE: makine durdu; vagonları ağırlık oynatır. A'da bir torba (0,1): boşken A sağda, B solda bekler
    # (makine nerede durursa dursun vagonlar uçlara çekilir, B hep orta istasyonun dibindedir; tarife uçlarda
    # uzun bekler, en kötü durumda B dokuz saniyede gelir). B'ye binen ağır gelir: B çukurun üstünden sağa gider,
    # A sola döner. yüksekten binen vagonu birden çeker
    funi(c, 101, 14, 127, 14, w=4, head=7, mode='tarife', per=3, wait=4, ph=0.5, sw=92, loadA=0.1)
    # vagonların karşılaştığı yerde duvardaki bakım nişi: tek acil lambası, altında Tünel jetonu
    c.rect(111, 6, 117, 7, '#')
    c.row(11, range(111, 129), '-')
    c.put(114, 10, 'h')
    # an: bakım nişindeki tek acil lambası (jetonun üstünde) @ 114,8
    # eski havalandırma bacası: nişin ardında tavana açılan cep; altın 2
    c.rect(121, 3, 123, 3, '.')
    c.rect(119, 4, 125, 6, '.')
    c.row(7, range(121, 124), '-')
    c.put(122, 5, 'g')                           # altın 2: bacanın içinde
    c.row(10, range(117, 120), 'b')

    # ---- sağ istasyon, son yokuş: bakım basamakları; yük bug'ları basamaklardan iner
    c.rect(129, 6, 146, 12, '.')
    c.put(135, 12, 'Q')
    c.rect(147, 4, 150, 10, '.')
    c.rect(151, 2, 154, 8, '.')
    c.rect(155, 1, W - 2, 6, '.')
    c.put(153, 8, 'a')
    c.put(162, 6, 'a')
    c.put(165, 2, 'L')                           # üst istasyonda disket
    c.row(4, range(157, 161), 'b')

    # ---- bitiş: Beyoğlu üst istasyonunun peronu; DEPLOY peronda, merdiven yok
    c.put(172, 6, 'G')
    # an: üst istasyonda yanaşmış vagon (süs) @ 168,6
    vcam = [[0, 12, 18, 10], [41, 3, 12, 10], [83, 0, 4, 10], [147, 0, 0, 10]]
    return {'map': c.rows(), 'vcam': vcam, 'objs': c.objs, 'blok': 'demir'}


# ---------------------------------------------------------------- 2-3
def bolum_2_3():
    """Makine dairesi, Tünel Meydanı ve İstiklal. Kilitlenme arenası bölümün ortasında (%20–33),
    patron yenilince sağ duvar açılır; İstiklal'de sakin bir dönüş, DEPLOY metro girişinin yanında."""
    W, Hm, FL = 170, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    # ---- makine dairesi: alçak kapıdan girilir; halat tamburu, volan, kısa bir palanga hatırlatması
    c.rect(0, 0, 24, 1, '=')
    opening(c, 'tavan')
    c.obj('palanga', xa=10, xb=15, y=10, r=2)
    c.rect(19, 6, 22, 6, '=')                    # volanın gövdesi
    c.put(20, 5, 'g')                            # altın 1: volanın üstünde
    c.put(21, FL - 1, 'a')
    # an: büyük halat tamburu ve volan @ 18,10

    # ---- Tünel Meydanı: kayıt noktası, sonra arena
    c.row(9, range(27, 30), 'b')
    c.put(28, FL - 1, 'Q')

    # ---- Kilitlenme: çukurun iki yanında iki gövde; çukurun üstünde palanga kancaları, tepede bir kiriş
    ar = arena(c, 34, 'pit', width=22, pit=6, hoist=FL, goal=False)
    p0, p1 = ar['pit']
    c.row(8, range(p0 + 1, p1), '-')
    c.put(p0 + 2, 7, 'g')                        # altın 2: kirişte, kancadan sıçrayınca

    # ---- İstiklal: patrondan sonra açılan duvarın ardında sakin cadde; az bug, tek tük yürüyen
    x = ar['R'] + 1
    c.put(x + 5, FL - 1, 'Q')
    c.row(9, range(x + 9, x + 14), 'b')
    c.text(x + 16, 8, 'CKC')
    c.put(x + 27, FL - 1, 'e')
    c.put(x + 43, 8, 'L')
    # pasaj girişi: saçak; altın 3 saçağın üstünde
    c.row(9, range(x + 47, x + 50), '-')
    c.row(6, range(x + 51, x + 56), '-')
    c.put(x + 53, 5, 'g')                        # altın 3: pasajın saçağında
    # an: pasaj girişi @ 110,11
    c.put(x + 63, FL - 1, 'v')
    # an: T2 nostaljik tramvay caddeden geçer @ 130,11
    c.row(9, range(x + 75, x + 80), 'b')
    c.put(x + 83, FL - 1, 'a')
    c.put(158, FL - 1, 'G')                      # DEPLOY: metro girişinin yanında, düz yerde
    # an: M2 Şişhane metro girişi @ 162,11
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    assert x + 83 < 158
    return {'map': c.rows(), 'objs': c.objs, 'blok': 'demir', 'arenaMid': True}


def build(sec, room=None):
    return [lambda: bolum_2_1(room), bolum_2_2, bolum_2_3][sec]()
