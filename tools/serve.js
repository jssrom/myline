// Opens the project at http://127.0.0.1:8080 while you work on it. Nothing to install.
const http = require('http'), fs = require('fs'), path = require('path');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.webmanifest': 'application/manifest+json', '.mp4': 'video/mp4' };
const root = path.resolve(__dirname, '..');
function serve(port) {
  const s = http.createServer((q, r) => {
    const file = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(r);
  });
  return new Promise(ok => s.listen(port, '127.0.0.1', () => ok(s)));
}
module.exports = serve;
if (require.main === module) serve(+process.env.PORT || 8080).then(() => console.log('http://127.0.0.1:' + (process.env.PORT || 8080)));
