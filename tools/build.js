// Puts the site that people open into dist/. The voices, the tests, and the notes stay out.
const fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..'), out = path.join(root, 'dist');
const PARTS = ['index.html', 'app.js', 'open.html', 'open.js', 'post.html', 'post.js', 'style.css', 'brand', 'icon.svg', 'icon-180.png', 'icon-512.png', 'icon-maskable-512.png', 'app.webmanifest', 'src', 'fonts', 'vendor', 'help', 'LICENSE'];
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
for (const p of PARTS) fs.cpSync(path.join(root, p), path.join(out, p), { recursive: true });
// Read by Cloudflare Pages and Netlify. Nobody else's page may put this one inside it.
fs.writeFileSync(path.join(out, '_headers'), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Content-Security-Policy: frame-ancestors 'self'\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
for (const page of ['index.html']) { const html = fs.readFileSync(path.join(out, page), 'utf8'), lost = [...html.matchAll(/(?:src|href)="([^"#:]+)"/g)].map(m => m[1]).filter(f => !fs.existsSync(path.join(out, f))); if (lost.length) throw Error('not in dist: ' + lost.join(', ')); }
let size = 0; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); e.isDirectory() ? walk(f) : size += fs.statSync(f).size; } })(out); console.log(`dist: ${(size / 1e6).toFixed(1)} MB`);
