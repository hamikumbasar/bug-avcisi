// Bug Avcısı: İstanbul — sentezlenmiş ses efektleri ve özgün çiptün müzikleri (Web Audio).
(function (root) {
  'use strict';
  let ac = null, master = null, musicBus = null, sfxBus = null;
  let muted = false;
  try { muted = localStorage.getItem('ba-ses') === '0'; } catch (e) { /* yok */ }

  function ctx() {
    if (!ac) {
      try {
        ac = new (root.AudioContext || root.webkitAudioContext)();
        master = ac.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ac.destination);
        musicBus = ac.createGain(); musicBus.gain.value = 0.55; musicBus.connect(master);
        sfxBus = ac.createGain(); sfxBus.gain.value = 0.9; sfxBus.connect(master);
      } catch (e) { ac = null; }
    }
    if (ac && ac.state === 'suspended') ac.resume();
    return ac;
  }
  let pulse25 = null;
  function pulseWave() {
    if (pulse25) return pulse25;
    const n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * 0.25);
    pulse25 = ac.createPeriodicWave(re, im);
    return pulse25;
  }
  function osc(type, freq, t0, dur, vol, bus, slide, attack) {
    const o = ac.createOscillator(), g = ac.createGain();
    if (type === 'pulse') o.setPeriodicWave(pulseWave()); else o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + (attack || 0.004));
    g.gain.setValueAtTime(vol, t0 + Math.max(0.005, dur * 0.6));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(bus); o.start(t0); o.stop(t0 + dur + 0.03);
  }
  let noiseBuf = null;
  function noise(t0, dur, vol, cutoff, bus, hp) {
    if (!noiseBuf) {
      const n = ac.sampleRate; noiseBuf = ac.createBuffer(1, n, n);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    // tampon 1 sn: daha uzun sesler (gök gürültüsü 2.4 sn, dalga, patron düşüşü) yarıda kesilmesin diye döngüde çalar
    s.buffer = noiseBuf; s.loop = true; f.type = hp ? 'highpass' : 'lowpass'; f.frequency.value = cutoff;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f).connect(g).connect(bus); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02);
  }
  const mid = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function parseNote(tok) {
    const m = /^([A-G])(#|b)?(-?\d)$/.exec(tok);
    if (!m) return null;
    return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  }

  // ---------------- efektler ----------------
  const last = {};
  // metro treninin uğultusu: tren durunca ya da metrodan çıkınca kısılır
  let trainSnd = null;
  function stopTrain() {
    if (!trainSnd) return;
    const t = ac.currentTime, g = trainSnd.g.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(Math.max(0.0001, g.value), t); g.linearRampToValueAtTime(0.0001, t + 0.6);
    trainSnd.s.stop(t + 0.7); trainSnd = null;
  }
  function sfx(name, kind) {
    if (!ctx() || muted) return;
    const t = ac.currentTime, B = sfxBus;
    const now = performance.now();
    if (last[name] && now - last[name] < 40) return;
    last[name] = now;
    const seq = (notes, step, type, vol, dur) => notes.forEach((n, i) => osc(type || 'pulse', mid(n), t + i * step, dur || step * 1.1, vol || 0.12, B));
    switch (name) {
      case 'jump': osc('pulse', 330, t, 0.16, 0.11, B, 2.2); break;
      case 'jumpbig': osc('pulse', 220, t, 0.2, 0.12, B, 2.1); break;
      case 'stomp': osc('square', 520, t, 0.1, 0.12, B, 0.45); noise(t, 0.05, 0.15, 3000, B); break;
      case 'kick': osc('square', 900, t, 0.08, 0.1, B, 0.5); noise(t, 0.06, 0.15, 5000, B, true); break;
      case 'simit': seq([84, 88, 91], 0.035, 'pulse', 0.08, 0.09); break;
      case 'bump': osc('triangle', 140, t, 0.1, 0.25, B, 0.6); break;
      case 'thunk': osc('triangle', 110, t, 0.06, 0.18, B, 0.7); break;
      case 'break': noise(t, 0.25, 0.3, 1800, B); osc('square', 180, t, 0.12, 0.08, B, 0.4); break;
      case 'item': seq([60, 64, 67, 72, 76], 0.045, 'pulse', 0.08); break;
      case 'power': seq([67, 72, 76, 79, 84, 88], 0.05, 'pulse', 0.1); break;
      case 'shrink': seq([79, 74, 70, 67, 62], 0.06, 'pulse', 0.1); break;
      case 'shoot': osc('square', 1200, t, 0.09, 0.07, B, 0.35); break;
      case 'oneup': seq([79, 83, 86, 91, 88, 91], 0.075, 'triangle', 0.25); break;
      case 'star': seq([72, 76, 79, 84, 79, 84, 88], 0.05, 'square', 0.07); break;
      case 'checkpoint': seq([72, 79, 84], 0.08, 'triangle', 0.25); break;
      case 'goalon': seq([79, 84, 88, 91], 0.09, 'triangle', 0.25); break;
      case 'tick': osc('pulse', 1500, t, 0.03, 0.04, B); break;
      case 'warp': stopTrain(); noise(t, 0.5, 0.18, 900, B); osc('triangle', mid(81), t + 0.05, 0.28, 0.16, B); osc('triangle', mid(76), t + 0.32, 0.4, 0.16, B); break;
      case 'secret': seq([79, 86, 91, 95], 0.05, 'triangle', 0.18, 0.12); break;
      case 'firework': osc('sine', 500, t, 0.32, 0.04, B, 3.2); noise(t + 0.32, 0.5, 0.35, 1400, B); for (let i = 0; i < 7; i++) noise(t + 0.45 + i * 0.06 + Math.random() * 0.04, 0.05, 0.12, 6000, B, true); break;
      case 'bosshit': osc('sawtooth', 200, t, 0.25, 0.12, B, 0.4); noise(t, 0.2, 0.2, 2500, B); break;
      case 'bossdown': noise(t, 1.4, 0.35, 900, B); [62, 58, 55, 50].forEach((n, i) => osc('sawtooth', mid(n), t + i * 0.22, 0.3, 0.09, B, 0.7)); break;
      case 'thud': osc('triangle', 70, t, 0.3, 0.35, B, 0.5); noise(t, 0.2, 0.2, 400, B); break;
      case 'bossjump': osc('triangle', 120, t, 0.25, 0.2, B, 2); break;
      case 'charge': osc('sawtooth', 90, t, 0.6, 0.08, B, 3); break;
      case 'spawn': osc('square', 300, t, 0.15, 0.07, B, 1.8); break;
      case 'splat': noise(t, 0.25, 0.25, 700, B); osc('triangle', 160, t, 0.2, 0.2, B, 0.5); break;
      case 'zap': osc('square', 1600, t, 0.14, 0.06, B, 0.25); break;
      case 'glitch': for (let i = 0; i < 5; i++) osc('square', 200 + Math.random() * 1800, t + i * 0.03, 0.03, 0.05, B); break;
      case 'drip': osc('pulse', 900, t, 0.05, 0.05, B, 0.6); break;
      case 'cawk': osc('sawtooth', 1100, t, 0.18, 0.06, B, 0.7); noise(t, 0.12, 0.08, 3000, B, true); break;
      // v2.1 Maslak: tente sekişi, uyanan bug, kırılan bardak, kart, kapılar, kapak, fan, kabin, altın simit, kralın kükremesi
      case 'boing': osc('triangle', 180, t, 0.28, 0.25, B, 3.2); osc('pulse', 360, t + 0.02, 0.18, 0.05, B, 2.4); break;
      case 'wake': seq([84, 91], 0.05, 'pulse', 0.07, 0.06); break;
      case 'glass': for (let i = 0; i < 4; i++) osc('sine', 2400 + i * 700 + Math.random() * 300, t + i * 0.035, 0.12, 0.035, B, 0.9); noise(t, 0.08, 0.06, 6000, B, true); break;
      case 'look': osc('pulse', 1046, t, 0.07, 0.06, B); osc('pulse', 1046, t + 0.1, 0.07, 0.06, B); break;
      case 'card': osc('sine', 1760, t, 0.08, 0.07, B); osc('sine', 2349, t + 0.09, 0.12, 0.06, B); break;
      case 'door': noise(t, 0.3, 0.06, 1800, B, true); osc('sine', 420, t, 0.25, 0.03, B, 1.4); break;
      case 'doorshut': noise(t, 0.22, 0.06, 1400, B, true); osc('triangle', 160, t + 0.18, 0.12, 0.12, B, 0.7); break;
      case 'panel': osc('triangle', 220, t, 0.12, 0.18, B, 0.6); noise(t, 0.18, 0.12, 2400, B); break;
      case 'cool': noise(t, 0.6, 0.1, 5000, B, true); seq([72, 76, 79], 0.06, 'triangle', 0.15, 0.1); break;
      case 'sizzle': noise(t, 0.35, 0.16, 7000, B, true); osc('square', 220, t, 0.12, 0.05, B, 0.5); break;
      case 'gold': seq([84, 88, 91, 96, 91, 96], 0.06, 'triangle', 0.22, 0.12); for (const [f, v] of [[2093, 0.03], [3136, 0.015]]) osc('sine', f, t + 0.35, 0.8, v, B, 1, 0.003); break;
      case 'roar': osc('sawtooth', 70, t, 0.8, 0.14, B, 0.6); noise(t, 0.6, 0.18, 600, B); break;
      // v2.1 el yapımı dünyalar: kepenk, ezilme, sapan, çürük tahta, çay, korna, asansör, döner kapı, lamba, fotokopi,
      // vapur düdüğü, motor, karpuz, martı, dalga, alarm, şalter
      case 'shutter': for (let i = 0; i < 10; i++) noise(t + i * 0.03, 0.025, 0.09 * (1 - i / 12), 1600, B, true); osc('triangle', 90, t + 0.3, 0.12, 0.2, B, 0.6); break;
      case 'shutterup': for (let i = 0; i < 10; i++) noise(t + i * 0.035, 0.025, 0.07 * (1 - i / 12), 2200, B, true); break;
      case 'crush': osc('triangle', 80, t, 0.22, 0.3, B, 0.5); noise(t, 0.18, 0.25, 900, B); break;
      case 'fling': osc('pulse', 300, t, 0.3, 0.09, B, 3.4); break;
      case 'creak': osc('sawtooth', 110, t, 0.3, 0.05, B, 1.4, 0.05); break;
      case 'crack': noise(t, 0.12, 0.28, 1500, B); osc('triangle', 130, t, 0.1, 0.15, B, 0.6); break;
      case 'honk': for (const d of [0, 0.16]) { osc('square', 392, t + d, 0.12, 0.05, B); osc('square', 494, t + d, 0.12, 0.04, B); } break;
      case 'lift': osc('sine', 220, t, 0.5, 0.05, B, 1.3, 0.1); break;
      case 'ding': osc('sine', 1318, t, 0.4, 0.06, B); osc('sine', 988, t + 0.15, 0.6, 0.06, B); break;
      case 'whoosh': noise(t, 0.35, 0.12, 2400, B, true); break;
      case 'lampon': osc('square', 1800, t, 0.03, 0.04, B); noise(t + 0.02, 0.05, 0.05, 6000, B, true); break;
      case 'copy': noise(t, 0.4, 0.06, 3000, B, true); osc('sine', 600, t, 0.4, 0.02, B, 1.2); break;
      case 'horn': osc('sawtooth', 147, t, 0.8, 0.05, B, 1, 0.1); osc('sine', 98, t, 0.9, 0.12, B, 1, 0.1); break;
      case 'motor': for (let i = 0; i < 6; i++) noise(t + i * 0.07, 0.05, 0.1, 500, B); break;
      case 'roll': osc('triangle', 110, t, 0.25, 0.14, B, 0.8); noise(t, 0.2, 0.06, 400, B); break;
      case 'steal': osc('sawtooth', 1200, t, 0.16, 0.05, B, 0.7); seq([84, 79], 0.06, 'pulse', 0.06); break;
      case 'wave': noise(t, 0.9, 0.12, 900, B); break;
      case 'splash': noise(t, 0.3, 0.2, 1400, B); osc('sine', 300, t, 0.15, 0.06, B, 0.5); break;
      case 'pop': osc('sine', 900, t, 0.06, 0.06, B, 1.8); noise(t, 0.04, 0.06, 5000, B, true); break;
      case 'gaze': osc('sine', 330, t, 0.5, 0.04, B, 1.5, 0.1); osc('sine', 495, t, 0.5, 0.03, B, 1.5, 0.1); break;
      case 'stone': noise(t, 0.2, 0.18, 1200, B); osc('triangle', 140, t, 0.2, 0.15, B, 0.6); break;
      case 'pump': for (let i = 0; i < 4; i++) noise(t + i * 0.12, 0.08, 0.1, 700, B); osc('sine', 120, t, 0.5, 0.08, B, 0.7); break;
      case 'alarm': for (let i = 0; i < 6; i++) osc('square', i % 2 ? 660 : 880, t + i * 0.16, 0.15, 0.05, B); break;
      case 'powerup': osc('sawtooth', 60, t, 0.5, 0.08, B, 2.2, 0.05); osc('square', 1600, t + 0.05, 0.05, 0.03, B); break;
      case 'powerdown': osc('sawtooth', 160, t, 0.5, 0.08, B, 0.35); noise(t, 0.08, 0.1, 3000, B, true); break;
      case 'select': seq([72, 79], 0.05, 'pulse', 0.08); break;
      case 'move': osc('pulse', 880, t, 0.04, 0.05, B); break;
      case 'pause': seq([72, 79], 0.07, 'triangle', 0.2); break;
      case 'hurry': seq([84, 79, 84, 79, 84, 79], 0.06, 'pulse', 0.08); break;
      case 'bossintro': osc('sawtooth', 55, t, 1.2, 0.12, B, 1.5); break;
      case 'die': stopMusic(); seq([76, 75, 74, 73, 72], 0.07, 'pulse', 0.1, 0.07); [60, 55, 48].forEach((n, i) => osc('triangle', mid(n), t + 0.45 + i * 0.2, 0.25, 0.28, B)); break;
      case 'clear': stopMusic(); [[72, 0], [76, 0.12], [79, 0.24], [84, 0.36], [79, 0.6], [84, 0.72], [88, 0.84]].forEach(([n, d]) => { osc('pulse', mid(n), t + d, 0.2, 0.1, B); osc('triangle', mid(n - 24), t + d, 0.2, 0.25, B); }); break;
      case 'over': stopMusic(); [67, 64, 60, 55, 52, 48].forEach((n, i) => osc('triangle', mid(n), t + i * 0.25, 0.3, 0.3, B)); break;
      case 'piece': seq([72, 76, 79, 84, 88, 91, 96], 0.07, 'triangle', 0.22, 0.4); for (const [f, v] of [[1047, 0.05], [2093, 0.02]]) osc('sine', f, t + 0.5, 1.4, v, B, 1, 0.003); break;
      case 'train': {
        // kalkış: metro kapı "ding-dong"u, otobüs/minibüs kornası, taksinin iki kısa kornası, tramvay ve Tünel zili;
        // ardından motor hızlanır, yol/tünel uğultusu araç durana dek sürer
        const k = kind || 'metro';
        let lp = [140, 320, 0.16], start = 0.6;
        if (k === 'metro') {
          osc('sine', 784, t, 0.5, 0.07, B); osc('sine', 622, t + 0.3, 0.75, 0.07, B);
          osc('sawtooth', 60, t + 0.8, 3.2, 0.025, B, 3.4, 0.4);
        } else if (k === 'metrobus') {
          noise(t, 0.45, 0.1, 2600, B, true);                                   // kapı kapanır (hava)
          osc('sine', 988, t + 0.45, 0.5, 0.06, B);
          osc('sawtooth', 46, t + 0.7, 3.6, 0.04, B, 2.4, 0.5); osc('square', 92, t + 0.7, 2.6, 0.012, B, 2.2, 0.5);
          lp = [180, 380, 0.13];
        } else if (k === 'minibus' || k === 'taxi') {
          const f = k === 'taxi' ? 520 : 415;
          osc('square', f, t, 0.12, 0.035, B); osc('square', f * 1.26, t, 0.12, 0.025, B);
          if (k === 'taxi') { osc('square', f, t + 0.17, 0.12, 0.035, B); osc('square', f * 1.26, t + 0.17, 0.12, 0.025, B); }
          osc('sawtooth', k === 'taxi' ? 70 : 55, t + 0.35, 2.4, 0.035, B, 3.2, 0.25);
          lp = [200, 460, 0.11]; start = 0.4;
        } else if (k === 'tram') {
          for (const d of [0, 0.32]) { osc('sine', 1568, t + d, 0.6, 0.06, B); osc('sine', 2093, t + d, 0.35, 0.025, B); osc('sine', 3136, t + d, 0.2, 0.012, B); }
          osc('sine', 180, t + 0.7, 3, 0.03, B, 3.4, 0.6);                      // elektrik motoru vınlaması
          lp = [120, 260, 0.1];
        } else if (k === 'cablecar') {
          // kabin kapısı gıcırtısı, istasyon zili; sonra halat makarasının tıkırtılı uğultusu
          noise(t, 0.4, 0.07, 1800, B, true); osc('sine', 1046, t + 0.4, 0.7, 0.05, B); osc('sine', 1568, t + 0.4, 0.4, 0.02, B);
          osc('sawtooth', 62, t + 0.9, 4, 0.02, B, 1.5, 0.7);
          lp = [150, 300, 0.1]; start = 0.9;
        } else if (k === 'elevator') {
          // kat gongu ve düşük motor sesi
          osc('sine', 1318, t, 0.9, 0.06, B); osc('sine', 988, t + 0.3, 1.1, 0.06, B);
          osc('sawtooth', 52, t + 0.7, 3.2, 0.02, B, 1.2, 0.9);
          lp = [90, 170, 0.08]; start = 0.7;
        } else if (k === 'funicular') {
          osc('sine', 880, t, 1.6, 0.07, B); osc('sine', 1760, t, 0.8, 0.02, B); osc('sine', 1318, t, 1.2, 0.025, B);
          osc('sawtooth', 75, t + 0.8, 4, 0.016, B, 1.3, 0.8);                    // kablo makarası
          lp = [110, 220, 0.12]; start = 0.9;
        }
        stopTrain();
        const s = loopNoise(), f = ac.createBiquadFilter(), g = ac.createGain();
        f.type = 'lowpass'; f.frequency.setValueAtTime(lp[0], t); f.frequency.linearRampToValueAtTime(lp[1], t + 3.5);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(lp[2], t + 3); g.gain.setValueAtTime(lp[2], t + 16); g.gain.linearRampToValueAtTime(0.0001, t + 18);
        s.connect(f).connect(g).connect(B); s.start(t + start, Math.random()); s.stop(t + 18.2);
        trainSnd = { s, g };
        break;
      }
      case 'trainstop': {
        stopTrain();
        const k = kind || 'metro';
        if (k === 'metro') { noise(t, 1, 0.09, 3200, B, true); osc('sawtooth', 210, t, 1.3, 0.022, B, 0.35); }
        else if (k === 'metrobus' || k === 'minibus') { noise(t, 0.7, 0.13, 2400, B, true); osc('sine', 988, t + 0.7, 0.4, 0.05, B); }
        else if (k === 'taxi') { osc('sine', 1900, t, 0.35, 0.03, B, 0.85); noise(t, 0.3, 0.06, 1800, B, true); }
        else if (k === 'tram') { noise(t, 0.6, 0.06, 3000, B, true); osc('sine', 1568, t + 0.5, 0.5, 0.05, B); osc('sine', 2093, t + 0.5, 0.3, 0.02, B); }
        else if (k === 'cablecar') { noise(t, 0.5, 0.06, 1600, B, true); osc('sine', 1046, t + 0.3, 0.9, 0.05, B); }
        else if (k === 'elevator') { osc('sine', 1568, t, 0.5, 0.06, B); osc('sine', 1976, t + 0.18, 0.7, 0.05, B); }
        else if (k === 'funicular') { osc('sine', 880, t + 0.2, 1.4, 0.06, B); osc('sine', 1318, t + 0.2, 1, 0.02, B); noise(t, 0.5, 0.05, 2600, B, true); }
        break;
      }
      case 'fall': stopTrain(); osc('triangle', 900, t, 0.55, 0.1, B, 0.22); break;
      case 'leap': osc('square', 210, t, 0.17, 0.05, B, 2.8); noise(t, 0.08, 0.08, 4200, B, true); break;
      case 'lockon': osc('square', 1400, t, 0.04, 0.05, B); osc('square', 900, t + 0.07, 0.06, 0.05, B); noise(t + 0.07, 0.05, 0.12, 3800, B, true); break;
      // v2.2 Tünel: kalkış zili, makinenin yavaşlayıp durması, asma kilit, birbirini bekleyen iki motor
      case 'funi': for (const d of [0, 0.34]) { osc('sine', 880, t + d, 0.9, 0.06, B, 1, 0.003); osc('sine', 1318, t + d, 0.6, 0.025, B, 1, 0.003); osc('sine', 2637, t + d, 0.2, 0.01, B, 1, 0.003); } break;
      case 'funistop': osc('sawtooth', 96, t, 1.8, 0.07, B, 0.28, 0.02); osc('sine', 48, t, 1.9, 0.12, B, 0.4, 0.02); noise(t, 1.4, 0.08, 500, B); osc('triangle', 90, t + 1.7, 0.2, 0.25, B, 0.6); noise(t + 1.7, 0.12, 0.12, 1800, B); break;
      case 'kilit': osc('square', 1500, t, 0.03, 0.05, B); osc('triangle', 190, t + 0.03, 0.14, 0.26, B, 0.55); noise(t + 0.03, 0.07, 0.16, 2600, B); break;
      case 'deadlock': osc('sawtooth', 70, t, 1.3, 0.07, B, 1.18, 0.15); osc('sawtooth', 74, t, 1.3, 0.07, B, 1.12, 0.15); noise(t, 1.2, 0.08, 380, B); for (let i = 0; i < 4; i++) osc('square', 1200 + i * 90, t + 0.3 + i * 0.22, 0.03, 0.02, B); break;
      case 'win': [72, 72, 76, 79, 84, 79, 84, 88, 91].forEach((n, i) => { osc('pulse', mid(n), t + i * 0.14, 0.16, 0.1, B); osc('triangle', mid(n - 12), t + i * 0.14, 0.16, 0.22, B); }); break;
    }
  }

  // ---------------- müzik ----------------
  // Her ezgi 8 ölçü × 8 sekizlik. Kurşun ses elle yazıldı; bas ve arpej akorlardan üretilir.
  const SONGS = {
    title: { bpm: 120, chords: 'C G Am F C G F G', drums: 'k.h.s.h.k.h.s.hh',
      lead: 'G4 . C5 . E5 . G5 . | G5 - F5 E5 D5 . B4 . | C5 . E5 . A5 . G5 E5 | F5 - E5 D5 C5 . . . | G4 . C5 . E5 . G5 . | B5 - A5 G5 D5 . G5 . | A5 . G5 . F5 . E5 D5 | C5 - - . G4 . . .' },
    maslak: { bpm: 150, chords: 'C Am F G C Am Dm G', drums: 'k.h.s.h.k.k.s.h.',
      lead: 'E5 . G5 . C6 - B5 A5 | G5 - E5 . A4 C5 E5 . | F5 . A5 . C6 . A5 F5 | G5 - - . D5 - . . | E5 . G5 . C6 - B5 A5 | G5 - E5 . C5 . E5 . | D5 F5 A5 . G5 F5 E5 D5 | C5 - - . . . G4 .' },
    // Tünel: öğle, mızıka bandosu gibi D majör; davul halat makarasının tık-tığı (makam ya da "Doğu" süsü yok)
    tunel: { bpm: 144, chords: 'D G A D Bm G E A', drums: 'k.hhs.hhk.hhs.hk',
      lead: 'A4 . D5 . F#5 . A5 F#5 | G5 - B5 . D6 - B5 G5 | A5 . C#6 . E6 . C#6 A5 | D6 - - . A5 . F#5 . | F#5 . D5 . B4 . D5 F#5 | G5 . B5 . D6 . C#6 B5 | G#5 - B5 . E5 - G#5 . | A5 - - . E5 . C#5 .' },
    sarnic: { bpm: 92, chords: 'Am F C G Am Dm Em Am', drums: 'k.......s.......',
      lead: 'A4 - - . E5 - . . | F5 - E5 . C5 - . . | E5 - . G5 E5 - D5 . | D5 - B4 . G4 - - . | A4 - - . E5 - . . | F5 - E5 . D5 - . . | E5 D5 B4 . G4 . B4 . | A4 - - - . . . .' },
    kopru: { bpm: 158, chords: 'Em C D B Em C Am B', drums: 'k.hks.hkk.hks.hh',
      lead: 'E5 . E5 G5 . B5 . G5 | E5 . C5 . E5 . G5 . | F#5 . D5 . A5 . F#5 . | D#5 - F#5 . B5 - . . | E5 . E5 G5 . B5 . E6 | D6 . C6 . B5 . G5 . | A5 . C6 . B5 . A5 G5 | F#5 - D#5 . E5 - . .' },
    camlica: { bpm: 164, chords: 'Dm Bb C A Dm Bb Gm A', drums: 'k.hkk.hkk.hkk.hh',
      lead: 'D5 F5 A5 D6 A5 F5 D5 F5 | Bb4 D5 F5 Bb5 F5 D5 Bb4 D5 | C5 E5 G5 C6 G5 E5 C5 E5 | A4 C#5 E5 A5 E5 C#5 A4 C#5 | D6 - C6 . A5 - F5 . | Bb5 - A5 . F5 - D5 . | G5 . A5 . Bb5 . C6 . | C#6 - - . E5 . A5 .' },
    // Şişli: öğleden sonra, kalabalık şehir
    sisli: { bpm: 152, chords: 'A E F#m D A E D E', drums: 'k.h.s.hkk.h.s.hh',
      lead: 'E5 . A5 . C#6 . B5 A5 | G#5 - E5 . B4 . E5 . | F#5 . A5 . C#6 . A5 F#5 | A5 - F#5 . D5 - . . | E5 . A5 . C#6 . E6 C#6 | B5 - G#5 . E5 . B5 . | A5 . F#5 . D5 . F#5 A5 | G#5 - - . E5 . B4 .' },
    // Üsküdar: gün batımı, sıcak ve sakin
    uskudar: { bpm: 124, chords: 'Eb Bb Cm Ab Eb Bb Ab Bb', drums: 'k..hs.h.k..hs.h.',
      lead: 'G5 - Bb5 . Eb6 - D6 C6 | D6 - Bb5 . F5 - . . | Eb5 . G5 . C6 - Bb5 G5 | Ab5 - - . Eb5 . C5 . | G5 - Bb5 . Eb6 - F6 Eb6 | D6 - F6 . D6 . Bb5 . | C6 . Ab5 . Eb5 . F5 G5 | Ab5 - G5 F5 Eb5 - . . ' },
    // Eyüp: gece yarısı; sade, davulsuz, uzun notalar (8-3'te müzik yok)
    eyup: { bpm: 84, chords: 'Em C G D Em C Am B', drums: '................', mix: { lead: 0.05, bass: 0.13, arp: 0.006 },
      lead: 'B4 - - - G5 - - . | E5 - - - . . . . | D5 - - . B4 - G4 . | A4 - - - . . . . | B4 - - - G5 - F#5 . | E5 - - - . . G4 . | A4 - C5 . E5 - D5 . | D#5 - - - . . . .' },
    // Şile: gece yolu
    sile: { bpm: 134, chords: 'Gm Eb Bb F Gm Eb Cm D', drums: 'k.h.k.h.k.h.s.h.',
      lead: 'D5 . . Bb4 . G4 . Bb4 | Eb5 - D5 . Bb4 . G4 . | F5 . . D5 . Bb4 . D5 | C5 - - . A4 . C5 . | D5 . G5 . F5 . D5 Bb4 | Eb5 - G5 . Bb5 - G5 . | C5 . Eb5 . G5 . F5 Eb5 | D5 - F#5 . A5 - . .' },
    // Sanayi: gece vardiyası, makine gibi davul
    sanayi: { bpm: 146, chords: 'Cm Ab Bb G Cm Ab Fm G', drums: 'k.hsk.hsk.hskkhs',
      lead: 'C5 . C5 Eb5 . G5 . Eb5 | C5 . Ab4 . C5 . Eb5 . | D5 . F5 . Bb5 . F5 D5 | D5 - B4 . G4 - . . | C6 . G5 . Eb5 . G5 C6 | Ab5 . Eb5 . C5 . Eb5 Ab5 | F5 . Ab5 . C6 . Ab5 F5 | G5 - D5 . B4 - . .' },
    atasehir: { bpm: 150, chords: 'Bm G D A Bm G Em F#', drums: 'k.hsk.hsk.hsk.hh',
      lead: 'B4 . D5 F#5 B5 . F#5 D5 | G5 . F#5 . D5 . B4 . | A4 . D5 F#5 A5 . F#5 D5 | C#5 - E5 . A5 - . . | B5 . A5 . F#5 . D5 F#5 | G5 - B5 . D6 - B5 . | E5 . G5 . B5 . A5 G5 | F#5 - A#5 . C#6 - . .' },
    // Teknokent: öğle, Ar-Ge kampüsü; parlak Si bemol majör, Lidya renkli II (Do majör), test bip'i gibi kısa notalar
    teknokent: { bpm: 154, chords: 'Bb C Gm Eb Bb C Eb F', drums: 'k.h.s.hkk.h.s.hs',
      lead: 'F5 . Bb5 . D6 . C6 Bb5 | G5 - E5 . C5 . G5 . | D5 . G5 . Bb5 . A5 G5 | G5 - Eb5 . Bb4 - . . | F5 . Bb5 . D6 . F6 D6 | E6 - C6 . G5 . E5 . | G5 . Bb5 . Eb6 . D6 C6 | A5 - - . F5 . C5 .' },
    // Havalimanı: gün batımı, kalkış anonsu gibi geniş aralıklar; Re majör, Mixolidya renkli (Do majör) yolculuk
    havalimani: { bpm: 146, chords: 'D Bm G A D C G A', drums: 'k.hsk.h.k.hsk.hh',
      lead: 'A4 . D5 . F#5 . A5 . | B5 - A5 F#5 D5 . B4 . | G4 . B4 . D5 . G5 F#5 | E5 - - . A4 . C#5 . | D5 . F#5 . A5 . D6 . | C6 - A5 . G5 . E5 . | D5 . G5 . B5 . A5 G5 | A5 - - . E5 . A4 .' },
    umraniye: { bpm: 140, chords: 'G D Em C G D C D', drums: 'k.h.s.h.k.h.s.hh',
      lead: 'G4 . B4 . D5 . G5 . | F#5 - E5 D5 A4 . D5 . | E5 . G5 . B5 . A5 G5 | E5 - D5 C5 G4 - . . | B4 . D5 . G5 . B5 . | A5 - F#5 . D5 . A5 . | G5 . E5 . C5 . E5 G5 | F#5 - A5 . D6 - . .' },
    boss: { bpm: 172, chords: 'Dm Dm Bb A Dm Dm Bb A', drums: 'kkhskkhskkhskkss',
      lead: 'D5 . D5 . F5 . D5 . | G#5 . A5 . F5 . D5 . | Bb5 . A5 . G5 . F5 . | E5 . C#5 . A4 . . . | D6 . . C6 . . A5 . | G#5 . A5 . F5 . D5 . | Bb5 . C6 . D6 . Bb5 . | A5 - C#6 . E6 - . .' },
    hikaye: { bpm: 84, chords: 'Am F C G Am F G E', drums: '................',
      lead: 'E5 - - . C5 - D5 . | A4 - - - . . . . | G4 - C5 . E5 - D5 C5 | D5 - - - . . . . | E5 - - . G5 - F5 E5 | C5 - - - . . A4 . | B4 - C5 . D5 - E5 . | E5 - - - . . . .' },
    son: { bpm: 112, chords: 'F C Dm Bb F C Bb C', drums: 'k...s...k...s.h.',
      lead: 'C5 - F5 . A5 - G5 F5 | E5 - G5 . C6 - . . | D5 - F5 . A5 - G5 F5 | F5 - D5 . Bb4 - . . | C5 - F5 . A5 - C6 . | Bb5 - A5 . G5 - E5 . | D5 . E5 . F5 . G5 . | F5 - - - . . . .' },
  };
  // dünya sırasıyla şarkılar (v2.0)
  const WORLD_SONG = ['maslak', 'tunel', 'sisli', 'uskudar', 'atasehir', 'sarnic', 'eyup', 'kopru', 'sile', 'sanayi', 'camlica', 'umraniye', 'teknokent', 'havalimani'];
  // akor: kök + nitelik. Eskiler (C, Am) üçlü verir; alternatif şarkılar için 7'li ve sus akorlar da okunur
  // (Am7, Fmaj7, Dm9, E7, Bm7b5, Esus4). İlk üç nota her zaman kök, üçlü (ya da sus), beşli: bas ve arpej onlara bakar.
  function chordNotes(ch) {
    const m = /^([A-G])(#|b)?(.*)$/.exec(ch);
    const root = NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0), q = m[3];
    const minor = /^m(?!aj)/.test(q), dim = /m7b5|dim/.test(q);
    const third = /sus4/.test(q) ? 5 : /sus2/.test(q) ? 2 : minor || dim ? 3 : 4;
    const n = [root, root + third, root + (dim ? 6 : 7)];
    if (/maj7|maj9/.test(q)) n.push(root + 11); else if (/7|9/.test(q)) n.push(root + 10);
    if (/9/.test(q)) n.push(root + 14);
    return n;
  }

  // ---------------- alternatif sesler ----------------
  // Elektrik piyano: FM sentezi (taşıyıcı ve aynı frekansta modülatör, sönen modülasyon; tını için 14 katında kısa bir çın).
  // Hikâye sahnelerinin seyrek, yavaş akorları için; kare dalganın "oyun" sesini Hopper'ın sessizliğinden ayırır.
  function ep(freq, t0, dur, vol, bus) {
    const c = ac.createOscillator(), m = ac.createOscillator(), md = ac.createGain(), g = ac.createGain(), lp = ac.createBiquadFilter();
    c.type = 'sine'; m.type = 'sine';
    c.frequency.setValueAtTime(freq, t0); m.frequency.setValueAtTime(freq, t0);
    md.gain.setValueAtTime(freq * 1.6, t0); md.gain.exponentialRampToValueAtTime(Math.max(1, freq * 0.18), t0 + 0.9);
    lp.type = 'lowpass'; lp.frequency.value = 3200;
    const end = t0 + dur + 0.6;   // bırakınca sesin kuyruğu
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(vol * 0.4, t0 + Math.max(0.02, Math.min(1.2, dur)));   // vuruştan sonra söner
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    m.connect(md).connect(c.frequency); c.connect(lp).connect(g).connect(bus);
    c.start(t0); m.start(t0); c.stop(end + 0.05); m.stop(end + 0.05);
    // çın: 14. harmonikte kısa, yumuşak bir vuruş
    if (freq * 14 < 12000) osc('sine', freq * 14, t0, 0.05, vol * 0.07, bus, 1, 0.002);
  }
  // Ney: hafif nefesli, kök ağırlıklı ses; yavaş giriş, notaya alttan kayarak çıkış, gecikmeli titreşim (vibrato)
  // ve bant geçiren gürültüyle üfleme. Eyüp'ün gece yarısına.
  function ney(freq, t0, dur, vol, bus) {
    const o = ac.createOscillator(), h = ac.createOscillator(), hg = ac.createGain(), g = ac.createGain();
    const vib = ac.createOscillator(), vg = ac.createGain();
    o.type = 'sine'; h.type = 'sine';
    o.frequency.setValueAtTime(freq * 0.982, t0); o.frequency.exponentialRampToValueAtTime(freq, t0 + 0.14);
    h.frequency.setValueAtTime(freq * 2 * 0.982, t0); h.frequency.exponentialRampToValueAtTime(freq * 2, t0 + 0.14);
    hg.gain.value = 0.12;
    vib.frequency.value = 5.2; vg.gain.setValueAtTime(0, t0); vg.gain.linearRampToValueAtTime(freq * 0.007, t0 + Math.min(0.6, dur * 0.5));
    vib.connect(vg); vg.connect(o.frequency); vg.connect(h.frequency);
    const att = Math.min(0.16, dur * 0.3), end = t0 + dur + 0.25;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + att);
    g.gain.setValueAtTime(vol * 0.85, t0 + Math.max(att + 0.01, dur * 0.8));
    g.gain.exponentialRampToValueAtTime(0.0001, end);
    o.connect(g); h.connect(hg).connect(g); g.connect(bus);
    for (const x of [o, h, vib]) { x.start(t0); x.stop(end + 0.05); }
    // üfleme: notanın çevresinde süzülmüş gürültü, başta daha belirgin
    if (!noiseBuf) noise(ac.currentTime, 0.01, 0.0001, 100, sfxBus);
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), ng = ac.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq * 2.5; f.Q.value = 1.4;
    ng.gain.setValueAtTime(0.0001, t0); ng.gain.linearRampToValueAtTime(vol * 0.9, t0 + att * 0.6);
    ng.gain.linearRampToValueAtTime(vol * 0.3, t0 + att * 2); ng.gain.exponentialRampToValueAtTime(0.0001, end);
    s.connect(f).connect(ng).connect(bus); s.start(t0, Math.random() * 0.5); s.stop(end + 0.05);
  }

  // ---------------- alternatif şarkılar ----------------
  // Menüden "MÜZİK: ALTERNATİF" seçilince: hikâye sahneleri elektrik piyanoyla, Eyüp neyle çalar; bölümlerde çiptün kalır.
  // voice: lead/bass/pad için ses ('ep', 'ney', 'sine'; yoksa özgün çiptün sesleri), pad: her ölçünün başında akor.
  const ALT = {
    // giriş: aynı ezgi, yavaş ve yumuşak; davul yok, akorlar 7'li
    hikaye: { bpm: 72, chords: 'Am7 Fmaj7 Cmaj7 G Am7 Fmaj7 G E7', drums: '................',
      voice: { lead: 'ep', bass: 'ep', pad: 'ep' }, mix: { lead: 0.07, bass: 0.07, pad: 0.035, arp: 0 },
      bassPat: [0, null, null, null, 2, null, null, null], bassLen: 4 },
    // son: gün doğumu; ezgi aynı, fırçayla çalınmış gibi yalnız hafif zil
    son: { bpm: 96, chords: 'Fmaj7 C Dm7 Bbmaj7 Fmaj7 C Bbmaj7 Csus4', drums: '........h.......',
      voice: { lead: 'ep', bass: 'ep', pad: 'ep' }, mix: { lead: 0.075, bass: 0.08, pad: 0.035, arp: 0 },
      bassPat: [0, null, null, 2, null, null, 0, null], bassLen: 3 },
    // Hopper: ara sahnelerin altında, şehir sesinin arkasında. Seyrek, minör, çözülmeyen akorlar; ezgi neredeyse yok.
    hopper: { bpm: 56, chords: 'Am9 Fmaj7 Dm9 E7 Am9 Fmaj7 Bm7b5 Esus4', drums: '................',
      voice: { lead: 'ep', bass: 'ep', pad: 'ep' }, mix: { lead: 0.05, bass: 0.06, pad: 0.03, arp: 0 }, bassPat: [0, null, null, null, null, null, null, null], bassLen: 8,
      lead: '. . . . E5 - - - | . . . . . . . . | . . F5 - E5 - - . | . . . . . . . . | . . . . G5 - E5 - | . . . . C5 - - - | . . . . . . . . | B4 - - - - - - .' },
    // Eyüp: aynı ezgi neyle; bas yerine uzun, yumuşak bir dem (kök sesi)
    eyup: { bpm: 72, drums: '................', voice: { lead: 'ney', bass: 'sine' }, mix: { lead: 0.11, bass: 0.07, arp: 0 },
      bassPat: [0, null, null, null, null, null, null, null], bassLen: 8 },
  };
  // hikâye sahnesi → alternatif müzikte çalacak şarkı (sahnenin kendi müziği varsa o, yoksa Hopper)
  const ALT_STORY = { eyup: 'eyup' };
  let style = 'ozgun';
  try { if (localStorage.getItem('ba-muzik') === 'alternatif') style = 'alternatif'; } catch (e) { /* yok */ }

  const compiled = {};
  function songDef(name) {
    const S = SONGS[name], A = style === 'alternatif' ? ALT[name] : null;
    if (!A) return S;
    return Object.assign({}, S || {}, A, { lead: A.lead || (S && S.lead) || '', chords: A.chords || S.chords });
  }
  function compile(name) {
    const key = style + ':' + name;
    if (compiled[key]) return compiled[key];
    const S = songDef(name);
    const lead = S.lead.replace(/\|/g, ' ').split(/\s+/).filter(Boolean);
    const chords = S.chords.split(' ').map(chordNotes);
    const bassPat = S.bassPat || [0, null, 0, null, 2, null, 0, 2];
    const steps = [];
    for (let i = 0; i < 64; i++) {
      const tok = lead[i] || '.';
      const ch = chords[Math.floor(i / 8)];
      // kurşun: notanın uzunluğu, ardından gelen '-' sayısı
      let len = 0;
      if (tok !== '.' && tok !== '-') { len = 1; while (lead[i + len] === '-') len++; }
      const pos = i % 8;
      const b = bassPat[pos];
      const arp = [1, 2, 0, 2, 1, 2, 0, 1][pos];
      steps.push({
        lead: len ? parseNote(tok) : null, len,
        bass: b === null ? null : 36 + ch[b] + (pos === 7 && !S.bassPat ? 12 : 0),
        arp: 60 + ch[arp] + (ch[arp] < 5 ? 12 : 0), drum: S.drums[i % 16],
        // ölçü başı akoru: kök dışındaki sesler orta Do'nun çevresinde (57-68), basın üstünde
        pad: pos === 0 ? ch.slice(1).map((n) => { const v = 60 + (n % 12); return v > 68 ? v - 12 : v; }) : null,
      });
    }
    compiled[key] = { bpm: S.bpm, steps, voice: S.voice || {}, bassLen: S.bassLen || 1,
      mix: Object.assign({ lead: 0.075, bass: 0.22, arp: 0.018, pad: 0 }, S.mix || {}) };
    return compiled[key];
  }

  // ---------------- dosyadan müzik (OpenGameArt vb.) ----------------
  // src/muzik/parcalar.js içindeki BA_MUZIK listesi: şarkı adı → { dosya, ad, sanatci, lisans, kaynak, ses }.
  // Alternatif müzik seçiliyken listede olan şarkı dosyadan döngüyle çalar; yoksa (ya da yüklenemezse) sentez çalar.
  const fileBufs = {};
  let fileSrc = null, fileTok = 0;
  function fileTrack(name) {
    const M = root.BA_MUZIK;
    return style === 'alternatif' && M && M[name] && M[name].dosya ? M[name] : null;
  }
  function playFile(name, tr) {
    const tok = ++fileTok;
    const go = (buf) => {
      if (tok !== fileTok || !cur || cur.name !== name) return;
      const s = ac.createBufferSource(), g = ac.createGain();
      s.buffer = buf; s.loop = true; s.playbackRate.value = 1 + (rate - 1) * 0.4;
      g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.linearRampToValueAtTime(tr.ses || 0.8, ac.currentTime + 0.6);
      s.connect(g).connect(musicBus); s.start();
      fileSrc = { s, g };
    };
    // dosya tek adres ya da sırayla denenecek adresler olabilir: ['x.ogg', 'x.mp3'].
    // Eski Safari OGG Vorbis çözemez; çözülemeyen adres atlanır, sıradaki denenir.
    const urls = [].concat(tr.dosya);
    const hit = urls.find((u) => fileBufs[u]);
    if (hit) { const b = fileBufs[hit]; delete fileBufs[hit]; fileBufs[hit] = b; go(b); return; }   // en son kullanılan sona
    const load = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      // eski Safari yalnız geri çağırmalı biçimi bilir; yenilerde dönen sözün hatası da yakalansın (konsola düşmesin)
      .then((b) => new Promise((ok, no) => { const r = ac.decodeAudioData(b, ok, no); if (r && r.catch) r.catch(no); }))
      .then((buf) => {
        // çözülmüş 3 dakikalık parça ~60 MB bellek tutar: yalnız son iki parçayı sakla (telefonda bellek dolmasın)
        fileBufs[u] = buf;
        const ks = Object.keys(fileBufs);
        while (ks.length > 2) delete fileBufs[ks.shift()];
        return buf;
      });
    urls.slice(1).reduce((p, u) => p.catch(() => {
      if (tok !== fileTok) throw new Error('eski');   // bu arada başka şarkıya geçildiyse boşuna indirme
      return load(u);
    }), load(urls[0]))
      .then(go)
      .catch(() => {   // hiçbiri yüklenemezse sentezle devam
        if (tok !== fileTok || !cur || cur.name !== name || !songDef(name)) return;
        cur.song = compile(name); step = 0; nextT = ac.currentTime + 0.06; timer = setInterval(schedule, 25); schedule();
      });
  }
  function stopFile() {
    fileTok++;
    if (!fileSrc) return;
    const t = ac.currentTime, { s, g } = fileSrc;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0.0001, t + 0.4);
    try { s.stop(t + 0.45); } catch (e) { /* yok */ }
    fileSrc = null;
  }

  let cur = null, step = 0, nextT = 0, timer = null, rate = 1;
  function playMusic(name, speed) {
    if (!ctx()) return;
    rate = speed || 1;
    if (cur && cur.name === name) return;
    stopMusic();
    const tr = fileTrack(name);
    if (tr) { cur = { name, song: null }; playFile(name, tr); return; }
    if (!songDef(name)) return;   // ör. özgün biçemde yalnız alternatifte olan 'hopper'
    cur = { name, song: compile(name) };
    step = 0; nextT = ac.currentTime + 0.06;
    timer = setInterval(schedule, 25);
    schedule();
  }
  function setRate(r) { rate = r; if (fileSrc) fileSrc.s.playbackRate.value = 1 + (r - 1) * 0.4; }
  function stopMusic() { if (timer) clearInterval(timer); timer = null; cur = null; if (ac) stopFile(); }
  function schedule() {
    if (!cur || !cur.song || !ac) return;
    const sp = 60 / cur.song.bpm / 2 / rate; // sekizlik süresi
    // sekme arka plandayken setInterval yavaşlar; geri dönünce kaçırılan notalar tek seferde üst üste çalmasın,
    // ezgi kaldığı yerden değil, zamanın gerektirdiği yerden sürsün
    if (nextT < ac.currentTime - sp) {
      const miss = Math.ceil((ac.currentTime - nextT) / sp);
      step += miss; nextT += miss * sp;
    }
    while (nextT < ac.currentTime + 0.15) {
      const s = cur.song.steps[step % 64];
      if (!muted) {
        const M = cur.song.mix, V = cur.song.voice;
        if (s.lead !== null) {
          const d = sp * s.len * 0.92;
          if (V.lead === 'ep') ep(mid(s.lead), nextT, d, M.lead, musicBus);
          else if (V.lead === 'ney') ney(mid(s.lead), nextT, d, M.lead, musicBus);
          else osc('pulse', mid(s.lead), nextT, d, M.lead, musicBus);
        }
        if (s.bass !== null) {
          const d = sp * 0.9 * cur.song.bassLen;
          if (V.bass === 'ep') ep(mid(s.bass), nextT, d, M.bass, musicBus);
          else if (V.bass === 'sine') osc('sine', mid(s.bass), nextT, d, M.bass, musicBus, 1, 0.4);
          else osc('triangle', mid(s.bass), nextT, d, M.bass, musicBus);
        }
        if (s.pad && M.pad > 0) s.pad.forEach((n, k) => ep(mid(n), nextT + k * 0.025, sp * 7, M.pad, musicBus));   // hafif arpejli akor
        if (M.arp > 0) osc('square', mid(s.arp), nextT, sp * 0.45, M.arp, musicBus);
        if (s.drum === 'k') { osc('triangle', 120, nextT, 0.09, 0.3, musicBus, 0.4); }
        else if (s.drum === 's') noise(nextT, 0.09, 0.12, 2400, musicBus);
        else if (s.drum === 'h') noise(nextT, 0.03, 0.05, 7000, musicBus, true);
      }
      nextT += sp; step++;
    }
  }
  // müzik biçemi: 'ozgun' (çiptün) ya da 'alternatif' (hikâyede elektrik piyano, Eyüp'te ney, varsa dosyadan parçalar)
  function setStyle(st) {
    style = st === 'alternatif' ? 'alternatif' : 'ozgun';
    try { localStorage.setItem('ba-muzik', style); } catch (e) { /* yok */ }
    if (cur && ac) { const n = cur.name; stopMusic(); playMusic(n, rate); }   // çalan şarkı yeni biçemle baştan
  }
  // hikâye sahnesinin müziği: özgünde sahnenin kendi müziği (çoğunda yok, yalnız şehir sesi),
  // alternatifte her sahnenin altında seyrek bir elektrik piyano
  function storyMusic(id, own) {
    if (style !== 'alternatif') return own || null;
    return own || ALT_STORY[id] || 'hopper';
  }

  // ---------------- ortam sesleri ----------------
  // Sürekli katmanlar (süzülmüş gürültü: deniz, rüzgâr, şehir uğultusu, motor) ve rastgele olaylar
  // (martı, vapur düdüğü, damla, şalter, kuş, klavye...). Hikâye sahnelerinde ve bölümlerin arka planında çalar.
  let ambBus = null, amb = null, ambTimer = null;
  function loopNoise() {
    if (!noiseBuf) noise(ac.currentTime, 0.01, 0.0001, 100, sfxBus);
    const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s;
  }
  function bed(kind, vol) {
    const t = ac.currentTime, out = ac.createGain(); out.gain.value = 0; out.connect(ambBus);
    out.gain.linearRampToValueAtTime(vol, t + 1.2);
    const nodes = [out];
    const lfo = (rate, depth, target) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = rate; g.gain.value = depth; o.connect(g).connect(target); o.start(); nodes.push(o); };
    const nz = (type, f, q, gain) => { const s = loopNoise(), fl = ac.createBiquadFilter(), g = ac.createGain(); fl.type = type; fl.frequency.value = f; fl.Q.value = q || 0.7; g.gain.value = gain; s.connect(fl).connect(g).connect(out); s.start(t, Math.random()); nodes.push(s); return { fl, g }; };
    switch (kind) {
      case 'sea': { const a = nz('lowpass', 520, 0.6, 0.9); lfo(0.13, 0.45, a.g.gain); break; }
      case 'wind': { const a = nz('bandpass', 420, 0.9, 1.2); lfo(0.07, 0.6, a.g.gain); lfo(0.11, 160, a.fl.frequency); break; }
      case 'city': nz('lowpass', 240, 0.5, 1.1); break;
      case 'cave': { nz('lowpass', 140, 0.6, 1.4); break; }
      case 'murmur': { const a = nz('bandpass', 700, 1.6, 0.7); lfo(3.1, 0.35, a.g.gain); lfo(0.4, 220, a.fl.frequency); break; }
      case 'engine': {
        nz('lowpass', 160, 0.8, 1);
        const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
        o.type = 'sawtooth'; o.frequency.value = 46; f.type = 'lowpass'; f.frequency.value = 180; g.gain.value = 0.18;
        o.connect(f).connect(g).connect(out); o.start(); nodes.push(o); lfo(0.5, 0.06, g.gain);
        break;
      }
      case 'hum': {
        // sunucu/klima uğultusu: 100 Hz ve harmonikleri, hafif fan hışırtısı
        for (const [f, v] of [[100, 0.12], [200, 0.05], [300, 0.025]]) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = v; o.connect(g).connect(out); o.start(); nodes.push(o); }
        nz('bandpass', 1400, 0.5, 0.25);
        break;
      }
      case 'rain': nz('highpass', 2600, 0.4, 0.9); nz('bandpass', 900, 0.8, 0.4); break;
      case 'cable': {
        // Tünel'in halatı: alçak makara vınlaması, makaralardan gelen ince hışırtı
        const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
        o.type = 'sawtooth'; o.frequency.value = 58; f.type = 'lowpass'; f.frequency.value = 220; g.gain.value = 0.14;
        o.connect(f).connect(g).connect(out); o.start(); nodes.push(o); lfo(0.23, 4, o.frequency);
        nz('bandpass', 320, 1.2, 0.5); nz('lowpass', 120, 0.6, 0.8);
        break;
      }
    }
    return { out, nodes };
  }
  function ev(kind) {
    if (!ac || muted || !ambBus) return;
    const t = ac.currentTime + 0.02, B = ambBus;
    switch (kind) {
      case 'bird': for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++) { const f = 2600 + Math.random() * 1500; osc('sine', f, t + i * 0.11, 0.07, 0.05, B, 1.35); } break;
      case 'gull': for (let i = 0; i < 2 + Math.floor(Math.random() * 2); i++) { osc('sawtooth', 1350 + Math.random() * 200, t + i * 0.32, 0.26, 0.022, B, 0.62, 0.03); osc('sine', 1400, t + i * 0.32, 0.22, 0.035, B, 0.65, 0.03); } break;
      case 'horn': for (const f of [98, 147]) osc('sawtooth', f, t, 1.8, 0.035, B, 1, 0.25); osc('sine', 98, t, 1.9, 0.12, B, 1, 0.25); break;
      case 'drip': { osc('sine', 1300 + Math.random() * 500, t, 0.09, 0.08, B, 0.45); osc('sine', 1100, t + 0.21, 0.08, 0.025, B, 0.5); osc('sine', 950, t + 0.43, 0.08, 0.01, B, 0.5); break; }
      case 'step': for (let i = 0; i < 4; i++) noise(t + i * 0.42, 0.06, 0.12, 500, B); break;
      case 'ding': osc('sine', 1318, t, 0.6, 0.06, B); osc('sine', 988, t + 0.18, 0.8, 0.06, B); break;
      case 'keys': for (let i = 0; i < 6 + Math.floor(Math.random() * 8); i++) noise(t + i * (0.06 + Math.random() * 0.1), 0.02, 0.07, 3500, B, true); break;
      case 'car': { const s = loopNoise(), f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(300, t); f.frequency.linearRampToValueAtTime(900, t + 1.2); f.frequency.linearRampToValueAtTime(250, t + 2.6); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.18, t + 1.2); g.gain.linearRampToValueAtTime(0.0001, t + 2.6); s.connect(f).connect(g).connect(B); s.start(t); s.stop(t + 2.7); break; }
      case 'shutter': for (let i = 0; i < 16; i++) noise(t + i * 0.05, 0.04, 0.08 * (1 - i / 18), 1800, B, true); break;            // kepenk
      case 'glass': osc('sine', 3200, t, 0.12, 0.03, B); osc('sine', 4100, t + 0.09, 0.1, 0.02, B); for (let i = 0; i < 3; i++) osc('sine', 5200, t + 0.4 + i * 0.12, 0.04, 0.012, B); break; // çay bardağı ve kaşık
      case 'tram': for (const d of [0, 0.3]) { osc('sine', 1568, t + d, 0.5, 0.022, B); osc('sine', 2093, t + d, 0.3, 0.008, B); } break; // uzaktan tramvay
      case 'talk': for (let i = 0; i < 4 + Math.floor(Math.random() * 5); i++) osc('triangle', 170 + Math.random() * 110, t + i * (0.11 + Math.random() * 0.08), 0.1, 0.03, B, 0.85 + Math.random() * 0.4, 0.02); break; // konuşma
      case 'bus': { ev('car'); noise(t + 2.2, 0.45, 0.07, 3000, B, true); break; }                                                // metrobüs: geçiş ve hava freni
      case 'lathe': osc('sawtooth', 260, t, 1.8, 0.01, B, 1.7, 0.4); noise(t + 0.3, 1.2, 0.05, 3400, B, true); break;            // torna
      case 'weld': for (let i = 0; i < 18; i++) noise(t + Math.random() * 1.2, 0.015, 0.12, 5000, B, true); break;               // kaynak
      case 'kapak': noise(t, 0.05, 0.12, 1400, B); osc('triangle', 170, t, 0.08, 0.06, B, 0.7); break;           // laptop kapanır
      case 'durak': osc('sine', 1175, t, 0.11, 0.06, B); osc('sine', 1175, t + 0.17, 0.16, 0.06, B); break;     // otobüste durak düğmesi
      case 'bell': for (const [f, v] of [[660, 0.05], [1320, 0.025], [1980, 0.012]]) osc('sine', f, t, 1.6, v, B, 1, 0.003); break;
      case 'beep': for (let i = 0; i < 1 + Math.floor(Math.random() * 3); i++) osc('square', [1760, 2093, 1568][i % 3], t + i * 0.12, 0.05, 0.012, B); break;
      case 'thunder': { noise(t, 2.4, 0.5, 220, B); noise(t + 0.05, 0.4, 0.3, 900, B); break; }
      case 'tick': for (let i = 0; i < 8; i++) noise(t + i * 0.5, 0.02, i % 2 ? 0.08 : 0.12, i % 2 ? 2600 : 3400, B, true); break;
      case 'salter': noise(t, 0.015, 0.14, 4200, B, true); osc('triangle', 1900, t, 0.03, 0.03, B, 0.6); noise(t + 0.13, 0.03, 0.16, 1500, B); osc('triangle', 140, t + 0.13, 0.08, 0.08, B, 0.6); break; // şalter: tık-tok
      case 'creak': osc('sawtooth', 90 + Math.random() * 40, t, 0.6, 0.02, B, 1.5, 0.2); break;
      // Karaköy ve Tünel
      case 'chain': for (let i = 0; i < 6 + Math.floor(Math.random() * 6); i++) { const d = i * (0.045 + Math.random() * 0.03); osc('sine', 2200 + Math.random() * 1600, t + d, 0.05, 0.018, B, 0.9, 0.002); noise(t + d, 0.02, 0.04, 4200, B, true); } break; // palanga zinciri
      case 'clink': for (const [d, f] of [[0, 1900], [0.28, 2400]]) { osc('sine', f, t + d, 0.35, 0.03, B, 1, 0.002); osc('sine', f * 2.7, t + d, 0.15, 0.01, B, 1, 0.002); noise(t + d, 0.03, 0.08, 3600, B, true); } break; // çekiç, alet
      case 'grind': noise(t, 1.3, 0.07, 5200, B, true); osc('sawtooth', 820, t, 1.3, 0.008, B, 1.15, 0.2); for (let i = 0; i < 8; i++) noise(t + 0.1 + Math.random() * 1.1, 0.012, 0.06, 7000, B, true); break; // bileği taşı
      case 'van': { ev('car'); osc('square', 415, t + 1.1, 0.1, 0.02, B); osc('square', 523, t + 1.1, 0.1, 0.015, B); break; }    // dar sokakta kamyonet
      case 'cable': osc('sawtooth', 70, t, 2.4, 0.016, B, 1.5, 0.6); noise(t, 2.2, 0.04, 600, B); break;                             // halatın gerilip gevşemesi
      case 'clack': for (const d of [0, 0.13]) { osc('triangle', 150, t + d, 0.08, 0.1, B, 0.6); noise(t + d, 0.04, 0.08, 2400, B); } break; // ray eki: ta-dak
      case 't2': for (const d of [0, 0.42]) { osc('sine', 740, t + d, 1.2, 0.035, B, 1, 0.003); osc('sine', 1110, t + d, 0.8, 0.016, B, 1, 0.003); } break; // T2'nin zili
    }
  }
  // ad: { katmanlar: [[tür, ses]], olaylar: [[tür, ortalama aralık sn]] }
  const AMB = {
    // giriş: şafakta Ümraniye; zemin kattaki fırının fanı sessizce uğuldar
    sabah: { beds: [['city', 0.06], ['hum', 0.04]], events: [['bird', 2.2], ['car', 9]] },
    plaza: { beds: [['city', 0.12], ['wind', 0.05]], events: [['step', 4], ['ding', 7], ['car', 6]] },
    // Karaköy (Tersane Caddesi): hırdavatçılar, zincir, tıngırtı, kepenk, T1'in zili, kamyonet, Haliç'ten tek vapur düdüğü
    karakoy: { beds: [['city', 0.08], ['murmur', 0.03]], events: [['chain', 5], ['clink', 4], ['shutter', 16], ['tram', 14], ['van', 10], ['horn', 24]] },
    // Tünel: halatın uğultusu, ray ekleri, yankılı damla
    tunel: { beds: [['cable', 0.1], ['cave', 0.08]], events: [['clack', 2.5], ['cable', 9], ['drip', 7], ['creak', 11]] },
    // Tünel Meydanı ve İstiklal: kalabalığın uğultusu, adımlar, T2'nin zili
    istiklal: { beds: [['murmur', 0.1], ['city', 0.05]], events: [['step', 3], ['talk', 4], ['t2', 12], ['bird', 9]] },
    // ara4: Tünel'in üst istasyonu; tuğla tonozda uğultu, peron kalabalığı, seyrek gıcırtı ve ray eki
    istasyon: { beds: [['hum', 0.05], ['murmur', 0.05]], events: [['creak', 9], ['clack', 7], ['step', 5]] },
    sarnic: { beds: [['cave', 0.14]], events: [['drip', 1.6]] },
    kopru: { beds: [['engine', 0.16], ['wind', 0.06]], events: [['car', 3]] },
    camlica: { beds: [['wind', 0.1]], events: [['bird', 5], ['car', 12]] },
    safak: { beds: [['wind', 0.06], ['sea', 0.05]], events: [['bird', 1.8], ['gull', 7], ['horn', 18]] },
    // bölüm mekânları
    ofis: { beds: [['city', 0.04], ['hum', 0.05]], events: [['keys', 3], ['ding', 9], ['step', 7]] },
    sunucu: { beds: [['hum', 0.16]], events: [['beep', 2.5], ['keys', 9]] },
    pazar: { beds: [['murmur', 0.1], ['city', 0.04]], events: [['gull', 5], ['glass', 6], ['talk', 6], ['step', 4]] },
    firtina: { beds: [['sea', 0.28], ['wind', 0.2], ['rain', 0.1]], events: [['thunder', 9], ['horn', 22]] },
    karanlik: { beds: [['cave', 0.18]], events: [['drip', 3.5]] },
    halat: { beds: [['wind', 0.24]], events: [['horn', 18], ['gull', 11]] },
    tepe: { beds: [['wind', 0.18], ['engine', 0.04]], events: [['car', 7]] },
    asansor: { beds: [['engine', 0.08], ['wind', 0.06]], events: [['ding', 8]] },
    yayin: { beds: [['hum', 0.12]], events: [['beep', 2], ['keys', 6]] },
    balat: { beds: [['city', 0.04], ['wind', 0.06]], events: [['step', 9], ['bell', 22], ['car', 14]] },
    // Şişli: metrobüs, kalabalık, trafik; plaza lobisi; boşalan ofis
    sisli: { beds: [['city', 0.14], ['murmur', 0.05], ['engine', 0.04]], events: [['car', 2.5], ['bus', 8], ['step', 5]] },
    lobi: { beds: [['city', 0.03], ['hum', 0.04], ['murmur', 0.04]], events: [['ding', 6], ['beep', 4], ['step', 3]] },
    mesai: { beds: [['hum', 0.04], ['city', 0.04]], events: [['keys', 10], ['step', 12], ['ding', 18]] },
    // Üsküdar: vapur düdüğü, martılar, sahil kalabalığı, çay bardakları
    uskudar: { beds: [['sea', 0.12], ['murmur', 0.05]], events: [['gull', 3.5], ['horn', 12], ['glass', 6]] },
    // Eyüp: teleferiğin halatı; tepede yalnız rüzgâr ve uzak şehir
    teleferik: { beds: [['wind', 0.1], ['city', 0.03]], events: [['creak', 6]] },
    eyupTepe: { beds: [['wind', 0.12], ['city', 0.05]], events: [] },
    // Şile: rüzgâr, dalga, uzaktan geçen tek tük araba (fenerde fırtına)
    sile: { beds: [['wind', 0.12], ['sea', 0.05]], events: [['car', 14]] },
    benzin: { beds: [['wind', 0.08], ['hum', 0.03]], events: [['car', 11]] },
    // Sanayi: torna, kaynak, kepenk, uzak otoyol uğultusu
    imes: { beds: [['city', 0.05], ['hum', 0.05]], events: [['lathe', 6], ['weld', 8], ['shutter', 15]] },
    des: { beds: [['hum', 0.08], ['city', 0.03]], events: [['beep', 7], ['creak', 9]] },
    // Kadosan: tornacı, kalıpçı, motor sarımcısı; gece dükkânları kapanır, sabahçılar açılır
    kadosan: { beds: [['hum', 0.05], ['city', 0.04]], events: [['lathe', 7], ['weld', 10], ['creak', 8], ['shutter', 12]] },
    mahalle: { beds: [['city', 0.1], ['murmur', 0.05]], events: [['bird', 5], ['car', 6], ['step', 5], ['ding', 14]] },
    plazadis: { beds: [['city', 0.12], ['engine', 0.05], ['wind', 0.04]], events: [['car', 3], ['ding', 12]] },
    // Ümraniye'de çatılar: rüzgâr, aşağıdan şehrin sabahı, kuşlar
    cati: { beds: [['city', 0.08], ['wind', 0.09]], events: [['bird', 3], ['car', 8], ['gull', 15]] },
    // Ataşehir: gece finans meydanı, veri merkezinin soğutma uğultusu, kontrol odasının bip'leri
    finans: { beds: [['city', 0.09], ['wind', 0.05], ['hum', 0.03]], events: [['car', 5], ['ding', 11], ['step', 7]] },
    veri: { beds: [['hum', 0.2], ['wind', 0.03]], events: [['beep', 1.8], ['keys', 11]] },
    kontrol: { beds: [['hum', 0.1], ['murmur', 0.03]], events: [['beep', 2.2], ['keys', 5], ['ding', 12]] },
    // Teknokent: öğle arasında kampüs (kuşlar, sohbet, uzaktan Maslak), derleme hattının bantları, test laboratuvarı
    kampus: { beds: [['city', 0.06], ['wind', 0.05]], events: [['bird', 3.5], ['talk', 6], ['step', 5], ['ding', 14]] },
    derleme: { beds: [['hum', 0.1], ['engine', 0.03]], events: [['clack', 2.6], ['beep', 4.5], ['creak', 9]] },
    testlab: { beds: [['hum', 0.12], ['wind', 0.07]], events: [['beep', 2.4], ['keys', 8], ['creak', 10]] },
    // Havalimanı: apronda motor uğultusu ve rüzgâr, bagaj salonunda bant tıkırtısı, güvenlikte kalabalık ve bip'ler
    apron: { beds: [['engine', 0.14], ['wind', 0.08]], events: [['horn', 16], ['car', 5], ['gull', 9]] },
    bagaj: { beds: [['hum', 0.1], ['engine', 0.03]], events: [['clack', 2.2], ['beep', 5], ['creak', 8]] },
    guvenlik: { beds: [['murmur', 0.1], ['hum', 0.05]], events: [['beep', 2.6], ['step', 3], ['talk', 5], ['ding', 11]] },
  };
  const WORLD_AMB = ['plaza', 'karakoy', 'sisli', 'uskudar', 'finans', 'sarnic', 'kopru', 'balat', 'sile', 'imes', 'camlica', 'mahalle', 'kampus', 'apron'];
  // bölümün çizimi ('yer') → şehir sesi; bölüm 'ses' ile değiştirebilir
  const AMB_OF = {
    asansor: 'asansor', balatGece: 'balat', benzin: 'benzin',
    camlica: 'camlica', carsiAksam: 'pazar', cati: 'cati', des: 'des', fener: 'firtina', finans: 'finans',
    halatlarGece: 'halat', imes: 'imes', iskeleAksam: 'uskudar', istiklal: 'istiklal', kadosan: 'kadosan', karakoy: 'karakoy', karanlikSu: 'karanlik',
    kontrol: 'kontrol', kopruGece: 'kopru', kopruTepe: 'tepe', maslak: 'plaza', mecidiyekoy: 'sisli', medusa: 'sarnic',
    mesaiSonu: 'mesai', plazaLobi: 'lobi', sahil: 'uskudar', sarnic: 'sarnic', sileYol: 'sile', sunucu: 'sunucu',
    teleferik: 'teleferik', tepe: 'eyupTepe', toplanti: 'ofis', tunel: 'tunel', umraniyeCarsi: 'mahalle', umraniyeSafak: 'mahalle', veri: 'veri', yayin: 'yayin',
    yeniPlazalar: 'plazadis', kampus: 'kampus', derleme: 'derleme', testlab: 'testlab', apron: 'apron', bagaj: 'bagaj', guvenlik: 'guvenlik',
  };
  const placeAmb = (L) => (L && (L.ses || AMB_OF[L.yer])) || 'plaza';
  function stopAmbient(fade) {
    if (!amb || !ac) { amb = null; return; }
    const t = ac.currentTime, f = fade === undefined ? 0.8 : fade, a = amb;
    for (const b of a.beds) { b.out.gain.cancelScheduledValues(t); b.out.gain.setValueAtTime(b.out.gain.value, t); b.out.gain.linearRampToValueAtTime(0, t + f); }
    setTimeout(() => { for (const b of a.beds) for (const n of b.nodes) { try { if (n.stop) n.stop(); n.disconnect(); } catch (e) { /* yok */ } } }, (f + 0.1) * 1000);
    amb = null;
    if (ambTimer) { clearInterval(ambTimer); ambTimer = null; }
  }
  function ambient(name, level) {
    if (!ctx()) return;
    if (amb && amb.name === name) { if (level !== undefined) ambBus.gain.setTargetAtTime(level, ac.currentTime, 0.4); return; }
    stopAmbient();
    const D = AMB[name];
    if (!D) return;
    if (!ambBus) { ambBus = ac.createGain(); ambBus.connect(master); }
    ambBus.gain.setTargetAtTime(level === undefined ? 1 : level, ac.currentTime, 0.3);
    amb = { name, beds: D.beds.map(([k, v]) => bed(k, v)), next: D.events.map(([, m]) => ac.currentTime + Math.random() * m) };
    ambTimer = setInterval(() => {
      if (!amb || !ac) return;
      const now = ac.currentTime;
      D.events.forEach(([k, m], i) => { if (now >= amb.next[i]) { ev(k); amb.next[i] = now + m * (0.5 + Math.random()); } });
    }, 100);
  }

  function setMuted(m) {
    muted = m;
    try { localStorage.setItem('ba-ses', m ? '0' : '1'); } catch (e) { /* yok */ }
    if (master) master.gain.value = m ? 0 : 0.9;
  }

  root.BA_AUDIO = {
    unlock: ctx, sfx, playMusic, stopMusic, setRate, setStyle, storyMusic, get style() { return style; }, WORLD_SONG, ambient, stopAmbient, WORLD_AMB, placeAmb, ambEvent: ev,
    get ambName() { return amb ? amb.name : null; },
    get muted() { return muted; }, setMuted, SONGS,
    current: () => (cur ? cur.name : null),
  };
})(window);
