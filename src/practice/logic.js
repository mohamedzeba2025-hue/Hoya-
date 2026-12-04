// Si, dans tes fichiers de cours, vocab = [français, langue étudiée] (l'inverse),
// mets FOREIGN_FIRST à false.
export const FOREIGN_FIRST = true;

export const shuffle = (arr, rnd = Math.random) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export const norm = s => String(s).replace(/\s+/g, '').toLowerCase();

export function buildCategories(lessons) {
  return (lessons || [])
    .map(l => ({
      day: l.day,
      title: l.title,
      goal: l.goal,
      words: (l.vocab || [])
        .filter(v => Array.isArray(v) && v[0] && v[1])
        .map(v => {
          const foreign = String(FOREIGN_FIRST ? v[0] : v[1]).trim();
          const fr = String(FOREIGN_FIRST ? v[1] : v[0]).trim();
          return { key: l.day + '|' + foreign.toLowerCase(), foreign, fr, day: l.day };
        }),
    }))
    .filter(c => c.words.length > 0);
}

export function groupUnits(cats, size = 4) {
  const units = [];
  for (let i = 0; i < cats.length; i += size) units.push(cats.slice(i, i + size));
  return units;
}

export const MODE_TYPES = {
  listen: ['listenChoice', 'match'],
  read: ['tf'],
  write: ['listenType', 'writeFromFr'],
};

export const isTypeable = w => {
  const n = [...norm(w.foreign)].length;
  return n >= 2 && n <= 12;
};

const FILLERS = 'aeiourstnlcdmpbgfhvy';

export function makeTiles(word, rnd = Math.random) {
  const letters = [...String(word).replace(/\s+/g, '')].map(ch => ch.toLowerCase());
  const extra = [];
  for (let k = 0; k < 3; k++) extra.push(FILLERS[Math.floor(rnd() * FILLERS.length)]);
  return shuffle([...letters, ...extra].map((ch, id) => ({ id, ch })), rnd);
}

export function pickDistractors(word, pool, n, rnd = Math.random) {
  const seen = new Set([word.foreign.toLowerCase()]);
  const out = [];
  for (const w of shuffle(pool, rnd)) {
    const f = w.foreign.toLowerCase();
    if (w.key === word.key || seen.has(f) || w.fr.toLowerCase() === word.fr.toLowerCase()) continue;
    seen.add(f);
    out.push(w);
    if (out.length >= n) break;
  }
  return out;
}

// voice = false : pas de synthèse vocale sur l'appareil, donc aucune question audio.
const AUDIO_TYPES = ['listenChoice', 'match', 'listenType'];

export function makeQuestions({ words, pool, modes, count = 10, voice = true, rnd = Math.random }) {
  if (!words || !words.length) return [];
  const all = pool && pool.length ? pool : words;
  let types = (modes || []).flatMap(m => MODE_TYPES[m] || []);
  if (!voice) types = types.filter(t => !AUDIO_TYPES.includes(t));
  if (!types.length) types = ['tf'];
  const order = shuffle(words, rnd);
  const out = [];
  for (let i = 0; i < count; i++) {
    const w = order[i % order.length];
    let type = types[i % types.length];

    if ((type === 'listenType' || type === 'writeFromFr') && !isTypeable(w)) {
      type = voice && (modes || []).includes('listen') ? 'listenChoice' : 'tf';
    }
    if (type === 'listenChoice') {
      const options = shuffle([w, ...pickDistractors(w, all, 3, rnd)], rnd);
      if (options.length >= 2) {
        out.push({ type, word: w, options });
        continue;
      }
      type = 'tf';
    }
    if (type === 'match') {
      const items = [w, ...pickDistractors(w, [...words, ...all], 2, rnd)];
      if (items.length === 3) {
        out.push({ type, items, audioOrder: shuffle(items, rnd), wordOrder: shuffle(items, rnd) });
        continue;
      }
      type = 'tf';
    }
    if (type === 'tf') {
      const other = pickDistractors(w, all, 1, rnd)[0] || null;
      const isTrue = !other || rnd() < 0.5;
      out.push({ type: 'tf', word: w, isTrue, shown: isTrue ? w.fr : other.fr });
      continue;
    }
    out.push({ type, word: w, tiles: makeTiles(w.foreign, rnd) });
  }
  return out;
}

export const starsFor = (correct, total) => {
  if (!total) return 0;
  const p = correct / total;
  return p >= 0.9 ? 3 : p >= 0.7 ? 2 : p >= 0.4 ? 1 : 0;
};

export function applyResults(stats, results) {
  const next = { ...stats };
  for (const r of results) {
    const cur = next[r.key] || { ok: 0, ko: 0 };
    next[r.key] = { ...cur, ok: cur.ok + (r.ok ? 1 : 0), ko: cur.ko + (r.ok ? 0 : 1) };
  }
  return next;
}

export const isLearned = (stats, w) => ((stats[w.key] && stats[w.key].ok) || 0) >= 1;
export const learnedCount = (words, stats) => words.filter(w => isLearned(stats, w)).length;
