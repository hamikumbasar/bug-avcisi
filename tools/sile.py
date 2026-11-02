"""Bug Avcısı: İstanbul — Şile'nin elle tasarlanmış üç bölümü (gece yarısından sonra).

  9-1 Gece Yolu:         ortada kural değişimi. Kasabanın lambalı yolunda araçlar karşıdan gelir (üstünden atla,
                         refüjde bekle; martı refüjü de güvensiz kılar). Köy kahvesinin önündeki sakin cepten sonra
                         lambalar biter: karanlık sahil yolunda araçlar arkadan gelir, onlara binilir; dolmuş durakta
                         dolmadan kalkmaz, çivili yol çalışmasının üstünden tavanında götürür
  9-2 Benzin İstasyonu:  palindrom. Yıkama tüneli → köpük → yağlama kanalı | ortada pompalar, kanopi ve pompacı |
                         kanal → köpük → yıkama tüneli: ikinci yarı aynı düzenekleri ters sırada ve daha sert sorar
  9-3 Fener:             dikey bölüm (24 satır): kayalık sahilden fenerin tepesine ışık basamaklarıyla tırmanılır;
                         ışık düşen basamak belirir, gölge basamağı ışıkta kaybolur. Sonsuz Döngü arenası yarın
                         başında (arenaMid); patrondan sonra fırtına diner, yol fenerin kapısında biter

Şile'nin imza düşmanı martı ('m'): havada süzülür, altından geçene dalar.
"""
import math

from elle import Canvas, arena, opening


# ---------------------------------------------------------------- 9-1
def bolum_9_1(room):
    W, Hm, FL = 232, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    lamp = lambda x: c.obj('lamba', x=x, y=2, always=True)
    yol = lambda x0, x1, d, **kw: c.obj('yol', x0=x0, x1=x1, y=FL, dir=d, **kw)

    # ---- açılış: otobüs durağının sundurmasının altından çıkılır
    opening(c, 'tavan')
    for x in (4, 14):
        lamp(x)

    # ---- TANIT: karşıdan gelen araçlar; farları yaklaştığını gösterir. üstünden atla ya da refüjde bekle
    yol(16, 58, -1, every=3.4, v=4.5, kinds=['taksi', 'taksi', 'dolmus'])
    c.row(9, range(28, 32), '-')
    c.row(9, range(44, 48), '-')
    c.row(7, range(28, 32), 'b')
    c.row(7, range(44, 48), 'b')
    for x in (24, 38, 52):
        lamp(x)

    # ---- GELİŞTİR: otobüs de var; refüjün tepesinde martı bekler (refüj artık güvenli değil)
    yol(60, 100, -1, every=2.6, v=5.5, kinds=['taksi', 'otobus', 'dolmus'])
    c.row(9, range(68, 72), '-')
    c.row(9, range(84, 88), '-')
    c.put(86, 4, 'm')
    c.put(78, 3, 'g')                            # altın 1: refüjler arasında, otobüsün tavanından zıplayınca
    c.row(6, range(69, 72), 'b')
    for x in (66, 80, 94):
        lamp(x)

    # ---- sakin cep: köy kahvesinin önü; araç ve düşman yok. kayıt noktası, kahve bloğu, dolmuş durağı (biniş)
    c.put(105, FL - 1, 'Q')
    c.put(110, 8, 'S')
    c.put(114, FL - 1, 'E')
    c.row(9, range(117, 122), 'b')
    for x in (108, 120):
        lamp(x)

    # ---- KURAL DEĞİŞİR: lambalar biter, sahil yolu. araçlar artık arkadan gelir; tavanlarına binilir.
    # TERS KÖŞE: dolmuş dolmadan kalkmaz: durakta bekler, tavanına binince kalkar, çivili yol çalışmasının
    #            üstünden götürür (kaçırırsan arkasından yenisi gelir). çalışmanın üstünde ilan panosu (altın 2)
    yol(124, 168, 1, every=4, t0=3.9, v=6, kinds=['dolmus'], durak=136)
    c.row(FL - 1, range(138, 158), '^')
    c.rect(150, 7, 152, 7, '=')                  # ilan panosu: yalnız dolmuşun tavanından ulaşılır
    c.put(151, 5, 'g')                           # altın 2
    c.row(8, range(140, 149, 3), 'b')

    # ---- kayıt noktası: yol kenarındaki çeşme; metrodan (dolmuştan) çıkış biraz ileride
    c.put(163, FL - 1, 'Q')
    c.put(170, FL - 1, 'R')

    # ---- SINA: arkadan hızlı araçlar, iki çivili çukur, dalan martılar, bug
    yol(172, 224, 1, every=2.2, v=7.5, kinds=['taksi', 'dolmus', 'taksi', 'otobus'])
    c.row(FL - 1, range(182, 188), '^')
    c.row(FL - 1, range(202, 210), '^')
    c.put(186, 4, 'm')
    c.put(206, 3, 'm')
    c.put(195, FL - 1, 'e')
    c.put(205, 6, 'g')                           # altın 3: ikinci çukurun üstünde, aracın tavanından
    c.row(7, range(183, 188, 2), 'b')
    c.put(227, FL - 1, 'G')                      # yolun kenarında, Şile tabelasının dibinde
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    rows = [r + room[y] for y, r in enumerate(c.rows())]
    return {'map': rows, 'room': W, 'objs': c.objs, 'dim': True}


