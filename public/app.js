const form = document.querySelector('#form');
const list = document.querySelector('#list');
const filter = document.querySelector('#filter');
const errorText = document.querySelector('#error');

for (const genre of ['action', 'animation', 'comedy', 'drama', 'fantasy', 'horror', 'sci-fi', 'thriller']) {
  document.querySelector('#genre').add(new Option(genre));
  filter.add(new Option(genre));
}

async function loadMovies() {
  const query = filter.value ? `?genre=${encodeURIComponent(filter.value)}` : '';
  try {
    const response = await fetch(`/api/movies${query}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    list.replaceChildren(...data.map(toItem));
    if (!data.length) list.textContent = 'No movies in this genre yet. Add one above.';
  } catch (error) {
    list.textContent = `Could not load movies: ${error.message}`;
  }
}

// textContent keeps user input from being run as HTML
function toItem(movie) {
  const item = document.createElement('li');
  const title = document.createElement('h2');
  const details = document.createElement('p');
  title.textContent = `${movie.title} (${movie.year})`;
  details.textContent = `${movie.director}, ${movie.genre}, rating ${movie.rating}. ${movie.watched ? 'Watched' : 'To watch'}`;
  item.className = movie.watched ? 'watched' : '';
  item.append(title, details);
  return item;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  errorText.textContent = '';
  const fields = Object.fromEntries(new FormData(form));
  const toNumber = (value) => (value === '' ? null : Number(value));
  const movie = {
    ...fields,
    year: toNumber(fields.year),
    rating: toNumber(fields.rating),
    watched: form.elements.watched.checked,
    addedDate: new Date().toISOString().slice(0, 10),
  };
  try {
    const response = await fetch('/api/movies', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(movie),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error);
    form.reset();
    await loadMovies();
  } catch (error) {
    errorText.textContent = error.message;
  }
});

filter.addEventListener('change', loadMovies);
loadMovies();
