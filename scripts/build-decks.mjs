// Turns data/words.csv into src/data/words.json. Run with: npm run decks
import { readFileSync, writeFileSync } from 'node:fs';

const DECKS = ['food', 'animals', 'places', 'daily', 'culture', 'famous', 'jobs', 'things', 'funny', 'bible', 'later'];
const STATUSES = ['use', 'hold', 'later', 'cut'];

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else if (c !== '\r') cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows.filter((r) => r.some((v) => v.trim()));
}

const root = new URL('../', import.meta.url);
const [header, ...rows] = parseCsv(readFileSync(new URL('data/words.csv', root), 'utf8').replace(/^\uFEFF/, ''));
const problems = [];
const ids = new Set();
const texts = new Map();
const out = {};

rows.forEach((cells, i) => {
  const r = Object.fromEntries(header.map((h, n) => [h, (cells[n] ?? '').trim()]));
  const where = `line ${i + 2} (${r.id || 'no id'})`;
  if (!r.id || ids.has(r.id)) problems.push(`${where}: id is missing or repeated`);
  ids.add(r.id);
  if (!r.en) problems.push(`${where}: the "en" word is missing`);
  if (!DECKS.includes(r.deck)) problems.push(`${where}: unknown deck "${r.deck}"`);
  if (!STATUSES.includes(r.status)) problems.push(`${where}: status must be one of ${STATUSES.join(', ')}`);
  if (r.status !== 'use') return;
  const sameWord = texts.get(r.en.toLowerCase());
  if (sameWord) problems.push(`${where}: "${r.en}" is already in the game as ${sameWord}`);
  texts.set(r.en.toLowerCase(), r.id);
  (out[r.deck] ??= []).push({
    id: r.id,
    en: r.en,
    ...(r.ny && { ny: r.ny }),
    ...(r.note && { note: r.note }),
    act: r.act === 'yes',
  });
});

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
writeFileSync(new URL('src/data/words.json', root), JSON.stringify(out, null, 1) + '\n');
for (const [deck, words] of Object.entries(out)) {
  console.log(`${deck.padEnd(8)} ${words.length} words, ${words.filter((w) => w.ny).length} with Chichewa`);
}
