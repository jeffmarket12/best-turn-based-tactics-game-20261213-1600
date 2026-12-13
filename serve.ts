import * as http from 'node:http';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 8080;

const server = http.createServer((req, res) => {
  let urlPath = req.url!.split('?')[0];
  if (urlPath === '/') {
    urlPath = '/index.html';
  }
  
  // Resolve path inside game/
  let fullPath = path.join(__dirname, 'game', urlPath);
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    // Try serving directly from root if needed
    fullPath = path.join(__dirname, urlPath);
  }

  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    const ext = path.extname(fullPath);
    const mime: Record<string, string> = {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.json': 'application/json'
    };
    res.writeHead(200, { 'Content-Type': mime[ext] || 'text/plain' });
    res.end(fs.readFileSync(fullPath));
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found: ' + urlPath);
  }
});

server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
