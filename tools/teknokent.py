"""Bug Avcısı: İstanbul — Teknokent'in elle tasarlanmış üç bölümü (öğle; Maslak'ın Ar-Ge kampüsü).

Ana yolda Maslak'tan hemen sonra gelir: sabahın plazalarından öğle vaktinin Ar-Ge kampüsüne. Her bölüm kendi fikrini
dört adımda işler (tanıt, geliştir, ters köşe, sına):
  13-1 Kampüs:            teslimat dronları sabit hatlarda uçar: kalkış pedinde belirir, hattın sonundaki şarj yuvasına
                          girip kaybolur. Güvertesine bin, yuvaya girmeden in. Avlu çukuru (tanıt), Ar-Ge bloğunun çatısına
                          çıkıp derin boşluğa inen hatlar (geliştir), şarj kulesi: hat kulenin duvarına girer, son anda
                          tepesine sıçra (ters köşe), uzun boşlukta üç hat arası aktarma (sına). Servis durağı meydanda
  13-2 Derleme Hattı:     yazılımın sürüm hattı, istasyon istasyon: DERLE (sıcak derleme fırınlarının altında yürüyen bant),
                          TEST (test panoları: yeşil yanınca basılır, kırmızı titreyip söner), yapı deposu (hatıra:
                          nöbetçi mühendisin çağrı cihazı), PAKETLE (preslerin altında bant, kolilerin tepesi), GERİ ALMA
                          (bant ters akar: akıntıya karşı), DAĞIT (DEPLOY şalteri yük asansörünü çalıştırır)
  13-3 Test Laboratuvarı: test istasyonları: rüzgâr tüneli (esen yan rüzgârla uzun atlayış, sonra karşı rüzgâr), titreşim
                          masaları (inip kalkan tablalar, altında kısa devre), robot kol (test kartını çukurun öbür yanına
                          taşır), Heisenbug: bakınca kaybolan, arkanda beliren hata
İmza düşmanı: spam zarfı ve kıvılcım (o): kampüsün e-postaları ve kopuk test kabloları.
Çizim ajanı için küçük anların yerleri "# an:" yorumlarındadır.
"""
from elle import Canvas, arena, opening


def stairs(c, x, n, base, ch='='):
    for i in range(n):
        c.rect(x + i, base - 1 - i, x + i, base - 1, ch)


