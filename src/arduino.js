// Bug Avcısı: İstanbul — Arduino oyun kolu (Web Serial).
//
// Arduino (joystick + 4 buton) her değişimde "x,y,maske\n" gönderir (115200 baud):
//   x, y  : -100..100      maske: bit0 joystick topuzu, bit1..bit4 butonlar 1..4 (soldan sağa)
// Kod: https://github.com/hamiKumbasae/blok-kirma/blob/main/arduino/kumanda/kumanda.ino
//
// Oyuna telefon kumandasıyla aynı köprüden (window.__ba.bridge) bağlanır:
//   joystick ◀ ▶ yürü, ▼ in · menüde ▲ ▼ ◀ ▶ gezin
//   1. buton KOŞ / KOD AT · 2. buton ve topuz ZIPLA / seç · 3. buton DURAKLAT · 4. buton GERİ
// Yalnız Chrome ve Edge. İzin bir kez verilince sonraki açılışlarda kendiliğinden bağlanır.
// Joystick yön ayarı aynı sitedeki diğer oyunlarla (BlokYıldızı) ortaktır.
(function () {
  'use strict';
  const B = window.__ba && window.__ba.bridge;
  if (!B || !('serial' in navigator)) return;

  const CAL_KEY = 'arduino-kumanda.joystick';
  const DEAD = 0.35;                         // yürümeye başlama eşiği (0..1)
  const NAV_FIRST = 280, NAV_REPEAT = 160;   // menüde basılı tutma tekrarları (ms)

  let port = null;
  let raw = { x: 0, y: 0 }, mask = 0, prevMask = 0;
  let cal = loadCal();     // { hAxis: 'x'|'y', hSign: 1|-1, vSign: 1|-1 }
  let calStep = null;

  function loadCal() {
    for (const k of [CAL_KEY, 'blokyildizi.arduino.cal']) {
      try { const c = JSON.parse(localStorage.getItem(k)); if (c && c.hAxis) return c; } catch (e) { /* yok say */ }
    }
    return null;
  }
  function saveCal() { try { localStorage.setItem(CAL_KEY, JSON.stringify(cal)); } catch (e) { /* yok say */ } }

  // ---------- arayüz ----------
  const bar = document.querySelector('.dugmeler');
  const btn = document.createElement('button');
  btn.type = 'button'; btn.textContent = 'Arduino kumanda';
  btn.title = 'Arduino oyun kolunu bağla (Chrome / Edge)';
  const calBtn = document.createElement('button');
  calBtn.type = 'button'; calBtn.textContent = 'Joystick ayarı'; calBtn.hidden = true;
  if (bar) { bar.appendChild(btn); bar.appendChild(calBtn); }

  const tip = document.createElement('div');
  tip.setAttribute('role', 'status');
  Object.assign(tip.style, {
    position: 'fixed', left: '50%', top: '16px', transform: 'translateX(-50%)', zIndex: 50,
    background: '#222638', color: '#ece6d6', border: '1px solid #f4c531', borderRadius: '8px',
    padding: '12px 18px', font: '15px system-ui, sans-serif', textAlign: 'center', maxWidth: '92vw',
  });
  tip.hidden = true;
  document.body.appendChild(tip);
  let tipTimer = 0;
  function say(text, ms) {
    tip.textContent = text; tip.hidden = false;
    clearTimeout(tipTimer);
    if (ms) tipTimer = setTimeout(() => { tip.hidden = true; }, ms);
  }

  btn.addEventListener('click', async () => {
    btn.blur();
    if (port) { say('Arduino kumanda bağlı.', 2000); return; }
    try { await open(await navigator.serial.requestPort()); } catch (e) { /* pencere kapatıldı */ }
  });
  calBtn.addEventListener('click', () => { calBtn.blur(); startCal(); });

  // ---------- seri port ----------
  async function open(p) {
    if (port) return;
    try { await p.open({ baudRate: 115200 }); } catch (e) {
      say('Port açılamadı. Başka bir sekmede oyun ya da Terminal\'de seri monitör açıksa kapat ve tekrar dene.', 7000);
      return;
    }
    port = p;
    btn.textContent = 'Arduino: bağlı';
    calBtn.hidden = false;
    if (!cal) startCal(); else say('Arduino kumanda bağlandı', 2000);

    const dec = new TextDecoderStream();
    const pipe = p.readable.pipeTo(dec.writable).catch(() => {});
    const reader = dec.readable.getReader();
    let buf = '';
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += value;
        let i;
        while ((i = buf.indexOf('\n')) >= 0) {
          const parts = buf.slice(0, i).trim().split(',');
          buf = buf.slice(i + 1);
          if (parts.length !== 3) continue;
          const [x, y, m] = parts.map(Number);
          if ([x, y, m].some(Number.isNaN)) continue;
          raw = { x, y }; mask = m;
          onInput();
        }
      }
    } catch (e) { /* kablo çıktı */ }
    try { reader.releaseLock(); } catch (e) { /* yok say */ }
    await pipe;
    try { await p.close(); } catch (e) { /* yok say */ }
    port = null; mask = 0; prevMask = 0; raw = { x: 0, y: 0 };
    B.release();
    btn.textContent = 'Arduino kumanda';
    calBtn.hidden = true;
    say('Arduino bağlantısı koptu', 2500);
  }

  // ---------- joystick yönü ayarı ----------
  function startCal() { calStep = 'right'; B.release(); say('Joystick ayarı: joystick\'i SAĞA it ve tut', 0); }
  function calInput() {
    const ax = Math.abs(raw.x), ay = Math.abs(raw.y);
    if (calStep === 'right' && Math.max(ax, ay) > 70) {
      const hAxis = ax >= ay ? 'x' : 'y';
      cal = { hAxis, hSign: Math.sign(raw[hAxis]), vSign: 1 };
      calStep = 'center'; say('Tamam. Şimdi bırak...', 0);
    } else if (calStep === 'center' && Math.max(ax, ay) < 25) {
      calStep = 'up'; say('Şimdi joystick\'i YUKARI it ve tut', 0);
    } else if (calStep === 'up') {
      const vAxis = cal.hAxis === 'x' ? 'y' : 'x';
      if (Math.abs(raw[vAxis]) > 70) {
        cal.vSign = -Math.sign(raw[vAxis]);
        saveCal(); calStep = null;
        say('Joystick ayarlandı! İyi avlar', 2000);
      }
    }
  }
  // h: -1 sol..+1 sağ · v: -1 yukarı..+1 aşağı
  function stick() {
    if (!cal) return { h: 0, v: 0 };
    const vAxis = cal.hAxis === 'x' ? 'y' : 'x';
    return { h: raw[cal.hAxis] * cal.hSign / 100, v: raw[vAxis] * cal.vSign / 100 };
  }

  // ---------- oyuna aktarma ----------
  let navDir = '', navNext = 0;
  function onInput() {
    if (calStep) { calInput(); prevMask = mask; return; }
    const { h, v } = stick();
    // Oyunda basılı tutulan durum (telefon kumandasıyla aynı köprü)
    B.input({
      left: h < -DEAD, right: h > DEAD, down: v > 0.55 && Math.abs(v) > Math.abs(h),
      jump: !!(mask & (1 | 4)), run: !!(mask & 2),
    });
    // Basış anları: menüde seç / duraklat / geri
    const pressed = mask & ~prevMask;
    prevMask = mask;
    if (pressed & (1 | 4)) B.button('ok');
    if (pressed & 8) B.button('pause');
    if (pressed & 16) B.button('back');
    if (pressed & 2 && B.info().screen !== 'play') B.button('back');
  }

  // Menüde joystick ile gezinme (basılı tutunca tekrar eder)
  function frame(now) {
    if (port && cal && !calStep && B.info().screen !== 'play') {
      const { h, v } = stick();
      let dir = '';
      if (Math.abs(v) > 0.55 && Math.abs(v) >= Math.abs(h)) dir = v < 0 ? 'up' : 'down';
      else if (Math.abs(h) > 0.55) dir = h < 0 ? 'left' : 'right';
      if (!dir) navDir = '';
      else if (dir !== navDir || now >= navNext) {
        navNext = now + (dir !== navDir ? NAV_FIRST : NAV_REPEAT);
        navDir = dir;
        B.button(dir);
      }
    } else navDir = '';
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  navigator.serial.getPorts().then((ps) => { if (ps[0]) open(ps[0]); });
  navigator.serial.addEventListener('connect', (e) => { if (!port) open(e.target); });

  window.__baArduino = { get connected() { return !!port; }, calibrate: startCal };
})();
