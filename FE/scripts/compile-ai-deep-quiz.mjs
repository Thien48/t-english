// Authored TSV: scenario | key | why key | distractor A | why A | distractor B | why B | distractor C | why C
// Deterministic shuffled presentation; source order never reaches the learner.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
const base=path.resolve("src/features/ai-engineering");
const catalog=JSON.parse(fs.readFileSync(path.join(base,"content.json"),"utf8"));
const banks={};const errors=[];const seen=new Set();
// Per-topic deterministic pseudo-random position allocation: each letter appears
// twice or three times, with a different order for every topic.
function shuffled(values,seed){
 return values.map((value,i)=>({value,rank:createHash("sha256").update(seed+":"+i).digest("hex")})).sort((a,b)=>a.rank.localeCompare(b.rank)).map(x=>x.value);
}
const strict=!process.argv.includes("--partial");
for(const m of catalog.sections)for(let t=1;t<=m.cards.length;t++){
 const key=m.n+"/"+t;
 const positions=shuffled([0,1,2,3,0,1,2,3,...shuffled([0,1,2,3],key+":extras").slice(0,2)],key+":positions");
 const filename=path.join(base,"quiz-banks",m.n+"-"+t+".tsv");
 if(!fs.existsSync(filename)){
  if(strict)errors.push(key+": missing bank");
  continue;
 }
 const lines=fs.readFileSync(filename,"utf8").trim().split(/\r?\n/).filter(Boolean);
 if(lines.length!==10)errors.push(key+": expected 10 items, found "+lines.length);
 banks[key]=lines.map((line,i)=>{
  const values=line.split("|").map(x=>x.trim());
  if(values.length!==9||values.some(x=>!x)){errors.push(key+"/"+(i+1)+": malformed row");return null;}
  const [question,correct,explanation,d1,n1,d2,n2,d3,n3]=values;
  const options=[correct,d1,d2,d3];const notes=[null,n1,n2,n3];
  if(seen.has(question))errors.push(key+"/"+(i+1)+": duplicate question");
  seen.add(question);
  if(new Set(options).size!==4)errors.push(key+"/"+(i+1)+": duplicate option");
  const lengths=options.map(x=>Array.from(x).length);
  const words=options.map(x=>x.split(/\s+/u).length);
  if(words[0]>Math.max(...words.slice(1)))errors.push(key+"/"+(i+1)+": correct option longest by words "+words.join(","));
  if(lengths[0]>Math.max(...lengths.slice(1)))errors.push(key+"/"+(i+1)+": correct option longest "+lengths.join(","));
  if(Math.max(...lengths)>Math.min(...lengths)*1.8)errors.push(key+"/"+(i+1)+": unbalanced options "+lengths.join(","));
  const answer=positions[i];
  const order=shuffled([1,2,3],key+":"+i+":distractors");
  order.splice(answer,0,0);
  return {question,options:order.map(j=>options[j]),answer,explanation,optionNotes:order.map(j=>notes[j])};
 });
}
if(errors.length){console.error(errors.join("\n"));process.exit(1);}
fs.writeFileSync(path.join(base,"deep-quiz-bank.json"),JSON.stringify(banks,null,2)+"\n");
console.log(Object.keys(banks).length+" banks; "+Object.values(banks).flat().length+" questions");
