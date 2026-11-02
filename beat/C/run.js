const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage(); p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8862/C/render.html');
  const r = await p.evaluate(() => renderBeat());
  console.log('peak', r.peak);
  fs.writeFileSync(process.argv[2], Buffer.from(r.b64, 'base64')); await b.close();
})();
