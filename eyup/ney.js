// Eyüp — Uşşak ney taksimi + Sofyan usulünde ağır bölüm, dügâh demi üzerinde.
// Yalnızca Web Audio düğümleri. window.EYUP_NEY(ac, out, t0) -> parçanın döngü süresi (saniye).
// Döngü: bir sonraki çağrı t0 + dönen süreye kurulursa dem (drone) 0.5 sn çapraz geçişle kesintisiz sürer.
(function () {
  'use strict';

  // Uşşak makamı, dügâh = D4 (bolahenk ney akordu). Değerler dügâh'a göre sent.
  // segâh: Arel-Ezgi kuramında 1 koma pest si (dügâh'tan 180 sent); icrada Uşşak segâhı daha da pesttir,
  // burada 160 sent (si bemol ile si naturel arası). Diğerleri Pisagorcu: çargâh 294, neva 498, hüseyni 702,
  // acem 792 (hüseyni + bakiye 90), gerdaniye 996, muhayyer 1200, tiz segâh 1360, rast -204.
  const CENTS = {
    yeg: -702, rast: -204, dug: 0, seg: 160, cg: 294, nev: 498, hus: 702,
    acem: 792, ger: 996, muh: 1200, tseg: 1360,
  };
  const DUG = 293.66;
  const hz = (c) => DUG * Math.pow(2, c / 1200);
  const cents = (n) => (typeof n === 'number' ? n : CENTS[n]);

  window.EYUP_NEY = function (ac, out, t0) {
    if (t0 == null) t0 = ac.currentTime + 0.05;
    const sr = ac.sampleRate;
    let seed = 1234567;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    // ---------- miks: kuru + taş avlu yankısı ----------
    const master = ac.createGain(); master.gain.value = 0.85; master.connect(out);
    const dry = ac.createGain(); dry.gain.value = 0.78; dry.connect(master);
    const rev = ac.createConvolver(); const wet = ac.createGain(); wet.gain.value = 0.42;
    rev.connect(wet); wet.connect(master);
    {
      const L = Math.floor(sr * 4.2), ir = ac.createBuffer(2, L, sr), pre = Math.floor(sr * 0.025);
      for (let ch = 0; ch < 2; ch++) {
        const d = ir.getChannelData(ch); let lp = 0;
        for (let i = pre; i < L; i++) {
          const k = (i - pre) / (L - pre);
          const a = 0.55 - 0.45 * k;                       // kuyruk ilerledikçe koyulaşır
          lp += ((rnd() * 2 - 1) - lp) * a;
          d[i] = lp * Math.exp(-(i - pre) / (sr * 0.95)) * (1 - k);
        }
      }
      rev.buffer = ir;
    }
    const bus = (pan) => {
      const p = ac.createStereoPanner(); p.pan.value = pan;
      p.connect(dry); p.connect(rev); return p;
    };
    const neyBus = bus(0.06), demBus = bus(-0.04), drumBus = bus(-0.18);

    const noiseBuf = ac.createBuffer(1, sr * 2, sr);
    { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; }
    const noiseSrc = (t, end) => {
      const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      s.start(t, rnd() * 1.5); s.stop(end); return s;
    };

    // Ney tınısı: güçlü temel, zayıf ve hızla düşen üst kısmi sesler (kamış borunun yumuşak sesi)
    const neyWave = ac.createPeriodicWave(
      new Float32Array([0, 0, 0, 0, 0, 0, 0, 0, 0]),
      new Float32Array([0, 1, 0.38, 0.17, 0.08, 0.05, 0.025, 0.012, 0.006]));

    // ---------- NEY: bir nefeslik cümle (legato; notalar arası kayma tek osilatörde) ----------
    // notes: [ad|sent, süre, {sc: alttan kayış sent, gr: çarpma notası, ob: üfleme şiddeti, v: titreşim sent, lv: seviye}]
    function neyPhrase(t, notes, vol) {
      const total = notes.reduce((a, n) => a + n[1], 0);
      const end = t + total, rel = 0.45;
      const o = ac.createOscillator(); o.setPeriodicWave(neyWave);
      const oct = ac.createOscillator(); oct.type = 'sine';          // aşırı üflemede öne çıkan oktav kısmi sesi
      const octG = ac.createGain(); octG.gain.value = 0.04;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.4;
      const amp = ac.createGain(); amp.gain.value = 0;
      // nefes: perdeye ayarlı dar bant gürültü (borunun rezonansı) + geniş hışırtı
      const nb = ac.createBiquadFilter(); nb.type = 'bandpass'; nb.Q.value = 9;
      const nbG = ac.createGain(); nbG.gain.value = 0.55;
      const hiss = ac.createBiquadFilter(); hiss.type = 'bandpass'; hiss.Q.value = 0.7;
      const hissG = ac.createGain(); hissG.gain.value = 0.05;
      const ns = noiseSrc(t, end + rel + 0.1);
      ns.connect(nb); nb.connect(nbG); nbG.connect(amp);
      ns.connect(hiss); hiss.connect(hissG); hissG.connect(amp);
      o.connect(lp); oct.connect(octG); octG.connect(lp); lp.connect(amp); amp.connect(neyBus);
      // geç başlayan titreşim (perde + hafif genlik)
      const lfo = ac.createOscillator(); lfo.type = 'sine'; lfo.frequency.value = 4.8;
      const vibG = ac.createGain(); vibG.gain.value = 0; lfo.connect(vibG);
      vibG.connect(o.detune); vibG.connect(oct.detune);
      const trem = ac.createGain(); trem.gain.value = 0; lfo.connect(trem); trem.connect(amp.gain);

      const F = [[o.frequency, 1], [oct.frequency, 2], [nb.frequency, 1], [hiss.frequency, 3.2], [lp.frequency, 5]];
      const setF = (tt, f) => F.forEach(([p, m]) => p.setValueAtTime(f * m, tt));
      const rampF = (tt, f) => F.forEach(([p, m]) => p.exponentialRampToValueAtTime(f * m, tt));

      let tt = t, prev = null, level = 0;
      amp.gain.setValueAtTime(0, t);
      notes.forEach(([name, d, op = {}], i) => {
        const c = cents(name), f = hz(c);
        const reg = Math.max(0, c / 1200);                        // pest/tiz yükseldikçe biraz daha güçlü
        const lv = vol * (op.lv || 1) * (0.85 + 0.3 * reg);
        const ob = op.ob || 0;
        if (i === 0) {
          // açılış: nefesle alttan gelen, sessizlikten şişen ses
          const sc = op.sc != null ? op.sc : -70;
          setF(tt, hz(c + sc)); rampF(tt + 0.32, f);
          amp.gain.linearRampToValueAtTime(lv * 0.55, tt + 0.12);
          amp.gain.linearRampToValueAtTime(lv, tt + Math.min(0.9, d * 0.5));
          hissG.gain.setValueAtTime(0.05, tt); hissG.gain.linearRampToValueAtTime(0.16, tt + 0.08);
          hissG.gain.exponentialRampToValueAtTime(0.06, tt + 0.5);
        } else {
          const pf = hz(cents(prev));
          setF(tt, pf);
          if (op.gr) {                                           // çarpma: üst komşudan düşen kısa süsleme
            const gf = hz(cents(op.gr));
            rampF(tt + 0.03, gf); setF(tt + 0.075, gf); rampF(tt + 0.12, f);
          } else if (op.sc) {                                    // perdeye alttan/üstten kayarak oturma
            rampF(tt + 0.05, hz(c + op.sc)); rampF(tt + 0.22, f);
          } else {
            rampF(tt + 0.07, f);
          }
          // nefes kesilmeden hafif vurgu: kısa çukur ve geri dolma
          amp.gain.setValueAtTime(level, tt);
          amp.gain.linearRampToValueAtTime(level * 0.8, tt + 0.035);
          amp.gain.linearRampToValueAtTime(lv, tt + 0.14);
        }
        // aşırı üfleme: oktav kısmi sesi ve hışırtı atakta parlar, sonra yerleşir
        octG.gain.setValueAtTime(0.04 + ob * 0.06, tt);
        octG.gain.linearRampToValueAtTime(0.06 + ob * 0.32, tt + 0.06);
        octG.gain.linearRampToValueAtTime(0.04 + ob * 0.12, tt + Math.min(d, 0.45));
        hissG.gain.setValueAtTime(0.06 + ob * 0.04, tt);
        hissG.gain.linearRampToValueAtTime(0.07 + ob * 0.22, tt + 0.05);
        hissG.gain.linearRampToValueAtTime(0.06 + ob * 0.06, tt + Math.min(d, 0.4));
        // uzun notalarda: şişme ve geç başlayan titreşim
        const vib = op.v != null ? op.v : (d >= 1.2 ? 13 : d >= 0.8 ? 6 : 0);
        if (d >= 0.8) {
          amp.gain.linearRampToValueAtTime(lv * 1.12, tt + d * 0.62);
          amp.gain.linearRampToValueAtTime(lv * 0.92, tt + d * 0.97);
          level = lv * 0.92;
        } else {
          amp.gain.setValueAtTime(lv, tt + d * 0.97); level = lv;
        }
        vibG.gain.setValueAtTime(0, tt);
        trem.gain.setValueAtTime(0, tt);
        if (vib) {
          const vs = tt + Math.max(0.35, d * 0.38);
          lfo.frequency.setValueAtTime(4.3 + rnd() * 1.1, tt);
          vibG.gain.setValueAtTime(0, vs); vibG.gain.linearRampToValueAtTime(vib, tt + d * 0.8);
          vibG.gain.linearRampToValueAtTime(vib * 0.6, tt + d * 0.98);
          trem.gain.setValueAtTime(0, vs); trem.gain.linearRampToValueAtTime(lv * vib * 0.006, tt + d * 0.8);
          trem.gain.linearRampToValueAtTime(0, tt + d * 0.98);
        }
        prev = name; tt += d;
      });
      // nefesin bitişi: perde hafifçe düşer, ses söner
      const lf = hz(cents(prev));
      setF(end, lf); rampF(end + rel, lf * 0.985);
      amp.gain.setValueAtTime(level, end);
      amp.gain.exponentialRampToValueAtTime(0.0005, end + rel);
      amp.gain.linearRampToValueAtTime(0, end + rel + 0.05);
      for (const x of [o, oct, lfo]) { x.start(t); x.stop(end + rel + 0.1); }
      return end;
    }

    // Cümle öncesi duyulur duyulmaz nefes alma
    function inhale(t, v) {
      const s = noiseSrc(t, t + 0.7), f = ac.createBiquadFilter(), g = ac.createGain();
      f.type = 'bandpass'; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1500, t + 0.5); f.Q.value = 0.8;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.38); g.gain.linearRampToValueAtTime(0, t + 0.6);
      s.connect(f); f.connect(g); g.connect(neyBus);
    }

    // ---------- BENDİR (zikir def'i): düm ve tek; iç teli hafif cızırdar ----------
    const SOLO = !!window.EYUP_SOLO;
    function dum(t, v) {
      if (SOLO) return;
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(52, t + 0.3);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.75);
      o.connect(g); g.connect(drumBus); o.start(t); o.stop(t + 0.8);
      const s = noiseSrc(t, t + 0.5), f = ac.createBiquadFilter(), ng = ac.createGain();
      f.type = 'lowpass'; f.frequency.value = 380;
      ng.gain.setValueAtTime(v * 0.5, t); ng.gain.exponentialRampToValueAtTime(0.0005, t + 0.09);
      s.connect(f); f.connect(ng); ng.connect(drumBus);
      const b = ac.createBiquadFilter(), bg = ac.createGain();       // bendir teli
      b.type = 'bandpass'; b.frequency.value = 2100; b.Q.value = 0.9;
      bg.gain.setValueAtTime(v * 0.05, t + 0.004); bg.gain.exponentialRampToValueAtTime(0.0005, t + 0.4);
      s.connect(b); b.connect(bg); bg.connect(drumBus);
    }
    function tek(t, v, high) {
      if (SOLO) return;
      const s = noiseSrc(t, t + 0.3), f = ac.createBiquadFilter(), g = ac.createGain();
      f.type = 'bandpass'; f.frequency.value = high ? 1350 : 950; f.Q.value = 1.3;
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.11);
      s.connect(f); f.connect(g); g.connect(drumBus);
      const o = ac.createOscillator(), og = ac.createGain();
      o.frequency.setValueAtTime(high ? 260 : 210, t); o.frequency.exponentialRampToValueAtTime(150, t + 0.08);
      og.gain.setValueAtTime(v * 0.6, t); og.gain.exponentialRampToValueAtTime(0.0005, t + 0.12);
      o.connect(og); og.connect(drumBus); o.start(t); o.stop(t + 0.15);
      const b = ac.createBiquadFilter(), bg = ac.createGain();
      b.type = 'bandpass'; b.frequency.value = 2300; b.Q.value = 0.9;
      bg.gain.setValueAtTime(v * 0.08, t + 0.003); bg.gain.exponentialRampToValueAtTime(0.0005, t + 0.25);
      s.connect(b); b.connect(bg); bg.connect(drumBus);
    }

    // ---------- I. TAKSİM (serbest ritim) — Uşşak seyri ----------
    // dügâhta giriş, segâh'ın pest rengi; güçlü neva'ya çıkış; hüseyni-acem; muhayyer'de doruk (aşırı üfleme);
    // inişte segâhta oyalanıp dügâhta karar.
    const V = 0.2;
    const phrases = [
      [[['dug', 3.6, { sc: -90, v: 11 }], ['seg', 0.55], ['dug', 0.7], ['rast', 0.6, { sc: -40 }], ['dug', 2.6, { gr: 'seg' }]], 1.1],
      [[['dug', 0.45], ['seg', 0.45], ['cg', 0.55], ['nev', 2.5, { sc: -60 }], ['cg', 0.4, { gr: 'nev' }], ['seg', 0.5],
        ['cg', 0.6], ['seg', 0.45], ['dug', 2.1]], 1.0],
      [[['cg', 0.45], ['nev', 0.5], ['hus', 2.3, { sc: -50, ob: 0.3 }], ['acem', 0.35], ['hus', 0.5], ['nev', 0.6, { gr: 'hus' }],
        ['cg', 0.45], ['nev', 1.9]], 0.9],
      [[['nev', 0.4], ['hus', 0.4], ['ger', 0.6], ['muh', 3.0, { sc: -80, ob: 1, v: 16 }], ['tseg', 0.35, { ob: 0.6 }], ['muh', 0.5],
        ['ger', 0.55], ['acem', 0.5, { gr: 'ger' }], ['hus', 0.6], ['nev', 1.6]], 1.1],
      [[['hus', 0.4], ['nev', 0.5], ['cg', 0.5], ['seg', 1.5, { sc: 30, v: 9 }], ['cg', 0.35], ['seg', 0.45, { gr: 'cg' }],
        ['dug', 3.4, { v: 12 }]], 1.6],
    ];
    let t = t0 + 0.6;
    phrases.forEach(([ns, rest], i) => {
      if (i > 0) inhale(t - 0.62, 0.035);
      t = neyPhrase(t, ns, V) + 0.45 + rest;
    });

    // ---------- II. SOFYAN usulü (4/4: Düm — — Te Ke), ağır ----------
    const beat = 60 / 54, cyc = 4 * beat, uStart = t;
    const cycles = 8;
    for (let k = 0; k < cycles; k++) {
      const c = uStart + k * cyc, v = k === 0 ? 0.32 : 0.42;
      dum(c, v);
      tek(c + 2 * beat, v * 0.55, false);
      tek(c + 3 * beat, v * 0.42, true);
      if (k % 2 === 1 && k < cycles - 1) tek(c + 3.5 * beat, v * 0.18, true);   // velvele: küçük ara vuruş
      if (k >= 2 && k < cycles - 1) tek(c + 1.5 * beat, v * 0.12, true);
    }
    // ölçülü ezgi: iki nefeslik cümle (her biri 4 usul devri)
    const B = beat;
    const mel1 = [
      ['nev', 2 * B, { sc: -50 }], ['cg', B], ['seg', B],
      ['dug', 3 * B, { gr: 'seg' }], ['rast', B],
      ['dug', B], ['seg', B], ['cg', B], ['nev', B],
      ['hus', 3 * B, { sc: -40, ob: 0.4 }], ['nev', B * 0.92],
    ];
    const mel2 = [
      ['ger', 1.5 * B, { ob: 0.5 }], ['acem', 0.5 * B], ['hus', B], ['nev', B],
      ['cg', B], ['nev', B, { gr: 'hus' }], ['cg', B], ['seg', B],
      ['cg', 2 * B], ['seg', B, { sc: 25 }], ['dug', B],
      ['dug', 3.4 * B, { gr: 'seg', v: 11 }],
    ];
    neyPhrase(uStart + 0.02, mel1, V * 0.95);
    inhale(uStart + 4 * cyc - 0.55, 0.03);
    neyPhrase(uStart + 4 * cyc, mel2, V * 0.95);
    const dur = uStart + cycles * cyc - t0;

    // ---------- DEM: dügâh sesi, iki oktav; döngü sınırında 0.5 sn çapraz geçiş ----------
    if (SOLO) return dur;
    const demEnd = t0 + dur + 0.5;
    const dg = ac.createGain();
    dg.gain.setValueAtTime(0, t0); dg.gain.linearRampToValueAtTime(1, t0 + 0.5);
    dg.gain.setValueAtTime(1, t0 + dur); dg.gain.linearRampToValueAtTime(0, demEnd);
    const dlp = ac.createBiquadFilter(); dlp.type = 'lowpass'; dlp.frequency.value = 480; dlp.Q.value = 0.3;
    dg.connect(dlp); dlp.connect(demBus);
    const breathe = ac.createOscillator(), bG = ac.createGain();       // dem nefesi: çok yavaş genlik dalgası
    breathe.frequency.value = 0.09; bG.gain.value = 0.012;
    breathe.connect(bG);
    [[DUG / 2, 0.026, 0], [DUG / 4, 0.024, 3], [DUG / 2, 0.01, -4]].forEach(([f, v, det]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.setPeriodicWave(neyWave); o.frequency.value = f; o.detune.value = det;
      g.gain.value = v; bG.connect(g.gain);
      o.connect(g); g.connect(dg); o.start(t0); o.stop(demEnd + 0.05);
    });
    {
      const s = noiseSrc(t0, demEnd), f = ac.createBiquadFilter(), g = ac.createGain();
      f.type = 'bandpass'; f.frequency.value = DUG / 2; f.Q.value = 12; g.gain.value = 0.03;
      s.connect(f); f.connect(g); g.connect(dg);
    }
    breathe.start(t0); breathe.stop(demEnd + 0.05);
    return dur;
  };
})();
