"""Bug Avcısı: İstanbul — Havalimanı'nın elle tasarlanmış üç bölümü (Sabiha Gökçen; gün batımından akşama).

Ana yolda Şişli'den sonra, Ataşehir'den önce gelir: mesai bitince Asya yakasına, havalimanının bilgi sistemlerine.
Her bölüm kendi fikrini dört adımda işler (tanıt, geliştir, ters köşe, sına):
  14-1 Apron:           yer hizmeti araçları seni taşır. İkram kamyonunun kasası uçağın sırtına kaldırır, uçağın
                        sırtından terminalin çatısına (tanıt); servis kanalının üstünde gidip gelen otonom bagaj
                        arabaları (geliştir); yolcu köprüsü uçağa uzanır ve bu kez araç uçağın kendisidir: sırtına bin,
                        taksi yaparken öbür yakaya taşısın, geri itilmeden in (ters köşe); pist sonundaki yaklaşma
                        ışıkları soldan sağa koşar, ışığın peşinden koş (sına). Apron otobüsü durakta
  14-2 Bagaj Sıralama:  kabarcık sıralaması. Bavul sütunları karşılaştırılır, yanlış sıradakiler yer değiştirir;
                        sıralanınca merdiven olur (tanıt: bekle ve çık; geliştir: çukurun üstünde uzun dizi). Kayıp eşya
                        köşesinde hatıra: bagaj etiketi. Ters köşe: her geçişte en büyük sona kabarır, en uzun sütunun
                        tepesine bin, seni çukurun öbür yanına taşısın. Sına: artan ve azalan iki dizi arka arkaya
  14-3 Güvenlik:        taramaya yakalanma. Kapı dedektörleri (sönükken geç), vücut tarayıcıları (inip kalkan ışın),
                        e-kapılar (sırayla açılır); ışına değmek alarmı çaldırır: kapılar iner, menfezden güvenlik
                        bug'ı düşer. Ters köşe: alarmda açılan acil çıkışın ardında altın. Patron Yanlış Pozitif:
                        aşırı hevesli tarayıcı, ışını seni görürse bayrak yağdırır; röntgen cihazlarının ardına saklan
İmza düşmanı: martı (q, çarkları kapar: kuş çarpması) ve güvenlik bug'ı (menfezden).
Çizim ajanı için küçük anların yerleri "# an:" yorumlarındadır.
"""
from elle import Canvas, arena, opening


def stairs(c, x, n, base, ch='='):
    for i in range(n):
        c.rect(x + i, base - 1 - i, x + i, base - 1, ch)


