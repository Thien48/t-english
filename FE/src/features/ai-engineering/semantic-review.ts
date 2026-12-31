import { createHash } from "node:crypto";

export type LanguageIssue = { rule: string; found: string; suggestion: string };
const rules = [
  {rule:"ambiguous-reject", pattern:/\bbác\s+(?:thay đổi|bản sửa|kết quả|patch)\b/iu, suggestion:"Dùng 'từ chối bản sửa' hoặc 'bác bỏ kết quả' theo hành động cần diễn đạt."},
  {rule:"worker-race-role",pattern:/\bworker\s+(?:thắng|thua)\b/iu,suggestion:"Nêu worker ghi thành công hoặc worker gặp xung đột khi INSERT."},
  {rule:"literal-dynamic-action",pattern:/hành động động/iu,suggestion:"Nêu model quyết định bước tiếp theo dựa trên mục tiêu và observation."},
  {rule:"mixed-language-fragment",pattern:/(?<![\p{L}\p{N}_])(?:under-count số|need coverage|declare fix)(?![\p{L}\p{N}_])/iu,suggestion:"Viết thành cụm tiếng Việt rõ nghĩa, giữ đúng thuật ngữ kỹ thuật."},
  {rule:"unfinished-question",pattern:/\b(?:Parent|Worker|Input|Output|Kết quả)\s+nên\s*\?/iu,suggestion:"Nêu hành động hoặc dữ liệu người học cần lựa chọn."},
] as const;

// Only high-signal regressions. These rules detect known awkward patterns,
// NOT grammatical correctness, source truth, or whether a quiz key is unique.
export function findLanguageIssues(text: string): LanguageIssue[] {
  const prose=text.normalize("NFC").replace(/```[\s\S]*?```|`[^`]*`|https?:\/\/\S+/gu," ");
  return rules.flatMap(rule=>{
    const match=rule.pattern.exec(prose);
    return match ? [{rule:rule.rule,found:match[0],suggestion:rule.suggestion}] : [];
  });
}

export const semanticDimensions = ["language","context","correctness","explanation","pedagogy"] as const;
type Dimension = typeof semanticDimensions[number];
type Status = "pass" | "fail" | "incomplete";
export type SemanticItem = { id:string; hash:string; kind:"quiz"|"theory"; answer?:number };
export type SemanticVerdict = { id:string; hash:string; verdict:Status; selectedAnswer?:number; checks:Record<Dimension,Status>; notes:string };
export type SemanticReport = { reviewer:string; items:SemanticVerdict[] };

export function semanticHash(value:unknown):string {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

// A receipt binds review to one content revision. This is a coverage/consistency
// gate, not a claim that the reviewer is infallible or independent.
export function verifySemanticReport(expected:readonly SemanticItem[], report:SemanticReport):string[] {
  const problems:string[]=[];
  if(!report?.reviewer?.trim()||!Array.isArray(report.items))return ["Missing reviewer or items"];
  const seen=new Set<string>();
  const known=new Map(expected.map(item=>[item.id,item]));
  for(const verdict of report.items){
    const item=known.get(verdict.id);
    if(!item||seen.has(verdict.id)){problems.push(verdict.id+": unknown or duplicate receipt");continue;}
    seen.add(verdict.id);
    if(verdict.hash!==item.hash)problems.push(item.id+": stale content/source hash");
    if(item.kind==="quiz"&&verdict.selectedAnswer!==item.answer)problems.push(item.id+": independent answer differs from key");
    if(verdict.verdict!=="pass"||semanticDimensions.some(dim=>verdict.checks?.[dim]!=="pass"))problems.push(item.id+": failed or incomplete semantic dimension");
    if(!verdict.notes?.trim())problems.push(item.id+": missing concrete review reason");
  }
  for(const item of expected)if(!seen.has(item.id))problems.push(item.id+": not reviewed");
  return problems;
}
