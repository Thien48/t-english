import { toHiragana, type catalog } from './catalog';
import { coreReadings } from './kanji-sheets';

// Kana stems of the readings a kanji sheet shows (ひと- → ひと, みっ.つ → みっ). Rare readings stay out of the game.
const coreStems = new Map([...coreReadings].map(([id, readings]) => [id, new Set([...readings].map(reading => toHiragana(reading.replaceAll('-', '').split('.')[0])))]));
export function isCoreReading(itemId: string, stem: string) { return coreStems.get(itemId)?.has(toHiragana(stem.replaceAll('-', ''))) ?? false; }

export type Category = 'On' | 'Kun';
export type GameTarget = { id: string; item: (typeof catalog)[number]; kind: Category; answers: string[] };
export type Outcome = 'correct' | 'incorrect' | 'skipped' | 'timed-out';
export type GameResult = { target: GameTarget; submitted: string; outcome: Outcome };

const kanaRows = [
  ['あいうえお', ['a','i','u','e','o']], ['かきくけこ', ['ka','ki','ku','ke','ko']],
  ['がぎぐげご', ['ga','gi','gu','ge','go']], ['さしすせそ', ['sa','shi','su','se','so']],
  ['ざじずぜぞ', ['za','ji','zu','ze','zo']], ['たちつてと', ['ta','chi','tsu','te','to']],
  ['だぢづでど', ['da','ji','zu','de','do']], ['なにぬねの', ['na','ni','nu','ne','no']],
  ['はひふへほ', ['ha','hi','fu','he','ho']], ['ばびぶべぼ', ['ba','bi','bu','be','bo']],
  ['ぱぴぷぺぽ', ['pa','pi','pu','pe','po']], ['まみむめも', ['ma','mi','mu','me','mo']],
  ['やゆよ', ['ya','yu','yo']], ['らりるれろ', ['ra','ri','ru','re','ro']],
  ['わゐゑを', ['wa','wi','we','wo']], ['ゔ', ['vu']],
] as const;
const syllables = new Map<string, string>(kanaRows.flatMap(([chars, values]) => [...chars].map((char, index) => [char, values[index]])));

// Deterministic transliteration of source kana, not new dictionary readings.
// Literal vowels are retained (こう -> kou, おお -> oo); macrons are not expanded.
export function kanaToRomaji(input: string): string | null {
  const chars = [...toHiragana(input.normalize('NFKC'))];
  let result = '';
  for (let index = 0; index < chars.length; index++) {
    const char = chars[index], next = chars[index + 1];
    if (char === 'ん') { result += next && /^[あいうえおやゆよ]$/.test(next) ? "n'" : 'n'; continue; }
    if (char === 'っ') {
      const consonant = syllables.get(next)?.[0];
      if (!consonant || /[aeioun]/.test(consonant)) return null;
      result += consonant;
      continue;
    }
    if (char === 'ー') { const vowel = result.match(/[aeiou]$/)?.[0]; if (!vowel) return null; result += vowel; continue; }
    let syllable = syllables.get(char);
    if (!syllable) return null;
    if (next && 'ゃゅょ'.includes(next)) {
      const ending = { ゃ: 'a', ゅ: 'u', ょ: 'o' }[next as 'ゃ' | 'ゅ' | 'ょ'];
      if (!syllable.endsWith('i')) return null;
      syllable = syllable === 'shi' ? `sh${ending}` : syllable === 'chi' ? `ch${ending}` : syllable === 'ji' ? `j${ending}` : `${syllable.slice(0, -1)}y${ending}`;
      index++;
    }
    result += syllable;
  }
  return result || null;
}

export function normalizeAnswer(value: string) { return toHiragana(value.normalize('NFKC').trim().toLowerCase().replaceAll('’', "'")); }
export function acceptsAnswer(target: GameTarget, submitted: string): boolean {
  const answer = normalizeAnswer(submitted);
  return !!answer && target.answers.some(kana => answer === kana || answer === kanaToRomaji(kana));
}

export function buildTargets(items: typeof catalog, category: Category | 'mixed'): GameTarget[] {
  return items.flatMap(item => (['On', 'Kun'] as const).flatMap(kind => {
    const answers = [...new Set(item.readings.filter(reading => reading.kind === kind && !reading.exceptional && isCoreReading(item.id, reading.stem)).map(reading => reading.answer))];
    return (category === 'mixed' || kind === category) && answers.length ? [{ id: `${item.id}-${kind}`, item, kind, answers }] : [];
  }));
}
export function shuffleTargets(targets: GameTarget[], random = Math.random): GameTarget[] {
  const shuffled = [...targets];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}
export function retryTargets(results: GameResult[]): GameTarget[] {
  return [...new Map(results.filter(result => result.outcome !== 'correct').map(result => [result.target.id, result.target])).values()];
}
export function roundSummary(results: GameResult[]) {
  const correct = results.filter(result => result.outcome === 'correct').length;
  return { correct, total: results.length, percent: results.length ? Math.round(correct / results.length * 100) : 0 };
}

export type GamePhase = 'playing' | 'hit' | 'feedback' | 'paused' | 'results';
export type RoundState = {
  targets: GameTarget[]; index: number; phase: GamePhase; resumePhase: 'playing' | 'feedback' | 'hit';
  draft: string; results: GameResult[]; duration: number; remaining: number;
};
export type RoundAction = { type: 'draft'; value: string } | { type: 'submit'; value: string }
  | { type: 'skip' } | { type: 'tick'; elapsed: number } | { type: 'next' } | { type: 'pause' } | { type: 'resume' };
export function createRound(targets: GameTarget[], seconds = 0): RoundState {
  return { targets, index: 0, phase: targets.length ? 'playing' : 'results', resumePhase: 'playing', draft: '', results: [], duration: seconds * 1000, remaining: seconds * 1000 };
}
export function roundReducer(state: RoundState, action: RoundAction): RoundState {
  if (action.type === 'pause' && (state.phase === 'playing' || state.phase === 'feedback' || state.phase === 'hit')) return { ...state, phase: 'paused', resumePhase: state.phase };
  if (action.type === 'resume' && state.phase === 'paused') return { ...state, phase: state.resumePhase };
  if (action.type === 'next' && (state.phase === 'feedback' || state.phase === 'hit')) {
    return { ...state, index: state.index + 1, draft: '', remaining: state.duration, phase: state.index + 1 === state.targets.length ? 'results' : 'playing' };
  }
  if (state.phase !== 'playing') return state;
  if (action.type === 'draft') return { ...state, draft: action.value };
  if (action.type === 'tick' && state.duration) {
    const remaining = Math.max(0, state.remaining - Math.max(0, action.elapsed));
    if (remaining) return { ...state, remaining };
    return { ...state, remaining, phase: 'feedback', results: [...state.results, { target: state.targets[state.index], submitted: state.draft, outcome: 'timed-out' }] };
  }
  if (action.type === 'submit' || action.type === 'skip') {
    const submitted = action.type === 'submit' ? action.value : state.draft;
    if (action.type === 'submit' && !normalizeAnswer(submitted)) return state;
    const outcome: Outcome = action.type === 'skip' ? 'skipped' : acceptsAnswer(state.targets[state.index], submitted) ? 'correct' : 'incorrect';
    return { ...state, phase: outcome === 'correct' ? 'hit' : 'feedback', results: [...state.results, { target: state.targets[state.index], submitted, outcome }] };
  }
  return state;
}