# ---------------------------------------------------------------- 14-1
def bolum_14_1(room):
    """Apron. 14 satır, zemin 12. satırda. Uçaklar, bagaj arabaları ve yolcu köprüsü raylı platformdur ('ray', look):
    uçağın sırtı tek yönlü uzun bir platformdur (alttan içinden geçilir), gövdesi çizimdir."""
    W, Hm, FL = 214, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, FL, W - 1, Hm - 1, '#')
    pit = lambda x0, x1: c.rect(x0, FL, x1, Hm - 1, '.')
    ray = lambda x0, x1, y, **kw: c.obj('ray', x0=x0, x1=x1, y=y, grp='u', **kw)

    # ---- açılış: terminalin kapısından aprona çıkılır; düşman yok
    opening(c, 'sokak')
    c.row(9, range(6, 10), 'b')

    # ---- TANIT: ikram kamyonu kasasını uçağın sırtına kaldırır. uçağın altı çıkmaz (terminalin camına dayanır):
    # kamyona bin, uçağın sırtından terminalin çatısına geç
    # an: yer görevlisi turuncu yelekle uçağın burnunun önünde, takozları yerleştirir @ 38,11
    c.obj('ikram', x=17, top=5, bot=11, w=3, v=2.2, wait=1.0)
    ray(21, 21, 6, w=20, look='ucak', yon=1)       # A uçağı (park hâlinde; burnu sağda, terminale dönük)
    c.row(4, range(23, 39, 3), 'b')
    c.put(30, FL - 1, 'e')                         # uçağın altında dolaşan bug
    c.rect(43, 4, 54, FL - 1, 'I')                 # terminalin cam cephesi; çatısı 4. satırda
    c.row(2, range(45, 53, 2), 'b')
    c.put(58, FL - 1, 'Q')

    # ---- GELİŞTİR: servis kanalı; otonom bagaj arabaları gidip gelir. biri öbürünün ucuna varınca geç
    pit(64, 94)
    ray(65, 72, 10, look='dolly', v=2.2, wait=0.5)
    ray(75, 82, 8, look='dolly', v=2.2, wait=0.5, rev=True)
    ray(85, 92, 10, look='dolly', v=2.2, wait=0.5)
    c.row(6, range(66, 72, 2), 'b')
    c.row(8, range(86, 92, 2), 'b')
    c.put(78, 3, 'g')                              # altın 1: ortadaki arabanın yolunun üstünde, tam zıplayışla
    c.put(80, 1, 'q')                              # martı: çarkları kapar
    c.put(97, FL - 1, 'e')

    # ---- apron otobüsünün durağı (bonus biniş), bloklar, gizli disket
    c.put(101, FL - 1, 'E')
    c.text(104, 8, 'CKC')
    c.put(109, 7, 'X')

    # ---- TERS KÖŞE: bagaj yığınının basamaklarından iskeleye; yolcu köprüsü uzanır, karşısına gelen uçak
    # taksi yaparak seni öbür yakaya taşır, sonra geri itilir: ucunda in
    stairs(c, 108, 4, FL)
    c.rect(113, 6, 118, FL - 1, 'I')               # yolcu köprüsünün bağlandığı cam iskele
    c.row(4, range(114, 118), 'b')
    pit(119, 157)
    ray(119, 126, 6, look='koprucuk', anchor=119, v=1.75, wait=0.9)
    ray(131, 139, 6, w=18, look='ucak', yon=1, v=2.0, wait=0.9, rev=True)   # B uçağı: taksi yapar, geri itilir
    c.row(3, range(134, 154, 4), 'b')
    c.put(150, 2, 'g')                             # altın 2: uçak sağdayken sırtından zıpla
    c.put(144, 0, 'q')
    c.rect(158, 6, 163, FL - 1, '=')               # karşı yakada bagaj konteynerleri
    c.row(4, range(159, 163), 'b')
    c.put(167, FL - 1, 'Q')

    # ---- SINA: pist sonundaki hendek; yaklaşma ışıkları soldan sağa sırayla yanar. ışığın peşinden koş
    # an: pist başında ışıklı çubuklarıyla bir yer görevlisi, kalkan uçağı yolcu eder @ 202,11
    pit(172, 198)
    for k, x in enumerate(range(173, 197, 4)):
        c.obj('pano', x0=x, x1=x + 1, y=10 if k % 2 == 0 else 9, per=3.0, on=1.4, ph=-k * 0.085, sym='pist')
    c.row(6, range(174, 196, 3), 'b')
    c.put(186, 5, 'g')                             # altın 3: dördüncü ışığın üstünde
    c.put(190, 3, 's')

    # ---- son: otobüsün varış durağı ve DEPLOY
    c.put(203, FL - 1, 'R')
    c.put(209, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')

    rows = [r + room[y] for y, r in enumerate(c.rows())]
    return {'map': rows, 'room': W, 'objs': c.objs, 'blok': 'konteyner'}


# ---------------------------------------------------------------- 14-2
def siralama(c, x, hs, base=12, **kw):
    """bagaj sıralayıcı: hs sütunların karışık sıradaki yükseklikleri (yuva k'de hs[k]); sütunlar 2 karo, arada 1 boşluk"""
    c.obj('siralama', x=x, base=base, hs=list(hs), **kw)


def bolum_14_2():
    """Bagaj Sıralama: 0-1 tavan, 2-11 salon, 12-13 döşeme. Sıralayıcıların altı çoğunlukla çukur: sütunların arasına
    düşen bavul gibi kaybolur. Sütunlar yalnız tepelerinden basılır."""
    W, Hm, FL = 206, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 1, '=')
    c.rect(0, FL, W - 1, Hm - 1, '#')
    pit = lambda x0, x1: c.rect(x0, FL, x1, Hm - 1, '.')

    # ---- açılış: check-in bandının altından salona girilir; bant bavulları sıralayıcıya taşır
    opening(c, 'tavan')
    c.obj('bant', x0=8, x1=17, y=FL, v=2.2)
    c.obj('koli', x=8, y=11, every=2.6, max=3)

    # ---- TANIT: dört sütunluk küçük sıralayıcı; yüksek sekiye yalnız sıralı merdivenle çıkılır. bekle, çık
    siralama(c, 20, [4, 2, 5, 3], wait=3.4, label='A')
    c.rect(32, 4, 37, FL - 1, '=')                 # seki: 4. satırda (karışıkken ulaşılmaz)
    c.row(3, range(33, 37), 'b')
    c.put(40, FL - 1, 'Q')
    c.put(44, FL - 1, 'e')

    # ---- GELİŞTİR: çukurun üstünde altı sütun; sıralanınca soldan sağa yükselen merdiven, karışıkken boşluklu
    pit(47, 66)
    siralama(c, 48, [6, 3, 7, 2, 5, 4], wait=4.0, cmp=0.22, swap=0.42, label='B')
    c.rect(67, 4, 71, FL - 1, '=')                 # çıkış sekisi: 4. satırda
    c.row(3, range(49, 64, 3), 'b')
    c.put(58, 3, 'g')                              # altın 1: dizi sıralıyken dördüncü sütundan zıpla
    c.put(74, FL - 1, 'e')

    # ---- kayıp eşya köşesi: sakin. raflarda sahibini bekleyen bavullar; iki ince rafla köşeye: bagaj etiketi
    # an: kayıp eşya görevlisi elindeki listeden bavulların etiketlerini tek tek okur @ 84,11
    c.put(78, FL - 1, 'Q')
    c.row(9, range(82, 85), '-')
    c.row(6, range(86, 89), '-')
    c.rect(89, 2, 92, 5, '=')
    c.rect(89, 3, 90, 4, '.')
    c.put(89, 4, 'h')
    c.row(10, range(94, 98), 'b')

    # ---- TERS KÖŞE: her geçişte en büyük sona kabarır. en uzun sütun en baştadır: tepesine bin, sıralanırken
    # seni çukurun öbür yanına taşısın. sağdaki yüksek kapıya başka yoldan çıkılmaz
    c.rect(100, 7, 102, FL - 1, '=')               # biniş sekisi: 7. satırda (en uzun sütunun tepesi 5'te)
    pit(103, 126)
    # öbür bavullar zaten sıralı: ilk geçişte yalnız en büyük kabarır (sıralı dizide son basamak 5 karo: tırmanılmaz)
    siralama(c, 103, [7, 1, 1, 1, 1, 2, 2, 2], wait=2.2, cmp=0.32, swap=0.6, label='C')
    c.rect(127, 5, 131, FL - 1, '=')               # varış: yüksek kapı, 5. satırda
    c.row(3, range(104, 125, 4), 'b')
    c.put(114, 2, 'g')                             # altın 2: kabaran sütunun yolunun üstünde
    c.put(118, 3, 's')
    c.put(135, FL - 1, 'Q')

    # ---- SINA: artan dizi çıkar, azalan dizi iner; ikisi de sıralıyken tepede buluşurlar (altın)
    pit(138, 174)
    siralama(c, 139, [5, 2, 6, 3, 4], wait=3.2, label='D', ph=0)
    c.row(7, range(155, 157), '-')                 # iki dizinin arasındaki tartı rafı
    siralama(c, 159, [3, 6, 2, 5, 4], wait=3.2, desc=True, label='E', ph=0)
    c.put(156, 2, 'g')                             # altın 3: iki dizinin tepeleri arasında, raftan zıpla
    c.row(4, (153, 159), 'b')
    c.put(146, 3, 's')
    c.put(170, 3, 's')

    # ---- son: bagaj boşaltma kapısı ve DEPLOY
    c.put(186, FL - 1, 'e')
    c.put(196, FL - 1, 'G')
    c.rect(W - 1, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'objs': c.objs, 'blok': 'celik'}


