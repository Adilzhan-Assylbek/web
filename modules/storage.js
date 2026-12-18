import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';

const file = path.join(import.meta.dirname, '..', 'data', 'movies.json');

async function save(movies) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(movies, null, 2));
}

export async function getAll() {
  try {
    return JSON.parse(await readFile(file, 'utf8')); // invalid JSON throws -> 500
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await save([]);
    return [];
  }
}

export async function getById(id) {
  return (await getAll()).find((movie) => movie.id === id);
}

// Writes run one after another, so two POSTs cannot overwrite each other
let queue = Promise.resolve();

export function create(data) {
  const result = queue.then(async () => {
    const movies = await getAll();
    const movie = { id: randomUUID(), ...data };
    await save([...movies, movie]);
    return movie;
  });
  queue = result.catch(() => {});
  return result;
}
