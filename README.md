# Bug Avcısı: İstanbul

Bilgisayar mühendisi bir kahramanla İstanbul'da geçen, tarayıcıda çalışan özgün bir platform oyunu.
Bütün oyun tek bir gün ve gecede geçer: sabah Maslak'ın plazalarında başlar, öğlen Karaköy'e iner ve Tünel'le Beyoğlu'na çıkar,
gün batımında Üsküdar sahilindedir, gece yarısı Eyüp'ün tepesine varır, şafakta Ümraniye'ye, evine döner.
Her bölümün sonundaki **DEPLOY** terminaline ulaş, her dünyanın sonunda patronu yen.

**Oyna:** https://hamikumbasae.github.io/bug-avcisi/

Kurulum gerekmez: düz HTML, CSS ve JavaScript. Bütün çizimler, müzikler ve bölümler bu proje için yapıldı.

Çizimler çizgi film tarzında ve vektördür: oyun ekranın gerçek çözünürlüğünde çizildiği için telefonda da
4K ekranda da pürüzsüz görünür. İstanbul bugün yaşanan bir şehir olarak gösterilir: cam kuleler, ofis katları,
hırdavatçılar, hanlar, iskeleler, sanayi siteleri, mahalle çatıları; Kız Kulesi, Boğaz Köprüsü, Şile Feneri,
Çamlıca Kulesi, Tünel, metrobüs, Marmaray, tramvay, dolmuş, simitçi ve martılar. Ağaçlar İstanbul'un ağaçlarıdır:
caddelerde ve sahilde alacalı gövdeli çınarlar ve pembe-mor erguvanlar, mahallelerde beyaz çiçekli erikler,
Çamlıca'nın sırtlarında fıstık çamları, Eyüp'te serviler. Gökyüzündeki ay, oynadığın gün İstanbul'dan nasıl
görünüyorsa öyle çizilir.

## Hikâye

Oyun yazısız bir hikâye anlatır. Kahraman Ümraniye'de yaşayan genç bir yazılımcıdır. Bütün geceyi bir deploy ile
geçirmiş, şafakta evinden başı ekranda çıkar ve şehri Maslak'tan Ümraniye'ye bir gün ve bir gecede, bug kovalayarak geçer.

İstanbul eski ve yeni katmanları üst üste çalışan büyük bir sisteme benzer. **Yukarıda** bugünün şehri var: Maslak,
Şişli, Ataşehir'in kuleleri, Boğaz Köprüsü, Çamlıca. **Aşağıda** eski İstanbul: Tünel, Üsküdar, Yerebatan, Eyüp, Şile,
sanayi. Kahraman her dünyanın sonunda başını ekrandan biraz daha kaldırır ve şehri çalışır tutanlardan birini görür:
camı silen işçi, Tünel'in operatörü, son ışıkları söndüren temizlikçi, palamarı atan gemici, şalteri kaldıran teknisyen,
sarnıcın lambalarını yakan görevli, kahvesini kapatan çaycı, köprünün gece ekibi, fenerin görevlisi, gece vardiyasının
tornacısı, kulenin teknisyeni, şafakta ekmek çıkaran fırıncı. Oyunun sonunda kendi binasının çatısında son deploy yeşile
döner; kahraman laptopunu kapatır, aşağı iner, fırından ekmek alır ve basamağında oturup sokağında şehrin çalışmasını seyreder.

- **Sahneler:** Oyunun başında, her dünyanın sonunda ve en sonda kısa, sessiz sahneler var. Tek kelime yok; hikâyeyi
  ışık, kompozisyon, hareket ve şehir sesleri anlatır. Ekranın soğuk mavisi ile şehrin sıcak okrası hikâyenin iki
  rengidir. Işık dili Edward Hopper'ın resimlerinden esinlidir (tablolar kopyalanmaz). Bu dil Maslak sonrası ilk bakışta
  öğretilir: yakın planda baş kalkınca yüz telefonun mavisinden cephenin kremine geçer, sonra onun gözünden cam silen
  sepet görülür. Her dünyanın sonunda oyun ekranın mavisine solar, sahne o maviden açılır. Sahneler herhangi bir tuşla ya
  da dokunarak atlanabilir (kısa bir kararmayla).
- **Eyüp:** oyunun en sessiz dünyası (7.). Az düşman, sade müzik; 3. bölümde düşman, patron, süre ve müzik yok:
  tepeye yürürsün ve bölüm tepede bir bankta biter. Sahnesinde kahraman arkadan görünür, onunla birlikte Haliç'e bakarız.
- **Rota:** Yerebatan'da telefonunu kapatan kahraman Eyüp'ün tepesine çıkar, sonra gece otobüsüyle köprüden kendi
  yakasına geçer: Şile, Sanayi, Çamlıca ve ev.
- **Ufuktaki ev:** Çamlıca Kulesi birçok dünyanın ufkunda görünür; ilerledikçe yaklaşır.
- **Hatıra parçaları:** Her dünyanın 2. bölümünde, o yere özgü bir dönüm noktasında şehri çalışır tutanlardan bir parça
  var: cam çekçeği, Tünel jetonu, anahtar destesi, palamar düğümü, sigorta, yedek lamba, ince belli çay bardağı, boya
  fırçası, el feneri, torna talaşı, eski bir radyo, sıcak ekmek. Topladıkların kalıcı olarak kaydedilir; oyunun
  sonunda ve Bölüm seç ekranında yan yana görünür.
- **Ses:** her bölümün kendi şehir sesi var (Karaköy'de zincir ve kepenk sesleri, Tünel'in halatı, metrobüs, vapur düdüğü ve martılar,
  damlayan su, teleferiğin halatı, gece yolunda tek tük araba, torna ve kaynak).

## Dünyalar

### Ana yol ve alt kat (v2.5)

Oyun iki kattan oluşur. **Ana yol** teknik bölümlerdir: Maslak, Teknokent, Şişli, Havalimanı, Ataşehir, Köprü, Şile yolu
(9-1, 9-2), Çamlıca ve Ümraniye (26 bölüm). Geçmiş temalı bölümler **alt kattadır**: binişler (metrobüs, M2, minibüs, teleferik) Mario'nun
boruları gibi geçmiş bir bölüme iner; bazı yerlerde doğrudan bir iç kapı (`&`: iskele, eski kapı, T1 durağı) iner.
Geçmiş bölümünün sonundaki direkte DEPLOY yerine DÖNÜŞ yazar; ona varınca bir kat yukarı, inilen yere dönülür (binişle
inildiyse varış durağından, kapıdan inildiyse kapının eşiğinden). İnişler iç içe olabilir; her semt kat kat iner,
patronu en dipte bekler, o semtin hikâye sahnesi en dip bölüm bitince oynar.

| Ana yoldaki kapı | İner | Oradan |
|---|---|---|
| 1-1 Büyükdere Cad. · metrobüs (Zincirlikuyu → Ayvansaray) | 7-1 Balat Yokuşu | iskele → 4-1 İskele → 4-2 Çarşı → 4-3 Sahil; teleferik → 7-2 → 7-3 Tepe |
| 3-1 Mecidiyeköy · M2 (Şişli → Şişhane) | 2-2 Tünel | alt istasyon → 2-1 Karaköy → T1 → 6-1 → 6-2 Medusa → 6-3; üst istasyon → 2-3 İstiklal |
| 5-1 Finans Merkezi · minibüs (Ataşehir → Dudullu) | 10-1 İMES | minibüs → 10-2 DES → 10-3 Kadosan |
| 9-1 Gece Yolu · minibüs (Üsküdar → Şile) | 9-3 Fener | |

Bağlar `tools/bolumler.py` içindeki `ALT_KAT` tablosundadır. İç kapılar el yapımı haritalara üretici tarafından konur
(bölüm sonuna yakın, düz zeminde; `kapi_yeri`), her geçmiş bölümüne `ust` (inildiği bölüm), `yol` (araç) ve `sira`
(kapının yeri) yazılır. **Bölüm seç** oyunun sırasıyla bir listedir: ana bölümler, kapılarının altında girintili geçmiş
bölümleri ve geçiş sahneleri oynandıkları yerde; hepsi açıktır, açılan bölüm ya da sahne bitince listede sıradaki satıra
dönülür.

