import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getAll, getById, create } from './storage.js';
import { validateMovie } from './validator.js';
import { sendJson, readBody } from './http-utils.js';

const publicDir = path.join(import.meta.dirname, '..', 'public');
const staticFiles = {
  '/': ['index.html', 'text/html'],
  '/style.css': ['style.css', 'text/css'],
  '/app.js': ['app.js', 'text/javascript'],
};

const notAllowed = (res, allow) => sendJson(res, 405, { error: 'Method Not Allowed' }, { Allow: allow });

export async function route(req, res) {
  const { pathname, searchParams } = new URL(req.url, 'http://localhost');

  if (pathname === '/api/movies') {
    if (req.method === 'GET') {
      let movies = await getAll();
      const genre = searchParams.get('genre');
      if (genre) movies = movies.filter((m) => m.genre === genre.toLowerCase());
      return sendJson(res, 200, movies);
    }
    if (req.method === 'POST') {
      let body;
      try {
        body = JSON.parse(await readBody(req));
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        return sendJson(res, 400, { error: 'Request body is not valid JSON' });
      }
      const { error, movie } = validateMovie(body);
      if (error) return sendJson(res, 400, { error });
      return sendJson(res, 201, await create(movie));
    }
    return notAllowed(res, 'GET, POST');
  }

  const match = pathname.match(/^\/api\/movies\/([^/]+)$/);
  if (match) {
    if (req.method !== 'GET') return notAllowed(res, 'GET');
    const movie = await getById(match[1]);
    return movie
      ? sendJson(res, 200, movie)
      : sendJson(res, 404, { error: `Movie with id ${match[1]} not found` });
  }

  if (req.method === 'GET' && Object.hasOwn(staticFiles, pathname)) {
    const [name, type] = staticFiles[pathname];
    const content = await readFile(path.join(publicDir, name));
    res.writeHead(200, { 'Content-Type': `${type}; charset=utf-8` });
    return res.end(content);
  }

  if (pathname === '/api' || pathname.startsWith('/api/')) {
    return sendJson(res, 404, { error: `Route ${pathname} not found` });
  }
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<h1>404 Not Found</h1><a href="/">Back to the watchlist</a>');
}
