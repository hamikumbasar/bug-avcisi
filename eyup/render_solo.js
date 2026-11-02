const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  p.on('console', m => console.log('page:', m.text()));
  await p.setContent('<html><body></body></html>');
  await p.addScriptTag({ content: fs.readFileSync(path.join(__dirname, 'ney.js'), 'utf8') });
  const SOLO=1; const r = await p.evaluate(async (SOLO) => {
    const sr = 44100;
    const probe = new OfflineAudioContext(2, sr, sr);
    window.EYUP_SOLO=!!SOLO; const dur = window.EYUP_NEY(probe, probe.destination, 0);
    const ac = new OfflineAudioContext(2, Math.ceil(sr * (dur + 4)), sr);
    window.EYUP_NEY(ac, ac.destination, 0);
    const buf = await ac.startRendering();
    const L = buf.length, a = buf.getChannelData(0), c = buf.getChannelData(1);
    let peak = 0; for (let i = 0; i < L; i++) peak = Math.max(peak, Math.abs(a[i]), Math.abs(c[i]));
    const out = new Int16Array(L * 2), g = 0.9 / peak;
    for (let i = 0; i < L; i++) { out[2*i] = Math.round(a[i]*g*32767); out[2*i+1] = Math.round(c[i]*g*32767); }
    let s = ''; const u8 = new Uint8Array(out.buffer);
    for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return { dur, peak, L, b64: btoa(s) };
  }, SOLO);
  const pcm = Buffer.from(r.b64, 'base64'), h = Buffer.alloc(44);
  h.write('RIFF',0); h.writeUInt32LE(36+pcm.length,4); h.write('WAVE',8); h.write('fmt ',12); h.writeUInt32LE(16,16);
  h.writeUInt16LE(1,20); h.writeUInt16LE(2,22); h.writeUInt32LE(44100,24); h.writeUInt32LE(44100*4,28); h.writeUInt16LE(4,32); h.writeUInt16LE(16,34);
  h.write('data',36); h.writeUInt32LE(pcm.length,40);
  fs.writeFileSync(path.join(__dirname, 'ney_solo.wav'), Buffer.concat([h, pcm]));
  console.log('loop dur', r.dur.toFixed(2), 'peak', r.peak.toFixed(3));
  await b.close();
})();
