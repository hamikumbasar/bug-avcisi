// Bug Avcısı: İstanbul — alternatif müzik için dosyadan çalan parçalar (OpenGameArt.org vb.).
//
// Menüde "MÜZİK: ALTERNATİF" seçiliyken (ya da N tuşu) buradaki şarkılar sentezin yerine dosyadan, döngüyle çalar.
// Listede olmayan şarkılar sentezle çalar: hikâye sahneleri elektrik piyano, Eyüp ney, bölümler çiptün.
// Dosya yüklenemezse oyun sessizce sentezle devam eder.
//
// Parça eklemek:
//   1. OpenGameArt.org'da Art Type: Music, License: CC0 ya da CC-BY 4.0 / 3.0 süzgeciyle ara.
//      (CC-BY-SA'dan ve GPL'den kaçın: oyunun MIT lisansıyla karışır. "NC" (ticari değil) olanları kullanma.)
//   2. Dosyayı src/muzik/ içine OGG (Vorbis, 44.1 kHz, -q:a 2) ve MP3 (-q:a 5) olarak koy, ses düzeyini -18 LUFS'a getir:
//        ffmpeg -i kaynak -vn -map_metadata -1 -af loudnorm=I=-18:TP=-1.5 -ar 44100 -ac 2 -c:a libvorbis -q:a 2 ad.ogg
//      (dosya başına en çok 2.5 MB). MP3, OGG çözemeyen eski Safari için; APK'ya kopyalanmaz.
//   3. Aşağıya bir satır ekle; CC-BY ise sanatçı ve kaynak zorunlu. src/muzik/KAYNAKLAR.md'ye de yaz.
//
// Şarkı adları (anahtar):
//   bölümler: maslak, carsi (Tünel dalıyla birleşince: tunel), sisli, uskudar, atasehir, sarnic, kopru, eyup, sile, sanayi, camlica, umraniye, boss
//   ekranlar: title (ana menü), son (oyunun sonu)
//   hikâye:   hikaye (giriş sahnesi), hopper (ara sahnelerin altı; yalnız alternatifte çalar)
//
// Satır biçimi:
//   sarnic: { dosya: ['src/muzik/sarnic.ogg', 'src/muzik/sarnic.mp3'], ad: 'Parçanın adı', sanatci: 'Sanatçı',
//             lisans: 'CC0', kaynak: 'https://opengameart.org/content/...', ses: 0.7 },
//   dosya sırayla denenir (önce OGG, çözülemezse MP3). ses: 0-1 arası kazanç (yoksa 0.8); parçalar -18 LUFS'a
//   eşitlendi; ses 0.6 civarında sentez müzikle aynı yükseklikte, efektlerin altında kalır. Yoğun ya da
//   sahnenin altında duran parçalar (hopper, boss, sanayi, eyup) biraz daha kısık. Atıflar oyunda NASIL OYNANIR'ın ikinci sayfasında.
(function (root) {
  'use strict';
  const f = (ad) => ['src/muzik/' + ad + '.ogg', 'src/muzik/' + ad + '.mp3'];
  const M = root.BA_MUZIK = {
    title:    { dosya: f('title'), ad: 'Hush Hamlet', sanatci: 'Zane Little Music', lisans: 'CC0',
               kaynak: 'https://opengameart.org/content/hush-hamlet', ses: 0.6 },   // ana menü
    hikaye:   { dosya: f('hikaye'), ad: 'Emotional Piano', sanatci: 'Centurion_of_war', lisans: 'CC0',
               kaynak: 'https://opengameart.org/content/emotional-piano-0', ses: 0.6 },   // giriş sahnesi
    hopper:   { dosya: f('hopper'), ad: 'Another August', sanatci: 'The Cynic Project (cynicmusic.com)', lisans: 'CC0',
               kaynak: 'https://opengameart.org/content/another-august', ses: 0.45 },   // ara sahnelerin altı
    maslak:   { dosya: f('maslak'), ad: 'Rainbow Rush', sanatci: 'Yubatake', lisans: 'CC-BY 4.0',
               kaynak: 'https://opengameart.org/content/rainbow-rush', ses: 0.6 },   // 1. dünya
    tunel:    { dosya: f('tunel'), ad: 'Clockwork Jester', sanatci: 'Arold Valda (aroldv)', lisans: 'CC-BY 4.0',
               kaynak: 'https://opengameart.org/content/clockwork-jester', ses: 0.6 },   // 2. dünya
    sisli:    { dosya: f('sisli'), ad: 'Midnight Cruiser', sanatci: 'Zane Little Music', lisans: 'CC0',
               kaynak: 'https://opengameart.org/content/midnight-cruiser', ses: 0.6 },   // 3. dünya
    uskudar:  { dosya: f('uskudar'), ad: 'Barque sur le lac', sanatci: 'Loyalty Freak Music (Komiku)', lisans: 'CC0',
               kaynak: 'https://opengameart.org/content/barque-sur-le-lac', ses: 0.6 },   // 4. dünya
    atasehir: { dosya: f('atasehir'), ad: 'Mist City', sanatci: 'Section7', lisans: 'CC-BY 4.0',
               kaynak: 'https://opengameart.org/content/mist-city', ses: 0.65 },   // 5. dünya
    sarnic:   { dosya: f('sarnic'), ad: 'Heartbeat', sanatci: 'tcarisland', lisans: 'CC-BY 4.0',
               kaynak: 'https://opengameart.org/content/heartbeat', ses: 0.65 },   // 6. dünya
    kopru:    { dosya: f('kopru'), ad: 'Touch The Sky', sanatci: 'Zodik', lisans: 'CC-BY 3.0',
               kaynak: 'https://opengameart.org/content/zodik-touch-the-sky', ses: 0.65 },   // 7. dünya
    eyup:     { dosya: f('eyup'), ad: 'Contemplation', sanatci: 'Joth', lisans: 'CC0',
               kaynak: 'https://opengameart.org/content/contemplation-0', ses: 0.55 },   // 8. dünya
    sile:     { dosya: f('sile'), ad: 'Driving In The Rain', sanatci: 'İlker Yalçıner (onemansymphony)', lisans: 'CC-BY 4.0',
               kaynak: 'https://opengameart.org/content/driving-in-the-rain', ses: 0.6 },   // 9. dünya
    sanayi:   { dosya: f('sanayi'), ad: 'Factory on Mercury', sanatci: 'Eric Matyas (soundimage.org)', lisans: 'CC-BY 3.0',
               kaynak: 'https://opengameart.org/content/factory-on-mercury', ses: 0.55 },   // 10. dünya
    camlica:  { dosya: f('camlica'), ad: 'Planetrise', sanatci: 'FoxSynergy', lisans: 'CC-BY 3.0',
               kaynak: 'https://opengameart.org/content/planetrise', ses: 0.6 },   // 11. dünya
    umraniye: { dosya: f('umraniye'), ad: 'A distant Sunrise', sanatci: 'Bogart VGM', lisans: 'CC-BY 4.0',
               kaynak: 'https://opengameart.org/content/a-distant-sunrise', ses: 0.6 },   // 12. dünya
    boss:     { dosya: f('boss'), ad: 'CPU Showdown', sanatci: 'MegaPixel Music', lisans: 'CC-BY 3.0',
               kaynak: 'https://opengameart.org/content/cpu-showdown', ses: 0.55 },   // patron dövüşleri
    son:      { dosya: f('son'), ad: 'Calm Piano 1 (Vaporware)', sanatci: 'The Cynic Project (cynicmusic.com)', lisans: 'CC0',
               kaynak: 'https://opengameart.org/content/calm-piano-1-vaporware', ses: 0.6 },   // oyunun sonu
  };
  // 2. dünyanın şarkı adı bu dalda hâlâ 'carsi'; Tünel dalıyla birleşince WORLD_SONG[1] 'tunel' olur.
  // O zamana kadar aynı parça iki adla da çalsın (atıf listesinde bir kez görünür).
  M.carsi = M.tunel;
})(window);
