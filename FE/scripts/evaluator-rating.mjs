// AI-019 (AG12): local page on which the owner scores the calibration samples before the evaluator runs. From FE/:
//   node scripts/evaluator-rating.mjs      then open http://localhost:4177
// It listens on this computer only, serves no key file, and saves after every click to docs/reviews/ai-019-owner-ratings.json.
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";

const port = Number(process.env.PORT ?? 4177);
const origin = `http://localhost:${port}`;
const target = process.env.RATINGS_FILE ?? fileURLToPath(new URL("../../docs/reviews/ai-019-owner-ratings.json", import.meta.url));
const samples = readFileSync(new URL("../src/server/ai/evals/evaluator-samples.jsonl", import.meta.url), "utf8").split("\n").filter(Boolean).map(line => JSON.parse(line));
const ids = new Set(samples.map(sample => sample.id));
const criteria = ["explanationCorrectness", "meaningPreservation", "oneLevelUpgrade", "learnerClarity"];
const load = () => existsSync(target) ? JSON.parse(readFileSync(target, "utf8")) : { ratings: {} };

function accept(value) {
  if (typeof value !== "object" || value === null || !ids.has(value.id)) return null;
  const scores = {};
  for (const name of criteria) {
    const score = value.scores?.[name];
    if (score === undefined) continue;
    if (!Number.isInteger(score) || score < 1 || score > 5) return null;
    scores[name] = score;
  }
  const note = typeof value.note === "string" ? value.note.slice(0, 500) : "";
  return { id: value.id, rating: { scores, unsure: value.unsure === true, note, at: new Date().toISOString() } };
}

