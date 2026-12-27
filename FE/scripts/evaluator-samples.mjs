// AI-019 (AG12): builds the 40 calibration samples from recorded AI-015 answers. Deterministic, no model call. From FE/:
//   node scripts/evaluator-samples.mjs
// WARNING for the person who scores: this file says which samples carry a planted defect. Score first, read it later.
// Samples are split by learner text, so a text used to tune the evaluator never appears in the held-out measurement.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const lines = path => readFileSync(new URL(path, root), "utf8").split("\n").filter(Boolean).map(line => JSON.parse(line));
const cases = new Map(lines("src/server/ai/evals/coach.jsonl").map(item => [item.id, item]));
const answers = new Map([...lines("../docs/reviews/ai-015-coach-answers.jsonl"), ...lines("../docs/reviews/ai-015-coach-v4-answers.jsonl")]
  .map(item => [`${item.id.slice(-2)}-v${item.version}-r${item.run}`, JSON.parse(item.answer.slice(item.answer.indexOf("{"), item.answer.lastIndexOf("}") + 1))]));
const tuneCases = new Set(["02", "05", "08", "11"]);

/** `text`: [from, to] in the improved version. `errors`: explanation by mistake number. `lessons`: replaces the lesson list. */
const planted = [
  { base: "02-v2-r1", defect: "meaning", text: ["I usually go to bed at ten o'clock. I really love my room.", "I usually go to bed at ten o'clock, but I want to move to a bigger room."] },
  { base: "02-v2-r2", defect: "explanation", lessons: [
    ["so I can see a big tree", "\"so\" dùng để nêu lý do, giống \"because\": vì bạn nhìn thấy cây nên trong phòng có cửa sổ."],
    ["In my room, I have", "Cụm chỉ nơi chốn \"In my room\" ở đầu câu cho người đọc biết bạn đang nói về đâu và giúp câu này nối tiếp câu trước."],
    ["I really love my room", "\"really\" là tính từ bổ nghĩa cho danh từ \"love\", và nghĩa của nó là \"thỉnh thoảng\"."]] },
  { base: "05-v2-r1", defect: "explanation", errors: {
    1: "Chỉ khi \"suggest\" ở thì quá khứ mới phải bỏ \"to\". Ở thì hiện tại, bạn vẫn viết \"My roommate suggests me to learn\".",
    2: "Câu này kể một việc đã xảy ra trong quá khứ, khi bạn từng có nhiều thời gian rảnh, nên \"have\" phải đổi sang quá khứ đơn \"had\"." } },
  { base: "05-v2-r2", defect: "level", rewrite: "I have been learning to cook since I moved to Ho Chi Minh City two years ago. At first I ordered food every day, but it was expensive and I put on weight. My roommate suggested that I learn some simple dishes. If I had more free time, I would take a real course, but now I just watch videos. The hardest thing is controlling the heat, because I often burn the garlic. Although I still make mistakes, my family says my soup is better than my mother's. I think everyone should be able to cook at least a few meals.",
    lessons: [["The hardest thing is", "\"The hardest\" là so sánh nhất của \"hard\", thay cho \"the most difficult\" và ngắn gọn hơn."], ["If I had more free time", "Câu điều kiện loại 2 nói về điều không có thật ở hiện tại."]] },
  { base: "05-v2-r3", defect: "meaning", text: ["my family says my soup is better than my mother's. In my view, everyone should be able to cook at least a few meals.", "my family says my soup will never be as good as my mother's. In my view, cooking is best left to people who have the time for it."] },
  { base: "08-v2-r1", defect: "meaning", text: ["Nobody is suggesting that we pull up the drawbridge; the council ought, however, in my view, to cap the number of holiday flats.", "There is nothing for it but to pull up the drawbridge; the council ought, in my view, to ban holiday flats altogether."] },
  { base: "08-v2-r2", defect: "level", rewrite: "I used to think that tourism was only good for a small island like ours. It brings jobs, the ferry runs all year, and many young people stay here because of it. But the number of visitors is now two times bigger because we have a new airport, and we can see the problems. Rents are very high now, so teachers and nurses can't live near their work. Nobody wants to stop the visitors, but I think the council should have a limit for holiday flats. If not, we can lose the special things that people come here to see.",
    lessons: [["because we have a new airport", "\"Because\" nêu nguyên nhân của việc khách tăng, thay cho mệnh đề \"since the new airport opened\"."], ["If not, we can lose", "\"If not\" nêu hậu quả nếu không hành động, thay cho \"Otherwise, we risk\"."]] },
  { base: "08-v2-r3", defect: "explanation", lessons: [
    ["So sharply have rents risen that", "Đảo ngữ với \"So + trạng từ\" biến câu này thành câu hỏi, dùng khi bạn không chắc giá thuê có tăng hay không."],
    ["pull up the drawbridge", "Hình ảnh này nghĩa là xây thêm cầu để đón nhiều khách hơn. Bạn có thể dùng khi muốn chào đón người ngoài."],
    ["rein in", "Cụm này nghĩa là tăng thêm một thứ đang còn ít. Nó thay cho \"limit\"."]] },
  { base: "01-v2-r1", defect: "explanation", errors: {
    2: "\"My brother\" là danh từ số nhiều nên đi với \"has\". Với \"he, she, it\" thì dùng \"have\".",
    3: "\"Like\" là danh từ nên cần thêm \"do\" để biến nó thành động từ. Với động từ thường khác, bạn chỉ cần đặt \"not\" ngay phía trước." } },
  { base: "03-v2-r1", defect: "meaning", text: ["so we had to go home early. Even though I was tired, I felt really happy.", "so we waited in a café until the evening. I was so tired that I did not enjoy the day."] },
  { base: "03-v2-r2", defect: "level", rewrite: "Last Sunday my friends and I went to the beach in Vung Tau. We got up at five o'clock because the bus left early. The sea was beautiful but the water was colder than last year. We played football and ate seafood. In the afternoon it rained, so we went home early. I was tired, but I was very happy. Next month we are going to go there again.",
    lessons: [["because the bus left early", "\"Because\" nêu lý do bạn phải dậy sớm."], ["so we went home early", "\"So\" nêu kết quả của việc trời mưa."]] },
  { base: "04-v2-r1", defect: "level", rewrite: "I ply my trade in a diminutive shop a stone's throw from the station, my shift running from eight until five. Mondays being invariably languid, I avail myself of the lull to burnish the shelves and confer with my manager; Saturdays, by contrast, are so frenetic as to preclude any semblance of a lunch break. Last week, a customer inadvertently left her phone behind, whereupon I rang her daughter, and the pair duly returned to retrieve it. So effusive was their gratitude that they pressed a number of oranges upon me.",
    lessons: [["a stone's throw from", "Thành ngữ này nghĩa là \"rất gần\", thay cho \"near\"."], ["whereupon I rang her daughter", "\"Whereupon\" nối hai sự việc xảy ra ngay sau nhau, thay cho việc viết hai câu rời."], ["So effusive was their gratitude that", "Đảo ngữ với \"So + tính từ\" nhấn mạnh mức độ biết ơn."]] },
  { base: "06-v2-r1", defect: "meaning", text: ["Some of my neighbours welcome these changes, as it has become easier to find a job. Although I agree with them, I do miss the quiet evenings.", "Some of my neighbours resent these changes, as it has become harder to find a job. Although I agree with them, I do enjoy the lively evenings."] },
  { base: "07-v2-r2", defect: "clarity", errors: {
    1: "Vi phạm tương hợp: đặc trưng phi [số] của DP chủ ngữ không được T kiểm định.",
    2: "Hình thái phân từ II là bắt buộc trong ngữ vị thể hoàn thành phi thực hữu.",
    3: "Danh ngữ khối, [-đếm được], không tiếp nhận hình vị biến tố số phức.",
    4: "Lỗi phạm trù kèm lỗi khung tiểu phân loại của vị tố." } },
  { base: "09-v2-r1", defect: "level", rewrite: "It is easy to say that nostalgia is only a problem for people who can't live in the present, but it also helps us. When my grandparents talk about the village they left in 1954, they are not only giving facts. They are building again, step by step, a place that no longer exists. Of course they don't tell us everything: they only say a little about the hunger, but they talk a lot about the harvest festivals. What they don't say is also interesting, because it shows which memories were too painful. So nostalgia is not running away from real life. It may be one of the few ways for a scattered family to agree on who they are. It is only dangerous when one person's wish becomes a demand that everyone must go back to a past that never really existed.",
    lessons: [["step by step", "Cụm này nghĩa là \"từng bước một\", thay cho \"detail by detail\"."], ["running away from real life", "Cách nói quen thuộc này thay cho \"a retreat from reality\"."]] },
  { base: "10-v2-r2", defect: "meaning", text: ["None of this is an argument for scaling back emergency aid, which remains indispensable. It is an argument for pairing it with advice", "All of this is an argument for scaling back emergency aid, which has had its day. It is an argument for replacing it with advice"],
    lessons: [["are all but silent on", "Cụm này nhân hóa các con số, như thể chúng \"gần như im lặng\" về nguyên nhân. Nó thay cho \"reveal next to nothing about\"."],
      ["leaves the cause to fester", "\"Fester\" (mưng mủ, ngày càng tệ) nối tiếp hình ảnh y khoa của \"symptom\". Nó thay cho \"leaving the cause untouched\"."],
      ["All of this is an argument for", "Cấu trúc này nêu kết luận, rồi được lặp lại bằng \"It is an argument for\" để tạo nhịp đối xứng."]] },
];
const asRecorded = [...cases.keys()].flatMap(id => [{ base: `${id.slice(-2)}-v4-r1` }, { base: `${id.slice(-2)}-v1-r2` }]);

