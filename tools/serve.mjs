// Раздача out/ как на GitHub Pages: node tools/serve.mjs 8741
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
const port = +(process.argv[2] || 8741); const root = path.resolve(import.meta.dirname, '..', 'out');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain' };
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const base = process.env.BASE || ''; if (base && p.startsWith(base)) p = p.slice(base.length) || '/';
  let f = path.join(root, p); if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { res.statusCode = 404; return res.end('404'); }
  res.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream');
  if (/\/_next\/static\//.test(p)) res.setHeader('cache-control', 'public, max-age=31536000, immutable');
  // GitHub Pages отдаёт текст в gzip: без сжатия Lighthouse считает LCP по несжатым чанкам
  if (/\.(html|js|css|svg|json|txt)$/.test(f) && /gzip/.test(req.headers['accept-encoding'] || '')) {
    res.setHeader('content-encoding', 'gzip'); res.setHeader('vary', 'accept-encoding');
    return fs.createReadStream(f).pipe(zlib.createGzip({ level: 6 })).pipe(res);
  }
  fs.createReadStream(f).pipe(res);
}).listen(port, () => console.log('serve out/ on', port));
