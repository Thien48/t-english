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
import worked from "@/features/ai-engineering/worked-challenges.json";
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
        const challenge=worked[`${id}/${i+1}` as keyof typeof worked];
        expect(lesson.code).toBe(card[0]);
        expect(lesson.scenario.length).toBeGreaterThan(30);
        expect(lesson.explanation.length).toBeGreaterThan(150);
        expect(lesson.walkthrough.length).toBeGreaterThan(150);
        expect(lesson.question).not.toBe(challenge.question);
        expect(lesson.answer.length).toBeGreaterThan(20);
        expect(challenge.hint.length).toBeGreaterThan(15);
        expect(challenge.steps.join(" ").length).toBeGreaterThan(60);
        expect(unique.has(challenge.question)).toBe(false);
        unique.add(challenge.question);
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
  it("maps at least two distinct sourced explanations to all 57 course topics",()=>{
    const map: Record<string, {term:string;definition:string;mechanism:string;example:string;source:{title:string;url:string}}[]> = glossary;
    const keys = content.sections.flatMap(s=>s.cards.map((_,i)=>s.n+"/"+(i+1)));
    expect(Object.keys(map).sort()).toEqual(keys.sort());
    for(const key of keys){
      expect(map[key].length).toBeGreaterThanOrEqual(2);
      expect(new Set(map[key].map(n=>n.term)).size).toBe(map[key].length);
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

import nativeTopicSpecs from "@/features/ai-engineering/topic-archify-specs.json";
import nativeTopicAssets from "@/features/ai-engineering/topic-archify-diagrams.json";
import hotspots from "@/features/ai-engineering/diagram-hotspots.json";
import type { DiagramNode } from "@/features/ai-engineering/diagram-node-overlay";
describe("all lessons use native Archify assets and exact theme-invariant hotspot metadata",()=>{
 it("maps 57 unique topics, including duplicate handbook codes, to distinct native graphs",()=>{
  const assets:Record<string,{assetId:string;title:string;width:number;height:number;alt:string}>=nativeTopicAssets;
  const specs:Record<string,{diagram_type:string;nodes:{id:string;label:string;explanation?:string}[];edges:{from:string;to:string;label:string}[]}>=nativeTopicSpecs;
  const interactive:Record<string,DiagramNode[]>=hotspots;
  const ids=new Set<string>();
  for(const section of content.sections){
   for(let i=0;i<section.cards.length;i++){
    const key=section.n+"/"+(i+1);
    const id=section.n==="G4"?"A0"+(i+1):assets[key].assetId;
    expect(ids.has(id)).toBe(false);ids.add(id);
    if(section.n!=="G4"){
     expect(assets[key].title).toBe(topicDiagrams[section.n as keyof typeof topicDiagrams][i].title);
     expect(specs[key].diagram_type).toBe("workflow");
     expect(specs[key].edges.length).toBeGreaterThan(2);
     expect(specs[key].nodes.every(node=>Boolean(node.explanation))).toBe(true);
     expect(interactive[id].length).toBe(specs[key].nodes.length);
    }
    const meta=section.n==="G4"?agentDiagrams[id as keyof typeof agentDiagrams]:assets[key];
    for(const theme of ["light","dark"]){
      const svg=readFileSync(join(process.cwd(),"public/ai-engineering/diagrams",id+"-"+theme+".svg"),"utf8");
      expect(svg).toContain(`viewBox="0 0 ${meta.width} ${meta.height}"`);
      expect(svg).not.toMatch(/<script\b/i);
      for(const node of interactive[id]){
       expect(svg).toContain(`data-node-id="${node.id}"`);
       expect(node.x).toBeGreaterThanOrEqual(0);expect(node.y).toBeGreaterThanOrEqual(0);
       expect(node.x+node.width).toBeLessThanOrEqual(meta.width+1);
       expect(node.y+node.height).toBeLessThanOrEqual(meta.height+1);
       expect(node.detail.length).toBeGreaterThan(2);
      }
    }
   }
  }
  expect(ids.size).toBe(57);expect(Object.keys(assets)).toHaveLength(49);expect(Object.keys(interactive)).toHaveLength(70);
 });
});


import regressionSpec from "@/features/ai-engineering/a08-regression-spec.json";
import regressionAsset from "@/features/ai-engineering/a08-regression-diagram.json";
describe("A08 trace and evidence-backed repair",()=>{
 it("shows a real run gate and a distinct evaluation gate with bounded feedback paths",()=>{
   const runEdges=agentArchify.A08.edges.map(e=>e.from+"→"+e.to);
   expect(runEdges).toEqual(expect.arrayContaining(["run→model","model→exec","exec→obs","obs→gate","gate→trace","gate→incomplete","incomplete→trace"]));
   const edges=regressionSpec.edges.map(e=>e.from+"→"+e.to);
   expect(edges).toEqual(expect.arrayContaining(["trace→isolate","isolate→fixture","fixture→fix","fix→rerun","rerun→newtrace","newtrace→compare","compare→evalgate","evalgate→pass","evalgate→fail","evalgate→evalincomplete","fail→isolate","evalincomplete→rerun"]));
   expect(regressionSpec.edges.find(e=>e.from==="evalincomplete"&&e.to==="rerun")?.label).toContain("an toàn");
   expect(regressionSpec.nodes.find(n=>n.id==="fixture")?.sublabel).toContain("ID trace cũ");
   for(const theme of ["light","dark"]){
     const svg=readFileSync(join(process.cwd(),"public/ai-engineering/diagrams","A08-regression-"+theme+".svg"),"utf8");
     expect(svg).toContain(`viewBox="0 0 ${regressionAsset.width} ${regressionAsset.height}"`);
     expect(svg).not.toMatch(/<script\b/i);
     for(const node of hotspots["A08-regression"]){
       expect(svg).toContain(`data-node-id="${node.id}"`);
       expect(node.x+node.width).toBeLessThanOrEqual(regressionAsset.width+1);
       expect(node.y+node.height).toBeLessThanOrEqual(regressionAsset.height+1);
     }
   }
   expect(practice.A08.artifact).toContain("baseline_trace_id=R42");
   expect(practice.A08.artifact).toContain("trace_id=R43");
   expect(practice.A08.artifact).toContain("invalid_argument");
 });
});
