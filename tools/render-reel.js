// Animated reel renderer (1080x1920, 30 fps). usage: node tools/render-reel.js spec.json out.mp4
// spec: {template:'reel-xmas.html', scenes:[{dur, photo:'img/bank/x.jpg'|null, bgc, fg, pos, illu, kick, h1, items:[{day,h2,meta}], big, url}]}
// Frames are taken by stepping the page clock (window.setT), then encoded once with ffmpeg. Silent: add music in Instagram/Metricool.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..');
(async () => {
  const spec = JSON.parse(fs.readFileSync(process.argv[2])); const out = path.resolve(process.argv[3] || 'reel.mp4');
  const scenes = spec.scenes.map(s => ({ ...s, photo: s.photo ? 'file://' + path.join(root, s.photo) : null }));
  const illu = {}; for (const s of scenes) if (s.illu) illu[s.illu] = fs.readFileSync(path.join(root, 'img/illu', s.illu + '.svg'), 'utf8');
  const lizard = /id="lizard"[^>]*><path d="([^"]+)"/.exec(fs.readFileSync(path.join(root, 'index.html'), 'utf8'))[1];
  const html = fs.readFileSync(path.join(__dirname, spec.template || 'reel-xmas.html'), 'utf8').replace('__SCENES__', JSON.stringify(scenes)).replace('__ILLU__', JSON.stringify(illu)).replace('__LIZARD__', lizard);
  const tmp = path.join(__dirname, '_reel.html'); fs.writeFileSync(tmp, html);
  const frames = fs.mkdtempSync('/tmp/reel-'); const fps = 30;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + tmp); await p.waitForTimeout(600);
  const total = await p.evaluate(() => window.TOTAL); const n = Math.round(total * fps);
  await p.evaluate(t => window.setT(t), spec.coverAt ?? 2); await p.screenshot({ path: out.replace(/\.mp4$/, '-cover.jpg'), type: 'jpeg', quality: 92 });
  for (let i = 0; i < n; i++) { await p.evaluate(t => window.setT(t), i / fps); await p.screenshot({ path: path.join(frames, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 88 }); }
  await b.close(); fs.rmSync(tmp, { force: true });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(frames, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', out]);
  fs.rmSync(frames, { recursive: true, force: true }); console.log(out, n, 'frames');
})();
