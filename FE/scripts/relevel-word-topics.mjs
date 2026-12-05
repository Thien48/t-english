// CONTENT-010 (one-off, kept for reproducibility): regroups the A1–C2 topic files by CEFR level.
// Each word takes its level from word-lists/source/cefr-levels.tsv (CEFR-J / Octanove); words the table does not list keep
// the level of the file they are in today (their NGSL/NAWL frequency band). The 66 level-specific topics are merged into
// shared themes so a word keeps its theme when it changes level; a theme with fewer than 4 words in a level joins that
// level's "More words" topic. Vietnamese glosses are carried over unchanged.
// Usage (from FE/): node scripts/relevel-word-topics.mjs [--check]   then node scripts/build-word-sets.mjs
import { readFile, writeFile } from 'node:fs/promises';

const root = new URL('./word-lists/', import.meta.url);
const check = process.argv.includes('--check');
const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

/** Shared themes, in display order: id, Vietnamese title, English title, and the old `level:topic` ids they absorb. */
const THEMES = [
  ['pronouns', 'Đại từ', 'Pronouns', 'a1:pronouns'],
  ['grammar-words', 'Từ ngữ pháp cơ bản', 'Grammar words', 'a1:grammar-words'],
  ['linking', 'Liên từ', 'Linking words', 'a1:linking'],
  ['prepositions', 'Giới từ', 'Prepositions', 'a1:prepositions'],
  ['quantity', 'Số lượng', 'Quantity', 'a1:quantity'],
  ['time-weather', 'Thời gian & thời tiết', 'Time and weather', 'a1:time a2:time-weather'],
  ['people', 'Con người & các mối quan hệ', 'People and relationships', 'a1:people-family a2:family-people b1:people-relations b2:people'],
  ['body-health', 'Cơ thể, sức khỏe & y học', 'Body, health and medicine', 'a2:body-health b1:body-health b2:body-feelings c1:life-science c2:medicine-life'],
  ['home-food', 'Nhà cửa, ăn uống & sinh hoạt', 'Home, food and daily life', 'a2:home-daily b1:food-home b2:home-food'],
  ['places-travel', 'Nơi chốn & đi lại', 'Places and travel', 'a1:places-things a2:places-travel b1:travel-transport'],
  ['nature', 'Thiên nhiên & môi trường', 'Nature and the environment', 'b1:nature-weather b2:nature-places'],
  ['school-learning', 'Học tập & tri thức', 'School and knowledge', 'a1:school-work a2:school-learning b1:study-ideas c1:research c1:language c2:education'],
  ['work-business', 'Công việc & kinh doanh', 'Work and business', 'a1:business-money a2:work-jobs a2:business-money b1:jobs-roles b1:business-work b2:business-money c2:economy-work'],
  ['society', 'Xã hội, pháp luật & chính trị', 'Society, law and politics', 'a1:society a2:society-politics b1:society-law b2:law-society c1:society-thought c2:society-history'],
  ['arts-leisure', 'Giải trí, nghệ thuật & truyền thông', 'Leisure, arts and media', 'a2:leisure b1:leisure-arts b2:arts-media'],
  ['science-tech', 'Khoa học & kỹ thuật', 'Science and technology', 'b2:science-tech c1:math-physics c2:science'],
  ['feelings-thinking', 'Cảm xúc & suy nghĩ', 'Feelings and thinking', 'a1:thinking a2:feelings-opinions'],
  ['communication', 'Giao tiếp', 'Communication', 'a1:communication'],
  ['verbs', 'Động từ', 'Verbs', 'a1:actions a1:process-verbs a2:actions a2:change-cause b1:verbs-action b2:verbs c1:process-verbs c2:verbs'],
  ['describing', 'Tính từ & trạng từ', 'Adjectives and adverbs', 'a1:describing a2:describing b1:describe b2:describe c1:describe c2:describe'],
];
const MORE = ['more-words', 'Từ khác', 'More words'];
const MIN_TOPIC = 4;

