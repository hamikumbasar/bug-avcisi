// Bug Avcısı: İstanbul — yazısız hikâye sahneleri.
// Kahraman Ümraniye'deki binasından çıkar: altta demir dövdüğü atölye, üstte gece kod yazdığı oda. İki işin arasında
// kalmıştır; büyük şehirde bir yer arar. Sonunda aynı binaya döner ve ikisinin arasında, kapının önünde oturur.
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
    bordo: '#6a2a2c', bordoD: '#4a1c20',                          // koyu kırmızı: perde, tabure, cephe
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
    if (o.pose === 'back' || o.away) g.fillRect(head[0] - hr, head[1] - hr, hr * 2, hr * 1.5);
    else { g.beginPath(); g.ellipse(head[0] - hr * 0.35, head[1] - hr * 0.45, hr * 1.05, hr * 0.8, -0.2, 0, TAU); g.fill(); }
    g.restore();
    A.circle(g, head[0], head[1], hr, null);
    if (o.glasses && o.pose !== 'back' && !o.away) {
      const gy = o.look === 'up' ? head[1] - hr * 0.35 : head[1] + hr * 0.05;
      A.circle(g, head[0] + hr * 0.62, gy, hr * 0.32, 'rgba(210,236,255,0.5)', A.K, Math.max(0.5, 0.9 * u));
    }
    arm(arms[1], o.shirt);
    if (o.hold === 'folder') A.box(g, 9 * u, sh[1] + 14 * u, 4 * u, 14 * u, 0.8 * u, '#f2ead6');
    g.restore();
  }
  function hero(g, x, by, h, o) { figure(g, x, by, h, Object.assign({}, HERO, o)); }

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
  // atölye tabelası: örs ve çekiç (yazısız)
  function anvilSign(g, x, y, w, h) {
    A.box(g, x, y, w, h, 1.5, '#2a2430');
    const cx = x + w / 2, cy = y + h / 2 + 1;
    A.poly(g, [cx - 8, cy - 2, cx + 7, cy - 2, cx + 9, cy - 4, cx + 9, cy, cx + 4, cy + 1, cx + 3, cy + 4, cx - 3, cy + 4, cx - 4, cy + 1, cx - 8, cy], '#c8ccd4', null);
    A.lin(g, cx - 2, cy - 5, cx + 5, cy - 11, '#a87a4a', 1.2);
    A.box(g, cx + 2.6, cy - 13.2, 6, 3, 0.6, '#c8ccd4', null);
  }
  function sparks(g, x, y, t, period, n, seed) {
    const r = A.rng(seed);
    for (let i = 0; i < n; i++) {
      const born = Math.floor(t / period) * period, age = t - born;
      if (age > 0.7) continue;
      const a = -Math.PI / 2 + (r() - 0.5) * 2.4, v = 18 + r() * 34;
      const px = x + Math.cos(a) * v * age, py = y + Math.sin(a) * v * age + 40 * age * age;
      A.circle(g, px, py, 0.7, `rgba(255,${180 + Math.floor(r() * 60)},90,${1 - age / 0.7})`, null);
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

  // Kahramanın sokağı (Ümraniye): apartmanlar, Çamlıca tepesi ve kulesi, kahramanın binası (altta atölye, üstte oda),
  // binanın yanında mahallenin erik ağacı. Giriş şafakta, son sabah aynı yerde geçer.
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
    // kahramanın binası: altta atölye, üstte oda
    rect(b, 152, 82, 108, 123, '#d6c08e');
    rect(b, 150, 79, 112, 4, '#8a7058');
    for (const [wx, wy, bl] of [[164, 92, 6], [186, 92, 0], [230, 92, 9], [164, 118, 0], [230, 118, 4]]) { rect(b, wx, wy, 12, 15, '#2c3c3e'); if (bl) rect(b, wx, wy, 12, bl, HOP.creamD); rect(b, wx - 1, wy + 15, 14, 1.2, '#e6d4a6'); }
    rect(b, 158, 136, 98, 2, '#8a7058');
    // atölye kepengi (yarı açık) ve tabela
    anvilSign(b, 166, 147, 54, 12);
    rect(b, 162, 160, 64, 45, '#2a2026');
    rect(b, 162, 160, 64, 20, '#8a9088');
    for (let y = 161; y < 180; y += 2.2) rect(b, 162, y, 64, 0.6, '#6c726a');
    // kapı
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
    if (am) {
      lightPatch(b, [0, 205, 320, 205, 320, 240, 0, 240], HOP.cream, 0.18);
      for (const [x0, x1] of [[60, 96], [186, 200], [286, 300]]) lightPatch(b, [x0, 215, x1, 215, x1 - 22, 240, x0 - 22, 240], 'rgba(19,46,54,0.2)');
    } else {
      for (const [x0, x1] of [[64, 86], [254, 266]]) lightPatch(b, [x0, 205, x1, 205, x1 - 58, 240, x0 - 58, 240], HOP.ochreL, 0.42);
    }
  }

  // 0 — Giriş: Ümraniye, şafak. Aynı binada iki ışık: altta atölyenin yarı açık kepenginden ocağın közü, üst katta
  // laptopun ışığı. Laptop kapanır, kahraman çantasını alıp şehre iner; ocak arkasında sessizce yanmaya devam eder.
  SCENES.giris = {
    dur: 10.5, amb: 'sabah', music: 'hikaye',
    draw(g, t) {
      const camX = lerp(64, 0, seg(t, 3.8, 10));
      const base = layer('giris', 320, 240, (b) => homeBase(b, 'safak'));
      g.save(); g.translate(-camX, 0);
      img(g, base, 0, 0);
      // atölyenin ocağı: kepengin altından kaldırıma düşen ışık, önünde örsün silüeti
      const fl = 0.75 + Math.sin(t * 11) * 0.08 + Math.sin(t * 23) * 0.05;
      // düz turuncu-okra köz rengi; kaldırımda keskin kenarlı yamuk ışık
      lightPatch(g, [163, 180, 225, 180, 225, 205, 163, 205], '#d0783a', 0.9 * fl);
      A.poly(g, [175, 192, 196, 192, 198, 189, 198, 195, 194, 196, 193, 200, 178, 200, 177, 196, 173, 195], '#1a1418', null);
      lightPatch(g, [162, 205, 226, 205, 244, 215, 150, 215], HOP.ochreL, 0.38 * fl);
      // lamba hâlâ yanık (yalnız ampulde küçük bir ışık)
      glow(g, 112, 153, 6, 'rgba(255,230,160,A)', 0.7 - seg(t, 0, 10) * 0.4);
      // Çamlıca'nın kırmızı ışığı
      if (Math.floor(t * 1.5) % 2) A.circle(g, 248, 128 - 0.62 * 172, 0.8, '#c8463a', null);
      // üst kattaki oda: sokakta yanan tek pencere; laptop ışığı, sonra söner
      const lit = t < 3.6;
      rect(g, 208, 118, 12, 15, lit ? HOP.ochreL : '#2c3c3e');
      if (lit) { rect(g, 208, 129, 12, 4, HOP.ochre); figure(g, 211, 133, 13, Object.assign({}, HERO, { pose: 'desk', typing: true, phase: t })); rect(g, 216, 127, 3, 2.4, '#bfe8ff'); }
      // kuşlar
      birds(g, t, 30, 2, '#3a4440', 16);
      // kahraman kapıdan çıkar, sola yürür
      if (t > 4.2 && t < 4.9) rect(g, 237, 172, 16, 33, '#1a1418');
      if (t > 4.5) {
        const k = clamp01((t - 4.5) / 6), x = lerp(244, 40, k);
        hero(g, x, 206, 30, { pose: 'walk', dir: -1, phase: t * 1.4, bag: true });
      }
      g.restore();
      // sabah ışığı artar
      g.fillStyle = `rgba(232,194,122,${seg(t, 2, 10) * 0.08})`; g.fillRect(0, 0, VW, VH);
    },
  };

  // 1 — Maslak'tan sonra: dev bir cam cephe. Camlar boş göğü yansıtır, birkaçının ardında loş biri; tek ışıklı oda, boş bir masa.
  // Aşağıda turnike kırmızı yanar, kapılar hemen açılmaz. Kahraman bakar, sonra yoluna devam eder.
  const PLAZA_H = 440;
  SCENES.ara1 = {
    dur: 10, amb: 'plaza',
    draw(g, t) {
      const camY = lerp(0, PLAZA_H - VH, seg(t, 0.4, 5.2));
      const cols = 6, cw = 42.6, rows = 12, rh = 30, top = 8;
      const EMPTY = [8, 4];
      const base = layer('ara1', VW, PLAZA_H, (b) => {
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
        // giriş katı: cam lobi, turnikeler, güvenlik
        const gy = top + rows * rh + 4;
        rect(b, 0, gy, VW, PLAZA_H - gy, HOP.petrolD);
        rect(b, 20, gy + 4, 216, 34, '#e8eef2');
        b.fillStyle = grad(b, 20, gy + 4, 20, gy + 38, [[0, 'rgba(160,190,210,0.2)'], [1, 'rgba(120,150,170,0.45)']]); b.fillRect(20, gy + 4, 216, 34);
        for (let x = 20; x < 236; x += 36) rect(b, x, gy + 4, 1.6, 34, '#5a6a78');
        figure(b, 196, gy + 38, 24, { shirt: '#2a2e3a', pants: '#22262e', hair: '#1a1a1a' });
        rect(b, 0, gy + 38, VW, PLAZA_H - gy - 38, '#a8a6a2'); rect(b, 0, gy + 38, VW, 1.4, '#d0ccc4');
        b.fillStyle = 'rgba(40,50,70,0.25)'; b.beginPath(); b.moveTo(0, gy + 39); b.lineTo(VW, gy + 39); b.lineTo(VW - 60, PLAZA_H); b.lineTo(0, PLAZA_H); b.closePath(); b.fill();
      });
      g.save(); g.translate(0, -camY);
      img(g, base, 0, 0);
      // boş masanın lambası titrer
      const ex = 2 + EMPTY[1] * cw, ey = top + 2 + EMPTY[0] * rh;
      glow(g, ex + 10, ey + 8, 5, 'rgba(255,230,160,A)', 0.6 + Math.sin(t * 17) * 0.1);
      // turnikeler
      const gy = top + rows * rh + 4;
      const alarm = t > 5.6 && t < 7 && Math.floor(t * 6) % 2;
      for (const x of [92, 116, 140]) {
        A.box(g, x, gy + 20, 6, 18, 1.5, '#5a5e68', A.K, 0.5);
        A.circle(g, x + 3, gy + 23, 1.4, alarm ? '#ff3a2a' : '#8a2a2a', null);
        if (alarm) glow(g, x + 3, gy + 23, 6, 'rgba(255,60,40,A)', 0.6);
      }
      // kahraman dışarıda, yukarı bakıyor; sonra döner ve gider
      const hy = PLAZA_H - 8;
      if (t < 6.8) hero(g, 70, hy, 30, { pose: 'stand', dir: 1, look: t < 5.6 ? 'up' : null, hold: 'folder', bag: true });
      else { const k = clamp01((t - 6.8) / 3.2); hero(g, lerp(70, -30, k), hy, 30, { pose: 'walk', dir: -1, phase: t * 1.4, bag: true }); }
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
  function envelope(g, x, y, s, flap) {
    g.save(); g.translate(x, y); g.scale(s, s);
    for (const d of [-1, 1]) { g.save(); g.rotate(d * (0.4 + flap * 0.5)); A.ellipse(g, d * 5, -2, 3.4, 1.4, '#ffffff', A.K, 0.5); g.restore(); }
    A.box(g, -4, -3, 8, 6, 0.8, '#fffbe8', A.K, 0.6);
    A.lin(g, -3.6, -2.6, 0, 0.4, '#c8b890', 0.5); A.lin(g, 3.6, -2.6, 0, 0.4, '#c8b890', 0.5);
    g.restore();
  }

  // Üsküdar'dan sonra: sahilde bankta laptop ve simit. Yan taraftaki kafenin camının ardında tek bir kişi, tek başına.
  // Laptoptan çıkan zarflar martılarla birlikte karşı kıyıya uçar; denizde Kız Kulesi, önünden vapur geçer.
  // Alçak güneş: gök sade, ışık havada değil; rıhtımda ve cephede sert kenarlı lekeler ve uzun gölgeler.
  SCENES.ara2 = {
    dur: 10.5, amb: 'uskudar',
    draw(g, t) {
      const z = lerp(1, 1.08, seg(t, 0, 10)), fx = 186, fy = 196;
      const back = layer('ara2b', VW, 152, (b) => {
        // sade gök: soluk yeşilden kremaya, ufukta okra; hale yok
        b.fillStyle = grad(b, 0, 0, 0, 150, [[0, '#a2b2a2'], [0.55, '#e4d4aa'], [1, '#ecbe78']]); b.fillRect(0, 0, VW, 152);
        A.circle(b, 214, 132, 8, '#f8ecc8', null);
        SC.pen(null);
        const sil = { wall: '#8a7068', wallD: '#7e6660', roof: '#76605a', trim: '#8a7068' };
        b.fillStyle = '#8e766c'; b.fillRect(0, 140, VW, 12);
        SC.hagiaSophia(b, 70, 146, 0.42, sil); SC.blueMosque(b, 150, 146, 0.42, sil); K.hillMosque(b, 232, 144, 0.32, sil);
      });
      const base = layer('ara2', VW, VH, (b) => {
        // kafe: dar cephe, içeride okra duvar; iki masa, yalnız birinde biri oturur
        rect(b, 0, 82, 84, 114, HOP.sageD);
        rect(b, 0, 76, 88, 9, '#3e4e3c');
        rect(b, 4, 92, 76, 100, '#d4ac68');
        rect(b, 4, 160, 76, 32, '#a8824c');
        // camdan giren alçak güneş: arka duvarda ve yerde keskin kenarlı açık leke
        lightPatch(b, [44, 98, 80, 98, 80, 146, 58, 146], HOP.cream, 0.6);
        lightPatch(b, [52, 160, 80, 160, 80, 192, 40, 192], HOP.ochreL, 0.7);
        for (const [x, who] of [[26, true], [62, false]]) {
          rect(b, x - 9, 160, 16, 2, '#5a3a24'); A.lin(b, x - 1, 162, x - 1, 176, '#5a3a24', 1);
          rect(b, x - 4, 157, 3, 3, '#f4ecd8');
          if (who) figure(b, x + 6, 178, 26, { pose: 'sit', dir: -1, shirt: HOP.bordo, hair: '#2a2020' });
        }
        for (const x of [4, 42, 80]) rect(b, x - 1, 92, 2, 100, '#2e3e2c');
        rect(b, 4, 140, 76, 1.5, 'rgba(46,62,44,0.8)');
        // güneşe dönük yan yüz
        rect(b, 84, 82, 4, 114, HOP.creamD); rect(b, 88, 76, 2, 9, HOP.ochre);
        // rıhtım: alçak güneşte krem, gölgeler uzun ve sert
        rect(b, 0, 196, VW, 44, '#d2bc92'); rect(b, 0, 196, VW, 2, HOP.cream);
        for (let x = 0; x < VW; x += 16) rect(b, x, 198, 0.6, 42, '#b8a078');
        lightPatch(b, [0, 198, 90, 198, 70, 240, 0, 240], HOP.ink, 0.28);
        for (const x of [120, 244]) { lightPatch(b, [x - 3, 197, x + 3, 197, x - 14, 240, x - 22, 240], HOP.ink, 0.3); A.box(b, x - 3, 188, 6, 9, 2, '#2e3434'); }
        lightPatch(b, [160, 198, 212, 198, 200, 226, 146, 226], HOP.ink, 0.26);
        // bank
        A.box(b, 160, 180, 52, 3, 1, HOP.bordo); A.box(b, 160, 172, 52, 3, 1, HOP.bordo);
        for (const x of [164, 206]) A.lin(b, x, 183, x, 196, '#2a2630', 1.6);
      });
      g.save();
      g.translate(fx, fy); g.scale(z, z); g.translate(-fx, -fy);
      img(g, back, 0, 0);
      seaBand(g, 152, 196, '#7e9a90', '#2c5860', t, 214);
      // Kız Kulesi (bayraksız): batıya bakan yüzü kremde, gerisi gölgede
      SC.pen('rgba(30,26,40,0.4)', 0.4);
      SC.maidensTower(g, 138, 172, 0.62, { wall: HOP.cream, wallD: '#b49c78', roof: HOP.petrolL, trim: '#e0cca4', win: '#4a4440', lit: HOP.ochreL, rock: '#3e4442' });
      SC.pen(null);
      // karşıdan geçen vapur
      SC.pen('rgba(30,26,40,0.4)', 0.4); SC.ferry(g, 300 - t * 9, 156, 0.32, { hull: HOP.bordoD, white: HOP.cream, win: '#5a5a50', funnel: HOP.ochre }); SC.pen(null);
      img(g, base, 0, 0);
      // kahraman bankta, dizinde laptop; yanında simit
      hero(g, 186, 196, 34, { pose: 'sit', dir: 1, typing: t < 7, phase: t });
      A.box(g, 192, 168, 11, 2, 0.6, '#c9ccd4', A.K, 0.5); A.poly(g, [194, 168, 203, 168, 205, 160, 196, 160], '#2a2e38', A.K, 0.5);
      glow(g, 199, 164, 6, 'rgba(180,230,215,A)', 0.35);
      const stolen = t > 7.6;
      if (!stolen) A.drawSimit(g, 172, 168, 0, 4.2);
      // zarflar ekrandan kalkıp martılarla karşı kıyıya uçar: az ve küçük
      for (let i = 0; i < 3; i++) {
        const t0 = 2.4 + i * 1.1, k = (t - t0) / 4.5;
        if (k <= 0 || k >= 1) continue;
        const x = lerp(198, 70 + i * 34, k), y = lerp(160, 78 + i * 12, ease(k)) - Math.sin(k * Math.PI) * 18;
        envelope(g, x, y, lerp(0.7, 0.3, k), Math.sin(t * 14 + i));
      }
      birds(g, t, 40, 3, HOP.cream, 11);
      // bir martı simidi kapar
      if (t > 6.6) {
        const k = clamp01((t - 6.6) / 3);
        const gx = k < 0.33 ? lerp(260, 174, k / 0.33) : lerp(174, 120, (k - 0.33) / 0.67), gy = k < 0.33 ? lerp(120, 162, k / 0.33) : lerp(162, 60, (k - 0.33) / 0.67);
        A.drawMarti(g, gx, gy + 6, t, k < 0.33 ? -1 : -1, false);
        if (stolen) A.drawSimit(g, gx - 2, gy + 6, 0, 3.4);
      }
      g.restore();
    },
  };

  // Tünel'den sonra: Karaköy'de eski bir hanın üst katı, öğle. Yüksek pencereden (dışarıda Haliç ve köprünün düz silüeti)
  // yere sert kenarlı bir ışık lekesi düşer. Yaşlı bileyici taş başında keski biler; yanında boş bir tabure.
  // Kahraman gelir, usta dönüp keskiyi sapından uzatır, eller boş taburenin üstünde buluşur; kahraman çıkar.
  function chisel(g, x, y, dir) {
    // (x, y) sapın ucu; sap ahşap, ağız çelik; dir: ağzın baktığı yön
    g.save(); g.translate(x, y); g.scale(dir, 1);
    A.box(g, 0, -1.1, 6, 2.2, 0.8, '#a8743e', A.K, 0.35);
    rect(g, 6, -0.6, 1, 1.2, '#6a6e74');
    A.poly(g, [7, -0.7, 13, -0.7, 14.4, 0, 13, 0.7, 7, 0.7], '#d8dce4', A.K, 0.3);
    g.restore();
  }
  SCENES.ara4 = {
    dur: 11.5, amb: 'atolye',
    cues: [[1.1, 'grind'], [2.9, 'grind'], [4.5, 'grind'], [7.5, 'clink'], [9.6, 'horn']],
    draw(g, t) {
      const BY = 200, WX = 26, WY = 30, WW = 42, WH = 70;
      // öğle güneşi dik: leke yerde, pencerenin önünde ve sağında; boş tabure ışığın içinde
      const FLOOR = [78, BY, 152, BY, 164, 228, 84, 228];
      const base = layer('ara4', VW, VH, (b) => {
        // büyük boş duvar: soluk yeşil, altta koyu süpürgelik
        rect(b, 0, 0, VW, VH, HOP.sage);
        rect(b, 0, 0, VW, 12, '#3e3226');                                  // tavan kirişi
        for (const x of [70, 150, 230]) rect(b, x, 12, 6, 4, '#2e2620');
        rect(b, 0, 12, VW, 1.4, '#2a221c');
        rect(b, 0, 168, VW, 32, HOP.sageD); rect(b, 0, 168, VW, 1.2, '#4a5a46');
        // pencere: Haliç, karşı kıyıda düz bloklar, köprünün alçak düz silüeti, bir vapur (kubbe yok)
        b.save(); b.beginPath(); b.rect(WX, WY, WW, WH); b.clip();
        b.fillStyle = grad(b, 0, WY, 0, WY + 40, [[0, '#cfd8cc'], [1, '#e6e2c8']]); b.fillRect(WX, WY, WW, 40);
        rect(b, WX, WY + 36, WW, 6, '#a4ae9e');
        for (const [x, w, h] of [[0, 7, 4], [8, 5, 6], [14, 9, 3], [24, 6, 5], [31, 11, 4]]) rect(b, WX + x, WY + 36 - h, w, h, '#a4ae9e');
        rect(b, WX, WY + 42, WW, WH - 42, '#7e9c98');
        rect(b, WX, WY + 48, WW, 1.6, '#4a5652');                             // köprü tabliyesi
        for (let x = 2; x < WW; x += 5) rect(b, WX + x, WY + 45.4, 0.5, 2.6, '#4a5652');
        for (const x of [6, 20, 34]) rect(b, WX + x, WY + 49.6, 3, 3, '#5a6662');
        rect(b, WX + 10, WY + 60, 10, 2, '#e8e4d4'); rect(b, WX + 13, WY + 58, 4, 2, '#e8e4d4');
        for (let x = 0; x < WW; x += 6) rect(b, WX + x, WY + 54 + (x % 12 ? 1 : 0), 3, 0.5, 'rgba(232,236,220,0.5)');
        b.restore();
        // kayıtlar ve iki yana açılmış perçinli demir kepenk kanatları
        rect(b, WX - 2, WY - 2, WW + 4, 2, '#3e3226'); rect(b, WX - 2, WY + WH, WW + 4, 3, '#cbbf9c');
        rect(b, WX + WW / 2 - 0.6, WY, 1.2, WH, '#3e3226'); rect(b, WX, WY + 26, WW, 1.2, '#3e3226');
        for (const x of [WX - 14, WX + WW + 2]) {
          rect(b, x, WY - 1, 12, WH + 2, '#3a4040'); rect(b, x, WY - 1, 12, 1, '#565e5c');
          for (let y = WY + 4; y < WY + WH; y += 10) { A.circle(b, x + 2, y, 0.6, '#5a6260', null); A.circle(b, x + 10, y, 0.6, '#5a6260', null); }
        }
        // raf: birkaç kutu, çividen sarkan zincir
        rect(b, 92, 112, 52, 2.4, '#5a4632'); rect(b, 94, 114, 2, 5, '#3e3226'); rect(b, 138, 114, 2, 5, '#3e3226');
        A.box(b, 96, 104, 10, 8, 0.6, '#8a6a46', A.K, 0.35); A.box(b, 108, 106, 8, 6, 0.6, '#6a7076', A.K, 0.35); A.box(b, 118, 102, 6, 10, 0.6, '#9a7a4e', A.K, 0.35);
        A.circle(b, 130, 104, 0.8, '#2e2620', null);
        for (let i = 0; i < 9; i++) A.ellipse(b, 130 + (i % 2 ? 0.4 : -0.4), 106 + i * 2.6, i % 2 ? 0.6 : 1.1, 1.5, null, '#4a4e52', 0.6);
        // sağdaki boş duvarda tek şey: kirişten sarkan palanga kancası ve duvardaki ince gölgesi
        lightPatch(b, [216, 18, 217, 18, 223, 72, 222, 72], '#6e8064', 0.6);
        A.lin(b, 214, 16, 214, 58, '#3a3e40', 0.8);
        for (let y = 18; y < 58; y += 3) A.ellipse(b, 214, y, 0.9, 1.4, null, '#3a3e40', 0.5);
        A.box(b, 210, 58, 8, 7, 1.4, '#4a4e50', A.K, 0.35);
        b.strokeStyle = '#3a3e40'; b.lineWidth = 1.2; b.beginPath(); b.arc(214, 70, 3, -Math.PI / 2, Math.PI * 0.9); b.stroke();
        // tahta döşeme
        rect(b, 0, BY, VW, VH - BY, '#5a4632');
        for (let y = BY + 6; y < VH; y += 8) rect(b, 0, y, VW, 0.6, '#4a3828');
        // yere düşen sert kenarlı güneş lekesi; içinde pencere kayıtlarının gölgesi
        lightPatch(b, FLOOR, HOP.ochreL, 0.62);
        lightPatch(b, [115, BY, 117, BY, 125, 228, 123, 228], '#5a4632', 0.6);
        lightPatch(b, [81, 214, 158, 214, 159, 216, 82, 216], '#5a4632', 0.5);
        // bileği taşının dökme demir ayağı
        rect(b, 58, 182, 4, 18, '#3a4040'); rect(b, 52, 198, 16, 2, '#2e3434');
      });
      img(g, base, 0, 0);
      // usta: taburede, taşa (sola) dönük biler; sonra kahramana döner, keskiyi uzatır, eli geri çekilir
      const MX = 92, turn = t > 5.8 && t < 9.4, give = seg(t, 6.3, 7.3), back = seg(t, 8.1, 8.8), grind = t < 5.4;
      const master = { pose: 'sit', dir: turn ? 1 : -1, shirt: '#4a5a6a', pants: '#3a3030', hair: '#e8e4dc', skin: '#e0b090', glasses: true, phase: t };
      if (turn) master.reach = [lerp(lerp(18, 40, give), 18, back), lerp(lerp(-30, -52, give), -30, back)];
      else if (grind) master.reach = [24 + Math.sin(t * 5) * 1.5, -40];
      else master.reach = [18, -30];
      // kısa öğle gölgeleri: dik ışık, gölge dipte
      for (const x of [MX - 8, 120]) lightPatch(g, [x - 2, BY, x + 18, BY, x + 20, BY + 3, x, BY + 3], HOP.ink, 0.3);
      // iki tabure: biri ustanın, biri boş
      for (const x of [MX - 7, 121]) { rect(g, x - 1, BY - 15, 16, 3, HOP.bordo); rect(g, x + 1, BY - 12, 2, 12, HOP.bordoD); rect(g, x + 11, BY - 12, 2, 12, HOP.bordoD); }
      // dönen taş; usta dönünce yavaşlayıp durur
      const ang = t < 5.6 ? t * 14 : 5.6 * 14 + (1 - Math.exp(-(t - 5.6) * 1.5)) * 6;
      g.save(); g.strokeStyle = '#3a4040'; g.lineWidth = 2; g.beginPath(); g.arc(60, 173, 11, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.restore();
      A.circle(g, 60, 173, 9, '#9a968a', A.K, 0.4); A.circle(g, 60, 173, 2.4, '#6a6660', null);
      for (let k = 0; k < 4; k++) { const a = ang + k * Math.PI / 2; A.lin(g, 60 + Math.cos(a) * 3.6, 173 + Math.sin(a) * 3.6, 60 + Math.cos(a) * 7.6, 173 + Math.sin(a) * 7.6, '#7e7a70', 0.5); }
      figure(g, MX, BY, 54, master);
      // keski: önce taşta, sonra sapı öne uzatılan elde, sonra kahramanın elinde
      const u = 0.54, md = turn ? 1 : -1, mh = [MX + md * master.reach[0] * u, BY + master.reach[1] * u];
      const handed = t > 7.5;
      if (grind) {
        chisel(g, mh[0] + 2, mh[1], -1);
        // kıvılcımlar: taşın değdiği yerden aşağı ve sağa, kısa çizgiler
        for (let i = 0; i < 7; i++) {
          const k = (t * 2.2 + i * 0.37) % 1, a = 0.25 + ((i * 0.53) % 0.9);
          const r = 2 + k * 18, x0 = 67 + Math.cos(a) * r, y0 = 178 + Math.sin(a) * r + k * k * 6;
          A.lin(g, x0, y0, x0 + Math.cos(a) * 2, y0 + Math.sin(a) * 2, `rgba(255,${200 + i * 6},120,${1 - k})`, 0.7);
        }
      } else if (turn && !handed) chisel(g, mh[0] + 13, mh[1], -1);      // ağız ustaya, sap kahramana
      else if (!turn && t < 6) chisel(g, mh[0] + 2, mh[1], -1);
      // kahraman sağdan girer, boş taburenin yanında durur; keskiyi alır, bakar, cebine koyar, çıkar
      const HX = 142;
      let hx = HX, pose = 'stand', dir = -1, reach;
      if (t < 4.6) { hx = lerp(290, HX, clamp01((t - 1.0) / 3.6)); pose = 'walk'; }
      else if (t > 9.4) { hx = lerp(HX, 300, clamp01((t - 9.4) / 2.6)); pose = 'walk'; dir = 1; }
      const take = seg(t, 6.6, 7.4), look = seg(t, 7.8, 8.4), pocket = seg(t, 8.7, 9.2);
      if (pose === 'stand') {
        if (t < 7.5) reach = take > 0 ? [lerp(10, 34, take), lerp(-30, -53, take)] : undefined;
        else reach = [lerp(lerp(34, 20, look), 6, pocket), lerp(lerp(-53, -48, look), -36, pocket)];
      }
      hero(g, hx, BY, 54, { pose, dir, phase: t * 1.3, bag: true, reach });
      if (handed && pocket < 1 && pose === 'stand') {
        const hp = [hx - reach[0] * u, BY + reach[1] * u];
        chisel(g, hp[0] + 3, hp[1], -1);
        if (t > 7.9 && t < 8.6 && Math.floor(t * 6) % 2) glow(g, hp[0] - 12, hp[1], 4, 'rgba(255,250,230,A)', 0.8);
      }
    },
  };

  // 5 — Yerebatan'dan sonra: karanlık suda kendi yansıması. Su durulunca yansımada atölyenin ateşi belirir.
  // Işık havada değil: sütun diplerindeki lambalar gövdelerde sert kenarlı okra şeritler bırakır.
  SCENES.ara5 = {
    dur: 11, amb: 'sarnic',
    cues: [[6.2, 'forge'], [7.6, 'forge']],
    draw(g, t) {
      const base = layer('ara5', VW, VH, (b) => {
        rect(b, 0, 0, VW, VH, '#0e1a1a');
        for (let row = 0; row < 3; row++) {
          const sc = [0.45, 0.65, 0.9][row], col = ['#142628', '#1a3232', '#284038'][row], step = [34, 52, 84][row];
          for (let x = (row * 13) % step; x < VW + step; x += step) K.column(b, x, 150, sc, col, A.shade(col, 0.25), row === 1 && x > 150 && x < 200);
          b.strokeStyle = col; b.lineWidth = 3 * sc; for (let x = (row * 13) % step; x < VW + step; x += step) { b.beginPath(); b.arc(x + step / 2, 150 - 150 * sc, step / 2, Math.PI, 0); b.stroke(); }
        }
        // ön sıra sütunların (26, 110, 194) dibinde lamba: gövdede sert okra şerit, tepesi eğik kesik
        for (const x of [26, 110, 194]) {
          lightPatch(b, [x - 4.5, 150, x + 2, 150, x + 2, 96, x - 4.5, 104], HOP.ochre, 0.55);
          lightPatch(b, [x - 4.5, 150, x - 1, 150, x - 1, 112, x - 4.5, 116], HOP.ochreL, 0.5);
        }
        // taş geçit
        rect(b, 0, 146, 110, 10, '#34383a'); rect(b, 0, 146, 110, 1.6, '#4e5650');
        lightPatch(b, [20, 146, 40, 146, 44, 148, 16, 148], HOP.ochreL, 0.5);
        for (const x of [26, 110, 194]) { rect(b, x - 9, 143, 3, 3, HOP.ochreL); glow(b, x - 7.5, 144.5, 5, 'rgba(240,200,120,A)', 0.6); }
      });
      img(g, base, 0, 0);
      // su
      g.fillStyle = grad(g, 0, 156, 0, VH, [[0, HOP.petrol], [1, '#0a1e22']]); g.fillRect(0, 156, VW, VH - 156);
      g.fillStyle = 'rgba(200,154,72,0.2)'; for (const x of [26, 110, 194]) g.fillRect(x - 4.5, 158, 6.5, 54);
      // ateşin yansıması belirir
      const fire = seg(t, 4.6, 7);
      const ripple = t > 2 && t < 5 ? (5 - t) / 3 : 0;
      // yansıma: kahramanın ters görüntüsü, dalgayla bozulur
      const rx = 86, ry = 156;
      g.save(); g.beginPath(); g.rect(0, 156, VW, 84); g.clip();
      if (fire > 0) {
        // suda, ters: atölyede örsün başındaki kendisi; ardında ocağın sert kenarlı okra kapı ışığı
        g.save(); g.globalAlpha = fire; g.translate(0, ry * 2); g.scale(1, -1);
        lightPatch(g, [rx - 2, ry - 2, rx + 58, ry - 2, rx + 58, ry - 62, rx - 2, ry - 62], HOP.ochre, 0.32);
        lightPatch(g, [rx + 10, ry - 2, rx + 32, ry - 2, rx + 32, ry - 24, rx + 10, ry - 24], HOP.ochreL, 0.45);
        A.poly(g, [rx + 4, ry - 18, rx + 30, ry - 18, rx + 34, ry - 21, rx + 34, ry - 15, rx + 27, ry - 14, rx + 26, ry - 8, rx + 10, ry - 8, rx + 9, ry - 14, rx + 4, ry - 15], '#2a1810', null);
        rect(g, rx + 12, ry - 8, 12, 8, '#2a1810');
        figure(g, rx + 46, ry, 46, Object.assign({}, HERO, { pose: 'stand', dir: -1, reach: [16, -66 + Math.abs(Math.sin(t * 4.5)) * 22] }));
        sparks(g, rx + 26, ry - 20, t, 0.7, 10, 3);
        g.restore();
      }
      g.save(); g.globalAlpha = 0.55 * (1 - fire * 0.7);
      for (let y = 0; y < 60; y += 2) {
        const dx = Math.sin(y * 0.5 + t * 6) * ripple * 4;
        g.save(); g.beginPath(); g.rect(0, ry + y, VW, 2); g.clip(); g.translate(dx, ry * 2); g.scale(1, -1);
        hero(g, rx, ry, 44, { pose: 'kneel', dir: 1 });
        g.restore();
      }
      g.restore();
      // halkalar
      for (let i = 0; i < 3; i++) { const k = ((t - 2 + i * 0.6) % 3) / 3; if (t < 2 || t > 6) continue; g.strokeStyle = `rgba(200,240,240,${0.5 * (1 - k)})`; g.lineWidth = 0.6; g.beginPath(); g.ellipse(rx + 23, 158, 4 + k * 40, 1 + k * 6, 0, 0, TAU); g.stroke(); }
      g.restore();
      // tavandan damlalar
      for (let i = 0; i < 3; i++) { const k = ((t * 0.7 + i * 0.37) % 1); A.circle(g, 60 + i * 70, 20 + k * 136, 0.8, 'rgba(180,230,230,0.7)', null); }
      // kahraman kenarda diz çökmüş, eli suda
      hero(g, rx, 156, 44, { pose: 'kneel', dir: 1 });
      // sudan vuran ocak ışığı: geçidin ön yüzünde ve kahramanın dizinin dibinde sert okra leke
      if (fire > 0) lightPatch(g, [rx - 14, 147.6, 110, 147.6, 110, 156, rx - 20, 156], HOP.ochre, 0.6 * fire);
    },
  };

  // plazanın giriş kartı: mavi başlıkta cam kule, fotoğrafta kahramanın kendisi, altta yeşil şerit (kapı artık açık)
  function badge(g, x, y) {
    const L = x - 10, T = y - 12;
    // boyun askısı
    g.strokeStyle = HOP.petrol; g.lineWidth = 1.4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - 2.4, T + 1.6); g.lineTo(x - 9, T - 16); g.moveTo(x + 2.4, T + 1.6); g.lineTo(x + 9, T - 16); g.stroke();
    A.box(g, x - 2.6, T - 1.6, 5.2, 3.6, 0.8, '#b8bec8', A.K, 0.4);
    A.box(g, L, T, 20, 24, 2, '#ffffff', A.K, 0.6);
    g.save(); A.rr(g, L, T, 20, 24, 2); g.clip();
    rect(g, L, T + 3.6, 20, 5.4, HOP.petrolL);
    rect(g, L + 2.6, T + 4.4, 4.4, 3.8, '#9ad8ff');
    g.strokeStyle = HOP.petrolL; g.lineWidth = 0.35; g.beginPath();
    for (const k of [1.1, 2.2, 3.3]) { g.moveTo(L + 2.6 + k, T + 4.4); g.lineTo(L + 2.6 + k, T + 8.2); }
    g.moveTo(L + 2.6, T + 6.3); g.lineTo(L + 7, T + 6.3); g.stroke();
    rect(g, L + 9, T + 5.6, 8, 1, 'rgba(255,255,255,0.75)');
    // fotoğraf: kendisi (kahverengi saç, gözlük, turkuaz kapüşon)
    rect(g, L + 2.4, T + 10.4, 7.4, 8.4, '#cfe3f5');
    A.ellipse(g, L + 6.1, T + 18.8, 3.6, 2.4, HERO.shirt, null);
    A.circle(g, L + 6.1, T + 14.4, 2.4, HERO.skin, null);
    A.ellipse(g, L + 5.6, T + 13.1, 2.6, 1.5, HERO.hair, null);
    A.circle(g, L + 7.2, T + 14.6, 0.75, 'rgba(210,236,255,0.6)', A.K, 0.3);
    // ad çizgileri (yazısız)
    rect(g, L + 11.4, T + 11.4, 6.4, 1.2, '#7d8490'); rect(g, L + 11.4, T + 14.2, 5, 1, '#c8ccd4'); rect(g, L + 11.4, T + 16.6, 6, 1, '#c8ccd4');
    rect(g, L, T + 20.4, 20, 3.6, '#4fa86a');
    g.restore();
    A.box(g, x - 3, T + 1.1, 6, 1.6, 0.8, '#c8ccd4', null);
    A.rr(g, L, T, 20, 24, 2); A.fs(g, null, A.K, 0.6);
  }
  // laptop ekranının büyütülmüş hâli: zarf açılır, içinden giriş kartı yükselir. k: balonun açıklığı (kapanırken laptopa döner)
  function mailBubble(g, t, k, kOpen, kCard) {
    // sessiz: daha küçük, hale yok, kremli ekran ve petrol başlık
    const cx = lerp(125, 106, k), cy = lerp(168, 120, k), s = k * 0.74;
    if (k > 0.96) for (let i = 0; i < 3; i++) { const q = (i + 1) / 4; A.circle(g, lerp(cx + 6, 124, q), lerp(cy + 20, 164, q), 1.4 - i * 0.25, '#ece4cc', A.K, 0.4); }
    g.save(); g.translate(cx, cy); g.scale(s, s);
    A.box(g, -33, -25, 66, 50, 5, '#26302e', A.K, 0.6);
    A.box(g, -29, -21, 58, 42, 2.4, '#ece4cc', null);
    A.box(g, -29, -21, 58, 4.6, 2.4, HOP.petrolL, null); rect(g, -29, -18.8, 58, 2.4, HOP.petrolL);
    for (const x of [-26, -23, -20]) A.circle(g, x, -18.7, 0.8, 'rgba(255,255,255,0.7)', null);
    g.save(); A.rr(g, -29, -21, 58, 42, 2.4); g.clip();
    const ey = 6, open = kOpen > 0.5;
    // açılmış kapak kartın arkasında kalır
    if (open) A.poly(g, [-14, ey, 14, ey, 0, ey - lerp(0, 10, (kOpen - 0.5) * 2)], '#f2ead2', A.K, 0.6);
    if (kCard > 0) {
      badge(g, 0, lerp(ey + 10, -5, ease(kCard)));
    }
    // zarfın gövdesi (kartın alt ucu içinde kalır)
    A.box(g, -14, ey, 28, 15, 1.4, '#fffbe8', A.K, 0.6);
    A.lin(g, -13.4, ey + 14.4, -2, ey + 6, '#d8ccb0', 0.5); A.lin(g, 13.4, ey + 14.4, 2, ey + 6, '#d8ccb0', 0.5);
    if (!open) A.poly(g, [-14, ey, 14, ey, 0, ey + lerp(10, 0, kOpen * 2)], '#f2ead2', A.K, 0.6);
    g.restore();
    g.restore();
  }

  // Köprüden sonra: gece otobüsü Anadolu yakasına geçiyor. Kahraman geriye dönük oturmuş, laptopta yazıyor.
  // Üsküdar'da yolladığı zarflardan biri geri döner: plazanın giriş kartı, üstünde kendi fotoğrafı (Maslak'taki kapı artık açık).
  // Karta bakar; sonra camdan Anadolu yakasının ışıklarına, tepede yanıp sönen Çamlıca'ya bakar. Laptopu kapatır,
  // çantasını alıp ayağa kalkar, yüzünü gidilen yöne çevirir ve durak düğmesine basar: kendi yakasında inecek.
  SCENES.ara7 = {
    dur: 14, amb: 'kopru',
    cues: [[0.5, 'keys'], [1.8, 'keys'], [3.35, 'ding'], [9.1, 'kapak'], [10.2, 'durak']],
    draw(g, t) {
      // otobüs sonda durağa yaklaşıp yavaşlar: manzara alınan yol (s) ile kayar
      const slow = Math.max(0, t - 11.5), s = t - 0.16 * slow * slow, sp = 1 - 0.32 * slow;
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
        // oturuyor, geriye (geldiği yakaya) dönük; dizinde laptop
        A.box(g, 100, 176, 10, 14, 3, '#3a3440');
        // ekrandan başını kaldırıp cama, Çamlıca'nın ışığına döner
        hero(g, 134, 188, 46, { pose: 'sit', dir: -1, bag: false, typing: t < 3.2, phase: t, away: t > 7 && t < 8.7 });
        const lid = seg(t, 8.6, 9.3);
        A.box(g, 121, 174, 11, 2, 0.6, '#c9ccd4', A.K, 0.5);
        const ly = lerp(166, 172.6, lid), lx = lerp(-2, 0, lid);
        A.poly(g, [130, 174, 121, 174, 121 + lx, ly, 130 + lx, ly], lid < 1 ? '#2a2e38' : '#9aa0aa', A.K, 0.5);
        if (lid < 1) glow(g, 126, 167, 13, 'rgba(160,220,255,A)', 0.45 * (1 - lid));
      } else {
        // ayakta, çantası sırtında, yüzü gidilen yöne: direğe uzanıp düğmeye basar, sonra direğe tutunur
        const press = seg(t, 9.8, 10.2) * (1 - seg(t, 10.5, 10.9));
        hero(g, 148, 189, 46, { pose: 'stand', dir: 1, bag: true, reach: [26, lerp(-72, -91, press)] });
      }
      g.restore();
      // Üsküdar'da yolladığı zarflardan biri geri döner, kanat çırparak laptopa iner
      const ke = (t - 1.9) / 1.4;
      if (ke > 0 && ke < 1) {
        const es = ke < 0.75 ? lerp(0.6, 1.5, ke / 0.75) : lerp(1.5, 0.5, (ke - 0.75) / 0.25);
        envelope(g, lerp(-12, 124, ease(ke)), lerp(58, 166, ke * ke) - Math.sin(ke * Math.PI) * 18, es, Math.sin(t * 16));
      }
      // ekranda: zarf açılır, giriş kartı çıkar; laptop kapanınca balon ekrana geri döner
      const pop = seg(t, 3.3, 3.6) * (1 - seg(t, 8.6, 9.05));
      if (pop > 0.01) mailBubble(g, t, pop, seg(t, 3.7, 4.3), seg(t, 4.3, 5.2));
      g.restore();
    },
  };

  // Şişli'den sonra — akşam: kahraman boşalmış ofiste tek başına. Cam cephenin ardında karşı plaza; ışıklar teker
  // teker söner, sonunda koyu petrol cephede tek ışıklı pencere kalır. Oradaki kişi kahramana el sallar; o da sallar.
  SCENES.ara8 = {
    dur: 11.5, amb: 'mesai',
    draw(g, t) {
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
      // karşı plazanın pencereleri: ışıklar teker teker söner; [satır, sütun, sönme anı]. Tek pencere hep yanık kalır.
      const LIT = [[0, 0, 1.0], [2, 4, 1.6], [0, 3, 2.2], [3, 1, 2.8], [1, 0, 3.4], [2, 2, 4.0], [0, 4, 4.6], [1, 1, 5.3], [2, 0, 6.0], [3, 4, 6.8]];
      const SP = [1, 3];
      for (let row = 0; row < 4; row++) for (let col = 0; col < 5; col++) {
        const x = 30 + col * 42, y = 34 + row * 40, w = 32, h = 28;
        const special = row === SP[0] && col === SP[1];
        const L = LIT.find((l) => l[0] === row && l[1] === col);
        const on = special || (L && t < L[2]);
        rect(g, x - 2, y - 2, w + 4, h + 4, HOP.petrolD);
        if (!on) { rect(g, x, y, w, h, '#18302f'); rect(g, x, y, w, 1.2, 'rgba(160,190,170,0.12)'); continue; }
        // içerisi düz renk alanları: duvar, zemin, tavan lambasının duvara ve yere düşen keskin ışığı
        rect(g, x, y, w, h, special ? HOP.sage : '#8a8462');
        rect(g, x, y + h * 0.72, w, h * 0.28, special ? HOP.ochre : '#7a6a44');
        lightPatch(g, [x + 6, y, x + 22, y, x + 26, y + h * 0.72, x + 2, y + h * 0.72], special ? HOP.cream : '#b0a274', 1);
        lightPatch(g, [x + 2, y + h * 0.72, x + 26, y + h * 0.72, x + 30, y + h, x, y + h], special ? HOP.ochreL : '#9a8656', 1);
        rect(g, x + 2, y + 19, 18, 1.6, special ? HOP.bordoD : '#4a4436');
        if (special || (row === 1 && col === 1) || (row === 2 && col === 0)) {
          rect(g, x + 5, y + 14, 6, 5, '#22282a'); rect(g, x + 6, y + 15, 4, 3, special ? '#bfe0d8' : '#8aa8a0');
          figure(g, x + 22, y + h, 20, { pose: special && t > 5.4 && t < 8.6 ? 'stand' : 'desk', dir: -1, shirt: special ? HOP.bordo : '#5a6458', pants: '#2e3436', hair: special ? '#2a2020' : '#3a3430', wave: special && t > 5.4 && t < 8.6, phase: t, typing: true });
        }
        // sönmeden hemen önce kısa bir titreme
        if (L && t > L[2] - 0.25) rect(g, x, y, w, h, `rgba(20,40,40,${Math.floor(t * 30) % 2 ? 0.5 : 0})`);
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
      // kahraman laptopunun başında; el sallanınca o da sallar
      const waving = t > 7.4 && t < 9.6;
      A.box(g, 52, 206, 22, 4, 1.4, '#22282a', A.K, 0.5); A.lin(g, 63, 210, 63, 230, '#22282a', 1.6);
      hero(g, 62, 208, 46, { pose: 'desk', dir: 1, wave: waving, typing: !waving, phase: t });
      A.box(g, 80, 184, 12, 2, 0.6, '#c9ccd4', A.K, 0.5); A.poly(g, [82, 184, 92, 184, 94, 175, 84, 175], '#22282a', A.K, 0.5);
      glow(g, 86, 180, 6, 'rgba(170,230,215,A)', 0.45);
    },
  };

  // Ataşehir'den sonra — gece, finans merkezinin meydanı: fidye yazılımı kuleleri karartmış, cephedeki LED pano ölü bir
  // kırmızıya kilitlenmiş; laptopun ışığı da kahramanın yüzüne kırmızı vurur. Kahraman alçak duvarda son satırları yazar;
  // ışık ılır, kuleler kat kat yeniden yanar (seyrek, tek tük pencere). Pano kararır, ince bir çubuk dolar, sonra sıcak
  // bir renge döner; lobinin ışığı meydana keskin bir leke düşürür. Gece bekçisi iki ince belli çayla gelir, yan yana
  // otururlar. Uzakta tepede Çamlıca Kulesi'nin ışığı yanıp söner: sıradaki yer.
  SCENES.atasehir = {
    dur: 13.5, amb: 'finans', cues: [[0.6, 'keys'], [1.7, 'keys'], [2.9, 'ding'], [5.8, 'ding'], [9.6, 'kapak']],
    draw(g, t) {
      const TW = [[6, 60, 34], [86, 166, 16], [174, 214, 64]];   // kuleler: sol, orta (LED panolu), sağ
      const TC = [['#173842', '#1f4650'], ['#1b3e48', '#24505a'], ['#132f38', '#1a3c46']];   // kule yüzleri: gölge, ışık alan kenar
      const P = [112, 44, 32, 20];   // LED pano: x, y, w, h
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
        rect(b, 100, 184, 52, 12, '#0e2228');
        // meydan: düz renk; duvar sade beton
        rect(b, 0, 196, VW, 44, '#22383a'); rect(b, 0, 196, VW, 1, '#2e4846');
        rect(b, FX, 214 - 8 * S, 120 * S, 12 * S, '#5a6a64'); rect(b, FX, 214 - 8 * S, 120 * S, 1, '#7a8a80');
      });
      img(g, base, 0, 0);
      // kuleler kat kat yeniden yanar (aşağıdan yukarı, kule kule) — ama seyrek: tek tük pencere
      for (let k = 0; k < TW.length; k++) {
        const [x0, x1, top] = TW[k], r = A.rng(70 + k);
        for (let y = 196 - 7, f = 0; y > top + 2; y -= 7, f++) {
          const on = t > 3.1 + k * 0.45 + f * 0.07;
          for (let x = x0 + 3; x < x1 - 4; x += 6) {
            const lit = r() < 0.09, warm = r() < 0.85;
            if (!on || !lit) continue;
            if (k === 1 && y > P[1] - 8 && y < P[1] + P[3] + 2 && x > P[0] - 4 && x < P[0] + P[2] + 2) continue;
            if (k === 1 && y > 180) continue;
            g.fillStyle = warm ? HOP.ochreL : '#a8c8b8'; g.fillRect(x, y + 1, 3.4, 3.6);
          }
        }
        // ikaz lambası hep yanar
        A.circle(g, (x0 + x1) / 2, top - 6, 0.9, Math.floor(t * 1.6 + k) % 2 ? '#d84a3a' : '#5a1a1a', null);
      }
      // LED pano: ölü kırmızı düz renk → kararır, ince çubuk dolar → sıcak renk (simge yok)
      const [px, py, pw, ph] = P;
      if (t < 4.6) {
        const cold = 1 - seg(t, 2.8, 3.6);
        rect(g, px, py, pw, ph, '#05090a');
        g.globalAlpha = cold * (0.85 + 0.15 * (Math.floor(t * 1.4) % 2)); rect(g, px, py, pw, ph, '#8a1e22'); g.globalAlpha = 1;
      } else if (t < 8.4) {
        rect(g, px, py, pw, ph, '#05090a');
        g.globalAlpha = seg(t, 4.6, 5.0) * (1 - seg(t, 7.9, 8.4));
        rect(g, px + 4, py + ph - 6, (pw - 8) * seg(t, 5.2, 7.6), 1.4, HOP.ochre);
        g.globalAlpha = 1;
      } else {
        rect(g, px, py, pw, ph, '#05090a');
        g.globalAlpha = seg(t, 8.4, 9.2);
        rect(g, px, py, pw, ph, HOP.ochre); rect(g, px, py + ph * 0.62, pw, ph * 0.38, HOP.sageL);
        g.globalAlpha = 1;
      }
      // lobinin ışığı: içi okra, meydana keskin kenarlı açık bir leke düşer
      const lob = seg(t, 3.1, 3.8);
      if (lob > 0) {
        g.globalAlpha = lob; rect(g, 100, 184, 52, 12, HOP.ochre); rect(g, 125, 184, 1.2, 12, '#7a5a2a'); g.globalAlpha = 1;
        lightPatch(g, [100, 196, 152, 196, 176, 226, 108, 226], '#c8a868', 0.28 * lob);
      }
      // Çamlıca'nın ışığı: sonda yanıp söner (küçük nokta)
      const cl = 0.4 + 0.6 * seg(t, 10.6, 11.4) * (0.6 + 0.4 * Math.sin(t * 5));
      glow(g, 238, 117, 4, 'rgba(232,194,122,A)', cl * 0.8);
      A.circle(g, 238, 117, 1, '#f4e4c0', null);
      // ön plan: duvar, kahraman, bekçi — küçük ve solda; meydanın çoğu boş kalır
      g.save(); g.translate(FX, 214); g.scale(S, S); g.translate(-FX, -214);
      // kahraman: duvarda laptopla; çay gelince kapağı kapatır. Ekranın ışığı önce kırmızı, kilit açılınca ılık.
      const tea = t > 10.2, warmK = seg(t, 2.8, 3.6);
      if (t < 9.6) glow(g, 76, 186, 14, warmK > 0.5 ? 'rgba(232,194,122,A)' : 'rgba(200,40,40,A)', 0.45 * Math.abs(warmK * 2 - 1));
      hero(g, 64, 214, 44, { pose: 'sit', dir: 1, typing: t < 9.4, phase: t });
      if (t < 9.6) {
        A.box(g, 72, 196, 12, 2, 0.6, '#c9ccd4', null); A.poly(g, [74, 196, 84, 196, 86, 187, 76, 187], '#2a2e38', null);
        A.poly(g, [75.2, 195, 83.2, 195, 85, 188, 77, 188], warmK > 0.5 ? HOP.ochreL : '#c83030', null);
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

  // Eyüp'ten sonra — oyunun kalbi. Gece yarısı tepede iki kişilik bir bank; aşağıda Haliç ve karşı kıyının seyrek ışıkları.
  // Kahraman elinde iki ince belli çayla gelir, birini bankın öbür ucuna koyar, bir ucuna oturur. Rüzgâr, bir yaprak.
  // Bir süre oturur; sonra kalkar ve yürür. İkinci bardak bankta, buharı tüterek kalır. Müzik yok.
  // Bank sağda, sokak lambasının yere düşürdüğü keskin ışık lekesinin içinde; solda boş gök ve servi.
  SCENES.eyup = {
    dur: 15, amb: 'eyupTepe', cues: [[3.3, 'glass']],
    draw(g, t) {
      const BX = 56;   // bank sağ üçte bire kaydırıldı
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
        // sokak lambası (bankın sağında): ampulde küçük bir ışık; yere keskin kenarlı açık leke, bankın sert gölgesi sola düşer
        lightPatch(b, [136, 203, 252, 201, 256, 230, 118, 232], HOP.ochreD, 0.3);
        lightPatch(b, [BX + 88, 214, BX + 176, 214, BX + 168, 220, BX + 76, 220], '#0a1618', 0.7);
        rect(b, 242, 140, 1.6, 64, '#0a1618'); rect(b, 238, 138, 9, 2.4, '#0a1618');
        glow(b, 242.5, 141.5, 5, 'rgba(232,194,122,A)', 0.55); rect(b, 240, 140.4, 5, 1.4, HOP.ochreL);
        // iki kişilik bank: bordo-kahve tahta, lambadan gelen ışık üst kenarlarda
        for (const x of [BX + 100, BX + 166]) { A.lin(b, x, 214, x, 202, '#141a1c', 2.2); A.lin(b, x, 202, x - 2, 182, '#141a1c', 1.8); }
        rect(b, BX + 90, 199, 86, 4, HOP.bordo); rect(b, BX + 90, 199, 86, 0.8, HOP.ochreD);
        for (const y of [184, 190]) { rect(b, BX + 92, y, 82, 3.4, '#5e2a26'); rect(b, BX + 92, y, 82, 0.7, HOP.ochreD); }
      });
      img(g, base, 0, 0);
      const sit = t >= 3 && t < 10.6;
      // ikinci bardak: bankın öbür ucunda
      if (t >= 3.2) teaGlass(g, BX + 160, 199, 1.1, t, 1 - seg(t, 13, 15) * 0.4);
      if (t < 3) {
        const k = clamp01(t / 2.9);
        hero(g, lerp(-24, BX + 112, k), 214, 46, { pose: 'walk', dir: 1, phase: t * 1.2, reach: [14, -50] });
        const hx = lerp(-24, BX + 112, k) + 5;
        teaGlass(g, hx + 2, 194, 1, t, 0.8); teaGlass(g, hx + 6, 195, 1, t, 0.8);
      } else if (sit) {
        hero(g, BX + 108, 214, 46, { pose: 'sit', dir: 1, reach: [20, -36] });
        teaGlass(g, BX + 117, 197, 1, t, 0.9);
      } else {
        const k = clamp01((t - 10.6) / 3.6);
        hero(g, lerp(BX + 118, 290, k), 214, 46, k <= 0.02 ? { pose: 'stand', dir: 1 } : { pose: 'walk', dir: 1, phase: t * 1.2 });
      }
      // rüzgârda bir yaprak
      if (t > 5 && t < 10) {
        const k = (t - 5) / 5, lx = lerp(-10, 270, k), ly = 150 + k * 40 + Math.sin(t * 3) * 8;
        A.ellipse(g, lx, ly, 2.2, 1, HOP.ochreD, null, 0, t * 4);
      }
    },
  };

  // Şile'den sonra — gece fener: dönen ışık denizi tarar. Kahraman kayalıkta oturmuş, denize bakar; ışık her
  // dönüşte üstünden geçer.
  SCENES.sile = {
    dur: 11, amb: 'sile',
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
      const fx = 221, fy = 57, a = t * 0.85, side = Math.cos(a), k = Math.abs(side);
      if (side < -0.06) {
        const cx = fx + side * 200, w = 8 + 34 * k;
        lightPatch(g, [cx - w, 146, cx + w * 0.7, 146, cx + w * 0.9, 149, cx - w * 1.1, 149], HOP.ochreL, 0.55 * k);
        lightPatch(g, [cx - w * 0.6, 153, cx + w * 0.5, 153, cx + w * 0.6, 154.6, cx - w * 0.7, 154.6], HOP.ochreL, 0.35 * k);
      }
      // lamba odası ışık bize dönünce parlar; ampulde küçük bir hâle
      const front = Math.sin(a);
      if (front > 0) rect(g, 214, 50, 14, 12, `rgba(255,248,220,${0.75 * front})`);
      glow(g, fx, fy, 11, 'rgba(255,236,170,A)', 0.55);
      // ışık üstünden geçince kayada keskin bir ışık lekesi ve kahramanın sert gölgesi
      const lit = side < -0.6 ? Math.min(1, (k - 0.6) * 2.5) : 0;
      if (lit > 0) {
        lightPatch(g, [132, 189, 180, 157, 214, 129, 206, 146, 176, 170, 140, 196], HOP.ochreD, 0.55 * lit);
        lightPatch(g, [160, 171, 165, 170, 150, 186, 145, 186], HOP.ink, 0.7 * lit);
      }
      // kahraman kayada, fenerin dibinde küçük; denize (sola, boşluğa) bakıyor
      hero(g, 166, 172, 30, { pose: 'sit', dir: -1, bag: true });
    },
  };

  // Sanayi'den sonra — şafak öncesi: sanayide açık kalan tek çay ocağı. Floresan ışık, camın ardında iki kişi:
  // çaycı ve kahraman. Komşu dükkânların kepenkleri teker teker iner; çay ocağınınki yarıda kalır, ışık kaldırıma düşer.
  SCENES.sanayi = {
    dur: 11, amb: 'kadosan', cues: [[3, 'shutter'], [4.6, 'shutter'], [6.2, 'shutter'], [8.4, 'shutter']],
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
      // komşu dükkânlar: kepenk teker teker iner; içerinin okra ışığı kaldırıma sert bir dikdörtgen bırakır, kepenkle kısalır
      const shops = [[6, 54], [70, 50], [200, 50]];
      shops.forEach(([x, w], i) => {
        const down = seg(t, 2.6 + i * 1.6, 3.6 + i * 1.6), h = lerp(40, 94, down), open = 94 - h;
        rect(g, x, 120, w, 94, '#8a6c3c');
        if (open > 0.5) { const d = 22 * open / 54; lightPatch(g, [x, 214.6, x + w, 214.6, x + w + d * 0.3, 214.6 + d, x + d * 0.3, 214.6 + d], HOP.ochre, 0.45); }
        rect(g, x, 120, w, h, '#444c46'); for (let y = 124; y < 120 + h; y += 5) rect(g, x, y, w, 0.6, '#3a423c');
      });
      // çay ocağı: floresan, cam, içeride iki kişi
      const cx = 132;
      rect(g, cx, 116, 58, 98, HOP.petrolD);
      rect(g, cx + 3, 124, 52, 60, '#cdd6b4');
      rect(g, cx + 10, 126, 38, 2, '#f4f2e0');
      // tezgâh, çaydanlık
      rect(g, cx + 3, 164, 52, 20, '#6a4a30'); A.box(g, cx + 8, 154, 9, 10, 2.4, '#c8ccd4', A.K, 0.4);
      figure(g, cx + 14, 168, 30, { pose: 'stand', dir: 1, shirt: '#e8e4dc', pants: '#3a3a44', hair: '#8a8a8a', skin: '#d8a880' });
      hero(g, cx + 42, 176, 30, { pose: 'sit', dir: -1, reach: [16, -40] });
      teaGlass(g, cx + 33, 165, 0.8, t, 0.8); teaGlass(g, cx + 24, 165, 0.8, t, 0.8);
      rect(g, cx + 28, 124, 1.4, 60, '#2a3432');
      // en son çay ocağının kepengi yarıya kadar iner ve orada kalır; camın ışığı kaldırıma keskin kenarlı düşer
      const half = seg(t, 8.2, 9.6), sh = lerp(0, 50, half);
      if (sh > 0) { rect(g, cx, 116, 58, sh, '#4e5850'); for (let y = 120; y < 116 + sh; y += 5) rect(g, cx, y, 58, 0.6, '#424c44'); }
      const lit = 1 - 0.35 * half;
      lightPatch(g, [cx + 3, 214.6, cx + 55, 214.6, cx + 66, 240, cx + 10, 240], '#cdd6b4', 0.32 * lit);
      // iki kablo
      g.strokeStyle = 'rgba(10,18,18,0.8)'; g.lineWidth = 0.5;
      for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(-10, 60 + k * 6); g.quadraticCurveTo(128, 88 + k * 8, 266, 58 + k * 7); g.stroke(); }
    },
  };

  // Çamlıca'dan sonra — şafak öncesi tepede: kahraman doğuya, Ümraniye'nin ışıklarına bakar. Doğuda ilk aydınlık belirir,
  // vadide ışıklar teker teker söner; kahraman sırt çantasını düzeltir ve yokuşu iner, eve.
  // vadide Ümraniye: sıra sıra alçak apartman blokları (yatay çizgiler baskın); pencerelerin çoğu karanlık
  const EVE = (() => {
    const r = A.rng(31), blocks = [], wins = [];
    for (let row = 0; row < 3; row++) {
      const by = 140 + row * 18, h = 8 + row * 6;
      for (let x = -6 + row * 9; x < VW; x += 22 + row * 10 + r() * 10) {
        const w = 14 + row * 7 + r() * 8, hh = h + r() * 6;
        blocks.push([x, by, w, hh, row]);
        if (r() < 0.45) wins.push([x + 3 + r() * (w - 7), by - hh + 3 + r() * (hh - 6), 2.4 + row * 0.6, 2.4 + 7 * r()]);
      }
    }
    // en sağdaki (tepenin ardında kalmayan) pencere sona kadar yanık kalır
    let keep = 0; for (let i = 1; i < wins.length; i++) if (wins[i][0] > wins[keep][0]) keep = i;
    return { blocks, wins, keep };
  })();
  SCENES.eve = {
    dur: 10, amb: 'camlica',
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
      });
      const hill = layer('eveTepe', VW, VH, (b) => {
        // tepe, fıstık çamları, kule (koyu yeşil siluet)
        b.fillStyle = '#0e1c1d'; b.beginPath(); b.moveTo(0, 240); b.lineTo(0, 168); b.quadraticCurveTo(70, 150, 140, 182); b.quadraticCurveTo(200, 210, 256, 214); b.lineTo(256, 240); b.closePath(); b.fill();
        for (let x = 8; x < 124; x += 15) K.fistikCami(b, x, 172 + x * 0.06, 0.62 + (x % 3) * 0.08, { crown: '#0b1718', crownL: '#11211f', bark: '#0b1718' });
        K.camlicaTower(b, 40, 162, 0.62, { wall: '#a8b4a2', wallD: '#86947e', glass: HOP.petrolL, band: '#5e8a86', lit: HOP.ochreL });
      });
      img(g, base, 0, 0);
      // doğuda ilk aydınlık: ufukta soluk okra
      const dawn = seg(t, 1.5, 10);
      g.fillStyle = grad(g, 0, 70, 0, 132, [[0, 'rgba(232,194,122,0)'], [1, `rgba(232,194,122,${0.32 * dawn})`]]); g.fillRect(0, 70, VW, 62);
      // bloklarda seyrek ışıklı pencereler teker teker söner; sonda yalnız biri yanık kalır
      for (let i = 0; i < EVE.wins.length; i++) {
        const [x, y, sz, off] = EVE.wins[i], last = i === EVE.keep;
        const k = last ? 1 : 1 - seg(t, off - 0.3, off);
        if (k > 0) { g.globalAlpha = 0.9 * k; rect(g, x, y, sz, sz * 1.2, HOP.ochre); g.globalAlpha = 1; }
      }
      img(g, hill, 0, 0);
      // kahraman sağ üçte birde, tepenin yamacında küçük: arkadan bakar, sonra yokuşu iner
      const hy = (x) => { const u = Math.min(1, (x - 140) / 120); return 182 + 56 * u - 24 * u * u + Math.max(0, x - 260) * 0.2; };
      const go = seg(t, 6.2, 9.6), hx = lerp(172, 284, go);
      if (go <= 0) hero(g, hx, hy(hx) + 1, 34, { pose: 'back', bag: true });
      else hero(g, hx, hy(hx) + 1, 34, { pose: 'walk', dir: 1, phase: t * 1.3, bag: true });
      birds(g, t, 60, 2, '#16302f', 7);
    },
  };

  // Son: şafakta Çamlıca'da bir bank, sonra aynı sokak sabah ışığında. Atölyenin ocağında son köz, odanın penceresi
  // karanlık. Kahraman gelir, atölyenin önünde durur, binaya bakar; atölyenin kapısının önündeki iki tabureden birine,
  // atölyeyle merdiven kapısının arasına oturur. Öbür tabure boş kalır. Birini seçmez; arada kalır.
  SCENES.son = {
    dur: 17, amb: 'safak', music: 'son',
    draw(g, t, opt) {
      if (t < 7.2) {
        // A: Çamlıca tepesinde bank, gün doğumu, Boğaz. Sakin bir Hopper sabahı: geniş düz gök, alçak güneş,
        // çimende uzun sert gölgeler; kahraman küçük ve sağda, erguvan solda kenarda.
        const dawn = seg(t, 0, 7);
        g.fillStyle = grad(g, 0, 0, 0, 150, [[0, '#8eaeac'], [0.7, '#ccceb0'], [1, '#e8d49e']]); g.fillRect(0, 0, VW, 150);
        const sy = lerp(146, 118, dawn);
        A.circle(g, 222, sy, 6, '#f4e4b4', null);
        SC.pen(null);
        const far = layer('sonA', VW, 70, (b) => {
          SC.pen(null);
          b.fillStyle = '#5e7268'; b.beginPath(); b.moveTo(0, 70); b.lineTo(0, 30); b.quadraticCurveTo(70, 18, 130, 30); b.lineTo(130, 70); b.closePath(); b.fill();
          K.bridge(b, 100, 256, 46, 18, { cable: '#4e6668', hang: 'rgba(78,102,104,0.6)', deck: '#4e6668', tower: '#4e6668' });
        });
        img(g, far, 0, 96);
        g.fillStyle = `rgba(19,46,54,${(1 - dawn) * 0.6})`; g.fillRect(0, 0, VW, 150);   // gece kalkar
        seaBand(g, 150, 190, '#7c9a92', '#3e6466', t, 222);
        // gece ışıkları sabahla söner (karşı kıyıda birkaç tane)
        g.fillStyle = `rgba(232,194,122,${(1 - dawn) * 0.7})`; const r = A.rng(2); for (let i = 0; i < 6; i++) g.fillRect(r() * 120, 140 + r() * 8, 1, 1);
        // tepe: düz zeytin yeşili çimen
        g.fillStyle = '#6e7c4e'; g.beginPath(); g.moveTo(0, 240); g.lineTo(0, 184); g.quadraticCurveTo(128, 172, 256, 186); g.lineTo(256, 240); g.closePath(); g.fill();
        // güneş sağdan alçakta: bankın, kahramanın ve ağacın gölgesi sola, çimene uzun ve keskin düşer
        const sl = lerp(1, 0.6, dawn), shc = 'rgba(30,44,28,0.38)';
        lightPatch(g, [164, 208, 206, 208, 206 - 70 * sl, 216, 164 - 70 * sl, 216], shc);
        lightPatch(g, [176, 208, 190, 208, 190 - 110 * sl, 218, 176 - 110 * sl, 218], shc);
        lightPatch(g, [14, 210, 38, 210, 38 - 60 * sl, 219, 14 - 60 * sl, 219], shc);
        K.erguvan(g, 22, 210, 1.15, { flower: ['#6e3e52', '#82506a', '#96687e', '#ac8492'], leaf: '#7a8a5a' });
        for (const [x, c] of [[222, '#a8443a'], [226, HOP.ochre], [231, '#a8443a']]) K.tulip(g, x, 214, c);
        // bank
        A.box(g, 166, 199, 40, 2.6, 1, '#5a3e28'); A.box(g, 166, 192, 40, 2.6, 1, '#5a3e28');
        for (const x of [170, 202]) A.lin(g, x, 201.6, x, 209, '#2a2a28', 1.3);
        hero(g, 182, 208, 32, { pose: 'sit', dir: 1, bag: true });
        birds(g, t, 50, 2, '#3a4440', 12);
        if (t > 6.2) { g.fillStyle = `rgba(239,224,188,${seg(t, 6.2, 7.2)})`; g.fillRect(0, 0, VW, VH); }
        return;
      }
      // B: sabah, aynı sokak ve aynı bina (girişin aynası)
      const tb = t - 7.2, camX = 44;
      const base = layer('sonB', 320, 240, (b) => homeBase(b, 'sabah'));
      g.save(); g.translate(-camX, 0);
      img(g, base, 0, 0);
      // atölyenin içi: ocakta son köz, örsün silüeti; kepengin altından içeri vuran sabah güneşi
      lightPatch(g, [226, 180, 206, 180, 184, 205, 212, 205], HOP.cream, 0.42);
      glow(g, 172, 196, 8, 'rgba(255,110,40,A)', 0.3 + 0.1 * Math.sin(t * 1.3));
      A.circle(g, 172, 199, 1.2, `rgba(255,150,70,${0.55 + 0.25 * Math.sin(t * 1.3)})`, null);
      // üst katta odasının penceresi: laptop kapalı, camda gökyüzü
      rect(g, 208, 118, 12, 15, '#2c3c3e'); rect(g, 207, 133, 14, 1.2, '#e6d4a6');
      lightPatch(g, [209, 119, 214, 119, 209, 127], '#b4ccc8', 0.35);
      A.poly(g, [175, 192, 196, 192, 198, 189, 198, 195, 194, 196, 193, 200, 178, 200, 177, 196, 173, 195], '#1a1418', null);
      // sağdaki apartmanın gölgesi kapıyı örter; ışıkla gölgenin sınırı iki taburenin arasından geçer
      lightPatch(g, [262, 82, 262, 205, 223, 205, 234, 150, 246, 82], 'rgba(19,46,54,0.22)');
      // atölyenin kapısının önünde iki tabure
      const stool = (x) => { A.box(g, x - 6, 196, 12, 2.6, 1, '#8a5a34', A.K, 0.4); A.lin(g, x - 4.4, 198.6, x - 5.2, 205, '#5a3a24', 1.2); A.lin(g, x + 4.4, 198.6, x + 5.2, 205, '#5a3a24', 1.2); };
      stool(209); stool(229);
      // kahraman gelir, atölyenin önünde durup binaya bakar, sonra merdiven kapısına yakın tabureye oturur
      if (tb < 3.8) { const k = clamp01((tb - 0.8) / 3); hero(g, lerp(30, 192, k), 206, 30, { pose: 'walk', dir: 1, phase: tb * 1.3, bag: true }); }
      else if (tb < 6) hero(g, 192, 206, 30, { pose: 'back', bag: true });
      else if (tb < 6.9) { const k = clamp01((tb - 6) / 0.8); hero(g, lerp(192, 230, k), 206, 30, { pose: 'walk', dir: 1, phase: tb * 1.3, bag: true }); }
      else hero(g, 231, 206, 30, { pose: 'sit', dir: -1 });
      birds(g, t, 40, 2, '#4a5650', 10);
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
    // açılış ve kapanış kararması
    const a = Math.max(1 - t / 0.7, (t - (S.dur - 0.9)) / 0.9);
    if (a > 0) { g.fillStyle = `rgba(8,6,14,${clamp01(a)})`; g.fillRect(0, 0, VW, VH); }
  }
  root.BA_STORY = { SCENES, draw, figure, hero, HERO, HOP, has: (id) => !!SCENES[id] };
})(window);