# ---------------------------------------------------------------- 13-1
def bolum_13_1(room):
    """Kampüs. 14 satır, zemin 12. satırda. Dron hatları teleferik hattı gibi işler (look='drone'): hat başında belirir,
    sonunda kaybolur; güverte hattın noktasıdır (ayaklar orada)."""
    W, Hm, FL = 212, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    pit = lambda x0, x1: c.rect(x0, FL, x1, Hm - 1, '.')
    hat = lambda x0, y0, x1, y1, **kw: c.obj('teleferik', x0=x0, y0=y0, x1=x1, y1=y1, look='drone', **kw)
    liney = lambda x0, y0, x1, y1, x: y0 + (y1 - y0) * (x - x0) / (x1 - x0)

    # ---- açılış: kampüsün kapısı; saksılar, ilk çarklar. düşman yok
    opening(c, 'sokak')
    c.put(6, FL - 1, 'y')
    c.row(9, range(9, 13), 'b')

    # ---- TANIT: avlu çukuru; tek yavaş hat. pedde beliren dronun güvertesine bin, karşı yakada in
    # an: avlunun kenarında dron teknisyeni tableti tutar, kalkan dronu izler @ 13,11
    pit(17, 28)
    hat(14.5, 9, 31, 9, n=2, v=1.8)
    c.row(6, range(19, 28, 2), 'b')
    c.put(33, FL - 1, 'Q')
    c.put(40, FL - 1, 'e')

    # ---- GELİŞTİR: Ar-Ge bloğunun çatısına çıkan hat; çatıdan derin boşluğun üstünden inen hat, spam zarfları
    c.rect(56, 5, 68, FL - 1, '=')               # Ar-Ge bloğu A: çatı 5. satırda
    hat(46, 11, 57, 4, n=3, v=2.0)
    for x in range(48, 56, 3):
        c.put(x, int(liney(46, 11, 57, 4, x)) - 3, 'b')
    c.put(61, 4, 'Q')                            # kayıt: çatıda
    c.row(2, range(62, 67, 2), 'b')
    pit(69, 86)
    hat(69.5, 5, 90, 10, n=3, v=2.4)
    c.put(79, 4, 'g')                            # altın 1: inen hattın ortasının üstünde, dronun güvertesinden zıpla
    c.put(75, 2, 's')
    c.put(84, 3, 's')

    # ---- kampüs meydanı: sakin ara. servis durağı (bonus biniş), kahve bloğu, gizli disket
    # an: güneş paneli saçağının altında öğle arasındaki iki mühendis dizüstüne eğilmiş @ 100,11
    c.put(96, FL - 1, 'E')
    c.text(99, 8, 'CSC')
    c.put(104, 8, 'X')

    # ---- TERS KÖŞE: şarj kulesi. hat kulenin duvarına, şarj yuvasına girer: dron kaybolur, kule duvarı itip düşürür.
    # yuvaya varmadan güverteden kulenin tepesine sıçra; kulenin öbür yanından çıkan dronlarla in
    c.rect(118, 3, 123, FL - 1, '=')             # şarj kulesi: tepe 3. satırda
    hat(106, 11, 117.5, 4, n=3, v=2.2)
    for x in (109, 112, 115):
        c.put(x, int(liney(106, 11, 117.5, 4, x)) - 3, 'b')
    c.put(120, 2, 'g')                           # altın 2: kulenin tepesinde
    c.put(122, 2, 'b')
    pit(124, 136)
    hat(124.5, 4, 140, 11.5, n=3, v=2.2)
    c.put(131, 2, 'o')                           # kopuk test kablosunun kıvılcımı: inişin üstünde

    # ---- SINA: uzun boşluk, üç hat: hızlı düz hat, ondan çıkan yukarı hat, ara pedden inen hat. kıvılcım ve spam
    c.put(144, FL - 1, 'Q')
    c.put(146, 8, 'U')
    pit(150, 187)
    hat(147, 10, 166, 10, n=2, v=3.0)
    hat(163, 10, 176, 5, n=2, v=2.2)
    c.row(5, range(176, 180), '-')               # ara ped
    hat(179.5, 5, 193, 10, n=2, v=2.4)
    c.put(156, 6, 'g')                           # altın 3: hızlı hattın üstünde
    c.row(7, range(167, 174, 3), 'b')
    c.put(171, 2, 'o')
    c.put(158, 3, 's')
    c.row(3, (177, 178), 'b')

    # ---- son: servisin varış durağı ve DEPLOY
    c.put(196, FL - 1, 'R')
    c.put(205, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    rows = [r + room[y] for y, r in enumerate(c.rows())]
    return {'map': rows, 'room': W, 'objs': c.objs}


# ---------------------------------------------------------------- 13-2
def salter(c, x, y, grp, on=None):
    kw = {} if on is None else {'on': on}
    c.obj('salter', x=x, y=y, grp=grp, **kw)
    if y + 1 < 12:
        c.rect(x, y + 1, x, 11, '=')


def bolum_13_2():
    """Derleme Hattı: 0-1 tavan, 2-11 salon, 12-13 döşeme. İstasyonlar soldan sağa: DERLE, TEST, yapı deposu (hatıra),
    PAKETLE, GERİ ALMA, DAĞIT. DEPLOY üst katta, yük asansörüyle çıkılır."""
    W, Hm, FL = 198, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 1, '=')
    c.rect(0, FL, W - 1, Hm - 1, '#')
    bant = lambda x0, x1, y, v: c.obj('bant', x0=x0, x1=x1, y=y, v=v)
    koli = lambda x, y, **kw: c.obj('koli', x=x, y=y, **kw)
    pres = lambda x, top, bot, **kw: c.obj('pres', x=x, top=top, bot=bot, **kw)
    pano = lambda x0, y, **kw: c.obj('pano', x0=x0, x1=x0 + kw.pop('w', 3) - 1, y=y, sym='test', **kw)

    # ---- açılış: hattın girişi, alçak saçağın altından
    opening(c, 'tavan')

    # ---- DERLE (TANIT): bant sağa taşır; başının üstünde sıcak derleme fırınları. zıplarsan yanarsın:
    # çarklar fırınların arasında, yalnız aralıkta zıpla
    bant(10, 41, FL, 2.4)
    for x0 in (15, 24, 33):
        c.rect(x0, 8, x0 + 3, 9, 'H')
    c.row(8, (20, 21, 29, 30, 38, 39), 'b')
    koli(10, 11, every=3.2, max=4)
    c.put(45, FL - 1, 'Q')

    # ---- TEST (GELİŞTİR): test panoları. yeşil yanınca üstüne basılır; kırmızı titreyince söner. iki ritim:
    # biri sönerken öbürü yanar. altta derin boşluk (başarısız yapının çöpü)
    c.rect(49, FL, 75, Hm - 1, '.')
    for k, x in enumerate(range(50, 74, 5)):
        pano(x, 9 if k % 2 == 0 else 8, per=3.0, on=1.8, ph=0 if k % 2 == 0 else 0.5)
    c.row(5, range(52, 72, 5), 'b')
    c.put(63, 5, 'g')                            # altın 1: iki panonun arasında, yukarıda; yanarken art arda zıpla
    c.put(80, FL - 1, 'e')
    c.put(84, 6, 's')

    # ---- yapı deposu: sakin, düşmansız. raflarda sürüm kolileri; iki ince rafla köşeye: nöbetçinin çağrı cihazı
    # an: nöbetçi mühendis telefonunu kulağına dayamış, rafların arasında yürür @ 96,11
    c.put(90, FL - 1, 'Q')
    c.row(9, range(94, 97), '-')
    c.row(6, range(98, 101), '-')
    c.rect(101, 2, 104, 5, '=')
    c.rect(101, 3, 102, 4, '.')
    c.put(101, 4, 'h')
    c.row(10, range(106, 110), 'b')

    # ---- PAKETLE (TERS KÖŞE öncesi): bant preslerin altından akar; pres kolileri ezer. kalkan presin tepesine bin
    # (altın 2 tavana yakın, presin tepesinden)
    bant(112, 140, FL, 2.2)
    koli(112, 11, every=2.4)
    pres(117, 4, FL - 1, per=3.4)
    pres(125, 4, FL - 1, per=3.4, ph=1.1)
    pres(133, 4, FL - 1, per=3.4, ph=2.2)
    c.put(126, 3, 'g')                           # altın 2: ortadaki pres kalkınca tepesinde
    c.row(7, (121, 129, 137), 'b')

    # ---- GERİ ALMA (TERS KÖŞE): sürüm geri alınıyor; bant ters akar, kolileri sana doğru taşır. koliye bas, akıntıya
    # karşı koş; ortada kısa devre
    bant(143, 168, FL, -2.8)
    koli(168, 11, every=1.8, max=6)
    c.row(8, range(150, 162, 3), 'b')
    c.put(160, FL - 1, 'e')

    # ---- DAĞIT (SINA): DEPLOY şalterine bas, yük asansörü kalkar; üst katta DEPLOY. asansörün yolunda kıvılcım
    c.put(171, FL - 1, 'Q')
    salter(c, 175, 10, 'd', on=False)
    c.obj('ray', x=179, y0=4, y1=11, w=3, grp='d', v=2.2)
    c.put(177, 6, 'o')
    c.rect(182, 5, W - 2, 5, '=')                # üst kat
    c.row(3, range(184, 189, 2), 'b')
    c.put(190, 2, 'g')                           # altın 3: üst katta, DEPLOY'dan önce, zıplayınca
    c.put(194, 4, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'objs': c.objs}


