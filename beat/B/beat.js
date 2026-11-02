// "Vapur Sabahı" — özgün, sözsüz, melankolik-ama-umutlu hip-hop altyapısı (Web Audio, örneksiz).
// D minör, 88 BPM, 16 ölçü: intro(4) · ana(8) · kırılma(2) · dönüş(2). Döngü dikişsiz.
// Kullanım: window.BEAT_B(ac, out, t0, bars=16, opts) -> bitiş zamanı. opts.solo / opts.mute: 'keys','pluck','strings','bass','kick','snare','hats','tex'
(function (root) {
  'use strict';
  root.BEAT_B = function (ac, out, t0, bars, opts) {
    opts = opts || {};
    bars = bars || 16;
    const BPM = 88, spb = 60 / BPM, s16 = spb / 4, BAR = spb * 4, LOOP = 16 * BAR;
    const SW = 0.17; // 16'lık swing (~%58)
    const on = (k) => (opts.solo ? opts.solo === k : !(opts.mute && opts.mute.indexOf(k) >= 0));
    // deterministik rastgele
    let seed = 0x5eed1234;
    const rnd = () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const st = (bar, step) => t0 + bar * BAR + step * s16 + (step % 2 ? SW * s16 : 0);
    const END = t0 + bars * BAR;

    // ---------- master zinciri: bant kayması (wobble) -> toz LP -> kompresör ----------
    const bus = ac.createGain(); bus.gain.value = 1;
    const wob = ac.createDelay(0.05); wob.delayTime.value = 0.012;
    const wl = ac.createOscillator(), wg = ac.createGain();
    wl.frequency.value = 24 / LOOP; wg.gain.value = 0.0011; // ~0.55 Hz, döngüye tam oturur
    wl.connect(wg).connect(wob.delayTime); wl.start(t0); wl.stop(END + 3);
    const dust = ac.createBiquadFilter(); dust.type = 'lowpass'; dust.frequency.value = 9000; dust.Q.value = 0.5;
    const hpM = ac.createBiquadFilter(); hpM.type = 'highpass'; hpM.frequency.value = 34;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16; comp.knee.value = 10; comp.ratio.value = 3; comp.attack.value = 0.012; comp.release.value = 0.22;
    const mg = ac.createGain(); mg.gain.value = 0.8;
    bus.connect(wob).connect(dust).connect(hpM).connect(comp).connect(mg).connect(out);

    // reverb (üretilmiş impuls)
    function impulse(sec, decay) {
      const n = Math.floor(ac.sampleRate * sec), b = ac.createBuffer(2, n, ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c); let lp = 0;
        for (let i = 0; i < n; i++) { lp += 0.35 * ((rnd() * 2 - 1) - lp); d[i] = lp * Math.pow(1 - i / n, decay); }
      }
      return b;
    }
    const verb = ac.createConvolver(); verb.buffer = impulse(2.6, 3.2);
    const verbIn = ac.createGain(); verbIn.gain.value = 0.5;
    const vhp = ac.createBiquadFilter(); vhp.type = 'highpass'; vhp.frequency.value = 250;
    verbIn.connect(vhp).connect(verb).connect(bus);
    // ping-pong'a yakın gecikme (noktalı 8'lik) — pluck için
    const dl = ac.createDelay(2), dfb = ac.createGain(), dlf = ac.createBiquadFilter(), dOut = ac.createGain();
    dl.delayTime.value = spb * 0.75; dfb.gain.value = 0.32; dlf.type = 'lowpass'; dlf.frequency.value = 2400; dOut.gain.value = 0.5;
    const dPan = ac.createStereoPanner(); dPan.pan.value = -0.45;
    dl.connect(dlf).connect(dfb).connect(dl); dlf.connect(dOut).connect(dPan).connect(bus); dOut.connect(verbIn);

    let nb = null;
    function noiseBuf() {
      if (nb) return nb;
      const n = ac.sampleRate * 2; nb = ac.createBuffer(1, n, ac.sampleRate);
      const d = nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = rnd() * 2 - 1; return nb;
    }
    function noise(t, dur, dest) {
      const s = ac.createBufferSource(); s.buffer = noiseBuf(); s.loop = true;
      s.connect(dest); s.start(t, rnd() * 1.5); s.stop(t + dur + 0.02); return s;
    }
    function pan(v, dest) { const p = ac.createStereoPanner(); p.pan.value = v; p.connect(dest); return p; }

    // ---------- kanallar ----------
    const keysBus = ac.createGain(); keysBus.gain.value = 0.42;
    const keysLP = ac.createBiquadFilter(); keysLP.type = 'lowpass'; keysLP.frequency.value = 2800; keysLP.Q.value = 0.4;
    const keysHP = ac.createBiquadFilter(); keysHP.type = 'highpass'; keysHP.frequency.value = 95; keysHP.Q.value = 0.5;
    keysBus.connect(keysHP).connect(keysLP).connect(bus);
    const keysSend = ac.createGain(); keysSend.gain.value = 0.32; keysLP.connect(keysSend).connect(verbIn);
    // hafif tremolo (Rhodes hissi) — döngüye tam oturan frekans
    const trem = ac.createOscillator(), tremG = ac.createGain(); trem.frequency.value = 128 / LOOP; tremG.gain.value = 0.06;
    trem.connect(tremG).connect(keysBus.gain); trem.start(t0); trem.stop(END + 3);

    const pluckBus = ac.createGain(); pluckBus.gain.value = 0.3;
    const pluckLP = ac.createBiquadFilter(); pluckLP.type = 'lowpass'; pluckLP.frequency.value = 3200;
    pluckBus.connect(pluckLP).connect(pan(0.3, bus)); pluckLP.connect(dl);
    const pSend = ac.createGain(); pSend.gain.value = 0.35; pluckLP.connect(pSend).connect(verbIn);

    const strBus = ac.createGain(); strBus.gain.value = 0.13;
    const strLP = ac.createBiquadFilter(); strLP.type = 'lowpass'; strLP.frequency.value = 1100; strLP.Q.value = 0.7;
    const strHP = ac.createBiquadFilter(); strHP.type = 'highpass'; strHP.frequency.value = 200;
    strBus.connect(strHP).connect(strLP).connect(bus);
    const sSend = ac.createGain(); sSend.gain.value = 0.6; strLP.connect(sSend).connect(verbIn);
    const sl = ac.createOscillator(), slg = ac.createGain(); sl.frequency.value = 8 / LOOP; slg.gain.value = 450;
    sl.connect(slg).connect(strLP.frequency); sl.start(t0); sl.stop(END + 3);

    const bassBus = ac.createGain(); bassBus.gain.value = 0.16;
    const sat = ac.createWaveShaper(); { const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; c[i] = Math.tanh(1.8 * x) / Math.tanh(1.8); } sat.curve = c; }
    const bassLP = ac.createBiquadFilter(); bassLP.type = 'lowpass'; bassLP.frequency.value = 320;
    bassBus.connect(sat).connect(bassLP).connect(bus);

    const drumBus = ac.createGain(); drumBus.gain.value = 0.62; drumBus.connect(bus);
    const dSend = ac.createGain(); dSend.gain.value = 0.18; dSend.connect(verbIn);

    // ---------- sesler ----------
    function rhodes(t, m, vel, dur, p) {
      const f = mtof(m) * (1 + (rnd() - 0.5) * 0.0016);
      const dest = pan(p, keysBus);
      const g = ac.createGain();
      const car = ac.createOscillator(), mod = ac.createOscillator(), mG = ac.createGain();
      car.frequency.value = f; mod.frequency.value = f * 1.0007;
      const idx = f * (0.9 + 1.3 * vel);
      mG.gain.setValueAtTime(idx, t); mG.gain.setTargetAtTime(f * 0.18, t + 0.002, 0.25);
      mod.connect(mG).connect(car.frequency);
      // tine / çan kısmi (hafif inharmonik)
      const bell = ac.createOscillator(), bG = ac.createGain();
      bell.frequency.value = f * 4.07; bG.gain.setValueAtTime(vel * 0.12, t); bG.gain.setTargetAtTime(0, t + 0.002, 0.06);
      const oct = ac.createOscillator(), oG = ac.createGain();
      oct.type = 'triangle'; oct.frequency.value = f * 2.003; oG.gain.setValueAtTime(vel * 0.1, t); oG.gain.setTargetAtTime(0, t + 0.01, 0.5);
      const tau = 0.5 + 1.4 * Math.max(0, (84 - m) / 40);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel, t + 0.004);
      g.gain.setTargetAtTime(vel * 0.25, t + 0.004, tau * 0.35);
      g.gain.setTargetAtTime(0, t + 0.004 + tau * 0.6, tau);
      g.gain.setTargetAtTime(0, t + dur, 0.09);
      car.connect(g); bell.connect(bG).connect(g); oct.connect(oG).connect(g); g.connect(dest);
      const e = t + dur + 0.7;
      [car, mod, bell, oct].forEach((o) => { o.start(t); o.stop(e); });
      // çekiç tıkı
      const hb = ac.createBiquadFilter(), hg = ac.createGain(); hb.type = 'bandpass'; hb.frequency.value = 1700; hb.Q.value = 1.2;
      hg.gain.setValueAtTime(vel * 0.05, t); hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);
      noise(t, 0.02, hb); hb.connect(hg).connect(dest);
    }
    function pluck(t, m, vel, dur) {
      // kalimba / susturulmuş gitar arası: inharmonik kısmiler, kısa
      const f = mtof(m), g = ac.createGain();
      const parts = [[1, 1, 0.55], [2.0, 0.22, 0.18], [5.43, 0.08, 0.04], [3.01, 0.06, 0.09]];
      parts.forEach(([r, a, d]) => {
        const o = ac.createOscillator(), og = ac.createGain();
        o.type = r === 1 ? 'triangle' : 'sine'; o.frequency.value = f * r * (1 + (rnd() - 0.5) * 0.002);
        og.gain.setValueAtTime(0.0001, t); og.gain.linearRampToValueAtTime(a, t + 0.003);
        og.gain.setTargetAtTime(0, t + 0.003, Math.min(d, dur * 0.6 + 0.05));
        o.connect(og).connect(g); o.start(t); o.stop(t + dur + 1.2);
      });
      g.gain.value = vel; g.gain.setTargetAtTime(0, t + dur, 0.06); g.connect(pluckBus);
      const hb = ac.createBiquadFilter(), hg = ac.createGain(); hb.type = 'highpass'; hb.frequency.value = 2500;
      hg.gain.setValueAtTime(vel * 0.05, t); hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.012);
      noise(t, 0.015, hb); hb.connect(hg).connect(pluckBus);
    }
    function strings(t, notes, dur, lvl) {
      const att = Math.min(1.6, dur * 0.45), rel = 0.9;
      notes.forEach((m, i) => {
        const p = pan((i - (notes.length - 1) / 2) * 0.5, strBus);
        [-11, -4, 3, 10].forEach((cent) => {
          const o = ac.createOscillator(), g = ac.createGain();
          o.type = 'sawtooth'; o.frequency.value = mtof(m) * Math.pow(2, cent / 1200);
          g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(lvl / 4, t + att);
          g.gain.setValueAtTime(lvl / 4, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + rel);
          o.connect(g).connect(p); o.start(t); o.stop(t + dur + rel + 0.05);
        });
      });
    }
    function bass(t, m, dur, vel) {
      const f = mtof(m), o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain(), g2 = ac.createGain();
      o.frequency.setValueAtTime(f * 0.96, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.06);
      o2.type = 'triangle'; o2.frequency.setValueAtTime(f * 2 * 0.96, t); o2.frequency.exponentialRampToValueAtTime(f * 2, t + 0.06);
      g2.gain.value = 0.12;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vel, t + 0.012);
      g.gain.setTargetAtTime(vel * 0.7, t + 0.012, 0.4);
      g.gain.setTargetAtTime(0, t + dur, 0.06);
      o.connect(g); o2.connect(g2).connect(g); g.connect(bassBus);
      o.start(t); o2.start(t); o.stop(t + dur + 0.4); o2.stop(t + dur + 0.4);
    }
    function kick(t, vel) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.11);
      g.gain.setValueAtTime(vel, t); g.gain.setTargetAtTime(0, t + 0.03, 0.12);
      o.connect(g).connect(drumBus); o.start(t); o.stop(t + 0.7);
      const hp = ac.createBiquadFilter(), cg = ac.createGain(); hp.type = 'bandpass'; hp.frequency.value = 3200; hp.Q.value = 0.8;
      cg.gain.setValueAtTime(vel * 0.25, t); cg.gain.exponentialRampToValueAtTime(0.0001, t + 0.008);
      noise(t, 0.01, hp); hp.connect(cg).connect(drumBus);
    }
    function snare(t, vel) {
      const hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), g = ac.createGain();
      hp.type = 'highpass'; hp.frequency.value = 1000; lp.type = 'lowpass'; lp.frequency.value = 5000;
      g.gain.setValueAtTime(vel * 0.7, t); g.gain.setTargetAtTime(0, t + 0.005, 0.06);
      noise(t, 0.35, hp); hp.connect(lp).connect(g); g.connect(drumBus); g.connect(dSend);
      const o = ac.createOscillator(), og = ac.createGain();
      o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(165, t + 0.08);
      og.gain.setValueAtTime(vel * 0.45, t); og.gain.setTargetAtTime(0, t + 0.004, 0.035);
      o.connect(og).connect(drumBus); o.start(t); o.stop(t + 0.3);
    }
    function hat(t, vel, open) {
      const hp = ac.createBiquadFilter(), g = ac.createGain();
      hp.type = 'highpass'; hp.frequency.value = 7200;
      g.gain.setValueAtTime(vel, t); g.gain.setTargetAtTime(0, t + 0.002, open ? 0.09 : 0.016);
      noise(t, open ? 0.5 : 0.12, hp); hp.connect(g).connect(pan(0.18, drumBus));
    }

    // ---------- armoni (özgün) ----------
    const C = {
      Dm9:   { r: 38, v: [50, 53, 57, 60, 64], s: [65, 69, 72] },
      Bbm7:  { r: 34, v: [46, 53, 57, 62],     s: [62, 65, 69] },
      Bb9:   { r: 34, v: [46, 53, 57, 60, 62], s: [62, 65, 69, 72] },
      Gm9:   { r: 31, v: [43, 53, 57, 58, 62], s: [58, 62, 65, 69] },
      A7s4:  { r: 33, v: [45, 52, 55, 62],     s: [62, 64, 67] },
      A7b9:  { r: 33, v: [45, 55, 58, 61],     s: [61, 64, 67, 70] },
      FA:    { r: 33, v: [45, 53, 57, 60, 64], s: [60, 64, 69] },
      F9:    { r: 29, v: [41, 52, 55, 57, 60], s: [64, 67, 69, 72] },
    };
    // ölçü başına [adım, akor]
    const PROG = [
      [[0, 'Dm9']], [[0, 'Bbm7']], [[0, 'Gm9']], [[0, 'A7s4'], [8, 'A7b9']],          // intro
      [[0, 'Dm9']], [[0, 'Bbm7']], [[0, 'Gm9']], [[0, 'A7s4'], [8, 'A7b9']],          // ana 1
      [[0, 'Dm9']], [[0, 'Bb9']], [[0, 'FA']], [[0, 'Gm9'], [8, 'A7b9']],             // ana 2
      [[0, 'Bb9']], [[0, 'Gm9'], [8, 'A7s4']],                                         // kırılma
      [[0, 'F9']], [[0, 'Bb9'], [12, 'A7s4']],                                         // dönüş
    ];
    const MEL = [
      null, null, [[8, 74, 4], [12, 72, 4]], [[0, 76, 6], [8, 73, 6]],
      [[4, 69, 3], [7, 72, 3], [10, 69, 2], [12, 65, 4]],
      [[2, 74, 4], [6, 72, 2], [8, 69, 4], [14, 65, 2]],
      [[4, 70, 3], [7, 69, 3], [10, 67, 2], [12, 74, 4]],
      [[0, 76, 4], [4, 74, 4], [8, 73, 3], [12, 69, 4]],
      [[2, 69, 2], [4, 72, 3], [7, 74, 3], [10, 76, 2], [12, 77, 4]],
      [[0, 74, 4], [6, 72, 2], [8, 69, 3], [11, 72, 3], [14, 74, 2]],
      [[4, 72, 3], [7, 69, 3], [10, 67, 2], [12, 65, 4]],
      [[0, 70, 4], [4, 69, 4], [8, 73, 3], [12, 76, 4]],
      [[8, 77, 8]], [[8, 74, 8]],
      [[2, 69, 2], [4, 72, 2], [6, 76, 2], [8, 79, 4], [12, 77, 4]],
      [[0, 74, 3], [3, 77, 3], [6, 81, 5], [12, 76, 4]],
    ];
    const sect = (b) => (b < 4 ? 'intro' : b < 12 ? 'main' : b < 14 ? 'break' : 'ret');

    for (let bi = 0; bi < bars; bi++) {
      const b = bi % 16, S = sect(b), segs = PROG[b];
      const segOf = (step) => { let c = segs[0]; segs.forEach((s) => { if (step >= s[0]) c = s; }); return c; };
      const segLen = (k) => ((k + 1 < segs.length ? segs[k + 1][0] : 16) - segs[k][0]);

      // --- Rhodes motifi ---
      if (on('keys')) {
        const kv = S === 'break' ? 0.75 : S === 'intro' ? 0.95 : 1;
        segs.forEach((sg, k) => {
          const v = C[sg[1]].v, t = st(bi, sg[0]), L = segLen(k);
          rhodes(t, v[0], 0.4 * kv, L * s16 * 0.95, -0.15);
          for (let i = 1; i < v.length; i++) rhodes(t + 0.014 * i + rnd() * 0.004, v[i], (0.26 + 0.03 * i) * kv, L * s16 * 0.7, -0.3 + 0.12 * i);
        });
        // tekrar eden hüzünlü küçük figür: inen üç nota
        [[6, 1, 0.3], [10, 2, 0.26], [14, 3, 0.22]].forEach(([step, back, vel]) => {
          const v = C[segOf(step)[1]].v, m = v[v.length - back] + (S === 'ret' && back === 1 ? 0 : 0);
          rhodes(st(bi, step) + (rnd() - 0.5) * 0.008, m + 12 * (m < 57 ? 1 : 0), vel * kv, s16 * 3.5, 0.2);
        });
        if (S === 'ret' || S === 'break') rhodes(st(bi, 3), C[segs[0][1]].v[C[segs[0][1]].v.length - 1] + 12, 0.16, s16 * 2, 0.35);
      }
      // --- pluck karşı-melodisi ---
      if (on('pluck') && MEL[b]) MEL[b].forEach(([step, m, len]) => pluck(st(bi, step) + rnd() * 0.006, m, S === 'intro' ? 0.6 : S === 'break' ? 0.7 : 0.95, len * s16));
      // --- yaylılar ---
      if (on('strings')) {
        const lvl = S === 'intro' ? 0.45 : S === 'main' ? 0.55 : S === 'break' ? 1.1 : 0.8;
        segs.forEach((sg, k) => strings(st(bi, sg[0]), C[sg[1]].s, segLen(k) * s16, lvl));
      }
      // --- sub bas ---
      if (on('bass') && S !== 'intro') {
        segs.forEach((sg, k) => {
          const r = C[sg[1]].r, L = segLen(k);
          if (S === 'break') { bass(st(bi, sg[0]), r, L * s16 * 0.95, 0.75); return; }
          if (L >= 16) { bass(st(bi, 0), r, s16 * 7, 0.9); bass(st(bi, 10), r, s16 * 3, 0.75); bass(st(bi, 14), r + (b % 2 ? 12 : 7), s16 * 1.6, 0.55); }
          else if (L >= 8) { bass(st(bi, sg[0]), r, s16 * (L - 1), 0.85); }
          else bass(st(bi, sg[0]), r, s16 * (L - 0.5), 0.8);
        });
      }
      // --- davullar (hafif boom-bap) ---
      const drums = S === 'main' || S === 'ret';
      if (drums) {
        const kp = (b % 2 === 0) ? [[0, 1], [7, 0.55], [10, 0.9]] : [[0, 1], [3, 0.5], [10, 0.85], [11, 0.4]];
        if (on('kick')) kp.forEach(([s, v]) => kick(st(bi, s), v * 0.95));
        if (on('snare')) {
          snare(st(bi, 4) + 0.006, 0.8); snare(st(bi, 12) + 0.008, 0.85);
          if (b % 4 === 3) snare(st(bi, 15), 0.22);
          if (b === 15) { snare(st(bi, 13), 0.18); snare(st(bi, 14), 0.25); }
          if (b % 2 === 1) snare(st(bi, 9), 0.12);
        }
        if (on('hats')) for (let s = 0; s < 16; s++) {
          if (s % 2 === 0) hat(st(bi, s), (s % 4 === 0 ? 0.36 : 0.27) * (0.8 + rnd() * 0.4), s === 14 && b % 4 === 1);
          else if (rnd() < 0.4) hat(st(bi, s), 0.13 * (0.7 + rnd() * 0.6));
        }
      } else if (b === 3 && on('hats')) {
        for (let s = 8; s < 16; s += 2) hat(st(bi, s), 0.08 + 0.03 * (s - 8));
      }
    }

    // ---------- doku: plak cızırtısı + fısıltı ----------
    if (on('tex')) {
      const dur = bars * BAR, n = Math.floor(ac.sampleRate * Math.min(dur, LOOP)), cb = ac.createBuffer(2, n, ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = cb.getChannelData(c);
        for (let i = 0; i < n; i++) d[i] = (rnd() * 2 - 1) * 0.012; // hiss
        const count = Math.floor(n / ac.sampleRate * 9);
        for (let k = 0; k < count; k++) {
          const p = Math.floor(rnd() * (n - 200)), a = Math.pow(rnd(), 3) * 0.9 * (rnd() < 0.5 ? -1 : 1);
          for (let j = 0; j < 40; j++) d[p + j] += a * Math.exp(-j / 4) * (j % 2 ? -0.6 : 1);
        }
      }
      const s = ac.createBufferSource(); s.buffer = cb; s.loop = true;
      const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 7000;
      const g = ac.createGain(); g.gain.value = 0.22;
      s.connect(hp).connect(lp).connect(g).connect(bus); s.start(t0); s.stop(END + 0.05);
    }
    return END;
  };
})(typeof window !== 'undefined' ? window : globalThis);
