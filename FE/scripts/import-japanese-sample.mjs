import { mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

// Explicit, pinned sample import. Never run in tests or on application startup.
const revision = '0d1d3410bec90bd4098a7c72de820543cb4f707c';
const base = `https://raw.githubusercontent.com/evanclan/OpenJLPT/${revision}/`;
const directory = new URL('../src/features/japanese/data/', import.meta.url);
const characters = [...'一国年本中東山川水木'];
// AI translations are deliberately unreviewed and must receive human review.
const translations = {
  一: ['một', 'Đây là nhà hàng Ấn Độ tốt nhất Tokyo.'],
  国: ['quốc gia', 'Ở đất nước của bạn, người ta nói ngôn ngữ nào?'],
  年: ['năm', 'Chúc năm nay cũng là một năm tốt đẹp.'],
  本: ['sách; gốc', 'Xin đừng đặt sách ngược.'],
  中: ['bên trong; giữa', 'Hãy ăn bên ngoài thay vì trong lều.'],
  東: ['phía đông', 'Thành phố đó nằm ở phía đông London.'],
  山: ['núi', 'Ngọn núi đó cao bao nhiêu?'],
  川: ['sông', 'Con sông đó không sạch lắm.'],
  水: ['nước', 'Có vẻ đầu gối của tôi bị tràn dịch.'],
  木: ['cây; gỗ', 'Cây đó trĩu quả.'],
};
const files = await Promise.all(['data/json/kanji/n5.json', 'data/json/vocab/n5.json', 'data/json/meta.json', 'NOTICE.md', 'LICENSE'].map(async path => {
  const response = await fetch(base + path, { signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  const text = await response.text();
  return { path, text, sha256: createHash('sha256').update(text).digest('hex') };
}));
const kanji = JSON.parse(files[0].text);
const words = JSON.parse(files[1].text);
const records = characters.map(character => {
  const source = kanji.find(item => item.character === character);
  const word = words.find(item => item.word === character && item.examples.some(example => example.furigana));
  if (!source || !word) throw new Error(`Missing source ${character}`);
  const example = word.examples.find(item => item.furigana);
  return { source, word, example, meaningVi: translations[character][0], sentenceVi: translations[character][1], review_status: 'ai-generated' };
});
await mkdir(directory, { recursive: true });
await writeFile(new URL('sample-source.json', directory), JSON.stringify({ revision, catalogCount: kanji.length, metadata: JSON.parse(files[2].text), fetchedAt: new Date().toISOString(), files: files.map(({ path, sha256 }) => ({ path, sha256 })), records }, null, 2) + '\n');
await writeFile(new URL('NOTICE.md', directory), files[3].text);
await writeFile(new URL('LICENSE', directory), files[4].text);
console.log(`Imported ${records.length} sample records from ${kanji.length} catalog entries at ${revision}`);
