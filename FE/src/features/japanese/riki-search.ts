import type { RikiWord } from './riki-n5';
import { kanaKey } from './romaji';

function searchKey(text: string) {
  return kanaKey(text).toLowerCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').normalize('NFC');
}

export function matchesRikiWord(word: RikiWord, query: string) {
  const term = searchKey(query);
  return [word.kanji ?? '', word.kana, word.meaning].some(text => searchKey(text).includes(term));
}
