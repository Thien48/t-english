/**
 * Splits a one-paragraph grammar explanation into short, scannable lines.
 * A line may carry a label ("Loại 1:") and an example taken from a trailing parenthesis ("(If it rains, we'll stay home)").
 * The pieces always join back to the original text, so nothing is lost or invented.
 */
export type RuleLine = { label?: string; text: string; example?: string };

const SENTENCE_END = /(?<=[.!?。！？])\s+(?=\*{0,2}[\p{Lu}"“(])/u;
const LABEL = /^([^:：,;()*]{2,40}?)[:：]\s+([\s\S]+)$/u;
const EXAMPLE = /^([\s\S]*\S)\s*\(([^()]+)\)([.!?。]?)$/u;

const looksLikeExample = (text: string) => /^[\x20-\x7E‘’“”]+$/.test(text) && text.split(" ").length >= 3 && text.length >= 14 && (text.match(/,/g)?.length ?? 0) <= 1;

export function ruleLines(text: string): RuleLine[] {
  return text.trim().split(SENTENCE_END).map(sentence => {
    let rest = sentence.trim(), label: string | undefined;
    const labelled = LABEL.exec(rest);
    if (labelled) { label = labelled[1]; rest = labelled[2]; }
    const withExample = EXAMPLE.exec(rest);
    if (withExample && looksLikeExample(withExample[2])) return { label, text: `${withExample[1]}${withExample[3]}`, example: withExample[2] };
    return { label, text: rest };
  });
}