# ---------------------------------------------------------------- 9-2
def bolum_9_2():
    W, Hm, FL = 188, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    firca = lambda x0, x1, y0, **kw: c.obj('firca', x0=x0, x1=x1, y0=y0, y1=FL - 2, **kw)
    kopuk = lambda x, **kw: c.obj('kopuk', x=x, **kw)
    notch = lambda x: c.rect(x, FL, x + 1, FL, '.')

    # ---- açılış: yağ değişim çukurunun içinden çıkılır
    opening(c, 'cukurdan')

    # ======== A YÜZÜ ========
    # ---- TANIT: yıkama tüneli; fırça gidip gelir, değeni iter. yerdeki oluklara gir, fırça üstünden geçsin
    c.rect(16, 5, 36, 6, '=')
    firca(18, 33, 7, v=2.2)
    notch(22); notch(28)
    c.row(9, range(20, 34, 3), 'b')
    c.put(18, 4, 'g')                            # altın 2: tünelin damının en ucunda; köpükle yükselip geri dönene

    # ---- GELİŞTİR: köpük topu baloncuk üfler; baloncuktan baloncuğa çık, market damına geç
    kopuk(42, y=11, every=1.3, v=1.4, top=1)
    kopuk(47, y=11, every=1.3, v=1.4, top=1, t0=0.65)
    c.rect(51, 4, 58, FL - 1, '=')
    c.row(3, range(52, 58, 2), 'b')
    c.put(44, 1, 'g')                            # altın 1: baloncukların tepesinde

    # ---- TERS KÖŞE: yağlama kanalı; fırçanın tepesine bin, karşıya taşısın. kanalın üstünde martı
    c.rect(61, FL, 75, Hm - 1, '.')
    firca(59, 76, 8, v=2.2)
    c.put(68, 3, 'm')
    c.row(5, range(62, 75, 3), 'b')

    # ======== ORTA: pompalar ve kanopi; düşman yok ========
    # pompacı termosla bekler; kahve bloğu onun yanında. kanopinin ucundaki köpük hortumu damına çıkarır: el feneri orada
    # an: benzin istasyonunda termosla bekleyen pompacı (okra ışık, kanopinin altı) @ 97,10
    c.put(79, FL - 1, 'Q')
    c.rect(86, 4, 102, 4, '-')                   # kanopi (ince çelik saçak: alttan zıplanıp geçilir, üstüne basılır)
    c.row(FL - 1, (89, 90, 98, 99), '=')         # pompa adaları
    c.put(88, 7, 'S')
    kopuk(84, y=11, every=1.6, v=1.3, top=2)
    c.put(94, 3, 'h')
    c.row(2, range(88, 101, 3), 'b')

    # ======== B YÜZÜ (aynı düzenekler ters sırada, daha sert) ========
    # ---- TERS KÖŞE (ayna): daha geniş kanal, daha hızlı fırça, iki martı
    c.rect(109, FL, 125, Hm - 1, '.')
    firca(107, 126, 8, v=2.8)
    c.put(113, 3, 'm'); c.put(122, 3, 'm')
    c.put(128, 8, 'U')
    c.put(131, FL - 1, 'Q')

    # ---- GELİŞTİR (ayna): baloncuklar bu kez çukurun üstünde basamak; yukarı değil karşıya
    c.rect(135, FL, 149, Hm - 1, '.')
    kopuk(137, y=13, every=1.1, v=1.6, top=6)
    kopuk(142, y=13, every=1.1, v=1.6, top=6, t0=0.4)
    kopuk(147, y=13, every=1.1, v=1.6, top=6, t0=0.8)
    c.put(142, 2, 'g')                           # altın 3: ortadaki baloncuğun tepesinden zıplayınca

    # ---- TANIT (ayna) → SINA: iki fırçalı yıkama tüneli, oluklar, bug
    c.rect(153, 5, 175, 6, '=')
    firca(154, 163, 7, v=3)
    firca(164, 174, 7, v=3)
    notch(158); notch(168)
    c.put(171, FL - 1, 'e')
    c.row(9, range(156, 174, 3), 'b')
    c.put(182, FL - 1, 'G')                      # istasyonun çıkışı
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'objs': c.objs, 'blok': 'beton'}


