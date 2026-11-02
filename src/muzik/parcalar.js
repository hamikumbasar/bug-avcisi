// Bug Avcısı: İstanbul — alternatif müzik için dosyadan çalan parçalar (OpenGameArt.org vb.).
//
// Menüde "MÜZİK: ALTERNATİF" seçiliyken (ya da N tuşu) buradaki şarkılar sentezin yerine dosyadan, döngüyle çalar.
// Listede olmayan şarkılar sentezle çalar: hikâye sahneleri elektrik piyano, Eyüp ney, bölümler çiptün.
// Dosya yüklenemezse oyun sessizce sentezle devam eder.
//
// Parça eklemek:
//   1. OpenGameArt.org'da Art Type: Music, License: CC0 ya da CC-BY 4.0 / 3.0 süzgeciyle ara.
//      (CC-BY-SA'dan ve GPL'den kaçın: oyunun MIT lisansıyla karışır. "NC" (ticari değil) olanları kullanma.)
//   2. Dosyayı OGG ya da MP3 olarak src/muzik/ içine koy (kısa, döngüye uygun, 1-3 MB).
//   3. Aşağıya bir satır ekle; CC-BY ise sanatçı ve kaynak zorunlu. src/muzik/KAYNAKLAR.md'ye de yaz.
//
// Şarkı adları (anahtar):
//   bölümler: maslak, carsi, sisli, uskudar, atasehir, sarnic, kopru, eyup, sile, sanayi, camlica, umraniye, boss
//   ekranlar: title (ana menü), son (oyunun sonu)
//   hikâye:   hikaye (giriş sahnesi), hopper (ara sahnelerin altı; yalnız alternatifte çalar)
//
// Örnek:
//   sarnic: { dosya: 'src/muzik/sarnic.ogg', ad: 'Parçanın adı', sanatci: 'Sanatçı', lisans: 'CC0',
//             kaynak: 'https://opengameart.org/content/...', ses: 0.7 },
(function (root) {
  'use strict';
  root.BA_MUZIK = {
  };
})(window);