const themeOf = new Map(THEMES.flatMap(([id, , , from]) => from.split(' ').map(key => [key, id])));
const levelOfWord = new Map((await readFile(new URL('source/cefr-levels.tsv', root), 'utf8')).split(/\r?\n/)
  .filter(line => line && !line.startsWith('#')).map(line => line.split('\t')).map(([word, level]) => [word, level.toLowerCase()]));

const problems = [];
const placed = Object.fromEntries(LEVELS.map(level => [level, new Map()])); // level -> theme -> [{ word, vi }]
const seen = new Set();
for (const level of LEVELS) {
  let topic = null;
  for (const raw of (await readFile(new URL(`topics/${level}.txt`, root), 'utf8')).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('@')) {
      const id = line.slice(1).split('|')[0].trim();
      topic = themeOf.get(`${level}:${id}`);
      if (!topic) problems.push(`no theme for ${level}:${id}`);
      continue;
    }
    for (const item of line.split(';').map(part => part.trim()).filter(Boolean)) {
      const at = item.indexOf('=');
      const word = item.slice(0, at).trim().toLowerCase(); const vi = item.slice(at + 1).trim();
      if (seen.has(word)) problems.push(`"${word}" appears twice`);
      seen.add(word);
      const target = levelOfWord.get(word) ?? level;
      if (!LEVELS.includes(target)) { problems.push(`"${word}" has level ${target}`); continue; }
      const themes = placed[target];
      if (!themes.has(topic)) themes.set(topic, []);
      themes.get(topic).push({ word, vi });
    }
  }
}

const output = {};
for (const level of LEVELS) {
  const topics = [];
  const more = [];
  for (const [id, vi, en] of THEMES) {
    const items = placed[level].get(id) ?? [];
    if (!items.length) continue;
    if (items.length < MIN_TOPIC) more.push(...items); else topics.push({ id, vi, en, items });
  }
  if (more.length >= MIN_TOPIC) topics.push({ id: MORE[0], vi: MORE[1], en: MORE[2], items: more });
  else if (more.length) topics.at(-1).items.push(...more); // too few for their own topic: join the last theme
  const words = topics.reduce((sum, topic) => sum + topic.items.length, 0);
  output[level] = [
    `# ${level.toUpperCase()} · CEFR-J level (CONTENT-010; words CEFR-J does not list keep their NGSL/NAWL band). Vietnamese glosses are AI-authored.`,
    '# Format: "@id | Vietnamese title | English title" then "word=gloss" items separated by ";". Regenerated by scripts/relevel-word-topics.mjs.',
    '',
    ...topics.flatMap(topic => [`@${topic.id} | ${topic.vi} | ${topic.en}`, topic.items.map(item => `${item.word}=${item.vi}`).join('; '), '']),
  ].join('\n');
  console.log(`${level}: ${words} words, ${topics.length} topics (${topics.map(topic => `${topic.id} ${topic.items.length}`).join(', ')})`);
}

// Example replacements are keyed "level|word": a general word that moved takes its new level.
const newLevel = new Map(LEVELS.flatMap(level => [...placed[level].values()].flat().map(item => [item.word, level])));
const replacementsFile = new URL('example-replacements.txt', root);
let moved = 0;
const replacements = (await readFile(replacementsFile, 'utf8')).split('\n').map(line => {
  if (!line || line.startsWith('#')) return line;
  const [level, word, ...rest] = line.split('|');
  if (!LEVELS.includes(level)) return line;
  const target = newLevel.get(word);
  if (!target) { problems.push(`example replacement for unknown word "${word}"`); return line; }
  if (target !== level) moved++;
  return [target, word, ...rest].join('|');
}).join('\n');
console.log(`example replacements: ${moved} lines take a new level`);

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
if (!check) {
  for (const level of LEVELS) await writeFile(new URL(`topics/${level}.txt`, root), output[level]);
  await writeFile(replacementsFile, replacements);
}