# ---------------------------------------------------------------- 14-3
def bolum_14_3():
    """Güvenlik: 0-1 tavan, 2-11 salon, 12-13 döşeme. Lazerlere değmek alarmı çaldırır (alarm kapıları iner, menfezden
    güvenlik bug'ı düşer); acil çıkış (inv) yalnız alarmda açılır. Sonda Yanlış Pozitif'in arenası (röntgen sütunları)."""
    W, Hm, FL = 214, 14, 12
    c = Canvas(W, Hm)
    c.rect(0, 0, W - 1, 1, '=')
    c.rect(0, FL, W - 1, Hm - 1, '#')
    pit = lambda x0, x1: c.rect(x0, FL, x1, Hm - 1, '.')
    lazer = lambda **kw: c.obj('lazer', **kw)

    # ---- açılış: kalabalık kuyruğun sonundan
    opening(c, 'sokak')

    # ---- TANIT: kapı dedektörleri yanıp söner; sönükken geç. değersen alarm: ilerideki kapı iner, menfezden bug düşer
    # an: güvenlik görevlisi el dedektörüyle bir yolcunun üstünü arar @ 14,11
    lazer(x=16, y0=8, y1=11, per=2.6, on=1.3, look='dedektor')
    lazer(x=24, y0=8, y1=11, per=2.6, on=1.3, ph=0.5, look='dedektor')
    c.row(7, (16, 24), '=')                        # dedektörlerin kemerleri
    c.obj('alarmkapi', x=33, y0=2, y1=11)
    c.obj('menfez', x=29, y=1)
    c.row(9, range(18, 23), 'b')
    c.put(37, FL - 1, 'Q')

    # ---- GELİŞTİR: röntgen bandı ve vücut tarayıcıları. bandın üstünde bavullar akar; tarayıcı ışını inip kalkar:
    # inince üstünden atla, kalkınca altından geç
    c.obj('bant', x0=40, x1=58, y=FL, v=-2.0)
    c.obj('koli', x=58, y=11, every=2.2, max=4)
    c.rect(46, 2, 49, 6, '=')                      # röntgen cihazının gövdesi (tavandan sarkar)
    lazer(x0=43, x1=52, y=9, ya=6.5, yb=11.2, per=3.2, look='tarayici')
    lazer(x0=62, x1=70, y=9, ya=7, yb=11.2, per=2.6, ph=0.5, look='tarayici')
    c.rect(60, 10, 61, FL - 1, '=')
    c.row(8, range(62, 71), '-')                   # tarayıcının içinden geçen yürüme yolu
    c.row(5, range(62, 71, 2), 'b')
    c.put(66, 4, 'g')                              # altın 1: yürüme yolundan zıpla
    c.obj('menfez', x=66, y=1)
    c.obj('alarmkapi', x=74, y0=2, y1=11)
    c.put(78, FL - 1, 'e')
    c.put(82, FL - 1, 'Q')

    # ---- TERS KÖŞE: e-kapılar sırayla açılır. üstteki acil çıkış yalnız alarmda açılır: ışına bilerek değ,
    # kapı açılınca yukarıdaki geçide çık (altın)
    c.rect(88, 5, 110, 5, '=')                     # e-kapıların üstündeki kat (altı koridor, üstü gizli geçit)
    for k, x in enumerate((91, 96, 101, 106)):
        c.obj('kepenk', x=x, y0=6, y1=11, per=3.2, open=1.3, ph=k * 0.18, look='egate')
    c.row(9, range(82, 84), '-')                   # geçide çıkan ince basamaklar
    c.row(7, range(84, 86), '-')
    c.row(5, range(86, 88), '-')
    lazer(x=87, y0=2, y1=4, look='dedektor')       # geçidin önünde: değince alarm (bilerek değ)
    c.obj('alarmkapi', x=88, y0=2, y1=4, inv=True)   # acil çıkış: yalnız alarmda açılır
    c.row(3, range(90, 108, 3), 'b')
    c.put(108, 3, 'g')                             # altın 2: gizli geçidin sonunda
    c.put(114, FL - 1, 'Q')

    # ---- SINA: dedektör, tarayıcı ve e-kapı bir arada; çukurun üstünde ince köprüler
    pit(120, 150)
    c.row(10, range(121, 125), '-')
    lazer(x=127, y0=6, y1=11, per=2.2, on=1.0, look='dedektor')
    c.row(9, range(126, 131), '-')
    lazer(x0=132, x1=141, y=8, ya=5.5, yb=10.4, per=2.4, look='tarayici')
    c.row(10, range(132, 142), '-')
    c.obj('kepenk', x=144, y0=5, y1=10, per=2.8, open=1.2, look='egate')
    c.row(11, range(143, 150), '-')
    c.put(137, 4, 'g')                             # altın 3: tarayıcının üstünde
    c.obj('menfez', x=135, y=1)
    c.obj('alarmkapi', x=153, y0=2, y1=11)
    c.put(158, FL - 1, 'e')
    c.put(164, FL - 1, 'Q')

    # ---- Yanlış Pozitif: röntgen cihazları (iki alçak sütun) ışından saklar
    arena(c, 170, 'pillars', 24, top=2)
    c.rect(W - 20, 0, W - 1, Hm - 1, '=')
    return {'map': c.rows(), 'objs': c.objs}


def build(sec, room=None):
    return [lambda: bolum_14_1(room), bolum_14_2, bolum_14_3][sec]()
