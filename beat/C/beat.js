// "Beton ve Demir" — özgün, karanlık boom-bap enstrümantal (Bug Avcısı: İstanbul).
// Fa minör, 80 BPM, 16 ölçü döngü. Yalnız Web Audio düğümleriyle sentezlenir (örnek dosya yok).
// Kullanım: window.BEAT_C(ac, out, t0, bars) -> döngü uzunluğu (sn). bars 16'dan büyükse yapı tekrar eder.
(function (root) {
  'use strict';
  const BPM = 80, SPB = 60 / BPM, S16 = SPB / 4, BAR = SPB * 4, SWING = 0.17; // tek 16'lıklar %17 geç
  const mid = (m) => 440 * Math.pow(2, (m - 69) / 12);

  // deterministik rastgele (her döngüde aynı "toz")
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // 8 ölçülük dizi (bas, piyano voicing, viyolonsel çizgisi [adım, nota, uzunluk], üst ezgi [adım, nota])
  const PROG = [
    { b: 41, v: [56, 60, 63, 67], c: [[0, 53, 8], [8, 51, 8]], m: [[8, 72], [10, 68]] },            // Fm9
    { b: 37, v: [53, 56, 60, 63], c: [[0, 49, 12], [12, 48, 4]], m: [[8, 72], [11, 75], [14, 72]] }, // Dbmaj9
    { b: 34, v: [56, 60, 61, 65], c: [[0, 46, 16]], m: [[8, 68], [10, 67]] },                         // Bbm9(sus)
    { b: 42, v: [53, 58, 60, 61], c: [[0, 49, 8], [8, 46, 8]], m: [[12, 65]] },                       // Gbmaj7#11 (Napoliten gölge)
    { b: 44, v: [55, 60, 63, 65], c: [[0, 48, 16]], m: [[8, 67], [10, 68], [12, 70]] },               // Fm(add9)/Ab
    { b: 39, v: [55, 58, 62, 65], c: [[0, 46, 8], [8, 51, 8]], m: [[8, 70], [14, 67]] },              // Ebmaj9 (Eb6/9)
    { b: 37, v: [53, 56, 60, 65], c: [[0, 53, 12], [12, 56, 4]], m: [[8, 72], [10, 68], [13, 65]] },  // Dbmaj7
    { b: 36, v: [52, 58, 61, 67], c: [[0, 55, 8], [8, 52, 8]], m: [[8, 64], [12, 67]] },              // C7b9
  ];
  // bölümler: 0-3 giriş, 4-11 ana, 12-13 kırılma, 14-15 dönüş
  function section(bar) { const b = bar % 16; return b < 4 ? 'intro' : b < 12 ? 'main' : b < 14 ? 'break' : 'return'; }
  // davul desenleri (16'lık adımlar) — kendi yazdığım seyrek, ağır desen
  const KICK_A = [[0, 1], [7, 0.55], [10, 0.9]];
  const KICK_B = [[0, 1], [3, 0.5], [10, 0.85], [14, 0.6]];
  const SNARE = [[4, 1], [12, 1]];
  const GHOST = [[9, 0.18], [15, 0.14]];
  const HAT_V = [0.9, 0, 0.45, 0.25, 0.75, 0, 0.5, 0.3, 0.85, 0.2, 0.45, 0, 0.75, 0.25, 0.5, 0.35];
  const ANVIL = { 3: [[14, 1]], 7: [[15, 0.8]], 11: [[14, 0.9], [15, 0.4]], 12: [[0, 1]], 13: [[8, 0.8]], 15: [[12, 0.7]] };

  root.BEAT_C = function (ac, out, t0, bars) {
    bars = bars || 16;
    const R = rng(1903), sr = ac.sampleRate;
    const at = (bar, step) => t0 + bar * BAR + step * S16 + (step % 2 ? S16 * SWING : 0);

    // ---------- tamponlar ----------
    const noiseBuf = ac.createBuffer(1, sr * 2, sr);
    { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }
    // plak çıtırtısı + hışırtı: tam 2 ölçü, döngüyle hizalı
    const crBuf = ac.createBuffer(2, Math.round(sr * BAR * 2), sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = crBuf.getChannelData(ch); let lp = 0;
      for (let i = 0; i < d.length; i++) { lp += 0.08 * ((R() * 2 - 1) - lp); d[i] = lp * 0.5; } // yumuşak hışırtı
      const n = Math.round(BAR * 2 * 26);
      for (let k = 0; k < n; k++) {
        const p = Math.floor(R() * (d.length - 200)), a = (R() < 0.12 ? 0.9 : 0.25) * (0.4 + R() * 0.6) * (R() < 0.5 ? -1 : 1);
        const len = 6 + Math.floor(R() * 40);
        for (let j = 0; j < len; j++) d[p + j] += a * Math.exp(-j / (len * 0.25)) * (j % 2 ? -0.6 : 1);
      }
    }
    // oda yankısı: üretilmiş dürtü tepkisi, karanlık
    const irLen = Math.round(sr * 2.6), ir = ac.createBuffer(2, irLen, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch); let lp = 0;
      for (let i = 0; i < irLen; i++) { const t = i / sr; lp += (0.25 - 0.18 * Math.min(1, t / 2)) * ((R() * 2 - 1) - lp); d[i] = lp * Math.exp(-t * 2.4) * (i < sr * 0.012 ? i / (sr * 0.012) : 1); }
    }

    // ---------- veri yolu ----------
    const mLP = ac.createBiquadFilter(); mLP.type = 'lowpass'; mLP.frequency.value = 9000; mLP.Q.value = 0.5;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 8; comp.ratio.value = 3; comp.attack.value = 0.012; comp.release.value = 0.22;
    const mOut = ac.createGain(); mOut.gain.value = 0.74;
    const mHP = ac.createBiquadFilter(); mHP.type = 'highpass'; mHP.frequency.value = 28;
    mLP.connect(mHP).connect(comp).connect(mOut).connect(out);
    const sum = ac.createGain(); sum.connect(mLP);
    const verb = ac.createConvolver(); verb.buffer = ir; const verbG = ac.createGain(); verbG.gain.value = 0.5; const vHP = ac.createBiquadFilter(); vHP.type = 'highpass'; vHP.frequency.value = 220; // yankıda çamur olmasın
    verb.connect(vHP).connect(verbG).connect(sum);
    // müzik yolu (piyano/yaylı/örs) bant titremesinden geçer
    const wob = ac.createDelay(0.05); wob.delayTime.value = 0.012;
    const lfo = ac.createOscillator(), lfoG = ac.createGain(); lfo.frequency.value = 0.55; lfoG.gain.value = 0.0011;
    const lfo2 = ac.createOscillator(), lfo2G = ac.createGain(); lfo2.frequency.value = 3.1; lfo2G.gain.value = 0.00012;
    lfo.connect(lfoG).connect(wob.delayTime); lfo2.connect(lfo2G).connect(wob.delayTime);
    const endT = t0 + bars * BAR + 3;
    lfo.start(t0); lfo2.start(t0); lfo.stop(endT); lfo2.stop(endT);
    const music = ac.createGain(); music.connect(wob).connect(sum);
    const drums = ac.createGain(); drums.gain.value = 1; drums.connect(sum);
    const send = (node, amt) => { const g = ac.createGain(); g.gain.value = amt; node.connect(g).connect(verb); };
    const pan = (p, dest) => { const n = ac.createStereoPanner(); n.pan.value = p; n.connect(dest); return n; };

    function nz(t, dur, vol, type, f, q, dest, ramp) {
      const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.frequency.value = f; if (q) fl.Q.value = q;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (ramp || 0.001));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(fl).connect(g).connect(dest); s.start(t, R() * 1.5); s.stop(t + dur + 0.02);
      return fl;
    }

    // ---------- piyano ----------
    const pBus = ac.createGain(); pBus.gain.value = 1;
    const pLP = ac.createBiquadFilter(); pLP.type = 'lowpass'; pLP.frequency.value = 2400; pLP.Q.value = 0.3;
    const pHP = ac.createBiquadFilter(); pHP.type = 'highpass'; pHP.frequency.value = 110;
    pBus.connect(pHP).connect(pLP); pLP.connect(music); send(pLP, 0.35);
    const PART = [1, 0.42, 0.22, 0.12, 0.06, 0.03];
    function piano(t, m, vel, len, p) {
      const f = mid(m), dest = pan(p || 0, pBus);
      const dk = 2.6 * Math.pow(0.985, m - 48); // alçak notalar daha uzun
      for (let k = 1; k <= PART.length; k++) {
        const fk = f * k * (1 + 0.00035 * k * k);
        if (fk > 9000) break;
        for (let d = 0; d < (k === 1 ? 2 : 1); d++) {
          const o = ac.createOscillator(), g = ac.createGain();
          o.type = 'sine'; o.frequency.value = fk * (d ? 1.0011 : 1);
          const a = vel * PART[k - 1] * (d ? 0.5 : 1) * 0.19, dec = dk / (1 + (k - 1) * 0.7);
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(a, t + 0.004);
          g.gain.setTargetAtTime(a * 0.35, t + 0.005, dec * 0.12); // hızlı ilk düşüş
          g.gain.setTargetAtTime(0.0001, t + 0.15, dec * 0.45);
          g.gain.setTargetAtTime(0.0001, t + len, 0.08);           // tuş bırakılır
          o.connect(g).connect(dest); o.start(t); o.stop(t + len + 0.6);
        }
      }
      nz(t, 0.02, vel * 0.03, 'bandpass', 1800 + m * 10, 1.2, dest); // çekiç tıkı
    }

    // ---------- viyolonsel benzeri yaylı ----------
    const cBus = ac.createGain(); cBus.gain.value = 1;
    const cLP = ac.createBiquadFilter(); cLP.type = 'lowpass'; cLP.frequency.value = 900; cLP.Q.value = 0.9;
    const cBP = ac.createBiquadFilter(); cBP.type = 'peaking'; cBP.frequency.value = 320; cBP.gain.value = 4; cBP.Q.value = 1.2;
    cBus.connect(cBP).connect(cLP).connect(pan(-0.15, music)); send(cLP, 0.55);
    function cello(t, m, dur, vol) {
      const f = mid(m), g = ac.createGain(), vib = ac.createOscillator(), vibG = ac.createGain();
      vib.frequency.value = 4.8; vibG.gain.value = f * 0.004;
      vibG.gain.setValueAtTime(0, t); vibG.gain.linearRampToValueAtTime(f * 0.005, t + dur * 0.6);
      vib.connect(vibG);
      [-7, 0, 6, 12.5].forEach((c, i) => {
        const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * Math.pow(2, c / 1200) * (i === 3 ? 0.5 : 1);
        vibG.connect(o.frequency); const og = ac.createGain(); og.gain.value = i === 3 ? 0.5 : 1;
        o.connect(og).connect(g); o.start(t); o.stop(t + dur + 0.9);
      });
      vib.start(t); vib.stop(t + dur + 0.9);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * 0.6, t + 0.35);
      g.gain.linearRampToValueAtTime(vol, t + dur * 0.5); g.gain.linearRampToValueAtTime(vol * 0.8, t + dur);
      g.gain.setTargetAtTime(0.0001, t + dur, 0.22);
      g.connect(cBus);
    }
    // üstte uzak yaylı yüzeyi (pad): uzun atak, yavaş açılan filtre
    function pad(t, notes, dur, vol) {
      const g = ac.createGain(), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.4;
      lp.frequency.setValueAtTime(300, t); lp.frequency.linearRampToValueAtTime(1500, t + dur * 0.6); lp.frequency.linearRampToValueAtTime(500, t + dur);
      notes.forEach((m, j) => [-9, -3, 4, 10].forEach((c) => {
        const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mid(m) * Math.pow(2, c / 1200);
        o.connect(g); o.start(t); o.stop(t + dur + 1.5);
      }));
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.55); g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.2);
      g.connect(lp).connect(pan(0.2, music)); send(lp, 0.9);
    }

    // ---------- örs (demirci çekici) ----------
    const ANV = [1, 2.31, 3.97, 5.81, 8.17], ANA = [1, 0.6, 0.4, 0.25, 0.12];
    const aDel = ac.createDelay(1); aDel.delayTime.value = SPB * 0.75; const aFb = ac.createGain(); aFb.gain.value = 0.3;
    const aLP = ac.createBiquadFilter(); aLP.type = 'lowpass'; aLP.frequency.value = 2600;
    aDel.connect(aLP).connect(aFb).connect(aDel); const aRet = pan(0.45, music); aLP.connect(aRet);
    function anvil(t, vel) {
      const f = mid(84) * 0.98, bus = ac.createGain(); bus.gain.value = vel * 0.05;
      const dest = pan(-0.35, music); bus.connect(dest); bus.connect(aDel); send(bus, 0.6);
      ANV.forEach((r, i) => {
        const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f * r * (1 + (R() - 0.5) * 0.002);
        const dec = 1.6 / (1 + i * 0.9);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(ANA[i], t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + dec);
        o.connect(g).connect(bus); o.start(t); o.stop(t + dec + 0.05);
      });
      nz(t, 0.03, 0.8, 'highpass', 3500, 0, bus);
    }

    // ---------- davullar ----------
    function kick(t, v) {
      const o = ac.createOscillator(), g = ac.createGain(), sh = ac.createWaveShaper();
      const cv = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 127.5 - 1; cv[i] = Math.tanh(x * 1.8) / Math.tanh(1.8); } sh.curve = cv;
      o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.11);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.8, t + 0.003); g.gain.setTargetAtTime(0.0001, t + 0.04, 0.12);
      o.connect(g).connect(sh).connect(drums); o.start(t); o.stop(t + 0.7);
      nz(t, 0.012, v * 0.18, 'highpass', 2500, 0, drums);
    }
    function snare(t, v) {
      const b = pan(0.04, drums);
      nz(t, 0.19, v * 0.42, 'bandpass', 2600, 0.55, b);
      nz(t, 0.08, v * 0.2, 'highpass', 5000, 0, b);
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle';
      o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(165, t + 0.08);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.45, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      o.connect(g).connect(b); o.start(t); o.stop(t + 0.16);
      const r = ac.createGain(); r.gain.value = v * 0.07; b.connect(r).connect(verb); // biraz oda, yine de kuru
    }
    const hatBus = pan(0.22, drums);
    function hat(t, v, open) { nz(t, open ? 0.22 : 0.045, v * 0.16, 'highpass', 7200, 0, hatBus); }

    // ---------- alt bas ----------
    const subBus = ac.createGain(); subBus.gain.value = 1; subBus.connect(sum);
    const subLP = ac.createBiquadFilter(); subLP.type = 'lowpass'; subLP.frequency.value = 260; subLP.connect(subBus);
    let lastBass = null;
    function bass(t, m, dur, v) {
      const f = mid(m), o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain();
      o.type = 'sine'; o2.type = 'triangle';
      const from = lastBass ? mid(lastBass) : f;
      o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
      o2.frequency.setValueAtTime(from * 2, t); o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.06);
      lastBass = m;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.4, t + 0.012);
      g.gain.setTargetAtTime(v * 0.24, t + 0.05, 0.25); g.gain.setTargetAtTime(0.0001, t + dur - 0.03, 0.03);
      g2.gain.value = 0.12;
      o.connect(g).connect(subLP); o2.connect(g2).connect(g);
      o.start(t); o2.start(t); o.stop(t + dur + 0.2); o2.stop(t + dur + 0.2);
    }

    // ---------- doku ----------
    const cr = ac.createBufferSource(); cr.buffer = crBuf; cr.loop = true;
    const crHP = ac.createBiquadFilter(); crHP.type = 'highpass'; crHP.frequency.value = 900;
    const crG = ac.createGain(); crG.gain.value = 0.06;
    cr.connect(crHP).connect(crG).connect(sum); cr.start(t0); cr.stop(t0 + bars * BAR); // kuyrukta çalmasın: döngü sarımında iki kat olmasın

    // ---------- düzenleme ----------
    for (let bar = 0; bar < bars; bar++) {
      const sec = section(bar), P = PROG[bar % 8], b16 = bar % 16;
      const beat = sec === 'main' || sec === 'return';
      // piyano: 1'de akor, 2'nin "ve"sinde üst iki nota, ara sıra son vuruşta yinelenen tek nota
      const pv = sec === 'intro' ? 0.8 : sec === 'break' ? 0.75 : 0.9;
      P.v.forEach((m, i) => piano(at(bar, 0) + i * 0.012, m, pv * (i === 3 ? 1 : 0.8), SPB * 1.4, (i - 1.5) * 0.12));
      if (b16 !== 15 || sec !== 'return') {
        piano(at(bar, 6), P.v[2], pv * 0.55, SPB * 0.5, 0.1); piano(at(bar, 6) + 0.01, P.v[3], pv * 0.6, SPB * 0.5, 0.2);
      }
      if (sec !== 'intro' || b16 >= 2) P.m.forEach(([s, m], i) => piano(at(bar, s), m, pv * (0.62 - i * 0.06), SPB * 0.7, 0.25));
      // yaylı: girişin 3. ölçüsünden itibaren
      if (b16 >= 2) P.c.forEach(([s, m, l]) => cello(at(bar, s), m, l * S16, sec === 'break' ? 0.05 : 0.04));
      if (sec === 'break' || (sec === 'main' && b16 % 4 === 0)) pad(at(bar, 0), [P.v[1] + 12, P.v[3] + 12], BAR * (sec === 'break' ? 1 : 2), sec === 'break' ? 0.012 : 0.008);
      // örs
      (ANVIL[b16] || []).forEach(([s, v]) => anvil(at(bar, s), v));
      if (!beat) { lastBass = null; if (sec === 'break' && b16 === 12) bass(at(bar, 0), P.b, BAR * 0.9, 0.7); continue; }
      // davullar
      const kp = (bar % 2) ? KICK_B : KICK_A;
      const lastBar = b16 === 15;
      kp.forEach(([s, v]) => { if (!(lastBar && s >= 12)) kick(at(bar, s), v); });
      SNARE.forEach(([s, v]) => { if (!(lastBar && s === 12)) snare(at(bar, s), v * (0.92 + R() * 0.08)); });
      if (lastBar) { snare(at(bar, 13), 0.35); snare(at(bar, 14), 0.5); snare(at(bar, 15), 0.7); }
      else GHOST.forEach(([s, v]) => { if (R() < 0.7) snare(at(bar, s), v); });
      for (let s = 0; s < 16; s++) {
        let v = HAT_V[s]; if (!v) continue;
        if (b16 === 4 && s < 4) continue; // ana bölüme nefesli giriş
        v *= 0.8 + R() * 0.3;
        const open = s === 14 && bar % 4 === 3;
        hat(at(bar, s) + (R() - 0.5) * 0.006, v, open);
      }
      // bas: kick vuruşlarını izler, akorun kökü; 3. adımda kısa oktav sıçraması
      const hits = kp.map(([s]) => s).filter((s) => !(lastBar && s >= 12));
      hits.forEach((s, i) => {
        const next = i + 1 < hits.length ? hits[i + 1] : 16;
        const m = (s === 14 && bar % 4 === 3) ? P.b + 7 : P.b;
        bass(at(bar, s), m, (next - s) * S16, s === 0 ? 1 : 0.85);
      });
    }
    return bars * BAR;
  };
  root.BEAT_C.loopSeconds = 16 * BAR;
})(typeof window !== 'undefined' ? window : globalThis);
