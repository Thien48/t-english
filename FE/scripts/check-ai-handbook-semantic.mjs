import fs from "node:fs";
import path from "node:path";
import {findQuestionIssues, findLanguageIssues, semanticDimensions, semanticHash, verifySemanticReport} from "../src/features/ai-engineering/semantic-review.ts";
const base=path.resolve("src/features/ai-engineering");
const read=name=>JSON.parse(fs.readFileSync(path.join(base,name),"utf8"));
const catalog=read("content.json"), theory=read("theory-lessons.json"), bank=read("deep-quiz-bank.json");
const argv=process.argv.slice(2);
const value=flag=>argv.includes(flag)?argv[argv.indexOf(flag)+1]:undefined;
const topic=value("--topic");
const items=[];
const refs=new Map(catalog.refs.map(([id,title,url])=>[id,{title,url}]));
for(const section of catalog.sections)for(const [i,card] of section.cards.entries()){
  const key=section.n+"/"+(i+1);
  if(topic&&key!==topic)continue;
  const basis={topic:card[1],scope:card.slice(2),sources:section.src.split(" · ").map(id=>refs.get(id)).filter(Boolean)};
  const lesson=theory[key];
  if(!lesson||!bank[key])throw new Error("Missing lesson "+key);
  function add(id,kind,candidate,gold){
    const payload={id,kind,basis,candidate,...(gold?{gold}:{} )};
    items.push({...payload,hash:semanticHash(payload),answer:gold?.answer});
  }
  add(key+"/theory","theory",lesson);
  bank[key].forEach((q,index)=>add(key+"/q"+(index+1),"quiz",{question:q.question,options:q.options},{answer:q.answer,explanation:q.explanation,optionNotes:q.optionNotes}));
}
if(!items.length)throw Error("Unknown topic");
function strings(x,trail=""){
  if(typeof x==="string")return [[trail,x]];
  if(Array.isArray(x))return x.flatMap((v,i)=>strings(v,trail+"["+i+"]"));
  if(x&&typeof x==="object")return Object.entries(x).filter(([k])=>!["code","source","sources","url"].includes(k)).flatMap(([k,v])=>strings(v,trail+"."+k));
  return [];
}
const issues=items.flatMap(item=>[
  ...strings([item.candidate,...(item.gold?[item.gold]:[])]).flatMap(([field,text])=>findLanguageIssues(text).map(issue=>({id:item.id,field,...issue}))),
  ...(item.kind==="quiz"?findQuestionIssues(item.candidate.question).map(issue=>({id:item.id,field:"question",...issue})):[]),
]);
if(argv.includes("--packet")||argv.includes("--reveal")){
  // Reviewers solve blindly before seeing the gold key/notes. Hash includes
  // both the exact content and gold, so a later edit invalidates old receipts.
  const reveal=argv.includes("--reveal");
  console.log(JSON.stringify({scope:topic??"all",dimensions:semanticDimensions,items:items.map(item=>({id:item.id,kind:item.kind,basis:item.basis,candidate:item.candidate,hash:item.hash,...(reveal&&item.gold?{gold:item.gold}:{})}))},null,2));
}else if(value("--report")){
  const problems=[...issues.map(i=>i.id+" "+i.rule),...verifySemanticReport(items,JSON.parse(fs.readFileSync(value("--report"),"utf8")))];
  console.log(problems.length?problems.join("\n"):"Review receipt coverage passed: "+items.length+" items. Reviewer judgment still requires calibration.");
  if(problems.length)process.exitCode=1;
}else{
  console.log(JSON.stringify({items:items.length,quizzes:items.filter(x=>x.kind==="quiz").length,theory:items.filter(x=>x.kind==="theory").length,knownPatternIssues:issues,semanticStatus:"review_required"},null,2));
  if(issues.length)process.exitCode=1;
}
