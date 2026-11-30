// Bug Avcısı: İstanbul — iki joystick'li Arduino oyun kolu (Web Serial).
//
//   Sol joystick ◀ ▶  yürü · ▼ ince platformdan in · menüde gezin
//   Sağ joystick ▲    zıpla / menüde seç · ◀ ▶ koş ve kod at
//   Sol topuz         geri · Sağ topuz duraklat
//
// Arduino kodu: https://github.com/hamikumbasar/blok-kirma/blob/main/arduino/kumanda/kumanda.ino
// Yalnız Chrome ve Edge. Oyuna telefon kumandasıyla aynı köprüden (window.__ba.bridge) bağlanır.
(function () {
  'use strict';
  const B = window.__ba && window.__ba.bridge;
  if (!B || !('serial' in navigator)) return;
  const BAR_SEL = '.dugmeler';
  // ---------- arayüz ----------
  const bar = document.querySelector(BAR_SEL);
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
    background: '#1c2233', color: '#fff', border: '1px solid #f4c531', borderRadius: '8px',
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
  // ---------- ortak: iki joystick'li Arduino kolu (Web Serial) ----------
  // Arduino her değişimde "lx,ly,rx,ry,maske\n" gönderir (115200 baud), eksenler -100..100.
  // maske: bit0 sol joystick topuzu, bit1 sağ joystick topuzu.
  // Joystick'ler hangi yöne takılırsa takılsın ilk bağlantıda bir kez öğrenilir (aynı sitedeki oyunlarla ortak).
  // Arduino yönleri sabitlenmiş gönderir (X: sağa +, Y: aşağı +); ayar yalnız istenirse yapılır.
  const CAL_KEY = 'arduino-kumanda.iki-joystick.v2';
  const DEFAULT_CAL = { L: { hAxis: 'x', hSign: 1, vSign: 1 }, R: { hAxis: 'x', hSign: 1, vSign: 1 } };
  let port = null;
  const raw = { L: { x: 0, y: 0 }, R: { x: 0, y: 0 } };
  let mask = 0, prevMask = 0;
  let prevRUp = false;
  let cal = (() => { try { const c = JSON.parse(localStorage.getItem(CAL_KEY)); return c && c.L && c.R ? c : DEFAULT_CAL; } catch (e) { return DEFAULT_CAL; } })();
  const CAL_STEPS = [['L', 'right', 'SOL joystick\'i SAĞA it ve tut'], ['L', 'up', 'SOL joystick\'i YUKARI it ve tut'],
    ['R', 'right', 'SAĞ joystick\'i SAĞA it ve tut'], ['R', 'up', 'SAĞ joystick\'i YUKARI it ve tut']];
  let calIdx = -1, calWait = false, calNew = null;

  function startCal() { calIdx = 0; calWait = false; calNew = { L: {}, R: {} }; onCalStart(); say('Joystick ayarı: ' + CAL_STEPS[0][2], 0); }
  function calInput() {
    const [side, dir] = CAL_STEPS[calIdx];
    const r = raw[side], other = raw[side === 'L' ? 'R' : 'L'];
    const big = Math.max(Math.abs(r.x), Math.abs(r.y));
    if (calWait) {
      if (big < 25 && Math.max(Math.abs(other.x), Math.abs(other.y)) < 25) {
        calWait = false;
        if (++calIdx >= CAL_STEPS.length) {
          cal = calNew; calIdx = -1;
          try { localStorage.setItem(CAL_KEY, JSON.stringify(cal)); } catch (e) { /* yok say */ }
          say('Joystick\'ler ayarlandı!', 2000);
        } else say(CAL_STEPS[calIdx][2], 0);
      }
      return;
    }
    if (big < 70) return;
    if (dir === 'right') {
      const hAxis = Math.abs(r.x) >= Math.abs(r.y) ? 'x' : 'y';
      calNew[side] = { hAxis, hSign: Math.sign(r[hAxis]), vSign: 1 };
    } else {
      const vAxis = calNew[side].hAxis === 'x' ? 'y' : 'x';
      if (Math.abs(r[vAxis]) < 70) return;
      calNew[side].vSign = -Math.sign(r[vAxis]); // yukarı = -1
    }
    calWait = true; say('Tamam, bırak...', 0);
  }
  // Ayarlı joystick: h -1 sol..+1 sağ, v -1 yukarı..+1 aşağı
  function stick(side) {
    const c = cal && cal[side];
    if (!c) return { h: 0, v: 0 };
    const r = raw[side], vAxis = c.hAxis === 'x' ? 'y' : 'x';
    return { h: r[c.hAxis] * c.hSign / 100, v: r[vAxis] * c.vSign / 100 };
  }

  async function open(p) {
    if (port) return;
    try { await p.open({ baudRate: 115200 }); } catch (e) {
      say('Port açılamadı. Başka bir sekmede oyun ya da Terminal\'de seri monitör açıksa kapat ve tekrar dene.', 7000);
      return;
    }
    port = p; btn.textContent = 'Arduino: bağlı'; calBtn.hidden = false;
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
          const n = buf.slice(0, i).trim().split(',').map(Number);
          buf = buf.slice(i + 1);
          if (n.length !== 5 || n.some(Number.isNaN)) continue;
          raw.L = { x: n[0], y: n[1] }; raw.R = { x: n[2], y: n[3] }; mask = n[4];
          if (calIdx >= 0) { calInput(); prevMask = mask; continue; }
          const L = stick('L'), R = stick('R');
          const rUp = R.v < -0.5 && Math.abs(R.v) >= Math.abs(R.h);
          const pressed = mask & ~prevMask;
          onInput(L, R, { rUp: rUp && !prevRUp, leftPress: !!(pressed & 1), rightPress: !!(pressed & 2) });
          prevMask = mask; prevRUp = rUp;
        }
      }
    } catch (e) { /* kablo çıktı */ }
    try { reader.releaseLock(); } catch (e) { /* yok say */ }
    await pipe;
    try { await p.close(); } catch (e) { /* yok say */ }
    port = null; mask = 0; prevMask = 0; raw.L = { x: 0, y: 0 }; raw.R = { x: 0, y: 0 };
    onRelease();
    btn.textContent = 'Arduino kumanda'; calBtn.hidden = true;
    say('Arduino bağlantısı koptu', 2500);
  }
  btn.addEventListener('click', async () => {
    btn.blur();
    if (port) { say('Arduino kumanda bağlı.', 2000); return; }
    try { await open(await navigator.serial.requestPort()); } catch (e) { /* pencere kapatıldı */ }
  });
  calBtn.addEventListener('click', () => { calBtn.blur(); if (port) startCal(); });
  navigator.serial.getPorts().then((ps) => { if (ps[0]) open(ps[0]); });
  navigator.serial.addEventListener('connect', (e) => { if (!port) open(e.target); });

  // Menüde sol joystick ile gezinme (basılı tutunca tekrar eder)
  let navDir = '', navNext = 0;
  function menuNav(now, step) {
    const { h, v } = stick('L');
    let dir = '';
    if (Math.abs(v) > 0.55 && Math.abs(v) >= Math.abs(h)) dir = v < 0 ? 'up' : 'down';
    else if (Math.abs(h) > 0.55) dir = h < 0 ? 'left' : 'right';
    if (!dir) { navDir = ''; return; }
    if (dir !== navDir || now >= navNext) {
      navNext = now + (dir !== navDir ? 280 : 160);
      navDir = dir; step(dir);
    }
  }

  // ---------- oyuna aktarma ----------
  function onCalStart() { B.release('arduino'); }
  function onRelease() { B.release('arduino'); }
  function onInput(L, R, e) {
    B.input({
      left: L.h < -0.35, right: L.h > 0.35,
      down: L.v > 0.55 && Math.abs(L.v) > Math.abs(L.h),
      jump: R.v < -0.5 && Math.abs(R.v) >= Math.abs(R.h),
      run: Math.abs(R.h) > 0.5,
    }, 'arduino');
    if (e.rUp) B.button('ok');
    if (e.rightPress) B.button('pause');
    if (e.leftPress) B.button('back');
  }
  function frame(now) {
    if (port && cal && calIdx < 0 && B.info().screen !== 'play') menuNav(now, (d) => B.button(d));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.__baArduino = { get connected() { return !!port; }, calibrate: startCal };
})();
