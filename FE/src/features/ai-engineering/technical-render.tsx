import { Fragment } from "react";
import { AttentionNote, GlossaryNote, type Concept } from "./concept-note";
import styles from "./concept-note.module.css";
import ruleStyles from "@/components/rule-text.module.css";
import { definitionHead, splitReadingPassage } from "./reading-passage";
import { polishRenderedRows } from "./reading-style";
export { splitReadingPassage } from "./reading-passage";

export type Match = { concept: Concept; names: string[]; code?: boolean };
type Segment =
  | { kind: "text" | "code" | "attention" | "definition"; text: string }
  | { kind: "concept"; text: string; concept: Concept; code: boolean };

// Code-form identifiers need semantic <code> even when no verified definition
// exists. Deliberately exclude ordinary hyphenated words/acronyms and whole URLs.
const emphasizedTerms = ["JSON Schema","Harness","LLM","RAG","MCP","A2A","MRR","BM25","HNSW","RRF","Recall@k","Precision@k","Pass@k","Pass^k","SDK","SLO","OCR","STT","TTS","WER","context window","prompt injection","structured output","fine-tuning","self-attention","Transformer","tokenizer","embedding","idempotency key","circuit breaker","groundedness","reranking","vector index","vector search","canary release","checkpoint","orchestrator-workers","agentic RAG","context engineering","dead-letter queue","MaxTurnsExceeded"];
const codePattern = "[A-Za-z][A-Za-z0-9]*(?:_[A-Za-z0-9]+)+|[a-z][a-z0-9]*(?:[A-Z][A-Za-z0-9]*)+|(?:tools|resources|prompts|notifications|server|client|sampling|roots|logging)/[a-zA-Z][a-zA-Z0-9_]*|SKILL\\.md";
const codeExpression = new RegExp(`^(?:${codePattern})$`, "u");
const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Definition heads in authored prose get typographic emphasis even without
// a glossary entry. They never acquire a fabricated definition or a button.
export function segmentTechnicalText(
  text: string,
  terms: Match[] = [],
  seen = new Set<string>(),
  attentionNote?: string,
): Segment[] {
  const byName = new Map<string, Match>();
  for (const term of terms) for (const name of term.names) byName.set(name.toLocaleLowerCase("en"), term);
  const definitionNames = new Set(Array.from(new Intl.Segmenter("vi", {granularity:"sentence"}).segment(text), entry=>definitionHead(entry.segment.trim()))
    .filter((head): head is string=>Boolean(head)).map(head=>head.toLocaleLowerCase("en")));
  const emphasizing = new Set([...definitionNames, ...emphasizedTerms.map(term=>term.toLocaleLowerCase("en"))]);
  const choices = [...byName.keys(), ...emphasizing, ...(attentionNote ? [attentionNote] : [])]
    .sort((a,b) => b.length - a.length).map(escapeRegex);
  // Match authored phrases and machine identifiers separately so the latter
  // remain case-sensitive (the camelCase pattern must not match normal words).
  const bounded=(body:string)=>`(?<![\\p{L}\\p{N}\\p{M}_])(?:${body})(?![\\p{L}\\p{N}\\p{M}_])`;
  const matchedTerms = choices.length ? Array.from(text.matchAll(new RegExp(bounded(choices.join("|")),"giu"))) : [];
  const matchedCodes = Array.from(text.matchAll(new RegExp(bounded(codePattern),"gu")));
  const segments: Segment[] = [];
  let cursor = 0;
  for (const matched of [...matchedTerms,...matchedCodes].sort((a,b)=>a.index-b.index || b[0].length-a[0].length)) {
    const value = matched[0];
    const index = matched.index;
    if(index<cursor) continue;
    const normalized=value.toLocaleLowerCase("en");
    const note = byName.get(normalized);
    const isAttention = value === attentionNote;
    const isCode = codeExpression.test(value) || Boolean(note?.code && !value.includes(" "));
    const type = isAttention && !seen.has("Attention") ? "attention" : note && !seen.has(note.concept.term) ? "concept" : isCode ? "code" : emphasizing.has(normalized) && !seen.has(normalized) ? "definition" : "text";
    if (index > cursor) segments.push({kind:"text", text:text.slice(cursor,index)});
    if (type === "concept" && note) {
      seen.add(note.concept.term);
      segments.push({kind:"concept", text:value, concept:note.concept, code:isCode});
    } else {
      if (type === "attention") seen.add("Attention");
      if (type === "definition") seen.add(normalized);
      segments.push({kind: type === "concept" ? "text" : type, text:value});
    }
    cursor = index + value.length;
  }
  if (cursor < text.length) segments.push({kind:"text", text:text.slice(cursor)});
  return segments;
}

export function renderSegments(segments: Segment[]) {
  return segments.map((segment, index) => {
    if (segment.kind === "concept") return <GlossaryNote key={index} concept={segment.concept} label={segment.text} chip={false} codeStyle={segment.code} />;
    if (segment.kind === "attention") return <AttentionNote key={index} label={segment.text}/>;
    if (segment.kind === "definition") return <strong key={index} className={styles.definitionTerm}>{segment.text}</strong>;
    if (segment.kind === "code") return <code key={index} className={styles.inlineCode}>{segment.text}</code>;
    return <Fragment key={index}>{segment.text}</Fragment>;
  });
}


export function InlineTerms({text, terms = [], attentionNote}: {text: string; terms?: Match[]; attentionNote?: string}) {
  return <span className={styles.inlineReading}>{renderSegments(segmentTechnicalText(text,terms,new Set(),attentionNote))}</span>;
}

// Reuse the Japanese/English grammar rule-text row style. No unrelated changes
// to that shared renderer; AI uses the same thin left rule with its own notes.
export function ReadingRows({text, terms = [], attentionNote, className}: {
  text: string; terms?: Match[]; attentionNote?: string; className?: string;
}) {
  const seen = new Set<string>();
  const paragraphs=polishRenderedRows(splitReadingPassage(text)).map(row=>segmentTechnicalText(row,terms,seen,attentionNote));
  return <ul className={[ruleStyles.lines, styles.readingPassage, className].filter(Boolean).join(" ")} data-technical-passage>{paragraphs.map((segments,i)=><li key={i} className={styles.readingRow} data-reading-row><span>{renderSegments(segments)}</span></li>)}</ul>;
}
