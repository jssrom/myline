// Puts the site that people open into dist/: the page, the English page, the pages that only speak, and the templates.
// The tests and the notes stay out.
const fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..'), out = path.join(root, 'dist');
const PARTS = ['index.html', 'app.js', 'open.html', 'open.js', 'post.html', 'post.js', 'sw.js', 'style.css', 'pages.css', 'brand', 'icon.svg', 'icon-180.png', 'icon-512.png', 'icon-maskable-512.png', 'app.webmanifest', 'src', 'fonts', 'vendor', 'help', 'LICENSE'];
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
for (const p of PARTS) fs.cpSync(path.join(root, p), path.join(out, p), { recursive: true });
// Read by Cloudflare Pages and Netlify. Nobody else's page may put this one inside it.
fs.writeFileSync(path.join(out, '_headers'), `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  Content-Security-Policy: frame-ancestors 'self'\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n`);
(async () => {
  const { pages, files, SEARCH } = require('./pages.js'), made = { ...require('./english.js').english(), ...pages(), ...await files() };
  for (const [f, text] of Object.entries(made)) { const to = path.join(out, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, text); }
  // A card and the sending page are never for a search engine. The rest waits for SEARCH in tools/pages.js
  for (const f of ['index.html', 'en/index.html', 'open.html', 'post.html']) { const to = path.join(out, f), html = fs.readFileSync(to, 'utf8'); if (!/name="robots"/.test(html) && (!SEARCH || /open|post/.test(f))) fs.writeFileSync(to, html.replace(/<meta charset="utf-8">/, '$&\n<meta name="robots" content="noindex">')); }
  const list = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) e.isDirectory() ? walk(path.join(d, e.name)) : list.push(path.join(d, e.name)); })(out);
  // A link to a page that is not there stops the build
  const lost = []; for (const f of list.filter(f => f.endsWith('.html'))) for (const [, to] of fs.readFileSync(f, 'utf8').matchAll(/(?:src|href)="([^"#:]+)"/g)) { const file = path.join(path.dirname(f), to.split('?')[0]); if (!fs.existsSync(/\/$/.test(to.split('?')[0]) ? path.join(file, 'index.html') : file)) lost.push(path.relative(out, f) + ' → ' + to); }
  if (lost.length) throw Error('not in dist: ' + lost.join(', '));
  console.log(`dist: ${(list.reduce((n, f) => n + fs.statSync(f).size, 0) / 1e6).toFixed(1)} MB, ${list.filter(f => f.endsWith('.html')).length} pages`);
})().catch(e => { console.error(e.message); process.exit(1); });
