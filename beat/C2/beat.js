// "Beton ve Demir" geliştirilmiş sürümü — özgün, sözsüz boom-bap enstrümantal (Bug Avcısı: İstanbul).
// C'den türetildi: örs (demirci) sesi tamamen çıkarıldı; 32 ölçü A-B yapısı (~90 sn), sıkı alt uç
// (kick'e göre bas/pad "sidechain" kısması), sıcak tizler, oda + uzun salon yankısı, insansı davul.
// C2: karanlık/ağır, viyolonsel çizgileri + seyrek piyano vuruşları (80 BPM).
// C3: aynı armoni/motif; sıcak analog pad + boğuk Rhodes (düşük FM indeksi, güçlü alçak geçiren), daha umutlu B (82 BPM).
// Yapı (ölçü): 0-3 giriş · 4-11 A · 12-19 B (motif varyasyonu) · 20-23 kırılma (uzak vapur düdüğü) · 24-31 A dönüş.
// Kullanım: window.BEAT_C2/BEAT_C3(ac, out, t0, bars=32) -> çalma süresi (sn). Döngü dikişsiz (render kuyruğu başa sarar).
// Hata ayıklama: window.BEAT_MUTE = {drums, bass, harm, lead, tex} ile katman susturulabilir.
(function (root) {
  'use strict';
  const CFG = { name: 'BEAT_C2', variant: 'C2', bpm: 80 };
  const DARK = CFG.variant === 'C2';
  const BPM = CFG.bpm, SPB = 60 / BPM, S16 = SPB / 4, BAR = SPB * 4, SWING = 0.15, LOOP_BARS = 32;
  const mid = (m) => 440 * Math.pow(2, (m - 69) / 12);
  function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // A dizisi (C ile aynı armoni): b=bas, v=voicing, c=viyolonsel/karşı çizgi [adım, nota, uzunluk], m=motif [adım, nota]
  const PROG_A = [
    { b: 41, v: [56, 60, 63, 67], c: [[0, 53, 8], [8, 51, 8]], m: [[8, 72], [10, 68]] },            // Fm9
    { b: 37, v: [53, 56, 60, 63], c: [[0, 49, 12], [12, 48, 4]], m: [[8, 72], [11, 75], [14, 72]] }, // Dbmaj9
    { b: 34, v: [56, 60, 61, 65], c: [[0, 46, 16]], m: [[8, 68], [10, 67]] },                         // Bbm9
    { b: 42, v: [53, 58, 60, 61], c: [[0, 49, 8], [8, 46, 8]], m: [[12, 65]] },                       // Gbmaj7#11
    { b: 44, v: [55, 60, 63, 65], c: [[0, 48, 16]], m: [[8, 67], [10, 68], [12, 70]] },               // Fm(add9)/Ab
    { b: 39, v: [55, 58, 62, 65], c: [[0, 46, 8], [8, 51, 8]], m: [[8, 70], [14, 67]] },              // Eb6/9
    { b: 37, v: [53, 56, 60, 65], c: [[0, 53, 12], [12, 56, 4]], m: [[8, 72], [10, 68], [13, 65]] },  // Dbmaj7
    { b: 36, v: [52, 58, 61, 67], c: [[0, 55, 8], [8, 52, 8]], m: [[8, 64], [12, 67]] },              // C7b9
  ];
  // B dizisi: C2 karanlık (Ebm ödünç akoru), C3 umutlu (Ab majöre, G'ye yükselen bas)
  const PROG_B = DARK ? [
    { b: 37, v: [53, 56, 60, 63], c: [[0, 49, 8], [8, 48, 8]], m: [[8, 72], [10, 68], [13, 67]] },            // Dbmaj9
    { b: 39, v: [56, 58, 61, 65], c: [[0, 46, 12], [12, 44, 4]], m: [[8, 70], [11, 68], [14, 65]] },          // Eb9sus4
    { b: 34, v: [53, 56, 61, 65], c: [[0, 49, 8], [8, 53, 8]], m: [[6, 65], [8, 68], [10, 70], [12, 73]] },   // Bbm7
    { b: 41, v: [55, 56, 60, 63], c: [[0, 51, 8], [8, 48, 8]], m: [[8, 72], [14, 67]] },                      // Fm(add9)
    { b: 42, v: [53, 58, 61, 65], c: [[0, 49, 12], [12, 46, 4]], m: [[8, 73], [10, 72], [12, 70]] },          // Gbmaj7
    { b: 39, v: [54, 58, 61, 65], c: [[0, 46, 8], [8, 54, 8]], m: [[8, 70], [11, 66], [14, 65]] },            // Ebm9
    { b: 37, v: [56, 58, 63, 65], c: [[0, 53, 8], [8, 51, 8]], m: [[8, 68], [10, 70], [12, 72]] },            // Db6/9
    { b: 36, v: [52, 55, 58, 61], c: [[0, 52, 8], [8, 49, 4], [12, 48, 4]], m: [[8, 73], [10, 72], [12, 67], [14, 64]] }, // C7b9
  ] : [
    { b: 37, v: [53, 56, 60, 63], c: [[0, 49, 8], [8, 48, 8]], m: [[8, 72], [10, 75], [13, 72]] },            // Dbmaj9
    { b: 39, v: [55, 58, 63, 65], c: [[0, 46, 8], [8, 51, 8]], m: [[8, 70], [10, 72], [12, 75]] },            // Eb(add9)
    { b: 44, v: [55, 58, 60, 63], c: [[0, 48, 8], [8, 51, 8]], m: [[8, 72], [10, 75], [12, 79]] },            // Abmaj9
    { b: 41, v: [55, 56, 60, 63], c: [[0, 51, 12], [12, 48, 4]], m: [[8, 77], [11, 75], [14, 72]] },          // Fm(add9)
    { b: 37, v: [53, 56, 60, 65], c: [[0, 49, 8], [8, 53, 8]], m: [[8, 72], [10, 68], [12, 72]] },            // Dbmaj7
    { b: 43, v: [55, 58, 63, 67], c: [[0, 46, 16]], m: [[8, 70], [10, 75], [13, 79]] },                       // Eb/G
    { b: 44, v: [55, 60, 63, 67], c: [[0, 48, 8], [8, 51, 8]], m: [[8, 79], [10, 77], [12, 75], [14, 72]] },  // Abmaj7
    { b: 36, v: [52, 58, 60, 64], c: [[0, 52, 8], [8, 48, 8]], m: [[8, 72], [10, 70], [12, 67], [14, 64]] },  // C7
  ];
  function section(b) { return b < 4 ? 'intro' : b < 12 ? 'A' : b < 20 ? 'B' : b < 24 ? 'break' : 'A2'; }
  function chordAt(b) {
    const s = section(b);
    if (s === 'B') return PROG_B[b - 12];
    if (s === 'A') return PROG_A[b - 4];
    if (s === 'A2') return PROG_A[b - 24];
    return PROG_A[4 + (b % 4)]; // giriş & kırılma: Fm/Ab · Eb · Db · C7 -> A'nın Fm9'una çözülür
  }
  // davul desenleri (16'lık adım, hız) — özgün, seyrek, ağır
  const KICK_A = [[0, 1], [7, 0.55], [10, 0.9]];
  const KICK_B = [[0, 1], [3, 0.5], [10, 0.85], [14, 0.6]];
  const KICK_C = [[0, 1], [6, 0.5], [10, 0.85], [11, 0.45]];
  const KICK_D = [[0, 1], [2, 0.45], [9, 0.7], [10, 0.85]];
  const HAT_A = [0.9, 0, 0.45, 0.25, 0.75, 0, 0.5, 0.3, 0.85, 0.2, 0.45, 0, 0.75, 0.25, 0.5, 0.35];
  const HAT_B = DARK ? [0.85, 0, 0.4, 0, 0.7, 0, 0.55, 0.2, 0.8, 0, 0.4, 0.2, 0.7, 0, 0.5, 0.3]
                     : [0.9, 0.22, 0.5, 0.28, 0.75, 0.2, 0.55, 0.3, 0.85, 0.25, 0.5, 0.28, 0.75, 0.22, 0.55, 0.35];
  const GHOSTS = [[2, 0.1], [7, 0.15], [9, 0.19], [11, 0.1], [15, 0.15]];

  root[CFG.name] = function (ac, out, t0, bars) {
    bars = bars || LOOP_BARS;
    const MUTE = root.BEAT_MUTE || {};
    const R = rng(DARK ? 2911 : 3187), sr = ac.sampleRate;
    const hum = (ms) => (R() + R() - 1) * ms / 1000; // üçgen dağılımlı zaman sapması
    const at = (bar, step) => t0 + bar * BAR + step * S16 + (step % 2 ? S16 * SWING : 0);
    const loopLen = LOOP_BARS * BAR, endT = t0 + bars * BAR + 5;
    const qf = (f) => Math.max(1, Math.round(f * loopLen)) / loopLen; // LFO'lar döngüde tam tur atsın

    // ---------- tamponlar ----------
    const noiseBuf = ac.createBuffer(1, sr * 2, sr);
    { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }
    function makeIR(len, decay, c0, c1, pre) {
      const n = Math.round(sr * len), p = Math.round(sr * pre), b = ac.createBuffer(2, n + p, sr);
      for (let ch = 0; ch < 2; ch++) {
        const d = b.getChannelData(ch); let lp = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr, c = c0 + (c1 - c0) * Math.min(1, t / len);
          lp += c * ((R() * 2 - 1) - lp);
          d[p + i] = lp * Math.exp(-t * decay) * Math.min(1, i / (sr * 0.006));
        }
      }
      return b;
    }
    // dairesel (dikişsiz) tampon: uç kısmı başa çapraz geçişle katlanır
    function circular(len, gen) {
      const L = Math.round(sr * len), F = Math.round(sr * 1.5), raw = new Float32Array(L + F);
      gen(raw);
      const b = ac.createBuffer(1, L, sr), d = b.getChannelData(0);
      for (let i = 0; i < L; i++) d[i] = raw[i];
      for (let i = 0; i < F; i++) { const a = i / F; d[i] = raw[i] * Math.sqrt(a) + raw[L + i] * Math.sqrt(1 - a); }
      return b;
    }

    // ---------- veri yolu / master ----------
    const sum = ac.createGain();
    const bq = (type, f, q, g) => { const n = ac.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q != null) n.Q.value = q; if (g != null) n.gain.value = g; return n; };
    const mHP = bq('highpass', 30, 0.7), mMud = bq('peaking', 240, 0.9, -2.5), mShelf = bq('highshelf', 5200, null, DARK ? -3 : -2), mLP = bq('lowpass', 12500, 0.5);
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -15; comp.knee.value = 10; comp.ratio.value = 2.5; comp.attack.value = 0.015; comp.release.value = 0.25;
    const mOut = ac.createGain(); mOut.gain.value = 0.8;
    sum.connect(mHP).connect(mMud).connect(mShelf).connect(mLP).connect(comp).connect(mOut).connect(out);
    // kısa oda + uzun salon
    const room = ac.createConvolver(); room.buffer = makeIR(0.55, 9, 0.45, 0.2, 0.003);
    const hall = ac.createConvolver(); hall.buffer = makeIR(4.2, 1.45, 0.28, 0.05, 0.03);
    room.connect(bq('highpass', 160, 0.7)).connect(bq('lowpass', 6000, 0.5)).connect(ac.createGain()).connect(sum);
    const hallRet = ac.createGain(); hallRet.gain.value = 0.55;
    hall.connect(bq('highpass', 260, 0.7)).connect(bq('lowpass', 4200, 0.5)).connect(hallRet).connect(sum);
    const send = (node, r, h) => {
      if (r) { const g = ac.createGain(); g.gain.value = r; node.connect(g).connect(room); }
      if (h) { const g = ac.createGain(); g.gain.value = h; node.connect(g).connect(hall); }
    };
    const pan = (p, dest) => { const n = ac.createStereoPanner(); n.pan.value = Math.max(-1, Math.min(1, p)); n.connect(dest); return n; };
    const layer = (k) => { const g = ac.createGain(); g.gain.value = MUTE[k] ? 0 : 1; return g; };
    const L_DR = layer('drums'), L_BS = layer('bass'), L_HM = layer('harm'), L_LD = layer('lead'), L_TX = layer('tex');
    L_DR.connect(sum); L_BS.connect(sum); L_TX.connect(sum);
    // müzik yolu: hafif bant titremesi
    const wob = ac.createDelay(0.05); wob.delayTime.value = 0.012;
    const lfo = ac.createOscillator(), lfoG = ac.createGain(); lfo.frequency.value = qf(0.5); lfoG.gain.value = DARK ? 0.0009 : 0.0006;
    lfo.connect(lfoG).connect(wob.delayTime); lfo.start(t0); lfo.stop(endT);
    const music = ac.createGain(); music.connect(wob).connect(sum);
    L_HM.connect(music); L_LD.connect(music);
    const padDuck = ac.createGain(); padDuck.connect(L_HM);
    const subDuck = ac.createGain(); subDuck.connect(L_BS);
    const kickTimes = [];

    function nz(t, dur, vol, type, f, q, dest, ramp) {
      const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.frequency.value = f; if (q) fl.Q.value = q;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (ramp || 0.001));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(fl).connect(g).connect(dest); s.start(t, R() * 1.5); s.stop(t + dur + 0.02);
      fl.env = g; return fl;
    }

    // ---------- piyano (yalnız C2, seyrek vuruşlar; az üst kısmi) ----------
    const pBus = ac.createGain();
    const pLP = bq('lowpass', 1900, 0.3);
    pBus.connect(bq('highpass', 120, 0.7)).connect(pLP).connect(L_HM); send(pLP, 0.25, 0.4);
    const PART = [1, 0.38, 0.16, 0.07, 0.03];
    function piano(t, m, vel, len, p) { t = Math.max(t0, t);
      const f = mid(m), dest = pan(p || 0, pBus), dk = 2.4 * Math.pow(0.985, m - 48);
      for (let k = 1; k <= PART.length; k++) {
        const fk = f * k * (1 + 0.00035 * k * k); if (fk > 6000) break;
        for (let d = 0; d < (k === 1 ? 2 : 1); d++) {
          const o = ac.createOscillator(), g = ac.createGain();
          o.frequency.value = fk * (d ? 1.0012 : 1);
          const a = vel * PART[k - 1] * (d ? 0.5 : 1) * 0.22, dec = dk / (1 + (k - 1) * 0.8);
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(a, t + 0.005);
          g.gain.setTargetAtTime(a * 0.35, t + 0.006, dec * 0.12);
          g.gain.setTargetAtTime(0.0001, t + 0.15, dec * 0.45);
          g.gain.setTargetAtTime(0.0001, t + len, 0.1);
          o.connect(g).connect(dest); o.start(t); o.stop(t + len + 0.7);
        }
      }
      nz(t, 0.018, vel * 0.02, 'bandpass', 1400 + m * 6, 1.2, dest);
    }

    // ---------- viyolonsel (C2): iki "çalıcı", gövde rezonansları, yay sürtünmesi, gecikmeli vibrato ----------
    function stringBus(lpF, p, dest, r, h) {
      const bus = ac.createGain();
      const lp = bq('lowpass', lpF, 0.6);
      bus.connect(bq('highpass', 55, 0.7)).connect(bq('peaking', 260, 1.1, 4)).connect(bq('peaking', 720, 1.4, 2.5))
         .connect(bq('peaking', 1600, 1, -4)).connect(lp).connect(pan(p, dest));
      send(lp, r, h);
      return bus;
    }
    const celloLo = stringBus(1500, -0.12, L_HM, 0.18, 0.45);
    const celloHi = stringBus(1900, 0.1, L_LD, 0.2, 0.6);
    function cello(bus, t, m, dur, vol) {
      const f = mid(m), g = ac.createGain();
      [-1, 1].forEach((side, pl) => {
        const vib = ac.createOscillator(), vibG = ac.createGain(), pn = ac.createStereoPanner();
        pn.pan.value = side * 0.3; pn.connect(g);
        vib.frequency.value = 4.7 + pl * 0.6 + R() * 0.2;
        vibG.gain.setValueAtTime(0, t); vibG.gain.setValueAtTime(0, t + 0.25); vibG.gain.linearRampToValueAtTime(f * 0.0055, t + Math.max(0.5, dur * 0.6));
        vib.connect(vibG);
        [0, 5].forEach((c, k) => {
          const o = ac.createOscillator(); o.type = 'sawtooth';
          const det = side * (3 + R() * 2) + c * (k ? side : 0);
          o.frequency.setValueAtTime(f * Math.pow(2, (det - 14) / 1200), t); // hafif aşağıdan giriş
          o.frequency.linearRampToValueAtTime(f * Math.pow(2, det / 1200), t + 0.09);
          vibG.connect(o.frequency); const og = ac.createGain(); og.gain.value = k ? 0.6 : 1;
          o.connect(og).connect(pn); o.start(t); o.stop(t + dur + 1);
        });
        vib.start(t); vib.stop(t + dur + 1);
      });
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * 0.55, t + 0.2);
      g.gain.linearRampToValueAtTime(vol, t + dur * 0.45); g.gain.linearRampToValueAtTime(vol * 0.78, t + dur);
      g.gain.setTargetAtTime(0.0001, t + dur, 0.24);
      g.connect(bus);
      // yay sürtünmesi
      const bow = nz(t, Math.min(dur, 0.6), vol * 0.22, 'bandpass', 2300, 0.8, bus, 0.12);
      bow.frequency.value = 1800 + m * 8;
    }
    // karanlık yaylı yüzey (C2)
    function pad(t, notes, dur, vol) {
      const g = ac.createGain(), lp = bq('lowpass', 300, 0.4);
      lp.frequency.setValueAtTime(300, t); lp.frequency.linearRampToValueAtTime(1300, t + dur * 0.6); lp.frequency.linearRampToValueAtTime(450, t + dur);
      notes.forEach((m) => [-9, -3, 4, 10].forEach((c, k) => {
        const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mid(m) * Math.pow(2, c / 1200);
        o.connect(pan(k % 2 ? 0.6 : -0.6, g)); o.start(t); o.stop(t + dur + 1.6);
      }));
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.5); g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.4);
      g.connect(lp).connect(padDuck); send(lp, 0, 0.9);
    }

    // ---------- C3: sıcak analog pad ----------
    function apad(t, notes, dur, vol, open) {
      const g = ac.createGain(), lp = bq('lowpass', 500, 0.7);
      lp.frequency.setValueAtTime(450, t); lp.frequency.linearRampToValueAtTime(open, t + Math.min(dur * 0.5, 2.5)); lp.frequency.linearRampToValueAtTime(open * 0.55, t + dur + 0.8);
      notes.forEach((m, j) => [-7, 0, 6].forEach((c, k) => {
        const o = ac.createOscillator(); o.type = 'sawtooth';
        o.frequency.value = mid(m) * Math.pow(2, (c + (R() - 0.5) * 2) / 1200);
        o.connect(pan([-0.6, (j % 2 ? 0.15 : -0.15), 0.6][k], g)); o.start(t); o.stop(t + dur + 1.4);
      }));
      const atk = Math.min(1.0, dur * 0.3);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + atk);
      g.gain.setValueAtTime(vol, t + dur); g.gain.setTargetAtTime(0.0001, t + dur, 0.35);
      g.connect(lp).connect(bq('lowshelf', 300, null, -2)).connect(padDuck); send(lp, 0.08, 0.5);
    }
    // ---------- C3: boğuk Rhodes (FM oran 1, düşük indeks, güçlü alçak geçiren; çan yok) ----------
    const rBus = ac.createGain(), rLP = bq('lowpass', 1500, 0.5), trem = ac.createStereoPanner();
    const tLfo = ac.createOscillator(), tG = ac.createGain(); tLfo.frequency.value = qf(3.4); tG.gain.value = 0.28;
    tLfo.connect(tG).connect(trem.pan); tLfo.start(t0); tLfo.stop(endT);
    rBus.connect(bq('highpass', 110, 0.7)).connect(bq('peaking', 350, 1, 1.5)).connect(rLP).connect(trem).connect(L_HM);
    send(rLP, 0.2, 0.38);
    const rLead = ac.createGain(); rLead.gain.value = 1.6; const rLeadLP = bq('lowpass', 1700, 0.5);
    rLead.connect(bq('highpass', 160, 0.7)).connect(rLeadLP).connect(pan(0.18, L_LD)); send(rLeadLP, 0.22, 0.5);
    function rhodes(bus, t, m, vel, len, p) { t = Math.max(t0, t);
      const f = mid(m), dest = pan(p || 0, bus), env = ac.createGain();
      const car = ac.createOscillator(), mod = ac.createOscillator(), mG = ac.createGain(), car2 = ac.createOscillator(), c2g = ac.createGain();
      car.frequency.value = f; mod.frequency.value = f; car2.frequency.value = f * 1.0016; c2g.gain.value = 0.35;
      const I = 0.55 + vel * 0.5; // düşük indeks
      mG.gain.setValueAtTime(I * f, t); mG.gain.setTargetAtTime(0.12 * f, t + 0.005, 0.18);
      mod.connect(mG).connect(car.frequency);
      car.connect(env); car2.connect(c2g).connect(env); env.connect(dest);
      const a = vel * 0.17, dk = 1.6 * Math.pow(0.985, m - 52);
      env.gain.setValueAtTime(0.0001, t); env.gain.linearRampToValueAtTime(a, t + 0.006);
      env.gain.setTargetAtTime(a * 0.5, t + 0.008, 0.22); env.gain.setTargetAtTime(0.0001, t + 0.3, dk);
      env.gain.setTargetAtTime(0.0001, t + len, 0.11);
      [car, mod, car2].forEach((o) => { o.start(t); o.stop(t + len + 0.8); });
      nz(t, 0.02, vel * 0.012, 'lowpass', 500, 0.7, dest); // tuş tıkı (boğuk)
    }
    // C3 B bölümü yumuşak karşı çizgi (üçgen, alçak geçiren)
    const lineBus = ac.createGain(), lineLP = bq('lowpass', 800, 0.7);
    lineBus.connect(lineLP).connect(pan(-0.2, L_LD)); send(lineLP, 0.15, 0.5);
    function line(t, m, dur, vol) {
      const g = ac.createGain();
      [0, 6].forEach((c) => { const o = ac.createOscillator(); o.type = 'triangle'; o.frequency.value = mid(m) * Math.pow(2, c / 1200); o.connect(g); o.start(t); o.stop(t + dur + 1); });
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.25); g.gain.setValueAtTime(vol, t + dur * 0.8); g.gain.setTargetAtTime(0.0001, t + dur, 0.2);
      g.connect(lineBus);
    }

    // ---------- davullar ----------
    const kBus = ac.createGain(); kBus.connect(L_DR); send(kBus, 0.05, 0);
    const shCurve = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 127.5 - 1; shCurve[i] = Math.tanh(x * 1.6) / Math.tanh(1.6); }
    function kick(t, v) { t = Math.max(t0, t);
      kickTimes.push(t);
      const o = ac.createOscillator(), g = ac.createGain(), sh = ac.createWaveShaper(); sh.curve = shCurve;
      o.frequency.setValueAtTime(108, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.075); o.frequency.exponentialRampToValueAtTime(46, t + 0.3);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.8, t + 0.003); g.gain.setTargetAtTime(0.0001, t + 0.035, 0.085);
      o.connect(g).connect(sh).connect(kBus); o.start(t); o.stop(t + 0.6);
      nz(t, 0.012, v * 0.1, 'bandpass', 1500, 0.9, kBus);
    }
    const snBus = ac.createGain(), snLP = bq('lowpass', 7500, 0.5);
    snBus.connect(snLP).connect(pan(0.04, L_DR)); send(snLP, 0.22, 0.07);
    function snare(t, v) { t = Math.max(t0, t);
      const b = pan((R() - 0.5) * 0.06, snBus);
      nz(t, 0.08 + v * 0.12, v * 0.4, 'bandpass', 1900 + R() * 200, 0.6, b);
      nz(t, 0.06, v * 0.11, 'highpass', 4200, 0, b);
      const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle';
      o.frequency.setValueAtTime(192, t); o.frequency.exponentialRampToValueAtTime(162, t + 0.08);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.42, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      o.connect(g).connect(b); o.start(t); o.stop(t + 0.16);
    }
    function tom(t, v, f0) { t = Math.max(t0, t);
      const o = ac.createOscillator(), g = ac.createGain(), b = pan(f0 > 120 ? -0.25 : 0.2, snBus);
      o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.68, t + 0.25);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.55, t + 0.003); g.gain.setTargetAtTime(0.0001, t + 0.02, 0.1);
      o.connect(g).connect(b); o.start(t); o.stop(t + 0.5);
      nz(t, 0.05, v * 0.1, 'lowpass', 1200, 0.7, b);
    }
    const hatBus = ac.createGain();
    hatBus.connect(bq('highshelf', 9000, null, -4)).connect(pan(0.24, L_DR)); send(hatBus, 0.12, 0);
    function hat(t, v, open) { t = Math.max(t0, t); nz(t, open ? 0.24 : 0.04, v * 0.14, 'bandpass', 8200, 0.9, hatBus); }
    function riser(t, dur, vol) {
      const fl = nz(t, dur + 0.05, vol, 'bandpass', 300, 1.4, L_DR, dur);
      fl.frequency.setValueAtTime(300, t); fl.frequency.exponentialRampToValueAtTime(3200, t + dur);
      send(fl.env, 0, 0.3);
    }

    // ---------- bas ----------
    const subLP = bq('lowpass', 210, 0.6);
    subLP.connect(bq('highpass', 34, 0.7)).connect(subDuck);
    let lastBass = null;
    function bass(t, m, dur, v) {
      const f = mid(m), o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain();
      o2.type = 'triangle';
      const from = lastBass ? mid(lastBass) : f;
      o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05);
      o2.frequency.setValueAtTime(from * 2, t); o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.05);
      lastBass = m;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.28, t + 0.015);
      g.gain.setTargetAtTime(v * 0.17, t + 0.05, 0.3); g.gain.setTargetAtTime(0.0001, t + Math.max(0.05, dur - 0.04), 0.03);
      g2.gain.value = DARK ? 0.11 : 0.14;
      o.connect(g).connect(subLP); o2.connect(g2).connect(g);
      o.start(t); o2.start(t); o.stop(t + dur + 0.25); o2.stop(t + dur + 0.25);
    }

    // ---------- İstanbul gecesi dokusu ----------
    // uzak trafik uğultusu: dairesel kahverengi gürültü, yavaş "geçen araba" kabarmaları (çok kısık)
    const traffic = circular(loopLen, (raw) => {
      let b = 0; const L = raw.length, ph1 = R() * 6.28, ph2 = R() * 6.28, cars = [];
      for (let k = 0; k < 9; k++) cars.push([R() * loopLen, 2 + R() * 3, 0.4 + R() * 0.6]);
      for (let i = 0; i < L; i++) {
        b = 0.996 * b + 0.06 * (R() * 2 - 1);
        const ts = (i / sr) % loopLen;
        let e = 0.6 + 0.2 * Math.sin(6.2832 * 3 * ts / loopLen + ph1) + 0.12 * Math.sin(6.2832 * 7 * ts / loopLen + ph2);
        for (const [c, w, a] of cars) { let dd = Math.abs(ts - c); dd = Math.min(dd, loopLen - dd); e += a * Math.exp(-(dd * dd) / (w * w)); }
        raw[i] = b * e * 0.25;
      }
    });
    const trS = ac.createBufferSource(); trS.buffer = traffic; trS.loop = true;
    const trG = ac.createGain(); trG.gain.value = 0.035;
    trS.connect(bq('lowpass', 420, 0.6)).connect(bq('highpass', 70, 0.7)).connect(trG).connect(pan(-0.3, L_TX));
    send(trG, 0, 0.25);
    trS.start(t0); trS.stop(t0 + bars * BAR);
    // çok hafif bant hışırtısı (çıtırtı yok — kullanıcı çıtırtıyı sevmedi)
    const hiss = ac.createBufferSource(); hiss.buffer = noiseBuf; hiss.loop = true;
    const hG = ac.createGain(); hG.gain.value = 0.0035;
    hiss.connect(bq('bandpass', 3500, 0.5)).connect(hG).connect(L_TX); hiss.start(t0); hiss.stop(t0 + bars * BAR);
    // uzak vapur düdüğü (bir kez, kırılmada): derin iki ton, binalardan dönen eko, çoğu salon yankısı
    function ferryHorn(t) {
      const f = mid(48), g = ac.createGain(), lp = bq('lowpass', 600, 0.8);
      [[1, 1, 'sawtooth'], [1.0045, 0.8, 'sawtooth'], [0.5, 0.5, 'sine']].forEach(([r, a, ty]) => {
        const o = ac.createOscillator(), og = ac.createGain(); o.type = ty;
        o.frequency.setValueAtTime(f * r * 0.97, t); o.frequency.linearRampToValueAtTime(f * r, t + 0.35);
        og.gain.value = a; o.connect(og).connect(g); o.start(t); o.stop(t + 4.5);
      });
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.03, t + 0.4); g.gain.setValueAtTime(0.03, t + 2.6);
      g.gain.setTargetAtTime(0.0001, t + 2.6, 0.35);
      const dly = ac.createDelay(1); dly.delayTime.value = 0.47; const fb = ac.createGain(); fb.gain.value = 0.28; const dLP = bq('lowpass', 450, 0.6);
      dly.connect(dLP).connect(fb).connect(dly);
      const dry = ac.createGain(); dry.gain.value = 0.35;
      g.connect(lp); lp.connect(dry).connect(pan(-0.4, L_TX)); lp.connect(dly); dLP.connect(pan(0.35, L_TX));
      send(lp, 0, 1.3);
    }

    // ---------- düzenleme ----------
    for (let bar = 0; bar < bars; bar++) {
      const b = bar % LOOP_BARS, sec = section(b), P = chordAt(b);
      const isB = sec === 'B', isA = sec === 'A' || sec === 'A2';
      const fill = b === 11 || b === 19 || b === 23 || b === 31;
      // --- armoni / ezgi ---
      if (DARK) {
        // piyano: yalnız seyrek akor vuruşları
        const pv = sec === 'intro' ? 0.5 : sec === 'break' ? 0.42 : 0.55;
        if (sec !== 'break' || b === 20 || b === 22) P.v.forEach((m, i) => piano(at(bar, 0) + i * 0.014 + hum(3), m, pv * (i === 3 ? 1 : 0.8), SPB * 0.9, (i - 1.5) * 0.18));
        if ((isB && b % 2 === 1) || (isA && b % 4 === 3)) { piano(at(bar, 10) + hum(4), P.v[2], pv * 0.45, SPB * 0.45, 0.15); piano(at(bar, 10) + 0.012, P.v[3], pv * 0.5, SPB * 0.45, 0.28); }
        // alçak viyolonsel
        if (b >= 1) P.c.forEach(([s, m, l]) => cello(celloLo, at(bar, s), m, l * S16, sec === 'break' ? 0.07 : 0.06));
        // üst viyolonsel motifi (legato): A'da bir oktav aşağı, B'de varyasyon, dönüşte asıl oktavında
        if (isA || isB || (sec === 'intro' && b >= 2)) {
          const sh = sec === 'A2' ? 0 : -12, vol = sec === 'A2' ? 0.085 : sec === 'intro' ? 0.07 : 0.1;
          P.m.forEach(([s, m], i) => { const nx = i + 1 < P.m.length ? P.m[i + 1][0] : 17; cello(celloHi, at(bar, s), m + sh, (nx - s) * S16, vol); });
        }
        if (sec === 'break') pad(at(bar, 0), [P.v[1] + 12, P.v[3] + 12], BAR, 0.016);
        else if ((isA && (b - 4) % 4 === 0) || (isB && b % 2 === 0)) pad(at(bar, 0), [P.v[1] + 12, P.v[3] + 12], BAR * (isB ? 2 : 4), isB ? 0.014 : 0.012);
      } else {
        // analog pad her ölçüde (legato), B'de daha açık filtre ve üst oktav
        const open = isB ? 2300 : sec === 'A2' ? 1700 : sec === 'break' ? 1100 : 1400;
        apad(Math.max(t0, at(bar, 0) - 0.04), P.v, BAR + 0.05, sec === 'intro' ? 0.017 : 0.02, open);
        if (isB) apad(at(bar, 0), [P.v[3] + 12], BAR, 0.009, 2000);
        // Rhodes comping
        const rv = sec === 'intro' ? 0.5 : sec === 'break' ? 0.45 : 0.6;
        P.v.forEach((m, i) => rhodes(rBus, at(bar, 0) + i * 0.016 + hum(3), m, rv * (0.75 + R() * 0.2), SPB * 1.3, (i - 1.5) * 0.2));
        if (sec !== 'intro' && !(sec === 'break' && b < 22)) { rhodes(rBus, at(bar, 6) + hum(5), P.v[2], rv * 0.5, SPB * 0.5, 0.1); rhodes(rBus, at(bar, 6) + 0.01, P.v[3], rv * 0.55, SPB * 0.5, 0.25); }
        // motif
        if (sec !== 'intro' || b >= 2) {
          const lv = sec === 'break' ? 0.45 : isB ? 0.72 : 0.62;
          P.m.forEach(([s, m], i) => rhodes(rLead, at(bar, s) + hum(6), m, lv * (1 - i * 0.07) * (0.9 + R() * 0.15), SPB * 0.8, 0));
        }
        if (isB || sec === 'A2') P.c.forEach(([s, m, l]) => line(at(bar, s), m, l * S16, isB ? 0.05 : 0.035));
      }
      if (b === 20) ferryHorn(at(bar, 0) + 0.6);

      // --- davullar ---
      const drumsOn = isA || isB || (sec === 'break' && b >= 22);
      if (!drumsOn) {
        lastBass = null;
        if (b === 20 || b === 21) bass(at(bar, 0), P.b, BAR * 0.95, 0.55);
        if (b === 3) riser(at(bar, 8), SPB * 2, 0.025);
        continue;
      }
      let kp = isB ? ((bar % 2) ? KICK_D : KICK_C) : ((bar % 2) ? KICK_B : KICK_A);
      if (b === 22) kp = [[0, 0.8], [10, 0.6]];
      if (b === 23) kp = [[0, 0.9], [8, 0.7]];
      const cut = (b === 11 || b === 31) ? 12 : b === 19 ? 8 : 16;
      kp = kp.filter(([s]) => s < cut);
      if (!fill && b !== 22 && R() < 0.18) kp = kp.concat([[15, 0.35]]);
      kp.forEach(([s, v]) => kick(at(bar, s) + hum(3), v * (0.92 + R() * 0.08)));
      // trampet: biraz geride (laid-back)
      const lb = 0.007;
      if (b === 23) {
        snare(at(bar, 4) + lb, 0.6);
        for (let s = 8; s < 16; s++) snare(at(bar, s) + hum(4), 0.12 + (s - 8) * 0.075);
        riser(at(bar, 8), SPB * 2, 0.03);
      } else if (b !== 22) {
        snare(at(bar, 4) + lb + hum(5), 0.9 + R() * 0.1);
        if (cut > 12) snare(at(bar, 12) + lb + hum(5), 0.88 + R() * 0.12);
        if (!fill) GHOSTS.forEach(([s, v]) => { if (R() < 0.45) snare(at(bar, s) + hum(6), v * (0.7 + R() * 0.6)); });
      } else snare(at(bar, 12) + lb, 0.5); // kırılma: tek, yumuşak
      if (b === 11) { snare(at(bar, 12) + lb, 0.5); tom(at(bar, 13), 0.5, 150); tom(at(bar, 14) + hum(4), 0.6, 118); tom(at(bar, 15) + hum(4), 0.7, 92); snare(at(bar, 15) + 0.01, 0.35); }
      if (b === 31) { snare(at(bar, 13), 0.3); tom(at(bar, 14), 0.55, 120); snare(at(bar, 15), 0.6); }
      if (b === 19) riser(at(bar, 8), SPB * 2, 0.025);
      // hi-hat
      const HV = isB ? HAT_B : HAT_A;
      for (let s = 0; s < 16; s++) {
        let v = HV[s]; if (!v) continue;
        if (b === 22 && s % 2) continue;
        if (b === 22) v *= 0.55;
        if (b === 23 || (b === 19 && s >= 8)) continue;
        if ((b === 4 || b === 24) && s < 4) continue;
        v *= 0.78 + R() * 0.32;
        const open = (s === 14 && bar % 4 === 3 && !fill) || (DARK && isB && s === 6 && b % 4 === 1);
        hat(at(bar, s) + hum(6), v, open);
      }
      // bas: kick'leri izler (akor kökü), ara sıra beşli sıçraması
      const hits = kp.map(([s]) => s).filter((s) => s < 15 || kp.length === 1);
      hits.forEach((s, i) => {
        const next = i + 1 < hits.length ? hits[i + 1] : cut;
        const m = (s === 14 && bar % 4 === 3) ? P.b + 7 : P.b;
        bass(at(bar, s), m, Math.max(1, next - s) * S16, s === 0 ? 1 : 0.85);
      });
    }

    // kick'e göre kısma (gain otomasyonu ile sidechain benzeri)
    kickTimes.sort((a, b) => a - b);
    [[subDuck.gain, 0.4, 0.07], [padDuck.gain, 0.62, 0.12]].forEach(([p, d, rel]) => {
      p.setValueAtTime(1, t0);
      kickTimes.forEach((t) => { p.setTargetAtTime(d, t, 0.006); p.setTargetAtTime(1, t + 0.06, rel); });
    });
    return bars * BAR;
  };
  root[CFG.name].loopSeconds = LOOP_BARS * BAR;
})(typeof window !== 'undefined' ? window : globalThis);
