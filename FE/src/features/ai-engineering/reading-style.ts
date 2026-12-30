// A sentence may begin with a case-sensitive API value, code identifier,
// sampling parameter, metric, file path or quoted literal. Preserve that exact
// spelling instead of uppercasing mechanically.
const literalWords = new Set(["auto","none","required","required/any","any","refusal","initialize","stdio","removed","denied","deny","blocked","incomplete","completed","ok","error","description","references","assert","tool-loop","agent-loop"]);
const literalPattern = /^(?:[a-z][a-zA-Z0-9]*(?:_[a-zA-Z0-9]+)+|[a-z]+[A-Z][a-zA-Z0-9]*|top-[kp](?:=.*)?|[a-z]+[@^][a-z0-9]+|(?:tools|resources|prompts|notifications|server|client|sampling|roots|logging|scripts|references|assets)\/[^\s]+|[a-z0-9-]+\.(?:ts|tsx|js|mjs|py|json|md|xml|yaml|yml))$/u;

export function beginsWithTechnicalLiteral(text: string): boolean {
  if (/^(?:https?:\/\/|mailto:)/u.test(text.trim())) return true;
  const first=text.trim().match(/^[^\s,;:()]+/u)?.[0]?.replace(/[.!?]+$/u,"")??"";
  return literalWords.has(first) || literalPattern.test(first) || /^[`"'“‘]/u.test(first);
}

const dependentComma = /^(?:hoặc|vẫn|do đó)(?=\s|[,;:])/iu;
const dependentSentence = /^(?:nó|đó là)(?=\s|[,;:])/iu;
export function hasDanglingContinuation(text: string): boolean {
  return dependentComma.test(text.trimStart()) || dependentSentence.test(text.trimStart());
}

function upperInitial(text: string): string {
  if (!/^\p{Ll}/u.test(text) || beginsWithTechnicalLiteral(text)) return text;
  return text[0].toLocaleUpperCase("vi")+text.slice(1);
}

export function polishReadingRow(text: string): string {
  if (!text.trim()) return text;
  const trimmed=text.trim();
  if (/^(?:https?:\/\/|mailto:)\S+$/u.test(trimmed)) return trimmed;
  const prose=upperInitial(trimmed);
  // A semicolon is not the terminal mark of a standalone reading bullet.
  if (prose.endsWith(";")) return prose.slice(0,-1)+".";
  if (/[.!?…:](?:["'”’\)\]]*)$/u.test(prose)) return prose;
  return prose+".";
}

// Explicit independent bullets get capitalization and terminal punctuation.
// If an authored line begins with a dangling connective/pronoun, retain it
// with its parent instead of manufacturing an independent idea.
export function polishAuthoredReading(text: string): string {
  if (!text.trim()) return text;
  const rows: string[]=[];
  for (const raw of text.split(/\r?\n/u)) {
    const line=raw.trim();
    if(!line)continue;
    const last=rows.at(-1);
    if (last && hasDanglingContinuation(line)) {
      const stem=last.replace(/[;.]$/u,"");
      const sep=dependentComma.test(line)?", ":". ";
      rows[rows.length-1]=stem+sep+(dependentComma.test(line)?line[0].toLocaleLowerCase("vi")+line.slice(1):upperInitial(line));
    } else rows.push(line);
  }
  return rows.map(polishReadingRow).join("\n");
}

// Legacy descriptions (e.g. diagram tooltips) still contain source-controlled
// semicolons. Format for the reading UI without altering the exact source.
export function polishRenderedRows(rows: string[]): string[] {
  const result:string[]=[];
  for (const row of rows) {
    const previous=result.at(-1);
    if(previous?.endsWith(";") && hasDanglingContinuation(row)) {
      const joined=polishAuthoredReading(previous+"\n"+row);
      result[result.length-1]=joined;
    } else result.push(row);
  }
  return result.map(polishReadingRow);
}