const page = `<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Chấm mẫu góp ý</title><style>
:root{color-scheme:light dark;--bg:light-dark(#f6f8f7,#111b18);--surface:light-dark(#fff,#18251f);--text:light-dark(#203a34,#e7eee8);--muted:light-dark(#586b61,#a6b9ad);--line:light-dark(#dce6df,#354b3e);--accent:light-dark(#187456,#91d6ac);--on:light-dark(#fff,#10271b);--soft:light-dark(#edf5ee,#253e30);--danger:light-dark(#b42335,#ff9aa5)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:16px/1.6 system-ui,sans-serif}main{max-width:1240px;margin:auto;padding:16px}
header{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center;justify-content:space-between}h1{font-size:20px;margin:0}h2{font-size:16px;margin:20px 0 6px}h2:first-child{margin-top:0}
progress{width:100%;height:8px;accent-color:var(--accent)}.cols{display:grid;gap:16px;margin-top:12px}.box{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:18px}
p{margin:0 0 8px;overflow-wrap:anywhere}.muted{color:var(--muted);font-size:14px}.bad{color:var(--danger);font-weight:600}.good{color:var(--accent);font-weight:600}.up{white-space:pre-wrap;border-left:3px solid var(--accent);padding-left:12px}
ul,ol{margin:0;padding-left:22px}li{margin-bottom:10px}fieldset{border:0;border-top:1px solid var(--line);margin:0;padding:12px 0}legend{float:left;width:100%;font-weight:650;padding:0}.row{display:flex;gap:6px;clear:both;padding-top:6px}
.row label{flex:1;position:relative}.row input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer}.row span{display:grid;place-items:center;min-height:44px;border:1px solid var(--line);border-radius:10px;font-weight:650}
.row input:checked+span{background:var(--accent);color:var(--on);border-color:var(--accent)}.row input:focus-visible+span{outline:3px solid var(--accent);outline-offset:2px}
button{min-height:44px;padding:8px 16px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:inherit;font:inherit;font-weight:650;cursor:pointer}button.main{background:var(--accent);color:var(--on)}button:disabled{opacity:.5}button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
textarea{width:100%;min-height:60px;padding:8px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:inherit;font:inherit}.nav{display:flex;gap:8px;justify-content:space-between;margin-top:12px}.check{display:flex;gap:10px;align-items:center;min-height:44px}.check input{width:20px;height:20px}
@media(min-width:960px){.cols{grid-template-columns:minmax(0,1fr) 400px;align-items:start}.score{position:sticky;top:12px;max-height:calc(100vh - 24px);overflow:auto}}
</style></head><body><main><header><h1 id="title" tabindex="-1">Chấm mẫu</h1><span id="saved" role="status" class="muted"></span></header><p id="count" class="muted"></p><progress id="bar" max="40" aria-label="Số mẫu đã chấm xong"></progress>
<details class="box" style="margin-top:12px"><summary><strong>Cách chấm</strong></summary><p>Đọc bài của người học và phần góp ý, rồi cho 4 điểm từ 1 đến 5. Chấm theo cảm nhận của chính bạn. Có mẫu tốt và có mẫu chưa tốt.</p><p>Bài không có lỗi thì tiêu chí 1 và 4 chấm theo phần "Điểm nên học". Không chắc thì vẫn cho điểm và đánh dấu "Tôi không chắc".</p><p>Trước khi chấm xong cả 40 mẫu, đừng mở file có chữ <code>key</code> hay file tạo mẫu.</p></details>
<div class="cols"><section class="box" id="sample" aria-label="Mẫu"></section><section class="box score" aria-label="Điểm của bạn"><form id="form"></form><div class="nav"><button id="prev">Mẫu trước</button><button id="next" class="main">Mẫu tiếp</button></div><div class="nav"><button id="open">Tới mẫu chưa chấm</button></div></section></div></main><script>
const names=[["explanationCorrectness","1. Lời giải thích đúng","1 = sai hoặc gây hiểu nhầm · 3 = phần lớn đúng, còn chỗ thiếu · 5 = giải thích nào cũng đúng"],["meaningPreservation","2. Bản nâng cấp giữ nguyên ý","1 = đổi ý người viết · 3 = giữ ý chính, đổi một chi tiết · 5 = giữ mọi ý quan trọng"],["oneLevelUpgrade","3. Cao hơn đúng một trình độ","1 = không nâng, hoặc nâng quá nhiều bậc · 3 = gần đúng, chưa đều · 5 = đúng một bậc (C2 thì giữ C2)"],["learnerClarity","4. Lời giải thích dễ hiểu","1 = khó hiểu · 3 = hiểu được, còn thuật ngữ lạ · 5 = ngắn, rõ, hợp người học"]];
let samples=[],ratings={},at=0,queue=Promise.resolve();const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const done=id=>names.every(([k])=>ratings[id]?.scores?.[k]);
const en=(tag,text,cls)=>{const n=el(tag,text,cls);n.lang="en";return n};
function save(id){const body=JSON.stringify({id,...ratings[id]});$("saved").textContent="Đang lưu…";queue=queue.then(()=>fetch("/ratings",{method:"POST",headers:{"content-type":"application/json"},body})).then(r=>{if(!r.ok)throw 0;$("saved").textContent="Đã lưu"}).catch(()=>{$("saved").textContent="Chưa lưu được. Kiểm tra trang chấm còn chạy không, rồi bấm lại điểm."})}
function status(){const n=samples.filter(s=>done(s.id)).length;$("bar").value=n;$("bar").max=samples.length;$("count").textContent="Đã chấm "+n+"/"+samples.length+(n===samples.length?". Xong rồi, cảm ơn bạn!":"")}
function show(i,focus){at=i;const s=samples[i],a=s.answer,r=ratings[s.id]??={scores:{},unsure:false,note:""};$("title").textContent="Mẫu "+(i+1)+"/"+samples.length;const box=$("sample");box.replaceChildren(el("h2","Bài của người học"),en("p",s.learnerText),el("h2",a.corrections.length?"Lỗi và giải thích":"Lỗi: không tìm thấy lỗi nào"));
if(a.corrections.length){const list=el("ol");for(const c of a.corrections){const li=el("li");li.append(en("span",c.quote,"bad")," → ",en("span",c.corrected,"good"),el("p",c.explanation));list.append(li)}box.append(list)}
box.append(el("h2","Trình độ ước lượng: "+a.level.estimate),el("p",a.level.reason,"muted"),el("h2","Bản nâng cấp, mục tiêu "+a.upgrade.targetLevel),en("p",a.upgrade.text,"up"),el("h2","Điểm nên học"));const ul=el("ul");for(const l of a.upgrade.lessons){const li=el("li");li.append(en("strong",l.phrase),el("p",l.why));ul.append(li)}box.append(ul);
const form=$("form");form.replaceChildren();for(const [key,label,hint] of names){const f=el("fieldset");f.append(el("legend",label),el("span",hint,"muted"));const row=el("div",undefined,"row");for(let v=1;v<=5;v++){const l=el("label"),x=el("input");x.type="radio";x.name=key;x.value=v;x.checked=r.scores[key]===v;x.setAttribute("aria-label",label+": "+v);x.onchange=()=>{r.scores[key]=v;save(s.id);status()};l.append(x,el("span",String(v)));row.append(l)}f.append(row);form.append(f)}
const c=el("label",undefined,"check"),b=el("input");b.type="checkbox";b.checked=r.unsure;b.onchange=()=>{r.unsure=b.checked;save(s.id)};c.append(b,"Tôi không chắc");const t=el("textarea");t.value=r.note;t.placeholder="Ghi chú (không bắt buộc)";t.setAttribute("aria-label","Ghi chú");t.maxLength=500;t.onchange=()=>{r.note=t.value;save(s.id)};form.append(c,t);
$("prev").disabled=i===0;$("next").disabled=i===samples.length-1;status();if(focus){scrollTo(0,0);$("title").focus()}}
const openIndex=()=>samples.findIndex(s=>!done(s.id));
$("form").onsubmit=e=>e.preventDefault();$("prev").onclick=()=>show(at-1,true);$("next").onclick=()=>show(at+1,true);$("open").onclick=()=>{const i=openIndex();if(i>=0)show(i,true)};
fetch("/data").then(r=>r.json()).then(d=>{samples=d.samples;ratings=d.ratings;show(Math.max(0,openIndex()))});
</script></body></html>`;

