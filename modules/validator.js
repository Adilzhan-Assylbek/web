export const GENRES = ['action', 'animation', 'comedy', 'drama', 'fantasy', 'horror', 'sci-fi', 'thriller'];

const isText = (value) => typeof value === 'string' && value.trim() !== '';

function isDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

// Returns { error } or { movie } containing only the allowed fields (a client id is dropped)
export function validateMovie(body) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { error: 'Body must be a JSON object' };
  }
  const { title, director, genre, year, rating, watched, addedDate } = body;
  const maxYear = new Date().getFullYear() + 5;

  if (!isText(title)) return { error: 'title is required and must be a non-empty string' };
  if (!isText(director)) return { error: 'director is required and must be a non-empty string' };
  if (!GENRES.includes(genre)) return { error: `genre must be one of: ${GENRES.join(', ')}` };
  if (!Number.isInteger(year) || year < 1888 || year > maxYear) {
    return { error: `year must be an integer from 1888 to ${maxYear}` };
  }
  if (typeof rating !== 'number' || rating < 0 || rating > 10) return { error: 'rating must be a number from 0 to 10' };
  if (typeof watched !== 'boolean') return { error: 'watched must be true or false' };
  if (!isDate(addedDate)) return { error: 'addedDate must be a valid date (YYYY-MM-DD)' };

  return { movie: { title: title.trim(), director: director.trim(), genre, year, rating, watched, addedDate } };
}
