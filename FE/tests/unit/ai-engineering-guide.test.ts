import { describe, expect, it } from "vitest";
import { guideHref, resolveGuide } from "@/features/ai-engineering/guide";
import content from "@/features/ai-engineering/content.json";
import capitalization from "@/features/ai-engineering/capitalization-study.json";
import anthropic from "@/features/ai-engineering/anthropic-coverage.json";
import comparisons from "@/features/ai-engineering/anthropic-comparisons.json";
import audit from "@/features/ai-engineering/source-audit.json";
import topicDiagrams from "@/features/ai-engineering/topic-diagrams.json";
import ladders from "@/features/ai-engineering/question-ladders.json";
import practice from "@/features/ai-engineering/agent-practice.json";
import beginner from "@/features/ai-engineering/beginner-content.json";
import deep from "@/features/ai-engineering/deep-content.json";
import diagrams from "@/features/ai-engineering/diagrams.json";

describe("AI engineering guide", () => {
  it("maps the bounded Anthropic source review to original lessons without replacing them", () => {
    expect(anthropic.sources).toHaveLength(73);
    expect(anthropic.cards).toHaveLength(29);
    expect(new Set(anthropic.sources.map(source => source.id)).size).toBe(anthropic.sources.length);
    expect(new Set(anthropic.sources.map(source => source.url)).size).toBe(anthropic.sources.length);
    expect(anthropic.sources.filter(source => source.status === "compared").map(source => source.id)).toEqual(["claude-prompting-best-practices", "citations"]);
    const ids = new Set(anthropic.sources.map(source => source.id));
    for (const card of anthropic.cards) {
      expect(resolveGuide({module: card.module, topic: String(card.topic)})).toBeTruthy();
      expect(card.what.length).toBeGreaterThan(120);
      expect(card.flow.length).toBeGreaterThanOrEqual(4);
      expect(card.example.length).toBeGreaterThan(40);
      expect(card.answer.length).toBeGreaterThan(40);
      expect(card.lab.length).toBeGreaterThan(30);
      expect(card.refs.every(id => ids.has(id))).toBe(true);
      for(const ref of card.refs) {
        const source = anthropic.sources.find(s => s.id === ref);
        expect(source?.topics).toContain(card.module+"/"+card.topic);
      }
    }
    for (const source of anthropic.sources) {
      const url = new URL(source.url);
      expect(url.protocol).toBe("https:");
      expect(["platform.claude.com", "www.anthropic.com"]).toContain(url.hostname);
      expect(source.note.length).toBeGreaterThan(20);
    }
    expect(new Set(anthropic.cards.map(c => c.module)).size).toBe(11);
  });
  it("preserves both approved approaches and the Claude-native compatibility constraint", () => {
    expect(comparisons.map(c=>c.id)).toEqual(["prompt-order","rag-citations"]);
    for (const c of comparisons) {
      expect(resolveGuide({module:c.module,topic:String(c.topic)})).toBeTruthy();
      expect(c.choices).toHaveLength(2);
      expect(c.choices.every(choice=>choice.steps.length===4 && choice.tradeoff.length>25)).toBe(true);
    }
    expect(comparisons[1].intro).toContain("không thể bật đồng thời");
    expect(anthropic.sources.some(source=>source.status==="pending_scope")).toBe(false);
  });
  it("preserves every topic and source with a bookmarkable link", () => {
    expect(content.sections).toHaveLength(11);
    expect(content.refs).toHaveLength(37);
    expect(content.sections.flatMap(section => section.cards)).toHaveLength(57);
    const ids = new Set(content.refs.map(ref => ref[0]));
    for (const section of content.sections) {
      const moduleId = section.n as keyof typeof deep;
      expect(deep[moduleId]).toHaveLength(section.cards.length);
      expect(diagrams[moduleId].width).toBeGreaterThan(0);
      expect(diagrams[moduleId].alt).toContain("Nhánh lỗi");
      for (const id of section.src.split(" · ")) expect(ids.has(id)).toBe(true);
      section.cards.forEach((card, i) => {
        expect(card).toHaveLength(5);
        const lesson = deep[moduleId][i];
        expect(lesson.code).toBe(card[0]);
        expect(lesson.steps.length).toBeGreaterThanOrEqual(3);
        expect(lesson.concept.length).toBeGreaterThan(50);
        expect(lesson.input && lesson.output && lesson.check).toBeTruthy();
        expect(card.every(Boolean)).toBe(true);
        expect(resolveGuide({ module: section.n, topic: String(i + 1) })?.topic).toBe(i + 1);
      });
    }
    expect(content.refs.every(ref => new URL(ref[2]).protocol === "https:")).toBe(true);
  });
  it("has an original beginner walkthrough and an independent challenge for every lesson", () => {
    const unique = new Set<string>();
    for (const section of content.sections) {
      const id = section.n as keyof typeof beginner;
      expect(beginner[id]).toHaveLength(section.cards.length);
      section.cards.forEach((card, i) => {
        const lesson = beginner[id][i];
        expect(lesson.code).toBe(card[0]);
        expect(lesson.scenario.length).toBeGreaterThan(30);
        expect(lesson.explanation.length).toBeGreaterThan(150);
        expect(lesson.walkthrough.length).toBeGreaterThan(150);
        expect(lesson.question).not.toBe(lesson.challenge.question);
        expect(lesson.answer.length).toBeGreaterThan(20);
        expect(lesson.challenge.hint.length).toBeGreaterThan(15);
        expect(lesson.challenge.answer.length).toBeGreaterThan(60);
        expect(unique.has(lesson.challenge.question)).toBe(false);
        unique.add(lesson.challenge.question);
      });
    }
    expect(unique.size).toBe(57);
  });
  it("covers every Agent topic with a production scenario and evidence artifact", () => {
    const agent = content.sections.find(section => section.n === "G4");
    expect(Object.keys(practice)).toEqual(agent?.cards.map(card => card[0]));
    for (const entry of Object.values(practice)) {
      expect(entry.blocks.length).toBeGreaterThanOrEqual(4);
      expect(entry.intro.length).toBeGreaterThan(60);
      expect(entry.artifact.length).toBeGreaterThan(20);
    }
    expect(practice.A01.blocks.map(block => block[0]).join(" ")).toContain("Max iterations");
    expect(JSON.parse(practice.A01.artifact).status).toBe("incomplete");
    expect(practice.A01.snippet).toContain("no_progress");
    expect(practice.A08.artifact).toContain("trace_id=");
  });
  it("pairs every lesson with two progressively deeper real-world engineering questions", () => {
    const unique = new Set<string>();
    for (const section of content.sections) {
      const id = section.n as keyof typeof ladders;
      expect(ladders[id]).toHaveLength(section.cards.length);
      section.cards.forEach((card, i) => {
        const ladder = ladders[id][i];
        expect(ladder.code).toBe(card[0]);
        expect(ladder.scenario.length).toBeGreaterThan(30);
        expect(ladder.questions).toHaveLength(2);
        for (const entry of ladder.questions) {
          expect(entry.question.length).toBeGreaterThan(20);
          expect(entry.answer.length).toBeGreaterThan(100);
          expect(unique.has(entry.question)).toBe(false);
          unique.add(entry.question);
        }
      });
    }
    expect(unique.size).toBe(114);
  });
  it("has a distinct, semantically grouped topic diagram for all 57 lessons", () => {
    const titles = new Set<string>();
    for (const section of content.sections) {
      const id = section.n as keyof typeof topicDiagrams;
      expect(topicDiagrams[id]).toHaveLength(section.cards.length);
      section.cards.forEach((card, i) => {
        const diagram = topicDiagrams[id][i];
        expect(diagram.code).toBe(card[0]);
        expect(titles.has(diagram.title)).toBe(false);
        titles.add(diagram.title);
        expect(diagram.stages.length).toBeGreaterThanOrEqual(3);
        expect(diagram.branch.length).toBeGreaterThan(30);
        for (const stage of diagram.stages) {
          expect(["sequence", "group", "choice"]).toContain(stage.mode);
          expect(stage.label.length).toBeGreaterThan(1);
          expect(stage.nodes.length).toBeGreaterThan(0);
          expect(stage.nodes.every(n => n.title && n.detail)).toBe(true);
        }
      });
    }
    expect(titles.size).toBe(57);
    expect(JSON.stringify(topicDiagrams["00"][0])).toContain("Masked self-attention");
    expect(JSON.stringify(topicDiagrams["00"][1])).toContain("Compact");
  });
  it("pins MCP 2026-07-28 and distinguishes deprecated client features from active elicitation", () => {
    const g3 = content.sections.find(section => section.n === "G3");
    expect(g3?.cards[2][3]).toContain("server/discover");
    expect(g3?.cards[3][2]).toContain("deprecated");
    expect(beginner.G3[3].explanation).toContain("Elicitation");
    expect(beginner.G3[3].explanation).toContain("Roots");
    expect(beginner.G3[3].explanation).toContain("Sampling");
    const discover = JSON.parse(deep.G3[2].input);
    expect(discover.method).toBe("server/discover");
    expect(discover.params._meta["io.modelcontextprotocol/protocolVersion"]).toBe("2026-07-28");
    const intermediate = JSON.parse(deep.G3[3].input);
    const retry = JSON.parse(deep.G3[3].output);
    expect(intermediate.result.resultType).toBe("input_required");
    expect(retry.id).not.toBe(intermediate.id);
    expect(retry.params.requestState).toBe(intermediate.result.requestState);
    expect(retry.params.inputResponses.passengers.action).toBe("accept");
    expect(JSON.stringify(topicDiagrams.G3[3])).toContain("MRTR");
    expect(content.refs.some(ref=>ref[2].endsWith("2026-07-28/deprecated"))).toBe(true);
    expect(audit.mcp.revision).toBe(discover.params._meta["io.modelcontextprotocol/protocolVersion"]);
    expect(audit.mcp.auditedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(audit.mcp.claims.filter(claim=>claim.status==="deprecated").map(claim=>claim.feature)).toEqual(["Roots","Sampling","Logging"]);
    expect(audit.mcp.claims.find(claim=>claim.feature==="Elicitation")?.status).toBe("active");
    expect(audit.mcp.claims.find(claim=>claim.feature==="initialize handshake")?.status).toBe("removed");
    expect(audit.mcp.sources.every(id=>content.refs.some(ref=>ref[0]===id))).toBe(true);
  });
  it("teaches capitalization with a controlled casing-only pair and no invented measurements", () => {
    expect(capitalization.variants[0].prompt).toBe(capitalization.variants[1].prompt.toUpperCase());
    expect(capitalization.experiment.join(" ")).toContain("chưa chạy model thật");
    expect(capitalization.blocks[1].text).toContain("lowercase normalization");
    expect(audit.promptCapitalization.status).toContain("not run");
  });
  it("returns index by default and rejects unknown or invalid pages", () => {
    expect(resolveGuide({})).toBeNull();
    expect(resolveGuide({ module: "G1" })?.topic).toBe(1);
    for (const search of [{ module: "unknown" }, { module: "G1", topic: "0" }, { module: "G1", topic: "100" }, { module: "G1", topic: ["1", "2"] }, { topic: "1" }]) expect(resolveGuide(search)).toBeUndefined();
    expect(guideHref("G9", 2)).toBe("/ai-engineering?module=G9&topic=2");
  });
});

import productionLabs from "@/features/ai-engineering/production-labs.json";

describe("public Claude production labs", () => {
  it("links each independent worked scenario to a real lesson and public sources", () => {
    expect(productionLabs.labs).toHaveLength(10);
    expect(new Set(productionLabs.labs.map(lab => lab.id)).size).toBe(10);
    for (const lab of productionLabs.labs) {
      expect(resolveGuide({ module: lab.module, topic: String(lab.topic) })).toBeTruthy();
      expect(lab.flow.length).toBeGreaterThanOrEqual(4);
      expect(lab.fixture.length).toBeGreaterThan(30);
      expect(lab.result.length).toBeGreaterThan(30);
      expect(lab.question.length).toBeGreaterThan(30);
      expect(lab.lab).toContain("Python");
      for (const [, href] of lab.sources) {
        expect(new URL(href).protocol).toBe("https:");
        expect(new URL(href).hostname).not.toContain("skilljar");
      }
    }
  });
});

import { readFileSync } from "node:fs";
import { join } from "node:path";
import agentArchify from "@/features/ai-engineering/agent-archify-specs.json";
import agentDiagrams from "@/features/ai-engineering/agent-topic-diagrams.json";
describe("Agent Archify topic assets", () => {
  it("keeps eight distinct valid source candidates and matching static light/dark dimensions", () => {
    expect(Object.keys(agentArchify)).toEqual(["A01","A02","A03","A04","A05","A06","A07","A08"]);
    for (const [code, spec] of Object.entries(agentArchify)) {
      expect(spec.diagram_type).toBe("workflow");
      const ids = new Set(spec.nodes.map(node=>node.id));
      for (const edge of spec.edges) {
        expect(ids.has(edge.from)).toBe(true);
        expect(ids.has(edge.to)).toBe(true);
      }
      const metadata = agentDiagrams[code as keyof typeof agentDiagrams];
      expect(metadata.width).toBeGreaterThan(metadata.height);
      expect(metadata.title).toBe(topicDiagrams.G4.find(diagram=>diagram.code===code)?.title);
      for (const theme of ["light","dark"]) {
        const svg=readFileSync(join(process.cwd(),"public/ai-engineering/diagrams",code+"-"+theme+".svg"),"utf8");
        expect(svg).toContain(`viewBox="0 0 ${metadata.width} ${metadata.height}"`);
        expect(svg).not.toMatch(/<script\b/i);
      }
    }
    const edges=agentArchify.A01.edges.map(edge=>edge.from+"→"+edge.to);
    expect(edges).toEqual(expect.arrayContaining(["model→gate","gate→blocked","tool→obs","obs→ctrl","ctrl→model","ctrl→incomplete","model→evidence","evidence→done","evidence→ctrl"]));
  });
});

import glossary from "@/features/ai-engineering/concept-glossary.json";
import { scenarios,simulateStopPolicy } from "@/features/ai-engineering/stop-policy";
import stopSpec from "@/features/ai-engineering/harness-stop-spec.json";
import stopDiagram from "@/features/ai-engineering/harness-stop-diagram.json";
describe("concept explanations across theory and Harness stop policy",()=>{
  it("maps two distinct sourced explanations to all 57 course topics",()=>{
    const map: Record<string, {term:string;definition:string;mechanism:string;example:string;source:{title:string;url:string}}[]> = glossary;
    const keys = content.sections.flatMap(s=>s.cards.map((_,i)=>s.n+"/"+(i+1)));
    expect(Object.keys(map).sort()).toEqual(keys.sort());
    for(const key of keys){
      expect(map[key]).toHaveLength(2);
      expect(new Set(map[key].map(n=>n.term)).size).toBe(2);
      for(const n of map[key]){
        expect(n.definition.length).toBeGreaterThan(20);
        expect(n.mechanism.length).toBeGreaterThan(30);
        expect(n.example.length).toBeGreaterThan(25);
        expect(n.source.url).toMatch(/^https:\/\//);
      }
    }
  });
  it("stops early on consecutive stalls but honors the hard max even while progressing",()=>{
    const stuck=simulateStopPolicy(scenarios.stuck.observations,10,3);
    expect(stuck.reason).toBe("no_progress");expect(stuck.rows).toHaveLength(4);expect(stuck.evidence).toEqual(["L01"]);
    expect(simulateStopPolicy(scenarios.stuck.observations,10,2).rows).toHaveLength(3);
    const limit=simulateStopPolicy(scenarios.limit.observations,5,3);
    expect(limit.reason).toBe("max_iterations");expect(limit.rows).toHaveLength(5);
    expect(limit.rows.every(r=>r.stalls===0)).toBe(true);
  });
  it("never treats moving polling state as a stall; validates success in the final allowed turn",()=>{
    expect(simulateStopPolicy(scenarios.polling.observations,5,2).reason).toBe("completed");
    expect(simulateStopPolicy(scenarios.boundary.observations,5,3).reason).toBe("completed");
    expect(simulateStopPolicy(scenarios.denied.observations,10,3).status).toBe("blocked");
    expect(simulateStopPolicy(scenarios.denied.observations,10,3).rows).toHaveLength(2);
    expect(()=>simulateStopPolicy([],0,3)).toThrow();
  });
  it("shows the two stop checks explicitly and preserves branch order",()=>{
    expect(agentArchify.A01.nodes.find(n=>n.id==="ctrl")?.sublabel).toMatch(/Max iterations \/ No progress/);
    expect(stopSpec.edges.map(e=>e.from+"→"+e.to)).toEqual(expect.arrayContaining(["budget→model","budget→incomplete","model→denied","observe→final","final→complete","final→progress","progress→budget","progress→incomplete"]));
    for(const theme of ["light","dark"]){
      const svg=readFileSync(join(process.cwd(),"public/ai-engineering/diagrams","H01-stop-"+theme+".svg"),"utf8");
      expect(svg).toContain(`viewBox="0 0 ${stopDiagram.width} ${stopDiagram.height}"`);
      expect(svg).not.toMatch(/<script\b/i);
    }
  });
});