**Teknokent (13. dünya, v2.5):** sonradan eklenen ilk yeni teknik dünya; ana yolda Maslak'tan hemen sonra gelir (dünyanın
`akis` değeri 0.5: ana yol dünyaları bu sayıya göre dizilir, bölüm kodları 13-1..13-3 kalır). Öğle vakti Maslak'ın Ar-Ge
kampüsü, `tools/teknokent.py`:

| Bölüm | Fikir |
|---|---|
| 13-1 Kampüs | teslimat dronları sabit hatlarda uçar (`teleferik` nesnesi, `look: 'drone'`): kalkış halkasında belirir, şarj yuvasına girip kaybolur. Avlu çukuru, Ar-Ge bloğunun çatısı, şarj kulesinin tepesine son anda sıçrayış, uzun boşlukta üç hat arası aktarma. Ring servisi (Ayazağa → Teknokent, güvenlik bariyeri ve şarj istasyonu) |
| 13-2 Derleme Hattı | yazılımın sürüm hattı istasyon istasyon: DERLE (sıcak fırınların altında bant), TEST (yeşil GEÇTİ / kırmızı KALDI panoları), yapı deposu (hatıra: nöbetçinin çağrı cihazı), PAKETLE (presler), GERİ ALMA (ters bant), DAĞIT (şalter yük asansörünü çalıştırır) |
| 13-3 Test Laboratuvarı | rüzgâr tüneli (yan ve karşı rüzgâr, aralıklı fan), titreşim masaları, portal robot, ısı odası (sıcak tavan: kısa zıpla), patron Heisenbug: arkanda belirir, ona bakarken ateş etmez |

**Havalimanı (14. dünya, v2.5):** Sabiha Gökçen, gün batımından akşama; ana yolda Şişli'den sonra, Ataşehir'den önce
(`akis` 2.5), `tools/havalimani.py`:

| Bölüm | Fikir |
|---|---|
| 14-1 Apron | yer hizmeti araçları seni taşır: ikram kamyonunun kasası (`ikram`) uçağın sırtına kaldırır (uçak `ray` + `look: 'ucak'`, sırtı tek yönlü platform), otonom bagaj arabaları servis kanalının üstünde gidip gelir, yolcu köprüsü uçağa uzanır ve taksi yapan uçak seni öbür yakaya taşır, sonda pist yaklaşma ışıkları soldan sağa koşar (`pano` `sym: 'pist'`). Apron otobüsü (yer görevlisi taksi yapan uçak geçene dek durdurur) |
| 14-2 Bagaj Sıralama | kabarcık sıralaması (`siralama`): bavul sütunları komşularıyla karşılaştırılır, yanlış sıradakiler yer değiştirir, sıralanınca merdiven olur; tavandaki ekran dizinin o anki hâlini gösterir. Ters köşe: her geçişte en büyük sona kabarır, en uzun sütuna binip çukuru geçersin. Sonda artan ve azalan iki dizi. Hatıra: bagaj etiketi |
| 14-3 Güvenlik | kapı dedektörleri, vücut tarayıcıları, e-kapılar (`kepenk` `look: 'egate'`); ışına değmek alarmı çaldırır, acil çıkış yalnız alarmda açılır. Patron Yanlış Pozitif: aşırı hevesli tarayıcı, ışını seni görünce bayrak yağdırır, sonra soğur; röntgen cihazlarının (sütunlar) ardına saklan |

### Bölümler

14 dünya, her biri 3 bölüm (toplam 42). Her bölüm ayrı bir mekânda ve günün bir saatinde geçer: kendi arka planı,
ışığı, zemini, şehir sesi ve bölüm tipi vardır (dış mekânda koşu ve bloklar; iç mekânda tavanlı dar koridorlar;
patron bölümlerinde kale gibi tuzaklar). Eyüp dışındaki her dünyanın 3. bölümünün sonunda bir patron var (13 patron).

