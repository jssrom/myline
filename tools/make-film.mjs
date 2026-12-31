// Films the setup steps of src/setup.js into help/setup.mp4: node tools/make-film.mjs (needs playwright, a Chrome in CHROME, and ffmpeg)
// `node tools/make-film.mjs look` saves one picture of each step instead.
import { createRequire } from 'node:module'; import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(import.meta.url), { chromium } = require('playwright'), serve = require('./serve.js'), { SETUP } = require('../src/setup.js'), root = path.resolve(import.meta.dirname, '..'), look = process.argv[2] === 'look';
const FPS = 30, W = 1080, H = 1140, PRESS = 1.5, scenes = [{ title: true, len: 2.6 }, ...SETUP.map((s, n) => ({ ...s, n, len: 2.2 + s.at.length * PRESS + .9 })), { end: true, len: 3.4 }];
const server = await serve(0), browser = await chromium.launch({ executablePath: process.env.CHROME, args: ['--no-sandbox'] }), page = await browser.newPage({ viewport: { width: W, height: H } });
await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
await page.evaluate(({ scenes, PRESS }) => {
  document.body.innerHTML = '<div id="f"></div>'; const s = new CSSStyleSheet(); s.replaceSync(`body{margin:0;padding:0;background:#21156b;overflow:hidden}#f{width:1080px;height:1140px;box-sizing:border-box;padding:70px 60px;color:#fff;font:600 60px/1.4 "IBM Plex Sans Arabic";direction:rtl;position:relative}
    #n{display:inline-grid;place-items:center;width:104px;height:104px;border-radius:50%;background:#ffbe55;color:#21156b;font-size:58px;font-weight:700}#t{margin-top:26px;min-height:90px}#p svg{width:960px;height:600px;display:block;margin-top:38px;overflow:visible}#foot{position:absolute;bottom:52px;right:60px;left:60px;font-size:38px;font-weight:400;color:#cfc6f5}
    .mid{height:1000px;display:grid;place-content:center;text-align:center;gap:26px}.mid b{font-size:92px;line-height:1.3}.mid span{font-size:52px;font-weight:400;color:#ffbe55}#dots{display:flex;gap:14px;margin-top:30px}#dots i{flex:1;height:12px;border-radius:6px;background:#43358f}#dots i.on{background:#ffbe55}`); document.adoptedStyleSheets = [...document.adoptedStyleSheets, s];
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), f = document.getElementById('f'); let now = -1;
  window.draw = (k, t) => {
    const S = scenes[k]; if (k !== now) { now = k; f.innerHTML = S.title ? '<div class="mid"><b>الإرسال للجميع بضغطة</b><span>تعدّه مرة واحدة، من حاسوب</span></div>' : S.end ? '<div class="mid"><b>انتهى الإعداد</b><span>أرسل لنفسك أولًا، ثم للجميع</span></div>' : `<div id="n">${S.n + 1}</div><div id="t"></div><div id="p">${TD.setupPicture(S.n)}</div><div id="dots">${scenes.slice(1, -1).map((_, i) => `<i class="${i <= S.n ? 'on' : ''}"></i>`).join('')}</div><div id="foot">رسم توضيحي. قد يختلف شكل الصفحة عندك.</div>`; if (S.film) { document.getElementById('t').textContent = S.film; document.querySelector('#p svg').insertAdjacentHTML('beforeend', '<circle id="ring" fill="none" stroke="#c2500f" stroke-width="4"/><path id="hand" d="M0 0 0 25 6.5 19 11 29 15.500 27 11 17.500 19.500 17.500Z" fill="#21156b" stroke="#fff" stroke-width="2"/>'); } }
    f.style.opacity = Math.min(ease(t / .35), ease((S.len - t) / .3)); if (!S.film) return;
    const from = [350, 236], pts = [from, ...S.at], u = Math.max(0, t - 1.2) / PRESS, i = Math.min(S.at.length - 1, Math.floor(u)), g = ease((u - i) / .55), a = pts[i], b = pts[i + 1], x = a[0] + (b[0] - a[0]) * g, y = a[1] + (b[1] - a[1]) * g, r = Math.min(1, Math.max(0, (u - i - .55) / .4));
    document.getElementById('hand').setAttribute('transform', `translate(${x} ${y}) scale(${r > 0 && r < .4 ? .86 : 1})`); const ring = document.getElementById('ring'); ring.setAttribute('cx', b[0]); ring.setAttribute('cy', b[1]); ring.setAttribute('r', 6 + 26 * r); ring.setAttribute('opacity', r > 0 && r < 1 ? 1 - r * .8 : 0);
  };
}, { scenes, PRESS });
await page.evaluate(() => Promise.all([400, 600, 700].map(w => document.fonts.load(`${w} 40px "IBM Plex Sans Arabic"`, 'سطر script'))));
if (look) { for (const [k, s] of scenes.entries()) { await page.evaluate(([k, t]) => draw(k, t), [k, s.len - .75]); await page.screenshot({ path: `/tmp/film-${k}.jpg`, type: 'jpeg', quality: 80 }); } }
else {
  const out = path.join(root, 'help', '_setup.mp4'), ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', FPS, '-i', '-', '-vf', 'scale=out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '23', '-preset', 'medium', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (const [k, s] of scenes.entries()) for (let i = 0; i < Math.round(s.len * FPS); i++) { await page.evaluate(([k, t]) => draw(k, t), [k, i / FPS]); const b = await page.screenshot({ type: 'jpeg', quality: 92 }); if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r)); if (k === 1 && i === 60) await page.screenshot({ path: path.join(root, 'help', 'setup.jpg'), type: 'jpeg', quality: 80 }); }
  ff.stdin.end(); const code = await new Promise(r => ff.on('close', r)); if (code) throw Error('ffmpeg ' + code); fs.renameSync(out, path.join(root, 'help', 'setup.mp4'));
}
await browser.close(); server.close();
