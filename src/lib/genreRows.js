// Construye las filas editoriales de Explorar: una por género y otra por fusión.
// Mezcla canciones y beats en cada fila y descarta las que quedan vacías.

const norm = (g) => (typeof g === "string" ? g.trim() : "");

// Clave tolerante: sin acentos, sin signos y en minúsculas ("Hip-Hop" = "Hip Hop").
const genreKey = (g) =>
  norm(g)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const uniq = (arr) => [...new Set(arr.filter(Boolean))];

function trackGenres(track) {
  return uniq([...(track.genres || []), track.genre].map(norm)).filter((g) => genreKey(g));
}

// Alterna canción / beat para que cada fila mezcle ambos formatos.
function mixItems(list) {
  const songs = list.filter((i) => i.kind === "song");
  const beats = list.filter((i) => i.kind === "beat");
  const out = [];
  for (let i = 0; i < Math.max(songs.length, beats.length); i += 1) {
    if (songs[i]) out.push(songs[i]);
    if (beats[i]) out.push(beats[i]);
  }
  return out;
}

export function buildGenreRows({ tracks = [], beats = [], maxRows = 14 }) {
  const items = [
    ...tracks.map((t) => ({ kind: "song", id: t.id, data: t, genres: trackGenres(t) })),
    ...beats.map((b) => ({ kind: "beat", id: b.id, data: b, genres: uniq((b.genres || []).map(norm)) })),
  ].filter((item) => item.genres.length > 0);

  // Etiqueta visible por clave de género.
  const labels = new Map();
  items.forEach((item) => {
    item.genres.forEach((g) => {
      const k = genreKey(g);
      if (k && !labels.has(k)) labels.set(k, g);
    });
  });

  // Un género por fila.
  const single = new Map();
  items.forEach((item) => {
    uniq(item.genres.map(genreKey)).forEach((k) => {
      if (!single.has(k)) single.set(k, []);
      single.get(k).push(item);
    });
  });

  // Fusiones: combinaciones de dos géneros de una misma pieza.
  const fusion = new Map();
  items.forEach((item) => {
    const keys = uniq(item.genres.map(genreKey)).slice(0, 3);
    for (let i = 0; i < keys.length; i += 1) {
      for (let j = i + 1; j < keys.length; j += 1) {
        const id = [keys[i], keys[j]].sort().join("|");
        if (!fusion.has(id)) fusion.set(id, []);
        fusion.get(id).push(item);
      }
    }
  });

  const rows = [];

  fusion.forEach((list, id) => {
    if (list.length < 2) return;
    const [a, b] = id.split("|");
    rows.push({
      key: `fusion-${id}`,
      type: "fusion",
      title: `${labels.get(a) || a} + ${labels.get(b) || b}`,
      items: mixItems(list),
      count: list.length,
    });
  });

  single.forEach((list, k) => {
    rows.push({
      key: `genre-${k}`,
      type: "genre",
      title: labels.get(k) || k,
      items: mixItems(list),
      count: list.length,
    });
  });

  rows.sort((a, b) => b.count - a.count || a.title.localeCompare(b.title));
  return rows.slice(0, maxRows);
}