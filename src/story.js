// Bug Avcısı: İstanbul — yazısız hikâye sahneleri.
// Kahraman Ümraniye'de, mahalle fırınının üstünde oturan genç bir yazılımcıdır. Bütün geceyi bir deploy ile geçirmiş,
// şafakta başı ekranda çıkar. Her dünyanın sonunda başını biraz daha kaldırır ve şehri çalışır tutanlardan birini görür;
// sonunda kendi binasının çatısında deploy yeşile döner, laptopu kapatır; aşağı iner, fırından ekmek alır ve binasının
// basamağında oturup sokağının çalışmasını seyreder.
// Sahnelerde tek kelime yoktur: hikâyeyi ışık, kompozisyon, hareket ve ses anlatır.
// Işık dili Edward Hopper'dan esinlidir (tablolar kopyalanmaz): sert güneş ve gölge, düz renk alanları,
// cam arkasında tek başına insanlar, boş sokaklar.
(function (root) {
  'use strict';
  const A = root.BA_ART, SC = root.BA_SCENE, K = SC.kit;
  const VW = 256, VH = 240, TAU = Math.PI * 2;
  const cache = A.cache();
  function layer(key, w, h, fn) { let c = cache.get(key); if (!c) { c = A.mk(w, h, fn); cache.set(key, c); } return c; }
  function img(g, c, x, y) { g.drawImage(c, x, y, c.lw, c.lh); }
  // sahnenin ayı: bugünün tarihinde, sahnenin saatinde İstanbul'dan görünen ay (görünmüyorsa çizilmez)
  const dayKey = () => { const M = root.BA_MOON; if (!M) return ''; const d = M.istanbulDate(); return `:${d.y}-${d.m}-${d.d}`; };
  function moonIn(b, slot, x, horizonY, topY, r, dayOffset) {
    const M = root.BA_MOON, mo = M && M.forScene(slot, new Date(), dayOffset);
    if (mo) SC.drawMoon(b, x, M.skyY(mo.altitudeDeg, horizonY, topY), r, mo, true);
  }
  const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  const ease = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
  const seg = (t, a, b) => ease((t - a) / (b - a));
  const lerp = (a, b, k) => a + (b - a) * k;
  function rect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function grad(g, x0, y0, x1, y1, stops) { return A.grad(g, x0, y0, x1, y1, stops); }
  function glow(g, x, y, r, col, a) {
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col.replace('A', String(a))); gr.addColorStop(1, col.replace('A', '0'));
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // ---------------- Hopper dili: palet, sert ışık, sade gece ----------------
  // Hopper'da ışık havada görünmez: duvara ve yere düşen, keskin kenarlı, düz renkli açık lekelerdir.
  // Renkler soluk yeşil, okra, koyu bordo, petrol mavisi; gece lacivert değil, koyu petrol-yeşildir.
  const HOP = {
    petrol: '#1e4650', petrolD: '#132e36', petrolL: '#2f6470',   // gece göğü, gölgeli duvar
    sage: '#8a9c80', sageD: '#5c6e58', sageL: '#b4c0a2',         // soluk yeşil duvar, iç mekân
    ochre: '#c89a48', ochreL: '#e8c27a', ochreD: '#9a7034',      // lamba ve güneş ışığı, sıcak duvar
    bordo: '#6a2a2c', bordoD: '#4a1c20',                          // koyu kırmızı: perde, vagon, cephe
    cream: '#efe0bc', creamD: '#d8c49a',                          // güneşli duvar
    ink: '#16201f',                                               // en koyu gölge (siyah değil)
  };
  const HOP_LINE = 'rgba(30,26,40,0.5)', HOP_LW = 0.35;   // hikâyede ince ve yumuşak dış çizgi
  // Keskin kenarlı ışık lekesi (pencereden düşen güneş ya da lamba ışığı): düz renk, kenarı yumuşatılmaz.
  // pts: [x0, y0, x1, y1, ...] çokgen; a: opaklık (0-1)
  function lightPatch(g, pts, col, a) {
    g.save(); g.globalAlpha *= a === undefined ? 1 : a;
    g.fillStyle = col; g.beginPath(); g.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
    g.closePath(); g.fill(); g.restore();
  }
  // Pencereden giren ışık: pencere (wx, wy, ww, wh) ışığı (dx, dy) yönünde kaydırarak duvar/yerde bir paralelkenar bırakır
  function windowLight(g, wx, wy, ww, wh, dx, dy, col, a) {
    lightPatch(g, [wx + dx, wy + dy, wx + ww + dx, wy + dy, wx + ww + dx * 1.15, wy + wh + dy * 1.15, wx + dx * 1.15, wy + wh + dy * 1.15], col, a);
  }
  // Sade Hopper gecesi: koyu petrolden ufukta biraz daha açık petrole; yıldız yok ya da çok az
  function hopperNight(g, w, h, horizonCol) {
    g.fillStyle = grad(g, 0, 0, 0, h, [[0, HOP.petrolD], [0.7, HOP.petrol], [1, horizonCol || HOP.petrolL]]);
    g.fillRect(0, 0, w, h);
  }

  // ---------------- insanlar ----------------
  // Yan görünüş, sağa bakar (dir -1 sola). h: ayaktaki boy. Kahraman: turkuaz kapüşonlu, gözlüklü.
  const HERO = { shirt: '#1fae9a', shirtD: '#14806f', pants: '#3d5a92', hair: '#4a2a1a', skin: '#f6c39c', glasses: true };
  function figure(g, x, by, h, o) {
    o = Object.assign({ pose: 'stand', dir: 1, skin: '#e8b896', shirt: '#5a6a8a', pants: '#2e3446', hair: '#3a2a20', phase: 0 }, o);
    const u = h / 100, shirtD = o.shirtD || A.shade(o.shirt, -0.25);
    g.save(); g.translate(x, by); g.scale(o.dir, 1);
    let hip = [0, -47 * u], sh = [0, -80 * u], head = [2 * u, -90 * u];
    let legs, arms;
    const L = (a, len) => [Math.sin(a) * len, Math.cos(a) * len];
    switch (o.pose) {
      case 'walk': {
        const a = Math.sin(o.phase * TAU) * 0.42;
        const f1 = L(a, 46 * u), f2 = L(-a, 46 * u);
        legs = [[hip, [f2[0], hip[1] + f2[1]], 'back'], [hip, [f1[0], hip[1] + f1[1]], 'front']];
        const b1 = L(-a * 0.9, 30 * u), b2 = L(a * 0.9, 30 * u);
        arms = [[[0, sh[1] + 3 * u], [b2[0], sh[1] + 3 * u + b2[1]], 'back'], [[0, sh[1] + 3 * u], [b1[0], sh[1] + 3 * u + b1[1]], 'front']];
        const bob = Math.abs(Math.sin(o.phase * TAU)) * -1.5 * u;
        hip = [hip[0], hip[1] + bob]; sh = [sh[0], sh[1] + bob]; head = [head[0], head[1] + bob];
        break;
      }
      case 'sit': case 'desk': {
        hip = [0, -27 * u]; sh = [3 * u, -60 * u]; head = [6 * u, -70 * u];
        legs = [[hip, [17 * u, -27 * u], 'back', [18 * u, 0]], [hip, [19 * u, -26 * u], 'front', [20 * u, 0]]];
        const hx = o.pose === 'desk' ? 24 * u : 16 * u, hy = o.pose === 'desk' ? -42 * u : -32 * u;
        arms = [[[3 * u, sh[1] + 3 * u], [hx - 2 * u, hy], 'back'], [[3 * u, sh[1] + 3 * u], [hx, hy + u], 'front']];
        if (o.typing) { const k = Math.sin(o.phase * TAU * 3) * u; arms[1][1] = [hx, hy + k]; }
        break;
      }
      case 'lean': {
        sh = [12 * u, -76 * u]; head = [18 * u, -84 * u];
        legs = [[hip, [-3 * u, 0], 'back'], [hip, [4 * u, 0], 'front']];
        arms = [[[12 * u, -73 * u], [24 * u, -50 * u], 'back'], [[12 * u, -73 * u], [26 * u, -51 * u], 'front']];
        break;
      }
      case 'kneel': {
        hip = [0, -24 * u]; sh = [9 * u, -55 * u]; head = [14 * u, -64 * u];
        legs = [[hip, [-4 * u, -2 * u], 'back', [-20 * u, 0]], [hip, [14 * u, -22 * u], 'front', [15 * u, 0]]];
        arms = [[[9 * u, -52 * u], [20 * u, -36 * u], 'back'], [[9 * u, -52 * u], [26 * u, -8 * u], 'front']];
        break;
      }
      case 'back': {
        legs = [[[-3 * u, hip[1]], [-4 * u, 0], 'back'], [[3 * u, hip[1]], [4 * u, 0], 'front']];
        arms = [[[-7 * u, sh[1] + 3 * u], [-9 * u, sh[1] + 32 * u], 'back'], [[7 * u, sh[1] + 3 * u], [9 * u, sh[1] + 32 * u], 'front']];
        head = [0, -90 * u];
        break;
      }
      default: {
        legs = [[hip, [-3 * u, 0], 'back'], [hip, [4 * u, 0], 'front']];
        arms = [[[0, sh[1] + 3 * u], [-2 * u, sh[1] + 32 * u], 'back'], [[0, sh[1] + 3 * u], [3 * u, sh[1] + 32 * u], 'front']];
        if (o.hold) arms[1][1] = [11 * u, sh[1] + 22 * u];
      }
    }
    if (o.reach) arms[1][1] = [o.reach[0] * u, o.reach[1] * u];
    if (o.wave) arms[1][1] = [sh[0] + 8 * u + Math.sin(o.phase * TAU * 2) * 2 * u, sh[1] - 26 * u];
    if (o.look === 'down') head = [head[0] + 2.5 * u, head[1] + 3 * u];   // baş eğik: ekrana bakar
    const lw = Math.max(1.2, 7 * u), aw = Math.max(1, 5 * u);
    const leg = (l, col) => {
      if (l[3]) { A.limb(g, l[0][0], l[0][1], l[1][0], l[1][1], lw, col); A.limb(g, l[1][0], l[1][1], l[3][0], l[3][1], lw, col); A.box(g, l[3][0] - 2 * u, l[3][1] - 3 * u, 9 * u, 3.5 * u, 1.4 * u, '#2a2630', null); }
      else { A.limb(g, l[0][0], l[0][1], l[1][0], l[1][1], lw, col); A.box(g, l[1][0] - 2.5 * u, l[1][1] - 3.4 * u, 9 * u, 3.6 * u, 1.4 * u, '#2a2630', null); }
    };
    const arm = (a, col) => { A.limb(g, a[0][0], a[0][1], a[1][0], a[1][1], aw, col); A.circle(g, a[1][0], a[1][1], aw * 0.55, o.skin, null); };
    leg(legs[0], A.shade(o.pants, -0.2));
    arm(arms[0], shirtD);
    if (o.bag) A.box(g, (o.pose === 'back' ? -8 : -12) * u, sh[1] + 2 * u, 9 * u, 22 * u, 3 * u, '#3a3440');
    // gövde
    g.save(); g.translate(sh[0], sh[1]); g.rotate(Math.atan2(hip[0] - sh[0], hip[1] - sh[1]) * -1);
    const tl = Math.hypot(hip[0] - sh[0], hip[1] - sh[1]);
    A.box(g, -7.5 * u, -2 * u, 15 * u, tl + 5 * u, 4.5 * u, o.shirt);
    g.restore();
    leg(legs[1], o.pants);
    // baş
    const hr = 8 * u;
    A.circle(g, head[0], head[1], hr, o.skin);
    g.save(); g.beginPath(); g.arc(head[0], head[1], hr, 0, TAU); g.clip();
    g.fillStyle = o.hair;
    if (o.pose === 'back' || o.away) g.fillRect(head[0] - hr, head[1] - hr, hr * 2, hr * 2);   // sırttan: baş baştan başa saç
    else { g.beginPath(); g.ellipse(head[0] - hr * 0.35, head[1] - hr * 0.45, hr * 1.05, hr * 0.8, -0.2, 0, TAU); g.fill(); }
    g.restore();
    A.circle(g, head[0], head[1], hr, null);
    if (o.pose === 'back' || o.away) {   // sırttan: iki yanda kulak, altta dar bir ense (yüz gibi okunmasın)
      for (const sd of [-1, 1]) A.ellipse(g, head[0] + sd * hr * 0.98, head[1] + hr * 0.1, hr * 0.2, hr * 0.32, o.skin, null);
      if (o.pose === 'back') A.box(g, head[0] - hr * 0.32, head[1] + hr * 0.8, hr * 0.64, hr * 0.55, hr * 0.15, A.shade(o.skin, -0.12), null);
    }
    if (o.glasses && o.pose !== 'back' && !o.away) {
      const gy = o.look === 'up' ? head[1] - hr * 0.35 : o.look === 'down' ? head[1] + hr * 0.4 : head[1] + hr * 0.05;
      A.circle(g, head[0] + hr * 0.62, gy, hr * 0.32, 'rgba(210,236,255,0.5)', A.K, Math.max(0.5, 0.9 * u));
    }
    arm(arms[1], o.shirt);
    g.restore();
  }
  function hero(g, x, by, h, o) { figure(g, x, by, h, Object.assign({}, HERO, o)); }

  // ---------------- iki ışık: ekranın soğuk mavisi, şehrin okrası ----------------
  // ekranın yüzdeki ışığı (1 = yalnız ekran, 0 = yalnız şehir); dünya dünya azalır
  // (dünya sırasıyla; Eyüp'te sıfır, köprüdeki otobüste kısa bir dönüş: laptopu yeniden açar ama erken kapatır)
  const SCREEN = { giris: 1, ara1: .9, ara4: .8, ara8: .7, ara2: .55, atasehir: .5, ara5: .35, eyup: 0,
                   ara7: .2, sile: .12, sanayi: .08, eve: .04, son: 0 };
  const SCREEN_COL = '#bfe8ff';
  // yüzde küçük mavi ışık + elde (ya da dizde) ekranın küçük dikdörtgeni; k ile ölçeklenir (0: hiç çizilmez).
  // x, by, h: figürle aynı; o.dir (1 sağa), o.pose ('stand' | 'sit' | 'desk' | 'walk'), o.look ('down' baş eğik)
  function screenGlow(g, x, by, h, k, o) {
    if (!(k > 0)) return;
    o = o || {};
    const u = h / 100, d = o.dir || 1, seat = o.pose === 'sit' || o.pose === 'desk', dn = o.look === 'down';
    const hx = x + d * ((seat ? 6 : 2) + (dn ? 2.5 : 0)) * u, hy = by + ((seat ? -70 : -90) + (dn ? 3 : 0)) * u;
    const sx = x + d * (seat ? 20 : 12) * u, sy = by + (seat ? -40 : -60) * u;
    const a = 0.2 + 0.6 * clamp01(k);
    glow(g, hx + d * 6 * u, hy + 3 * u, 16 * u, 'rgba(191,232,255,A)', 0.6 * a);
    g.save(); g.globalAlpha *= 0.85 * a; g.fillStyle = SCREEN_COL;
    g.beginPath(); g.ellipse(hx + d * 1.5 * u, hy + 2 * u, 5.6 * u, 5.4 * u, 0, -Math.PI / 2, Math.PI / 2, d < 0); g.fill();   // yüzün ekrana dönük yarısı
    g.globalAlpha = Math.min(1, a * 1.6); g.fillRect(sx - 1, sy - 1, 2, 2);            // ekran
    g.restore();
  }

  // ---------------- ortak parçalar ----------------
  // Ümraniye apartmanı: balkonlu, çanak antenli; düz renkli cephe, camlar karanlık, bazısında yarı inik perde
  // (sokakta yanan tek pencere kahramanın odasıdır)
  function apartment(g, x, by, w, h, col, seed) {
    const r = A.rng(seed);
    rect(g, x, by - h, w, h, col);
    rect(g, x - 2, by - h - 3, w + 4, 3, A.shade(col, -0.3));
    const fl = Math.floor((h - 8) / 22);
    for (let f = 0; f < fl; f++) {
      const y = by - h + 8 + f * 22;
      for (let k = 0; k < Math.floor(w / 18); k++) {
        const wx = x + 5 + k * 18, bl = r();
        rect(g, wx, y, 9, 11, '#2c3c3e');
        if (bl < 0.5) rect(g, wx, y, 9, 2 + bl * 14, bl < 0.25 ? HOP.creamD : HOP.sageL);
        rect(g, wx - 1, y + 11, 11, 1, A.shade(col, 0.12));
      }
      if (r() < 0.6) { rect(g, x + 3, y + 12, w - 6, 1.6, A.shade(col, -0.35)); for (let k = x + 4; k < x + w - 4; k += 3) rect(g, k, y + 12, 0.7, -4, A.shade(col, -0.35)); rect(g, x + 3, y + 13.6, w - 6, 2.4, 'rgba(19,46,54,0.22)'); }
      if (r() < 0.35) A.ellipse(g, x + w - 8, y + 5, 3, 3.4, '#d8d4c4', null, 0, -0.5);
    }
  }
  function wires(g, w, y0, col) {
    g.strokeStyle = col; g.lineWidth = 0.4;
    for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-10, y0 + k * 4); g.quadraticCurveTo(w / 2, y0 + 16 + k * 5, w + 10, y0 + 2 + k * 4); g.stroke(); }
  }
  // mahalle fırınının tabelası (yazısız): koyu zeminde tek bir somun silueti, üç çizik
  function bakerySign(g, x, y, w, h) {
    A.box(g, x, y, w, h, 1.5, '#2a2430');
    const cx = x + w / 2, cy = y + h / 2 + 0.5;
    A.ellipse(g, cx, cy, 9, 3.6, '#d8a860', null);
    for (const dx of [-4, 0, 4]) A.lin(g, cx + dx - 1.2, cy + 1.6, cx + dx + 1.2, cy - 1.6, '#8a5a2c', 0.7);
  }
  // fırının rafları: arka duvarda üç raf, üstlerinde somun siluetleri (r: dolu raf olasılığı için rng)
  function bakeryShelves(g, x, y, w, col, loaf, seed) {
    const r = A.rng(seed);
    for (let k = 0; k < 3; k++) {
      const sy = y + k * 8;
      rect(g, x, sy, w, 1, col);
      for (let lx = x + 2; lx < x + w - 4; lx += 5.5) if (r() < 0.85) A.ellipse(g, lx + 2, sy - 1.6, 2.4, 1.5, loaf, null);
    }
  }
  function birds(g, t, y, n, col, speed) {
    for (let i = 0; i < n; i++) {
      const x = ((t * (speed || 14) + i * 37) % 340) - 40, yy = y + i * 7 + Math.sin(t * 2 + i) * 2;
      SC.seagull(g, x, yy, 0.5, col, 0.6 + Math.sin(t * 9 + i * 2) * 0.5);
    }
  }

  // ---------------- sahneler ----------------
  const SCENES = {};

  // Kahramanın sokağı (Ümraniye): apartmanlar, Çamlıca tepesi ve kulesi, kahramanın binası (altta mahalle fırını,
  // üstte oda), binanın yanında mahallenin erik ağacı. Giriş şafakta, son sabah aynı yerde geçer.
  // mode: 'safak' (alçak güneş: cephelerin üstü aydınlık, sokak gölgede) ya da 'sabah' (güneş yüksek, gölge yalnız dipte)
  // Gök düz ve sakin; ışık havada değil, cephede ve yolda keskin kenarlı açık lekeler olarak görünür.
  function homeBase(b, mode) {
    const am = mode === 'sabah';
    b.fillStyle = am ? grad(b, 0, 0, 0, 175, [[0, '#8fb2b4'], [1, '#e0dec4']]) : grad(b, 0, 0, 0, 175, [[0, '#71908c'], [0.55, '#b8bc9c'], [1, '#e6cf98']]);
    b.fillRect(0, 0, 320, 240);
    // Çamlıca tepesi ve kulesi (Ümraniye'nin hemen yanı), yamaçta fıstık çamları
    SC.pen(null);
    const hill = am ? '#98a690' : '#7c8a72';
    b.fillStyle = hill; b.beginPath(); b.moveTo(120, 175); b.quadraticCurveTo(230, 112, 320, 128); b.lineTo(320, 175); b.closePath(); b.fill();
    for (const [px, py, s] of [[176, 150, 0.42], [204, 138, 0.5], [292, 128, 0.46], [312, 130, 0.4]]) K.fistikCami(b, px, py, s, { crown: A.shade(hill, -0.12), crownL: A.shade(hill, -0.05), bark: A.shade(hill, -0.12) });
    K.camlicaTower(b, 248, 128, 0.62, am ? { wall: '#d6d2c0', wallD: '#b8b6a4', glass: '#98b0aa', band: '#e4e0cc' } : { wall: '#9c9e88', wallD: '#888c78', glass: '#8c9c8e', band: '#b0b098' });
    // apartmanlar: krem, soluk yeşil, koyu bordo tuğla, okra
    apartment(b, -6, 205, 60, 104, '#d8c8a0', 3);
    apartment(b, 56, 205, 52, 86, '#a8ae8a', 5);
    apartment(b, 110, 205, 40, 120, '#8e4c40', 7);
    apartment(b, 262, 205, 64, 96, '#c6aa70', 11);
    // kahramanın binası: altta fırın, üstte oda
    rect(b, 152, 82, 108, 123, '#d6c08e');
    rect(b, 150, 79, 112, 4, '#8a7058');
    for (const [wx, wy, bl] of [[164, 92, 6], [186, 92, 0], [230, 92, 9], [164, 118, 0], [230, 118, 4]]) { rect(b, wx, wy, 12, 15, '#2c3c3e'); if (bl) rect(b, wx, wy, 12, bl, HOP.creamD); rect(b, wx - 1, wy + 15, 14, 1.2, '#e6d4a6'); }
    rect(b, 158, 136, 98, 2, '#8a7058');
    bakerySign(b, 166, 147, 54, 12);
    // mahalle fırını: şafakta kepenk yarı açık, içerisi fırının okra ışığıyla dolu (sokağın gölgesi içeri girmez);
    // sabah kepenk tamamen kalkık, vitrin camında gök
    const bakery = () => {
      rect(b, 162, 160, 64, 45, am ? '#c4a066' : HOP.ochre);                 // iç duvar
      lightPatch(b, [162, 196, 226, 196, 226, 205, 162, 205], am ? '#a88450' : HOP.ochreD, 0.7);   // zemin
      bakeryShelves(b, 166, 176, 34, am ? '#6a4a2c' : '#7a5228', am ? '#a8743a' : '#8e5a26', 17);
      A.box(b, 204, 172, 18, 24, 1, am ? '#5a463a' : '#4a3426', null);             // fırının ağzı
      rect(b, 206, 176, 14, 10, am ? '#c87a40' : '#e8a050');
      if (am) {
        // sabah: vitrin camı (gök yansıması bir köşede), kepengin rulosu yukarıda
        lightPatch(b, [163, 162, 176, 162, 163, 174], '#e6ece4', 0.35);
        rect(b, 162, 160, 64, 3, '#7a807a');
        rect(b, 161, 160, 1.4, 45, '#5a4a3c'); rect(b, 226, 160, 1.4, 45, '#5a4a3c');
      } else {
        rect(b, 162, 160, 64, 12, '#8a9088');
        for (let y = 161; y < 172; y += 2.2) rect(b, 162, y, 64, 0.6, '#6c726a');
      }
    };
    // kapı ve önündeki basamak
    rect(b, 236, 171, 18, 34, HOP.bordo); rect(b, 236, 171, 18, 2, HOP.bordoD);
    // kaldırım, yol
    rect(b, 0, 205, 320, 10, '#aaa494'); rect(b, 0, 205, 320, 1.4, '#cec6b0');
    rect(b, 0, 215, 320, 25, '#5a5e58');
    for (let x = 6; x < 320; x += 28) rect(b, x, 227, 14, 1.4, '#c8c2aa');
    // sokak lambası
    A.lin(b, 102, 205, 102, 150, '#2a2e2c', 1.4); A.lin(b, 102, 151, 112, 151, '#2a2e2c', 1.2);
    // mahallenin erik ağacı: çiçek açmış
    K.erik(b, 132, 205, 1.2);
    // park etmiş dolmuş
    A.box(b, 14, 182, 58, 23, 4, '#d8b040'); rect(b, 18, 186, 50, 8, '#3c5052');
    A.circle(b, 26, 205, 5, '#2a2a2a'); A.circle(b, 60, 205, 5, '#2a2a2a');
    wires(b, 320, 54, 'rgba(22,32,31,0.55)');
    // güneş sağdan, alçaktan: karşı sıranın gölgesi cephelerin altını ve sokağı örter, üst kenarı keskin ve basamaklı;
    // karşıdaki boşluklardan sızan güneş yolda uzun, eğik, açık lekeler bırakır (sabah gölge kısalır)
    const sh = am ? 'rgba(19,46,54,0.2)' : 'rgba(19,46,54,0.3)';
    lightPatch(b, am ? [0, 190, 130, 193, 130, 198, 320, 200, 320, 240, 0, 240] : [0, 128, 98, 132, 98, 141, 204, 146, 204, 138, 320, 142, 320, 240, 0, 240], sh);
    bakery();
    rect(b, 232, 201, 26, 4, am ? '#c4bca8' : '#9c9684'); rect(b, 232, 201, 26, 0.8, am ? '#e0d8c2' : '#b4ae98');   // basamak
    if (am) {
      lightPatch(b, [0, 205, 320, 205, 320, 240, 0, 240], HOP.cream, 0.18);
      for (const [x0, x1] of [[60, 96], [186, 200], [286, 300]]) lightPatch(b, [x0, 215, x1, 215, x1 - 22, 240, x0 - 22, 240], 'rgba(19,46,54,0.2)');
    } else {
      for (const [x0, x1] of [[64, 86], [254, 266]]) lightPatch(b, [x0, 205, x1, 205, x1 - 58, 240, x0 - 58, 240], HOP.ochreL, 0.42);
    }
  }

  // Kahramanın binasının çatısı (son sahnenin başı), sabah. Gök ayrı çizilir (güneş ufkun ardından yükselir); bu katman
  // ufuktan öne: Çamlıca'nın tepesi ve kulesi (sağda), yeni plazalar (solda), mahallenin damları (güneş enerjili
  // şofbenler, çanak antenler, su depoları, antenler), kendi çatısının parapeti, güvercinlik, su deposu, sardunyalar.
  function roofBase(b) {
    SC.pen(null);
    const hill = '#8a9a84';
    b.fillStyle = hill; b.beginPath(); b.moveTo(116, 156); b.quadraticCurveTo(196, 110, 256, 120); b.lineTo(256, 158); b.lineTo(116, 158); b.closePath(); b.fill();
    for (const [px, py, s] of [[150, 142, 0.36], [172, 131, 0.42], [248, 122, 0.38]]) K.fistikCami(b, px, py, s, { crown: A.shade(hill, -0.12), crownL: A.shade(hill, -0.05), bark: A.shade(hill, -0.12) });
    K.camlicaTower(b, 212, 124, 0.52, { wall: '#d6d2c0', wallD: '#b8b6a4', glass: '#98b0aa', band: '#e4e0cc' });
    for (const [x, w, h, c] of [[14, 20, 84, '#aebcb8'], [38, 15, 66, '#a2b2ae'], [58, 12, 52, '#b6c2bc']]) {
      rect(b, x, 156 - h, w, h, c); for (let y = 156 - h + 4; y < 154; y += 5) rect(b, x, y, w, 0.6, A.shade(c, -0.08));
      rect(b, x + w - 3, 156 - h, 3, h, A.shade(c, -0.1));
    }
    const r = A.rng(31), cols = ['#d4c49a', '#a8ae8a', '#c6aa70', '#b8a48a', '#8e5a4a', '#cbbd96'];
    for (let x = -6; x < VW;) {
      const w = 30 + r() * 22, top = 152 + r() * 14, c = cols[Math.floor(r() * cols.length)];
      rect(b, x, top, w, 200 - top, c); rect(b, x - 1, top - 2, w + 2, 2.2, A.shade(c, -0.28));
      for (let wx = x + 4; wx < x + w - 6; wx += 9) for (let wy = top + 5; wy < 194; wy += 10) rect(b, wx, wy, 4.5, 5.5, '#2c3c3e');
      lightPatch(b, [x + w - 6, top, x + w, top, x + w, 200, x + w - 6, 200], 'rgba(19,46,54,0.18)');
      const k = r(), sx = x + 6 + r() * (w - 20);
      if (k < 0.45) {   // güneş enerjili şofben: eğik koyu panel, üstünde beyaz depo
        A.poly(b, [sx, top - 2, sx + 12, top - 2, sx + 9, top - 8, sx - 3, top - 8], '#34405a', null);
        A.box(b, sx - 4, top - 11.5, 17, 3.6, 1.6, '#e6e2d6', null); rect(b, sx - 3, top - 9, 15, 0.8, '#c8c2b2');
      } else if (k < 0.75) {   // çanak anten
        A.lin(b, sx + 2, top - 2, sx + 2, top - 7, '#5a5e5c', 0.6); A.ellipse(b, sx + 3.4, top - 9, 2.4, 3.2, '#e2ded4', null, 0, -0.4);
      } else {   // su deposu
        A.box(b, sx, top - 9, 8, 7, 2, '#5a6870', null); rect(b, sx + 5.6, top - 9, 2.4, 7, 'rgba(19,46,54,0.25)');
      }
      if (r() < 0.5) { const ax = x + 4 + r() * (w - 8); A.lin(b, ax, top - 2, ax, top - 14, '#4a4e4c', 0.5); A.lin(b, ax - 3, top - 11, ax + 3, top - 11, '#4a4e4c', 0.5); A.lin(b, ax - 2, top - 8, ax + 2, top - 8, '#4a4e4c', 0.5); }
      x += w + 1;
    }
    // kendi çatısı: parapet (alçak duvar), önünde beton zemin ve derzler
    rect(b, 0, 200, VW, 11, '#cfc6b0'); rect(b, 0, 200, VW, 1.4, '#e4dcc6'); rect(b, 0, 210, VW, 1.2, '#a89e88');
    rect(b, 0, 211, VW, 29, '#b6ae9c');
    for (let gx = -10; gx < VW + 20; gx += 26) A.lin(b, gx, 240, gx + 12, 211, 'rgba(90,84,70,0.25)', 0.5);
    // güvercinlik: tahta kutu, eğik dam, iki sıra delik (solda)
    A.box(b, 14, 176, 46, 36, 1, '#8a6a48', null); rect(b, 14, 176, 46, 1.2, '#a8875e');
    A.poly(b, [10, 177, 64, 177, 58, 168, 16, 168], '#6a5038', null);
    for (const hy of [188, 200]) for (const hx of [22, 34, 46]) { A.circle(b, hx + 2, hy, 2.6, '#2a2018', null); rect(b, hx - 1, hy + 3, 6, 1, '#a8875e'); }
    rect(b, 18, 212, 2, 4, '#5a4430'); rect(b, 54, 212, 2, 4, '#5a4430');
    // su deposu: siyah plastik, kaburgalı
    A.box(b, 74, 186, 22, 29, 5, '#2e3436', null); for (let y = 192; y < 212; y += 5) rect(b, 74, y, 22, 0.8, '#3e4648'); A.box(b, 81, 183, 8, 4, 1.5, '#3e4648', null);
    // parapette sardunya saksıları
    for (const px of [118, 132]) {
      A.poly(b, [px - 4, 200, px + 4, 200, px + 3, 193, px - 3, 193], '#b0603c', null);
      A.circle(b, px - 2, 190, 2.6, '#4e6a3a', null); A.circle(b, px + 2, 189, 2.8, '#5a7a42', null);
      for (const [fx, fy] of [[-2, 187], [2, 186], [0, 189]]) A.circle(b, px + fx, fy, 1.2, '#c8303a', null);
    }
    // güneş sağdan: güvercinliğin ve deponun keskin gölgesi sola, betona düşer
    lightPatch(b, [14, 216, 60, 216, 22, 228, -24, 228], 'rgba(30,40,40,0.28)');
    lightPatch(b, [74, 215, 96, 215, 70, 225, 48, 225], 'rgba(30,40,40,0.28)');
  }

  // fırıncı: beyaz önlük ve kep; tepsiyi fırından alıp rafa sürer (ph 0-1 döngü). x0: fırın ağzı, x1: raf
  const BAKER = { shirt: '#ece6d6', shirtD: '#cfc6b2', pants: '#5a5048', hair: '#3a2a20', skin: '#d8a880' };
  function baker(g, x0, x1, by, h, ph) {
    const go = ph < 0.5, k = go ? ease(ph * 2) : ease((ph - 0.5) * 2), x = go ? lerp(x0, x1, k) : lerp(x1, x0, k);
    const moving = k > 0.04 && k < 0.96, dir = go ? -1 : 1, u = h / 100;
    figure(g, x, by, h, Object.assign({}, BAKER, moving ? { pose: 'walk', dir, phase: ph * 4, reach: [16, -62] } : { pose: 'stand', dir, reach: [16, -62] }));
    if (go) {
      const tx = x + dir * 16 * u;
      A.box(g, tx - 10 * u, by - 64 * u, 20 * u, 2.4 * u, 0.6, '#6a4a2c', null);
      for (const dx of [-6, 0, 6]) A.ellipse(g, tx + dx * u, by - 66 * u, 2.6 * u, 1.7 * u, '#b07838', null);
    }
    const hx = x + (moving ? 2 : 2) * u * dir;
    A.box(g, hx - 7 * u, by - 101 * u, 14 * u, 6 * u, 2 * u, '#f4f0e4', null);   // beyaz kep
  }

  // 0 — Giriş: Ümraniye, şafaktan önce. Sokakta iki ışık: üst katta tek pencerenin mavisi (kahraman masada, ekranın
  // başında), altta mahalle fırınının yarı açık kepenginden kaldırıma düşen okra leke; içeride fırıncı tepsileri rafa sürer.
  // Pencere söner; kahraman başı eğik, elinde telefonun mavi noktasıyla kapıdan çıkar. Okra lekenin içinden geçer ama
  // bakmaz: ışık ayağına vurur, yüzüne çıkmaz. Kamera o gittikten sonra bir an fırının ışığında kalır.
  SCENES.giris = {
    dur: 10.5, amb: 'sabah', music: 'hikaye', cues: [[0.8, 'keys'], [3.6, 'kapak'], [4.6, 'step']],
    draw(g, t) {
      const camX = lerp(64, 50, seg(t, 3.8, 10));
      const base = layer('giris', 320, 240, (b) => homeBase(b, 'safak'));
      g.save(); g.translate(-camX, 0);
      img(g, base, 0, 0);
      // fırının içi: fırıncı tepsiyi fırının ağzından rafa sürer
      baker(g, 206, 184, 199, 22, ((t + 1.2) / 4.2) % 1);
      // kepengin altından kaldırıma düşen keskin kenarlı okra leke
      lightPatch(g, [162, 205, 226, 205, 246, 215, 150, 215], HOP.ochreL, 0.5);
      lightPatch(g, [150, 215, 246, 215, 262, 222, 140, 222], HOP.ochre, 0.18);
      // lamba hâlâ yanık (yalnız ampulde küçük bir ışık)
      glow(g, 112, 153, 6, 'rgba(255,230,160,A)', 0.7 - seg(t, 0, 10) * 0.4);
      // Çamlıca'nın kırmızı ışığı
      if (Math.floor(t * 1.5) % 2) A.circle(g, 248, 128 - 0.62 * 172, 0.8, '#c8463a', null);
      // üst kattaki oda: sokakta yanan tek pencere, içi ekranın mavisi; kahraman masada. Sonra söner.
      const lit = t < 3.6;
      rect(g, 208, 118, 12, 15, lit ? '#3e6878' : '#2c3c3e');
      if (lit) {
        lightPatch(g, [214, 118, 220, 118, 220, 133, 211, 133], '#5e94a8', 0.8);
        figure(g, 211, 133, 13, Object.assign({}, HERO, { pose: 'desk', typing: true, phase: t, look: 'down' }));
        rect(g, 216, 127, 3, 2.4, SCREEN_COL); glow(g, 217, 127, 6, 'rgba(191,232,255,A)', 0.5);
      }
      // kuşlar
      birds(g, t, 30, 2, '#3a4440', 16);
      // kahraman kapıdan çıkar, sola yürür: baş eğik, elinde telefon
      if (t > 4.2 && t < 4.9) rect(g, 237, 172, 16, 33, '#1a1418');
      if (t > 4.5) {
        const k = clamp01((t - 4.5) / 5), x = lerp(244, 30, k);
        hero(g, x, 206, 30, { pose: 'walk', dir: -1, phase: t * 1.4, bag: true, look: 'down', reach: [11, -60] });
        screenGlow(g, x, 206, 30, SCREEN.giris, { dir: -1, look: 'down' });
        // okra leke yalnız ayaklarını aydınlatır
        if (x > 150 && x < 246) lightPatch(g, [x - 8, 203.6, x + 8, 203.6, x + 8, 206.4, x - 8, 206.4], HOP.ochreL, 0.4 * Math.min(1, (x - 150) / 8, (246 - x) / 8));
      }
      g.restore();
      // sabah ışığı artar
      g.fillStyle = `rgba(232,194,122,${seg(t, 2, 10) * 0.08})`; g.fillRect(0, 0, VW, VH);
    },
  };

  // Yakın plan (Maslak sonrası, oyunun ilk bakışı): yan profil, sağa bakar. Işık lekeleri dünyaya sabittir ve başın
  // biçimine kırpılır: baş telefona eğikken yüzün altı telefonun mavisinde kalır, baş kalktıkça yüz kendiliğinden
  // cephenin krem ışığına girer. k: başın kalkması (0 eğik, 1 yukarıda); glint: gözlükte sepetin parıltısı
  function faceCU(g, k, glint, t) {
    const H = HERO, ke = ease(k);
    // arka: lobinin camı, iki dikme; köşeden duvara keskin kenarlı krem bir leke
    rect(g, 0, 0, VW, VH, '#c3cfd2'); rect(g, 0, 182, VW, 58, '#a9b6b8');
    for (const x of [34, 222]) rect(g, x, 0, 2.4, VH, '#5a6a78');
    lightPatch(g, [150, 0, 256, 0, 256, 118, 204, 150], HOP.cream, 0.45);
    // gövde: kapüşonlu üst, ensede toplanmış kapüşon, çanta askısı
    A.box(g, 58, 170, 138, 110, 34, H.shirt, null);
    A.ellipse(g, 90, 168, 34, 15, H.shirtD, null, 0, -0.15);
    A.poly(g, [84, 172, 98, 170, 112, 240, 95, 240], '#3a3440', null);
    // kol, el ve telefon: baş kalktıkça el aşağı iner
    const hxp = 198, hyp = lerp(170, 222, ke);
    A.limb(g, 150, 196, hxp - 6, hyp + 8, 15, H.shirtD);
    A.ellipse(g, hxp, hyp, 7, 6, H.skin, null);
    g.save(); g.translate(hxp - 2, hyp - 7); g.rotate(lerp(-0.5, 0.2, ke));
    A.box(g, -2.5, -12, 5, 24, 1.4, '#22262c', null); rect(g, -2.6, -11, 1.2, 22, lerp(1, 0.3, ke) > 0.5 ? SCREEN_COL : '#5a7a88');
    g.restore();
    // baş: boyun ekseni etrafında döner
    const ax = 124, ay = 152, a = lerp(0.2, -0.34, ke), R = 34;
    const base = g.getTransform();
    // yan profil tek bir çizgi: enseden tepeye, alın, burun, dudaklar, çene, çene hattı
    const headPath = () => {
      g.beginPath();
      g.arc(0, 0, R, Math.PI * 0.72, -Math.PI * 0.17);
      g.quadraticCurveTo(35, -12, 34, -5);
      g.quadraticCurveTo(37, 2, 43, 9); g.quadraticCurveTo(40, 13, 35, 13);
      g.quadraticCurveTo(37, 16, 35, 19); g.quadraticCurveTo(33, 20, 35, 22);
      g.quadraticCurveTo(36, 30, 28, 33);
      g.quadraticCurveTo(14, 37, 2, 28);
      g.closePath();
    };
    g.save(); g.translate(ax, ay); g.rotate(a);
    rect(g, -9, -24, 21, 44, A.shade(H.skin, -0.3));                   // boyun
    g.translate(6, -44);
    const skinSh = A.shade(H.skin, -0.2);   // yakın planda ten gölgede orta tonda: iki ışık da üstünde okunsun
    g.fillStyle = skinSh; headPath(); g.fill('nonzero');
    // saç: ense ve tepe, alında kısa bir perçem
    g.save(); headPath(); g.clip();
    A.circle(g, -17, -17, 33, H.hair, null);
    g.restore();
    A.poly(g, [0, -33, 20, -31, 25, -23, 11, -26, -2, -27], H.hair, null);
    A.ellipse(g, -5, 4, 6, 8.5, A.shade(H.skin, -0.28), null);           // kulak
    A.lin(g, 14, -15, 28, -16, H.hair, 2.2);                              // kaş
    A.lin(g, 29, 20.2, 34.5, 20.4, A.shade(H.skin, -0.36), 0.9);            // ağız
    g.restore();
    // ışık: dünyaya sabit iki leke, başın biçimine kırpılır (telefonun mavisi aşağıda, cephenin kremi yukarıda)
    g.save(); g.translate(ax, ay); g.rotate(a); g.translate(6, -44); headPath(); g.clip('nonzero');
    g.beginPath(); g.rect(-200, -200, 400, 400); g.arc(-17, -17, 33, 0, TAU); g.clip('evenodd');   // saç hariç
    // ekranın soğuk mavisi: yüzün telefona dönük ön yanında (başla birlikte döner), baş kalktıkça söner
    A.poly(g, [19, -16, 50, -16, 50, 40, 6, 40, 16, 12], `rgba(191,232,255,${0.72 * (1 - ke)})`, null);
    g.setTransform(base);
    lightPatch(g, [100, 121, 256, 72, 256, 0, 100, 0], '#ffe0b4', 0.9 * ke);                // cephenin sıcak kremi
    g.restore();
    // gözlük ve göz (ışığın üstünde): bakış başla birlikte kalkar
    g.save(); g.translate(ax, ay); g.rotate(a); g.translate(6, -44);
    A.lin(g, 15, -4, -1, -1, '#2a2630', 1.3);
    A.circle(g, 25, -4, 9.5, 'rgba(210,236,255,0.25)', '#2a2630', 1.6);
    A.circle(g, 27, lerp(-1, -6, ke), 1.7, '#2a2630', null);
    if (glint > 0) {
      g.save(); g.beginPath(); g.arc(25, -4, 9, 0, TAU); g.clip();
      A.poly(g, [17, -11, 22, -13, 33, 4, 28, 6], `rgba(255,255,250,${0.85 * glint})`, null);
      g.restore();
    }
    g.restore();
  }

  // 1 — Maslak'tan sonra, sabah: dev bir cam cephe. Kamera, cepheyi silen asılı sepetle birlikte aşağı iner; sepetin
  // geçtiği her camda bir an keskin, temiz bir parıltı şeridi kalır. Aşağıda kahraman başı ekranda gelir, kartı
  // turnikede kırmızı yanar, güvenlik görevlisi yan kapıyı açar. Girmeden önce bir an başını kaldırır ve sepeti görür:
  // yüzüne cephenin kremi düşer (oyundaki ilk bakış). Sonra yeniden ekrana döner ve içeri girer.
  // İlk bakış üç planla anlatılır, çünkü oyunun ışık dili burada öğretilir: yakın plan (yüz telefonun mavisinden
  // cephenin kremine geçer), onun gözünden sepet (yakın, yavaşça yaklaşan), yeniden genel plan.
  const PLAZA_H = 440;
  SCENES.ara1 = {
    dur: 11.2, amb: 'plaza', cues: [[0.9, 'creak'], [3.6, 'creak'], [5.6, 'beep'], [6.6, 'ding'], [8.05, 'creak']],
    draw(g, t) {
      const scr = SCREEN.ara1;
      // ilk bakış üç plan: yakın plan (yüz telefonun mavisinden cephenin kremine), onun gözünden sepet, sonra yine genel plan
      if (t >= 6.9 && t < 8.0) { faceCU(g, seg(t, 7.1, 7.55), seg(t, 7.62, 7.72) * (1 - seg(t, 7.8, 7.95)), t); return; }
      const pov = t >= 8.0 && t < 8.9;
      const camY = pov ? lerp(186, 168, seg(t, 8.0, 8.9)) : lerp(0, PLAZA_H - VH, seg(t, 0.4, 5.2));
      const cols = 6, cw = 42.6, rows = 12, rh = 30, top = 8;
      const EMPTY = [8, 4], BC = 3;   // BC: sepetin indiği sütun
      const drawBase = (b) => {
        rect(b, 0, 0, VW, PLAZA_H, '#d4dccf');
        rect(b, 0, top, VW, rows * rh + 4, '#3a4a4a');
        // camların çoğu boş gökyüzünü yansıtır; birkaçının ardında loş bir oda, tek birinde ışık
        const DIM = [[1, 1], [4, 0], [6, 5], [10, 2]], SIL = [[4, 0], [10, 2]];
        const has = (L, ry, cx) => L.some(([a, c]) => a === ry && c === cx);
        for (let ry = 0; ry < rows; ry++) for (let cx = 0; cx < cols; cx++) {
          const x = 2 + cx * cw, y = top + 2 + ry * rh, w = cw - 3, h = rh - 4;
          if (ry === EMPTY[0] && cx === EMPTY[1]) continue;
          if (has(DIM, ry, cx)) {
            rect(b, x, y, w, h, '#6e7c70'); rect(b, x, y + h * 0.66, w, h * 0.34, '#5e6658');
            rect(b, x + 2, y + h * 0.55, w * 0.6, 1.2, '#4a5048');
            if (has(SIL, ry, cx)) figure(b, x + 22, y + h * 0.98, 17, { pose: 'desk', dir: -1, shirt: '#4a5450', pants: '#3a403c', hair: '#2a2a28', skin: '#a89880' });
            rect(b, x, y, w, h, 'rgba(190,206,200,0.35)');
          } else {
            // gökyüzü yansıması: cam başına tek düz ton, cephe boyunca geniş bir çapraz bant
            const k = Math.abs(((x + y * 0.8) % 300) / 150 - 1);
            rect(b, x, y, w, h, ['#a2b4ae', '#acbcb5', '#b6c4bc', '#c0cdc4'][Math.min(3, Math.floor(k * 4))]);
          }
        }
        // komşu kulenin keskin kenarlı çapraz gölgesi cephenin altını kaplar (Hopper ışığı: havada değil, yüzeyde)
        lightPatch(b, [0, 150, VW, 262, VW, top + rows * rh + 4, 0, top + rows * rh + 4], HOP.petrolD, 0.3);
        // tek ışıklı oda: boş masa. Yeşil duvar, okra zemin, lambanın keskin kenarlı ışık lekesi; sandalye ve yanık lamba
        const ex = 2 + EMPTY[1] * cw, ey = top + 2 + EMPTY[0] * rh, ew = cw - 3, eh = rh - 4;
        rect(b, ex, ey, ew, eh, HOP.sage); rect(b, ex, ey + eh * 0.66, ew, eh * 0.34, HOP.ochre);
        lightPatch(b, [ex + 4, ey + 3, ex + 20, ey + 3, ex + 26, ey + eh * 0.66, ex + 2, ey + eh * 0.66], HOP.cream, 1);
        lightPatch(b, [ex + 2, ey + eh * 0.66, ex + 26, ey + eh * 0.66, ex + 32, ey + eh, ex, ey + eh], HOP.ochreL, 1);
        rect(b, ex + 2, ey + eh * 0.55, ew * 0.6, 1.6, HOP.bordoD);
        A.box(b, ex + 21, ey + 9, 5, 12, 1.2, '#3a3a40', null); rect(b, ex + 19, ey + 16, 10, 2, '#3a3a40'); A.lin(b, ex + 24, ey + 18, ex + 24, ey + 26, '#3a3a40', 1);
        rect(b, ex + 26, ey + eh * 0.66, 6, eh * 0.34, 'rgba(60,40,30,0.25)');
        A.lin(b, ex + 8, ey + 15, ex + 10, ey + 7, '#3a3a44', 0.8); A.poly(b, [ex + 7, ey + 7, ex + 14, ey + 7, ex + 11, ey + 4], '#3a3a44', null);
        // çatıda sepetin kolu
        const bx = 2 + BC * cw + (cw - 3) / 2;
        rect(b, bx - 24, 2, 48, 2, '#4a5058'); rect(b, bx - 1.5, 2, 3, 6, '#4a5058');
        // giriş katı: cam lobi, turnikeler
        const gy = top + rows * rh + 4;
        rect(b, 0, gy, VW, PLAZA_H - gy, HOP.petrolD);
        rect(b, 20, gy + 4, 216, 34, '#e8eef2');
        b.fillStyle = grad(b, 20, gy + 4, 20, gy + 38, [[0, 'rgba(160,190,210,0.2)'], [1, 'rgba(120,150,170,0.45)']]); b.fillRect(20, gy + 4, 216, 34);
        for (let x = 20; x < 236; x += 36) rect(b, x, gy + 4, 1.6, 34, '#5a6a78');
        rect(b, 0, gy + 38, VW, PLAZA_H - gy - 38, '#a8a6a2'); rect(b, 0, gy + 38, VW, 1.4, '#d0ccc4');
        b.fillStyle = 'rgba(40,50,70,0.25)'; b.beginPath(); b.moveTo(0, gy + 39); b.lineTo(VW, gy + 39); b.lineTo(VW - 60, PLAZA_H); b.lineTo(0, PLAZA_H); b.closePath(); b.fill();
      };
      const base = layer('ara1', VW, PLAZA_H, drawBase);
      const bx0 = 2 + BC * cw + (cw - 3) / 2, bY0 = lerp(58, 262, seg(t, 0.2, 5.6)) + Math.max(0, t - 5.6) * 2.5;
      g.save();
      if (pov) {
        // onun gözünden: sepete yakın; yavaşça yaklaşır. Önbellekteki katman büyütülünce bulanır, vektörle çizilir
        const z = lerp(2.0, 2.35, seg(t, 8.0, 8.9));
        g.translate(VW / 2, VH * 0.56); g.scale(z, z); g.translate(-bx0, -(bY0 - 12));
        drawBase(g);
      } else { g.translate(0, -camY); img(g, base, 0, 0); }
      // boş masanın lambası titrer
      const ex = 2 + EMPTY[1] * cw, ey = top + 2 + EMPTY[0] * rh;
      glow(g, ex + 10, ey + 8, 5, 'rgba(255,230,160,A)', 0.6 + Math.sin(t * 17) * 0.1);
      // cephe sepeti: çatıdaki koldan iki halatla sarkar; içinde iki işçi camı siler
      const bx = 2 + BC * cw + (cw - 3) / 2, bY = lerp(58, 262, seg(t, 0.2, 5.6)) + Math.max(0, t - 5.6) * 2.5;
      // sepetin az önce geçtiği camlarda temiz, keskin bir parıltı şeridi
      for (let ry = 0; ry < rows; ry++) {
        const x = 2 + BC * cw, y = top + 2 + ry * rh, w = cw - 3, h = rh - 4, d = bY - 10 - (y + h);
        if (d < 0 || d > 40) continue;
        const k = 1 - d / 40, o = d * 0.5;
        g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
        lightPatch(g, [x + 6 + o, y, x + 15 + o, y, x + 5 + o, y + h, x - 4 + o, y + h], '#f6faf4', 0.8 * k);
        lightPatch(g, [x + 19 + o, y, x + 22 + o, y, x + 12 + o, y + h, x + 9 + o, y + h], '#f6faf4', 0.6 * k);
        g.restore();
      }
      A.lin(g, bx - 18, 4, bx - 18, bY - 15, '#30363c', 0.5); A.lin(g, bx + 18, 4, bx + 18, bY - 15, '#30363c', 0.5);
      for (const [dx, ph] of [[-9, 0], [9, 2.2]]) {
        const a = t * 4.2 + ph;
        figure(g, bx + dx, bY - 1, 19, { pose: 'back', shirt: '#dfe4e2', pants: '#56646e', hair: '#ece6d4', skin: '#d8a888', reach: [6 + Math.sin(a) * 8, -100 + Math.cos(a) * 8] });
      }
      A.box(g, bx - 22, bY - 9, 44, 9, 0.8, '#8a9098', null); rect(g, bx - 22, bY - 9, 44, 1, '#b0b6bc');
      rect(g, bx - 22, bY - 15, 44, 1, '#5a6068'); for (const dx of [-22, -0.5, 21]) rect(g, bx + dx, bY - 15, 1, 6, '#5a6068');
      // turnikeler: kart kırmızı yanar
      const gy = top + rows * rh + 4;
      const alarm = t > 5.6 && t < 7 && Math.floor(t * 6) % 2;
      for (const x of [92, 116, 140]) {
        A.box(g, x, gy + 20, 6, 18, 1.5, '#5a5e68', A.K, 0.5);
        A.circle(g, x + 3, gy + 23, 1.4, alarm ? '#ff3a2a' : '#8a2a2a', null);
        if (alarm) glow(g, x + 3, gy + 23, 6, 'rgba(255,60,40,A)', 0.6);
      }
      // yan kapı (camın sağ ucu): görevli gelip açar ve tutar
      const open = seg(t, 6.5, 6.9) * (1 - seg(t, 10.7, 11.05));
      if (open > 0) {
        rect(g, 200.8, gy + 4, 35.2, 34, '#d6dade');
        const dw = lerp(35, 4, open);
        rect(g, 236 - dw, gy + 4, dw, 34, 'rgba(120,150,170,0.45)'); rect(g, 236 - dw, gy + 4, 1, 34, '#5a6a78');
      }
      const gk = seg(t, 6.0, 6.5);
      figure(g, lerp(184, 228, gk), gy + 38, 24, { shirt: '#2a2e3a', pants: '#22262e', hair: '#1a1a1a', pose: gk > 0 && gk < 1 ? 'walk' : 'stand', dir: 1, phase: t * 1.5, reach: open > 0.5 ? [18, -58] : undefined });
      // kahraman: başı ekranda gelir; turnikede bekler, bir an sepete bakar, sonra yan kapıdan girer
      const hy = PLAZA_H - 8, up = seg(t, 6.9, 7.3) * (1 - seg(t, 9.1, 9.5));
      let hx = 100, pose = 'stand', alpha = 1;
      if (t < 5.4) { hx = lerp(-20, 100, clamp01((t - 3.2) / 2.2)); pose = 'walk'; }
      else if (t > 9.6) { hx = lerp(100, 222, clamp01((t - 9.6) / 1.5)); pose = 'walk'; alpha = 1 - clamp01((hx - 198) / 18); }
      if (hx > -20 && alpha > 0) {
        g.save(); g.globalAlpha = alpha;
        hero(g, hx, hy, 30, { pose, dir: 1, phase: t * 1.4, bag: true, hold: pose === 'stand' && up < 0.5, look: up > 0.5 ? 'up' : 'down' });
        if (pose === 'stand' && up < 0.5) rect(g, hx + 2.6, hy - 18.4, 2.4, 1.4, '#bfe8ff');   // telefonun ekranı
        screenGlow(g, hx, hy, 30, scr * (1 - up), { dir: 1, pose, look: up > 0.5 ? null : 'down' });
        // bakınca yüzüne cephenin kremi düşer
        if (up > 0) A.circle(g, hx + 1.2, hy - 27.4, 2.6, `rgba(239,224,188,${0.65 * up})`, null);
        g.restore();
      }
      g.restore();
    },
  };

  // ortak: deniz bandı, güneş parıltısı
  function seaBand(g, y0, y1, top, bottom, t, sunX) {
    g.fillStyle = grad(g, 0, y0, 0, y1, [[0, top], [1, bottom]]); g.fillRect(0, y0, VW + 80, y1 - y0);
    g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 0.6; g.beginPath();
    for (let r = 0; r < 5; r++) {
      const yy = y0 + 4 + r * (y1 - y0) / 5, sp = 22 + r * 6, off = (t * (6 + r * 3)) % sp;
      for (let x = -sp + off; x < VW + 80; x += sp) { g.moveTo(x, yy); g.quadraticCurveTo(x + 3, yy - 1.2, x + 6, yy); }
    }
    g.stroke();
    if (sunX !== undefined) { g.fillStyle = 'rgba(255,226,170,0.55)'; for (let k = 0; k < 8; k++) { const w = 26 - k * 3; g.fillRect(sunX - w / 2 + Math.sin(t * 2 + k) * 2, y0 + 2 + k * 2.6, w, 0.8); } }
  }

  // 2 — Üsküdar'dan sonra, gün batımı: sahilde bankta laptop ve simit. Sağdan vapur iskeleye yanaşır; gemici palamarı
  // atar, halat havada bir yay çizer, iskele görevlisi onu babaya volta eder. Kahraman yazmayı bırakıp düğüme bakar;
  // o sırada bir martı simidi kapar, fark etmez. Kafede tek kişi var: masaları silen garson. Alçak güneş kahramanın
  // yüzüne ilk kez tam vurur; ekran ikinci planda kalır.
  SCENES.ara2 = {
    dur: 10.5, amb: 'uskudar', cues: [[0.8, 'horn'], [4.0, 'creak'], [5.3, 'creak'], [6.9, 'gull']],
    draw(g, t) {
      const scr = SCREEN.ara2;
      const z = lerp(1, 1.08, seg(t, 0, 10)), fx = 186, fy = 196;
      const BOL = [238, 188];   // iskele babası
      const back = layer('ara2b', VW, 152, (b) => {
        // sade gök: soluk yeşilden kremaya, ufukta okra; hale yok
        b.fillStyle = grad(b, 0, 0, 0, 150, [[0, '#a2b2a2'], [0.55, '#e4d4aa'], [1, '#ecbe78']]); b.fillRect(0, 0, VW, 152);
        A.circle(b, 214, 132, 8, '#f8ecc8', null);
        SC.pen(null);
        // karşı kıyı: sade, alçak bir kütle ve düz bina blokları; yanmaya başlayan tek tük ışık (kubbe, minare yok)
        b.fillStyle = '#8e766c'; b.fillRect(0, 140, VW, 12);
        b.beginPath(); b.moveTo(0, 141); b.quadraticCurveTo(70, 131, 140, 136); b.quadraticCurveTo(200, 140, 256, 134); b.lineTo(256, 142); b.lineTo(0, 142); b.closePath(); b.fill();
        const rb = A.rng(42);
        for (let x = 2; x < VW - 4; x += 6 + rb() * 9) { const w = 4 + rb() * 8, h = 2 + rb() * 6; rect(b, x, 140 - h, w, h + 1, rb() < 0.5 ? '#866e66' : '#7e6660'); }
        for (let i = 0; i < 6; i++) rect(b, Math.round(8 + rb() * 236), Math.round(141 + rb() * 6), 1, 1, HOP.ochreL);
      });
      const base = layer('ara2', VW, VH, (b) => {
        // kafe: dar cephe, içeride okra duvar; iki boş masa
        rect(b, 0, 82, 84, 114, HOP.sageD);
        rect(b, 0, 76, 88, 9, '#3e4e3c');
        rect(b, 4, 92, 76, 100, '#d4ac68');
        rect(b, 4, 160, 76, 32, '#a8824c');
        // camdan giren alçak güneş: arka duvarda ve yerde keskin kenarlı açık leke
        lightPatch(b, [44, 98, 80, 98, 80, 146, 58, 146], HOP.cream, 0.6);
        lightPatch(b, [52, 160, 80, 160, 80, 192, 40, 192], HOP.ochreL, 0.7);
        for (const x of [26, 62]) {
          rect(b, x - 9, 160, 16, 2, '#5a3a24'); A.lin(b, x - 1, 162, x - 1, 176, '#5a3a24', 1);
          if (x === 26) rect(b, x - 4, 157, 3, 3, '#f4ecd8');
        }
        for (const x of [4, 42, 80]) rect(b, x - 1, 92, 2, 100, '#2e3e2c');
        rect(b, 4, 140, 76, 1.5, 'rgba(46,62,44,0.8)');
        // güneşe dönük yan yüz
        rect(b, 84, 82, 4, 114, HOP.creamD); rect(b, 88, 76, 2, 9, HOP.ochre);
        // rıhtım: alçak güneşte krem, gölgeler uzun ve sert
        rect(b, 0, 196, VW, 44, '#d2bc92'); rect(b, 0, 196, VW, 2, HOP.cream);
        for (let x = 0; x < VW; x += 16) rect(b, x, 198, 0.6, 42, '#b8a078');
        lightPatch(b, [0, 198, 90, 198, 70, 240, 0, 240], HOP.ink, 0.28);
        for (const x of [120, BOL[0]]) { lightPatch(b, [x - 3, 197, x + 3, 197, x - 14, 240, x - 22, 240], HOP.ink, 0.3); A.box(b, x - 3, 188, 6, 9, 2, '#2e3434'); }
        rect(b, BOL[0] - 4.5, 188, 9, 1.6, '#3e4646');
        lightPatch(b, [160, 198, 212, 198, 200, 226, 146, 226], HOP.ink, 0.26);
        // bank
        A.box(b, 160, 186, 52, 3, 1, HOP.bordo); A.box(b, 160, 176, 52, 3, 1, HOP.bordo);
        for (const x of [164, 206]) { A.lin(b, x, 179, x, 186, '#2a2630', 1.2); A.lin(b, x, 189, x, 196, '#2a2630', 1.6); }
      });
      g.save();
      g.translate(fx, fy); g.scale(z, z); g.translate(-fx, -fy);
      img(g, back, 0, 0);
      seaBand(g, 152, 196, '#7e9a90', '#2c5860', t, 214);
      // Kız Kulesi (bayraksız): batıya bakan yüzü kremde, gerisi gölgede
      SC.pen('rgba(30,26,40,0.4)', 0.4);
      SC.maidensTower(g, 138, 172, 0.62, { wall: HOP.cream, wallD: '#b49c78', roof: HOP.petrolL, trim: '#e0cca4', win: '#4a4440', lit: HOP.ochreL, rock: '#3e4442' });
      // vapur sağdan gelip rıhtıma yanaşır
      const dock = 1 - (1 - clamp01(t / 3.6)) ** 2, fcx = lerp(336, 250, dock), fby = 194 + Math.sin(t * 1.3) * 0.3 * dock;
      SC.ferry(g, fcx, fby, 1, { hull: HOP.bordoD, white: HOP.cream, win: '#5a5a50', funnel: HOP.ochre });
      SC.pen(null);
      // pruvada gemici: palamarı savurur ve atar
      const sx = fcx - 27, sby = fby - 9, throwK = seg(t, 3.5, 3.9);
      const sreach = t < 3.5 ? [10, -48] : t < 3.95 ? [lerp(-14, 22, throwK), lerp(-70, -96, throwK)] : [lerp(22, 12, seg(t, 4.2, 4.8)), lerp(-96, -50, seg(t, 4.2, 4.8))];
      figure(g, sx, sby, 17, { dir: -1, shirt: '#f0ece0', pants: '#2a3a5a', hair: '#2a2420', skin: '#d8a888', reach: sreach });
      img(g, base, 0, 0);
      // halat: gemicinin elinden babaya; havada bir yay çizer, sonra gerilir
      const P0 = [sx + 2, sby - 13], P2 = [BOL[0], BOL[1] + 1];
      const fly = clamp01((t - 3.9) / 0.7), taut = seg(t, 4.8, 6.0);
      if (fly > 0) {
        const C = [lerp(222, (P0[0] + P2[0]) / 2, taut), lerp(138, (P0[1] + P2[1]) / 2 + 3 * (1 - taut), taut)];
        g.strokeStyle = '#d8c8a0'; g.lineWidth = 0.9; g.lineCap = 'round'; g.beginPath(); g.moveTo(P0[0], P0[1]);
        for (let i = 1; i <= 20; i++) {
          const u = (i / 20) * fly, a = (1 - u) * (1 - u), b2 = 2 * u * (1 - u), c = u * u;
          g.lineTo(a * P0[0] + b2 * C[0] + c * P2[0], a * P0[1] + b2 * C[1] + c * P2[1]);
        }
        g.stroke();
        // volta: babanın başında sekiz biçimli sargılar
        const turns = Math.floor(seg(t, 4.9, 5.9) * 3 + 0.001);
        for (let i = 0; i < turns; i++) A.ellipse(g, BOL[0], BOL[1] + 2 + i * 1.6, 4, 1.1, null, '#d8c8a0', 0.8);
      }
      // iskele görevlisi: halatı karşılar, babaya sarar
      const wrap = t > 4.6 && t < 6.0;
      figure(g, 248, 202, 28, { dir: -1, shirt: '#34465a', pants: '#262e36', hair: '#3a2a20', skin: '#d8a888', reach: wrap ? [30 + Math.cos(t * 9) * 4, -30 + Math.sin(t * 9) * 4] : t < 4.6 ? [12, -70] : undefined });
      // kafede tek kişi: masaları silen garson
      const wipe = Math.sin(t * 3.2);
      figure(g, 50, 178, 30, { dir: 1, shirt: '#ece6d6', pants: '#2a2a2e', hair: '#2a2020', skin: '#d8a888', reach: [28 + wipe * 7, -60] });
      rect(g, 50 + (28 + wipe * 7) * 0.3 - 1.6, 159.4, 3.2, 1.2, '#f4f0e4');
      // kahraman bankta, dizinde laptop; yazmayı bırakıp düğüme bakar. Yanında simit
      hero(g, 184, 196, 38, { pose: 'sit', dir: 1, typing: t < 3.8, phase: t, look: t < 3.8 ? 'down' : null });
      A.box(g, 191, 184, 11, 2, 0.6, '#c9ccd4', A.K, 0.5); A.poly(g, [193, 184, 202, 184, 204, 176, 195, 176], '#2a2e38', A.K, 0.5);
      glow(g, 198, 180, 5, 'rgba(180,230,215,A)', 0.2);
      screenGlow(g, 184, 196, 38, scr * (t < 3.8 ? 1 : 0.6), { dir: 1, pose: 'sit', look: t < 3.8 ? 'down' : null });
      // alçak güneş yüzüne tam vurur
      A.circle(g, 187.4, 169.4, 2.8, 'rgba(239,224,188,0.45)', null);
      const stolen = t > 7.6;
      if (!stolen) A.drawSimit(g, 170, 181.6, 0, 4.2);
      birds(g, t, 40, 3, HOP.cream, 11);
      // bir martı simidi kapar
      if (t > 6.6) {
        const k = clamp01((t - 6.6) / 3);
        const gx = k < 0.33 ? lerp(260, 174, k / 0.33) : lerp(174, 120, (k - 0.33) / 0.67), gy = k < 0.33 ? lerp(120, 172, k / 0.33) : lerp(172, 60, (k - 0.33) / 0.67);
        A.drawMarti(g, gx, gy + 6, t, -1, false);
        if (stolen) A.drawSimit(g, gx - 2, gy + 6, 0, 3.4);
      }
      g.restore();
    },
  };

  // 4 — Tünel'den sonra, öğle: füniküleri üst istasyonu (Beyoğlu). Tonozlu salona kırmızı vagon yavaşça girer, kapılar
  // açılır, yolcular iner. Kahraman vagonda oturmaya devam eder, dizinde laptop. Vagonun ışığı sönmez, kapılar açık
  // kalır; peronun ucundaki camlı kumanda kabininde okra bir ışık yanar, içinde bir siluet bekler. Zil çalar: kahraman
  // başını kaldırır, iner, kabine elini kaldırır; kabindeki siluet de kaldırır. Vagon boş olarak aşağı iner; kahraman
  // çıkışın öğle ışığına yürür, kapıdan bir an kırmızı nostaljik tramvay geçer.
  const T4 = { park: 18, slope: -0.06, w: 118, h: 46 };
  const t4y = (x) => 196 + (x - T4.park) * T4.slope;   // rayın üstü: sol (tünel) alçak, sağ (peron ucu) yüksek
  // vagon (yan görünüş, rampaya paralel). open: kapıların açıklığı (0-1); inner(g): içeride çizilecekler (yerel koordinat)
  function funiCar(g, x, open, inner) {
    const W = T4.w, H = T4.h, RED = '#a8302a', REDD = '#76201e';
    const WIN = [[6, 18], [46, 26], [92, 20]], DOOR = [28, 76];
    g.save(); g.translate(x, t4y(x)); g.rotate(Math.atan(T4.slope));
    for (const wx of [12, 32, W - 32, W - 12]) A.circle(g, wx, 0.6, 3, '#2a2a2e', null);
    A.box(g, 0, -H, W, H, 3, RED, null);
    rect(g, 0, -H, W, 3, '#e9e2d0'); rect(g, 0, -11, W, 1.4, '#d8b25a'); rect(g, 0, -4, W, 4, REDD);
    // içerisi: sarı, düz ışık; pencere ve kapı boşluklarından görünür
    g.save(); g.beginPath();
    for (const [wx, ww] of WIN) g.rect(wx, -39, ww, 15);
    for (const dx of DOOR) g.rect(dx, -40, 14, 37);
    g.clip();
    rect(g, 0, -H, W, H, HOP.ochreL);
    rect(g, 0, -42, W, 1.2, '#fff4d8');
    rect(g, 0, -7, W, 4, '#9a7a48');
    for (const sx of [2, 50, 94]) { rect(g, sx, -17, 18, 3, HOP.bordo); rect(g, sx + (sx === 94 ? 15 : 0), -27, 3, 10, HOP.bordo); }
    if (inner) inner(g);
    g.restore();
    for (const [wx, ww] of WIN) { g.strokeStyle = REDD; g.lineWidth = 0.6; g.strokeRect(wx, -39, ww, 15); }
    // kapı kanatları: kenara kayar
    const lw = 7 * (1 - open);
    if (lw > 0.2) for (const dx of DOOR) for (const [lx, w] of [[dx, lw], [dx + 14 - lw, lw]]) {
      rect(g, lx, -40, w, 37, RED); if (w > 3) rect(g, lx + 1, -37, w - 2, 11, A.shade(HOP.ochreL, -0.08));
    }
    for (const dx of DOOR) { g.strokeStyle = REDD; g.lineWidth = 0.6; g.strokeRect(dx, -40, 14, 37); }
    A.circle(g, W - 2.5, -14, 1.4, '#f6f2e0', null);
    g.restore();
  }
  SCENES.ara4 = {
    dur: 11.5, amb: 'istasyon',
    cues: [[3.4, 'ding'], [7.0, 'bell'], [9.9, 'ding'], [10.4, 'tram']],
    draw(g, t) {
      const scr = SCREEN.ara4;
      const PY = 198, CAB = [158, 130, 34, 68], EX = [216, 102, 30, 96];   // peron, kumanda kabini, çıkış (x, y, w, h)
      const base = layer('ara4', VW, VH, (b) => {
        // tonoz: gölgede tuğla; tek bir taş kemer kaburgası
        rect(b, 0, 0, VW, VH, '#4e3024');
        for (let y = 6; y < 58; y += 6) rect(b, 0, y, VW, 0.5, 'rgba(20,10,6,0.35)');
        b.strokeStyle = '#a8946e'; b.lineWidth = 2; b.beginPath(); b.moveTo(-20, 60); b.quadraticCurveTo(128, -20, 276, 60); b.stroke();
        // arka duvar: krem sıva, kırmızı bant
        rect(b, 0, 56, VW, PY - 56, '#e6d8bc'); rect(b, 0, 56, VW, 2, '#c8b48e');
        rect(b, 0, 66, VW, 4, '#a8302a'); rect(b, 0, 70, VW, 0.8, '#6a1c18');
        // tuğla nişler
        for (const nx of [40, 98]) {
          b.save(); b.beginPath(); b.moveTo(nx, PY); b.lineTo(nx, 100); b.arc(nx + 14, 100, 14, Math.PI, 0); b.lineTo(nx + 28, PY); b.closePath();
          b.fillStyle = '#8a5640'; b.fill(); b.restore();
          b.strokeStyle = '#c8b48e'; b.lineWidth = 1.6; b.beginPath(); b.moveTo(nx, PY); b.lineTo(nx, 100); b.arc(nx + 14, 100, 14, Math.PI, 0); b.lineTo(nx + 28, PY); b.stroke();
        }
        // tavandan sarkan lambalar: duvara keskin kenarlı açık leke
        for (const lx of [70, 186]) {
          A.lin(b, lx, 0, lx, 44, '#2a1e18', 0.6);
          lightPatch(b, [lx - 3, 58, lx + 3, 58, lx + 22, 128, lx - 22, 128], HOP.cream, 0.55);
          A.circle(b, lx, 46, 2.4, '#fff0c0', null);
        }
        // sol: aşağı inen tünelin ağzı
        b.save(); b.beginPath(); b.moveTo(-30, PY); b.lineTo(-30, 126); b.arc(2, 126, 32, Math.PI, 0); b.lineTo(34, PY); b.closePath(); b.fillStyle = '#1a100c'; b.fill(); b.restore();
        b.strokeStyle = '#c8b48e'; b.lineWidth = 2; b.beginPath(); b.moveTo(34, PY); b.lineTo(34, 126); b.arc(2, 126, 32, 0, -Math.PI / 2, true); b.stroke();
        // çıkış: dışarıda İstiklal'in öğle ışığı
        const [ex, ey, ew, eh] = EX;
        b.save(); b.beginPath(); b.moveTo(ex, ey + eh); b.lineTo(ex, ey + ew / 2); b.arc(ex + ew / 2, ey + ew / 2, ew / 2, Math.PI, 0); b.lineTo(ex + ew, ey + eh); b.closePath(); b.clip();
        rect(b, ex, ey, ew, eh, HOP.cream); rect(b, ex, ey + eh - 24, ew, 24, HOP.creamD);
        rect(b, ex, ey + 18, 7, eh - 42, '#d8c49a'); rect(b, ex + 22, ey + 26, 8, eh - 50, '#cdb98c');
        b.restore();
        b.strokeStyle = '#7a5a40'; b.lineWidth = 2; b.beginPath(); b.moveTo(ex, ey + eh); b.lineTo(ex, ey + ew / 2); b.arc(ex + ew / 2, ey + ew / 2, ew / 2, Math.PI, 0); b.lineTo(ex + ew, ey + eh); b.stroke();
        // ray çukuru ve ray
        lightPatch(b, [-40, t4y(-40) + 1, 150, t4y(150) + 1, 150, PY, -40, PY], '#2a1c14');
        A.lin(b, -40, t4y(-40) + 1.2, 150, t4y(150) + 1.2, '#9aa0aa', 1);
        // kabin: ahşap çerçeve, içi karanlık (ışığı sonra yanar)
        const [cx, cy, cw, ch] = CAB;
        rect(b, cx - 2, cy - 4, cw + 4, 4, '#4a3426');
        rect(b, cx, cy, cw, ch, '#2a3438');
        rect(b, cx, cy + 38, cw, ch - 38, '#5a3e2a');
        // peron: taş zemin, kenar çizgisi; çıkıştan içeri düşen öğle güneşi
        rect(b, 0, PY, VW, VH - PY, '#b4a486'); rect(b, 0, PY, VW, 2, '#d8cab0'); rect(b, 0, PY + 3.4, VW, 1, '#d8b040');
        for (let y = PY + 10; y < VH; y += 10) rect(b, 0, y, VW, 0.5, 'rgba(60,44,30,0.25)');
        lightPatch(b, [ex, PY, ex + ew, PY, ex + ew - 6, VH, ex - 70, VH], HOP.cream, 0.55);
      });
      img(g, base, 0, 0);
      // kumanda kabini: okra ışık yanar, içinde operatör bekler; kahraman el kaldırınca o da kaldırır
      const [cx, cy, cw, ch] = CAB, lit = seg(t, 5.0, 5.4);
      if (lit > 0) {
        g.save(); g.globalAlpha = lit;
        rect(g, cx, cy, cw, 38, HOP.ochre); lightPatch(g, [cx + 2, cy, cx + cw - 2, cy, cx + cw, cy + 38, cx, cy + 38], HOP.ochreL, 0.5);
        rect(g, cx + 2, cy + 30, cw - 4, 2, '#5a3e2a');
        const op = { dir: -1, shirt: '#2e3a40', pants: '#22282c', hair: '#1e2224', skin: '#6a5040', wave: t > 9.0 && t < 9.9, phase: t };
        g.save(); g.beginPath(); g.rect(cx, cy, cw, 38); g.clip();
        figure(g, cx + 22, cy + 50, 34, op);
        A.box(g, cx + 16.5, cy + 16.2, 8, 2.2, 0.6, '#1e2a30', null);   // kasket
        g.restore();
        g.restore();
        lightPatch(g, [cx, PY, cx + cw, PY, cx + cw + 12, 226, cx - 12, 226], HOP.ochreL, 0.3 * lit);
      }
      for (let k = 0; k <= 2; k++) rect(g, cx + k * (cw / 2) - (k === 2 ? 1.4 : 0), cy, 1.4, 38, '#4a3426');
      rect(g, cx, cy + 18, cw, 1.2, '#4a3426');
      // tramvay çıkıştan bir an geçer
      if (t > 10.3 && t < 11.4) {
        const [ex, ey, ew, eh] = EX, tx = lerp(ex + ew + 2, ex - 64, (t - 10.3) / 1.1);
        g.save(); g.beginPath(); g.rect(ex + 1, ey, ew - 2, eh); g.clip();
        rect(g, tx, ey + 40, 62, 40, '#b02a26'); rect(g, tx, ey + 46, 62, 13, HOP.cream);
        for (let k = 0; k < 6; k++) rect(g, tx + 3 + k * 10, ey + 47.5, 7, 10, '#4a4440');
        rect(g, tx, ey + 78, 62, 2, '#3a1a18');
        g.restore();
      }
      // vagon: gelir, durur; kapılar açılır ve açık kalır; sonra boş olarak aşağı iner
      const arrive = 1 - (1 - clamp01(t / 3.2)) ** 2, leave = clamp01((t - 10.1) / 1.4);
      const vx = t < 10.1 ? lerp(-150, T4.park, arrive) : lerp(T4.park, -190, leave * leave);
      const open = seg(t, 3.4, 3.7) * (1 - seg(t, 9.9, 10.15));
      const PASS = [[24, 3.8], [56, 4.3], [62, 4.8]];   // yolcular: içerideki yeri, inme anı
      const sil = { shirt: '#2e3436', pants: '#22282a', hair: '#1a1e20', skin: '#4a4040' };
      const onboard = t < 7.8;
      funiCar(g, vx, open, (q) => {
        for (const [px, te] of PASS) if (t < te) figure(q, px, -4, 36, { ...sil, dir: -1 });
        if (onboard) {
          // kahraman oturuyor, dizinde laptop; zil çalınca başını kaldırır
          const up = seg(t, 7.1, 7.4);
          hero(q, 96, -5, 34, { pose: 'sit', dir: -1, typing: t < 7, phase: t, look: up > 0.5 ? 'up' : 'down' });
          A.box(q, 80, -18.5, 10, 1.6, 0.5, '#c9ccd4', null); A.poly(q, [88, -18.5, 80, -18.5, 79, -26, 87, -26], '#2a2e38', null);
          rect(q, 80.6, -25, 5.6, 5.4, '#bfe8ff');
          screenGlow(q, 96, -5, 34, scr * (1 - up * 0.6), { dir: -1, pose: 'sit', look: up > 0.5 ? null : 'down' });
        }
      });
      // açık kapılardan perona düşen sarı ışık
      if (open > 0) for (const dx of [28, 76]) { const x = vx + dx, y = t4y(x + 7); lightPatch(g, [x, PY, x + 14, PY, x + 22, 216, x - 6, 216], HOP.ochreL, 0.4 * open * (y > 0)); }
      // yolcular (koyu siluetler) inip çıkışa yürür, ışıkta kaybolur
      PASS.forEach(([, te], i) => {
        if (t < te) return;
        const x = T4.park + 35 + (t - te) * 50, a = 1 - clamp01((x - 206) / 22);
        if (a <= 0) return;
        g.save(); g.globalAlpha = a; figure(g, x, 206 + i * 4, 40, { ...sil, pose: 'walk', dir: 1, phase: (t - te) * 1.5 + i * 0.3 }); g.restore();
      });
      // kahraman iner, kabine el kaldırır, sonra çıkışa yürür
      if (!onboard) {
        let hx = 126, hy = 212, pose = 'stand', wave = false;
        if (t < 8.5) { const k = clamp01((t - 7.8) / 0.7); hx = lerp(T4.park + 83, 126, k); hy = lerp(198, 212, k); pose = 'walk'; }
        else if (t < 9.8) wave = t > 8.7 && t < 9.5;
        else { hx = lerp(126, 250, clamp01((t - 9.8) / 1.7)); pose = 'walk'; }
        const a = 1 - clamp01((hx - 212) / 22);
        g.save(); g.globalAlpha = a;
        hero(g, hx, hy, 44, { pose, dir: 1, phase: t * 1.3, bag: true, wave, look: wave ? 'up' : null });
        g.restore();
      }
    },
  };

  // 5 — Yerebatan'dan sonra: kahraman geçidin ucunda diz çökmüş, elinde telefon; suya yalnız ekranın mavi noktası
  // vurur. Uzaktan çizmeli bir görevli yürüyüş yolunda ilerler, sütun diplerindeki lambaları birer birer yakar; en
  // sonunda arkadaki bütün sıra yanar. Sudaki yansımada sütun ormanı okra ışıkla dolar, görevli de yansımada küçük bir
  // figür olarak geçer. Kahraman telefonu kapatır: yansımada mavi nokta kaybolur, okra kalır.
  SCENES.ara5 = {
    dur: 11, amb: 'sarnic',
    cues: [[2.5, 'kapak'], [3.6, 'drip'], [4.6, 'kapak'], [6.6, 'kapak'], [7.5, 'kapak'], [9.2, 'drip']],
    draw(g, t) {
      const scr = SCREEN.ara5;
      const FRONT = [[194, 2.5], [110, 4.6], [26, 6.6]], BACKS = [13, 65, 117, 169, 221], backK = seg(t, 7.5, 7.9);
      const base = layer('ara5', VW, VH, (b) => {
        rect(b, 0, 0, VW, VH, '#0e1a1a');
        for (let row = 0; row < 3; row++) {
          const sc = [0.45, 0.65, 0.9][row], col = ['#142628', '#1a3232', '#284038'][row], step = [34, 52, 84][row];
          for (let x = (row * 13) % step; x < VW + step; x += step) K.column(b, x, 150, sc, col, A.shade(col, 0.25), row === 1 && x > 150 && x < 200);
          b.strokeStyle = col; b.lineWidth = 3 * sc; for (let x = (row * 13) % step; x < VW + step; x += step) { b.beginPath(); b.arc(x + step / 2, 150 - 150 * sc, step / 2, Math.PI, 0); b.stroke(); }
        }
        // taş yürüyüş yolu, sönük lamba gövdeleri
        rect(b, 0, 146, VW, 10, '#2c3032'); rect(b, 0, 146, VW, 1.6, '#424a46');
        for (const [x] of FRONT) rect(b, x - 9, 143, 3, 3, '#4a463c');
        rect(b, 27, 105, 4, 6, '#2e3432'); rect(b, 28.4, 106.4, 1.2, 2, '#4a5a52');   // arka sıranın şalteri
      });
      img(g, base, 0, 0);
      // lambalar: yanınca sütun gövdesinde sert okra şerit, yolda küçük leke
      const lampK = FRONT.map(([, tl]) => seg(t, tl, tl + 0.15));
      if (backK > 0) for (const x of BACKS) {
        lightPatch(g, [x - 3, 150, x + 1.5, 150, x + 1.5, 112, x - 3, 117], HOP.ochre, 0.42 * backK);
        rect(g, x - 6, 146.6, 2, 2, `rgba(232,194,122,${backK})`);
      }
      FRONT.forEach(([x], i) => {
        const k = lampK[i]; if (k <= 0) return;
        lightPatch(g, [x - 4.5, 150, x + 2, 150, x + 2, 96, x - 4.5, 104], HOP.ochre, 0.55 * k);
        lightPatch(g, [x - 4.5, 150, x - 1, 150, x - 1, 112, x - 4.5, 116], HOP.ochreL, 0.5 * k);
        lightPatch(g, [x - 16, 146, x + 4, 146, x + 8, 148, x - 20, 148], HOP.ochreL, 0.5 * k);
        rect(g, x - 9, 143, 3, 3, HOP.ochreL); glow(g, x - 7.5, 144.5, 5, 'rgba(240,200,120,A)', 0.6 * k);
      });
      // görevli: uzaktan gelir, her lambada eğilip yakar, sonda arka sıranın şalterini kaldırır, sonra gider
      const KEYS = [[0.4, 284], [2.1, 200], [2.7, 200], [4.1, 116], [4.8, 116], [6.2, 36], [7.7, 36], [9.8, -24]];
      let ax = KEYS[0][1], walking = false;
      for (let i = 0; i < KEYS.length - 1; i++) {
        const [t0, x0] = KEYS[i], [t1, x1] = KEYS[i + 1];
        if (t >= t0 && t < t1) { ax = lerp(x0, x1, (t - t0) / (t1 - t0)); walking = x0 !== x1; }
        else if (t >= t1) ax = x1;
      }
      const bend = !walking && t > 2.1 && t < 7.0, sw = t > 7.0 && t < 7.7;
      const att = { shirt: '#3e4c50', pants: '#1e2426', hair: '#2a2a2a', skin: '#c8a080', pose: walking ? 'walk' : 'stand', dir: -1, phase: t * 1.3,
        reach: sw ? [14, -96] : bend ? [20, -34] : undefined };
      // su
      g.fillStyle = grad(g, 0, 156, 0, VH, [[0, HOP.petrol], [1, '#0a1e22']]); g.fillRect(0, 156, VW, VH - 156);
      g.save(); g.beginPath(); g.rect(0, 156, VW, 84); g.clip();
      // yansımada okra: yanan her lamba suya uzun bir şerit düşürür; sonda bütün sıra
      FRONT.forEach(([x], i) => { if (lampK[i] > 0) { g.fillStyle = `rgba(200,154,72,${0.4 * lampK[i]})`; for (let y = 158; y < 214; y += 3) g.fillRect(x - 4.5 + Math.sin(y * 0.4 + t * 2) * 0.8, y, 6.5, 2); } });
      if (backK > 0) { g.fillStyle = `rgba(200,154,72,${0.26 * backK})`; for (const x of BACKS) for (let y = 158; y < 196; y += 3) g.fillRect(x - 3 + Math.sin(y * 0.5 + t * 2) * 0.6, y, 4.5, 2); g.fillStyle = `rgba(200,154,72,${0.06 * backK})`; g.fillRect(0, 156, VW, 84); }
      // ters görüntüler: görevli ve diz çökmüş kahraman (hafif dalgayla)
      const phoneK = 1 - seg(t, 8.5, 8.8), rx = 86, ry = 156;
      g.save(); g.globalAlpha = 0.35; g.translate(0, ry * 2 - 1); g.scale(1, -1); figure(g, ax, 147, 40, att); g.restore();
      g.save(); g.globalAlpha = 0.5;
      for (let y = 0; y < 60; y += 2) {
        const dx = Math.sin(y * 0.5 + t * 3) * 0.6;
        g.save(); g.beginPath(); g.rect(0, ry + y, VW, 2); g.clip(); g.translate(dx, ry * 2); g.scale(1, -1);
        hero(g, rx, ry, 44, { pose: 'kneel', dir: 1, reach: phoneK > 0 ? [22, -30] : [24, -14] });
        g.restore();
      }
      g.restore();
      // telefonun mavi noktası suda
      if (phoneK > 0) { glow(g, rx + 9.7, 169.2, 5, 'rgba(160,215,255,A)', 0.6 * phoneK); A.circle(g, rx + 9.7, 169.2, 0.9, `rgba(200,236,255,${phoneK})`, null); }
      g.restore();
      // tavandan damlalar
      for (let i = 0; i < 3; i++) { const k = ((t * 0.7 + i * 0.37) % 1); A.circle(g, 60 + i * 70, 20 + k * 136, 0.8, 'rgba(180,230,230,0.7)', null); }
      figure(g, ax, 147, 40, att);
      A.box(g, ax - 3.4, 141.4, 4.6, 5.4, 0.6, '#14181a', null);   // çizmeler
      // kahraman kenarda diz çökmüş, elinde telefon
      hero(g, rx, 156, 44, { pose: 'kneel', dir: 1, look: phoneK > 0.5 ? 'down' : null, reach: phoneK > 0 ? [22, -30] : [24, -14] });
      if (phoneK > 0) rect(g, rx + 8.4, 142.2, 2.8, 1.6, '#bfe8ff');
      screenGlow(g, rx, 156, 44, scr * phoneK, { dir: 1, pose: 'sit', look: 'down' });   // diz çökmüş: oturur gibi alçak
    },
  };

  // 7 — Köprüden sonra: gece otobüsü Anadolu yakasına geçiyor. Kahraman geriye dönük oturmuş, laptopta yazıyor.
  // Köprüde otobüs, şeridi kapatılmış bir bölümün yanından yavaşlayarak geçer: koni sırası, yelekli iki figür, yanıp
  // sönen turuncu ikaz lambaları otobüsün içinde ritmik bir ışık gezdirir. Kahraman ekrandan başını kaldırıp cama döner,
  // laptopu erken kapatır. Turuncu ışık uzaklaşır, tepede Çamlıca belirir; çantasını alıp ayağa kalkar ve durak
  // düğmesine basar: kendi yakasında inecek.
  SCENES.ara7 = {
    dur: 14, amb: 'kopru',
    cues: [[0.5, 'keys'], [1.8, 'keys'], [2.9, 'beep'], [3.9, 'beep'], [4.9, 'beep'], [6.5, 'kapak'], [10.2, 'durak']],
    draw(g, t) {
      const scr = SCREEN.ara7;
      // otobüsün hızı: kapalı şeridin yanında yavaşlar, sonda durağa yaklaşıp yavaşlar; manzara alınan yol (s) ile kayar
      const vAt = (u) => (1 - 0.55 * Math.sin(Math.PI * clamp01((u - 2.2) / 4)) ** 2) * Math.max(0, 1 - 0.32 * Math.max(0, u - 11.5));
      let s = 0; for (let u = 0; u < t; u += 0.02) s += vAt(u) * Math.min(0.02, t - u);
      const sp = vAt(t);
      const shake = (Math.sin(t * 31) * 0.3 + Math.sin(t * 7) * 0.4) * sp;
      // kamera yavaşça kahramana yaklaşır
      const z = lerp(1, 1.08, seg(t, 2.5, 13.5)), fx = 140, fy = 150;
      g.save(); g.translate(fx, fy); g.scale(z, z); g.translate(-fx, -fy);
      // dışarısı: sade petrol gecesi, köprü halatları akıp gider; karşı kıyıda seyrek, sessiz birkaç ışık
      hopperNight(g, VW, 130, HOP.petrolL);
      const r = A.rng(5);
      for (let i = 0; i < 12; i++) { const x = (r() * 400 - s * 6) % 400, y = 92 + r() * 22; rect(g, (x + 400) % 400 - 40, y, 1.2, 1, HOP.ochreL); }
      g.fillStyle = HOP.petrolD; g.beginPath(); g.moveTo(0, 100); g.quadraticCurveTo(128, 80, 256, 96); g.lineTo(256, 130); g.lineTo(0, 130); g.closePath(); g.fill();
      // köprü biter: halatlar silinir, yakındaki mahallenin ışıkları ve tepede Çamlıca Kulesi belirir
      const br = 1 - seg(t, 6, 7.6), near = seg(t, 6.4, 8.4);
      const tx = 214 - (s - 6) * 5;
      if (near > 0) {
        g.globalAlpha = near; SC.pen(null);
        K.camlicaTower(g, tx, 98, 0.2, { wall: '#2a5058', wallD: '#1e4048', glass: '#2f6470', band: '#4a7a7a' });
        if (Math.floor(t * 1.6) % 2) A.circle(g, tx, 98 - 0.2 * 172, 0.9, '#d8584a', null);
        g.globalAlpha = 1;
      }
      // kapatılmış şerit: ikaz römorku, koni sırası, yelekli iki figür (karşı şeritte, halatlardan yavaş kayar)
      const blink = Math.floor(t * 3) % 2, CL = 436 - s * 90, CR = CL + 130;
      if (br > 0 && CR > -30 && CL < VW + 30) {
        g.globalAlpha = br;
        A.box(g, CL - 18, 112, 12, 9, 1, '#1e2a2e', null); A.lin(g, CL - 12, 121, CL - 12, 127, '#1e2a2e', 1);
        for (const [k, dx] of [[0, -15], [1, -9.6]]) {
          const on = (blink + k) % 2;
          A.circle(g, CL + dx, 115.6, 1.6, on ? '#ffb040' : '#5a3a1a', null);
          if (on) glow(g, CL + dx, 115.6, 8, 'rgba(255,170,60,A)', 0.55);
        }
        for (let x = CL; x < CR; x += 9) { A.poly(g, [x - 1.8, 128, x + 1.8, 128, x + 0.6, 122, x - 0.6, 122], '#e07a2a', null); rect(g, x - 1.2, 124.4, 2.4, 0.9, '#f0ece0'); }
        for (const [dx, hold] of [[42, true], [88, false]]) {
          figure(g, CL + dx, 128, 17, { dir: -1, shirt: '#e8782a', shirtD: '#c4602a', pants: '#2a3038', hair: '#e8e4d8', skin: '#c8a080', hold });
          if (hold) A.circle(g, CL + dx - 1.9, 121, 0.9, '#fff4d0', null);
        }
        g.globalAlpha = 1;
      }
      if (br > 0) {
        g.globalAlpha = br;
        g.strokeStyle = 'rgba(200,214,196,0.35)'; g.lineWidth = 0.8;
        for (let i = 0; i < 8; i++) { const x = ((i * 40 - s * 160) % 320 + 320) % 320 - 30; g.beginPath(); g.moveTo(x, 20); g.lineTo(x + 30, 130); g.stroke(); }
        g.strokeStyle = 'rgba(214,224,200,0.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 30); g.quadraticCurveTo(128, 54, 256, 24); g.stroke();
        g.globalAlpha = 1;
      }
      if (near > 0) {
        g.globalAlpha = near;
        const sc = s * 30, j0 = Math.floor((sc - 20) / 16), hof = (j) => 103 + (((j * 7919) % 5) + 5) % 5 * 3;
        g.fillStyle = '#10282e'; g.beginPath(); g.moveTo(-20, 130);
        for (let j = j0; j < j0 + 20; j++) { const x = j * 16 - sc; g.lineTo(x, hof(j)); g.lineTo(x + 15, hof(j)); }
        g.lineTo(VW + 20, 130); g.closePath(); g.fill();
        for (let j = j0; j < j0 + 20; j++) {
          const x = j * 16 - sc;
          // binaların çoğu karanlık; arada bir tek pencere yanar
          for (let w = 0; w < 3; w++) if ((((j * 31 + w * 17) % 11) + 11) % 11 === 0) rect(g, x + 2 + w * 4.6, hof(j) + 4 + (w % 2) * 5, 2.4, 2.4, HOP.ochre);
        }
        g.globalAlpha = 1;
      }
      for (let i = 0; i < 6; i++) { const x = ((i * 52 - s * 160) % 312 + 312) % 312 - 28; rect(g, x, 118, 6, 1.4, HOP.ochre); }
      g.save(); g.translate(0, shake);
      // otobüsün içi: floresan ışığı havada değil, düz renk alanlarında; koltukların altında sert gölge
      rect(g, 0, 0, VW, 14, HOP.sageL); rect(g, 0, 12, VW, 3, HOP.cream);
      for (const x of [0, 82, 168]) rect(g, x, 14, 6, 120, HOP.sageD);
      rect(g, 0, 130, VW, 110, HOP.sage);
      rect(g, 0, 130, VW, 3, HOP.sageD);
      // tavandaki ışığın duvarın üst yarısına düşen açık, keskin kenarlı bandı ve koyu zemin
      lightPatch(g, [0, 133, VW, 133, VW, 158, 0, 158], HOP.sageL, 0.55);
      rect(g, 0, 190, VW, 50, HOP.sageD);
      for (const x0 of [18, 112, 192]) lightPatch(g, [x0 - 2, 190, x0 + 30, 190, x0 + 40, 199, x0 + 8, 199], HOP.ink, 0.28);
      A.lin(g, 0, 40, VW, 40, HOP.sageL, 1.2);
      // tutunma direği ve durak düğmesi (basılınca yanar)
      A.box(g, 158.6, 14, 2.8, 176, 1.2, '#d8c24a', A.K, 0.5);
      const pressed = t >= 10.2;
      A.box(g, 156.4, 142.6, 7.2, 7.4, 1.8, '#ece6d4', A.K, 0.5);
      if (pressed) glow(g, 160, 146.3, 6, 'rgba(255,80,60,A)', 0.45 + 0.2 * Math.sin(t * 9));
      A.circle(g, 160, 146.3, 2.1, pressed ? '#ff5a46' : '#a82a2a', A.K, 0.4);
      // koltuklar: gece otobüsünde yalnız kahraman var, öbür koltuklar boş
      for (const x of [40, 214]) { A.box(g, x - 22, 136, 8, 42, 3, HOP.bordo); A.box(g, x - 22, 172, 30, 7, 3, HOP.bordo); }
      A.box(g, 134, 136, 8, 42, 3, HOP.bordo); A.box(g, 112, 172, 30, 7, 3, HOP.bordo);
      if (t < 9.5) {
        // oturuyor, geriye (geldiği yakaya) dönük; dizinde laptop. Turuncu ışık gelince başını kaldırıp cama döner
        const away = t > 3.1 && t < 8.7, lid = seg(t, 6.2, 6.9);
        A.box(g, 100, 176, 10, 14, 3, '#3a3440');
        hero(g, 134, 188, 46, { pose: 'sit', dir: -1, bag: false, typing: t < 2.9, phase: t, away, look: away ? null : 'down' });
        A.box(g, 121, 174, 11, 2, 0.6, '#c9ccd4', A.K, 0.5);
        const ly = lerp(166, 172.6, lid), lx = lerp(-2, 0, lid);
        A.poly(g, [130, 174, 121, 174, 121 + lx, ly, 130 + lx, ly], lid < 1 ? '#2a2e38' : '#9aa0aa', A.K, 0.5);
        if (lid < 1) glow(g, 126, 167, 13, 'rgba(160,220,255,A)', 0.45 * (1 - lid));
        screenGlow(g, 134, 188, 46, scr * (1 - lid) * (away ? 0.3 : 1), { dir: -1, pose: 'sit', look: away ? null : 'down' });
      } else {
        // ayakta, çantası sırtında, yüzü gidilen yöne: direğe uzanıp düğmeye basar, sonra direğe tutunur
        const press = seg(t, 9.8, 10.2) * (1 - seg(t, 10.5, 10.9));
        hero(g, 148, 189, 46, { pose: 'stand', dir: 1, bag: true, reach: [26, lerp(-72, -91, press)] });
      }
      // ikaz lambalarının turuncusu otobüsün içinde gezinir (duvarda ve koltuklarda keskin kenarlı leke)
      const cx = CL - 12, inK = br * clamp01(1 - Math.abs(cx - 128) / 190);
      if (inK > 0 && blink) {
        const ix = cx + 70;
        lightPatch(g, [ix - 40, 133, ix + 10, 133, ix + 44, 190, ix - 6, 190], '#f0902a', 0.3 * inK);
        lightPatch(g, [ix - 26, 14, ix + 12, 14, ix + 20, 40, ix - 18, 40], '#f0902a', 0.22 * inK);
      }
      g.restore();
      g.restore();
    },
  };

  // 8 — Şişli'den sonra, akşam: kahraman boşalmış ofiste tek başına. Cam cephenin ardında karşı plaza; ışıkları teker
  // teker bir temizlik görevlisi söndürür: her pencerede arabasıyla bir an görünür, sonra ışık söner. Son yanık pencere
  // onun katıdır; el sallar, kahraman da sallar. Sonra kahraman masa lambasını değil, ekranın parlaklığını kısar:
  // yüzündeki mavi yarıya iner, lambanın okrası yüzüne çıkar. Görevli son ışığı da söndürür.
  // karşı plazanın pencereleri: [satır, sütun, sönme anı]; SP: görevlinin katı (en son söner)
  const A8 = { LIT: [[0, 0, 1.0], [2, 4, 1.6], [0, 3, 2.2], [3, 1, 2.8], [1, 0, 3.4], [2, 2, 4.0], [0, 4, 4.6], [1, 1, 5.3], [2, 0, 6.0], [3, 4, 6.8]], SP: [1, 3, 10.4] };
  SCENES.ara8 = {
    dur: 11.5, amb: 'mesai',
    cues: A8.LIT.map((l) => [l[2], 'salter']).concat([[A8.SP[2], 'salter']]),
    draw(g, t) {
      const scr = SCREEN.ara8;
      const base = layer('ara8' + dayKey(), VW, VH, (b) => {
        b.fillStyle = grad(b, 0, 0, 0, 120, [[0, HOP.petrolD], [0.6, HOP.petrol], [1, '#a08458']]); b.fillRect(0, 0, VW, 120);
        rect(b, 0, 120, VW, 120, HOP.ink);
        moonIn(b, 'aksamustu', 222, 110, 14, 6);
        // karşı plaza: koyu petrol cephe; günün son ışığı yalnız tepesine keskin bir şerit olarak düşer
        rect(b, 18, 22, 222, 218, '#1c3a40');
        lightPatch(b, [18, 24, 240, 24, 240, 30, 18, 40], HOP.ochre, 0.3);
        rect(b, 14, 18, 230, 6, HOP.petrolD);
      });
      img(g, base, 0, 0);
      // temizlik görevlisi ve arabası (küçük siluet)
      const cleaner = (x, by, o) => {
        A.box(g, x + 7, by - 4.4, 6, 4, 0.6, '#3a5a6a', null); rect(g, x + 7.6, by - 6.4, 1, 2, '#2a3a44'); A.circle(g, x + 8.6, by - 0.2, 0.7, '#1a2226', null); A.circle(g, x + 12, by - 0.2, 0.7, '#1a2226', null);
        figure(g, x, by, 18, Object.assign({ dir: 1, shirt: '#5a7a8a', pants: '#2e3c44', hair: '#2a2020', skin: '#c89878', hold: true }, o));
      };
      const [SR, SC2, SOFF] = A8.SP;
      for (let row = 0; row < 4; row++) for (let col = 0; col < 5; col++) {
        const x = 30 + col * 42, y = 34 + row * 40, w = 32, h = 28;
        const special = row === SR && col === SC2;
        const L = special ? A8.SP : A8.LIT.find((l) => l[0] === row && l[1] === col);
        const on = L && t < L[2];
        rect(g, x - 2, y - 2, w + 4, h + 4, HOP.petrolD);
        if (!on) { rect(g, x, y, w, h, '#18302f'); rect(g, x, y, w, 1.2, 'rgba(160,190,170,0.12)'); continue; }
        // içerisi düz renk alanları: duvar, zemin, tavan lambasının duvara ve yere düşen keskin ışığı
        rect(g, x, y, w, h, special ? HOP.sage : '#8a8462');
        rect(g, x, y + h * 0.72, w, h * 0.28, special ? HOP.ochre : '#7a6a44');
        lightPatch(g, [x + 6, y, x + 22, y, x + 26, y + h * 0.72, x + 2, y + h * 0.72], special ? HOP.cream : '#b0a274', 1);
        lightPatch(g, [x + 2, y + h * 0.72, x + 26, y + h * 0.72, x + 30, y + h, x, y + h], special ? HOP.ochreL : '#9a8656', 1);
        rect(g, x + 2, y + 19, 18, 1.6, special ? HOP.bordoD : '#4a4436');
        if (special || (row === 1 && col === 1) || (row === 2 && col === 0)) { rect(g, x + 5, y + 14, 6, 5, '#22282a'); rect(g, x + 6, y + 15, 4, 3, '#8aa8a0'); }
        g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
        if (special) {
          // görevlinin katı: arabasıyla gelir, el sallar, sonra ışığı söndürür
          const k = seg(t, 7.0, 7.7), wave = t > 7.9 && t < 9.7;
          if (t > 7.0) cleaner(lerp(x - 8, x + 14, k), y + h, { pose: k > 0 && k < 1 ? 'walk' : 'stand', phase: t * 1.4, wave, dir: wave ? -1 : 1, hold: !wave, reach: t > 10.0 ? [10, -78] : undefined });
        } else if (t > L[2] - 0.6) cleaner(x + 18, y + h, { reach: t > L[2] - 0.2 ? [10, -78] : undefined });
        g.restore();
        // sönmeden hemen önce kısa bir titreme
        if (t > L[2] - 0.12) rect(g, x, y, w, h, 'rgba(20,40,40,0.5)');
      }
      // bu taraf: boşalmış ofis; cam cephenin dikmeleri, masa, kapanmış ekranlar, tek masa lambası
      const fl = layer('ara8on', VW, VH, (b) => {
        for (const x of [0, 128, 252]) rect(b, x, 0, 6, 196, '#203436');
        rect(b, 0, 0, VW, 10, '#28403e'); rect(b, 0, 194, VW, 4, '#28403e');
        rect(b, 0, 198, VW, 42, '#3a4640'); rect(b, 0, 198, VW, 1.4, '#56625a');
        // masa
        rect(b, 20, 186, 150, 5, HOP.creamD); for (const x of [24, 164]) A.lin(b, x, 191, x, 230, '#7a8278', 2);
        for (const x of [120, 146]) { A.box(b, x, 166, 18, 14, 1, '#141a1a', A.K, 0.5); rect(b, x + 7, 180, 3, 6, '#4a5450'); }
        // boş sandalyeler, geri itilmiş
        for (const x of [190, 226]) { A.box(b, x, 196, 16, 4, 1.4, '#22282a', A.K, 0.5); A.box(b, x + 12, 178, 4, 18, 1.4, '#22282a', A.K, 0.5); A.lin(b, x + 8, 200, x + 8, 222, '#22282a', 1.4); }
      });
      // camda odanın soluk yansıması
      g.fillStyle = 'rgba(200,220,200,0.05)'; g.fillRect(0, 0, VW, 196);
      img(g, fl, 0, 0);
      // masa lambası: ışık havada değil, masaya ve yere keskin kenarlı leke olarak düşer
      lightPatch(g, [26, 186, 78, 186, 78, 191, 26, 191], HOP.ochreL, 0.85);
      lightPatch(g, [18, 199, 84, 199, 104, 240, 2, 240], HOP.ochre, 0.4);
      A.lin(g, 40, 186, 36, 172, '#22282a', 1.2); A.lin(g, 36, 172, 44, 166, '#22282a', 1.2); A.poly(g, [42, 162, 52, 165, 50, 170, 40, 167], HOP.bordo, A.K, 0.4);
      glow(g, 47, 169, 6, 'rgba(255,214,140,A)', 0.7);
      // kahraman laptopunun başında; görevli el sallayınca o da sallar; sonra ekranın parlaklığını kısar
      const waving = t > 8.3 && t < 9.9, dim = seg(t, 9.9, 10.6);
      A.box(g, 52, 206, 22, 4, 1.4, '#22282a', A.K, 0.5); A.lin(g, 63, 210, 63, 230, '#22282a', 1.6);
      hero(g, 62, 208, 46, { pose: 'desk', dir: 1, wave: waving, typing: !waving && t < 9.9, phase: t, look: waving ? 'up' : 'down' });
      A.box(g, 80, 184, 12, 2, 0.6, '#c9ccd4', A.K, 0.5); A.poly(g, [82, 184, 92, 184, 94, 175, 84, 175], '#22282a', A.K, 0.5);
      A.poly(g, [83.4, 183, 91.4, 183, 93, 176.2, 85, 176.2], `rgba(190,232,255,${lerp(0.55, 0.22, dim)})`, null);
      glow(g, 86, 180, 6, 'rgba(170,230,215,A)', 0.45 * (1 - 0.5 * dim));
      screenGlow(g, 62, 208, 46, scr * (1 - 0.5 * dim), { dir: 1, pose: 'desk', look: waving ? null : 'down' });
      if (dim > 0) A.circle(g, 64.6, 175.8, 3, `rgba(232,194,122,${0.5 * dim})`, null);   // lambanın okrası yüzüne çıkar
    },
  };

  // Ataşehir'den sonra — gece, finans merkezinin meydanı: fidye yazılımı kuleleri karartmış, cephedeki LED pano ölü bir
  // kırmızıya kilitlenmiş; laptopun ışığı da kahramanın yüzüne kırmızı vurur. Kahraman alçak duvarda son satırları yazar;
  // ekranında ve panoda ince bir çubuk dolar. Lobi camının ardında kafa lambalı bir gece teknisyeni sigorta panosunun
  // önünde bekler; çubuk dolduğu anda kolu kaldırır: lobi yanar, kuleler kat kat yanar (seyrek, tek tük pencere), pano
  // sıcak bir renge döner. İki eylem aynı genel planda, aynı anda olur; vurgu yok. Teknisyen panoyu kapatıp çıkar.
  // Gece bekçisi iki ince belli çayla gelir, yan yana otururlar. Uzakta tepede Çamlıca Kulesi'nin ışığı yanıp söner.
  SCENES.atasehir = {
    dur: 13.5, amb: 'finans', cues: [[0.6, 'keys'], [1.7, 'keys'], [3.0, 'keys'], [5.8, 'salter'], [9.6, 'kapak']],
    draw(g, t) {
      const scr = SCREEN.atasehir;
      const TW = [[6, 60, 34], [86, 166, 16], [174, 214, 64]];   // kuleler: sol, orta (LED panolu), sağ
      const TC = [['#173842', '#1f4650'], ['#1b3e48', '#24505a'], ['#132f38', '#1a3c46']];   // kule yüzleri: gölge, ışık alan kenar
      const P = [112, 44, 32, 20];   // LED pano: x, y, w, h
      const LB = [100, 170, 52, 26];  // lobi camı: x, y, w, h
      const ON = 5.8;                 // şalter: çubuk dolar, teknisyen kolu kaldırır
      const FX = 20, S = 0.8;        // ön plan küçültülür: duvar ve figürler (FX, 214) çevresinde S ile ölçeklenir
      const base = layer('atasehir' + dayKey(), VW, VH, (b) => {
        hopperNight(b, VW, 200, '#3a5a58');
        const r = A.rng(14); for (let i = 0; i < 4; i++) A.circle(b, 20 + r() * 220, 4 + r() * 24, 0.4, 'rgba(240,230,200,0.6)', null);
        moonIn(b, 'gece', 244, 160, 14, 6);
        // uzakta tepede Çamlıca Kulesi
        b.fillStyle = '#12303a'; b.beginPath(); b.moveTo(190, 200); b.quadraticCurveTo(236, 158, 262, 170); b.lineTo(262, 200); b.closePath(); b.fill();
        K.camlicaTower(b, 238, 170, 0.36, { wall: '#4a6a68', wallD: '#3a5856', glass: '#1e4650', band: '#7a9a88', lit: '#e8c27a' });
        // kuleler: düz renk kütleler, bir kenarı biraz daha açık
        for (let k = 0; k < TW.length; k++) {
          const [x0, x1, top] = TW[k];
          rect(b, x0, top, x1 - x0, 200 - top, TC[k][0]); rect(b, x1 - 6, top, 6, 200 - top, TC[k][1]);
          rect(b, (x0 + x1) / 2 - 3, top - 5, 6, 5, TC[k][0]);
        }
        // LED panonun çerçevesi (küçük, cephenin bir parçası)
        rect(b, P[0] - 1, P[1] - 1, P[2] + 2, P[3] + 2, '#0c1a1e');
        // orta kulenin lobisi (ışığı sonra yanar)
        rect(b, LB[0] - 1, LB[1] - 1, LB[2] + 2, LB[3] + 1, '#0a181c');
        rect(b, LB[0], LB[1], LB[2], LB[3], '#0e2228');
        // meydan: düz renk; duvar sade beton
        rect(b, 0, 196, VW, 44, '#22383a'); rect(b, 0, 196, VW, 1, '#2e4846');
        rect(b, FX, 214 - 8 * S, 120 * S, 12 * S, '#5a6a64'); rect(b, FX, 214 - 8 * S, 120 * S, 1, '#7a8a80');
      });
      img(g, base, 0, 0);
      // kuleler kat kat yeniden yanar (aşağıdan yukarı, kule kule) — ama seyrek: tek tük pencere
      for (let k = 0; k < TW.length; k++) {
        const [x0, x1, top] = TW[k], r = A.rng(70 + k);
        for (let y = 196 - 7, f = 0; y > top + 2; y -= 7, f++) {
          const on = t > ON + 0.1 + k * 0.45 + f * 0.07;
          for (let x = x0 + 3; x < x1 - 4; x += 6) {
            const lit = r() < 0.09, warm = r() < 0.85;
            if (!on || !lit) continue;
            if (k === 1 && y > P[1] - 8 && y < P[1] + P[3] + 2 && x > P[0] - 4 && x < P[0] + P[2] + 2) continue;
            if (k === 1 && y > LB[1] - 8) continue;
            g.fillStyle = warm ? HOP.ochreL : '#a8c8b8'; g.fillRect(x, y + 1, 3.4, 3.6);
          }
        }
        // ikaz lambası hep yanar
        A.circle(g, (x0 + x1) / 2, top - 6, 0.9, Math.floor(t * 1.6 + k) % 2 ? '#d84a3a' : '#5a1a1a', null);
      }
      // LED pano: ölü kırmızı düz renk → kararır, ince çubuk dolar → sıcak renk (simge yok)
      const [px, py, pw, ph] = P, bar = seg(t, 3.8, ON);
      rect(g, px, py, pw, ph, '#05090a');
      if (t < 3.6) {
        g.globalAlpha = (1 - seg(t, 3.0, 3.6)) * (0.85 + 0.15 * (Math.floor(t * 1.4) % 2)); rect(g, px, py, pw, ph, '#8a1e22'); g.globalAlpha = 1;
      } else if (t < ON + 0.4) {
        g.globalAlpha = seg(t, 3.6, 3.8) * (1 - seg(t, ON, ON + 0.4));
        rect(g, px + 4, py + ph - 6, (pw - 8) * bar, 1.4, HOP.ochre);
        g.globalAlpha = 1;
      }
      if (t > ON) {
        g.globalAlpha = seg(t, ON + 0.1, ON + 0.8);
        rect(g, px, py, pw, ph, HOP.ochre); rect(g, px, py + ph * 0.62, pw, ph * 0.38, HOP.sageL);
        g.globalAlpha = 1;
      }
      // lobi: önce karanlık, teknisyenin kafa lambası panoya vurur; şalter kalkınca içi okra yanar ve meydana leke düşer
      const [lx, ly, lw, lh] = LB, lob = seg(t, ON, ON + 0.25);
      if (lob > 0) {
        g.globalAlpha = lob; rect(g, lx, ly, lw, lh, HOP.ochre); lightPatch(g, [lx + 4, ly, lx + 30, ly, lx + 36, ly + lh, lx, ly + lh], HOP.ochreL, 0.55); g.globalAlpha = 1;
        lightPatch(g, [lx, 196, lx + lw, 196, lx + lw + 24, 226, lx + 8, 226], '#c8a868', 0.28 * lob);
      }
      g.save(); g.beginPath(); g.rect(lx, ly, lw, lh); g.clip();
      const PN = [lx + 40, ly + 8];   // sigorta panosu (kapağı açık)
      const shut = seg(t, 7.6, 8.0);
      rect(g, PN[0], PN[1], 7, 10, '#5a6a6a'); rect(g, PN[0] + 1, PN[1] + 1, 5, 8, '#2a3434');
      const lever = t > ON - 0.15 ? -1 : 1;
      rect(g, PN[0] + 2.6, PN[1] + 4.6 + lever * 1.8 - 0.8, 1.6, 2.2, '#3ab06a');
      if (shut > 0) rect(g, PN[0], PN[1], 7 * shut, 10, '#6a7a7a'); else rect(g, PN[0] + 7, PN[1], 4, 10, '#6a7a7a');
      const tw = seg(t, 8.1, 9.3), tX = lerp(PN[0] - 5, lx - 8, tw), tBy = ly + lh;
      const arm = t > ON - 0.5 && t < ON + 0.3 ? [34, lerp(-46, -66, seg(t, ON - 0.4, ON - 0.1))] : t < ON ? [34, -46] : undefined;
      figure(g, tX, tBy, 19, { dir: tw > 0 ? -1 : 1, pose: tw > 0 && tw < 1 ? 'walk' : 'stand', phase: t * 1.4, shirt: '#3e4a56', pants: '#262e36', hair: '#2a2a2c', skin: '#c89878', reach: tw > 0 ? undefined : arm });
      // kafa lambası: koyu lobide panoya kısa bir ışık konisi
      const hx0 = tX + (tw > 0 ? -1.2 : 1.2), hy0 = tBy - 17.4;
      A.circle(g, hx0, hy0 - 0.4, 0.7, '#fff8e0', null);
      if (tw <= 0) lightPatch(g, [hx0, hy0 - 1, PN[0] + 7, PN[1] - 1, PN[0] + 7, PN[1] + 11, hx0, hy0 + 0.6], '#f4ecd0', 0.35 * (1 - lob * 0.7));
      g.restore();
      for (let k = 1; k < 4; k++) rect(g, lx + k * (lw / 4), ly, 0.8, lh, '#0a181c');
      // Çamlıca'nın ışığı: sonda yanıp söner (küçük nokta)
      const cl = 0.4 + 0.6 * seg(t, 10.6, 11.4) * (0.6 + 0.4 * Math.sin(t * 5));
      glow(g, 238, 117, 4, 'rgba(232,194,122,A)', cl * 0.8);
      A.circle(g, 238, 117, 1, '#f4e4c0', null);
      // ön plan: duvar, kahraman, bekçi — küçük ve solda; meydanın çoğu boş kalır
      g.save(); g.translate(FX, 214); g.scale(S, S); g.translate(-FX, -214);
      // kahraman: duvarda laptopla; çay gelince kapağı kapatır. Ekran önce kırmızı, sonra çubuk, şalterle ılık.
      const tea = t > 10.2, red = 1 - seg(t, 3.0, 3.6), warm = seg(t, ON, ON + 0.6);
      if (t < 9.6) {
        if (red > 0) glow(g, 76, 186, 14, 'rgba(200,40,40,A)', 0.45 * red);
        if (warm > 0) glow(g, 76, 186, 14, 'rgba(232,194,122,A)', 0.4 * warm);
      }
      hero(g, 64, 214, 44, { pose: 'sit', dir: 1, typing: t < 5.6 || (t > 6.6 && t < 9.4), phase: t, look: 'down' });
      if (t < 9.6) {
        A.box(g, 72, 196, 12, 2, 0.6, '#c9ccd4', null); A.poly(g, [74, 196, 84, 196, 86, 187, 76, 187], '#2a2e38', null);
        const scrCol = red > 0.5 ? '#c83030' : warm > 0.5 ? HOP.ochreL : '#141c20';
        A.poly(g, [75.2, 195, 83.2, 195, 85, 188, 77, 188], scrCol, null);
        if (red <= 0.5 && warm <= 0.5) rect(g, 76.6, 193, 7 * bar, 0.9, HOP.ochre);
        if (red < 1) screenGlow(g, 64, 214, 44, scr * (1 - red), { dir: 1, pose: 'sit', look: 'down' });
      } else A.box(g, 72, 195, 12, 3, 0.8, '#c9ccd4', null);
      // gece bekçisi: koyu üniforma, kasket; tepside iki çay
      const wk = seg(t, 7.4, 10.0), gx = lerp(330, 108, wk), sit = t > 10.2;
      const guard = { shirt: '#2e4654', shirtD: '#22363f', pants: '#1e2c32', hair: '#a8a8ae', skin: '#d8a888' };
      if (!sit) figure(g, gx, 214, 46, { ...guard, pose: wk > 0 && wk < 1 ? 'walk' : 'stand', dir: -1, phase: t * 1.5 });
      else figure(g, 108, 214, 46, { ...guard, pose: 'sit', dir: -1, phase: t });
      const hx = sit ? 108 - 2.8 : gx - 0.9, hy = sit ? 214 - 32.2 : 214 - 41.4;   // başın merkezi (figure: u = 0.46)
      A.box(g, hx - 4.2, hy - 5.6, 8.4, 3, 1, '#1c2c32', null);   // kasket ve arması
      A.box(g, hx - 6.6, hy - 3.4, 4.4, 1.2, 0.5, '#142226', null); A.circle(g, hx, hy - 4.2, 0.7, HOP.ochre, null);
      // çay bardakları
      const glass = (x, y) => {
        A.poly(g, [x - 1.8, y - 5, x + 1.8, y - 5, x + 1, y - 2.6, x + 1.8, y, x - 1.8, y, x - 1, y - 2.6], 'rgba(200,90,40,0.85)', null);
        A.box(g, x - 2.6, y, 5.2, 1, 0.4, '#e8e4dc', null);
        for (let k = 0; k < 2; k++) { const ph = (t * 0.7 + k * 0.5) % 1; g.strokeStyle = `rgba(255,255,255,${0.4 * (1 - ph)})`; g.lineWidth = 0.5; g.beginPath(); g.moveTo(x, y - 6 - ph * 6); g.quadraticCurveTo(x + 1.6, y - 8 - ph * 6, x, y - 10 - ph * 6); g.stroke(); }
      };
      if (!tea) { if (wk > 0) { A.box(g, gx - 16, 214 - 29, 12, 1.4, 0.6, '#c8ccd4', null); glass(gx - 13, 214 - 29); glass(gx - 7, 214 - 29); } }
      else { glass(84, 206); glass(95, 206); }   // duvarın üstünde, ikisinin arasında
      g.restore();
      birds(g, t, 50, 2, '#10262c', 8);
    },
  };

  // ince belli çay bardağı (by: dibi), buharıyla
  function teaGlass(g, x, by, s, t, steam) {
    A.poly(g, [x - 2 * s, by, x + 2 * s, by, x + 1.2 * s, by - 5 * s, x + 2.2 * s, by - 9 * s, x - 2.2 * s, by - 9 * s, x - 1.2 * s, by - 5 * s], 'rgba(190,60,24,0.92)', A.K, 0.4);
    rect(g, x - 2.2 * s, by - 9 * s, 4.4 * s, 1 * s, 'rgba(255,255,255,0.5)');
    if (steam) {
      g.strokeStyle = `rgba(255,255,255,${0.35 * steam})`; g.lineWidth = 0.6;
      for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(x - 0.6 + k * 1.2, by - 10 * s); g.quadraticCurveTo(x - 2 + k * 2 + Math.sin(t * 2.2 + k) * 1.6, by - 14 * s, x + Math.sin(t * 1.7 + k * 2) * 1.4, by - 18 * s); g.stroke(); }
    }
  }

  // Eyüp'ten sonra — oyunun kalbi. Gece yarısı tepede kısa, tek kişilik bir bank; aşağıda Haliç ve karşı kıyının seyrek
  // ışıkları. Arkada tepedeki kahvenin camı hâlâ yanık: çaycı dışarıdaki sandalyeleri üst üste koyar, ışığı söndürür,
  // yürüyüp gider. Tepeye yalnız sokak lambası kalır. Kahraman elinde tek bir ince belli çayla gelir, oturur, Haliç'e
  // bakar; laptop çantadan hiç çıkmaz. Rüzgâr, bir yaprak. Müzik yok.
  SCENES.eyup = {
    dur: 15, amb: 'eyupTepe', cues: [[3.3, 'glass'], [8.6, 'shutter']],
    draw(g, t) {
      const BX = 56;   // bank sağ üçte birde
      const base = layer('eyup' + dayKey(), VW, VH, (b) => {
        hopperNight(b, VW, 150, '#3a5e58');
        const r = A.rng(81); for (let i = 0; i < 5; i++) A.circle(b, r() * VW, 6 + r() * 60, 0.45, 'rgba(240,230,200,0.6)', null);
        moonIn(b, 'geceyarisi', 196, 130, 16, 7);
        // karşı kıyı: sakin, düz koyu kütle; tepede bir kubbe ve iki ince minare (Eyüp'ün kendisi), seyrek okra ışıklar
        b.fillStyle = '#12282c'; b.beginPath(); b.moveTo(0, 150); b.quadraticCurveTo(70, 132, 150, 138); b.quadraticCurveTo(210, 142, 256, 132); b.lineTo(256, 160); b.lineTo(0, 160); b.closePath(); b.fill();
        SC.pen(null);
        K.dome(b, 60, 138, 6, { roof: '#12282c', alem: '#12282c' }, 0.9);
        for (const mx of [50, 70]) K.minaret(b, mx, 138, 22, 1.4, { wall: '#12282c', roof: '#12282c', trim: '#12282c' }, 1);
        const lights = [];
        for (let i = 0; i < 18; i++) { const x = 6 + r() * 244, y = 146 + r() * 11; lights.push(x); b.fillStyle = r() < 0.8 ? HOP.ochre : HOP.ochreL; b.fillRect(Math.round(x), Math.round(y), 1, 1); }
        // Haliç: düz koyu petrol su, köprünün ince ışık çizgisi, birkaç ışığın yansıması
        rect(b, 0, 158, VW, 40, '#16343a'); rect(b, 0, 176, VW, 22, '#122c32');
        rect(b, 90, 158, 140, 0.8, 'rgba(200,154,72,0.55)');
        for (let i = 0; i < 7; i++) { const x = lights[i * 2]; b.fillStyle = 'rgba(200,154,72,0.22)'; b.fillRect(x - 1, 162 + r() * 22, 3 + r() * 3, 0.7); }
        // tepe: düz koyu çimen; solda iki servi (düz, sivri biçimler)
        b.fillStyle = '#0e2022'; b.beginPath(); b.moveTo(0, 240); b.lineTo(0, 196); b.quadraticCurveTo(128, 186, 256, 198); b.lineTo(256, 240); b.closePath(); b.fill();
        for (const [x, h] of [[22, 96], [40, 64]]) {
          b.fillStyle = '#0a1618'; b.beginPath(); b.moveTo(x, 200 - h); b.quadraticCurveTo(x + h * 0.15, 200 - h * 0.6, x + h * 0.11, 200); b.lineTo(x - h * 0.11, 200); b.quadraticCurveTo(x - h * 0.15, 200 - h * 0.6, x, 200 - h); b.fill();
        }
        // tepedeki kahve: alçak, camlı bir kulübe (ışığı aşağıda, sahnede yanar ve söner)
        rect(b, 56, 166, 44, 2.4, '#0a1618'); rect(b, 58, 168, 40, 24, '#122426');
        // sokak lambası (bankın sağında): ampulde küçük bir ışık; yere keskin kenarlı açık leke, bankın sert gölgesi sola düşer
        lightPatch(b, [136, 203, 252, 201, 256, 230, 118, 232], HOP.ochreD, 0.3);
        lightPatch(b, [BX + 104, 214, BX + 138, 214, BX + 130, 220, BX + 92, 220], '#0a1618', 0.7);
        rect(b, 242, 140, 1.6, 64, '#0a1618'); rect(b, 238, 138, 9, 2.4, '#0a1618');
        glow(b, 242.5, 141.5, 5, 'rgba(232,194,122,A)', 0.55); rect(b, 240, 140.4, 5, 1.4, HOP.ochreL);
        // kısa bank: tek kişilik; bordo-kahve tahta, lambadan gelen ışık üst kenarlarda
        for (const x of [BX + 100, BX + 130]) { A.lin(b, x, 214, x, 202, '#141a1c', 2.2); A.lin(b, x, 202, x - 2, 182, '#141a1c', 1.8); }
        rect(b, BX + 94, 199, 42, 4, HOP.bordo); rect(b, BX + 94, 199, 42, 0.8, HOP.ochreD);
        for (const y of [184, 190]) { rect(b, BX + 96, y, 38, 3.4, '#5e2a26'); rect(b, BX + 96, y, 38, 0.7, HOP.ochreD); }
      });
      img(g, base, 0, 0);
      // tepedeki kahve: camın okra ışığı yere keskin bir leke düşürür; çaycı sandalyeleri üst üste koyar, ışığı söndürür
      const on = 1 - seg(t, 8.4, 8.7);
      if (on > 0) {
        g.globalAlpha = on;
        for (let k = 0; k < 4; k++) rect(g, 60 + k * 9.6, 171, 8.4, 15, k === 3 ? HOP.ochre : HOP.ochreL);
        lightPatch(g, [58, 192, 98, 192, 104, 197, 54, 197], HOP.ochreD, 0.55);
        g.globalAlpha = 1;
      }
      // sandalyeler: üçü dışarıda dağınık, teker teker yığına
      const chair = (x, y) => { rect(g, x - 2.4, y - 3.4, 4.8, 0.9, '#3a2a24'); rect(g, x + 1.8, y - 7.4, 0.9, 7.4, '#3a2a24'); rect(g, x - 2.2, y - 3, 0.7, 3, '#3a2a24'); };
      const spots = [[110, 194], [118, 194.5], [104, 195]];
      const stackT = [4.2, 5.4, 6.6];
      spots.forEach(([sx, sy], i) => {
        const k = seg(t, stackT[i], stackT[i] + 0.6);
        chair(lerp(sx, 101 + i * 0.6, k), lerp(sy, 193.5 - i * 3.6, k));
      });
      // çaycı: beyaz gömlek, koyu yelek; sandalyelere gider gelir, ışığı söndürür, sonra sola yürüyüp kadrajdan çıkar
      const CAYCI = { shirt: '#e4e0d4', pants: '#2a2a30', hair: '#2a2420', skin: '#c89878' };
      let cx = 96, pose = 'stand', cdir = 1;
      if (t > 3.6 && t < 7.4) {
        const ph = ((t - 3.6) % 1.2) / 1.2, i = Math.min(2, Math.floor((t - 3.6) / 1.2)), tx = spots[i][0] - 3;
        cx = ph < 0.5 ? lerp(98, tx, ease(ph * 2)) : lerp(tx, 98, ease((ph - 0.5) * 2)); cdir = ph < 0.5 ? 1 : -1;
        pose = Math.abs(ph - 0.5) < 0.1 || ph > 0.92 || ph < 0.08 ? 'stand' : 'walk';
      } else if (t >= 7.4 && t < 9.2) { cx = lerp(98, 92, seg(t, 7.4, 8.2)); cdir = -1; pose = t < 8.2 ? 'walk' : 'stand'; }
      else if (t >= 9.2) { cx = lerp(92, -20, clamp01((t - 9.2) / 4.4)); cdir = -1; pose = 'walk'; }
      if (cx > -20) figure(g, cx, 196, 24, Object.assign({}, CAYCI, { pose, dir: cdir, phase: t * 1.1, reach: t > 8.1 && t < 8.6 ? [12, -78] : undefined }));
      // kahraman: tek bardakla gelir, Haliç'e döner, kısa banka oturur. Arkadan görünür: seyirci onunla birlikte Haliç'e bakar.
      // Bank bize sırtını döner; arkalığın çıtaları onun sırtının önünden geçer. Bardak yanında, bankın üstünde.
      const SX = BX + 112;
      if (t < 2.9) {
        const k = clamp01(t / 2.9), hx = lerp(-24, SX, k);
        hero(g, hx, 214, 46, { pose: 'walk', dir: 1, phase: t * 1.2, reach: [14, -50], bag: true });
        teaGlass(g, hx + 7, 192, 0.55, t, 0.8);
      } else {
        const by = lerp(214, 220.6, seg(t, 3.1, 3.5));   // döner, sonra oturur (kalça bankın oturağına iner)
        g.save(); g.beginPath(); g.rect(0, 0, VW, 199.5); g.clip();   // oturağın altı görünmez: bacaklar önde, Haliç'e doğru
        hero(g, SX, by, 46, { pose: 'back', bag: false });
        // lambadan başın ve omzun sağ kenarına ince bir okra ışık
        const hy = by - 41.4, hr = 3.68;
        g.save(); g.beginPath(); g.arc(SX, hy, hr, 0, TAU); g.clip(); rect(g, SX + hr - 1, hy - hr, 1, hr * 2, HOP.ochre); g.restore();
        rect(g, SX + 3, by - 36.8, 0.8, 6, 'rgba(200,154,72,0.7)');
        g.restore();
        // yanında bankın üstünde: sağda tek bardak çay, solda kapalı çanta (laptop içinde kalır)
        if (t > 3.2) { teaGlass(g, BX + 123, 199, 0.55, t, 0.9 - seg(t, 11, 15) * 0.5); A.box(g, BX + 99, 188.5, 9, 10.5, 1.6, '#3a3440', null); rect(g, BX + 100, 191, 7, 0.7, '#2a2630'); }
        // arkalık önde: dikmeler ve iki çıta
        for (const x of [BX + 100, BX + 130]) A.lin(g, x, 202, x - 2, 182, '#141a1c', 1.8);
        for (const y of [184, 190]) { rect(g, BX + 96, y, 38, 3.4, '#5e2a26'); rect(g, BX + 96, y, 38, 0.7, HOP.ochreD); }
      }
      // rüzgârda bir yaprak
      if (t > 5 && t < 10) {
        const k = (t - 5) / 5, lx = lerp(-10, 270, k), ly = 150 + k * 40 + Math.sin(t * 3) * 8;
        A.ellipse(g, lx, ly, 2.2, 1, HOP.ochreD, null, 0, t * 4);
      }
    },
  };

  // Şile'den sonra — gece fener: dönen ışık denizi tarar. Kahraman kayalıkta oturmuş, elinde telefon; yüzünde zayıf bir
  // mavi. Fenerin ışığı her geçişte bu maviyi siler. Lamba odasında okra ışığın önünde bir siluet camı siler; sonraki
  // dönüşte durur, birkaç saniye görünür. Üçüncü dönüşte kahraman telefonu cebine koyar ve ışığın denizdeki yolunu izler.
  SCENES.sile = {
    dur: 11, amb: 'sile', cues: [[0.9, 'tick'], [5.6, 'tick']],
    draw(g, t) {
      const base = layer('sile' + dayKey(), VW, VH, (b) => {
        // sade petrol gecesi: birkaç sönük yıldız, küçük ay; ufuk alçakta, deniz geniş ve boş
        hopperNight(b, VW, 141, HOP.petrolL);
        const r = A.rng(91); for (let i = 0; i < 6; i++) A.circle(b, r() * 200, 10 + r() * 70, 0.45, 'rgba(239,224,188,0.45)', null);
        moonIn(b, 'geceyarisindanSonra', 58, 136, 16, 5);
        b.fillStyle = grad(b, 0, 141, 0, 240, [[0, '#17383e'], [1, HOP.ink]]); b.fillRect(0, 141, VW, 99);
        rect(b, 0, 140, VW, 1, '#3e6a6c');
        for (let i = 0; i < 14; i++) { const y = 148 + i * 6.4, w = 6 + r() * 22; b.fillStyle = 'rgba(180,204,184,0.07)'; b.fillRect(r() * VW, y, w, 0.7); }
        // kayalık burun ve fener (fenerin gövdesi düz iki ton: ışıklı ve gölgeli yüz)
        b.fillStyle = '#0e1a1b'; b.beginPath(); b.moveTo(256, 240); b.lineTo(256, 120); b.lineTo(214, 128); b.lineTo(180, 156); b.lineTo(120, 196); b.lineTo(70, 214); b.lineTo(40, 240); b.closePath(); b.fill();
        A.poly(b, [212, 128, 230, 128, 227, 64, 215, 64], HOP.cream, null);
        A.poly(b, [221, 128, 230, 128, 227, 64, 221, 64], HOP.creamD, null);
        rect(b, 214, 50, 14, 14, HOP.ochreL); A.poly(b, [212, 50, 230, 50, 221, 40], HOP.ink, null); rect(b, 211, 62, 20, 3, HOP.ink);
      });
      img(g, base, 0, 0);
      // dönen ışık havada görünmez: yalnız çarptığı yerde, denizde ve kayada keskin kenarlı düz lekeler bırakır
      const fx = 221, fy = 57, a = t * 1.8, side = Math.cos(a), k = Math.abs(side);
      if (side < -0.06) {
        const cx = fx + side * 200, w = 8 + 34 * k;
        lightPatch(g, [cx - w, 146, cx + w * 0.7, 146, cx + w * 0.9, 149, cx - w * 1.1, 149], HOP.ochreL, 0.55 * k);
        lightPatch(g, [cx - w * 0.6, 153, cx + w * 0.5, 153, cx + w * 0.6, 154.6, cx - w * 0.7, 154.6], HOP.ochreL, 0.35 * k);
      }
      // lamba odası ışık bize dönünce parlar; ampulde küçük bir hâle
      const front = Math.sin(a);
      if (front > 0) rect(g, 214, 50, 14, 12, `rgba(255,248,220,${0.75 * front})`);
      glow(g, fx, fy, 11, 'rgba(255,236,170,A)', 0.55);
      // lamba odasında görevli: okra ışığın önünde koyu siluet; önce camı siler, sonraki dönüşte durur, sonra çekilir
      const kx = 218 + (t < 4.6 ? Math.sin(t * 2.4) * 2.4 : t < 7.6 ? 0 : -lerp(0, 6, seg(t, 7.6, 8.6)));
      if (t < 8.6) {
        g.save(); g.beginPath(); g.rect(214, 50, 14, 12); g.clip();
        const ink = { shirt: HOP.ink, shirtD: HOP.ink, pants: HOP.ink, hair: HOP.ink, skin: HOP.ink };
        figure(g, kx, 64, 12, Object.assign(ink, t < 4.6 ? { reach: [10, -78 + Math.sin(t * 4.8) * 10] } : {}));
        g.restore();
      }
      // ışık üstünden geçince kayada keskin bir ışık lekesi ve kahramanın sert gölgesi
      const lit = side < -0.6 ? Math.min(1, (k - 0.6) * 2.5) : 0;
      if (lit > 0) {
        lightPatch(g, [132, 189, 180, 157, 214, 129, 206, 146, 176, 170, 140, 196], HOP.ochreD, 0.55 * lit);
        lightPatch(g, [160, 171, 165, 170, 150, 186, 145, 186], HOP.ink, 0.7 * lit);
      }
      // kahraman kayada, fenerin dibinde küçük; denize (sola, boşluğa) bakıyor. Elindeki ekranın mavisini fenerin
      // ışığı her geçişte siler, sonra yavaşça geri gelir; üçüncü geçişten önce telefon cebe girer.
      const pass = Math.max(0, Math.floor((a / Math.PI - 1) / 2) + 1);   // kaçıncı geçiş başladı
      const tc = pass > 0 ? ((2 * pass - 1) * Math.PI) / 1.8 : -9, wipe = Math.max(lit, t > tc ? Math.exp(-(t - tc) / 1.1) : 0);
      const phone = t < 8.1;
      hero(g, 166, 172, 30, phone ? { pose: 'sit', dir: -1, bag: true, look: 'down', reach: [18, -38] } : { pose: 'sit', dir: -1, bag: true });
      if (phone) screenGlow(g, 166, 172, 30, SCREEN.sile * (1 - wipe), { dir: -1, pose: 'sit', look: 'down' });
    },
  };

  // Sanayi'den sonra — şafak öncesi: sanayide açık kalan tek çay ocağı. Floresan ışık, camın ardında çaycı ve kahraman;
  // laptop kapalı, tezgâhta. Gece dükkânlarının kepenkleri iner, karşıdaki torna dükkânınınki kalkar: vardiya değişir.
  // Gece vardiyasının tornacısı (tulum, elinde termos) çay ocağına gelir; kahraman ona yer açar, çaycı bir bardak koyar.
  SCENES.sanayi = {
    dur: 11, amb: 'kadosan', cues: [[2.8, 'shutter'], [4.4, 'shutter'], [5.4, 'shutter'], [8.2, 'glass']],
    draw(g, t) {
      const dawn = seg(t, 0, 11);
      // sade gece göğü: koyu petrol, şafakla çok az açılır
      g.fillStyle = grad(g, 0, 0, 0, 90, [[0, A.shade(HOP.petrolD, dawn * 0.15)], [1, A.shade(HOP.petrol, dawn * 0.18)]]); g.fillRect(0, 0, VW, 90);
      const base = layer('sanayiS', VW, VH, (b) => {
        // testere dişi çatılar
        for (let x = 0; x < VW; x += 32) A.poly(b, [x, 90, x + 32, 90, x + 32, 74], '#0e1a1c', null);
        rect(b, 0, 90, VW, 124, '#1e2a28'); rect(b, 0, 88, VW, 3, '#141e1e');
        // kaldırım
        rect(b, 0, 214, VW, 26, '#2e322c'); rect(b, 0, 214, VW, 1.4, '#464a3e');
      });
      img(g, base, 0, 0);
      // kepenk: içerinin ışığı kaldırıma sert bir dikdörtgen bırakır, kepenkle kısalır/uzar (open: 0 kapalı, 1 açık)
      const shop = (x, w, open, inner, lightCol, fill) => {
        const h = lerp(94, 40, open), op = 94 - h;
        rect(g, x, 120, w, 94, inner);
        if (fill) fill(x, w);
        if (op > 0.5) { const d = 22 * op / 54; lightPatch(g, [x, 214.6, x + w, 214.6, x + w + d * 0.3, 214.6 + d, x + d * 0.3, 214.6 + d], lightCol, 0.45); }
        rect(g, x, 120, w, h, '#444c46'); for (let y = 124; y < 120 + h; y += 5) rect(g, x, y, w, 0.6, '#3a423c');
      };
      // gece dükkânları kapanır
      shop(6, 54, 1 - seg(t, 2.6, 3.6), '#8a6c3c', HOP.ochre);
      shop(70, 50, 1 - seg(t, 4.2, 5.2), '#8a6c3c', HOP.ochre);
      // torna dükkânı açılır: soğuk beyaz floresan, tezgâhta bir tornanın silueti
      shop(200, 50, seg(t, 5.2, 6.4), '#b8c4b4', '#cdd6b4', (x, w) => {
        rect(g, x + 4, 128, w - 8, 1.6, '#f4f2e0');
        A.box(g, x + 8, 190, 34, 10, 1, '#3a4644', null); A.box(g, x + 10, 182, 10, 8, 1, '#4a5654', null); rect(g, x + 20, 185, 16, 1.6, '#2a3432');
        rect(g, x + 12, 200, 2.4, 14, '#2a3432'); rect(g, x + 36, 200, 2.4, 14, '#2a3432');
      });
      // çay ocağı: floresan, cam, içeride çaycı ve kahraman
      const cx = 132;
      rect(g, cx, 116, 58, 98, HOP.petrolD);
      rect(g, cx + 3, 124, 52, 60, '#cdd6b4');
      rect(g, cx + 10, 126, 38, 2, '#f4f2e0');
      // tezgâh, çaydanlık, kapalı laptop
      rect(g, cx + 3, 164, 52, 20, '#6a4a30'); A.box(g, cx + 8, 154, 9, 10, 2.4, '#c8ccd4', A.K, 0.4);
      rect(g, cx + 30, 162.6, 9, 1.4, '#8a9094');
      figure(g, cx + 14, 168, 30, { pose: 'stand', dir: 1, shirt: '#e8e4dc', pants: '#3a3a44', hair: '#8a8a8a', skin: '#d8a880', reach: t > 7.6 && t < 8.4 ? [22, -50] : undefined });
      // kahraman yer açar: tornacı içeri girince biraz sola kayar
      const make = seg(t, 7, 7.8), hx = lerp(cx + 42, cx + 34, make);
      hero(g, hx, 176, 30, { pose: 'sit', dir: -1, reach: [16, -40] });
      teaGlass(g, cx + 26, 165, 0.8, t, 0.8);
      // tornacı: lacivert tulum, elinde termos; dükkândan çıkar, kaldırımdan gelir, içeride kahramanın yanına oturur
      const TORNA = { shirt: '#34466a', shirtD: '#283858', pants: '#34466a', hair: '#2a2420', skin: '#c89070' };
      if (t > 6 && t < 7.2) {
        const k = clamp01((t - 6) / 1.2), x = lerp(222, cx + 62, k);
        figure(g, x, 214, 34, Object.assign({}, TORNA, { pose: 'walk', dir: -1, phase: t * 1.3, reach: [11, -56] }));
        A.box(g, x - 5, 214 - 22, 2.6, 7, 0.8, '#a8303a', null);   // termos
      } else if (t >= 7.2) {
        figure(g, cx + 50, 176, 30, Object.assign({}, TORNA, { pose: 'sit', dir: -1, reach: [16, -40] }));
        A.box(g, cx + 44, 157.6, 2.4, 6.4, 0.8, '#a8303a', null);     // termos tezgâhta
        if (t > 8.2) teaGlass(g, cx + 38, 165, 0.8, t, 0.8);
      }
      rect(g, cx + 28, 124, 1.4, 60, '#2a3432');
      // camın ışığı kaldırıma keskin kenarlı düşer
      lightPatch(g, [cx + 3, 214.6, cx + 55, 214.6, cx + 66, 240, cx + 10, 240], '#cdd6b4', 0.32);
      // iki kablo
      g.strokeStyle = 'rgba(10,18,18,0.8)'; g.lineWidth = 0.5;
      for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(-10, 60 + k * 6); g.quadraticCurveTo(128, 88 + k * 8, 266, 58 + k * 7); g.stroke(); }
    },
  };

  // Çamlıca'dan sonra — şafak öncesi tepede: kahraman doğuya, Ümraniye'nin ışıklarına bakar. Doğuda ilk aydınlık belirir;
  // vadide gece pencereleri teker teker söner, yerlerine sabahçıların ışıkları yanar: fırınların sıcak kapıları, bir durak
  // lambası, yolda ağır ilerleyen çöp kamyonunun turuncu tepe lambası. Kulenin servis kapısından vardiyasını bitiren yayın
  // teknisyeni termosuyla çıkar, aynı manzaraya kısa bir süre bakar, arabasına yürür. Kahraman ekranı kilitler, çantasını
  // düzeltir ve yokuşu iner, eve.
  // vadide Ümraniye: sıra sıra alçak apartman blokları (yatay çizgiler baskın); pencerelerin çoğu karanlık
  const EVE = (() => {
    const r = A.rng(31), blocks = [], wins = [];
    for (let row = 0; row < 3; row++) {
      const by = 140 + row * 18, h = 8 + row * 6;
      for (let x = -6 + row * 9; x < VW; x += 22 + row * 10 + r() * 10) {
        const w = 14 + row * 7 + r() * 8, hh = h + r() * 6;
        blocks.push([x, by, w, hh, row]);
        if (r() < 0.45) wins.push([x + 3 + r() * (w - 7), by - hh + 3 + r() * (hh - 6), 2.4 + row * 0.6, 2.4 + 7 * r(), by, row]);
      }
    }
    // sabahçıların ışıkları: söndükleri sıranın tersiyle, aynı blokların dibinde (fırın kapısı) yanar
    const morn = wins.filter((w, i) => i % 2 === 0).map(([x, y, sz, off, by, row]) => [x, by, sz, 11.6 - off, row]);
    return { blocks, wins, morn };
  })();
  // vadide yol: tepenin ardında kalmayan sağ yarıda, ön sıranın dibinde
  const EVE_ROAD = 179;
  SCENES.eve = {
    dur: 10, amb: 'camlica', cues: [[2.2, 'creak'], [7.6, 'car']],
    draw(g, t) {
      const base = layer('eve' + dayKey(), VW, VH, (b) => {
        // sade şafak öncesi gökyüzü: koyu petrol, yıldız neredeyse yok, küçük ay
        hopperNight(b, VW, 132, '#3a6466');
        const r = A.rng(12); for (let i = 0; i < 4; i++) A.circle(b, 90 + r() * 160, 8 + r() * 50, 0.45, 'rgba(239,224,188,0.4)', null);
        moonIn(b, 'safakOncesi', 200, 130, 14, 6);
        b.fillStyle = grad(b, 0, 130, 0, 240, [[0, '#1c3a3e'], [1, '#0e1e20']]); b.fillRect(0, 130, VW, 110);
        for (const [x, by, w, hh, row] of EVE.blocks) {
          rect(b, x, by - hh, w, hh, ['#24464a', '#1c3c40', '#163236'][row]);
          rect(b, x + w * 0.62, by - hh, w * 0.38, hh, ['#1e3e42', '#163438', '#112a2e'][row]);
          rect(b, x - 0.5, by - hh, w + 1, 1, ['#3a5e5e', '#2c5052', '#22444a'][row]);
        }
        rect(b, 0, EVE_ROAD, VW, 3, '#16282a'); rect(b, 0, EVE_ROAD, VW, 0.6, '#2a4446');
        // durak: ince direk ve sundurma
        rect(b, 214, EVE_ROAD - 9, 0.8, 9, '#0c1a1c'); rect(b, 222, EVE_ROAD - 7, 12, 1.2, '#0c1a1c'); rect(b, 222.4, EVE_ROAD - 6, 0.6, 6, '#0c1a1c'); rect(b, 233, EVE_ROAD - 6, 0.6, 6, '#0c1a1c');
      });
      const hill = layer('eveTepe', VW, VH, (b) => {
        // tepe, fıstık çamları, kule (koyu yeşil siluet)
        b.fillStyle = '#0e1c1d'; b.beginPath(); b.moveTo(0, 240); b.lineTo(0, 168); b.quadraticCurveTo(70, 150, 140, 182); b.quadraticCurveTo(200, 210, 256, 214); b.lineTo(256, 240); b.closePath(); b.fill();
        for (let x = 8; x < 124; x += 15) K.fistikCami(b, x, 172 + x * 0.06, 0.62 + (x % 3) * 0.08, { crown: '#0b1718', crownL: '#11211f', bark: '#0b1718' });
        K.camlicaTower(b, 40, 162, 0.62, { wall: '#a8b4a2', wallD: '#86947e', glass: HOP.petrolL, band: '#5e8a86', lit: HOP.ochreL });
        // kulenin dibinde servis kapısı
        rect(b, 47, 152, 5, 9, '#0a1414');
      });
      img(g, base, 0, 0);
      // doğuda ilk aydınlık: ufukta soluk okra
      const dawn = seg(t, 1.5, 10);
      g.fillStyle = grad(g, 0, 70, 0, 132, [[0, 'rgba(232,194,122,0)'], [1, `rgba(232,194,122,${0.32 * dawn})`]]); g.fillRect(0, 70, VW, 62);
      // gece pencereleri teker teker söner
      for (const [x, y, sz, off] of EVE.wins) {
        const k = 1 - seg(t, off - 0.3, off);
        if (k > 0) { g.globalAlpha = 0.9 * k; rect(g, x, y, sz, sz * 1.2, HOP.ochre); g.globalAlpha = 1; }
      }
      // sabahçıların ışıkları: blok dibinde sıcak okra kapılar, önlerinde kısa keskin bir leke
      for (const [x, by, sz, on, row] of EVE.morn) {
        const k = seg(t, on - 0.3, on);
        if (k <= 0) continue;
        g.globalAlpha = k; rect(g, x, by - sz * 1.5, sz * 0.9, sz * 1.5, HOP.ochreL);
        lightPatch(g, [x - 0.5, by, x + sz * 0.9 + 0.5, by, x + sz * 1.6, by + 1.4 + row * 0.4, x - sz * 0.6, by + 1.4 + row * 0.4], HOP.ochre, 0.6);
        g.globalAlpha = 1;
      }
      // durak lambası
      const st = seg(t, 3.6, 3.9);
      if (st > 0) { rect(g, 223, EVE_ROAD - 5.8, 10, 0.8, `rgba(239,224,188,${0.9 * st})`); lightPatch(g, [221, EVE_ROAD, 235, EVE_ROAD, 237, EVE_ROAD + 3, 219, EVE_ROAD + 3], HOP.cream, 0.4 * st); }
      // çöp kamyonu: yolda ağır ağır; turuncu tepe lambası döner, yola turuncu bir leke düşürür
      const tx = lerp(132, 206, seg(t, 0.5, 10));
      rect(g, tx, EVE_ROAD - 4, 9, 4, '#5a6c66'); rect(g, tx + 9, EVE_ROAD - 3.4, 3.4, 3.4, '#4a5a56'); rect(g, tx + 10.4, EVE_ROAD - 3, 1.6, 1.2, '#cfd6b4');
      const bl = Math.sin(t * 9) > 0 ? 1 : 0.25;
      rect(g, tx + 10, EVE_ROAD - 4.6, 1.4, 1, '#ff9a3a');
      glow(g, tx + 10.7, EVE_ROAD - 4.2, 5, 'rgba(255,154,58,A)', 0.5 * bl);
      lightPatch(g, [tx - 3, EVE_ROAD + 0.6, tx + 15, EVE_ROAD + 0.6, tx + 17, EVE_ROAD + 2.6, tx - 5, EVE_ROAD + 2.6], '#ff9a3a', 0.22 * bl);
      img(g, hill, 0, 0);
      // yayın teknisyeni: servis kapısı açılır (okra leke), termosla çıkar, bakar, arabasına yürür; araba farlarını yakıp gider
      const hillY = (x) => { const u = x / 140; return (1 - u) * (1 - u) * 168 + 2 * u * (1 - u) * 150 + u * u * 182; };
      const door = t > 2.1 && t < 3.2;
      if (door) { rect(g, 47, 152, 5, 9, HOP.ochreL); lightPatch(g, [47, 161, 52, 161, 56, hillY(56) + 1, 45, hillY(45) + 1], HOP.ochre, 0.5); }
      const carX = lerp(92, 170, seg(t, 8, 10.4));
      A.box(g, carX - 7, hillY(carX) - 5, 14, 4.6, 1.6, '#24302e', null); rect(g, carX - 4, hillY(carX) - 7, 7, 2.4, '#24302e');
      if (t > 7.8) { rect(g, carX + 6.4, hillY(carX) - 3.8, 1, 1, HOP.cream); lightPatch(g, [carX + 7, hillY(carX) - 3.6, carX + 22, hillY(carX) - 1, carX + 22, hillY(carX) + 1.6, carX + 7, hillY(carX) - 2.4], HOP.cream, 0.18); }
      const TEK = { shirt: '#3a4a64', shirtD: '#2c3a52', pants: '#2a3040', hair: '#2a2420', skin: '#b88a6c' };
      if (t > 2.4 && t < 7.6) {
        let x = 52, o = { pose: 'stand', dir: 1, hold: true };
        if (t < 2.9) { x = lerp(50, 56, seg(t, 2.4, 2.9)); o = { pose: 'walk', dir: 1, phase: t * 1.3, reach: [11, -58] }; }
        else if (t < 5.2) { x = 56; o = { pose: 'back', hold: true }; }
        else { x = lerp(56, 88, seg(t, 5.2, 7.5)); o = { pose: 'walk', dir: 1, phase: t * 1.3, reach: [11, -58] }; }
        figure(g, x, hillY(x) + 1, 18, Object.assign({}, TEK, o));
        if (o.pose !== 'back') A.box(g, x + 1.4, hillY(x) - 11.6, 1.6, 4, 0.5, '#a8acb0', null);   // termos
      }
      // kahraman sağ üçte birde, tepenin yamacında küçük: önce ekranı kilitler, sonra arkadan bakar, sonra yokuşu iner
      const hy = (x) => { const u = Math.min(1, (x - 140) / 120); return 182 + 56 * u - 24 * u * u + Math.max(0, x - 260) * 0.2; };
      const go = seg(t, 6.2, 9.6), hx = lerp(172, 284, go);
      if (t < 2.6) {
        hero(g, hx, hy(hx) + 1, 34, { pose: 'stand', dir: 1, bag: true, look: 'down', hold: true });
        screenGlow(g, hx, hy(hx) + 1, 34, SCREEN.eve * (1 - seg(t, 2.2, 2.5)), { dir: 1, look: 'down' });
      } else if (go <= 0) hero(g, hx, hy(hx) + 1, 34, { pose: 'back', bag: true });
      else hero(g, hx, hy(hx) + 1, 34, { pose: 'walk', dir: 1, phase: t * 1.3, bag: true });
      birds(g, t, 60, 2, '#16302f', 7);
    },
  };

  // Son: sabah, kendi binasının çatısı (12-3'te Teknik Borç'u yendiği yer); ters çevrilmiş bir ekmek kasasında, laptop
  // dizde. Ekranda ince bir çubuk dolar ve yeşile döner (bölüm kartında bütün oyun boyunca dolan çubuk; deploy tamam,
  // yazısız); yüzündeki son mavi kaybolur, laptop kapanır, başını kaldırır, güvercinler havalanır. Sonra kendi sokağı:
  // fırın tam açık, bir süpürgeci kaldırımı süpürür. Kahraman girişte başı eğik çıktığı kapıdan bu kez başı kalkık çıkar,
  // bakmadan önünden geçtiği fırına girer, ekmekle çıkar, binasının basamağına oturur, ekmeği koparır. Sokak çalışır:
  // bir dolmuş geçer, kepenk kalkar. Üst kattaki penceresinde laptop kapalı, camda gök. Kamera yavaşça geri çekilir.
  SCENES.son = {
    dur: 17, amb: 'safak', music: 'son', cues: [[4.7, 'kapak'], [7.75, 'step'], [9.4, 'shutter'], [13.6, 'car']],
    draw(g, t, opt) {
      if (t >= 2.4 && t < 4.4) {
        // A' — yakın plan: laptopun ekranı. Yazı yok; birkaç soluk satır ve ince bir çubuk. Çubuk dolar, yeşile döner.
        // Ekranın soğuk mavisinin üstüne, köşeden, güneşin keskin kenarlı okra lekesi düşer.
        const p = seg(t, 2.6, 3.7), done = t > 3.75;
        g.fillStyle = grad(g, 0, 0, 0, 170, [[0, '#a8bcb0'], [1, '#e8d49e']]); g.fillRect(0, 0, VW, 170);
        rect(g, 0, 150, VW, 90, '#6e7c4e');
        A.poly(g, [24, 166, 232, 166, 256, 240, 0, 240], '#8a9094', null);
        for (let k = 0; k < 4; k++) rect(g, 28 - k * 6, 176 + k * 15, 200 + k * 12, 9, '#767c80');
        A.box(g, 36, 34, 184, 134, 4, '#262a2c', null);
        rect(g, 44, 42, 168, 116, '#173440');
        const r = A.rng(5); for (let k = 0; k < 8; k++) rect(g, 54, 52 + k * 7, 20 + r() * 90, 1.4, 'rgba(191,232,255,0.22)');
        rect(g, 64, 124, 128, 5, '#0e2228'); rect(g, 64, 124, 128, 0.8, '#3e6a78');
        rect(g, 65, 125, 126 * p, 3, done ? '#6cc48a' : SCREEN_COL);
        if (done) glow(g, 128, 126, 70, 'rgba(108,196,138,A)', 0.12 * seg(t, 3.75, 4.1));
        lightPatch(g, [0, 120, 70, 120, 18, 240, 0, 240], HOP.ochreL, 0.3 + 0.15 * seg(t, 2.4, 4.4));
        return;
      }
      if (t < 7.2) {
        // A: kahramanın binasının çatısı, sabah (12-3'te Teknik Borç'u yendiği yer). Sakin bir Hopper sabahı: düz gök,
        // sağdan alçak güneş, sola düşen keskin gölgeler; parapetin ardında mahallenin damları, ufukta Çamlıca.
        const am = seg(t, 0, 7);
        g.fillStyle = grad(g, 0, 0, 0, 160, [[0, '#93b4b2'], [0.7, '#d4d4b6'], [1, '#e8d8a8']]); g.fillRect(0, 0, VW, 200);
        A.circle(g, 238, lerp(108, 94, am), 6, '#f6ead0', null);
        SC.pen(null);
        img(g, layer('sonCati', VW, VH, roofBase), 0, 0);
        // güvercinler güvercinliğin damında; laptop kapandıktan sonra havalanır
        const fly = seg(t, 5.2, 7.2);
        for (let i = 0; i < 3; i++) {
          const px = 24 + i * 12 + fly * (70 + i * 22), py = 166 - fly * (46 + i * 12);
          if (fly > 0) SC.seagull(g, px, py + Math.sin(t * 9 + i) * 1.4, 0.6, '#4e5458', 0.6 + Math.sin(t * 14 + i * 2) * 0.5);
          else { A.ellipse(g, px, py, 2.6, 1.8, '#7a7e86', null); A.circle(g, px + 2.2, py - 1.6, 1.1, '#6a6e76', null); }
        }
        // kahraman ters çevrilmiş bir ekmek kasasında, sağa (güneşe, Çamlıca'ya) dönük; dizinde laptop:
        // önce açık (kapağın sırtı bize dönük), 4.5-4.8 arası kapanır, sonra başını kaldırıp şehre bakar
        const HX = 186, HY = 224, HH = 40, f = HH / 32;
        lightPatch(g, [HX - 9, HY, HX + 9, HY, HX - 16, HY + 8, HX - 34, HY + 8], 'rgba(30,40,40,0.28)');
        A.box(g, HX - 9, HY - 11, 18, 11, 1, '#3a6ea8', null); for (let k = 0; k < 3; k++) rect(g, HX - 7 + k * 6, HY - 9, 3.4, 6.5, '#2c5a8c');
        const shut = seg(t, 4.5, 4.8), open = t < 4.8;
        hero(g, HX, HY, HH, open ? { pose: 'sit', dir: 1, bag: true, look: 'down', reach: [22, -36] }
          : { pose: 'sit', dir: 1, bag: true, look: t > 5.1 ? 'up' : undefined, reach: [22, -34] });
        rect(g, HX + 3.5 * f, HY - 10.4 * f, 9 * f, 1.4 * f, '#7a8084');
        const la = lerp(-1.4, -Math.PI, shut);   // kapağın açısı (menteşe uzak uçta)
        g.save(); g.translate(HX + 12.5 * f, HY - 10.2 * f); g.rotate(la); rect(g, 0, -0.6 * f, 8.6 * f, 1.2 * f, '#9aa0a4'); g.restore();
        screenGlow(g, HX, HY, HH, 0.15 * (1 - shut), { dir: 1, pose: 'sit', look: 'down' });
        if (t > 6.2) { g.fillStyle = `rgba(239,224,188,${seg(t, 6.2, 7.2)})`; g.fillRect(0, 0, VW, VH); }
        return;
      }
      // B: sabah, aynı sokak ve aynı bina (girişin aynası); kamera yavaşça geri çekilir
      const tb = t - 7.2, camX = 44, zoom = lerp(1.16, 1, seg(tb, 0.6, 9.8));
      // bitiş ekranı (opt.idle): kare sabit durur, yalnız döngülü küçük hareketler bu zamanla sürer
      const ta = tb + ((opt && opt.idle) || 0);
      const base = layer('sonB', 320, 240, (b) => homeBase(b, 'sabah'));
      g.save();
      g.translate(150, 196); g.scale(zoom, zoom); g.translate(-150, -196);
      g.translate(-camX, 0);
      img(g, base, 0, 0);
      // fırın tam açık: içeride fırıncı, kepengin altından vitrine vuran sabah güneşi
      lightPatch(g, [226, 163, 206, 163, 184, 205, 212, 205], HOP.cream, 0.32);
      baker(g, 206, 184, 199, 22, ((ta + 2.4) / 4.6) % 1);
      // üst katta odasının penceresi: laptop kapalı, camda gökyüzü
      rect(g, 208, 118, 12, 15, '#2c3c3e'); rect(g, 207, 133, 14, 1.2, '#e6d4a6');
      lightPatch(g, [209, 119, 214, 119, 209, 127], '#b4ccc8', 0.35);
      // komşu apartmanın dibinde bir dükkânın kepengi kalkar
      const up = seg(tb, 2.2, 3.4);
      rect(g, 76, 186, 28, 19, '#5a4a36'); rect(g, 78, 194, 24, 1, '#3a2e24'); lightPatch(g, [76, 196, 104, 196, 104, 205, 76, 205], HOP.ochre, 0.35);
      rect(g, 76, 186, 28, 19 * (1 - up) + 1.4, '#8a9088'); for (let y = 187; y < 186 + 19 * (1 - up); y += 2.2) rect(g, 76, y, 28, 0.6, '#6c726a');
      // süpürgeci: turuncu yelek, uzun saplı süpürge; kaldırımda ağır ağır ilerler
      const sx = lerp(124, 82, seg(tb, 0.4, 9.8)), sw = Math.sin(ta * 3.2);
      figure(g, sx, 206, 28, { pose: 'stand', dir: -1, shirt: '#e0782c', shirtD: '#b85c20', pants: '#3a4a5a', hair: '#2a2420', skin: '#c89070', reach: [14 + sw * 3, -46] });
      A.lin(g, sx - 3.6 - sw, 192.6, sx - 12 - sw * 4, 205.6, '#8a6a3a', 0.9); A.lin(g, sx - 15 - sw * 4, 205.6, sx - 9 - sw * 4, 205.6, '#4a3a24', 1.6);
      // kahraman: kendi kapısından çıkar (girişte başı eğik çıktığı kapı); bu kez durup başını kaldırır, sokağa bakar.
      // Fırına girer, ekmekle çıkar, basamağa oturur ve ekmeği koparır
      const DOOR = 214, STEP = 244, HOME = 245;
      const loaf = (x, y) => { A.ellipse(g, x, y, 3.4, 1.7, '#c88a44', null, 0, -0.2); for (const dx of [-1.4, 0.4, 2]) A.lin(g, x + dx - 0.5, y + 0.8, x + dx + 0.5, y - 0.8, '#8a5a2c', 0.4); };
      if (tb > 0.5 && tb < 1.4) rect(g, 237, 172, 16, 33, '#1a1418');   // kapı açık
      if (tb < 0.7) { /* binanın içinde */ }
      else if (tb < 1.5) hero(g, HOME, 206, 30, { pose: 'stand', dir: -1, bag: true, look: 'up' });
      else if (tb < 2.6) { const k = clamp01((tb - 1.5) / 1.1); hero(g, lerp(HOME, DOOR, k), 206, 30, { pose: 'walk', dir: -1, phase: tb * 1.3, bag: true }); }
      else if (tb < 4.3) { /* fırının içinde */ }
      else if (tb < 5.5) { const k = clamp01((tb - 4.3) / 1.2), x = lerp(DOOR, STEP, k); hero(g, x, 206, 30, { pose: 'walk', dir: 1, phase: tb * 1.3, bag: true, reach: [12, -56] }); loaf(x + 4, 188); }
      else {
        // basamakta oturur, yüzü sokağa dönük; ekmeği ikiye ayırır, bir parçası elinde
        const br = tb > 6.6;
        hero(g, STEP, 207, 30, { pose: 'sit', dir: -1, bag: true, reach: br ? [16, -50 + Math.max(0, Math.sin((ta - 6.6) * 1.6)) * -8] : [18, -36] });
        if (!br) loaf(STEP - 6, 195.4);
        else { A.ellipse(g, STEP - 4, 197, 2.2, 1.5, '#c88a44', null, 0, -0.2); A.ellipse(g, STEP - 5.2, 191 - Math.max(0, Math.sin((ta - 6.6) * 1.6)) * 2.4, 1.6, 1.3, '#d8a060', null, 0, 0.4); }
      }
      // dolmuş geçer
      const dx = lerp(340, -80, seg(tb, 5.8, 8.6));
      if (dx > -70 && dx < 330) { A.box(g, dx, 209, 58, 22, 4, '#d8b040'); rect(g, dx + 4, 213, 50, 7, '#3c5052'); A.circle(g, dx + 12, 231, 5, '#2a2a2a'); A.circle(g, dx + 46, 231, 5, '#2a2a2a'); }
      birds(g, ta + 7.2, 40, 2, '#4a5650', 10);
      g.restore();
      g.fillStyle = `rgba(239,224,188,${1 - seg(t, 7.2, 8)})`; g.fillRect(0, 0, VW, VH);
    },
  };

  // ---------------- oynatıcı ----------------
  function draw(g, id, t, opt) {
    const S = SCENES[id];
    g.save();
    g.beginPath(); g.rect(0, 0, VW, VH); g.clip();
    g.fillStyle = '#08060e'; g.fillRect(0, 0, VW, VH);
    SC.pen(null);
    A.setLine(HOP_LINE, HOP_LW);   // hikâyede çizgi film çizgisi inceltilir
    try { S.draw(g, Math.min(t, S.dur), opt); } finally { A.setLine(); }
    g.restore();
    // açılış ve kapanış kararması; opt.from ('r,g,b') verilirse sahne o renkten açılır (dünya sonunda ekranın mavisi)
    const from = opt && opt.from, a0 = 1 - t / (from ? 1.1 : 0.7), a1 = (t - (S.dur - 0.9)) / 0.9;
    if (a0 > 0) { g.fillStyle = from ? `rgba(${from},${clamp01(a0)})` : `rgba(8,6,14,${clamp01(a0)})`; g.fillRect(0, 0, VW, VH); }
    if (a1 > 0) { g.fillStyle = `rgba(8,6,14,${clamp01(a1)})`; g.fillRect(0, 0, VW, VH); }
  }
  root.BA_STORY = { SCENES, draw, figure, hero, HERO, HOP, has: (id) => !!SCENES[id] };
})(window);