Bölümlerin hepsi elle tasarlandı. Her dünyanın kendine özgü düzenekleri var. Bir düzenek önce **tanıtılır** (güvenli
bir yerde gösterilir), sonra **geliştirilir** (zorlaşır), bir **ters köşe** ile beklenmedik biçimde kullanılır ve en
sonda **sınanır**; ama bölümler aynı kalıbı tekrarlamaz. Bazıları tek uzun fikirdir (2-2'nin füniküler tırmanışı,
5-1'in borsa panoları, 6-3'ün yükselen suyu, 10-1'in üretim hattı), bazıları palindromdur (1-2, 4-2, 8-2, 9-2, 10-2:
ikinci yarı ilkinin aynası), bazılarında kural ortada değişir (2-2'de makine durur, 3-3'te ışıklar söner, 5-2'de alarm
kapıları açar, 9-1'de lambalar biter). Her dünyada düşmansız sakin bir ara, her bölümün başında farklı bir açılış var.
Her bölümde üç **altın çark**, dünyanın kendi düzeneğinden çıkan bir gizli yol, en az iki kayıt noktası ve şehri çalışır
tutanların arka planda işini yaptığı küçük anlar var. Patron arenası her patronun kişiliğine göre kurulur (düz, basamaklı,
iki katlı, çukurlu, sütunlu); altı patron bölümün ortasındadır (2-3, 3-3, 4-3, 8-3, 9-3, 10-3) ve ardından sakin bir
dönüş gelir. Süre 300'den 430 saniyeye çıkar.

| Dünya | Düzenekler |
|---|---|
| 1 Maslak | cephe servis sepeti, kartlı cam kapılar (Toplantı Katı'nın ikinci yarısında okuyucu kapıyı kapatır), soğutma fanları, sıcak kabinler, gazete bayiinin tentesi, uyuyan ve kaçan bug'lar |
| 2 Tünel | palangalar (bir kancaya yük binince öbürü kalkar), Tünel'in tek halata bağlı iki vagonu (biri çıkarken öbürü iner; önce tarifeyle gider, 2-2'nin ortasında makine durunca ağırlıkla çalışan bir bulmacaya döner), sırtında rulman sandığı taşıyan yük bug'ı (kancada ve vagonda daha ağır gelir) |
| 3 Şişli | yaya ışığında sıkışan trafik (tavanlar köprü olur), kata ve makine dairesine giden asansörler, döner kapı, sensörlü lambalar, fotokopi makinesi, kibar bug'lar |
| 4 Üsküdar | vapurlar, binince giden kayıklar, çark kapan martılar, gazete bayilerinin tenteleri ve yuvarlanan karpuzlar, dalgalar ve sallar |
| 5 Ataşehir | yanıp sönen borsa panoları, canlı grafik, lazer alarmı (5-2'nin ortasından sonra alarm kapıları açar, yangın kapakları köprü olur), şalterler, elektrikli ızgaralar |
| 6 Yerebatan | zıpladıkça itilen sandallar ve akıntılar, Medusa'nın bakışı (bug taşa döner, basamak olur), yükselen su ve pompalar |
| 7 Eyüp | yükseğe sektiren çamaşır ipleri, teleferik ve direk kolları, sessiz tepe |
| 8 Köprü | yan rüzgâr ve kirişlerin korunağı, halat makaraları ve fırlatan tampon, rüzgârla sallanan bakım sepetleri |
| 9 Şile | farların aydınlattığı yol (lambalar bitince araçlar arkadan gelir, tavanlarında yolculuk; dolmuş durakta binilene dek bekler), oto yıkama fırçaları ve köpük baloncukları, fener ışığında beliren basamaklar |
| 10 Sanayi | yürüyen ve ters akan bantlar, kaldırma tablaları ve presler, şahmerdan, tornacının talaş bandı, motorcunun palangaları |
| 11 Çamlıca | sisle beliren cam teraslar, dolap asansörler, fırlatan yayın dalgaları |
| 12 Ümraniye | şafakla açılan kepenkler ve tezgâhlar, erik dalı, inşaat vinçlerinin kancaları, önceki dünyaların düzenekleriyle eve giden yol |

**Amaç:** Maslak'tan başlayıp şehri bir gün ve gecede geçerek Ümraniye'ye, eve varmak; yol boyunca 12 hatıra
parçasını toplamak. Her bölümün başındaki İstanbul haritası rotayı, bulunduğun semti ve topladığın parçaları gösterir.

| Dünya | Yer | Katman | Saat | Bölümler | Patron |
|---|---|---|---|---|---|
| 1 | Maslak | yukarı | sabah | Büyükdere Caddesi · Toplantı Katı (gökdelenin içi) · Sunucu Katı | Kral Bug |
| 2 | Tünel (Karaköy, 1875) | aşağı | öğle | Tersane Caddesi (hırdavatçılar, zincirciler, palangalar) · Tünel (füniküler tünelin içi) · İstiklal (Tünel Meydanı, T2 nostaljik tramvayı) | Kilitlenme |
| 3 | Şişli | yukarı | öğleden sonra → akşamüstü | Mecidiyeköy Meydanı · Plaza Lobisi · Mesai Sonu (ışıklar teker teker söner) | Spam Kraliçesi |
| 4 | Üsküdar | aşağı | gün batımı | İskele · Çarşı · Sahil (Kız Kulesi) | Paket Kaybı |
| 5 | Ataşehir | yukarı | gece | Finans Merkezi (cam kuleler, cephe asansörleri, dev LED cephe) · Veri Merkezi · Kontrol Odası | Fidye Yazılımı |
| 6 | Yerebatan Sarnıcı | aşağı | yer altı | Sütunlar · Medusa (yeşil ışık) · Karanlık Su | Bellek Sızıntısı |
| 7 | Eyüp | aşağı | gece yarısı | Balat Yokuşu · Teleferik (kabinlerin üstünde) · Tepe (sessiz) | yok |
| 8 | Boğaz Köprüsü | yukarı | gece yarısından sonra | Ayak · Halatlar · Tepe | DDoS Bulutu |
| 9 | Şile | aşağı | gece yarısından sonra | Gece Yolu (orman kenarı) · Benzin İstasyonu · Fener (fırtına) | Sonsuz Döngü |
| 10 | Sanayi (Dudullu) | yukarı + aşağı | gece yarısından sonra → şafak öncesi | İMES (gece vardiyası: torna, kaynak, CNC) · DES (depo rafları, forkliftler) · Kadosan (tornacı, kalıpçı, CNC atölyesi, motor sarımcısı; dolaşık kablolar) | Spagetti Kod |
| 11 | Çamlıca | yukarı | şafak öncesi | Tepe Yolu (fıstık çamları) · Asansör (cam boşluk) · Yayın Odası | Mavi Ekran |
| 12 | Ümraniye | ev | şafak → sabah | Çarşı (şafakta; bakkal, fırın, çay ocağı, erik ağacı) · Yeni Plazalar (cam asansör) · Çatı (kendi apartmanının çatısı: su depoları, güneş panelleri, güvercinlik; final de burada başlar) | Teknik Borç |

**Tünel** 1875'te açıldı; mühendisi Eugène-Henri Gavand'dır. Karaköy ile Beyoğlu arasındaki yaklaşık 573 metrelik
hatta tek halata bağlı iki vagon çalışır: biri çıkarken öbürü iner. Londra metrosundan (1863) sonra dünyanın en eski
ikinci yer altı kent demiryolu sayılır; 1971'de elektriğe geçti. 2. dünya bu yokuşu Karaköy'den Tünel Meydanı'na
çıkar. Patronu **Kilitlenme** (deadlock) iki gövdedir: ortadaki çukurun iki yanında, her biri öbürünün beklediği
asma kilidi kucaklayarak durur.

Ana menüdeki **Bölüm seç** ile 36 bölümden istediğine doğrudan başlayabilirsin.

Her bölümün başındaki kartta, hatıra parçalarının altında ince bir **deploy çubuğu** var: bütün oyun boyunca bölüm
bölüm dolar; finalde laptopun ekranında dolup yeşile döner.

Her bölümde birkaç **commit noktası** var: ölürsen en son geçtiğinden devam edersin. Oyun bitince
"Devam et" ile o dünyanın başından yeniden başlarsın; ulaştığın en ileri dünya menüde kayıtlı kalır.

## Alternatif müzik

Ana menüdeki **MÜZİK** satırı (ya da **N**) iki müzik arasında geçiş yapar; seçim kaydedilir.

- **Özgün:** her dünyanın çiptün müziği; hikâye sahneleri yalnız şehir sesleriyle.
- **Alternatif, koddan (dosyalar yüklenemezse):** bölümlerde çiptün kalır, ama hikâye sahnelerinin altında seyrek, minör bir **elektrik piyano**
  (FM sentezi) çalar: Hopper'ın sessizliğine kare dalgadan daha yakın. Giriş ve son sahnelerin ezgileri aynı, 7'li akorlarla ve
  yavaş. **Eyüp** dünyasının ezgisini **ney** çalar (alttan kayarak çıkan, titreşimli, nefesli bir ses), bas yerine uzun bir dem.
  Bütün bunlar koddan üretilir (`src/audio.js`): dosya yok, lisans derdi yok.
- **Dosyadan parçalar:** alternatif müzikte her dünyanın, patron dövüşlerinin, ana menünün, giriş ve son sahnelerinin
  müziği [OpenGameArt.org](https://opengameart.org/)'dan seçilmiş bir parçayla çalar (17 parça; CC0 ya da CC-BY 3.0 / 4.0):
  Maslak'ta parlak bir synth-pop, Tünel'de saat
  mekanizmalı bir çiptün, Şişli'de caz-funk, Üsküdar'da gitar, Ataşehir ve
  köprüde synthwave, Sarnıç'ta nabız gibi atan karanlık bir ambiyans, Eyüp'te seyrek bir ambiyans, Şile'de yağmurlu gece,
  Sanayi'de fabrika ritmi, patronlarda NES tarzı dövüş müziği; hikâye sahnelerinin altında sakin piyano ve pad'ler.
  Dosyalar `src/muzik/` içinde OGG (eski Safari için MP3 yedeğiyle), -18 LUFS'a eşitlenmiş; hangi şarkının hangi parça
  olduğu `src/muzik/parcalar.js`'te, sanatçılar, lisanslar ve atıf istekleri `src/muzik/KAYNAKLAR.md`'de. Oyunda
  **NASIL OYNANIR**'ın ikinci sayfası parçaları ve sanatçıları listeler. Dosya yüklenemezse sessizce yukarıdaki sentez çalar
  (hikâyede elektrik piyano, Eyüp'te ney, bölümlerde çiptün). APK'ya yalnız OGG'ler girer.

## Kontroller

| Tuş | İş |
|---|---|
| ← → (ya da A D) | yürü |
| Z, Boşluk ya da ↑ | zıpla (uzun basınca daha yükseğe) |
| X ya da Shift | koş; laptop varken `{ }` kod fırlat |
| ↓ | ince platformdan aşağı in; durak ya da istasyon girişinde araca bin |
| P / Esc | duraklat |
| M | ses aç / kapat |
| N | müzik: özgün / alternatif |
| K | telefonu kumanda yap |
| F | tam ekran |

- **Oyun kolu:** bilgisayara bağlı kollar (Xbox, PlayStation vb.) doğrudan çalışır.
- **Dokunmatik:** telefonda ve tablette ekranın altında (yatay tutunca iki yanda) tuşlar çıkar.
- **Telefonu kumanda yapmak:** menüden *Telefonla oyna*'ya bas, telefonla QR kodu okut. Telefon yön haçı,
  ZIPLA ve KOŞ tuşlarıyla oyun kolu gibi çalışır. Eşleştirmeyi PeerJS'in ücretsiz sunucusu yapar;
  oyun verisi telefonla bilgisayar arasında doğrudan (WebRTC) akar.
- TV ya da projeksiyon için adresin sonuna `?tv` ekle: oyun ekranı kaplar.

## Toplananlar ve düşmanlar

- **Can:** sonsuz. Düşersen küçülürsün ve son kayıt noktasından devam edersin; oyun bitmez.
- **Çark:** ortası delik, eski çarklı vapurların çarkını andıran bakır bir dişli. 100 çark = 5000 puan. Her bölümde üçer tane altın çark gizlidir.
- **Komut bloğu (`>_`):** alttan vur; içinden çark, çay, laptop, kahve ya da disket çıkar.
- **Çay:** büyürsün; büyükken çatlak blokları kırarsın, bir darbe alınca küçülürsün.
- **Laptop:** siyah kapüşonlu "hacker" moduna geçersin ve `{ }` kod fırlatırsın.
- **Kahve:** kısa süre dokunulmazlık; değdiğin düşman yenilir.
- **Disket:** 5000 puan.
- **Bug** üstüne basılınca ezilir. **Spam** zarfı uçar. **Martı** üstüne dalış yapar.
  **Virüs** dikenlidir, üstüne basılmaz: kodla ya da kahveyle yen. **Döngü** dönen kıvılcımlardır, yenilmez.
- **Kısa devre** (dikenli kablolar) can yakar.

## Bölümlerde gizli şeyler

- **Hız ve zıplama:** yavaş yavaş hızlanırsın, bırakınca biraz kayarsın, ters yöne basınca savrulursun.
  Koşarken zıplarsan daha yükseğe ve uzağa gidersin.
- **Tırmanış ve iniş:** on beş bölüm dikeydir; kamera yukarı-aşağı da kayar. Füniküler tünelinde, plazanın kat
  kat kesitinde, Ataşehir kulesinin cephesinde, Medusa'nın sarnıcında, yükselen suda, köprünün halatlarında,
  teleferikte, fenerin kayalığında, DES'in raflarında, Çamlıca'nın yamacında ve asansör kulesinde, inşaat iskeletinde
  tırmanır ya da inersin.
- **Gizli yollar:** görünmez blok yok. Her bölümün gizli yeri o dünyanın kendi düzeneğinden çıkar: palangadaki yük,
  vapurun üst güvertesi, Medusa'nın taşa çevirdiği bug, en yüksek su, rüzgârla sallanan sepet, sisle beliren cam,
  ters akan bandın yığdığı koliler. Gizli yerlerde altın çark ve çoğu zaman bir disket bloğu bulunur.
- **Çok çarklı blok:** bazı çatlak bloklar kırılmaz; birkaç saniye boyunca her vuruşta çark verir.
- **Bonus binişleri:** on iki bölümde bir durak ya da istasyon girişi var. Üstünde ↓'ye bas: bekleyen aracın
  tavanına çıkınca araç kalkar ve seni bölümün epey ilerisine götürür. Biniş kolaydır: düşman yok, yol boyunca
  çark yayları, bir güç bloğu ve öbür durakta gizli bir disket var. Giderken zıplarsan araca geri inersin;
  yola ya da raylara düşersen ölmezsin, binişten çıkarsın. Her binişin kendi yolu, durakları, sahne öğeleri ve
  çark düzeni var (`tools/binisler.py`); üçü yukarı çıkar:

  | Bölüm | Araç | Güzergâh ve kendine özgü yanı |
  |---|---|---|
  | 1-1 Büyükdere Caddesi | körüklü metrobüs (34) | Zincirlikuyu → Mecidiyeköy; yol ortada tıkanır, metrobüs yavaşlar (çark yağmuru), sonra açılır |
  | 2-1 Tersane Caddesi | **füniküler (F2), yukarı** | Karaköy → Beyoğlu; dik tünelde 6 satır çıkar, ortada karşıdan inen vagonla karşılaşır |
  | 3-1 Mecidiyeköy Meydanı | metro (M2) | Taksim → Şişli-Mecidiyeköy; ortada Osmanbey istasyonunda durur (peron salonu, peron çarkları) |
  | 4-1 İskele | Marmaray (B1) | Sirkeci → Üsküdar; Boğaz'ın altında ışıklar söner, yalnız farlar ve parlayan çarklar kalır |
  | 5-1 Finans Merkezi | turkuaz minibüs, gece | Üsküdar → Ataşehir; iki trafik ışığında kırmızıda bekler, yeşil yanınca kalkar |
  | 6-1 Sütunlar | tramvay (T1), gece | Sirkeci → Sultanahmet; Divanyolu yokuşunu yavaş çıkar, Gülhane durağında bekler |
  | 7-1 Balat Yokuşu | **teleferik, yukarı** | Eyüp → Pierre Loti; kabin halattan sarkar, direklerden geçerken sallanır |
  | 9-1 Gece Yolu | dolmuş, gece | Üsküdar → Şile; ıssız yolda tepe ve vadilerde hız değişir, km tabelaları |
  | 10-1 İMES | minibüs, gece | Şile → Dudullu; hemzemin geçitte bariyer iner, minibüs bekler |
  | 11-1 Tepe Yolu | sarı taksi, gece | Çamlıca → Kısıklı; çok hızlı iniş, viraj levhaları ve radar flaşı |
  | 12-1 Çarşı | turkuaz minibüs, şafakta | Kısıklı → Ümraniye; iki durakta bekler, sabah yolcuları koşup biner |
  | 12-2 Yeni Plazalar | **cam asansör, yukarı** | Zemin → Teras; kabinin tavanına çık, 2. katta durur (seki çarkları), tepede teras ve gizli disket |

  Her aracın kendi sesi var: metronun kapı "ding-dong"u, metrobüsün hava fren tıslaması, minibüsün kornası,
  taksinin iki kısa kornası, tramvayın zili, teleferiğin kapı gıcırtısı ve kat gongu.
- **Eyüp'te teleferik:** 7-2'de hareketli platformlar teleferik kabinleridir.
- **DEPLOY anteni:** bölüm sonundaki merdivenden atla; antene ne kadar yüksekten değersen o kadar puan
  (100'den 5000'e). Kalan sürenin son hanesi tekse havai fişekler patlar. Eyüp'ün tepesinde anten yok.

## Geliştirme

```
python3 -m http.server      # sonra http://localhost:8000
node tests/core.test.js     # fizik, bloklar, düşmanlar, eşyalar, binişler, akış, 11 patron, Eyüp'ün sessiz tepesi
node tests/levels.test.js   # 36 bölümün hepsi gerçek zıplama fiziğiyle baştan sona geçilebiliyor mu
node tests/moon.test.js     # ay: evre, eğiklik, yükseklik ve sahne saatleri (bilinen değerlerle)
python3 tools/bolumler.py   # bölümleri yeniden üret (src/levels.js)
```

- `src/core.js`: oyun kuralları; çizimden bağımsızdır, testler Node'da çalıştırır.
- `src/levels.js`: `tools/bolumler.py` ile parçalardan üretilen 36 bölüm (tohumlu, her seferinde aynı çıkar).
  Her bölümün bir yeri (`yer`: hangi çizim) ve sahne saati (`saat`) var.
- `src/moon.js`: o günün ayı (SunCalc ile, İstanbul'dan görünen evre, eğiklik ve yükseklik) ve sahne saatleri.
- `src/art.js`: vektör çizimler: kahraman, düşmanlar, eşyalar, patronlar, hatıra parçaları, karolar.
- `src/scenes.js`: İstanbul arka planları (iki katmanlı, kaydırmalı), başlık ekranı, ay çizimi ve ışık sistemi:
  bir çizimin başka saatteki hâli (akşamüstü sarısı, gece laciverdi; lamba haleleri ve pencereler yeniden yanar).
  İstanbul ağaçları da burada: `cinar`, `erguvan`, `erik`, `fistikCami` (her biri kendi tohumuyla, renkleri değiştirilebilir).
- `src/places.js`: bölüm mekânları (gökdelenin içi, sunucu odası, sarnıç, fırtına, Ataşehir...).
- `src/places2.js`: v2.0 mekânları: eski çizimlerin başka ışıktaki hâlleri ve yeni çizimler (plaza lobisi,
  Eyüp'ün teleferiği ve tepesi, Şile yolu, benzin istasyonu, Şile Feneri, DES, Kadosan'ın dükkân sırası,
  Ümraniye'nin şafağı ve çatıları).
- `src/rides.js`: bonus binişleri: metrobüs, tramvay, minibüs, taksi, metro, füniküler, teleferik ve cam asansör çizimleri,
  duraklar, sokak arka planları ve her binişin sahne öğeleri (`drawProps`: ışık, bariyer, radar, yolcular, direk, kuyu...).
- `tools/binisler.py`: 12 binişin odaları. Her plan kendi yolunu (`way`: nokta, bekleme, hız çarpanı) ve sahne öğelerini (`props`) yazar.
- `src/story.js`: yazısız hikâye sahneleri (giriş, 11 ara sahne, son).
- `src/audio.js`: sentezlenmiş efektler, şehir sesleri ve her dünyanın özgün çiptün müziği.
- `src/main.js`: ekranlar, kamera, HUD, harita, giriş (klavye, dokunmatik, oyun kolu).
- `src/remote.js`, `kumanda.html`: telefon kumandası.
- `tools/onizle.html`: çizimleri tek tek görmek için geliştirme önizlemesi (`?k=teleferik`, `?m=story&k=eyup&t=6`,
  `?m=pieces`, `?m=sprites`, `?m=tiles`, `?m=title`).

Her `main` gönderiminde GitHub Actions üç testi çalıştırır ve siteyi GitHub Pages'e yayınlar.

## Yapılacaklar (sonraki ajan için)

Bu bölüm, işi başka bir sohbette ya da ajanla sürdürmek için yazıldı. Önce bütün bölümü oku; kararlar ve kısıtlar burada.

### Durum özeti (18 Kasım 2026, v2.5 alt kat + Teknokent + Havalimanı, `claude/alt-kat` dalı)

- İkinci yeni teknik dünya Havalimanı (14-1 Apron, 14-2 Bagaj Sıralama, 14-3 Güvenlik) Şişli'den sonra ana yola girdi.
  Yeni motor parçaları: bagaj sıralayıcı (kabarcık sıralaması, zaman çizelgesi `G.t`'den), ikram kamyonu, raylı
  platformun `rev`/`wait`/`look` seçenekleri, patron Yanlış Pozitif (tarama ışını, görüş çizgisi, bayraklar, soğuma).
  Testler yeşil: `core: 591`, `levels: 42 bölüm geçilebilir`, `ay: 30`.

- Yeni teknik dünya Teknokent (13-1 Kampüs, 13-2 Derleme Hattı, 13-3 Test Laboratuvarı) Maslak'tan sonra ana yola girdi:
  dron hatları, test panoları, Heisenbug, üç yeni arka plan ve küçük anları, ring servisi binişi (`kampus` planı:
  bariyer ve şarj istasyonu), 13. hatıra parçası (çağrı cihazı), şarkı ve şehir sesleri. Ana yol dünyaların `akis`
  sırasıyla dizilir, ilerleme bu sıraya göre karşılaştırılır. Testler yeşil: `core: 572`, `levels: 39 bölüm
  geçilebilir`, `ay: 30`. Eski (beğenilmeyen) bölümler şimdilik kapıların altında duruyor; sonra alt kat alanlarına
  yerleştirilecek.

- Ana yol teknik bölümlere indi, geçmiş temalı 16 bölüm binişlerin ve iç kapıların altına alındı (`ALT_KAT`); iç içe
  iniş yığını (`app.stack`, `BA.altReturn`), DÖNÜŞ direği, inişte ve dönüşte kat kat bölüm kartı, haritada ana yol ve
  alt kat bağları, hikâye sahneleri bölüme bağlı (`STORY_AT`), bölüm seç sıralı liste (bölümler ve sahneler, hepsi açık).
  Kayıt sürümü 8: ilerleme geçmiş bir dünyayı gösteriyorsa sonraki ana dünyaya taşınır. Testler yeşil: `core: 557`,
  `levels: 36 bölüm geçilebilir`, `ay: 30`.
- Kullanıcı incelemesi bekleniyor; onaylayınca `main`'e birleşecek. Çamlıca ve Ümraniye'deki taksi, minibüs ve asansör
  şimdilik eskisi gibi kısa bonus binişi.

### Durum özeti (17 Kasım 2026, v2.4)

- İnceleme sonrası on değişiklik `main`'e birleşti (`claude/cozum-onerileri`): 11-2'nin bir saniyede bitmesi (DEPLOY artık
  direğin boyuna ve geliş yönüne bakar, `goalDir`), bitiş ekranının döngüsü, ilk bakışın üç planı, Eyüp'te arkadan görünüş,
  büyük deploy çubuğu, Eyüp ↔ Köprü sırası (kayıt sürümü 7), finalin çatıya taşınması, geçişler, Üsküdar'daki silüet,
  Paket Kaybı ve anahtar destesi. Testler yeşil: `core: 473`, `levels: 36 bölüm geçilebilir`, `ay: 30`.
- Hâlâ açık: elle oyun testi (bölüm 4), müzik dosyalarının indirilmesi (bölüm 1). Üsküdar sahnesindeki martı-simit şakası
  kullanıcı kararını bekliyor (çıkarsa rüzgâr kahramanın not kâğıdını uçurur).

### Durum özeti (3 Kasım 2026)

- **Bu dal (`claude/degerlendirme`)** her şeyi bir arada içerir: hata düzeltmeleri, Hopper dilindeki hikâye sahneleri,
  Kapalıçarşı yerine **Tünel** dünyası, yeni hikâye ("Şehri ayakta tutanlar"), tekrarsız 36 bölüm ve alternatif müzik (17 parça).
  Testler yeşil: `core: 469`, `levels: 36 bölüm geçilebilir`, `ay: 30`.
- **Öbür dallar:**
  - `claude/clever-ride-m1w3as`: bu dalın müziksiz hâli (müzik dosyaları hariç her şey).
  - `claude/alternatif-muzik`: alternatif müziğin eski temele göre hâli (bu dala birleştirildi; artık ayrıca kullanma).
  - `claude/muzik-adaylar`: kod yok; müzik **adaylarının** önizlemeleri, özgün beatlerin ve ney taksiminin kaynakları,
    kullanıcının geri bildirimleri (`README.md`). Müzik işine başlamadan önce onu oku.
- **3 Kasım oturumu:** müzik kararları alındı (bölüm 1), Tünel yumuşatıldı, Eyüp'e özgün ney, ara sahnelere özgün beat C2; dokuz yeni
  küçük an ve Tünel zili; görsel hatalar (bölüm 3). Testler yine yeşil (`core: 469`, `levels: 36 bölüm geçilebilir`, `ay: 30`).
  **Yapılamayan:** yedi tur 2 parçasının indirilmesi (ağ izni yok), elle oyun testi, `main`'e birleştirme (kullanıcı onayı bekliyor).
- Bu dal 3 Kasım'da `main`'e birleşti (PR #2, `df5ad58`). Site (GitHub Pages) yalnız `main`'i yayınlar; APK da `main`'den derlenir.

### Değişmeyecek kararlar (kullanıcı verdi)

1. **Hikâye:** genç bir yazılımcı başta hep ekrana bakar; her dünyanın sonunda başını kaldırıp şehri çalışır tutan birini
   (cam temizlikçisi, Tünel operatörü, gemici, teknisyen, fener görevlisi, gece vardiyası, fırıncı…) fark eder; sonda laptopu
   kapatıp sokağın çalışmasını izler. Mesaj yalnız görüntüyle verilir, vaaz yok. Sahnelerde **tek kelime yok**.
2. **Demircilik ve yas tamamen kalktı** (atölye, ocak, örs, keski, usta, iki tabure, ikinci çay bardağı, kızgın demir). Geri getirme.
3. **Oryantalizm yok:** kubbe, minare, çini, fener, halı, baharat, "çarşı/bazaar" klişesi, "Arap gecesi" müziği kullanma.
   Kapalıçarşı oyundan çıktı. (Eyüp için müzikte **gerçek** Anadolu/tasavvuf karakteri isteniyor; bu klişe değil, bkz. aşağı.)
4. **Görsel dil:** hikâye sahneleri Edward Hopper'dan esinli (tablolar kopyalanmaz): ince çizgi, düz renk alanları, havada
   görünmeyen ışık (duvara/yere düşen sert kenarlı lekeler), petrol mavisi / soluk yeşil / okra / bordo / krem paleti.
   Yardımcılar `src/story.js` başında: `HOP`, `lightPatch`, `windowLight`, `hopperNight`, `screenGlow`, `SCREEN`.
5. **Müzik lisansı:** yalnız **CC0** ya da **CC-BY 3.0/4.0** (CC-BY-SA, GPL, NC kullanma). Sanatçı adı ve atıf isteği
   `src/muzik/KAYNAKLAR.md`'ye ve oyun içi atıf sayfasına (NASIL OYNANIR → 2. sayfa) yazılır.
6. **Telif:** kullanıcı Sagopa Kajmer'in "Vazgeçtim" altyapısının **hissini** seviyor; o ya da başka bir şarkının ezgisi,
   akorları, bası, davul kalıbı ya da örneği **kopyalanmaz**. Yalnız tür ve duygu.

### 1. Müzik (öncelik: yüksek; kullanıcı kararı bekliyor)

Kullanıcının zevki (ilk turdaki yorumlarından): **sevdikleri** Gris'e benzeyen duygusal piyano ("Emotional Piano"), karanlık
nabızlı ambiyans ("Heartbeat"), endüstriyel elektronik ("Factory on Mercury"), synthwave ("Mist City"), havadar synth
("Planetrise"). **Sevmedikleri:** jenerik mutlu çiptün, rock, tiyatral/orkestral, Barış Manço'yu andıran eski usul folk-rock,
zil gibi tınılar, fazla cızırtı, fazla piyano.

Ana dosyalar: `src/muzik/parcalar.js` (şarkı adı → dosya, sanatçı, lisans, `ses`), `src/muzik/KAYNAKLAR.md`,
`src/audio.js` (`playFile`, `fileTrack`, `setStyle`, `storyMusic`, sentez yedekleri `ALT`), `src/main.js` (atıf sayfası).
Dosyalar OGG + MP3 yedeği, stereo 44.1 kHz, `loudnorm I=-18:TP=-1.5`, OGG `-q:a 2`, MP3 `-q:a 5`, her biri ≤ 2,5 MB.

| No | Şarkı adı (`parcalar.js`) | Şu an | Kullanıcı | Yapılacak |
|---|---|---|---|---|
| 01 | `title` | Hush Hamlet | beğenmedi | **Karar (3 Kas): Yoiyami Core Theme** (CC0). Tam dosya henüz indirilmedi (ağ izni yok) → indir, dönüştür, `title.*`in yerine koy |
| 02 | `hikaye` | Emotional Piano | **beğendi** | kalsın |
| 03 | `hopper` | **Beton ve Çello** (özgün beat C2) | Another August tiyatral | **Yapıldı:** C2 ara sahnelerin altında (kullanıcı kararı). **Karar (3 Kas): Glass Forest** (tcarisland, CC-BY 4.0) de istendi; tam dosyası indirilince ara sahnelerin bir kısmına ver (tam dosya yok) |
| 04 | `maslak` | Rainbow Rush | jenerik | **Karar (3 Kas): Peaks of Winter** (Aesaire, CC-BY 4.0). Dosya indirilecek |
| 05 | `tunel` | Clockwork Jester (**yumuşatıldı**) | beğendi ama cızırtılı | **Yapıldı (3 Kas):** `highshelf=f=4500:g=-7,lowpass=f=7500` + loudnorm; kaynak yalnız eski OGG olduğundan OGG'den yeniden kodlandı (özgün kaynak indirilirse ondan yap) |
| 06 | `sisli` | Midnight Cruiser | fazla rock | **Karar (3 Kas): Atmospheric House II** (Bogart VGM, CC-BY 3.0; Facebook bağlantısı atıf sayfasına da). Dosya indirilecek |
| 07 | `uskudar` | Barque sur le lac | beğenmedi | **Karar (3 Kas): Eyes of the Ocean** (Tsorthan Grove, CC-BY 4.0). Dosya indirilecek |
| 08 | `atasehir` | Mist City | fena değil | kalsın (başta birkaç sn sessizlik var; kırpılabilir) |
| 09 | `sarnic` | Heartbeat | **beğendi** | kalsın |
| 10 | `kopru` | Touch The Sky | kötü | **Karar (3 Kas): Leave The World Tonight** (Kim Lightyear, CC-BY 3.0). Dosya indirilecek |
| 11 | `eyup` | **Uşşak ney taksimi** (özgün, 87 sn) | Eyüp'e değil; daha Anadolulu | **Yapıldı (3 Kas, kullanıcı: "ney'i OGG yap"):** `claude/muzik-adaylar` → `tur2/11_Eyup_Ney-Taksim-ozgun.mp3` loudnorm ile OGG+MP3 yapıldı. Sondaki 1,7 sn sessizlik döngüde nefes payı. Contemplation kaldırıldı |
| 12 | `sile` | Driving In The Rain | kötü | **Karar (3 Kas): Cyberpunk Streets in the Dead of Night** (Eric Matyas, CC-BY 3.0). Dosya indirilecek |
| 13 | `sanayi` | Factory on Mercury | **beğendi** | kalsın |
| 14 | `camlica` | Planetrise | fena değil | kalsın |
| 15 | `umraniye` | A Distant Sunrise | **Karar (3 Kas): kalsın** | kalsın |
| 16 | `boss` | CPU Showdown | **Karar (3 Kas): kalsın** | kalsın |
| 17 | `son` | Calm Piano 1 | **Karar (3 Kas): yeni sona uyuyor, kalsın** | kalsın |

- **Kullanıcı kararları 3 Kasım'da alındı** (yukarıdaki tablo). Ağ izni açık bir ortamda (`opengameart.org`) **yedi parça indirilecek:**
  Yoiyami Core Theme, Glass Forest, Peaks of Winter, Atmospheric House II, Eyes of the Ocean, Leave The World Tonight,
  Cyberpunk Streets in the Dead of Night. 3 Kasım oturumunda `opengameart.org` proxy'den 403 döndü, bu yüzden yapılamadı;
  `claude/muzik-adaylar/tur2/` yalnız 20 sn'lik önizleme içerir, oyunda kullanma.
- **Özgün beat:** kullanıcı **C2**'yi seçti, yeri **hikâye sahneleri**. C2 şu an `hopper` olarak ara sahnelerin altında çalar
  (`src/muzik/hopper.*`, `claude/muzik-adaylar` → `tur2/Beat-C2_Beton-Cello.mp3`'ten loudnorm ile yapıldı). C3 kullanılmadı.
  Glass Forest gelince ara sahnelerin bir kısmına verilebilir (`audio.js` `storyMusic`: şu an her ara sahne `hopper` çalar;
  giriş sahnesi `hikaye` = Emotional Piano).
- Tur 2 parçalarının **tam** dosyaları depoda yok; sayfa bağlantıları `claude/muzik-adaylar/README.md`'de. İndir, lisansı sayfadan
  yeniden doğrula, dönüştür, `parcalar.js` + `KAYNAKLAR.md` + atıf sayfasını güncelle, eski dosyayı sil.
- **Boyut:** `src/muzik` ≈ 58 MB (OGG 26 + MP3 34). Küçültmek için OGG `-q:a 1.5`, MP3 `-q:a 7`; ya da MP3 yedeklerini kaldırıp
  eski Safari'yi sentez yedeğine bırak. `mobil/hazirla.js` MP3'leri APK'ya koymaz.
- **Döngü:** döngü olarak yazılmamış parçalar sonda başa sıçrar; gerekirse sona 1–2 sn fade ekle ya da döngü noktası bul.
- **Atıf açıkları:** Bogart VGM Facebook bağlantısı istiyor (KAYNAKLAR.md'de var, oyun içi sayfada yok); FoxSynergy kullanıldığı
  yeri öğrenmek istiyor. Gerçek bir Safari'de MP3 yedeği hiç denenmedi.

### 2. Oyun içi "küçük anlar" (öncelik: düşük; büyük kısmı bitti)

Bölüm dosyalarında `# an: <ne> @ x,y` yorumları, şehri çalışır tutanların arka planda görünmesi için yer işaretidir
(oynanışa dokunmaz, yalnız çizim). Anlar **mekâna** (`yer`) bağlıdır ve 512 px'lik yakın katmana çizilir (`src/places2.js` sonundaki
`moment(...)` çağrıları; `x,y` işaretleri bölüm karosudur, çizimin konumu katman koordinatıdır). Dünya başına en fazla iki an kuralı
korundu; **çizilmiş anlar:** 1-1, 1-3, 2-1, **2-2**, 3-1, **3-3**, 4-1, 4-3, **5-3 (iki an: termoslu nöbetçi + şalter inince
gözlem camında başparmak)**, 6-1, **6-3**, 7-1, **7-3**, 8-2, **8-3**, 9-2, 9-3, 10-1, **10-3**, 11-1, **11-2**, **12-1**, 12-3.
Kalın olanlar 3 Kasım'da eklendi. `moment()` artık dördüncü bağımsız değişken olarak oyun durumunu (`G`) verir; şalter (5-3) ve
pompa (6-3) anları buna bağlı, önizlemede `&g=1` ile taklit edilir.
- Önizleme: `tools/onizle.html?k=<yer>&t=<sn>` arka planı ve o saniyedeki anı çizer (örn. `?k=tunel&t=9.5&s=2`).
- Bilerek **çizilmemiş** işaretler (dünya başına iki sınırı): 1-2, 3-2, 4-2, 5-1, 5-2, 7-2, 8-1, 10-2, 11-3, 12-2.
  İstenirse eklenir, ama kural gereği eski bir anın yerine.
- **Tünel binişi** (`rides.js`, `drawVehicle`): öndeki pencerede operatörün okra lambası yanar, kalkarken tavandaki zil sallanır
  (ses efekti zaten vardı).
- Sınırlamalar: 8-3'teki sepet "rüzgâr dinince" değil süreye bağlı gidip gelir; 6-3'teki yeşil lamba pompaya basıldıktan 8 sn
  yanar; 3-3'te ışıklar tüm şeridi karartıp sona doğru geri yanar.

### 3. Görsel hatalar (3 Kasım'da hepsi ele alındı; yeni durum)

- **9-2 benzin istasyonu:** arka plandaki saçak ince çelik kirişe çevrildi; oyundaki saçak sırası (`tools/sile.py`) kalın `=` blok
  yerine ince platform `-` oldu (alttan zıplanıp geçilir, üstüne basılır). **Dikkat:** bu oynanışı değiştirir (kanopinin altından yukarı
  geçilebiliyor, `S` yayı ve el feneri parçası kolaylaşmış olabilir). Üç test yeşil; elle oynarken kontrol et, istenmezse `'-'` → `'='`
  yap ve çizimi yeniden düşün.
- **9-3 fener:** kule ve burun 56 px sola alındı; kamera en sağdayken (fener kapısı) kule ekranın x≈190'ında.
- **5-1 `grafik` `o.bot`:** doğrulandı, `core.js`'te `bot` platforma yazılıyor ve `hand.js` (`drawChartBack`, `drawChartBar`) kullanıyor.
- **2-2 Tünel makine/vagon:** hâlâ elle denenmedi (bkz. bölüm 4).
- `tools/onizle.html?m=pieces`: en çok 12 sütun, fazlası alt satıra iniyor.

### 4. Elle oyun testi (öncelik: yüksek, kullanıcıyla)

36 bölüm yalnız otomatik çözücüyle ve patron botuyla test edildi; **hiçbiri elle oynanmadı.** Zorluk eğrisi (özellikle yeni
dikey bölümler, ortadaki arenalar, Kilitlenme, Tünel'in ağırlık bulmacası), kayıt noktalarının yerleri, sakin anlar ve
hatıra parçalarının bulunabilirliği oynanarak değerlendirilmeli. Kullanıcının notlarına göre düzelt.

### 5. Birleştirme ve sürüm (öncelik: kullanıcı onaylayınca)

- Kullanıcı onaylarsa bu dalı `main`'e pull request ile birleştir (doğrudan `main`'e gönderme). PR'dan önce üç test.
- README "Sürümler" tablosundaki **v2.3** satırının "Kaynak" sütunu boş; birleşme commit'inin sha'sı ve zip bağlantısıyla doldur.
- Kayıt sürümü **6**: toplanan hatıra parçaları sıfırlanır (eski parçalar yeni hikâyeye ait değil); ilerleme ve altın çarklar kalır.
  Kayıt sürümü **7** (v2.4): Eyüp ile Köprü yer değiştirdi; iki dünyanın hatıra parçaları ve altın çarkları (bölüm 18-20 ↔ 21-23)
  yer değiştirir. `src/main.js`'teki kayıt göçünü bozma.
- README'deki v2.1 satırından "demircilik" ifadeleri silindi; tarihçenin olduğu gibi kalması isteniyorsa geri koy (kullanıcıya sor).

### Nasıl çalışılır

```
python3 -m http.server                # http://localhost:8000 ; N tuşu: özgün / alternatif müzik
node tests/core.test.js               # kurallar, 11 patron (bot her patronu kendi arenasında yener)
node tests/levels.test.js             # 36 bölüm gerçek zıplama fiziğiyle geçilebilir mi (birkaç dakika)
node tests/moon.test.js
python3 tools/bolumler.py             # tools/*.py'den src/levels.js'i yeniden üret (elle düzenleme)
```

- Bölüm tasarımı `tools/<dünya>.py` (`tools/elle.py` yardımcıları: `arena(c, a, shape, …)`, `opening(c, kind)`, `stairs`).
  Kurallar: her bölümde 3 altın çark, en az 2 kayıt noktası (Eyüp 7-3 hariç), her X-2'de hatıra parçası `h`,
  görünmez `x` basamağı kullanma, açılışları ve arenaları birbirine benzetme.
- Tünel düzenekleri: `palanga` (terazi türevi), `funi` (tek halatta iki vagon; `mode: 'tarife'|'agirlik'`, `sw` ile ortada kip değişimi),
  yük bug'ı (harita karakteri `a`), patron `kilit` (Kilitlenme), `arenaMid` (patron bölüm ortasında, ölünce duvar açılır).
- Hikâye sahneleri `src/story.js` (`SCENES.<id>`); `tools/onizle.html?m=story&k=<id>&t=<sn>` ile tek kare görüntülenir.
- Kod yorumları Türkçe ve kısa; commit mesajları Türkçe.

## Sürümler

Oyun büyük değişikliklerden önce saklanır: her sürüm bir commit'e bağlıdır. Site her zaman son hâli gösterir; eski bir sürümü
oynamak için zip'ini indirip yerelde aç (`python3 -m http.server`).

| Sürüm | Tarih | İçerik | Kaynak |
|---|---|---|---|
| v2.5 | 18 Kasım 2026 | Teknokent (13. dünya, Maslak'tan sonra; dronlar, sürüm hattı, test laboratuvarı, Heisenbug). Havalimanı (14. dünya, Şişli'den sonra; uçaklar, kabarcık sıralaması, güvenlik, Yanlış Pozitif). Alt kat: ana yol teknik bölümler (26 bölüm), geçmiş temalı 16 bölüm binişlerin ve iç kapıların altında, iç içe iniş ve indiği yere dönüş, DÖNÜŞ direği, kat kat bölüm kartı, sahneler bölüme bağlı, sıralı bölüm seç listesi (kayıt sürümü 8) | `claude/alt-kat` dalı (inceleniyor) |
| v2.4 | 17 Kasım 2026 | İnceleme sonrası: Maslak sonrası ilk bakışa yakın plan ve onun gözünden plan; Eyüp sahnesinde arkadan görünüş; final kahramanın kendi çatısında başlar, kendi kapısında biter; dünya sonunda ekranın mavisine solma, atlamada kararma; bölüm kartında büyük deploy çubuğu; Eyüp 7., Köprü 8. dünya (kayıt sürümü 7); Üsküdar'da kartpostal silüet çıktı, Eyüp'te silüet küçüldü; Dev Martı'nın adı Paket Kaybı; Şişli'nin parçası anahtar destesi; 11-2'nin bir saniyede bitmesi ve bitiş ekranının zıplaması düzeltildi | [`d632bea`](https://github.com/hamiKumbasae/bug-avcisi/tree/d632bea63c9dd1886468f1750a927cda4cf79f83) · [zip](https://github.com/hamiKumbasae/bug-avcisi/archive/d632bea63c9dd1886468f1750a927cda4cf79f83.zip) |
| v2.3 | 2 Kasım 2026 | Yeni hikâye "Şehri ayakta tutanlar" (fırının üstündeki yazılımcı, her dünyanın sonunda şehri çalışır tutan biri); 12 yeni hatıra parçası (kayıt sürümü 6: toplanan parçalar sıfırlanır, ilerleme ve altın çarklar kalır); bölümlerde şehri çalışır tutanların küçük anları; 36 bölüm tekrarsız yeniden tasarlandı (görünmez basamak yok, farklı açılışlar, dikey bölümler, palindromlar, ortada arena, her patrona kendi arenası); Sanayi'nin kızgın demiri çıktı | [`df5ad58`](https://github.com/hamiKumbasae/bug-avcisi/tree/df5ad58b0492df399fc99ac4d12943d88de5305d) · [zip](https://github.com/hamiKumbasae/bug-avcisi/archive/df5ad58b0492df399fc99ac4d12943d88de5305d.zip) |
| v2.2 | 30 Ekim 2026 | Elle tasarlanmış 36 bölüm: her dünyanın kendi düzeneği (terazi, trafik, vapur, borsa panoları, sandal ve Medusa, rüzgâr, çamaşır ipi, dolmuş durağı, presler, sis, vinç), her bölümde gizli yer, 3 altın simit ve kayıt noktaları; canlar sonsuz (oyun bitmez) | [`ef9a3df`](https://github.com/hamiKumbasae/bug-avcisi/tree/ef9a3df7067d2a691ab086680b6b356098524a50) · [zip](https://github.com/hamiKumbasae/bug-avcisi/archive/ef9a3df7067d2a691ab086680b6b356098524a50.zip) |
| v2.1 | 29 Ekim 2026 | Yeni son, 12-3 Çatı, Kadosan'ın dükkân sırası, İMES'te CNC; İstanbul ağaçları (çınar, erguvan, erik, fıstık çamı); Eyüp'te ve Şile'de görünmeyen ay düzeldi, 12-1 şafakta | [`bad79db`](https://github.com/hamiKumbasae/bug-avcisi/tree/bad79dbe653d6926ca00d016f02082529b5a2061) · [zip](https://github.com/hamiKumbasae/bug-avcisi/archive/bad79dbe653d6926ca00d016f02082529b5a2061.zip) |
| v2.0 | 29 Ekim 2026 | Yeni hikâye ve yapı: iki katmanlı İstanbul, tek gün ve gece, 12 dünya yeni sırayla (Şişli, Üsküdar, Eyüp, Şile, Sanayi yeni), Eyüp'ün sessiz tepesi, 11 patron, 11 biniş (Marmaray, gece dolmuşları), o günün gerçek ayı, yeni sahneler ve 12 yeni hatıra parçası; kedi, bayrak ve gereksiz camiler çıktı | [`6509f80`](https://github.com/hamiKumbasae/bug-avcisi/tree/6509f80dbdbe385ec1f642c11827f887f3562bee) · [zip](https://github.com/hamiKumbasae/bug-avcisi/archive/6509f80dbdbe385ec1f642c11827f887f3562bee.zip) |
| v1.0 | 29 Ekim 2026 | 12 dünya, 36 bölüm, 12 patron; 10 bonus binişi (metro, metrobüs, tramvay, minibüs, taksi, Tünel füniküleri); Ataşehir dünyası; yazısız hikâye ve 12 hatıra parçası | [`2a82261`](https://github.com/hamiKumbasae/bug-avcisi/tree/2a822611a7d55d2daf7f049f5052164add01e3b4) · [zip](https://github.com/hamiKumbasae/bug-avcisi/archive/2a822611a7d55d2daf7f049f5052164add01e3b4.zip) |

Git ile bir sürüme dönmek için: `git checkout d632bea` (v2.4), `git checkout df5ad58` (v2.3), `git checkout ef9a3df` (v2.2), `git checkout bad79db` (v2.1), `git checkout 6509f80` (v2.0) ya da `git checkout 2a82261` (v1.0).

## Lisans

Kod MIT lisanslıdır (`LICENSE`). Fredoka yazı tipi SIL Open Font License ile gelir
(`src/fonts/OFL-fredoka.txt`). PeerJS (`src/vendor/LICENSE-peerjs.txt`) ve qrcode-generator
(`src/vendor/LICENSE-qrcode.txt`) MIT lisanslıdır. Ay hesabını yapan SunCalc 1.9.0
(Vladimir Agafonkin) BSD 2 maddeli lisansla gelir (`src/vendor/LICENSE-suncalc.txt`).

**Müzik kaynakları:** alternatif müzikteki parçalar OpenGameArt.org'dan, kendi lisanslarıyla gelir (CC0 ya da CC-BY 3.0 / 4.0)
ve MIT lisansına girmez; sanatçılar, kaynak sayfaları ve atıflar `src/muzik/KAYNAKLAR.md`'de.

## Android uygulaması (APK)

Oyun, [Capacitor](https://capacitorjs.com/) kabuğuyla Android uygulaması olarak da derlenir. `main` dalına oyunla ilgili her gönderimde
`.github/workflows/apk.yml` APK'yı GitHub'ın sunucularında derler ve [Releases](https://github.com/hamiKumbasae/bug-avcisi/releases/latest)
sayfasına `BugAvcisi.apk` olarak koyar. Telefondan indirip açmak kurmaya yeter.

- `mobil/` — uygulama ayarları (`capacitor.config.json`), simge ve açılış görselleri (`mobil/assets`), hazırlama betiği (`hazirla.js`).
- `src/app.js` — yalnızca uygulamanın içinde çalışır: geri tuşu oyunu duraklatır, ana menüde uygulamadan çıkar.
- Uygulama yatay ekrana kilitli ve tam ekran açılır.
- İmza: depo ayarlarında `BA_KEYSTORE_B64`, `BA_KEYSTORE_PASS`, `BA_KEY_ALIAS`, `BA_KEY_PASS` sırları varsa sürüm APK'sı o anahtarla imzalanır
  (yeni sürümler eskisinin üzerine kurulur). Yoksa hata ayıklama (debug) APK'sı çıkar.

## Arduino oyun kolu

Arduino Uno + iki joystick ile yapılmış oyun koluyla da oynanabilir (Chrome veya Edge, USB üzerinden Web Serial). Oyunun altındaki **Arduino kumanda** düğmesine basıp portu seçmen yeterli; sonraki açılışlarda kendiliğinden bağlanır. Arduino kodu ve bağlantı: [blok-kirma/arduino/kumanda](https://github.com/hamiKumbasae/blok-kirma/tree/main/arduino/kumanda).

| Kumanda | Oyunda |
|---|---|
| Sol joystick ◀ ▶ | Yürü |
| Sol joystick ▼ | İnce platformdan in |
| Sol joystick (menüde) | Gezin |
| Sağ joystick ▲ | Zıpla / seç |
| Sağ joystick ◀ ▶ | Koş / kod at |
| Sağ joystick topuzu | Duraklat |
| Sol joystick topuzu | Geri |

İlk bağlantıda iki joystick de bir kez sağa ve yukarı itilerek ayarlanır; bu ayar aynı sitedeki diğer oyunlarla ortaktır.
