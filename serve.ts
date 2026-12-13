import * as http from 'node:http';
import * as fs from 'node:fs';
import * as path from 'node:path';

const PORT = 8080;
const server = http.createServer((req, res) => {
  let urlPath = req.url!.split('?')[0];
  if (urlPath === '/') urlPath = '/game/index.html';
  else if (urlPath.startsWith('/src')) urlPath = '/game' + urlPath;
  
  const fullPath = path.join(process.cwd(), urlPath);
  if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
    const ext = path.extname(fullPath);
    const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css' };
    res.writeHead(200, { 'Content-Type': mime[ext as keyof typeof mime] || 'text/plain' });
    res.end(fs.readFileSync(fullPath));
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});
server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