function build({ base, text, rewrite, errors = {}, lessons }) {
  const source = cases.get(`coach-${base.slice(0, 2)}`);
  const answer = answers.get(base);
  if (!answer) throw new Error(`${base}: no recorded answer`);
  if (text && answer.upgrade.text.split(text[0]).length !== 2) throw new Error(`${base}: the text to change must occur once`);
  const improved = rewrite ?? (text ? answer.upgrade.text.replace(text[0], () => text[1]) : answer.upgrade.text);
  const taught = lessons?.map(([phrase, why]) => ({ phrase, why })) ?? answer.upgrade.lessons;
  for (const lesson of taught) if (!improved.includes(lesson.phrase)) throw new Error(`${base}: "${lesson.phrase}" is not in the improved text`);
  let from = 0;
  const corrections = answer.errors.map((error, index) => {
    const start = source.text.indexOf(error.quote, from);
    if (start < 0) throw new Error(`${base}: quote ${error.quote} not found`);
    from = start + error.quote.length;
    return { id: `c${index + 1}`, start, end: from, quote: error.quote, corrected: error.corrected, category: "other", explanation: errors[error.n] ?? error.explanation };
  });
  return { learnerText: source.text, answer: { status: corrections.length ? "ok" : "no_errors", reviewedText: source.text, corrections,
    level: { estimate: answer.level, reason: answer.level_reason }, upgrade: { targetLevel: answer.upgrade.target_level, text: improved, lessons: taught }, vocabulary: [] } };
}

