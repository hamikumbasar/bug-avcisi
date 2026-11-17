"""Bug Avcısı: İstanbul — Şişli'nin elle tasarlanmış üç bölümü.

  3-1 Mecidiyeköy Meydanı: üst geçidin kopuk yerlerini trafikteki araçların tavanından geçmek
                           (yaya ışığı yanınca araçlar durur, sıkışan trafik köprü olur; ışık dönünce akar).
                           Kırmızıda bekleyen kibar bug'lar; meydanda düşmansız bir ara, gizli yol otobüsün tavanından
  3-2 Plaza Lobisi:        TEK UZUN FİKİR: plazanın içinde kat kat yukarı. Kabine binince sonraki kata giden
                           asansörler, çağırma sensörleri, döner kapılar; ekspres asansör son katı geçip makine
                           dairesine çıkar (hatıra: temizlik görevlisinin anahtar destesi). Bölüm çatı katında biter
  3-3 Mesai Sonu:          yalnız yanına gelince yanan sensörlü lambalar, fotokopi makinesinin çakan ışığı (çakınca
                           görünen raflar gizli yoldur); Spam Kraliçesi bölümün ortasında, ardından ışıkları teker teker
                           sönen boş katta sakin bir yürüyüş
Şişli'nin imza düşmanı döngü (o): döner kapıların, kopuk kabloların dönen kıvılcımı.
Çizim ajanı için küçük anların yerleri "# an:" yorumlarındadır.
"""
from elle import Canvas, arena, opening


def stairs(c, x, n, base, ch='='):
    for i in range(n):
        c.rect(x + i, base - 1 - i, x + i, base - 1, ch)


def stairs_down(c, x, n, top, base, ch='='):
    """sağa doğru inen basamaklar: ilk sütunun tepesi top+1"""
    for i in range(n):
        c.rect(x + i, top + 1 + i, x + i, base - 1, ch)


