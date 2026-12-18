# Movie Watchlist
Requires Node.js 20.11 or newer. Run `npm start`, then open http://localhost:3000.

- `server.js`: creates the server, handles 500 errors
- `modules/`: router, storage, validator, logger, http-utils
- `data/movies.json`: movie records; `public/`: frontend; `logs/`: request log

API: `GET /api/movies`, `GET /api/movies?genre=drama`, `GET /api/movies/:id`, `POST /api/movies`