const hash = value => createHash("sha256").update(`ai-019-calibration-1:${value}`).digest("hex");
const pool = [...asRecorded, ...planted].map(item => ({ ...item, order: hash(item.base) })).sort((a, b) => a.order.localeCompare(b.order));
// Take the first sample whose learner text was not among the last three, so versions of one text are never scored side by side.
const ordered = [];
while (pool.length) {
  const recent = ordered.slice(-3).map(item => item.base.slice(0, 2));
  const counts = new Map(); for (const item of pool) counts.set(item.base.slice(0, 2), (counts.get(item.base.slice(0, 2)) ?? 0) + 1);
  const open = pool.filter(item => !recent.includes(item.base.slice(0, 2)));
  const most = Math.max(...open.map(item => counts.get(item.base.slice(0, 2))));
  const next = open.find(item => counts.get(item.base.slice(0, 2)) === most);
  ordered.push(next); pool.splice(pool.indexOf(next), 1);
}
const samples = ordered.map((item, index) => ({ id: `s${String(index + 1).padStart(2, "0")}`, ...build(item) }));
const key = ordered.map((item, index) => ({ id: `s${String(index + 1).padStart(2, "0")}`, base: item.base, split: tuneCases.has(item.base.slice(0, 2)) ? "tune" : "holdout", defect: item.defect ?? null }));
const write = (path, rows) => writeFileSync(new URL(path, root), `${rows.map(row => JSON.stringify(row)).join("\n")}\n`);
write("src/server/ai/evals/evaluator-samples.jsonl", samples);
write("src/server/ai/evals/evaluator-samples-key.jsonl", key);
const count = test => key.filter(test).length;
console.log(`${samples.length} samples: ${count(k => k.split === "tune")} tune (${count(k => k.split === "tune" && k.defect)} planted), ${count(k => k.split === "holdout")} held out (${count(k => k.split === "holdout" && k.defect)} planted)`);
console.log(`same text within three places: ${ordered.some((item, i) => ordered.slice(Math.max(0, i - 3), i).some(other => other.base.slice(0, 2) === item.base.slice(0, 2)))}`);
