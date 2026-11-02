const { chromium } = require('playwright'); const fs = require('fs');
const D = '/tmp/claude-0/-home-user-bug-avcisi/9e08cb98-75fc-5b37-8558-073f67b627d0/scratchpad/beat/B/';
(async () => {
  const br = await chromium.launch(); const p = await br.newPage();
  p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8861/B/render.html');
  const stems = (process.argv[2] || 'full').split(',');
  for (const s of stems) {
    const r = await p.evaluate((s) => renderB(s === 'full' ? {} : { solo: s }), s);
    fs.writeFileSync(D + (s === 'full' ? 'beat.wav' : 'stem_' + s + '.wav'), Buffer.from(r.b64, 'base64'));
    console.log(s, 'peak', (20 * Math.log10(r.peak)).toFixed(2), 'dB');
  }
  await br.close();
})();
