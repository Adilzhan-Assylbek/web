import http from 'node:http';
import { route } from './modules/router.js';
import { logRequest } from './modules/logger.js';
import { sendJson } from './modules/http-utils.js';

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  logRequest(req, res);
  try {
    await route(req, res);
  } catch (error) {
    console.error(error); // details stay in the terminal
    sendJson(res, 500, { error: 'Internal Server Error' });
  }
});

server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