# ---------------------------------------------------------------- 3-1
def bolum_3_1(room):
    W, Hm, FL, DK = 208, 14, 12, 8      # DK: üst geçidin güvertesi
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')

    # ---- açılış: metro çıkışının sundurmasının üstünde başlanır; düşman yok, çarklar üst geçidin merdivenine götürür
    opening(c, 'sekiden')
    c.row(9, range(8, 12), 'b')
    stairs(c, 15, 4, FL)

    # ---- TANIT: üst geçidin kopuk yeri; yaya ışığı yanınca araçlar durur, sıkışan otobüsün tavanından geç.
    # aşağıda kibar bug kırmızıda bekler, yeşilde karşıya geçer
    c.row(DK, range(19, 31), '-')
    c.row(DK, range(38, 50), '-')
    c.obj('yol', x0=21, x1=50, y=FL, dir=-1, every=2.0, v=5, kinds=['otobus', 'taksi', 'dolmus'],
          light={'x': 28, 'w': 2, 'per': 8, 'green': 4.5})
    c.obj('kibar', x=34, y=FL - 1)
    c.row(6, range(32, 37), 'b')
    c.rect(50, DK + 1, 51, FL - 1, '=')
    c.put(50, DK - 1, 'Q')                       # kayıt: üst geçidin ayağında

    # ---- GELİŞTİR: araçlar ileri akıyor; geçen aracın tavanına atla, karşıya taşın
    c.row(DK, range(52, 59), '-')
    c.row(DK, range(65, 71), '-')
    c.row(DK, range(79, 96), '-')
    c.obj('yol', x0=52, x1=96, y=FL, dir=1, every=2.6, v=4, kinds=['taksi', 'dolmus', 'otobus'])
    c.row(5, range(60, 64), 'b'); c.row(5, range(72, 78), 'b')
    c.put(86, 4, 'U')
    c.put(90, DK - 1, 'e')
    c.rect(96, DK + 1, 97, FL - 1, '=')

    # ---- TERS KÖŞE: üst geçit bitti; tek yol sıkışan trafiğin tavanları. ışık dönünce trafik geri akar
    c.obj('yol', x0=98, x1=128, y=FL, dir=-1, every=1.6, v=5, kinds=['otobus', 'dolmus', 'taksi', 'dolmus'],
          light={'x': 97, 'w': 1, 'per': 10, 'green': 6.5})
    c.put(110, 3, 'g')                           # altın 1: sıkışık trafiğin üstünde
    c.row(6, range(101, 121, 3), 'b')
    c.row(DK, range(123, 131), '-')
    stairs_down(c, 131, 4, DK, FL)

    # ---- meydan: düşmansız sakin ara. kayıt noktası, M2 girişi, kahve bloğu; saat ekranının üstüne
    # yalnız meydandan geçen otobüsün tavanından çıkılır (altın 2)
    # an: merdivenli araçta bir ekip trafik lambasını değiştirir; bölümün ortasında lamba yanar @ 146,7
    c.put(137, FL - 1, 'Q')
    c.put(142, FL - 1, 'E')
    c.text(138, 8, 'CSC')
    c.obj('yol', x0=147, x1=163, y=FL, dir=1, every=4.5, v=3.5, kinds=['otobus'])
    c.row(6, range(151, 155), '-')
    c.put(153, 5, 'g')                           # altın 2: saat ekranının üstünde
    c.row(4, (151, 152), 'b')

    # ---- SINA: yine üst geçit; ışıkta biriken araçlar köprü, sonra akan araçlarla devam. kopuk sinyal
    # kablosunun kıvılcımı altın 3'ün çevresinde döner
    stairs(c, 162, 4, FL)
    c.row(DK, range(166, 170), '-')
    c.row(DK, range(180, 185), '-')
    c.row(DK, range(193, 197), '-')
    c.obj('yol', x0=167, x1=198, y=FL, dir=1, every=2.2, v=5, kinds=['dolmus', 'taksi', 'otobus'],
          light={'x': 180, 'w': 2, 'per': 7, 'green': 3})
    c.obj('kibar', x=184, y=FL - 1)
    c.put(189, 4, 'g')                           # altın 3: ışıktan sonraki boşluğun üstünde
    c.put(187, 5, 'o')
    c.rect(165, DK + 1, 166, FL - 1, '=')
    c.rect(198, DK + 1, 199, FL - 1, '=')
    stairs_down(c, 197, 3, DK, FL)
    c.put(203, FL - 1, 'R')
    c.put(206, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    rows = [r + room[y] for y, r in enumerate(c.rows())]
    return {'map': rows, 'room': W, 'objs': c.objs}


# ---------------------------------------------------------------- 3-2
def lift(c, x, floors, start=None):
    """asansör boşluğu: kabin x..x+2; floors: katların zemin satırları (yukarıdan aşağı).
    en alt katta kabinin altı bir karo çukur: kabin zemine gömülmez (üstündeki kabine binmiş sayılır)"""
    c.obj('asansor', x=x, floors=floors, start=len(floors) - 1 if start is None else start)
    c.rect(x, floors[-1], x + 2, floors[-1], '.')


def bolum_3_2():
    """Plaza Lobisi: tek uzun fikir, plazanın kesiti. 34 satır, bina dolu (=), katlar oyulur.
    Kat zeminleri: lobi 32, 1. kat 27, 2. kat 22, 3. kat 17, 4. kat 12, çatı katı 7; 0-1 çatı.
    Asansörlerle kat kat yukarı, sağa doğru: lobi (tanıt) → ekspres asansör ve cam bölmeler (geliştir) →
    asansörü kapan bug (ters köşe) → kıvılcımlı atriyum ve iki asansör (sına) → çatı katında DEPLOY."""
    W, Hm = 124, 34
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, Hm - 1, '=')
    c.rect(0, 32, W - 1, Hm - 1, '#')
    room = lambda x0, y0, x1, y1: c.rect(x0, y0, x1, y1, '.')

    # ---- lobi (sakin, düşmansız): döner kapıdan girilir, güvenlik bölmesinin önünde tek asansör
    room(0, 28, 21, 31)
    c.put(2, 31, 'P')
    c.put(5, 31, 'y')
    c.row(28, (9, 10), 'I')
    c.obj('doner', x=9, y=32, w=2)
    c.row(29, range(13, 17), 'b')
    # TANIT: bir kat yukarı
    room(22, 23, 44, 26); room(22, 27, 24, 31)
    lift(c, 22, [27, 32])
    c.put(30, 26, 'Q')
    c.put(37, 26, 'e')
    c.row(24, range(33, 37), 'b')

    # ---- GELİŞTİR: ekspres asansör (beş durak). 2. katı cam bölme keser: 3. kattan dolaşılır, 2. katın öbür
    # yarısına inilir. 4. katın ucunda altın 1. ekspres son kata da durmaz: makine dairesine çıkar
    # an: asansör boşluğunda kabinin üstünde çalışan bir teknisyen @ 46,15
    room(45, 2, 47, 27)
    lift(c, 45, [7, 12, 17, 22, 27])
    room(48, 18, 57, 21)
    c.rect(58, 18, 58, 21, 'I')
    c.put(52, 21, 'e')
    room(48, 13, 60, 16)
    c.row(14, range(51, 56), 'b')
    room(59, 18, 60, 21); room(61, 13, 72, 21)
    c.put(66, 15, 'o')                           # kopuk kablonun kıvılcımı, inişin üstünde
    room(48, 8, 58, 11)
    c.put(57, 11, 'g')                           # altın 1: 4. katın ucunda
    c.row(10, range(50, 55, 2), 'b')
    # makine dairesi: ekspres asansörün makinesi; üstünde temizlik görevlisinin unuttuğu anahtar destesi (hatıra)
    room(48, 2, 62, 6)
    c.rect(48, 5, 51, 6, '=')
    c.put(49, 4, 'h')
    c.row(5, range(54, 61, 2), 'b')

    # ---- TERS KÖŞE: kabine binen bug asansörü alıp gider; kata gelince sensör kabini çağırır, bug'ı ez, bin
    room(73, 13, 75, 21)
    lift(c, 73, [17, 22])
    c.put(74, 21, 'e')
    room(76, 13, 89, 16)
    c.put(78, 16, 'Q')
    c.put(84, 16, 'e')
    c.row(14, range(80, 84), 'b')

    # ---- gizli: asansörün öbür yanında döner kapı; cam bölmenin ardındaki dolapta altın 2 ve kahve
    room(90, 3, 92, 16)
    lift(c, 90, [7, 12, 17])
    room(93, 13, 99, 16)
    c.row(13, (93, 94), 'I')
    c.obj('doner', x=93, y=17, w=2)
    c.put(98, 16, 'g')                           # altın 2: dolapta
    c.put(96, 13, 'S')

    # ---- SINA: atriyum. alttan yürü (kıvılcımın altından), ya da asansörle çatı katı hizasından atla;
    # altın 3 kıvılcımın hemen yanında. son asansör çatı katına çıkar
    room(93, 2, 99, 6); room(93, 8, 112, 11); room(100, 2, 112, 7)
    c.row(9, range(103, 108), '-')
    c.put(105, 6, 'o')
    c.put(108, 5, 'g')                           # altın 3
    c.put(102, 11, 'e'); c.put(110, 11, 'e')
    room(113, 3, 115, 11)
    lift(c, 113, [7, 12])
    room(116, 2, 122, 6)
    c.row(4, (117, 118), 'b')
    c.put(120, 6, 'G')

    # binanın dolu kısmı içi boş bir kabuk olur (bir karo kalın duvar ve döşeme): ardında plazanın öbür katları görünür
    g = c.g
    hollow = [(x, y) for y in range(2, 32) for x in range(1, W - 1)
              if all(g[y + dy][x + dx] == '=' for dy in (-1, 0, 1) for dx in (-1, 0, 1))]
    for x, y in hollow:
        g[y][x] = '.'

    vcam = [[0, 0, Hm - 14, 9]]
    return {'map': c.rows(), 'vcam': vcam, 'objs': c.objs}


