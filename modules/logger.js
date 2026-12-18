import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

const logDir = path.join(import.meta.dirname, '..', 'logs');

export function logRequest(req, res) {
  const start = Date.now();
  res.on('finish', async () => {
    const line = `[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} ${Date.now() - start}ms`;
    console.log(line);
    try {
      await mkdir(logDir, { recursive: true });
      await appendFile(path.join(logDir, 'requests.log'), line + '\n');
    } catch (error) {
      console.error('Could not write log:', error.message);
    }
  });
}
