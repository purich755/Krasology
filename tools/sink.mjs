// Приёмник данных из вкладки Chrome: страница /collect читает window.name и отправляет на /save.
// node tools/sink.mjs [port]   → файлы падают в data/raw/sink/<name>.json
import http from 'node:http';
import fs from 'node:fs';

const port = Number(process.argv[2] || 8742);
fs.mkdirSync('data/raw/sink', { recursive: true });
const page = `<!doctype html><meta charset=utf-8><body style="font:16px sans-serif;padding:20px">
<p id=s>Отправляю…</p><script>
const raw = window.name; let name = 'dump';
try { name = JSON.parse(raw).__name || name } catch {}
fetch('/save?name=' + encodeURIComponent(name), { method: 'POST', body: raw })
  .then(r => r.text()).then(t => { document.getElementById('s').textContent = 'Сохранено: ' + t; window.name = ''; })
  .catch(e => document.getElementById('s').textContent = 'Ошибка ' + e);
</script>`;
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  if (u.pathname === '/save' && req.method === 'POST') {
    let b = '';
    req.on('data', (c) => (b += c));
    req.on('end', () => {
      const name = (u.searchParams.get('name') || 'dump').replace(/[^\w.-]/g, '_');
      fs.writeFileSync(`data/raw/sink/${name}.json`, b);
      console.log('saved', name, b.length);
      res.end(`${name} ${b.length}`);
    });
    return;
  }
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.end(page);
}).listen(port, () => console.log('sink on', port));