# ---------------------------------------------------------------- 3-3
def bolum_3_3():
    W, Hm, FL = 194, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 1, '=')
    c.rect(0, FL, W - 1, Hm - 1, '#')
    lamp = lambda x, **kw: c.obj('lamba', x=x, y=2, **kw)

    # ---- açılış: asansör holünün yanık lambası; ilk masada mesaiye kalmış bir bug
    c.put(2, FL - 1, 'P')
    lamp(3, always=True)
    for x in (9, 17):
        lamp(x)
    c.put(13, FL - 1, 'u')
    c.put(14, FL - 1, 'w')

    # ---- TANIT: her lamba yanına gelince yanar; karanlıkta kısa devre bekliyor
    for x in (24, 31, 38, 45):
        lamp(x)
    c.row(FL - 1, (29, 30), '^')
    c.row(9, range(34, 37), '-')
    c.row(7, range(34, 37), 'b')
    c.put(42, FL - 1, 'e')
    c.put(50, FL - 1, 'Q')

    # ---- GELİŞTİR: lambalar seyrek; karanlık aralarda kablo çukurları, kopuk kablonun kıvılcımı
    for x in (55, 64, 73, 82):
        lamp(x)
    c.rect(59, FL, 61, Hm - 1, '.')
    c.rect(69, FL, 71, Hm - 1, '.')
    c.put(65, 6, 'o')
    c.row(9, range(76, 79), '-')
    c.put(77, 4, 'g')                            # altın 1: karanlıkta, masanın yukarısında
    c.put(80, FL - 1, 'e')
    c.row(FL - 1, (85, 86), '^')

    # ---- TERS KÖŞE: fotokopi odası; lamba yok, makine çaktıkça her yer bir an aydınlanır.
    # gizli: yalnız çakışlarda görünen raflar tavana çıkar (altın 2)
    c.obj('fotokopi', x=100, y=FL, per=2.4)
    c.rect(93, FL, 95, Hm - 1, '.')
    c.row(FL - 1, (99, 103), '^')
    c.rect(106, FL, 108, Hm - 1, '.')
    c.row(9, range(110, 113), '-')
    c.put(104, FL - 1, 'e'); c.put(111, 8, 'e')
    c.row(8, (97, 98), '-')
    c.row(5, (100, 101), '-')
    c.row(4, range(102, 105), '-')
    c.put(104, 3, 'g')                           # altın 2: rafların ucunda, tavanın dibinde
    c.row(3, (102, 103), 'b')

    # ---- SINA: seyrek lambalar, çukurun üstünde gidip gelen platform, kıvılcım, kısa devreler
    for x in (118, 127, 136):
        lamp(x)
    c.rect(120, FL, 130, Hm - 1, '.')
    c.put(120, FL - 1, 'M')
    c.put(125, 4, 'g')                           # altın 3: karanlık çukurun üstünde
    c.put(133, 7, 'o')
    c.row(FL - 1, (135, 136), '^')
    c.put(139, FL - 1, 'e')
    c.put(141, FL - 1, 'Q')

    # ---- Spam Kraliçesi: bölümün ortasında, iki katlı toplantı salonu (uçan kraliçeye karşı uzun raf);
    # lambalar sürekli yanık. yenilince sağ duvar açılır
    a = 144
    ar = arena(c, a, 'two-tier', 24, top=2, goal=False)
    for x in (a + 5, a + 11, a + 17, a + 22):
        lamp(x, always=True)

    # ---- sakin dönüş: boş kat, ışıklar arkanda teker teker söner; DEPLOY asansörün önünde
    # an: temizlik görevlisi arabasını iter; geçtiği yerde ışıklar söner @ 180,10
    c.put(ar['R'] + 3, FL - 1, 'Q')
    for x in (174, 181, 188):
        lamp(x)
    c.row(10, range(177, 180), 'b')
    c.put(187, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'objs': c.objs, 'dim': True, 'arenaMid': True}


def build(sec, room=None):
    return [lambda: bolum_3_1(room), bolum_3_2, bolum_3_3][sec]()