# ---------------------------------------------------------------- 9-3
def bolum_9_3():
    """Dikey: 24 satır. Kayalık sahil 22. satırda, fenerin bulunduğu yar 12. satırda (arena üst 14 satırda)."""
    W, Hm = 200, 24
    c = Canvas(W, Hm)
    ground = lambda x0, x1, top: c.rect(x0, top, x1, Hm - 1, '#')
    isik = lambda x, y, w=2, **kw: c.obj('isik', x0=x, x1=x + w - 1, y=y, **kw)

    def beacon(x, top, steps, per, pad=0.1):
        """kayalıkta işaret feneri; ışığı verilen basamakların hepsini tarar"""
        ox, oy = x + 1, top - 0.5
        angs = [math.atan2(y + 0.5 - oy, sx + 1 - ox) for sx, y in steps]
        reach = max(math.hypot(y + 0.5 - oy, sx + 1 - ox) for sx, y in steps) + 2.5
        c.obj('fener', x=ox, y=oy, a0=round(min(angs) - pad, 2), a1=round(max(angs) + pad, 2), per=per, range=round(reach, 1), half=0.26)

    # ---- açılış: kayalık sahil; tepede süzülen martı
    ground(0, 16, 22)
    opening(c, 'sokak', FL=22)
    c.put(11, 17, 'm')

    # ---- TANIT: deniz; ışık düşen basamak belirir. basamaktan basamağa kıyıdaki kayaya
    st = [(19, 21), (23, 20), (27, 19), (31, 18)]
    for x, y in st:
        isik(x, y)
    beacon(25, 11, st, 4.4)
    c.row(16, range(20, 32, 3), 'b')
    ground(35, 46, 18)

    # ---- GELİŞTİR: yarın dibinde uzun boşluk; basamaklar inip çıkarak yükselir, üstte martı
    st = [(48, 17), (52, 15), (56, 16), (60, 14), (64, 15), (68, 13)]
    for x, y in st:
        isik(x, y)
    beacon(57, 6, st, 5)
    c.put(58, 10, 'm')
    c.put(62, 9, 'g')                            # altın 1: basamakların üstünde
    c.row(11, range(49, 66, 4), 'b')
    ground(71, 82, 14)
    c.put(75, 13, 'Q')

    # ---- TERS KÖŞE: gölge basamakları ışık düşünce kaybolur, ışık basamakları belirir; ikisini sırayla kullan.
    #      aşağıda, deniz mağarasının ağzında yalnız karanlıkta görünen bir gölge basamağı (altın 2)
    st = [(85, 13), (89, 12), (93, 13), (97, 12), (101, 13)]
    for k, (x, y) in enumerate(st):
        isik(x, y, inv=(k % 2 == 1))
    isik(88, 17, inv=True)
    c.rect(91, 17, 93, Hm - 1, '#')
    c.put(92, 16, 'g')                           # altın 2: mağaranın ağzındaki kayada
    beacon(93, 5, st + [(88, 17)], 4.6)
    c.row(9, range(86, 103, 4), 'b')
    ground(105, 112, 13)

    # ---- SINA: koy; iki fener, ışık ve gölge basamakları iner sonra çıkar, martılar
    st1 = [(114, 15), (118, 16)]
    st2 = [(122, 15), (126, 13)]
    for x, y in st1:
        isik(x, y)
    isik(122, 15, inv=True); isik(126, 13)
    beacon(119, 7, st1 + st2, 4.2)
    c.put(124, 8, 'm')
    c.put(120, 11, 'g')                          # altın 3: koyun dibinde, iki ışık basamağı arasında
    c.row(12, (115, 126), 'b')
    ground(130, 147, 12)
    c.put(140, 11, 'Q')

    # ---- Sonsuz Döngü arenası: yarın başında, fenerin önündeki düzlük. uzun raf: döngünün sekiz çizdiği yükseklikte
    ar = arena(c, 148, 'two-tier', width=22, goal=False)
    ground(ar['R'], W - 1, 12)

    # ---- dönüş: fırtına diner; kayıt noktası, fenerin kapısında DEPLOY
    c.put(ar['R'] + 3, 11, 'Q')
    c.row(8, range(ar['R'] + 6, ar['R'] + 14, 2), 'b')
    c.obj('fener', x=W - 7, y=1.5, a0=0.3, a1=2.8, per=7)
    # an: Şile Feneri'nin lamba odasında camı silen okra bir siluet (fener hiç sönmez) @ 193,1
    c.put(W - 8, 11, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'vcam': [[0, 0, Hm - 14], [140, 0, 0]], 'objs': c.objs, 'blok': 'kaya', 'arenaMid': True}


def build(sec, room=None):
    return [lambda: bolum_9_1(room), bolum_9_2, bolum_9_3][sec]()
