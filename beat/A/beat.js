// "Yağmurlu Gece" — özgün, sözsüz boom-bap parçası (Bug Avcısı: İstanbul için).
// Tamamen Web Audio düğümleriyle sentezlenir; dış örnek/dosya yok.
// window.BEAT_A(ac, out, t0, bars) -> çalma süresi (sn). 16 ölçülük düzen döngüye girer.
(function (root) {
  'use strict';
  const BPM = 84;
  const BAR = 240 / BPM;          // 2.857 sn
  const STEP = BAR / 16;          // 16'lık
  const SWING = 0.17;             // tek 16'lıkların gecikmesi (adımın oranı)

  // --- akorlar (bu parça için yazıldı) ---
  // 1: Am9      2: Dm9/F      3: Bbmaj7(#11)      4: Esus4 -> E7(b9)
  const CHORDS = [
    [[0, [45, 52, 55, 59, 60]]],
    [[0, [41, 50, 57, 60, 64]]],
    [[0, [46, 53, 57, 62, 64]]],
    [[0, [40, 50, 57, 59, 64]], [8, [40, 50, 56, 59, 65]]],
  ];
  const ROOTS = [33, 29, 34, 28];           // A1, F1, Bb1, E1 (sub)
  const PAD = [[57, 60, 64], [57, 62, 65], [58, 62, 65], [56, 59, 62]];
  // sağ el motifi: [adım, midi, hız, süre(adım)]
  const MOTIF_A = [
    [[0, 76, 0.62, 6], [3, 72, 0.38, 3], [6, 74, 0.46, 4], [10, 71, 0.34, 6]],
    [[0, 69, 0.5, 8], [8, 72, 0.36, 3], [11, 76, 0.44, 5]],
    [[0, 76, 0.58, 6], [6, 74, 0.38, 6], [12, 69, 0.4, 4]],
    [[0, 71, 0.44, 4], [4, 69, 0.32, 4], [8, 68, 0.5, 4], [12, 65, 0.4, 4]],
  ];
  const MOTIF_B = [
    [[0, 76, 0.62, 3], [2, 79, 0.36, 4], [6, 74, 0.44, 4], [10, 72, 0.32, 3], [13, 71, 0.3, 3]],
    [[0, 69, 0.48, 6], [6, 72, 0.32, 2], [8, 76, 0.42, 3], [11, 77, 0.46, 5]],
    [[0, 76, 0.56, 4], [4, 74, 0.34, 2], [6, 69, 0.4, 6], [14, 74, 0.28, 2]],
    [[0, 71, 0.42, 6], [8, 68, 0.48, 3], [11, 71, 0.32, 2], [13, 65, 0.4, 3]],
  ];

  // deterministik rastgele: her döngü aynı
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function BEAT_A(ac, out, t0, bars) {
    bars = bars || 16;
    const R = rng(84);
    const sr = ac.sampleRate;
    const total = bars * BAR;
    const tEnd = t0 + total;

    // ---------- yardımcı tamponlar ----------
    const nb = ac.createBuffer(1, sr * 2, sr);
    { const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }

    function impulse(sec, decay) {
      const n = Math.floor(sr * sec), b = ac.createBuffer(2, n, sr);
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c); let lp = 0;
        for (let i = 0; i < n; i++) {
          const x = i / n;
          const a = 0.9 - 0.85 * x;           // zamanla koyulaşan kuyruk
          lp += a * ((R() * 2 - 1) - lp);
          d[i] = lp * Math.pow(1 - x, decay) * (i < sr * 0.012 ? i / (sr * 0.012) : 1);
        }
      }
      return b;
    }

    // ---------- master zinciri ----------
    const sum = ac.createGain(); sum.gain.value = 1;
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 26; hp.Q.value = 0.6;
    const dust = ac.createBiquadFilter(); dust.type = 'lowpass'; dust.frequency.value = 9000; dust.Q.value = 0.5;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 2.5;
    comp.attack.value = 0.012; comp.release.value = 0.22;
    const mg = ac.createGain(); mg.gain.value = 0.85;
    sum.connect(hp).connect(dust).connect(comp).connect(mg).connect(out);

    // yankı (oda + uzak salon)
    const verb = ac.createConvolver(); verb.buffer = impulse(3.2, 3.2);
    const verbIn = ac.createBiquadFilter(); verbIn.type = 'highpass'; verbIn.frequency.value = 220;
    const verbOut = ac.createGain(); verbOut.gain.value = 0.55;
    verbIn.connect(verb).connect(verbOut).connect(sum);

    // bant titremesi (wow & flutter) — klavye ve yaylılar için
    const wow = ac.createDelay(0.05); wow.delayTime.value = 0.012;
    const lfo1 = ac.createOscillator(), lfo1g = ac.createGain();
    lfo1.frequency.value = Math.max(1, Math.round(total * 0.45)) / total;  // döngüde tam devir lfo1g.gain.value = 0.0016;
    const lfo2 = ac.createOscillator(), lfo2g = ac.createGain();
    lfo2.frequency.value = 5.3; lfo2g.gain.value = 0.00012;
    lfo1.connect(lfo1g).connect(wow.delayTime); lfo2.connect(lfo2g).connect(wow.delayTime);
    lfo1.start(t0); lfo2.start(t0); lfo1.stop(tEnd + 4); lfo2.stop(tEnd + 4);
    const keysBus = ac.createGain(); keysBus.gain.value = 1.8;
    const keysTone = ac.createBiquadFilter(); keysTone.type = 'lowpass'; keysTone.frequency.value = 4500; keysTone.Q.value = 0.4;
    keysBus.connect(keysTone).connect(wow);
    wow.connect(sum);
    const keysSend = ac.createGain(); keysSend.gain.value = 0.32; wow.connect(keysSend).connect(verbIn);

    // davul otobüsü: hafif doyurma
    const drumBus = ac.createGain(); drumBus.gain.value = 0.9;
    const sat = ac.createWaveShaper();
    { const n = 1024, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(1.6 * x) / Math.tanh(1.6); } sat.curve = c; }
    const drumLP = ac.createBiquadFilter(); drumLP.type = 'lowpass'; drumLP.frequency.value = 11000;
    drumBus.connect(sat).connect(drumLP).connect(sum);
    const drumSend = ac.createGain(); drumSend.gain.value = 0.18; drumLP.connect(drumSend).connect(verbIn);

    const subBus = ac.createGain(); subBus.gain.value = 0.11;  // doyurucu küçük sinyali ~2.25x yükseltir
    const subSat = ac.createWaveShaper();
    { const n = 1024, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.tanh(2.2 * x) / Math.tanh(2.2); } subSat.curve = c; }
    const subLP = ac.createBiquadFilter(); subLP.type = 'lowpass'; subLP.frequency.value = 170; subLP.Q.value = 0.5;
    subBus.connect(subSat).connect(subLP).connect(sum);

    const padBus = ac.createGain(); padBus.gain.value = 1.5;
    padBus.connect(wow);
    const padSend = ac.createGain(); padSend.gain.value = 0.9; padBus.connect(padSend).connect(verbIn);

    // ---------- enstrümanlar ----------
    function noiseSrc(t, dur) {
      const s = ac.createBufferSource(); s.buffer = nb; s.loop = true;
      s.start(t, R() * 1.5); s.stop(t + dur + 0.05); return s;
    }

    // keçeli piyano: hafif inharmonik kısmi sesler + çekiç tıkı
    function piano(t, midi, vel, dur) {
      const f = mtof(midi);
      const ng = ac.createGain(); ng.gain.value = 1;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.min(7000, 500 + vel * 2600 + f * 1.4), t);
      lp.frequency.setTargetAtTime(400 + f * 1.1, t + 0.01, 0.7);
      lp.Q.value = 0.3;
      const pan = ac.createStereoPanner(); pan.pan.value = Math.max(-0.6, Math.min(0.6, (midi - 60) / 30));
      ng.connect(lp).connect(pan).connect(keysBus);
      const base = Math.max(0.9, Math.min(4.2, 3.6 * Math.pow(110 / f, 0.35)));
      const B = 0.00035;
      const amp = vel * 0.16;
      const stopT = t + dur + 1.2;
      for (let k = 1; k <= 7; k++) {
        const fk = f * k * Math.sqrt(1 + B * k * k);
        if (fk > 7500) break;
        const ak = amp * (k === 1 ? 1 : (k === 2 ? 0.55 : 0.5 / Math.pow(k, 1.25))) * (0.6 + 0.4 * vel);
        const voices = k <= 2 ? [-1.6, 1.4] : [0];
        for (const dc of voices) {
          const o = ac.createOscillator(), g = ac.createGain();
          o.type = 'sine'; o.frequency.value = fk; o.detune.value = dc + (R() - 0.5) * 0.8;
          const a = ak / voices.length;
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(a, t + 0.005);
          g.gain.setTargetAtTime(a * 0.35, t + 0.005, 0.09 / Math.sqrt(k));  // ilk hızlı düşüş
          g.gain.setTargetAtTime(0, t + 0.12, base / (2.2 * Math.pow(k, 0.6)));
          g.gain.setTargetAtTime(0, t + dur, 0.11);                          // tuş bırakılınca keçe
          o.connect(g).connect(ng); o.start(t); o.stop(stopT);
        }
      }
      // çekiç: kısa bant geçiren gürültü + keçe "tup"
      const s = noiseSrc(t, 0.05), bp = ac.createBiquadFilter(), hg = ac.createGain();
      bp.type = 'bandpass'; bp.frequency.value = Math.min(3200, f * 5); bp.Q.value = 1.2;
      hg.gain.setValueAtTime(vel * 0.05, t); hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      s.connect(bp).connect(hg).connect(ng);
      const th = ac.createOscillator(), tg = ac.createGain();
      th.type = 'sine'; th.frequency.setValueAtTime(f * 0.5 + 90, t); th.frequency.exponentialRampToValueAtTime(70, t + 0.05);
      tg.gain.setValueAtTime(vel * 0.05, t); tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      th.connect(tg).connect(ng); th.start(t); th.stop(t + 0.08);
    }

    function chord(t, notes, vel, dur, roll) {
      notes.forEach((m, i) => piano(t + i * roll + R() * 0.004, m, vel * (i === 0 ? 0.9 : 0.75) * (0.9 + R() * 0.2), dur - i * roll));
    }

    function kick(t, v) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.11);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.45);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.45 * v, t + 0.003);
      g.gain.setTargetAtTime(0, t + 0.05, 0.1);
      o.connect(g).connect(drumBus); o.start(t); o.stop(t + 0.8);
      const s = noiseSrc(t, 0.02), f = ac.createBiquadFilter(), cg = ac.createGain();
      f.type = 'bandpass'; f.frequency.value = 2500; f.Q.value = 0.8;
      cg.gain.setValueAtTime(0.22 * v, t); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.012);
      s.connect(f).connect(cg).connect(drumBus);
    }
    function snare(t, v) {
      const s = noiseSrc(t, 0.35), h = ac.createBiquadFilter(), l = ac.createBiquadFilter(), g = ac.createGain();
      h.type = 'highpass'; h.frequency.value = 1000; l.type = 'lowpass'; l.frequency.value = 5200;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.34 * v, t + 0.002);
      g.gain.setTargetAtTime(0, t + 0.01, 0.065);
      s.connect(h).connect(l).connect(g).connect(drumBus);
      const o = ac.createOscillator(), og = ac.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(165, t + 0.1);
      og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(0.38 * v, t + 0.002);
      og.gain.setTargetAtTime(0, t + 0.01, 0.045);
      o.connect(og).connect(drumBus); o.start(t); o.stop(t + 0.3);
      // biraz oda
      const rs = ac.createGain(); rs.gain.value = 0.5 * v; g.connect(rs).connect(verbIn);
    }
    function hat(t, v, open) {
      const s = noiseSrc(t, open ? 0.4 : 0.08), h = ac.createBiquadFilter(), b = ac.createBiquadFilter(), g = ac.createGain();
      h.type = 'highpass'; h.frequency.value = 6500; b.type = 'peaking'; b.frequency.value = 9500; b.gain.value = 5; b.Q.value = 1;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09 * v, t + 0.001);
      g.gain.setTargetAtTime(0, t + 0.004, open ? 0.09 : 0.016);
      const p = ac.createStereoPanner(); p.pan.value = 0.25;
      s.connect(h).connect(b).connect(g).connect(p).connect(drumBus);
    }
    function sub(t, dur, midi, from, v) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      if (from) { o.frequency.setValueAtTime(mtof(from), t); o.frequency.exponentialRampToValueAtTime(mtof(midi), t + 0.07); }
      else o.frequency.setValueAtTime(mtof(midi), t);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5 * v, t + 0.012);
      g.gain.setTargetAtTime(0.34 * v, t + 0.05, 0.4);
      g.gain.setTargetAtTime(0, t + dur, 0.05);
      o.connect(g).connect(subBus); o.start(t); o.stop(t + dur + 0.4);
    }
    function strings(t, dur, midis, lvl, att) {
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.7;
      lp.frequency.setValueAtTime(320, t); lp.frequency.linearRampToValueAtTime(1500, t + att);
      lp.frequency.linearRampToValueAtTime(700, t + dur + 1.2);
      const g = ac.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(lvl, t + att);
      g.gain.setValueAtTime(lvl, t + dur - 0.2); g.gain.linearRampToValueAtTime(0, t + dur + 1.2);
      lp.connect(g).connect(padBus);
      midis.forEach((m, i) => {
        [-11, -3, 4, 12].forEach((dc, j) => {
          const o = ac.createOscillator(), p = ac.createStereoPanner();
          o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = dc + (R() - 0.5) * 3;
          p.pan.value = [-0.7, -0.25, 0.25, 0.7][j];
          const vg = ac.createGain(); vg.gain.value = 0.05;
          o.connect(vg).connect(p).connect(lp); o.start(t); o.stop(t + dur + 1.3);
        });
      });
    }
    function riser(t, dur) {
      const s = noiseSrc(t, dur), f = ac.createBiquadFilter(), g = ac.createGain();
      f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(5000, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + dur); g.gain.linearRampToValueAtTime(0, t + dur + 0.02);
      s.connect(f).connect(g).connect(padBus);
    }

    // ---------- doku: plak cızırtısı + hışırtı (tüm süre) ----------
    {
      const n = Math.floor(sr * total), cb = ac.createBuffer(2, n, sr);
      for (let c = 0; c < 2; c++) {
        const d = cb.getChannelData(c);
        let i = 0;
        while (i < n) {
          i += Math.floor(sr * (0.004 + R() * 0.09));
          if (i >= n) break;
          const big = R() < 0.06;
          const a = (big ? 0.35 + R() * 0.3 : 0.04 + R() * 0.12) * (R() < 0.5 ? -1 : 1);
          const len = big ? 40 + Math.floor(R() * 60) : 4 + Math.floor(R() * 10);
          for (let k = 0; k < len && i + k < n; k++) d[i + k] += a * Math.exp(-k / (len * 0.3)) * (k % 2 ? -0.6 : 1);
        }
      }
      const cs = ac.createBufferSource(); cs.buffer = cb;
      const cf = ac.createBiquadFilter(); cf.type = 'bandpass'; cf.frequency.value = 3200; cf.Q.value = 0.5;
      const cg = ac.createGain(); cg.gain.value = 0.11;
      cs.connect(cf).connect(cg).connect(sum); cs.start(t0); cs.stop(tEnd);
      const hs = noiseSrc(t0, total - 0.05), hf = ac.createBiquadFilter(), hg = ac.createGain();
      hf.type = 'highpass'; hf.frequency.value = 3500; hg.gain.value = 0.0075;
      hs.connect(hf).connect(hg).connect(sum);
      // uzak trafik / yağmur uğultusu
      const rs = noiseSrc(t0, total - 0.05), rf = ac.createBiquadFilter(), rg = ac.createGain();
      rf.type = 'lowpass'; rf.frequency.value = 500; rg.gain.value = 0.012;
      rs.connect(rf).connect(rg).connect(sum);
    }

    // ---------- düzenleme ----------
    const swing = (s) => (s % 2 ? SWING * STEP : 0);
    const st = (tb, s) => Math.max(t0, tb + s * STEP + swing(s) + (R() - 0.5) * 0.008);
    const KICK_A = [[0, 1], [7, 0.62], [10, 0.88]];
    const KICK_B = [[0, 1], [10, 0.85], [13, 0.55]];

    for (let i = 0; i < bars; i++) {
      const b = i % 16, ci = b % 4, tb = t0 + i * BAR;
      const intro = b < 4, main = b >= 4 && b < 12, brk = b === 12 || b === 13, ret = b >= 14;
      const drums = main || ret;

      // piyano akorları
      const cv = intro ? 0.42 : brk ? 0.4 : 0.5;
      CHORDS[ci].forEach(([s, notes], k) => {
        const len = (k + 1 < CHORDS[ci].length ? CHORDS[ci][k + 1][0] : 16) - s;
        chord(st(tb, s), notes, cv, len * STEP + 0.1, 0.022);
      });
      // ana bölümde 3. vuruşta yumuşak tekrar (üst sesler)
      if ((main || ret) && ci !== 3) {
        const up = CHORDS[ci][0][1].slice(2);
        chord(st(tb, 10), up, 0.26, 6 * STEP, 0.015);
      }
      // motif: girişin ilk ölçüsü boş (nefes), sonra A; ana bölümün ikinci yarısı B
      if (b !== 0) {
        const M = (b >= 8 && b < 12) || ret ? MOTIF_B : MOTIF_A;
        const mv = brk ? 0.85 : 1;
        M[ci].forEach(([s, m, v, d]) => piano(st(tb, s), m, v * mv, d * STEP));
      }
      if (b === 13) piano(st(tb, 14), 81, 0.24, 2 * STEP);  // kırılmada yüksek, yalnız bir nota

      // sub bas
      if (drums) {
        const r = ROOTS[ci], prev = ROOTS[(ci + 3) % 4];
        sub(st(tb, 0), 6.5 * STEP, r, b === 4 || b === 14 ? null : prev, 1);
        sub(st(tb, 10), 4.6 * STEP, r, null, 0.85);
        if (ci === 3) sub(st(tb, 15), 0.9 * STEP, r + 12, null, 0.5);
      } else if (brk) {
        sub(st(tb, 0), 15 * STEP, ROOTS[ci], null, 0.75);
      } else if (b === 3) {
        sub(st(tb, 8), 7.5 * STEP, ROOTS[3], null, 0.45);
      }

      // yaylılar: ana bölümün ortasından itibaren uzaktan şişer, kırılmada tepe
      if (b >= 6 && b <= 13) {
        const lvl = b < 8 ? 0.05 : brk ? 0.11 : 0.08;
        strings(tb, BAR, PAD[ci], lvl, b === 6 || b === 12 ? 1.8 : 0.9);
      } else if (ret) {
        strings(tb, BAR, PAD[ci], 0.045, 1.2);
      }

      if (b === 3) riser(tb + BAR * 0.5, BAR * 0.5);
      if (b === 13) riser(tb + BAR * 0.75, BAR * 0.25);

      // davul
      if (drums) {
        const K = (b % 2) ? KICK_B : KICK_A;
        K.forEach(([s, v]) => kick(st(tb, s), v));
        snare(st(tb, 4) + 0.012, 1);
        const lastBar = b === 15;
        snare(st(tb, 12) + 0.012, lastBar ? 0.9 : 1);
        if (b === 7 || b === 11) snare(st(tb, 15), 0.22);
        for (let s = 0; s < 16; s++) {
          if (lastBar && s > 12) break;
          const open = s === 14 && (b === 7 || b === 11);
          if (s % 2 === 0) hat(st(tb, s), (s % 4 === 0 ? 0.75 : 0.95) * (0.85 + R() * 0.25), open);
          else if (R() < 0.42 && !(s === 15 && open)) hat(st(tb, s), 0.32 + R() * 0.2, false);
        }
      } else if (b === 3) {
        // giriş sonu: uzaktan, boğuk bir vuruş hazırlığı
        kick(st(tb, 12), 0.45);
      }
    }
    return total;
  }
  BEAT_A.BPM = BPM; BEAT_A.BAR = BAR; BEAT_A.BARS = 16;
  root.BEAT_A = BEAT_A;
})(typeof window !== 'undefined' ? window : globalThis);
