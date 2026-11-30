export function normalizeDictation(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/['’‘]/g, "").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}
export function matchesDictation(answer: string, sentence: string) {
  return answer.length <= 500 && normalizeDictation(answer) !== "" && normalizeDictation(answer) === normalizeDictation(sentence);
}