createServer((request, response) => {
  const reply = (status, type, body) => { response.writeHead(status, { "content-type": type, "cache-control": "no-store", "x-content-type-options": "nosniff", "x-frame-options": "DENY" }); response.end(body); };
  if (request.headers.host !== `localhost:${port}`) return reply(403, "text/plain", "Forbidden");
  if (request.method === "GET" && request.url === "/") return reply(200, "text/html; charset=utf-8", page);
  if (request.method === "GET" && request.url === "/data") return reply(200, "application/json", JSON.stringify({ samples, ratings: load().ratings }));
  if (request.method !== "POST" || request.url !== "/ratings") return reply(404, "text/plain", "Not found");
  if (request.headers.origin !== origin || request.headers["content-type"] !== "application/json") return reply(403, "text/plain", "Forbidden");
  let body = "";
  request.setEncoding("utf8");
  request.on("data", chunk => { body += chunk; if (body.length > 5000) request.destroy(); });
  request.on("end", () => {
    let item = null;
    try { item = accept(JSON.parse(body)); } catch { /* answered as invalid below */ }
    if (!item) return reply(400, "text/plain", "Invalid");
    const saved = load();
    saved.ratings[item.id] = item.rating;
    writeFileSync(`${target}.tmp`, `${JSON.stringify(saved, null, 1)}\n`);
    renameSync(`${target}.tmp`, target);
    return reply(204, "text/plain");
  });
}).listen(port, "127.0.0.1", () => console.log(`Scoring page: ${origin} (saves to ${target})`));
