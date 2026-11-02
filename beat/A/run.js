const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
(async () => {
  const dir = __dirname; const b = await chromium.launch(); const p = await b.newPage();
  p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('pageerror:', e.message));
  await p.goto('http://localhost:8860/A/render.html');
  const r = await p.evaluate(() => window.renderBeat());
  fs.writeFileSync(path.join(dir, 'beat.wav'), Buffer.from(r.b64, 'base64'));
  console.log('raw peak dB', r.peakDb.toFixed(2)); await b.close();
})().catch(e => { console.error(e); process.exit(1); });
