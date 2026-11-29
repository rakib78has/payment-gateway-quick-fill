import http from 'http';
import fs from 'fs';
import path from 'path';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

export interface LocalStaticServer {
  baseUrl: string;
  close: () => Promise<void>;
}

/**
 * Starts an ephemeral static HTTP server for the extension workspace so
 * `test-checkout.html` can be tested over HTTP without requiring file:// permissions.
 */
export async function startLocalServer(rootDir: string): Promise<LocalStaticServer> {
  const server = http.createServer((req, res) => {
    const reqPath = (req.url || '/').split('?')[0];
    if (reqPath === '/empty.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end('<!DOCTYPE html><html><head><title>Empty Page</title></head><body><h1>No Form Here</h1></body></html>');
      return;
    }

    const safeRelPath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
    const targetFile = path.join(rootDir, safeRelPath === '/' ? 'test-checkout.html' : safeRelPath);

    if (!targetFile.startsWith(rootDir) || !fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not Found');
      return;
    }

    const ext = path.extname(targetFile).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(targetFile).pipe(res);
  });

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });

  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind local test server');
  }

  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: () =>
      new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      }),
  };
}
