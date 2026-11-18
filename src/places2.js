// Bug Avcısı: İstanbul — v2.0 mekânları. Yeni dünyalar eski çizimlerin başka ışıktaki hâlleriyle kurulur
// (SC.at: aynı çizim başka bir saatte); yalnız gerekenler yeni çizilir: plaza lobisi, Eyüp'ün teleferiği ve tepesi,
// Şile yolu, benzin istasyonu, Şile Feneri, DES'in depo rafları, Kadosan'ın dükkân sırası, Ümraniye'de çatılar ve
// Teknokent (v2.5): kampüs, derleme hattı, test laboratuvarı; Havalimanı: apron, bagaj salonu, güvenlik.
// Katmanlar 512 mantıksal piksel genişliğinde, kenarlardan kesintisiz tekrarlanır; zemin çizgisi y=214.
(function (root) {
  'use strict';
  const A = root.BA_ART, SC = root.BA_SCENE;
  const { lin, rng } = A;
  const { pen, mix, ferry, seagull, maidensTower } = SC;
  const { B, C, E, P, rect, archWin, hillMosque, bridge, house, hillsY, hills, hillHouses, cloud, glassTower, homeTower, camlicaTower, fistikCami,
    tree, cinar } = SC.kit;
  const { grad, glow, skyGrad, stars, lamp, rain } = SC.pk;
  const TAU = Math.PI * 2, W = 512;
  const DR = SC.DRAW;
  const NONE = 'rgba(0,0,0,0)';

  // ---------- ortak parçalar ----------
  // sahnenin saati (o günün güneşine göre), İstanbul saatiyle "16:40"
  function sceneClock(slot) {
    const M = root.BA_MOON;
    if (!M || !root.SunCalc) return '';
    const t = new Date(M.sceneTime(slot, new Date()).getTime() + M.TZ * 3600e3);
    return String(t.getUTCHours()).padStart(2, '0') + ':' + String(t.getUTCMinutes()).padStart(2, '0');
  }
  // şehir ekranı: direğe asılı büyük ekran; saat ve kayan bir dalga
  function cityScreen(g, x, y, w, h, clock) {
    rect(g, x + w / 2 - 3, y + h, 6, 214 - y - h, '#2a2e3a');
    B(g, x - 3, y - 3, w + 6, h + 6, 2, '#1a1e2c');
    g.fillStyle = grad(g, 0, y, 0, y + h, [[0, '#2a64d8'], [1, '#1a3a9a']]); g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(140,220,255,0.7)'; g.lineWidth = 1.2; g.beginPath();
    for (let k = 0; k <= w; k += 2) g.lineTo(x + k, y + h * 0.78 + Math.sin(k / 6) * 2.2);
    g.stroke();
    glow(g, x + w / 2, y + h / 2, w * 0.8, 'rgb(90,150,255)', 0.18);
    g.fillStyle = '#ffffff'; g.font = `600 ${Math.round(h * 0.42)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(clock, x + w / 2, y + h * 0.4);
  }
  // servi ağacı
  function cypress(g, x, by, h, col) { g.fillStyle = col; g.beginPath(); g.ellipse(x, by - h / 2, h * 0.14, h / 2, 0, 0, TAU); g.fill(); }
  // basit bir insan silüeti (yüzsüz): ayakta, kollar yanda
  function person(g, x, by, h, body, head) {
    B(g, x - h * 0.17, by - h * 0.78, h * 0.34, h * 0.5, h * 0.1, body);
    rect(g, x - h * 0.12, by - h * 0.3, h * 0.09, h * 0.3, mix(body, '#000000', 0.35)); rect(g, x + h * 0.03, by - h * 0.3, h * 0.09, h * 0.3, mix(body, '#000000', 0.35));
    C(g, x, by - h * 0.88, h * 0.12, head || '#c89a7a');
  }
  // kepenk (yükseklik: ne kadar iniktir)
  function shutter(g, x, y, w, h, col) {
    rect(g, x, y, w, h, col || '#8a8e98');
    for (let yy = y + 2; yy < y + h; yy += 3) rect(g, x, yy, w, 0.8, 'rgba(40,40,50,0.35)');
    rect(g, x, y + h - 2, w, 2, 'rgba(30,30,40,0.5)');
  }
  // floresan: çubuk ve soğuk ışık
  function tube(g, x, y, w) {
    glow(g, x + w / 2, y + 2, w * 0.9, 'rgb(220,240,255)', 0.35);
    B(g, x, y, w, 2.4, 1, '#f4fbff');
  }
  // ================= 3 ŞİŞLİ (öğleden sonra → akşamüstü) =================
  // 3-1 Mecidiyeköy Meydanı: Büyükdere Caddesi öğleden sonra ışığında; kuleler arasında şehir ekranı, ekranda sahnenin saati
  DR.mecidiyekoy = SC.at(DR.maslak, 'ogledenSonra', {
    sky: SC.skyOf('ogledenSonra', { clouds: [[60, 46, 1, 'rgba(255,248,236,0.85)'], [330, 30, 0.8, 'rgba(255,244,230,0.75)']] }),
    nearPost(g) { pen('rgba(30,50,80,0.55)', 0.5); cityScreen(g, 258, 112, 40, 26, sceneClock('ogledenSonra')); },
  });

  // ofis gökyüzü (cam ardında şehir) başka bir saatte
  const officeSky = (slot) => {
    const L = SC.LIGHT[slot];
    return {
      draw(g, vw, vh) {
        DR.toplanti.sky.draw(g, vw, vh);
        g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = L.mul; g.fillRect(0, 0, vw, vh); g.restore();
        if (slot === 'aksamustu') { g.fillStyle = grad(g, 0, 60, 0, vh, [[0, 'rgba(255,170,90,0)'], [1, 'rgba(255,150,80,0.35)']]); g.fillRect(0, 60, vw, vh - 60); }
      },
      noMoon: true,
    };
  };
  // 3-2 Plaza Lobisi: cam cephenin ardında şehir; resepsiyon, turnike, asansörler, döner kapı
  DR.plazaLobi = {
    sky: officeSky('ogledenSonra'),
    far: SC.tinted(DR.toplanti.far, SC.LIGHT.ogledenSonra.mul),
    near: SC.tinted((g) => {
      pen('rgba(40,50,70,0.6)', 0.5);
      // döner kapı ve cam giriş
      B(g, 8, 120, 92, 94, 1, 'rgba(210,235,250,0.3)'); rect(g, 8, 118, 92, 4, '#5a6474');
      for (const x of [8, 52, 98]) rect(g, x, 120, 2.4, 94, '#5a6474');
      E(g, 54, 172, 22, 42, 'rgba(200,225,245,0.35)'); lin(g, 54, 130, 54, 214, '#7a8494', 1.4); lin(g, 34, 172, 74, 172, 'rgba(122,132,148,0.7)', 1);
      B(g, 32, 122, 44, 6, 1, '#7a8494');
      g.fillStyle = 'rgba(255,255,255,0.35)'; P(g, [16, 210, 24, 210, 44, 124, 36, 124], 'rgba(255,255,255,0.25)');
      // resepsiyon: ahşap kaplı uzun tezgâh, arkasında görevli
      person(g, 160, 196, 30, '#2a3a5a', '#b88a6a');
      B(g, 120, 186, 92, 28, 4, '#c8a274'); rect(g, 120, 186, 92, 4, '#f2f0ea'); for (let x = 126; x < 210; x += 8) rect(g, x, 192, 0.8, 22, 'rgba(90,60,30,0.3)');
      B(g, 176, 176, 14, 10, 1, '#1e2430'); rect(g, 182, 183, 2, 3, '#5a6070');
      // turnikeler
      for (let k = 0; k < 4; k++) {
        const x = 232 + k * 20;
        B(g, x, 192, 6, 22, 1.5, '#c8ccd4'); rect(g, x + 1.4, 192, 3, 1.2, k === 1 ? '#ff4a4a' : '#5aff8a');
        P(g, [x + 6, 196, x + 15, 196, x + 15, 208, x + 6, 206], 'rgba(200,230,255,0.45)');
      }
      // asansörler: çelik kapılar ve kat göstergesi
      for (let k = 0; k < 3; k++) {
        const x = 330 + k * 44;
        B(g, x, 140, 36, 74, 1, '#9aa2ae'); rect(g, x + 3, 146, 30, 68, '#c8ced8'); rect(g, x + 17.6, 146, 0.8, 68, '#7a8494');
        B(g, x + 10, 132, 16, 6, 1, '#1e2430'); rect(g, x + 13, 134, 4, 2, '#ff9a4a'); rect(g, x + 19, 134, 4, 2, '#ff9a4a');
        g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(x + 4, 147, 5, 66);
      }
      // saksılar ve bekleme koltuğu
      for (const px of [110, 476]) { B(g, px - 9, 196, 18, 18, 2, '#e8e8ec'); for (const [dx, dy, r] of [[0, -22, 10], [-7, -12, 8], [7, -14, 8]]) C(g, px + dx, 196 + dy, r, '#3f9a4a'); }
      B(g, 486, 196, 26, 12, 4, '#3a5a8a'); B(g, 488, 186, 24, 12, 4, '#4a6a9a');
    }, SC.LIGHT.ogledenSonra.mul),
  };

  // 3-3 Mesai Sonu: Toplantı Katı akşamüstü; ofis boşalır, tavan ışıkları teker teker söner, bir masa lambası yanık kalır
  const DESK_LAMP = [384 + 30, 186];   // üçüncü masanın köşesi
  DR.mesaiSonu = SC.at(DR.toplanti, 'aksamustu', {
    sky: officeSky('aksamustu'),
    lights: 0,
    nearPost(g) {
      pen('rgba(40,50,70,0.65)', 0.5);
      // kapanmış ekranlar, geri itilmiş sandalyeler
      for (let k = 0; k < 2; k++) { const x = 292 + k * 44; B(g, x + 10, 164, 22, 15, 1, '#141822'); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 12, 166, 6, 11); }
      // masa lambası
      const [lx, ly] = DESK_LAMP;
      lin(g, lx, ly, lx - 4, ly - 14, '#2a2e38', 1.2); lin(g, lx - 4, ly - 14, lx + 4, ly - 20, '#2a2e38', 1.2);
      P(g, [lx + 1, ly - 22, lx + 9, ly - 19, lx + 7, ly - 15, lx - 1, ly - 18], '#2a3a5a');
      B(g, lx - 4, ly - 1.4, 8, 1.6, 0.6, '#2a2e38');
    },
    anim: (L) => {
      // tavan ışıkları zamanla teker teker söner (bölümün saatine göre); oda kararır, masa lambası yanık kalır
      const G = L.G, t = G ? G.t : 0;
      const ORDER = [6, 1, 3, 7, 0, 4, 2, 5], off = (i) => t > 10 + ORDER.indexOf(i) * 13;
      let n = 0;
      L.far((g) => {
        for (let i = 0; i < 8; i++) {
          if (!off(i)) continue;
          const x = 14 + i * 64;
          g.fillStyle = 'rgba(60,70,90,0.55)'; g.fillRect(x - 4, 38, 44, 14);
          B(g, x, 38, 36, 4, 1.5, '#9aa0ac');
        }
      });
      for (let i = 0; i < 8; i++) if (off(i)) n++;
      const k = n / 8;
      if (k > 0) {
        // ışıklar söndükçe oda akşamın rengine kararır (renkler korunur)
        L.screen.save(); L.screen.globalCompositeOperation = 'multiply';
        L.screen.fillStyle = mix('#ffffff', '#4a4470', k * 0.85); L.screen.fillRect(0, 0, L.vw, L.vh); L.screen.restore();
      }
      L.near((g) => {
        const [lx, ly] = DESK_LAMP;
        const gl = g.createRadialGradient(lx + 5, ly - 14, 0, lx + 5, ly - 14, 34);
        gl.addColorStop(0, `rgba(255,214,140,${0.45 + 0.3 * k})`); gl.addColorStop(1, 'rgba(255,214,140,0)');
        g.fillStyle = gl; g.fillRect(lx - 30, ly - 50, 70, 70);
        g.fillStyle = `rgba(255,226,160,${0.25 + 0.25 * k})`; P(g, [lx + 1, ly - 17, lx + 7, ly - 15, lx + 18, ly, lx - 8, ly], g.fillStyle);
      });
    },
  });

  // ================= 4 ÜSKÜDAR (gün batımı) =================
  DR.iskeleAksam = SC.at(DR.iskele, 'gunbatimi', { sky: SC.skyOf('gunbatimi', { sun: [96, 178, 18, '#ffd890'] }), farMul: '#f8cdb4' });
  DR.carsiAksam = SC.at(DR.balikPazari, 'gunbatimi', { sky: SC.skyOf('gunbatimi', { sun: [430, 196, 20, '#ffd890'] }) });
  // 4-3 Sahil: karşı kıyının silüeti, Kız Kulesi (bayraksız) ve geçen vapur; önde çınarlar ve çay bahçesi
  DR.sahil = SC.at(DR.moda, 'gunbatimi', {
    sky: SC.skyOf('gunbatimi', { sun: [150, 172, 18, '#ffd890'] }),
    farMul: '#fbe0d0',
    farPre(g) {
      maidensTower(g, 120, 199, 0.9, { rock: '#3a3060', rockL: '#463a6a', wall: '#6a5a8a', wallD: '#5a4a7a', roof: '#4a3c6c', trim: '#7a6a9a', win: '#ffd88a', lit: '#ffe6a0' });
      ferry(g, 186, 207, 0.42, { hull: '#2a2244', white: '#cfc4e0', win: '#ffd88a', funnel: '#e8c070' });
    },
  });

  // ================= 8 KÖPRÜ (gece) =================
  // 8-1 Ayak: köprü gece; tabliyede ve halatta renkli ışıklar, kıyıda yanan pencereler
  DR.kopruGece = SC.at(DR.kopru, 'gece', {
    farPost(g) {
      g.fillStyle = 'rgba(255,220,170,0.12)'; g.fillRect(16, 146, 480, 9);
      bridge(g, 16, 496, 150, 70, { cable: NONE, hang: NONE, deck: NONE, tower: NONE, towerD: NONE, light: true, leds: ['#ffe28a', '#8af0ff', '#ff9ad8'] });
    },
    nearPost(g) { for (const lx of [40, 250, 480]) { glow(g, lx, 185, 16, 'rgb(255,226,150)', 0.6); C(g, lx, 185, 2, '#fff2c0'); } },
  });
  // 8-2 Halatlar: gece ana halatın üstü; aşağıda Boğaz'ın ışıkları
  DR.halatlarGece = SC.at(DR.halatlar, 'gece', {
    sky: SC.skyOf('gece', { moon: [130, 40, 10] }),
    farPost(g) {
      for (const [fx, fy] of [[230, 196], [290, 214]]) for (let k = -2; k <= 2; k++) { rect(g, fx + k * 2.4, fy - 2.2, 1, 0.8, '#ffe39a'); }
      glow(g, 449, 40, 10, 'rgb(255,60,60)', 0.7); C(g, 449, 40, 1.4, '#ff4a4a'); glow(g, 464, 40, 10, 'rgb(255,60,60)', 0.7); C(g, 464, 40, 1.4, '#ff4a4a');
    },
    nearPost(g) {
      const y = (x) => 96 - Math.pow((x - 256) / 256, 2) * 66;
      const cols = ['#ffe28a', '#8af0ff', '#ff9ad8'];
      for (let x = 8, k = 0; x < W; x += 16, k++) { glow(g, x, y(x), 8, 'rgb(255,240,200)', 0.35); C(g, x, y(x), 1.3, cols[k % 3]); }
    },
  });

  // ================= 7 EYÜP (gece yarısı) =================
  // 7-1 Balat Yokuşu: renkli evler gece yarısı; birkaç pencere yanık, sokak lambaları, aydınlatılmış Eyüp Sultan
  DR.balatGece = SC.at(DR.eyupBalat, 'geceyarisi', {
    farPost(g) { const base = hillsY(150, 44, 721); glow(g, 420, base(420) - 18, 46, 'rgb(255,226,170)', 0.22); },
    nearPost(g) {
      const hy = (x) => 214 - Math.max(0, Math.min(1, x / 420)) * 22;
      for (const lx of [44, 196, 352, 486]) lamp(g, lx, Math.min(214, hy(lx)) + 1, 34);
    },
  });

  // gece yarısı uzak tepe: Haliç'e inen yamaç, servi ağaçları, aşağıda yanan pencereler
  const halicNight = SC.tinted(DR.halicKiyisi.far, SC.LIGHT.geceyarisi.mul, {
    night: { p: 0.3, lit: '#ffd88a' },
    post(g) {
      // metro köprüsünün ışıkları ve suya düşen yansımaları
      for (let x = 152; x < 478; x += 6) { rect(g, x, 176.6, 2, 1, '#fff0c0'); }
      for (const px of [240, 390]) { glow(g, px, 98, 8, 'rgb(255,255,255)', 0.5); C(g, px, 97, 1, '#ffffff'); }
      g.fillStyle = 'rgba(255,220,150,0.18)'; for (let x = 156; x < 476; x += 14) g.fillRect(x, 186, 1.4, 10 + (x % 5));
    },
  });

  // 7-2 Teleferik: Eyüp'ten tepeye çıkan teleferik; yamaçta serviler ve eski mezar taşları, tepede istasyon
  DR.teleferik = {
    sky: SC.skyOf('geceyarisi', { moon: [90, 40, 10] }),
    far: SC.tinted(DR.eyupBalat.far, SC.LIGHT.geceyarisi.mul, {
      night: SC.LIGHT.geceyarisi.night,
      post(g) { const base = hillsY(150, 44, 721); glow(g, 420, base(420) - 18, 46, 'rgb(255,226,170)', 0.22); },
    }),
    near(g) {
      pen('rgba(10,10,30,0.6)', 0.5);
      // yamaç: ortada tepe, iki yana iner (kenarlardan kesintisiz)
      const hy = (x) => 214 - 70 * Math.pow(Math.sin(Math.PI * x / W), 1.6);
      g.beginPath(); g.moveTo(0, 240); for (let x = 0; x <= W; x += 4) g.lineTo(x, hy(x)); g.lineTo(W, 240); g.closePath(); g.fillStyle = '#1e2240'; g.fill();
      g.strokeStyle = '#2c3256'; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= W; x += 4) g.lineTo(x, hy(x)); g.stroke();
      // eski mezar taşları ve serviler
      const r = rng(821);
      for (let x = 10; x < W; x += 10 + r() * 14) {
        const y = hy(x) + 3 + r() * 14;
        if (y > 214) continue;
        if (r() < 0.45) cypress(g, x, y + 2, 30 + r() * 26, '#121530');
        else { const h = 6 + r() * 5; B(g, x - 1.6, y - h, 3.2, h, 1.4, '#3a3e5a'); }
      }
      // halatlar ve kabinler (tepedeki istasyondan iki yana)
      const ST = [256, hy(256) - 46];
      const cab = (x0, y0, x1, y1, t, col) => {
        const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        lin(g, x, y, x, y + 6, '#2a2e40', 0.8);
        B(g, x - 6, y + 6, 12, 10, 2.4, col); rect(g, x - 4.6, y + 8, 9.2, 4, '#ffe6a8');
        glow(g, x, y + 10, 12, 'rgb(255,226,160)', 0.35);
      };
      for (const dy of [0, 5]) {
        g.strokeStyle = '#3a3e58'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(0, 150 + dy); g.lineTo(ST[0], ST[1] + dy); g.lineTo(W, 150 + dy); g.stroke();
      }
      cab(0, 150, ST[0], ST[1], 0.35, '#c83a3a'); cab(0, 155, ST[0], ST[1] + 5, 0.72, '#c83a3a');
      cab(W, 150, ST[0], ST[1], 0.55, '#c83a3a');
      // istasyon: cam çatılı küçük yapı
      B(g, ST[0] - 22, ST[1] - 4, 44, 26, 1, '#3a3e58'); P(g, [ST[0] - 26, ST[1] - 4, ST[0] + 26, ST[1] - 4, ST[0], ST[1] - 16], '#2a2e48');
      rect(g, ST[0] - 18, ST[1] + 2, 36, 10, '#ffe0a0'); glow(g, ST[0], ST[1] + 6, 30, 'rgb(255,220,150)', 0.4);
      // yokuştaki merdivenli yol ve fenerler
      for (const lx of [70, 160, 352, 442]) lamp(g, lx, hy(lx) + 4, 22);
    },
  };

  // 7-3 Tepe: gece yarısı, sade; aşağıda Haliç ve köprünün ışıkları. Tepede (oyunda) bir bank
  DR.tepe = {
    sky: SC.skyOf('geceyarisi', { stars: 150, moon: [380, 40, 12] }),
    far: halicNight,
    near(g) {
      pen('rgba(10,10,30,0.6)', 0.5);
      // yalnız birkaç servi ve bir fener; geri kalanı gökyüzü ve aşağıdaki şehir
      for (const [x, h] of [[24, 70], [40, 52], [300, 64], [470, 84], [488, 60]]) cypress(g, x, 216, h, '#0e1028');
      lamp(g, 140, 214, 40);
    },
  };

  // ================= 9 ŞİLE (gece yarısından sonra) =================
  const sileSky = SC.skyOf('geceyarisindanSonra', { stars: 220, moon: [400, 40, 10] });
  // tepeler ve çam ormanı (şehir ışığı yok)
  function forest(g, seed) {
    const b1 = hillsY(176, 30, seed), b2 = hillsY(196, 18, seed + 1);
    hills(g, b1, '#141a3a');
    const r = rng(seed + 2);
    for (let x = 0; x < W; x += 5 + r() * 5) { const y = b1(x) + 2, s = 0.5 + r() * 0.4; P(g, [x - 6 * s, y + 2, x + 6 * s, y + 2, x, y - 20 * s], '#10142e'); }
    hills(g, b2, '#0c1028');
    for (let x = 0; x < W; x += 4 + r() * 4) { const y = b2(x) + 3, s = 0.7 + r() * 0.5; P(g, [x - 6 * s, y + 2, x + 6 * s, y + 2, x, y - 22 * s], '#090c22'); }
  }
  // yol kenarı: bariyer ve reflektörlü dikmeler
  function guardrail(g, y) {
    for (let x = 6; x < W; x += 32) rect(g, x, y, 2.4, 214 - y, '#5a6070');
    B(g, 0, y, W, 5, 1, '#8a909c'); rect(g, 0, y + 2, W, 0.8, '#5a6070');
    for (let x = 22; x < W; x += 64) { rect(g, x, y - 14, 3, 14 + 214 - y - 5, '#e8e8ec'); rect(g, x, y - 12, 3, 3, '#ff5a3a'); glow(g, x + 1.5, y - 10.5, 4, 'rgb(255,120,80)', 0.4); }
  }
  // 9-1 Gece Yolu: orman kenarında ıssız yol, tek bir sokak lambası, yol tabelası
  DR.sileYol = {
    sky: sileSky,
    far(g) { forest(g, 911); },
    near(g) {
      pen('rgba(0,0,10,0.6)', 0.5);
      const r = rng(912);
      for (let x = 0; x < W; x += 18 + r() * 30) { const s = 1 + r() * 0.8; P(g, [x - 8 * s, 214, x + 8 * s, 214, x, 214 - 40 * s], '#070a1c'); P(g, [x - 6 * s, 214 - 18 * s, x + 6 * s, 214 - 18 * s, x, 214 - 52 * s], '#070a1c'); }
      guardrail(g, 196);
      // yol tabelası: yön oku ve mesafe
      rect(g, 300, 150, 3, 64, '#5a6070'); rect(g, 326, 150, 3, 64, '#5a6070');
      B(g, 290, 132, 50, 26, 2, '#1e6a3a');
      g.strokeStyle = '#ffffff'; g.lineWidth = 0.8; g.strokeRect(292.5, 134.5, 45, 21);
      g.fillStyle = '#ffffff'; g.font = '600 7px Fredoka, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('ŞİLE', 297, 141); g.fillText('24', 297, 150);
      P(g, [324, 141, 332, 141, 332, 138, 336, 143, 332, 148, 332, 145, 324, 145], '#ffffff');
      // tek sokak lambası
      lin(g, 160, 214, 160, 120, '#3a3e4a', 2); lin(g, 160, 120, 176, 116, '#3a3e4a', 1.6); B(g, 172, 114, 10, 4, 1.5, '#4a4e5a');
      glow(g, 177, 119, 50, 'rgb(255,214,140)', 0.35); g.fillStyle = 'rgba(255,214,140,0.12)'; P(g, [173, 119, 181, 119, 214, 214, 140, 214], 'rgba(255,214,140,0.12)');
    },
  };
  // 9-2 Benzin İstasyonu: yol kenarında ıssız istasyon, floresan saçak, tek görevli
  DR.benzin = {
    sky: sileSky,
    far(g) { forest(g, 921); },
    near(g) {
      pen('rgba(0,0,10,0.65)', 0.5);
      // saçak
      for (const px of [130, 300]) { rect(g, px - 2, 106, 4, 108, '#aeb4be'); rect(g, px + 0.6, 106, 1.4, 108, '#8a909c'); }
      B(g, 96, 100, 244, 5, 1, '#dfe4ea'); rect(g, 96, 105, 244, 1.6, '#2a8a5a'); rect(g, 100, 106.6, 236, 1.6, '#7a8494');
      g.fillStyle = 'rgba(230,245,255,0.16)'; P(g, [104, 108, 332, 108, 360, 214, 76, 214], 'rgba(230,245,255,0.14)');
      for (let x = 112; x < 330; x += 36) tube(g, x, 108, 22);
      // pompalar
      for (const px of [170, 260]) {
        B(g, px - 20, 206, 40, 8, 1, '#9aa0aa');
        B(g, px - 7, 166, 14, 40, 2, '#f2f2ee'); rect(g, px - 7, 166, 14, 5, '#2a8a5a'); B(g, px - 5, 174, 10, 7, 1, '#1e2430');
        rect(g, px - 4, 176, 3, 2, '#7cff9a'); rect(g, px + 1, 176, 3, 2, '#7cff9a');
        lin(g, px + 7, 186, px + 12, 196, '#2a2e38', 1); B(g, px + 10, 190, 3, 8, 1, '#3a3e48');
      }
      // görevli
      person(g, 214, 214, 30, '#2a6a4a', '#c89a7a');
      // market: aydınlık cam, kapı
      B(g, 360, 140, 120, 74, 1, '#d8dce4'); rect(g, 356, 136, 128, 6, '#2a8a5a');
      B(g, 368, 152, 66, 40, 1, '#fff2c8'); for (let x = 372; x < 430; x += 8) rect(g, x, 160 + (x % 3) * 2, 5, 26, ['#d2302a', '#3a7ad8', '#f4c531'][x % 3]);
      glow(g, 400, 172, 50, 'rgb(255,240,190)', 0.3);
      B(g, 444, 160, 24, 54, 1, '#bfe4f6'); rect(g, 455.4, 160, 1.2, 54, '#7a8494');
      // fiyat direği: tabelasız, yalnız ışıklı rakam panoları
      rect(g, 40, 90, 6, 124, '#5a6070'); B(g, 22, 70, 42, 52, 2, '#1e2430');
      for (let k = 0; k < 3; k++) { B(g, 26, 76 + k * 15, 34, 11, 1, '#0a0e14'); for (let d = 0; d < 4; d++) rect(g, 29 + d * 8, 79 + k * 15, 5, 5, k === 2 ? '#ff9a4a' : '#ff5a3a'); }
      glow(g, 43, 96, 30, 'rgb(255,110,60)', 0.2);
    },
  };
  // 9-3 Fener: fırtınada Şile Feneri; kayalık burun, beyaz sekizgen kule, dönen ışık
  DR.fener = {
    sky: Object.assign({}, DR.kaptan.sky, { noMoon: true }),
    far(g) {
      // uzakta tanker ışıkları ve adacıktaki kale
      B(g, 70, 170, 80, 10, 2, '#0e1424'); B(g, 128, 158, 20, 12, 1, '#0e1424');
      for (const lx of [78, 90, 102, 114]) rect(g, lx, 174, 2, 1, '#ffd88a');
      for (const lx of [131, 136, 141]) rect(g, lx, 161, 2.4, 1.2, '#ffd88a');
      E(g, 250, 186, 40, 8, '#10182a');
      B(g, 228, 162, 44, 22, 1, '#1a2236'); for (let x = 228; x < 272; x += 6) rect(g, x, 158, 4, 5, '#1a2236'); B(g, 260, 150, 12, 14, 1, '#1a2236');
      for (let row = 0; row < 3; row++) {
        const y0 = 176 + row * 16, col = ['#16263e', '#1a2e4a', '#1e3656'][row], amp = 5 + row * 3;
        g.beginPath(); g.moveTo(0, 240); for (let x = 0; x <= W; x += 4) g.lineTo(x, y0 - amp * Math.abs(Math.sin((x + row * 37) / (22 + row * 6)))); g.lineTo(W, 240); g.closePath(); g.fillStyle = col; g.fill();
        g.strokeStyle = 'rgba(220,235,255,0.55)'; g.lineWidth = 1; g.beginPath();
        for (let x = 0; x <= W; x += 4) { const s = Math.abs(Math.sin((x + row * 37) / (22 + row * 6))); if (s > 0.92) { const y = y0 - amp * s; g.moveTo(x - 3, y + 1); g.lineTo(x + 3, y); } }
        g.stroke();
      }
    },
    near(g) {
      pen('rgba(0,0,10,0.7)', 0.6);
      // kayalık burun
      g.save(); g.translate(-56, 0);   // kule ve burun ekrana otursun (bölüm sonunda x≈190)
      g.beginPath(); g.moveTo(300, 240); g.lineTo(310, 200); g.lineTo(330, 176); g.lineTo(372, 160); g.lineTo(450, 156); g.lineTo(490, 168); g.lineTo(500, 200); g.lineTo(512, 240); g.closePath(); g.fillStyle = '#1a1e2c'; g.fill();
      g.fillStyle = '#242a3c'; P(g, [330, 176, 372, 160, 400, 172, 360, 196], '#242a3c'); P(g, [450, 156, 490, 168, 470, 190, 440, 176], '#242a3c');
      // bekçi evi
      B(g, 432, 134, 40, 24, 1, '#d8d4c8'); P(g, [428, 134, 476, 134, 452, 122], '#8a3a2a'); rect(g, 440, 142, 8, 8, '#ffd88a'); glow(g, 444, 146, 12, 'rgb(255,214,140)', 0.4);
      g.restore();
      // fener kulesi: beyaz sekizgen gövde, siyah fener odası
      const fx = 344, fb = 166, top = 70;
      P(g, [fx - 13, fb, fx + 13, fb, fx + 9, top, fx - 9, top], '#eeeae0');
      g.fillStyle = 'rgba(160,160,170,0.35)'; P(g, [fx + 3, fb, fx + 13, fb, fx + 9, top, fx + 2, top], 'rgba(150,150,165,0.3)');
      for (const y of [100, 132]) archWin(g, fx - 2, y, 4, 7, '#3a3a48');
      B(g, fx - 14, top - 4, 28, 4, 1, '#2a2a32');
      rect(g, fx - 8, top - 18, 16, 14, '#ffeeb0'); for (const dx of [-8, -2.6, 2.6, 8]) rect(g, fx + dx - 0.6, top - 18, 1.2, 14, '#2a2a32');
      P(g, [fx - 10, top - 18, fx + 10, top - 18, fx, top - 28], '#2a2a32'); lin(g, fx, top - 28, fx, top - 33, '#2a2a32', 0.8);
      glow(g, fx, top - 11, 26, 'rgb(255,240,170)', 0.8);
      // can simidi ve önde yağmur
      g.lineWidth = 4; g.strokeStyle = '#ffffff'; g.beginPath(); g.arc(80, 198, 7, 0, TAU); g.stroke();
      g.strokeStyle = '#d2302a'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(80, 198, 7, k * Math.PI / 2, k * Math.PI / 2 + 0.6); g.stroke(); }
      rect(g, 78.6, 191, 2.8, 23, '#5a6070');
      rain(g, W, 240, 140, 931, 0.3);
    },
    // fenerin dönen ışığı
    anim: (L) => {
      L.near((g) => {
        const fx = 344, fy = 59, a = (L.t * 0.9) % TAU, len = 320, side = Math.cos(a), sp = 0.12;
        if (Math.abs(side) < 0.08) return;
        const dir = side > 0 ? 1 : -1, k = Math.abs(side);
        const gr = g.createLinearGradient(fx, fy, fx + dir * len * k, fy);
        gr.addColorStop(0, `rgba(255,244,190,${0.42 * k})`); gr.addColorStop(1, 'rgba(255,244,190,0)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(fx, fy - 3); g.lineTo(fx + dir * len * k, fy - len * sp * k); g.lineTo(fx + dir * len * k, fy + len * sp * k); g.lineTo(fx, fy + 3); g.closePath(); g.fill();
      });
    },
  };

  // ================= 10 SANAYİ (gece yarısından sonra → şafak öncesi) =================
  // 10-1 İMES: gece vardiyası; yanan floresanlar, yarı açık kepenkler
  DR.imes = SC.at(DR.sanayi, 'geceyarisindanSonra', {
    nearMul: '#8a92c4',
    nearPost(g) {
      for (let i = 0; i < 4; i++) { const x = 2 + i * 128; tube(g, x + 30, 124, 26); tube(g, x + 66, 124, 26); }
      // iki dükkânın kepengi bütünüyle inik
      shutter(g, 2 + 3 * 128 + 12, 132, 96, 82, '#6a6e78');
    },
  });
  // 10-2 DES: gece depo; yüksek raflar, paletler, forklift, tavan lambaları
  function rack(g, x, w, levels, r) {
    const top = 214 - levels * 34;
    for (const ux of [x, x + w - 4]) { rect(g, ux, top, 4, 214 - top, '#2a5ab0'); for (let y = top + 4; y < 214; y += 6) rect(g, ux + 1.4, y, 1.2, 1.2, '#1a3a7a'); }
    for (let l = 0; l <= levels; l++) {
      const y = 214 - l * 34;
      if (l > 0) rect(g, x, y, w, 4, '#e8702a');
      if (l === levels) continue;
      // palet ve koliler
      for (let bx = x + 6; bx < x + w - 24; bx += 28) {
        if (r() < 0.15) continue;
        rect(g, bx, y - 4, 24, 3, '#a8784a');
        const h = 12 + Math.floor(r() * 3) * 6;
        B(g, bx + 1, y - 4 - h, 22, h, 1, r() < 0.6 ? '#c8a070' : '#d8d8dc');
        if (h > 18) rect(g, bx + 1, y - 4 - h / 2, 22, 0.8, 'rgba(90,60,30,0.4)');
        if (r() < 0.3) rect(g, bx + 8, y - 4 - h + 4, 8, 5, '#f4f4f0');
      }
    }
  }
  function forklift(g, x, by, s, dir) {
    const d = dir || 1;
    for (const wx of [x + 6 * s, x + 26 * s]) C(g, wx, by - 5 * s, 5 * s, '#1a1a20');
    B(g, x, by - 20 * s, 32 * s, 14 * s, 3 * s, '#f4c531'); B(g, x + 4 * s, by - 32 * s, 16 * s, 12 * s, 2 * s, 'rgba(200,230,255,0.25)');
    lin(g, x + 4 * s, by - 34 * s, x + 4 * s, by - 20 * s, '#2a2a30', 1.4 * s); lin(g, x + 20 * s, by - 34 * s, x + 20 * s, by - 20 * s, '#2a2a30', 1.4 * s);
    rect(g, x + 2 * s, by - 35 * s, 20 * s, 2 * s, '#2a2a30');
    const mx = d > 0 ? x + 34 * s : x - 4 * s;
    rect(g, mx, by - 44 * s, 3 * s, 44 * s, '#3a3a44'); rect(g, d > 0 ? mx : mx - 13 * s, by - 3 * s, 16 * s, 2 * s, '#3a3a44');
    C(g, x + 12 * s, by - 37 * s, 1.4 * s, '#ff9a3a');
  }
  DR.des = {
    sky: { stops: [[0, '#0a0c16'], [1, '#141824']], noMoon: true },
    far: SC.tinted((g) => {
      // oluklu sac duvar, yüksek pencereler (dışarısı gece), çatı makasları ve sarkan lambalar
      rect(g, 0, 0, W, 240, '#3a3e4a');
      for (let x = 0; x < W; x += 4) rect(g, x, 0, 1.4, 240, 'rgba(0,0,0,0.12)');
      for (let x = 20; x < W; x += 64) { B(g, x, 52, 40, 16, 1, '#141a30'); rect(g, x + 19, 52, 1.2, 16, '#3a3e4a'); }
      rect(g, 0, 0, W, 34, '#2a2e38');
      g.strokeStyle = '#4a4e5a'; g.lineWidth = 1.2; g.beginPath();
      for (let x = 0; x < W; x += 32) { g.moveTo(x, 34); g.lineTo(x + 16, 20); g.lineTo(x + 32, 34); }
      g.stroke(); rect(g, 0, 33, W, 2, '#4a4e5a');
      for (let x = 32; x < W; x += 128) { lin(g, x, 35, x, 70, '#2a2e38', 0.6); P(g, [x - 8, 76, x + 8, 76, x + 4, 70, x - 4, 70], '#5a5e68'); glow(g, x, 80, 60, 'rgb(255,236,190)', 0.3); }
    }, '#9aa0c0'),
    near: SC.tinted((g) => {
      pen('rgba(0,0,10,0.6)', 0.5);
      const r = rng(1022);
      rack(g, 0, 176, 4, r); rack(g, 250, 176, 4, r);
      forklift(g, 196, 214, 1.1, 1);
      // streçli palet yığını ve konilerle ayrılmış koridor
      for (const [x, h] of [[440, 30], [470, 22]]) { rect(g, x, 210, 26, 4, '#a8784a'); B(g, x + 1, 210 - h, 24, h, 2, 'rgba(220,230,240,0.85)'); rect(g, x + 1, 206 - h / 2, 24, 0.8, 'rgba(160,170,190,0.6)'); }
      for (const cx of [430, 500]) P(g, [cx - 4, 214, cx + 4, 214, cx + 1, 202, cx - 1, 202], '#ff7a2a');
    }, '#9aa0c0'),
  };
  // dolaşık kablolar ve hortumlar (Spagetti Kod arenası): direkler arasında sarkan, birbirine sarılan
  function tangle(g, seed) {
    const r = rng(seed);
    const cols = ['#141418', '#1e1e24', '#2a2a32', '#18181e', '#3a3a44', '#8a2a24', '#2a3a5a'];
    for (let x = 0; x < W; x += 128) { rect(g, x + 58, 30, 4, 90, '#2a2028'); rect(g, x + 50, 34, 20, 3, '#2a2028'); }
    for (let i = 0; i < 26; i++) {
      const x0 = 60 + Math.floor(r() * 4) * 128, x1 = x0 + 128, y0 = 36 + r() * 30, sag = 10 + r() * 50;
      g.strokeStyle = cols[Math.floor(r() * cols.length)]; g.lineWidth = 0.6 + r() * 1.4;
      g.beginPath(); g.moveTo(x0, y0);
      g.bezierCurveTo(x0 + 30 + r() * 30, y0 + sag + r() * 20, x1 - 60 - r() * 30, y0 + sag - r() * 30, x1, 36 + r() * 30); g.stroke();
      if (x1 > W) { g.beginPath(); g.moveTo(x0 - W, y0); g.bezierCurveTo(x0 - W + 30, y0 + sag, x1 - W - 60, y0 + sag, x1 - W, 40); g.stroke(); }
    }
    // düğümler
    for (let k = 0; k < 6; k++) { const x = 30 + r() * 450, y = 60 + r() * 40; C(g, x, y, 3 + r() * 3, '#1a1a20'); }
  }
  // 10-3 Kadosan: şafak öncesi; sanayi sitesinin bir sırası: tornacı, kalıpçı, CNC atölyesi ve motor sarımcısı.
  // Üstte dolaşık kablolar. Gece vardiyası sürer: CNC'nin camında soğuk ışık, tezgâhta termos.
  DR.kadosan = {
    sky: SC.skyOf('safakOncesi', { moon: [120, 40, 9] }),
    far: SC.tinted(DR.sanayi.far, SC.LIGHT.safakOncesi.mul, { night: SC.LIGHT.safakOncesi.night }),
    near(g) {
      pen('rgba(10,5,0,0.65)', 0.5);
      const shops = [['TORNA', '#2a6ab0'], ['KALIP', '#2a8a8a'], ['CNC', '#3a7a5a'], ['MOTOR', '#c8902a']];
      for (let i = 0; i < 4; i++) {
        const x = 2 + i * 128, w = 120, [label, col] = shops[i];
        B(g, x, 120, w, 94, 0, '#4a4650'); rect(g, x - 2, 116, w + 4, 6, '#2e2a32');
        B(g, x + 30, 102, 60, 14, 2, col);
        g.fillStyle = '#ffffff'; g.font = '600 9px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, x + 60, 109.4);
        // içerisi: soğuk floresan, tezgâh ve makineler
        rect(g, x + 12, 132, w - 24, 82, '#1c2028');
        tube(g, x + 42, 138, 32);
        if (label === 'TORNA') {
          B(g, x + 22, 186, 70, 9, 2, '#4a5a6a'); B(g, x + 22, 170, 18, 25, 2, '#3a4a5a');
          C(g, x + 44, 180, 5.4, '#9aa0aa'); rect(g, x + 49, 178.8, 28, 2.6, '#c8ccd4'); B(g, x + 78, 173, 11, 14, 2, '#3a4a5a');
          for (const lx of [x + 26, x + 84]) rect(g, lx, 195, 4, 19, '#2a3440');
        } else if (label === 'CNC') {
          // CNC tezgâhı: kapalı kabin, camında soğuk yeşil ışık, yanında kumanda panosu; tezgâhta termos
          B(g, x + 18, 158, 62, 56, 3, '#8a948e'); rect(g, x + 18, 204, 62, 10, '#3a4440');
          B(g, x + 24, 164, 34, 30, 2, '#16302a'); glow(g, x + 41, 180, 30, 'rgb(150,240,200)', 0.35);
          rect(g, x + 39, 166, 4, 14, '#9aa0aa'); rect(g, x + 36, 186, 10, 4, '#c8ccd4');
          B(g, x + 62, 164, 13, 20, 1.4, '#2a3430'); rect(g, x + 64, 166, 9, 6, '#7ad8b0'); for (const [dx, c] of [[66, '#e84a3a'], [71, '#f4c531']]) C(g, x + dx, 177, 1.3, c);
          B(g, x + 84, 196, 14, 18, 1, '#5a5048'); B(g, x + 87, 186, 5, 10, 1.4, '#c84a3a'); rect(g, x + 87, 185, 5, 1.6, '#2a2a30');
        } else if (label === 'KALIP') {
          for (let row = 0; row < 3; row++) for (let c = 0; c < 3 - (row === 2 ? 1 : 0); c++) {
            const bx = x + 22 + c * 22 + row * 5, byy = 214 - (row + 1) * 13;
            B(g, bx, byy, 20, 13, 1, row % 2 ? '#7a8088' : '#8a9098'); for (const [dx, dy] of [[3, 3], [17, 3], [3, 10], [17, 10]]) C(g, bx + dx, byy + dy, 0.9, '#3a3e44');
          }
          lin(g, x + 90, 132, x + 90, 170, '#2a2a30', 0.8); g.strokeStyle = '#2a2a30'; g.lineWidth = 1.4; g.beginPath(); g.arc(x + 90, 172, 3, 0, Math.PI); g.stroke();
        } else {
          for (let k = 0; k < 3; k++) {
            const mx = x + 22 + k * 24;
            B(g, mx, 194, 20, 14, 5, '#3a6a9a'); for (let f = 0; f < 4; f++) rect(g, mx + 4 + f * 4, 195, 1, 12, 'rgba(10,20,40,0.35)');
            rect(g, mx + 20, 199.6, 4, 2.4, '#c8ccd4'); rect(g, mx + 2, 208, 16, 6, '#2a3440');
          }
          C(g, x + 96, 204, 6, '#c87a3a'); C(g, x + 96, 204, 3.2, '#1c2028');
        }
        shutter(g, x + 12, 132, w - 24, i === 0 ? 18 : 26);
      }
      tangle(g, 1031);
    },
  };

  // ================= 12 ÜMRANİYE (şafak → sabah) =================
  // 12-1 Çarşı şafakta: mahalle sokağı, bütün gece süren yolculuğun sonunda ilk ışıkla
  DR.umraniyeSafak = SC.at(DR.umraniyeCarsi, 'safak');

  // 12-3 Çatı: kahramanın apartmanının ve komşu binaların çatıları, sabah güneşi. Su depoları, güneş enerjisi
  // panelleri, çanak antenler, çamaşır ipleri, güvercinlik; yakında Çamlıca Kulesi, aşağıda Ümraniye'nin apartmanları.
  DR.cati = {
    sky: SC.skyOf('sabah', { clouds: [[300, 40, 1, 'rgba(255,255,255,0.85)'], [60, 58, 0.8, 'rgba(255,255,255,0.75)']] }),
    far(g) {
      pen(null);
      const r = rng(1201);
      // uzakta yeni iş kuleleri, pus içinde
      for (const [x, w, h] of [[30, 22, 70], [58, 16, 52], [196, 20, 84], [222, 14, 60], [470, 18, 66]]) {
        B(g, x, 178 - h, w, h, 1, '#bcd0e2'); for (let y = 178 - h + 4; y < 178; y += 6) rect(g, x + 2, y, w - 4, 1, 'rgba(255,255,255,0.4)');
      }
      // Çamlıca tepesi: yamaçta fıstık çamları, tepede kule (Ümraniye'nin hemen yanı)
      const hy = (x) => 190 - 56 * Math.pow(Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 290) / 222))), 1.2);
      g.fillStyle = '#a4bcb6'; g.beginPath(); g.moveTo(290, 240); for (let x = 290; x <= W; x += 4) g.lineTo(x, hy(x)); g.lineTo(W, 240); g.closePath(); g.fill();
      camlicaTower(g, 401, hy(401) + 4, 0.56, { wall: '#c8d0dc', wallD: '#b2bac8', glass: '#8ab4dc', band: '#d4e6f4' });
      for (let x = 300; x < W - 6; x += 9 + r() * 10) { if (Math.abs(x - 401) < 12) continue; fistikCami(g, x, hy(x) + 3, 0.42 + r() * 0.2, { crown: '#86a29c', crownL: '#96b2aa', bark: '#86a29c' }); }
      // apartman denizi: arkada puslu, önde sıcak sabah renkleri; çatılarda çanak anten ve su deposu
      const cols = ['#e6d8c6', '#dccbb8', '#eadfd0', '#d6cab8', '#e8d4c4'];
      for (const row of [0, 1]) {
        const base = row ? 214 : 200, sc = row ? 1 : 0.78, haze = row ? 0.12 : 0.42;
        for (let x = -8 + row * 9; x < W; x += (20 + r() * 12) * sc) {
          const w = (16 + r() * 12) * sc, h = (24 + r() * 30) * sc, col = mix(cols[Math.floor(r() * cols.length)], '#c8d8e8', haze);
          B(g, x, base - h, w, h, 0, col); rect(g, x - 1, base - h, w + 2, 2, mix(col, '#7a6a5a', 0.3));
          for (let y = base - h + 5 * sc; y < base - 4; y += 7 * sc) for (let wx = x + 3 * sc; wx < x + w - 4 * sc; wx += 5 * sc) rect(g, wx, y, 2.4 * sc, 3 * sc, mix('#6a7a92', col, row ? 0.3 : 0.55));
          if (r() < 0.5) { g.fillStyle = mix('#eef0f2', col, 0.3); g.beginPath(); g.ellipse(x + w * 0.7, base - h - 2.6 * sc, 2.4 * sc, 2.8 * sc, -0.5, 0, TAU); g.fill(); }
          if (r() < 0.35) B(g, x + w * 0.2, base - h - 5 * sc, 6 * sc, 5 * sc, 1, mix('#f2f4f6', col, 0.3));
        }
      }
    },
    near(g) {
      pen('rgba(40,40,50,0.6)', 0.5);
      // arkadaki alçak çatı duvarı
      B(g, 0, 203, W, 11, 0, '#c8bfb0'); rect(g, 0, 203, W, 2, '#e2dacc');
      for (let x = 8; x < W; x += 16) rect(g, x, 205, 0.6, 9, 'rgba(80,70,60,0.3)');
      // su deposu: ayaklı beyaz silindir
      for (const tx of [40, 300]) {
        for (const lx of [tx - 9, tx + 7]) rect(g, lx, 186, 2, 18, '#7a808a');
        rect(g, tx - 10, 192, 20, 1.2, '#7a808a');
        B(g, tx - 13, 168, 26, 18, 6, '#f2f4f6'); rect(g, tx - 13, 174, 26, 1, 'rgba(120,130,140,0.4)'); rect(g, tx - 13, 180, 26, 1, 'rgba(120,130,140,0.4)');
        g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(tx - 9, 170, 3, 14);
      }
      // güneş enerjisi paneli ve deposu
      const sx = 104;
      P(g, [sx - 22, 203, sx + 18, 203, sx + 26, 180, sx - 14, 180], '#2a4a7a');
      g.strokeStyle = 'rgba(160,200,240,0.5)'; g.lineWidth = 0.5; g.beginPath();
      for (let k = 1; k < 4; k++) { const f = k / 4; g.moveTo(sx - 22 + 40 * f, 203); g.lineTo(sx - 14 + 40 * f, 180); }
      g.moveTo(sx - 18, 191.5); g.lineTo(sx + 22, 191.5); g.stroke();
      B(g, sx - 16, 170, 44, 9, 4.5, '#e8ecf0'); rect(g, sx - 14, 179, 2, 3, '#7a808a'); rect(g, sx + 24, 179, 2, 3, '#7a808a');
      // çanak antenler
      for (const [dx, h] of [[178, 26], [356, 20]]) {
        rect(g, dx, 203 - h, 1.6, h, '#7a808a');
        E(g, dx + 2, 203 - h - 4, 6, 7, '#e8ecf0', -0.5); lin(g, dx + 2, 203 - h - 4, dx + 8, 203 - h - 6, '#7a808a', 0.8); C(g, dx + 8.6, 203 - h - 6.2, 1, '#5a6070');
      }
      // eski TV anteni
      lin(g, 236, 203, 236, 150, '#5a6070', 1.2);
      for (const [y, w2] of [[156, 18], [162, 14], [168, 11], [174, 8]]) lin(g, 236 - w2 / 2, y, 236 + w2 / 2, y, '#5a6070', 0.8);
      // baca ve kombinin sabah buharı
      B(g, 262, 178, 12, 25, 1, '#b8664a'); rect(g, 260, 176, 16, 3, '#8a4a34');
      SC.pen(null); for (let k = 0; k < 4; k++) C(g, 268 + k * 4, 170 - k * 7, 3 + k * 1.4, `rgba(240,240,244,${0.55 - k * 0.11})`); pen('rgba(40,40,50,0.6)', 0.5);
      // çamaşır ipi ve çamaşırlar
      for (const px of [392, 458]) rect(g, px, 168, 1.6, 35, '#7a808a');
      g.strokeStyle = '#5a6070'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(393, 170); g.quadraticCurveTo(425, 176, 459, 170); g.stroke();
      for (const [cx2, w2, h2, col] of [[398, 9, 12, '#3a7ad8'], [409, 12, 16, '#f2f2ee'], [423, 8, 10, '#e2483a'], [433, 10, 13, '#f4c531'], [445, 9, 11, '#3aa86a']]) {
        const cy2 = 170 + Math.sin((cx2 - 393) / 66 * Math.PI) * 5; B(g, cx2, cy2, w2, h2, 1, col);
      }
      // güvercinlik: ahşap kutu, kemerli delikler; üstünde güvercinler
      B(g, 474, 180, 34, 23, 1, '#9a6a44'); P(g, [471, 180, 511, 180, 491, 171], '#7a4e30');
      for (const hx of [480, 491, 502]) archWin(g, hx - 3, 186, 6, 8, '#2a1e16');
      for (const [px, py, d] of [[482, 172, 1], [497, 170, -1], [505, 176, 1]]) {
        E(g, px, py, 3.4, 2.2, '#8a92a0'); C(g, px + d * 3, py - 2, 1.5, '#7a8290'); P(g, [px + d * 4.4, py - 2.2, px + d * 5.8, py - 1.8, px + d * 4.4, py - 1.4], '#d89a3a');
      }
    },
  };

  // ================= 13 TEKNOKENT (öğle) =================
  // Ar-Ge binası: cam gövde, beyaz döşeme bantları, dikey terrakota güneş kırıcılar; çatıda güneş panelleri
  function argeBlock(g, x, by, w, h, o) {
    o = o || {};
    const top = by - h;
    g.fillStyle = grad(g, x, 0, x + w, 0, [[0, o.g0 || '#9ccbe6'], [1, o.g1 || '#5c9ccc']]); g.fillRect(x, top, w, h);
    g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.moveTo(x + w * 0.12, by); g.lineTo(x + w * 0.32, by); g.lineTo(x + w * 0.62, top); g.lineTo(x + w * 0.42, top); g.closePath(); g.fill();
    for (let y = top; y < by; y += 13) rect(g, x - 1, y, w + 2, 2.6, o.slab || '#f4f4f0');
    if (o.fin) for (let xx = x + 3; xx < x + w - 2; xx += 6) { rect(g, xx, top + 2.6, 2, h - 2.6, o.fin); rect(g, xx + 2, top + 2.6, 0.6, h - 2.6, 'rgba(0,0,0,0.12)'); }
    rect(g, x - 2, top - 3, w + 4, 3, '#e2e2dc');
    if (o.solar) for (let k = 0; k + 12 <= w; k += 14) P(g, [x + 2 + k, top - 3, x + 13 + k, top - 3, x + 11 + k, top - 9, x + 4 + k, top - 9], '#2c4c7c');
  }
  // 13-1 Kampüs: öğle güneşinde Ar-Ge binaları; arkada pus içinde Maslak'ın kuleleri; önde çim, çınarlar, bisiklet
  // parkı, bina numarası totemi, dron pisti ve güneş paneli saçaklı bank
  DR.kampus = {
    sky: SC.skyOf('ogle', { clouds: [[80, 40, 1, 'rgba(255,255,255,0.92)'], [330, 26, 1.2, 'rgba(255,255,255,0.88)'], [470, 58, 0.7, 'rgba(255,255,255,0.8)']] }),
    far(g) {
      pen(null);
      for (const [x, w, h, k] of [[18, 16, 104, 1], [40, 12, 76, 0], [286, 20, 118, 0], [312, 12, 84, 1], [448, 18, 96, 0]]) {
        B(g, x, 188 - h, w, h, 0, '#bcd4e6');
        for (let y = 188 - h + 4; y < 188; y += 6) rect(g, x + 1, y, w - 2, 0.7, 'rgba(255,255,255,0.5)');
        if (k) P(g, [x, 188 - h, x + w, 188 - h, x + w / 2, 188 - h - 12], '#c4d8e8');
      }
      g.fillStyle = '#b4d698'; g.beginPath(); g.moveTo(0, 240);
      for (let x = 0; x <= W; x += 8) g.lineTo(x, 190 + Math.sin(x / 41) * 2.2);
      g.lineTo(W, 240); g.closePath(); g.fill();
      argeBlock(g, 56, 198, 132, 66, { fin: '#c8643a', solar: true });
      // inovasyon merkezi: eğik yeşil çatılı cam blok; yanındaki alçak bloğa cam köprüyle bağlı
      argeBlock(g, 222, 198, 68, 92, { g0: '#a8d4ec', g1: '#6aa8d4' });
      P(g, [218, 106, 294, 96, 294, 110, 218, 110], '#6a9a4a'); rect(g, 218, 109, 76, 2, '#4a7a34');
      argeBlock(g, 334, 198, 156, 50, { fin: '#e8e8e2', solar: true });
      B(g, 290, 160, 44, 10, 1, 'rgba(170,215,240,0.9)'); rect(g, 290, 160, 44, 1.4, '#f4f4f0'); rect(g, 290, 168.6, 44, 1.4, '#f4f4f0');
      const r = rng(1301);
      for (let x = 6; x < W; x += 22 + r() * 18) tree(g, x, 200, 0.9 + r() * 0.4);
    },
    near(g) {
      pen('rgba(40,50,60,0.55)', 0.5);
      B(g, 0, 205, W, 9, 0, '#6aa458'); rect(g, 0, 205, W, 2, '#8ac270');
      cinar(g, 34, 214, 0.86, { seed: 1311 }); cinar(g, 292, 214, 0.95, { seed: 1312 });
      // bisiklet parkı
      for (let k = 0; k < 4; k++) { g.strokeStyle = '#7a8494'; g.lineWidth = 1.2; g.beginPath(); g.arc(98 + k * 12, 214, 5, Math.PI, 0); g.stroke(); }
      for (const [bx, col] of [[96, '#e2483a'], [120, '#2a8fd6']]) {
        g.strokeStyle = '#2a2e36'; g.lineWidth = 0.9;
        for (const wx of [bx - 6, bx + 6]) { g.beginPath(); g.arc(wx, 209.4, 4.4, 0, TAU); g.stroke(); }
        lin(g, bx - 6, 209.4, bx - 1, 203, col, 1.2); lin(g, bx - 1, 203, bx + 5, 203, col, 1.2); lin(g, bx + 5, 203, bx + 6, 209.4, col, 1.2);
        lin(g, bx - 1, 203, bx, 209.4, col, 1.2); lin(g, bx, 209.4, bx - 6, 209.4, col, 1);
        lin(g, bx + 5, 203, bx + 4, 200.4, '#2a2e36', 0.9); lin(g, bx - 2, 202, bx + 0.4, 202, '#2a2e36', 1.4);
      }
      // bina numarası totemi
      B(g, 168, 150, 16, 64, 2, '#f4f6f8'); B(g, 168, 150, 16, 18, 2, '#2a8fd6');
      g.fillStyle = '#ffffff'; g.font = '700 12px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('3', 176, 160);
      g.fillStyle = '#5a6474'; g.font = '600 4px Fredoka, sans-serif'; g.fillText('AR-GE', 176, 174);
      for (let k = 0; k < 4; k++) rect(g, 171, 180 + k * 5, 10, 1.2, 'rgba(90,100,116,0.45)');
      // ince LED aydınlatma direkleri
      for (const lx of [214, 468]) { rect(g, lx - 0.8, 160, 1.6, 54, '#6a7280'); B(g, lx - 5, 157, 10, 3.4, 1.4, '#3a4250'); rect(g, lx - 4, 160, 8, 0.8, '#f4fbff'); }
      // dron pisti: halka ve H
      E(g, 372, 211.2, 28, 3.6, '#e2ded2');
      g.strokeStyle = '#f4c531'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(372, 211.2, 22, 2.6, 0, 0, TAU); g.stroke();
      rect(g, 365, 209.8, 2.4, 2.8, '#f4c531'); rect(g, 376.6, 209.8, 2.4, 2.8, '#f4c531'); rect(g, 365, 210.8, 14, 0.9, '#f4c531');
      // güneş paneli saçaklı bank (öğle arasındakiler küçük anda)
      for (const px of [412, 456]) rect(g, px, 174, 1.8, 40, '#7a8494');
      P(g, [404, 176, 466, 176, 470, 168, 408, 168], '#2c4c7c');
      g.strokeStyle = 'rgba(160,200,240,0.55)'; g.lineWidth = 0.4; g.beginPath(); for (let k = 1; k < 5; k++) { g.moveTo(404 + k * 12.4, 176); g.lineTo(408 + k * 12.4, 168); } g.stroke();
      B(g, 414, 202, 40, 3, 1, '#c89a5a'); rect(g, 418, 205, 2, 9, '#5a6070'); rect(g, 448, 205, 2, 9, '#5a6070');
    },
  };

  // 13-2 Derleme Hattı: sürüm hattının salonu; tepede öğle ışığı giren şerit pencereler, duvarda hattın aşamaları,
  // önde yapı makineleri, "yapı yeşil" ışık kulesi, kutu taşıyan robot kol, sürüm kolileri
  DR.derleme = {
    sky: { stops: [[0, '#1c2430'], [1, '#2a3444']], noMoon: true },
    far(g) {
      pen(null);
      rect(g, 0, 0, W, 240, '#3c4a5c');
      for (let x = 0; x < W; x += 8) rect(g, x, 0, 1, 240, 'rgba(0,0,0,0.1)');
      rect(g, 0, 0, W, 34, '#283240');
      g.strokeStyle = '#46546a'; g.lineWidth = 1.2; g.beginPath();
      for (let x = 0; x < W; x += 32) { g.moveTo(x, 34); g.lineTo(x + 16, 18); g.lineTo(x + 32, 34); }
      g.stroke(); rect(g, 0, 33, W, 2, '#46546a');
      for (let x = 8; x < W; x += 64) {
        B(g, x, 38, 48, 14, 1, '#dcf0fa'); rect(g, x + 23.4, 38, 1.2, 14, '#3c4a5c');
        P(g, [x, 52, x + 48, 52, x + 96, 214, x + 40, 214], 'rgba(220,240,255,0.05)');
      }
      // hattın aşamaları: DERLE → TEST → PAKETLE → DAĞIT
      const st = [['DERLE', 1, '#4ae07a'], ['TEST', 1, '#4ae07a'], ['PAKETLE', 0.6, '#ffc83a'], ['DAĞIT', 0, '#4ae07a']];
      st.forEach(([name, k, col], i) => {
        const x = 14 + i * 128, y = 72;
        B(g, x, y, 96, 34, 2, '#10161f'); rect(g, x, y, 96, 1.4, '#2a3a50');
        g.fillStyle = k >= 1 ? col : k > 0 ? '#ffc83a' : '#6a7486'; g.font = '700 8px Fredoka, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillText(name, x + 8, y + 11);
        rect(g, x + 8, y + 22, 80, 4, '#1e2836'); if (k > 0) rect(g, x + 8, y + 22, 80 * k, 4, k >= 1 ? col : '#ffc83a');
        C(g, x + 86, y + 11, 2.2, k >= 1 ? col : k > 0 ? '#ffc83a' : '#3a4456');
        if (i < 3) P(g, [x + 104, y + 12, x + 112, y + 17, x + 104, y + 22, x + 107, y + 17], '#6a7a92');
      });
      g.fillStyle = 'rgba(160,180,204,0.5)'; g.font = '600 6px Fredoka, sans-serif'; g.textAlign = 'left'; g.fillText('YAPI #4096 · SÜRÜM HATTI', 14, 64);
      rect(g, 0, 124, W, 5, '#c8a020'); for (let x = 0; x < W; x += 10) rect(g, x, 124, 5, 5, '#2a2a2e');
      // döşemenin altı: kablo kanalı (çukurlar karanlık görünsün)
      g.fillStyle = grad(g, 0, 214, 0, 240, [[0, '#1a2230'], [1, '#0c1018']]); g.fillRect(0, 214, W, 26);
      for (let x = 6; x < W; x += 40) lin(g, x, 222, x + 30, 226, 'rgba(90,110,140,0.35)', 1);
    },
    near(g) {
      pen('rgba(0,0,10,0.6)', 0.5);
      const r = rng(1321);
      for (const x0 of [6, 262]) {
        B(g, x0, 142, 44, 72, 2, '#1a2230'); rect(g, x0 + 2, 142, 40, 2, '#344258');
        for (let y = 150; y < 208; y += 8) {
          B(g, x0 + 4, y, 36, 6, 1, '#0e141e');
          for (let k = 0; k < 4; k++) { const c = r() < 0.75 ? '#4ae07a' : r() < 0.5 ? '#3ab0ff' : '#ffb43a'; C(g, x0 + 26 + k * 3.4, y + 3, 0.8, c); }
        }
      }
      // ışık kulesi: kırmızı ve sarı sönük, yeşil yanık ("yapı yeşil")
      lin(g, 124, 214, 124, 168, '#5a6272', 1.6);
      [['#5a1a1a', 0], ['#5a4a14', 0], ['#4ae07a', 1]].forEach(([c, on], i) => { const y = 150 + i * 7; B(g, 119, y, 10, 7, 1.4, c); if (on) glow(g, 124, y + 3.5, 14, 'rgb(74,224,122)', 0.35); });
      B(g, 118, 147, 12, 3, 1, '#2a2e36');
      // robot kol: turuncu iki parça, kıskaçta bir koli
      B(g, 180, 204, 22, 10, 2, '#3a4250'); C(g, 191, 202, 5, '#f08a24');
      lin(g, 191, 202, 206, 170, '#1a1a20', 6); lin(g, 191, 202, 206, 170, '#f08a24', 4.4);
      lin(g, 206, 170, 230, 180, '#1a1a20', 5); lin(g, 206, 170, 230, 180, '#f08a24', 3.4);
      C(g, 206, 170, 3.4, '#d06a14'); C(g, 230, 180, 2.4, '#5a6272');
      B(g, 225, 183, 12, 9, 1, '#c89a5a'); rect(g, 230, 183, 2, 9, 'rgba(255,240,200,0.6)');
      // sürüm kolileri
      for (const [x, y, w, h] of [[330, 196, 22, 18], [354, 200, 18, 14], [338, 180, 18, 16], [392, 198, 20, 16]]) {
        B(g, x, y, w, h, 1, '#c89a5a'); rect(g, x + w / 2 - 1, y, 2, h, 'rgba(255,240,200,0.55)');
        B(g, x + 3, y + h - 8, 9, 5, 0.6, '#f4f4f0'); for (let k = 0; k < 5; k++) rect(g, x + 4 + k * 1.6, y + h - 7.2, 0.7, 3.4, '#2a2e36');
      }
      for (let x = 0; x < W; x += 12) { g.fillStyle = (x / 12) % 2 ? '#f4c531' : '#1a1a1a'; P(g, [x, 214, x + 6, 214, x + 12, 210, x + 6, 210], g.fillStyle); }
    },
  };

  // 13-3 Test Laboratuvarı: aydınlık beyaz laboratuvar; rüzgâr tünelinin gözlem camı, iklim kabinleri (-40° / +85°),
  // test sonuçları duvarı; önde ölçüm tezgâhı ve osiloskop, yankısız oda, titreşim masası, TEST SÜRÜYOR lambası
  DR.testlab = {
    sky: { stops: [[0, '#d6dee6'], [1, '#eef2f5']], noMoon: true },
    far(g) {
      pen(null);
      rect(g, 0, 0, W, 240, '#e6ebf0');
      for (let y = 40; y < 214; y += 26) rect(g, 0, y, W, 0.8, 'rgba(120,135,150,0.25)');
      for (let x = 0; x < W; x += 64) rect(g, x, 30, 0.8, 184, 'rgba(120,135,150,0.2)');
      rect(g, 0, 0, W, 30, '#cfd6de'); rect(g, 0, 29, W, 1.4, '#b4bcc8');
      for (let x = 32; x < W; x += 64) { P(g, [x - 10, 18, x - 5, 12, x + 5, 12, x + 10, 18, x + 5, 24, x - 5, 24], '#f8fcff'); glow(g, x, 24, 30, 'rgb(240,250,255)', 0.35); }
      rect(g, 0, 168, W, 46, '#d4dae2'); rect(g, 0, 168, W, 1.4, '#b4bcc8');
      // rüzgâr tüneli: gözlem camında akış çizgileri ve çubuğa takılı model
      B(g, 22, 62, 180, 80, 3, '#8a94a2');
      g.fillStyle = grad(g, 0, 66, 0, 138, [[0, '#a8d0ea'], [1, '#6a9ec8']]); g.fillRect(26, 66, 172, 72);
      g.save(); g.beginPath(); g.rect(26, 66, 172, 72); g.clip();
      g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 0.7;
      for (let k = 0; k < 7; k++) { const y = 74 + k * 9; g.beginPath(); g.moveTo(26, y); g.bezierCurveTo(90, y, 104, y + (y < 102 ? -7 : 7), 198, y + (y < 102 ? -3 : 3)); g.stroke(); }
      P(g, [92, 104, 112, 96, 134, 98, 140, 104, 134, 108, 98, 108], '#e8ecf2'); rect(g, 116, 108, 2, 30, '#5a6474');
      g.restore();
      g.fillStyle = '#5a6474'; g.font = '700 6px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('RÜZGÂR TÜNELİ', 112, 56);
      // iklim kabinleri
      [[234, '-40°', '#3a8ad8', 'rgba(200,230,255,0.85)'], [320, '+85°', '#e2483a', 'rgba(255,190,140,0.85)']].forEach(([x, tx, col, win]) => {
        B(g, x, 98, 72, 116, 3, '#c4ccd6'); rect(g, x + 4, 102, 64, 108, '#d2d8e0');
        C(g, x + 36, 146, 15, '#5a6474'); C(g, x + 36, 146, 12, win);
        B(g, x + 20, 110, 32, 12, 1.4, '#10161f');
        g.fillStyle = col; g.font = '700 8px Fredoka, sans-serif'; g.fillText(tx, x + 36, 116.6);
        rect(g, x + 62, 140, 3, 18, '#7a8494');
      });
      // test sonuçları: yeşil kutular, iki kırmızı
      B(g, 414, 70, 86, 64, 2, '#1a2230');
      for (let k = 0; k < 24; k++) { const x = 420 + (k % 6) * 13.4, y = 76 + Math.floor(k / 6) * 14; B(g, x, y, 11, 10, 1, k === 9 || k === 20 ? '#e2483a' : '#3ac46a'); }
      // yükseltilmiş tabanın altı: kablo boşluğu (çukurlar karanlık görünsün)
      g.fillStyle = grad(g, 0, 214, 0, 240, [[0, '#4a5462'], [1, '#1e242c']]); g.fillRect(0, 214, W, 26);
      for (const [y, c] of [[220, '#3a6ad8'], [224, '#d8a828'], [229, '#d84a3a']]) lin(g, 0, y, W, y + 1, c, 0.8);
    },
    near(g) {
      pen('rgba(30,40,50,0.55)', 0.5);
      // ölçüm tezgâhı: osiloskop, fikstürde test kartı
      B(g, 8, 184, 128, 4, 1, '#f4f6f8'); rect(g, 12, 188, 3, 26, '#8a94a2'); rect(g, 128, 188, 3, 26, '#8a94a2');
      B(g, 16, 160, 40, 24, 2, '#3a4250'); B(g, 19, 163, 26, 17, 1, '#0a1a12');
      g.strokeStyle = '#7cff6a'; g.lineWidth = 0.8; g.beginPath(); for (let k = 0; k <= 26; k++) g.lineTo(19 + k, 171.5 + Math.sin(k / 2.2) * 5); g.stroke();
      for (let k = 0; k < 3; k++) C(g, 50, 167 + k * 6, 1.6, '#c8ccd4');
      B(g, 70, 178, 34, 6, 1, '#5a6272'); B(g, 74, 172, 26, 7, 1, '#2a8a4a');
      for (let k = 0; k < 5; k++) rect(g, 77 + k * 4.4, 174, 2.4, 2.4, '#1a1a1e');
      lin(g, 106, 184, 96, 170, '#2a2e36', 1); C(g, 96, 170, 1.4, '#e2483a');
      // yankısız oda paneli: mavi köpük piramitleri
      B(g, 156, 142, 50, 72, 2, '#5a6474'); rect(g, 159, 145, 44, 66, '#3a5a8a');
      for (let y = 145; y < 208; y += 8) for (let x = 159; x < 201; x += 8) P(g, [x, y + 8, x + 4, y, x + 8, y + 8], (x + y) % 16 ? '#4a6a9a' : '#2e4a78');
      // titreşim masası (tablası küçük anda titrer)
      B(g, 232, 198, 46, 16, 2, '#4a525e'); rect(g, 236, 194, 38, 4, '#6a7280');
      g.fillStyle = '#e8ecf2'; g.font = '700 4.6px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TİTREŞİM', 255, 206);
      // yangın tüpü
      B(g, 300, 194, 9, 20, 3, '#e2483a'); rect(g, 302, 190, 5, 4, '#2a2e36'); lin(g, 307, 192, 312, 200, '#2a2e36', 0.9);
      // TEST SÜRÜYOR: kapının üstünde kırmızı lamba
      B(g, 398, 154, 60, 60, 1, '#c4ccd6'); rect(g, 402, 158, 52, 56, '#9aa4b0'); rect(g, 446, 184, 3, 10, '#5a6272');
      B(g, 398, 136, 60, 14, 2, '#7a1a14'); glow(g, 428, 143, 40, 'rgb(255,80,60)', 0.3);
      g.fillStyle = '#ffffff'; g.font = '700 6px Fredoka, sans-serif'; g.fillText('TEST SÜRÜYOR', 428, 143.4);
    },
  };

  // ================= 14 HAVALİMANI (Sabiha Gökçen; gün batımı → akşam) =================
  // uzak uçak silüeti (yandan): s ölçek, yon 1 burnu sağa; lights: çakarlar
  function farPlane(g, x, by, s, col, lights, t) {
    g.save(); g.translate(x, by); g.scale(s, s);
    P(g, [-60, -16, 40, -16, 56, -10, 60, -4, 40, 0, -50, 0, -66, -14], col);
    P(g, [-56, -16, -44, -16, -58, -44, -70, -44], col);
    P(g, [-6, -6, 26, -6, 8, 6, -14, 6], mix(col, '#000000', 0.15));
    E(g, 4, 6, 14, 5, mix(col, '#000000', 0.2));
    if (lights) { C(g, -64, -44, 2, '#ff5a3a'); C(g, 58, -6, 2, '#fff6c8'); }
    g.restore();
  }
  // apronun yer donanımı: koniler
  function cone(g, x, by) { P(g, [x - 3.4, by, x + 3.4, by, x + 1, by - 9, x - 1, by - 9], '#ff7a2a'); rect(g, x - 2, by - 5.4, 4, 1.4, '#f4f4f0'); }
  // 14-1 Apron: gün batımında aprondan terminal: uzun dalgalı çatılı cam terminal, yolcu köprüleri ve uçaklar,
  // sağda kontrol kulesi; önde apron ışık direği, koniler, yer güç ünitesi, merdivenli araç, rüzgâr tulumu
  DR.apron = {
    sky: SC.skyOf('gunbatimi', { clouds: [[70, 52, 1.1, 'rgba(255,190,170,0.85)'], [300, 34, 1.3, 'rgba(255,170,160,0.8)'], [450, 70, 0.8, 'rgba(255,200,170,0.75)']] }),
    far(g) {
      pen(null);
      // uzakta Pendik'in tepeleri ve şehrin ışıkları
      g.fillStyle = '#8c6a8e'; g.beginPath(); g.moveTo(0, 240);
      for (let x = 0; x <= W; x += 8) g.lineTo(x, 166 + Math.sin(x / 57) * 8 + Math.sin(x / 23) * 3);
      g.lineTo(W, 240); g.closePath(); g.fill();
      const r = rng(1401);
      for (let i = 0; i < 70; i++) rect(g, r() * W, 168 + r() * 14, 1.2, 1.2, `rgba(255,214,150,${0.35 + r() * 0.5})`);
      // kontrol kulesi: ince gövde, camlı kabin, anten
      const tx = 404;
      P(g, [tx - 7, 196, tx + 7, 196, tx + 4, 86, tx - 4, 86], '#9a8aa6');
      B(g, tx - 15, 66, 30, 20, 3, '#7a6a8c'); rect(g, tx - 13, 70, 26, 9, '#ffd89a'); for (let k = 1; k < 4; k++) rect(g, tx - 13 + k * 6.5, 70, 0.8, 9, '#7a6a8c');
      P(g, [tx - 17, 66, tx + 17, 66, tx + 11, 59, tx - 11, 59], '#6a5a7a');
      lin(g, tx, 59, tx, 40, '#6a5a7a', 1.2); C(g, tx, 39, 1.6, '#ff4a3a');
      // terminal: uzun cam gövde, dalgalı çatı, sıcak ışıklı içi
      rect(g, 0, 150, W, 46, '#5a4a6e');
      g.fillStyle = grad(g, 0, 156, 0, 192, [[0, '#ffcf96'], [1, '#e89a6a']]); g.fillRect(0, 158, W, 34);
      for (let x = 0; x < W; x += 16) rect(g, x, 156, 1.6, 40, '#4a3a5c');
      rect(g, 0, 174, W, 1.4, '#4a3a5c');
      g.fillStyle = '#e8dce4'; g.beginPath(); g.moveTo(0, 156);
      for (let x = 0; x <= W; x += 4) g.lineTo(x, 150 - 6 * Math.sin(x / W * Math.PI * 4));
      g.lineTo(W, 158); g.lineTo(0, 158); g.closePath(); g.fill();
      // kapılarda uçaklar ve yolcu köprüleri
      for (const [x, s] of [[86, 0.55], [246, 0.6]]) {
        rect(g, x - 52, 168, 34, 9, '#d8ccd8'); rect(g, x - 52, 168, 34, 1.4, '#f4eef4');
        farPlane(g, x, 196, s, '#f0e8ee', true);
      }
      // apron zemini ve uzaktaki taksi yolu ışıkları
      rect(g, 0, 196, W, 44, '#6a5a6e');
      for (let x = 6; x < W; x += 22) { C(g, x, 201, 1, '#5ad8ff'); C(g, x + 11, 204, 1, '#ffd45a'); }
    },
    near(g) {
      pen('rgba(30,24,40,0.55)', 0.5);
      // apron zemini çizgileri
      rect(g, 0, 207, W, 7, '#7a6a72');
      g.fillStyle = '#f4c531'; for (let x = 0; x < W; x += 32) g.fillRect(x, 210, 18, 1.4);
      // apron ışık direği: kafes gövde, tepede projektör sırası
      lin(g, 60, 214, 60, 40, '#4a4054', 2.4);
      for (let y = 50; y < 210; y += 16) lin(g, 57, y, 63, y + 9, 'rgba(74,64,84,0.8)', 0.8);
      B(g, 46, 32, 28, 9, 1.5, '#3a3044');
      for (let k = 0; k < 4; k++) { glow(g, 50 + k * 6.6, 41, 22, 'rgb(255,230,170)', 0.3); C(g, 50 + k * 6.6, 38.6, 2, '#fff2c8'); }
      // yer güç ünitesi (GPU) ve kablosu
      B(g, 116, 192, 30, 16, 2, '#e8c43a'); rect(g, 118, 196, 12, 6, '#2a2e36'); C(g, 122, 209, 3.4, '#22242a'); C(g, 140, 209, 3.4, '#22242a');
      g.strokeStyle = '#1a1a20'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(146, 198); g.quadraticCurveTo(162, 214, 176, 204); g.stroke();
      cone(g, 190, 214); cone(g, 206, 214);
      // merdivenli araç (yolcu merdiveni)
      B(g, 262, 196, 54, 12, 2, '#f2f2ee'); rect(g, 264, 200, 50, 2, '#2a6fd0');
      for (let k = 0; k < 9; k++) rect(g, 270 + k * 5, 196 - k * 6, 8, 2, '#c8ccd4');
      lin(g, 270, 194, 314, 142, '#8a909a', 1.4); lin(g, 270, 186, 314, 134, '#8a909a', 1.2);
      C(g, 272, 209, 4, '#22242a'); C(g, 306, 209, 4, '#22242a');
      // bagaj arabaları sırası
      for (let k = 0; k < 3; k++) {
        const x = 344 + k * 30;
        B(g, x, 196, 26, 10, 1, '#5a626e'); C(g, x + 5, 208, 3, '#22242a'); C(g, x + 21, 208, 3, '#22242a');
        const cs = ['#d8423a', '#2a6fd0', '#3aa86a', '#f4c531'];
        for (let j = 0; j < 3; j++) B(g, x + 2 + j * 8, 186 - (j % 2) * 3, 7, 10 + (j % 2) * 3, 1.4, cs[(k + j) % 4]);
      }
      lin(g, 340, 202, 330, 204, '#1a1a20', 1.4);
      // rüzgâr tulumu
      lin(g, 478, 214, 478, 150, '#5a5260', 1.6);
      for (let k = 0; k < 5; k++) P(g, [479 + k * 6, 151 + k * 0.6, 485 + k * 6, 152 + k * 0.6, 485 + k * 6, 160 - k * 0.6, 479 + k * 6, 161 - k * 0.6], k % 2 ? '#f4f4f0' : '#ff6a2a');
    },
  };

  // 14-2 Bagaj Sıralama: terminalin altındaki bagaj salonu; arkada kat kat bantlar ve üstlerinde valizler, sarmal
  // kaydırak, uçuş-bant ekranı; önde bagaj arabaları, tarama tüneli (EDS), kayıp eşya kafesi, sarı-siyah şerit
  DR.bagaj = {
    sky: { stops: [[0, '#141a26'], [1, '#232c3c']], noMoon: true },
    far(g) {
      pen(null);
      rect(g, 0, 0, W, 240, '#2c3646');
      for (let x = 0; x < W; x += 64) { rect(g, x + 26, 0, 12, 240, '#252e3c'); rect(g, x + 26, 0, 2, 240, '#344156'); }
      rect(g, 0, 0, W, 34, '#1e2632');
      for (let x = 0; x < W; x += 40) { lin(g, x, 34, x + 40, 34, '#3a465a', 1); rect(g, x + 4, 38, 30, 3, '#4a5468'); }
      // arkadaki bantlar: iki katta, üstlerinde valizler
      const cs = ['#d8423a', '#2a6fd0', '#f4c531', '#3aa86a', '#9a5ad8', '#e8742a'];
      for (const [y, off] of [[96, 0], [140, 23]]) {
        rect(g, 0, y, W, 6, '#3a4252'); for (let x = 0; x < W; x += 8) C(g, x + 4, y + 3, 1.6, '#55607a');
        for (let x = 10 + off; x < W; x += 46) { B(g, x, y - 12, 16, 12, 2, mix(cs[(x >> 4) % cs.length], '#2c3646', 0.62)); }
        for (let x = 60; x < W; x += 128) { rect(g, x, y + 6, 3, 214 - y - 6, '#2a3240'); }
      }
      // sarmal kaydırak
      const sx = 452;
      for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(120,136,160,0.5)'; g.beginPath(); g.ellipse(sx, 70 + k * 22, 26, 7, 0, 0, Math.PI); g.fill(); g.strokeStyle = '#6a7890'; g.lineWidth = 1.2; g.stroke(); }
      rect(g, sx - 2, 60, 4, 154, '#3a4252');
      // uçuş-bant ekranı (arka planda kalsın diye soluk)
      g.save(); g.globalAlpha = 0.5;
      B(g, 150, 46, 150, 40, 2, '#0e141e');
      g.font = '700 6px Fredoka, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillStyle = '#8aa4c8'; g.fillText('UÇUŞ   YÖN     BANT', 158, 54);
      [['BG 101', 'ANKARA', '3', '#ffd45a'], ['BG 214', 'İZMİR', '5', '#62ff86'], ['BG 330', 'ANTALYA', '7', '#62ff86']].forEach(([f, d, b, c], i) => {
        g.fillStyle = c; g.fillText(f, 158, 63 + i * 8); g.fillText(d, 194, 63 + i * 8); g.fillText(b, 258, 63 + i * 8);
      });
      g.restore();
      // döşemenin altı (çukurlar karanlık)
      g.fillStyle = grad(g, 0, 214, 0, 240, [[0, '#141a24'], [1, '#080b10']]); g.fillRect(0, 214, W, 26);
    },
    near(g) {
      pen('rgba(0,0,10,0.6)', 0.5);
      // tarama tüneli (EDS): büyük kutu, kurşun perdeler, ekran
      B(g, 196, 150, 74, 56, 3, '#c4cad4'); rect(g, 198, 152, 70, 6, '#2a6fd0');
      g.fillStyle = '#1e3f8a'; g.font = '700 6px Fredoka, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TARAMA', 233, 155.4);
      rect(g, 206, 172, 54, 34, '#1a2030');
      for (let k = 0; k < 9; k++) rect(g, 208 + k * 6, 172, 5, 26, k % 2 ? '#3a4252' : '#2a3242');
      rect(g, 186, 200, 94, 6, '#3a4252'); for (let x = 188; x < 280; x += 7) C(g, x, 203, 1.6, '#5a6478');
      B(g, 276, 160, 18, 14, 1.4, '#0e141e'); rect(g, 278, 162, 14, 10, '#1a4a6a'); P(g, [282, 170, 285, 164, 288, 170], '#7ad8ff');
      // bagaj arabası ve valizler
      B(g, 30, 198, 60, 10, 1.4, '#5a626e'); C(g, 38, 210, 4, '#22242a'); C(g, 82, 210, 4, '#22242a');
      const cs = ['#d8423a', '#2a6fd0', '#f4c531', '#3aa86a', '#9a5ad8'];
      for (let k = 0; k < 5; k++) B(g, 32 + k * 11, 184 - (k % 2) * 4, 10, 14 + (k % 2) * 4, 1.6, cs[k]);
      // kayıp eşya kafesi
      B(g, 360, 146, 80, 62, 1, 'rgba(30,36,48,0.6)');
      g.strokeStyle = '#6a7486'; g.lineWidth = 0.7; g.beginPath();
      for (let x = 362; x < 440; x += 6) { g.moveTo(x, 146); g.lineTo(x, 208); }
      for (let y = 150; y < 208; y += 6) { g.moveTo(360, y); g.lineTo(440, y); }
      g.stroke();
      for (let k = 0; k < 6; k++) B(g, 366 + (k % 3) * 24, 172 + Math.floor(k / 3) * 18, 18, 14, 2, mix(cs[k % 5], '#1a1a24', 0.25));
      B(g, 372, 138, 56, 10, 1.4, '#f4c531'); g.fillStyle = '#1a1a24'; g.font = '700 5.4px Fredoka, sans-serif'; g.fillText('KAYIP EŞYA', 400, 143.4);
      for (let x = 0; x < W; x += 12) { g.fillStyle = (x / 12) % 2 ? '#f4c531' : '#1a1a1a'; P(g, [x, 214, x + 6, 214, x + 12, 210, x + 6, 210], g.fillStyle); }
    },
  };

  // 14-3 Güvenlik: akşam terminalin güvenlik noktası; boydan boya cam cephenin ardında gece apronu (pist ışıkları,
  // ışıklı uçak, kontrol kulesi), tavandan sarkan kalkış ekranı; önde kuyruk bantları, tepsiler, röntgen cihazları
  DR.guvenlik = {
    sky: SC.skyOf('gece', { stars: 60 }),
    far(g) {
      pen(null);
      // dışarısı: gece apronu
      g.fillStyle = '#1a2040'; g.fillRect(0, 150, W, 64);
      for (let x = 0; x < W; x += 10) C(g, x + 3, 186, 1, x % 20 ? '#5ad8ff' : '#ffd45a');
      for (let x = 4; x < W; x += 6) C(g, x, 198, 0.8, '#fff2c8');
      farPlane(g, 150, 178, 0.5, '#c8d0e0', true);
      farPlane(g, 400, 182, 0.42, '#b8c0d4', true);
      const tx = 300;
      rect(g, tx - 3, 96, 6, 60, '#2a3050'); B(g, tx - 11, 82, 22, 15, 2, '#2a3050'); rect(g, tx - 9, 85, 18, 7, '#ffe0a0'); C(g, tx, 76, 1.4, '#ff4a3a');
      // cam cephe: dikmeler ve kat kirişi
      g.fillStyle = 'rgba(160,200,240,0.08)'; g.fillRect(0, 40, W, 174);
      for (let x = 0; x < W; x += 48) rect(g, x, 40, 3, 174, '#8a94a8');
      rect(g, 0, 120, W, 2.4, '#8a94a8');
      for (let x = 0; x < W; x += 96) P(g, [x + 8, 212, x + 30, 212, x + 70, 44, x + 48, 44], 'rgba(255,255,255,0.06)');
      // tavan ve sarkan kalkış ekranı
      rect(g, 0, 0, W, 40, '#d4dae2'); rect(g, 0, 38, W, 2, '#aab2be');
      for (let x = 24; x < W; x += 64) { B(g, x, 30, 30, 4, 1, '#f4f8fc'); glow(g, x + 15, 36, 26, 'rgb(240,248,255)', 0.3); }
      lin(g, 196, 40, 196, 52, '#5a6272', 1); lin(g, 316, 40, 316, 52, '#5a6272', 1);
      B(g, 180, 52, 152, 38, 2, '#0e141e');
      g.font = '700 6px Fredoka, sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillStyle = '#ffd45a'; g.fillText('KALKIŞ', 188, 59);
      [['19:40', 'ANKARA', 'KAPI 204', '#62ff86'], ['19:55', 'İZMİR', 'KAPI 207', '#62ff86'], ['20:10', 'TRABZON', 'GECİKMELİ', '#ff8a5a']].forEach(([s1, d, k, c], i) => {
        g.fillStyle = '#d8e2f0'; g.fillText(s1, 188, 68 + i * 7.4); g.fillText(d, 220, 68 + i * 7.4); g.fillStyle = c; g.fillText(k, 280, 68 + i * 7.4);
      });
      // iç zemin bandı
      rect(g, 0, 196, W, 18, '#c8cfd8');
      g.fillStyle = grad(g, 0, 214, 0, 240, [[0, '#4a5462'], [1, '#1e242c']]); g.fillRect(0, 214, W, 26);
    },
    near(g) {
      pen('rgba(30,40,50,0.55)', 0.5);
      // kuyruk direkleri ve bantları
      for (let k = 0; k < 6; k++) {
        const x = 14 + k * 22;
        rect(g, x - 1, 190, 2.4, 24, '#9aa2ae'); E(g, x + 0.2, 213, 4, 1.4, '#7a8290'); C(g, x + 0.2, 189, 1.8, '#c8ccd4');
        if (k < 5) { g.strokeStyle = '#2a6fd0'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 1, 192); g.quadraticCurveTo(x + 11, 196, x + 21, 192); g.stroke(); }
      }
      // röntgen cihazı ve tepsiler
      B(g, 176, 168, 70, 30, 3, '#d8dde6'); rect(g, 178, 170, 66, 4, '#2a6fd0');
      rect(g, 190, 178, 42, 20, '#1a2030'); for (let k = 0; k < 7; k++) rect(g, 192 + k * 6, 178, 5, 16, k % 2 ? '#3a4252' : '#2a3242');
      rect(g, 156, 198, 112, 6, '#5a6272');
      B(g, 160, 192, 14, 6, 1.4, '#8a94a8'); B(g, 250, 192, 14, 6, 1.4, '#8a94a8');
      B(g, 270, 182, 20, 16, 1.6, '#4a5260'); rect(g, 272, 184, 16, 10, '#1a3a5a');
      // vücut tarayıcısı: yarım silindir kabin
      B(g, 322, 140, 40, 74, 18, 'rgba(190,210,230,0.55)'); rect(g, 326, 150, 32, 2, '#5ad8ff'); rect(g, 326, 200, 32, 2, '#5ad8ff');
      // "sıvılar" levhası ve görevli masası
      B(g, 392, 168, 46, 30, 2, '#f4f6f8'); g.fillStyle = '#1e3f8a'; g.font = '700 5px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('SIVILAR', 415, 178); g.fillText('EN ÇOK 100 ML', 415, 187);
      rect(g, 412, 198, 2, 16, '#8a94a8');
      B(g, 450, 184, 52, 14, 2, '#c8cfd8'); rect(g, 452, 198, 3, 16, '#8a94a8'); rect(g, 496, 198, 3, 16, '#8a94a8');
      B(g, 468, 172, 18, 12, 1.4, '#1a2030'); rect(g, 470, 174, 14, 8, '#1a4a6a');
    },
  };

  // ================= oyun içi küçük anlar =================
  // Şehri çalışır tutanlar arka planda, kimse bakmasa da işini yapar: her dünyada en fazla iki küçük an.
  // Hepsi yakın katmanın üstüne çizilen canlı dekordur (anim); dokunulmaz, engel olmaz, oynanışı değiştirmez.
  // Bakımcılar yüzsüz düz silüetlerdir; her biri tek bir renk ya da ışık imzasıyla seçilir (turuncu yelek,
  // kafa lambası, beyaz önlük). anim karartılmış katmanın üstüne çizildiği için renkler o yerin saatine göre elle seçilir.
  // Bütün anlar burada, bütün çizimler kurulduktan sonra bağlanır; böylece SC.at ile türetilen mekânlara sızmaz.
  const { keeper } = SC.kit;
  const { glowRaw } = SC.pk;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // fn(g, t, lt, G): t gerçek zaman, lt bölümün saati (önizlemede gerçek zaman), G oyun durumu (önizlemede null; şalter, pompa gibi
  // olaylara bağlı anlar için). under: mekânın kendi canlı parçasının altında
  function moment(key, fn, under) {
    const D = DR[key], prev = D && D.anim;
    if (!D) return;
    D.anim = (L) => {
      const lt = L.G && L.G.t !== undefined ? L.G.t : L.t;
      const run = () => L.near((g) => { g.save(); pen(null); fn(g, L.t, lt, L.G); g.restore(); pen(null); });
      if (under) run();
      if (prev) prev(L);
      if (!under) run();
    };
  }
  const strokeQ = (g, x0, y0, cx, cy, x1, y1, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };
  // keskin kenarlı düz ışık lekesi (Hopper): yere ya da duvara düşen ışık
  const lightPatch = (g, pts, col, a) => { g.save(); g.globalAlpha *= a; P(g, pts, col); g.restore(); };

  // 1-1 Maslak: cephe temizlik sepeti kat kat iner; üstünde silinmiş camın parlak şeridi kalır
  moment('maslak', (g, t) => {
    const x0 = 126, x1 = 148, T = t / 3.2, k = Math.floor(T) % 22, f = ease((T % 1) / 0.3), gy = 50 + (k + f) * 6;
    g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(x0 + 1, 33, x1 - x0 - 2, gy - 41);
    for (const cx of [x0 + 2, x1 - 2]) lin(g, cx, 31, cx, gy - 7, 'rgba(40,52,70,0.85)', 0.45);
    lin(g, x0 - 1, 31, x1 + 1, 31, '#5a6474', 1.2);
    const wipe = f >= 1 ? Math.sin(t * 5) * 0.45 : 0;
    const w = keeper(g, 137, gy, 11, { dir: 1, body: '#e8742a', legs: '#3a4a62', skin: '#d8a888', cap: '#f4f4f0', arms: [2.2 + wipe, 0.4] });
    const [hx, hy] = w.hands[0];
    lin(g, hx, hy - 2, hx, hy + 2, '#2a2e38', 0.8);
    B(g, x0, gy - 4, x1 - x0, 4, 0.6, '#d8dce2'); rect(g, x0, gy - 4, x1 - x0, 0.8, '#9aa2ae');
    lin(g, x0, gy - 7, x1, gy - 7, '#8a94a4', 0.6); for (const px of [x0, x1]) lin(g, px, gy - 7, px, gy - 4, '#8a94a4', 0.6);
  });
  // 1-3 Sunucu Katı: teknisyen arızalı diski değiştirir; rafın ışığı kırmızıdan yeşile döner
  moment('sunucu', (g, t) => {
    const ph = t % 16, rx = 20, sy = 190, lx = rx + 54, ly = sy + 4.5;
    const reach = ph > 5.4 && ph < 10.6, out = ph > 6.2 && ph < 9.8;
    C(g, lx, ly, 2.4, '#0c121c');
    if (out) rect(g, rx + 6, sy + 1, 52, 7, '#04070b');
    const col = ph < 5.4 ? (Math.floor(t * 2.5) % 2 ? 'rgb(255,58,58)' : null) : ph >= 10.6 ? 'rgb(58,255,122)' : null;
    if (col) { glowRaw(g, lx, ly, 6, col, 0.7); C(g, lx, ly, 1.1, col); }
    const w = keeper(g, 90, 214, 34, { dir: -1, body: '#34425e', legs: '#1e2638', skin: '#9aa6c0', arms: [reach ? 1.58 : 0.25, reach ? 1.2 : 0.5] });
    const [ax, ay] = w.hands[0], [bx, by] = w.hands[1];
    if (out) B(g, ax - 6, ay - 1.6, 7, 3.2, 0.6, '#5a6274');                 // eski disk elde
    if (ph < 10.2) B(g, bx - 3, by - 1.4, 6, 2.8, 0.6, '#9aa6bc');           // yeni disk
  });
  // 2-1 Tersane Caddesi: esnaf kepenginin rayını yağlar
  moment('karakoy', (g, t) => {
    const rail = 298.3, a = 2.3 + Math.sin(t * 0.8) * 0.28;
    lin(g, rail - 0.1, 183, rail - 0.1, 213, 'rgba(60,44,20,0.45)', 0.7);
    const w = keeper(g, 289, 214, 20, { dir: 1, body: '#2e3a52', legs: '#2a2a30', skin: '#c89a7a', cap: '#2a2a30', arms: [a, 0.45] });
    const [hx, hy] = w.hands[0];
    B(g, hx - 2.2, hy - 1, 4, 3.6, 1, '#e0b840'); lin(g, hx + 1.4, hy - 0.4, rail - 0.6, hy - 3.4, '#7a6428', 0.5);
    const dp = (t * 0.6) % 1;
    if (dp < 0.6) C(g, rail - 0.3, hy - 2.6 + Math.pow(dp / 0.6, 2) * (213 - hy), 0.55, '#6a5020');
    const [cx, cy] = w.hands[1]; B(g, cx - 1.4, cy, 2.8, 3.4, 0.6, '#e8e0c8');   // öbür elde bez
  });
  // 3-1 Mecidiyeköy: ekip merdivende trafik lambasını değiştirir; bölümün ortasında lamba yanar
  moment('mecidiyekoy', (g, t, lt) => {
    const px = 178, done = lt > 45;
    lin(g, px, 214, px, 172, '#3a3e48', 1.8);
    B(g, px - 4, 154, 8, 20, 1.4, '#2a2e36');
    const on = done ? Math.floor((lt * 0.2) % 3) : -1;
    [['rgb(255,70,60)', 159], ['rgb(255,190,60)', 164], ['rgb(80,230,120)', 169]].forEach(([c, y], i) => {
      if (on === 2 - i) { glowRaw(g, px, y, 6, c, 0.55); C(g, px, y, 1.9, c); } else C(g, px, y, 1.9, '#4a4e58');
    });
    if (done) { B(g, px + 13, 206, 5, 8, 1, '#e8742a'); rect(g, px + 13, 209, 5, 1.2, '#f4f4f0'); return; }
    for (const dx of [0, 4]) lin(g, px + 13 + dx, 214, px + 4 + dx, 166, '#a8aeb8', 0.8);
    for (let k = 1; k < 8; k++) { const f = k / 8, y = 214 - 48 * f, x = px + 13 - 9 * f; lin(g, x, y, x + 4, y, '#a8aeb8', 0.6); }
    const busy = Math.sin(t * 3) * 0.2;
    const w = keeper(g, px + 9, 190, 18, { dir: -1, body: '#e8742a', legs: '#3a4a62', skin: '#c8987a', cap: '#f4f4f0', arms: [2.5 + busy, 2.2 - busy] });
    if (Math.floor(t / 4) % 2) { const [hx, hy] = w.hands[0]; C(g, hx, hy - 1, 1.6, '#e8e4d8'); }   // eski ampul elde
    B(g, px + 22, 206, 5, 8, 1, '#e8742a'); rect(g, px + 22, 209, 5, 1.2, '#f4f4f0');
  });
  // 4-1 İskele: gemici palamarı babaya atar; halat bir süre bağlı kalır, sonra toplanır (her yanaşmada)
  moment('iskeleAksam', (g, t) => {
    const ph = t % 18, cx = 425, cy = 200.6, bx = 460, by = 206.5, rope = '#ecd09a';
    const throwing = ph > 1.5 && ph < 2.4;
    const arm = ph < 1.5 ? 0.6 + Math.sin(ph * 4) * 0.2 : throwing ? 0.6 + (ph - 1.5) / 0.9 * 1.9 : ph > 15 ? 1.2 : 0.2;
    const w = keeper(g, 416, 200.6, 15, { dir: 1, body: '#2e3458', legs: '#22263e', skin: '#c08a74', cap: '#f0e6dc', arms: [arm, 0.5] });
    const [hx, hy] = w.hands[0];
    g.lineCap = 'round';
    if (ph < 1.5) { g.strokeStyle = rope; g.lineWidth = 0.6; g.beginPath(); g.arc(hx, hy + 1, 2.2, 0, TAU); g.stroke(); strokeQ(g, cx, cy, cx, cy + 2, hx, hy + 1, rope, 0.6); }
    else if (ph < 2.4) {
      const s = (ph - 1.5) / 0.9, tx = hx + (bx - hx) * s, ty = hy + (by - hy) * s - 18 * 4 * s * (1 - s);
      strokeQ(g, cx, cy, (cx + tx) / 2, Math.max(cy, ty) + 4, tx, ty, rope, 0.6);
    } else if (ph < 15) {
      strokeQ(g, cx, cy, (cx + bx) / 2, by + 5, bx - 2, by - 1, rope, 0.7);
      g.strokeStyle = rope; g.lineWidth = 0.7; g.beginPath(); g.ellipse(bx, by, 3.6, 1.4, 0, 0, TAU); g.stroke();
    } else {
      const s = (ph - 15) / 3, tx = bx + (hx - bx) * s, ty = by + (hy - by) * s;
      strokeQ(g, cx, cy, (cx + tx) / 2, Math.max(cy, ty) + 5 * (1 - s), tx, ty, rope, 0.7);
    }
  });
  // 4-3 Sahil: korkuluğa serdiği ağı onaran balıkçı
  moment('sahil', (g, t) => {
    B(g, 180, 208.6, 10, 5.4, 0.8, '#5a3e3a');
    const st = Math.sin(t * 2.2);
    const w = keeper(g, 185, 214, 20, { dir: -1, sit: true, body: '#3a2e4a', legs: '#262036', skin: '#b08070', cap: '#2a2238', lean: 0.28, arms: [1.25 + st * 0.25, 0.95] });
    const [hx, hy] = w.hands[0], [kx, ky] = w.hands[1];
    // ağ: korkuluktan dizlere sarkan gözler
    g.save(); g.beginPath(); g.moveTo(150, 199.4); g.lineTo(172, 199.4); g.quadraticCurveTo(174, 206, kx, ky + 1); g.lineTo(kx + 3, 212); g.quadraticCurveTo(160, 214, 152, 208); g.closePath(); g.clip();
    g.strokeStyle = 'rgba(236,200,160,0.75)'; g.lineWidth = 0.3; g.beginPath();
    for (let x = 130; x < 200; x += 2.4) { g.moveTo(x, 196); g.lineTo(x + 20, 216); g.moveTo(x + 20, 196); g.lineTo(x, 216); }
    g.stroke(); g.restore();
    for (let x = 152; x < 172; x += 4) C(g, x, 199.8, 0.8, '#e88a4a');
    lin(g, hx, hy, hx - 1.6, hy - 2 - st, '#ecd8b0', 0.4);
  });
  // 5-3 Kontrol Odası: vardiya şefinin masasında termoslu gece nöbeti; yüzüne ekranların soğuk ışığı düşer
  moment('kontrol', (g, t) => {
    const ph = t % 9, sip = ph > 5.6 && ph < 7.6;
    const w = keeper(g, 268, 203, 30, { dir: -1, sit: true, body: '#2a3348', legs: '#1a2030', skin: '#8a9ab8', lean: sip ? 0.05 : 0.18, arms: [sip ? 2.5 : 1.35, 1.2] });
    const [hx, hy] = w.hands[0];
    // masa önden yeniden: oturan nöbetçinin bacakları arkasında kalır
    pen('rgba(0,0,0,0.7)', 0.6);
    B(g, 236, 196, 40, 18, 2, '#2a3248'); rect(g, 236, 196, 40, 2, '#4a5a7a');
    pen(null);
    C(g, 256, 188, 3, '#ff4a4a'); rect(g, 254.6, 190, 2.8, 6, '#3a3e48');
    B(g, 241, 185, 4.4, 11, 1.2, '#9aa4b4'); rect(g, 241, 185, 4.4, 2.4, '#c8402a');
    const ux = sip ? hx : 249, uy = sip ? hy : 194;
    B(g, ux - 1.5, uy - 2.6, 3, 3.2, 0.5, '#e8e4dc');
    if (!sip) for (let i = 0; i < 3; i++) { const p = (t * 0.5 + i / 3) % 1; g.fillStyle = `rgba(220,230,250,${(1 - p) * 0.45})`; g.beginPath(); g.arc(ux + Math.sin(p * 6 + i) * 1.2, uy - 4 - p * 10, 0.6 + p * 1.2, 0, TAU); g.fill(); }
  });
  // 6-1 Sütunlar: sandaldaki görevli kepçeyle su yüzünü temizler
  moment('sarnic', (g, t) => {
    const u = t * 0.07, bx = 256 + Math.sin(u) * 150, d = Math.cos(u) >= 0 ? 1 : -1, bob = Math.sin(t * 1.3) * 0.5, sk = Math.sin(t * 1.4) * 3;
    glowRaw(g, bx, 206, 22, 'rgb(255,150,60)', 0.18);
    const w = keeper(g, bx - d * 4, 208 + bob, 18, { dir: d, body: '#3a3632', legs: '#26241f', skin: '#c08860', cap: '#2a2826', lean: 0.32, arms: [1.25, 0.95] });
    const [hx, hy] = w.hands[0], tx = bx + d * (30 + sk), ty = 214;
    lin(g, hx - d * 4, hy - 3, tx, ty, '#8a6a40', 0.7);
    g.strokeStyle = 'rgba(220,200,170,0.7)'; g.lineWidth = 0.5; g.beginPath(); g.ellipse(tx, ty - 0.6, 3, 1.2, 0, 0, TAU); g.stroke();
    P(g, [bx - 16, 207 + bob, bx + 16, 207 + bob, bx + 12, 214 + bob, bx - 12, 214 + bob], '#4a3020');
    rect(g, bx - 16, 207 + bob, 32, 1.2, '#8a5a34');
    g.strokeStyle = 'rgba(255,200,140,0.35)'; g.lineWidth = 0.5; g.beginPath(); g.moveTo(tx - 6, 213.6); g.lineTo(tx - 2, 213.6); g.moveTo(tx + 2, 213.8); g.lineTo(tx + 7, 213.8); g.stroke();
  });
  // 8-2 Halatlar: kafa lambalı bakımcı ana halatın üstünde yürür, durup kelepçelere bakar
  moment('halatlarGece', (g, t) => {
    const y = (x) => 96 - Math.pow((x - 256) / 256, 2) * 66;
    const T = t / 8, k = Math.floor(T), f = T % 1, walk = f < 0.5, x = ((k * 20 + 20 * ease(f / 0.5)) % 560) - 24, fy = y(x) - 4.2;
    const w = keeper(g, x, fy, 13, { dir: 1, body: '#2a3450', legs: '#1c2236', skin: '#a08a8a', cap: '#e8e8e0', lean: walk ? 0.1 : 0.45, step: walk ? Math.sin(t * 6) : 0, arms: walk ? [0.3 + Math.sin(t * 6) * 0.3, -0.3 - Math.sin(t * 6) * 0.3] : [0.9, 0.5] });
    const [lx, ly] = w.head, ex = x + 24, ey = y(ex) - 2;
    const gr = g.createLinearGradient(lx, ly, ex, ey); gr.addColorStop(0, 'rgba(255,246,200,0.5)'); gr.addColorStop(1, 'rgba(255,246,200,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(lx + 1, ly - 0.6); g.lineTo(ex, ey - 6); g.lineTo(ex, ey + 4); g.closePath(); g.fill();
    glowRaw(g, lx + 1, ly - 0.6, 4, 'rgb(255,246,200)', 0.8);
    rect(g, w.sh[0] - 1.4, w.sh[1] + 2, 2.8, 0.8, '#e8f0a0');
  });
  // 7-1 Balat: gece yarısı bir fırının camında hamur yoğuran fırıncı
  moment('balatGece', (g, t) => {
    const wx = 303, wy = 180, ww = 22, wh = 14, kn = Math.max(0, Math.sin(t * 2.6));
    glowRaw(g, wx + ww / 2, wy + wh, 26, 'rgb(255,200,120)', 0.3);
    B(g, wx - 1.4, wy - 1.4, ww + 2.8, wh + 2.8, 0.6, '#2a2228');
    rect(g, wx, wy, ww, wh, '#f2c87a');
    g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip();
    keeper(g, wx + 12, wy + wh + 10 + kn * 0.8, 20, { dir: -1, body: '#f4ecdc', legs: '#f4ecdc', skin: '#c8906a', cap: '#ffffff', lean: 0.35 + kn * 0.12, arms: [1.0 + kn * 0.3, 1.1 + kn * 0.3] });
    E(g, wx + 5, wy + wh - 1.4, 4 + kn * 0.6, 1.8 - kn * 0.4, '#ead8b0');
    rect(g, wx, wy + wh - 0.6, ww, 0.6, '#8a5a3a');
    g.restore();
    rect(g, wx + ww / 2 - 0.4, wy, 0.8, wh, '#2a2228');
    lightPatch(g, [wx - 2, 199, wx + ww + 2, 199, wx + ww + 8, 206, wx - 6, 206], '#f2c87a', 0.18);
  });
  // 9-2 Benzin İstasyonu: pompacı termosundan çay içerek bekler
  moment('benzin', (g, t) => {
    B(g, 224, 203, 4.4, 11, 1.2, '#b8c0c8'); rect(g, 224, 203, 4.4, 2.4, '#d2302a');
    const ph = t % 10, sip = ph > 7 && ph < 9;
    const ux = sip ? 216.4 : 220.4, uy = sip ? 188.4 : 198;
    g.lineCap = 'round'; lin(g, 217, 192.4, ux - 0.6, uy + 0.6, '#2a6a4a', 2.4); C(g, ux - 0.6, uy + 0.6, 1, '#c89a7a');
    B(g, ux - 1.4, uy - 2.2, 2.8, 3, 0.5, '#f2f2ee');
    if (!sip) for (let i = 0; i < 3; i++) { const p = (t * 0.55 + i / 3) % 1; g.fillStyle = `rgba(230,240,255,${(1 - p) * 0.5})`; g.beginPath(); g.arc(ux + Math.sin(p * 6 + i) * 1.4, uy - 3 - p * 11, 0.7 + p * 1.3, 0, TAU); g.fill(); }
  });
  // 9-3 Fener: fırtınada fener odasında bir görevlinin silüeti dolaşır; ışık hiç sönmez
  moment('fener', (g, t) => {
    const fx = 344, top = 70, px = fx + Math.sin(t * 0.35) * 5;
    g.save(); g.beginPath(); g.rect(fx - 8, top - 18, 16, 14); g.clip();
    C(g, px, top - 12.6, 1.7, '#1c1c28'); B(g, px - 3, top - 10.6, 6, 8, 1.6, '#1c1c28');
    g.restore();
    for (const dx of [-8, -2.6, 2.6, 8]) rect(g, fx + dx - 0.6, top - 18, 1.2, 14, '#2a2a32');
  }, true);
  // 10-1 İMES: gece vardiyasında tornacı; ayna döner, talaş kıvrılır
  moment('imes', (g, t) => {
    const x = 2, cx = x + 40, cy = 186;
    lightPatch(g, [x + 44, 132, x + 66, 132, x + 96, 206, x + 24, 206], '#ffd890', 0.12);
    for (let k = 0; k < 3; k++) { const a = t * 14 + k * TAU / 3; lin(g, cx, cy, cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, '#8a94a8', 0.8); }
    for (let i = 0; i < 4; i++) { const p = (t * 1.6 + i / 4) % 1; C(g, x + 74 - p * 7, 186 + p * p * 18, 0.6, `rgba(255,190,90,${1 - p})`); }
    keeper(g, x + 97, 214, 30, { dir: -1, body: '#2c3454', legs: '#1c2236', skin: '#b08878', cap: '#1c2236', lean: 0.22, arms: [1.25 + Math.sin(t * 0.7) * 0.12, 0.95] });
  });
  // 11-1 Tepe Yolu: turuncu tepe lambalı belediye aracı gece yolunda ağır ağır ilerler
  const camHill = hillsY(206, 14, 95);
  moment('camlica', (g, t) => {
    // kulenin önünden geçmesin: yalnız kuleden sonraki yamaçta, uçlarda yavaşça belirip kaybolur
    const s = ((t * 9) % 330) / 330, vx = 196 + s * 290, y0 = camHill(vx), y1 = camHill(vx + 20), a = Math.atan2(y1 - y0, 20);
    g.save(); g.globalAlpha = clamp01(Math.min(s, 1 - s) * 10); g.translate(vx, y0 + 1); g.rotate(a);
    const gr = g.createLinearGradient(20, -4, 60, -4); gr.addColorStop(0, 'rgba(255,244,208,0.3)'); gr.addColorStop(1, 'rgba(255,244,208,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(20, -5); g.lineTo(60, -10); g.lineTo(60, 1); g.closePath(); g.fill();
    B(g, 0, -8, 14, 6, 1, '#6a7092'); B(g, 13, -10, 7, 8, 1.4, '#7a80a2'); rect(g, 15.4, -8.6, 3.4, 2.6, '#2a3458');
    rect(g, 0, -5, 20, 0.8, '#e8742a');
    for (const wx of [4, 16]) C(g, wx, -1.6, 1.8, '#0a0c18');
    const p = 0.5 + 0.5 * Math.sin(t * 9);
    glowRaw(g, 8, -9.6, 10, 'rgb(255,160,40)', 0.25 + 0.45 * p); B(g, 7, -10.4, 2.4, 1.6, 0.6, p > 0.5 ? '#ffc040' : '#c87a20');
    g.restore();
  });
  // 12-3 Çatı: kapıcı merdivene çıkıp su deposunun kapağını açar, içine bakar
  moment('cati', (g, t) => {
    const ph = t % 12, peek = ph > 5 && ph < 10.5, knock = ph > 1 && ph < 3;
    for (const dx of [0, 4]) lin(g, 318 + dx, 203, 312 + dx, 165, '#8a6a44', 0.9);
    for (let k = 1; k < 7; k++) { const f = k / 7, y = 203 - 38 * f, x = 318 - 6 * f; lin(g, x, y, x + 4, y, '#8a6a44', 0.6); }
    if (peek) lin(g, 311, 167.6, 309, 159.6, '#c8ccd2', 1.6); else B(g, 302, 166.4, 9, 2, 0.8, '#c8ccd2');
    const w = keeper(g, 318, 191, 18, { dir: -1, body: '#6a6458', legs: '#3a3a44', skin: '#d8a888', cap: '#4a4e58', lean: peek ? 0.55 : 0.12, arms: [peek ? 2.0 : knock ? 1.5 + Math.abs(Math.sin(t * 9)) * 0.25 : 0.9, 1.7] });
    if (peek) { const [hx, hy] = w.hands[0]; B(g, hx - 1.8, hy - 1, 3.6, 2, 0.6, '#3a3a44'); }
  });
  // 2-2 Tünel: kumanda kabininde okra ışıkta operatör kolu çeker, kalkıştan önce zil çalar
  moment('tunel', (g, t) => {
    const bx = 141, by = 150, bw = 36, bh = 46, ph = t % 14, pull = ph > 6.5 && ph < 8.5, ring = ph > 8.5 && ph < 11.5;
    glowRaw(g, bx + bw / 2, by + 24, 34, 'rgb(255,176,80)', 0.2);
    B(g, bx, by + 10, bw, bh - 10, 1, '#3a2c22'); rect(g, bx, by + 10, bw, 1.2, '#5a4434');
    P(g, [bx - 3, by + 10, bx + bw + 3, by + 10, bx + bw - 2, by + 3, bx + 2, by + 3], '#2a1e18');
    const wx = bx + 4, wy = by + 15, ww = bw - 8, wh = 18;
    rect(g, wx, wy, ww, wh, '#f0b45a');
    g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip();
    const w = keeper(g, wx + 10, wy + wh + 10, 26, { dir: 1, body: '#3a4660', legs: '#262c3e', skin: '#c89a7a', cap: '#2a2a30', lean: pull ? 0.25 : 0.08, arms: [pull ? 2.0 : 1.15, 0.9] });
    const lvx = wx + ww - 7, lvy = wy + wh - 1, la = pull ? 0.9 : -0.35;
    lin(g, lvx, lvy, lvx + Math.sin(la) * 9, lvy - Math.cos(la) * 9, '#2a2a30', 1.1); C(g, lvx + Math.sin(la) * 9, lvy - Math.cos(la) * 9, 1.1, '#c8402a');
    rect(g, wx, wy + wh - 2.4, ww, 2.4, '#5a4434');
    g.restore();
    rect(g, wx + ww / 2 - 0.4, wy, 0.8, wh, '#2a1e18');
    // zil: kabinin köşesindeki kolda sallanır
    const bxm = bx + bw + 5, a = ring ? Math.sin(t * 16) * 0.55 * (1 - (ph - 8.5) / 3) : 0;
    lin(g, bx + bw - 2, by + 6, bxm, by + 6, '#2a1e18', 1.2);
    g.save(); g.translate(bxm, by + 6); g.rotate(a);
    lin(g, 0, 0, 0, 2, '#2a1e18', 0.8); P(g, [-3.4, 8.4, -2.2, 3, 2.2, 3, 3.4, 8.4], '#c89a3a'); rect(g, -3.6, 8, 7.2, 1, '#8a6a22'); C(g, 0, 10, 0.9, '#6a5020');
    g.restore();
    lightPatch(g, [wx - 2, 196, wx + ww + 2, 196, wx + ww + 9, 204, wx - 9, 204], '#f0b45a', 0.16);
  });

  // 3-3 Mesai Sonu: temizlik görevlisi arabasını iter; geçtiği yerde ışıklar söner, sabaha doğru geri yanar
  moment('mesaiSonu', (g, t) => {
    const x = ((t * 7) % 600) - 40, back = 1 - clamp01((x - 500) / 60), fwd = clamp01((x + 40) / 60);
    g.save(); g.beginPath(); g.rect(0, 0, 512, 214); g.clip();
    const gr = g.createLinearGradient(x - 90, 0, x - 20, 0); gr.addColorStop(0, 'rgba(34,28,54,0.5)'); gr.addColorStop(1, 'rgba(34,28,54,0)');
    g.globalAlpha = back * fwd;
    g.fillStyle = 'rgba(34,28,54,0.5)'; g.fillRect(0, 0, Math.max(0, x - 90), 214);
    g.fillStyle = gr; g.fillRect(Math.max(0, x - 90), 0, 70, 214);
    g.globalAlpha = 1; g.restore();
    const step = Math.sin(t * 5);
    B(g, x + 12, 199, 17, 13, 1.2, '#3a6a8a'); rect(g, x + 12, 199, 17, 2, '#8ab8d0');
    C(g, x + 15, 213, 1.5, '#1a1a24'); C(g, x + 26, 213, 1.5, '#1a1a24'); lin(g, x + 12, 198, x + 12, 192, '#7a808a', 0.8);
    keeper(g, x, 214, 24, { dir: 1, body: '#4a7a6a', legs: '#2a3040', skin: '#c89a7a', cap: '#2a3040', lean: 0.14, step, arms: [1.35, 1.2] });
    glowRaw(g, x + 22, 192, 8, 'rgb(255,214,120)', 0.3); C(g, x + 22, 193, 1.1, '#ffe08a');
  });

  // 5-3 Kontrol Odası (şalter): şalter inince kenardaki gözlem camının ardında teknisyen başparmağını kaldırır
  moment('kontrol', (g, t, lt, G) => {
    const off = G ? G.power && G.power.a === false : (t % 10) > 5, ph = G ? 1 : (t % 10 - 5);
    const lift = off ? ease(ph / 0.8) : 0, x0 = 495, y0 = 57;
    B(g, x0, y0, 16, 48, 1.2, '#1a2236'); rect(g, x0 + 2, y0 + 3, 12, 42, off ? '#6a8aa8' : '#3a4a60');
    g.save(); g.beginPath(); g.rect(x0 + 2, y0 + 3, 12, 42); g.clip();
    rect(g, x0 + 3, y0 + 31, 10, 14, '#d8dde8'); C(g, x0 + 8, y0 + 27, 3.3, '#c89a7a'); rect(g, x0 + 4.6, y0 + 22.8, 6.8, 2.4, '#e8d84a');
    const hx = x0 + 12.5, hy = y0 + 38 - lift * 14;
    lin(g, x0 + 11.5, y0 + 36, hx, hy, '#d8dde8', 2.6); C(g, hx, hy - 0.6, 1.9, '#c89a7a');
    if (lift > 0.6) rect(g, hx - 0.6, hy - 4.6, 1.3, 3.6, '#c89a7a');
    g.restore();
    lightPatch(g, [x0 + 3, y0 + 4, x0 + 8, y0 + 4, x0 + 3, y0 + 30], '#ffffff', 0.18);
    if (off) glowRaw(g, x0 + 8, y0 + 24, 14, 'rgb(150,190,230)', 0.22);
  });

  // 6-3 Karanlık Su: duvardaki seviye cetvelinde pompa çalışınca yeşil lamba yanar
  moment('karanlikSu', (g, t, lt, G) => {
    const on = G ? !!(G.pumps && G.pumps.some((q) => G.t - q.t < 8)) : (t % 12) < 6;
    const x0 = 405, y0 = 126;
    B(g, x0, y0, 12, 72, 1.2, '#2a3a40'); rect(g, x0, y0, 12, 1.2, '#4a5c64');
    for (let k = 0; k < 9; k++) rect(g, x0 + (k % 2 ? 4 : 2), y0 + 14 + k * 6.4, k % 2 ? 6 : 8, 0.8, '#9ab4b4');
    const lv = y0 + 36 + Math.sin(t * 0.7) * 1.2 + (on ? 9 : 0);
    rect(g, x0 + 1, lv, 10, 1.6, on ? '#7cffb0' : '#e8a45a');
    C(g, x0 + 6, y0 + 7, 2.6, '#10181c');
    const col = on ? 'rgb(90,255,150)' : (Math.floor(t * 1.5) % 2 ? 'rgb(255,150,60)' : null);
    if (col) { glowRaw(g, x0 + 6, y0 + 7, on ? 14 : 8, col, on ? 0.55 : 0.4); C(g, x0 + 6, y0 + 7, 1.7, col); }
  });

  // 8-3 Tepe: yelekli iki işçi çalışma sepetinde kule kirişine çıkıp iner; turuncu ışık yanıp söner
  moment('kopruTepe', (g, t) => {
    const x0 = 106, y = 62 + (0.5 + 0.5 * Math.sin(t * 0.32)) * 62, w = 30;
    for (const rx of [x0 + 3, x0 + w - 3]) lin(g, rx, 38, rx, y, 'rgba(210,214,230,0.75)', 0.5);
    lin(g, x0 + 3, y, x0 + w / 2, y - 8, 'rgba(210,214,230,0.6)', 0.4); lin(g, x0 + w - 3, y, x0 + w / 2, y - 8, 'rgba(210,214,230,0.6)', 0.4);
    const ham = Math.max(0, Math.sin(t * 3.2));
    keeper(g, x0 + 9, y + 11, 15, { dir: 1, body: '#e8742a', legs: '#2a3450', skin: '#c89a7a', cap: '#f4f4f0', arms: [1.5 + ham * 0.6, 0.5] });
    keeper(g, x0 + w - 8, y + 11, 15, { dir: -1, body: '#e8742a', legs: '#2a3450', skin: '#c89a7a', cap: '#f4f4f0', lean: 0.15, arms: [1.0, 0.6] });
    B(g, x0, y + 3, w, 9, 1, '#8a909c'); rect(g, x0, y + 3, w, 1, '#c8ccd6');
    for (let k = 1; k < 6; k++) rect(g, x0 + k * 5 - 0.3, y + 4, 0.6, 7, '#5a606c');
    const p = 0.5 + 0.5 * Math.sin(t * 7);
    glowRaw(g, x0 + w / 2, y - 9, 9, 'rgb(255,150,40)', 0.2 + 0.45 * p); C(g, x0 + w / 2, y - 8.6, 1.4, p > 0.5 ? '#ffc040' : '#b8741c');
  });

  // 7-3 Tepe: eskiden titreyen sokak lambası sabit yanıyor; değiştiren yok, dayalı merdiven ve alet çantası kalmış
  moment('tepe', (g, t) => {
    const lx = 140;
    for (const dx of [0, 5]) lin(g, lx + 6 + dx, 214, lx + 2 + dx, 178, '#6a5a44', 0.9);
    for (let k = 1; k < 6; k++) { const f = k / 6, y = 214 - 36 * f, x = lx + 6 - 4 * f; lin(g, x, y, x + 5, y, '#6a5a44', 0.6); }
    B(g, lx - 12, 210, 9, 4.4, 0.8, '#7a2a24'); rect(g, lx - 12, 211.4, 9, 0.8, '#c8a44a'); lin(g, lx - 9, 210, lx - 5, 210, '#2a2a30', 0.8);
    const a = t * 2.4;
    glowRaw(g, lx, 171, 16, 'rgb(255,214,140)', 0.22);
    C(g, lx + Math.cos(a) * 7, 168 + Math.sin(a * 1.3) * 5, 0.5, 'rgba(255,240,210,0.85)');
  });

  // 10-3 Kadosan: şafakta vardiya değişimi; gece dükkânlarının kepengi iner, sabahçılarınki kalkar
  moment('kadosan', (g, t) => {
    const u = t % 40, k = ease((u - 6) / 6) * (u < 24 ? 1 : 0) + ease(1 - (u - 24) / 6) * (u >= 24 ? 1 : 0);
    [[14, 1], [142, 0], [270, 0], [398, 1]].forEach(([x0, night]) => {
      const c = night ? k : 1 - k, yb = 150 + c * 64;
      g.save(); g.beginPath(); g.rect(x0, 132, 96, 82); g.clip();
      rect(g, x0, 132, 96, yb - 132, '#b4b8c0');
      g.fillStyle = 'rgba(70,76,92,0.55)'; for (let y = 134; y < yb; y += 4) g.fillRect(x0, y, 96, 1);
      rect(g, x0 - 1, yb - 2.6, 98, 3, '#6a7080');
      g.restore();
      if (c > 0.05 && c < 0.95) C(g, x0 + 48, yb + 1, 1.2, '#2a2e38');
    });
  });

  // 11-2 Asansör: Çamlıca Kulesi'nin servis kapısı açılır, görevli tutanakla çıkıp bir şey yazar, geri girer
  moment('asansor', (g, t) => {
    const ph = t % 24, open = ease(ph / 3) * (ph < 16 ? 1 : 0) + ease(1 - (ph - 16) / 3) * (ph >= 16 ? 1 : 0);
    const out = ph < 3 || ph > 19 ? 0 : ph < 7 ? ease((ph - 3) / 4) : ph < 12 ? 1 : ease(1 - (ph - 12) / 4);
    const dx = 60, dy = 176, dw = 24, dh = 46;
    B(g, dx - 2, dy - 2, dw + 4, dh + 2, 1, '#10182a');
    if (open > 0.02) { rect(g, dx, dy, dw, dh, '#f4c878'); glowRaw(g, dx + dw / 2, dy + dh - 8, 26, 'rgb(255,200,110)', 0.2 * open); lightPatch(g, [dx, 222, dx + dw, 222, dx + dw + 22, 230, dx - 4, 230], '#f4c878', 0.2 * open); }
    if (open > 0.05) {
      const px = dx + 4 + out * 24, a = ph > 7.5 && ph < 11.5 ? Math.sin(t * 6) * 0.15 : 0;
      keeper(g, px, 222, 22, { dir: 1, body: '#e8e8e0', legs: '#3a4258', skin: '#c89a7a', cap: '#f0d83a', arms: [1.3 + a, 0.7] });
      B(g, px + 6, 207, 4.4, 5.4, 0.5, '#6a4a2a');
    }
    const lw = dw * (1 - open * 0.82);
    rect(g, dx, dy, lw, dh, '#2a3248'); rect(g, dx + lw - 2.4, dy + 22, 1.4, 4, '#8a94a8'); rect(g, dx, dy, lw, 1.2, '#4a5470');
    C(g, dx + dw / 2, dy - 5, 1, open > 0.1 ? '#7cff9a' : '#ff5a4a');
  });

  // 12-1 Çarşı (şafak): fırının camında fırıncı tepsiyi sürer, sıcak ışık kaldırıma düşer
  moment('umraniyeSafak', (g, t) => {
    const T = (t % 18) / 18, s = T < 0.5 ? T * 2 : 2 - T * 2, tx = 150 + ease(s) * 56, bx = tx + (T < 0.5 ? -8 : 28);
    lightPatch(g, [142, 214, 230, 214, 240, 224, 132, 224], '#ffd28a', 0.16);
    g.save(); g.beginPath(); g.rect(142, 185, 88, 12); g.clip();
    rect(g, 142, 185, 88, 12, 'rgba(255,214,150,0.5)');
    rect(g, bx - 5, 192, 10, 7, '#f4ecdc'); C(g, bx, 189.4, 3, '#c8906a'); rect(g, bx - 3.4, 185.4, 6.8, 2.6, '#ffffff');
    g.restore();
    B(g, tx - 1, 195.6, 22, 2, 0.6, '#8a8f98'); for (let k = 0; k < 3; k++) E(g, tx + 3 + k * 7, 194.4, 3, 1.6, '#d89a4a');
  });
  // 13-1 Kampüs: dron teknisyeni tabletinden dronu kaldırır: pistten yükselir, havada bekler, iner. Saçağın altında
  // öğle arasındaki iki mühendis dizüstüne eğilmiş
  moment('kampus', (g, t) => {
    const ph = t % 14, up = ph < 2 ? 0 : ph < 4.5 ? ease((ph - 2) / 2.5) : ph < 9 ? 1 : ph < 11.5 ? 1 - ease((ph - 9) / 2.5) : 0;
    const dy = 208 - up * 52 + (up > 0.98 ? Math.sin(t * 2.6) * 1.6 : 0), dx = 372 + (up > 0.98 ? Math.sin(t * 1.3) * 5 : 0), spin = up > 0 || (ph > 1.2 && ph < 12.2);
    if (up > 0.02) { g.fillStyle = `rgba(230,240,250,${0.18 * (1 - up * 0.6)})`; g.beginPath(); g.ellipse(372, 211.2, 10 + up * 8, 2, 0, 0, TAU); g.fill(); }
    lin(g, dx - 9, dy - 1, dx + 9, dy - 1, '#2a2e36', 1);
    for (const px of [dx - 9, dx + 9]) { const w = spin ? 4.4 + Math.abs(Math.sin(t * 40 + px)) * 1.4 : 4; E(g, px, dy - 2.4, w, 0.9, spin ? 'rgba(40,46,56,0.5)' : '#2a2e36'); }
    B(g, dx - 4.4, dy - 2.4, 8.8, 4, 1.6, '#f2f4f8'); C(g, dx, dy + 2, 1, '#2a2e36');
    if (Math.floor(t * 3) % 2) C(g, dx + 3, dy - 1, 0.6, '#ff4a3a');
    const w = keeper(g, 344, 214, 22, { dir: 1, body: '#2a8fd6', legs: '#2e3648', skin: '#c89a7a', arms: [1.2, 1.0] });
    const [hx, hy] = w.hands[0]; B(g, hx - 1, hy - 4, 5, 6.4, 0.8, '#1a1e28'); rect(g, hx - 0.2, hy - 3.2, 3.4, 4.6, 'rgba(140,210,255,0.85)');
    // bankta iki mühendis: biri ekranı gösterir
    const a = Math.floor(t / 3) % 3 === 0 ? 1.5 + Math.sin(t * 4) * 0.15 : 0.9;
    keeper(g, 424, 214, 18, { dir: 1, sit: true, body: '#5a4a8a', legs: '#2a2e3e', skin: '#d8a888', lean: 0.32, arms: [0.95, 0.75] });
    keeper(g, 444, 214, 18, { dir: -1, sit: true, body: '#3a8a6a', legs: '#2a2e3e', skin: '#b88a6a', lean: 0.2, arms: [a, 0.6] });
    B(g, 428, 198, 10, 1.4, 0.4, '#8a94a4'); P(g, [429, 198, 437, 198, 438.4, 192, 430.4, 192], '#3a4250');
    glowRaw(g, 434, 195, 8, 'rgb(160,220,255)', 0.35);
  });
  // 13-2 Derleme Hattı: nöbetçi mühendis telefonu kulağında, makinelerin arasında bir o yana bir bu yana yürür
  moment('derleme', (g, t) => {
    const T = (t % 18) / 18, s = T < 0.5 ? T * 2 : 2 - T * 2, x = 64 + ease(s) * 150, d = T < 0.5 ? 1 : -1;
    const walking = Math.abs(Math.cos(T * TAU)) < 0.97, st = walking ? Math.sin(t * 7) : 0;
    const w = keeper(g, x, 214, 24, { dir: d, body: '#4a5a7a', legs: '#262c3a', skin: '#c89a7a', step: st, arms: [2.75, 0.25 + st * 0.2] });
    const [hx, hy] = w.hands[0]; B(g, hx - 1.2, hy - 3, 2.4, 4.4, 0.6, '#1a1e28');
    if (Math.floor(t * 2) % 2) glowRaw(g, hx, hy - 1, 4, 'rgb(140,210,255)', 0.4);
  });
  // 13-3 Test Laboratuvarı: titreşim masasının tablası titrer; beyaz önlüklü teknisyen elindeki çizelgeye yazar
  moment('testlab', (g, t) => {
    const on = (t % 10) < 6.5, j = on ? Math.sin(t * 47) * 0.7 : 0;
    rect(g, 236 + j, 194, 38, 4, '#6a7280'); B(g, 246 + j, 184, 18, 10, 1, '#2a8a4a'); for (let k = 0; k < 3; k++) rect(g, 249 + j + k * 5, 186, 3, 3, '#1a1a1e');
    if (on) { g.strokeStyle = 'rgba(90,100,116,0.6)'; g.lineWidth = 0.5; for (const ex of [232, 280]) { g.beginPath(); g.moveTo(ex, 186); g.lineTo(ex + (ex < 250 ? -2 : 2), 189); g.lineTo(ex, 192); g.stroke(); } }
    const wr = Math.sin(t * 5) * 0.12;
    const w = keeper(g, 292, 214, 24, { dir: -1, body: '#f4f6f8', legs: '#3a4258', skin: '#d8a888', arms: [1.25 + wr, 1.05] });
    const [hx, hy] = w.hands[1]; B(g, hx - 4, hy - 3, 6, 7.4, 0.6, '#c89a5a'); rect(g, hx - 3.4, hy - 2, 4.8, 5.6, '#ffffff');
  });
  // 14-1 Apron: ışıklı çubuklarıyla yer görevlisi; uzakta arada bir bir uçak kalkar, ışıkları yanıp söner
  moment('apron', (g, t) => {
    const T = t % 22, k = clamp01((T - 4) / 9);
    if (T > 4 && T < 13) {
      const x = 120 + k * 360, y = 150 - k * k * 110, s = 0.22 + k * 0.1;
      g.save(); g.translate(x, y); g.rotate(-0.16 - k * 0.1); g.scale(s, s);
      P(g, [-60, -16, 40, -16, 60, -6, 40, 0, -50, 0, -66, -14], 'rgba(60,40,70,0.85)'); P(g, [-56, -16, -44, -16, -58, -44, -70, -44], 'rgba(60,40,70,0.85)');
      g.restore();
      if (Math.floor(t * 2.5) % 2) C(g, x - 15 * s * 4, y - 6, 1.4, '#ff4a3a');
      C(g, x + 10, y - 2, 1.2, '#fff6c8');
    }
    const a = Math.sin(t * 2.6), w = keeper(g, 228, 214, 22, { dir: -1, body: '#ff7a2a', legs: '#2e3648', skin: '#c89a7a', cap: '#f4f4f0', arms: [2.6 + a * 0.5, 2.6 - a * 0.5] });
    for (const [hx, hy] of w.hands) { const ex = hx - 2, ey = hy - 7; lin(g, hx, hy, ex, ey, '#ff8a2a', 1.6); glowRaw(g, ex, ey, 6, 'rgb(255,150,60)', 0.5); }
  });
  // 14-2 Bagaj Sıralama: kayıp eşya görevlisi listeden etiketleri okur; üstteki bantta valizler akar
  moment('bagaj', (g, t) => {
    for (let k = 0; k < 4; k++) { const x = ((t * 22 + k * 128) % (W + 40)) - 20; B(g, x, 84, 14, 12, 2, ['#d8423a', '#2a6fd0', '#f4c531', '#3aa86a'][k]); }
    const look = Math.sin(t * 0.7) > 0;
    const w = keeper(g, 452, 214, 22, { dir: -1, body: '#2a6fd0', legs: '#262c3a', skin: '#c89a7a', arms: [look ? 1.6 : 1.1, 0.9] });
    const [hx, hy] = w.hands[0]; B(g, hx - 6, hy - 4, 7, 9, 0.6, '#f4f4f0'); for (let k = 0; k < 3; k++) rect(g, hx - 5, hy - 2 + k * 2.4, 5, 0.6, '#5a6272');
  });
  // 14-3 Güvenlik: görevli el dedektörüyle yolcuyu arar; tepsiler röntgene girer
  moment('guvenlik', (g, t) => {
    for (let k = 0; k < 3; k++) { const x = 160 + ((t * 9 + k * 30) % 90); if (x < 192 || x > 230) B(g, x, 192, 14, 6, 1.4, '#8a94a8'); }
    keeper(g, 360, 214, 24, { dir: -1, body: '#8a5ad8', legs: '#2a2e3e', skin: '#d8a888', arms: [1.4, 1.4] });
    const sw = Math.sin(t * 3) * 0.5, w = keeper(g, 376, 214, 25, { dir: -1, body: '#2a3a5a', legs: '#1e2638', skin: '#c89a7a', cap: '#2a3a5a', arms: [1.2 + sw, 0.3] });
    const [hx, hy] = w.hands[0]; lin(g, hx, hy, hx - 6, hy - 2, '#2a2e36', 2.2); C(g, hx - 7, hy - 2.4, 2.2, '#2a2e36');
    if (Math.floor(t * 3) % 3 === 0) glowRaw(g, hx - 7, hy - 2.4, 6, 'rgb(255,80,60)', 0.5);
  });
})(window);
