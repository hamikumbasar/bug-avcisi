// kullanım: node run.js out.wav [port] [mute,mute]
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  const q = (process.argv[4] || '').split(',').filter(Boolean).map(k => 'mute=' + k).join('&');
  await p.goto('http://localhost:' + (process.argv[3] || 8871) + '/C2/render.html?' + q);
  const r = await p.evaluate(() => renderBeat());
  console.log('peak', r.peak);
  fs.writeFileSync(process.argv[2], Buffer.from(r.b64, 'base64')); await b.close();
})();