# ---------------------------------------------------------------- 13-3
def bolum_13_3():
    """Test Laboratuvarı: 0-1 tavan, 2-11 salon, 12-13 döşeme. Test istasyonları sırayla, sonda Heisenbug'ın arenası."""
    W, Hm, FL = 210, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 1, '=')
    c.rect(0, FL, W - 1, Hm - 1, '#')
    pit = lambda x0, x1: c.rect(x0, FL, x1, Hm - 1, '.')

    # ---- açılış: test masasının sekisinden inilir
    opening(c, 'sekiden')

    # ---- RÜZGÂR TÜNELİ (TANIT): yan rüzgâr belli aralıkla eser; esince uzun atlanır. önce güvenli çukur
    c.obj('ruzgar', x0=12, x1=48, v=5, per=4, on=2.2)
    c.rect(18, FL, 25, FL, '.')                  # sığ çukur: düşen yürüyerek çıkar
    pit(32, 41)
    c.row(8, range(33, 41, 2), 'b')
    c.put(46, FL - 1, 'Q')

    # ---- GELİŞTİR: karşı rüzgâr: geriye iter; esmediği anı bekle. tavandaki fanlar değil, yerdeki fanlar yukarı iter
    c.obj('ruzgar', x0=50, x1=82, v=-4.5, per=3.6, on=1.6, ph=1)
    pit(56, 62)
    c.put(66, FL - 1, 'f')                       # aralıklı fan: açıkken süzül, sağdaki rafa kay
    c.rect(68, 6, 73, 7, '=')                    # fanın yanındaki raf: zıplayarak çıkılmaz
    c.row(5, range(68, 72), 'b')
    c.put(72, 5, 'g')                            # altın 1: fanla çıkılan rafta
    pit(76, 81)
    c.put(86, FL - 1, 'e')

    # ---- TİTREŞİM MASALARI: inip kalkan tablalar; altta kısa devreli döşeme
    c.put(90, FL - 1, 'Q')
    c.row(FL - 1, range(95, 117), '^')
    for x in (96, 102, 108, 114):
        c.put(x, 7, 'N')
    c.row(4, range(98, 115, 4), 'b')
    c.put(105, 3, 's')

    # ---- ROBOT KOL (TERS KÖŞE): test kartını çukurun öbür yanına taşıyan portal robot; kartın üstüne bin.
    # dönüşte boş gelir: kaçırırsan bekle. üstündeki rayda kıvılcım
    c.put(122, FL - 1, 'Q')
    pit(128, 145)
    c.obj('vinc', ax=124, ay=FL - 1, bx=146, by=FL - 1, top=5, v=3.8, wait=1.2, w=4)
    c.put(137, 2, 'g')                           # altın 2: robotun yolunun tepesinde, karttan zıpla
    c.row(3, (131, 133, 141, 143), 'b')

    # ---- ısı odası (SINA): sıcak test kabinleri (değme) ve soğuk kabinler (basılır). sıcak zeminin üstünde
    # sıcak tavan: tam zıplayış tavana değer, kısa zıpla. yakınında bug ezilirse kabin soğur
    c.rect(151, 10, 152, FL - 1, 'H')
    c.rect(155, 9, 156, FL - 1, 'J')
    c.rect(157, FL - 1, 160, FL - 1, 'H')        # sıcak zemin
    c.rect(157, 2, 160, 3, 'H')                  # sıcak tavan
    c.rect(161, 9, 162, FL - 1, 'J')
    c.rect(164, 9, 166, FL - 1, 'H')
    c.rect(167, 7, 168, FL - 1, 'J')
    c.put(159, 6, 'g')                           # altın 3: sıcak zeminle sıcak tavanın arasında
    c.put(172, FL - 1, 'Q')

    # ---- Heisenbug: iki katlı test salonu; bakınca kaybolur, arkanda belirir. raftan da ateş eder
    arena(c, 176, 'two-tier', 24, top=2)
    c.rect(W - 10, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'objs': c.objs}


def build(sec, room=None):
    return [lambda: bolum_13_1(room), bolum_13_2, bolum_13_3][sec]()
