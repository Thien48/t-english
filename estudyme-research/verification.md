# Kiểm chứng bộ dữ liệu

Ngày: 17/11/2026. Phạm vi: tài liệu và dữ liệu nghiên cứu; không thay đổi ứng dụng.

## Kết quả

- **PASS** kiểm tra Node bên dưới: 32 nguồn (30 trang có mô tả, 2 chỉ khung), 8 hồ sơ kỹ năng, 3 nhóm nền tảng, 6 lộ trình, 19 giai đoạn, 23 tài nguyên.
- **PASS** JSON, ID duy nhất, tham chiếu nguồn/tài nguyên/kỹ năng, thang điểm, hoạt động theo đủ kỹ năng của mỗi lộ trình, thời lượng hợp lệ và lịch tám tuần.
- **PASS** liên kết file Markdown và sự hiện diện của ID lộ trình/giai đoạn, URL tài nguyên trong báo cáo.
- **PASS** `node harness/verify.mjs` trước và sau tạo dữ liệu.
- **PASS** `git -c core.safecrlf=false diff --check -- harness/PROGRESS.md harness/session-handoff.md` sau bàn giao.
- Kiểm tra đầu tiên phát hiện lỗi trong chính khối kiểm tra: `endsWith('source_ids')` nhận nhầm `resource_ids`. Đã sửa phép so tên trường và chạy lại thành công; dữ liệu không có tham chiếu nguồn sai.
- Rà soát nội dung: đối chiếu cấu trúc với IELTS/ETS, tách bài nguồn và biên tập, ghi rõ hai trang chưa đọc được. Đây là rà soát của người tổng hợp, chưa phải kiểm duyệt chuyên môn độc lập.
- Phạm vi thay đổi: chín file trong folder này và ghi chú bàn giao/tiến độ Harness. Không sửa `harness/feature_list.json` hay trạng thái tính năng sản phẩm; repo đang có thay đổi song song ngoài phạm vi.

## Chạy lại kiểm tra dữ liệu

Từ thư mục gốc t-english, dùng Node đã có trong repo. Khối JavaScript bên dưới chỉ đọc file, không cài dependency và không gọi mạng. Có thể chạy trong PowerShell bằng cách đưa vào here-string rồi pipe sang `node --input-type=module`. Đây là kiểm tra dữ liệu cục bộ, không thay thế Harness.

```javascript
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const dir = path.resolve('estudyme-research');
const read = name => JSON.parse(fs.readFileSync(path.join(dir, name + '.json'), 'utf8'));
const datasets = Object.fromEntries(['sources','skills','roadmaps','resources'].map(n => [n, read(n)]));
const {sources} = datasets.sources;
const {skills, foundations} = datasets.skills;
const {roadmaps} = datasets.roadmaps;
const {resources} = datasets.resources;
const stages = roadmaps.flatMap(r => r.stages);
const unique = (items, label) => {
  assert.equal(new Set(items.map(x => x.id)).size, items.length, label + ' duplicate IDs');
  for (const x of items) assert.match(x.id, /^[a-z0-9-]+$/);
};
for (const [name, list] of Object.entries({sources,skills,foundations,roadmaps,resources,stages})) unique(list,name);
for (const doc of Object.values(datasets)) {
  assert.equal(doc.schema_version,1);
  assert.equal(doc.locale,'vi');
  assert.equal(doc.purpose,'research_only');
  assert.match(doc.researched_on,/^\d{4}-\d{2}-\d{2}$/);
}
const src = new Map(sources.map(s => [s.id,s]));
const resourceSet = new Set(resources.map(r => r.id));
const skillSet = new Set(skills.map(s => s.id));
function walk(value) {
  if (Array.isArray(value)) { value.forEach(walk); return; }
  if (!value || typeof value !== 'object') return;
  for (const [key,val] of Object.entries(value)) {
    if ((key === 'source_ids' || key.endsWith('_source_ids'))) for (const id of val) assert(src.has(id),'unknown source '+id);
    if (['resource_ids','practice_resource_ids'].includes(key))
      for (const id of val) assert(resourceSet.has(id),'unknown resource '+id);
    if (key === 'skill_ids') for (const id of val) assert(skillSet.has(id),'unknown skill '+id);
    if (key === 'skill_id') assert(skillSet.has(val),'unknown skill '+val);
    walk(val);
  }
}
Object.values(datasets).forEach(walk);
assert.equal(new Set(sources.map(s=>s.url)).size,sources.length);
for (const s of sources) {
  assert.equal(new URL(s.url).protocol,'https:');
  assert(['public_readable','shell_only'].includes(s.access_status));
  assert.equal(s.interaction_tested,false);
  assert.match(s.accessed_on,/^\d{4}-\d{2}-\d{2}$/);
  for (const date of [s.published_on,s.updated_on].filter(Boolean)) {
    assert.match(date,/^\d{4}-\d{2}-\d{2}$/);
    assert(date <= s.accessed_on);
  }
}
for (const exam of ['ielts','toeic'])
  assert.deepEqual(skills.filter(s=>s.exam===exam).map(s=>s.skill).sort(),
    ['listening','reading','speaking','writing']);
for (const s of skills) {
  assert(s.source_ids.length && s.format.source_ids.length);
  assert(s.practice_resource_ids.length);
  const expected = s.exam==='ielts' ? [0,9] :
    ['listening','reading'].includes(s.skill) ? [5,495] : [0,200];
  assert.deepEqual(s.format.score_scale,expected);
  assert.equal(s.practice_basis,'editorial_synthesis');
}
for (const r of resources) {
  const s = src.get(r.source_ids[0]);
  assert.equal(r.url,s.url);
  assert.equal(r.access_status,s.access_status);
  assert.equal(r.lesson_content_collected,false);
}
for (const r of roadmaps) {
  assert(r.stages.length && r.source_ids.length && r.resource_ids.length);
  for (const s of r.stages) {
    assert(s.source_summary_vi && s.source_ids.length && s.review_suggestion_vi);
    assert.equal(s.review_basis,'editorial_synthesis');
    assert.deepEqual(s.learning_focus.map(f=>f.skill_id).sort(),[...r.skill_ids].sort());
    assert(s.learning_focus.every(f=>f.basis==='editorial_synthesis'));
    if (s.duration) {
      assert(s.duration.min>0 && s.duration.max>=s.duration.min);
      assert(['weeks','months'].includes(s.duration.unit));
      assert.equal(s.duration.is_estimate,true);
      assert(s.duration.source_ids.length);
    } else assert(s.duration_unknown_reason);
  }
  if (r.exam==='ielts') assert.equal(r.target_scores.scale,'ielts_overall_band');
  if (r.target_scores.scale==='toeic_lr_total')
    assert(r.target_scores.values.every(v=>v>=10 && v<=990));
}
const sw = roadmaps.find(r=>r.id==='toeic-sw-foundation-advanced');
assert.equal(sw.target_scores.speaking,null);
assert.equal(sw.target_scores.writing,null);
assert.equal(sw.basis,'editorial_synthesis');
assert.equal(roadmaps.find(r=>r.id==='ielts-7-to-8-extension').basis,'editorial_synthesis');
const eight = roadmaps.find(r=>r.id==='toeic-lr-650-eight-weeks');
assert.equal(eight.stages.reduce((n,s)=>n+s.duration.min,0),8);
const roadmapMarkdown = fs.readFileSync(path.join(dir,'roadmaps.vi.md'),'utf8');
for (const r of roadmaps) {
  assert(roadmapMarkdown.includes(r.id));
  for (const s of r.stages) assert(roadmapMarkdown.includes(s.id));
}
const overview = fs.readFileSync(path.join(dir,'overview.vi.md'),'utf8');
for (const r of resources) assert(overview.includes(r.id) && overview.includes(r.url));
for (const name of fs.readdirSync(dir)) {
  const body = new TextDecoder('utf-8', {fatal:true}).decode(fs.readFileSync(path.join(dir,name)));
  assert(body.endsWith('\n'),name+': missing final newline');
  assert(!/[\t ]+$/m.test(body),name+': trailing whitespace');
  assert(!/^(<{7}|={7}|>{7})/m.test(body),name+': conflict marker');
}
for (const name of fs.readdirSync(dir).filter(n=>n.endsWith('.md'))) {
  const body=fs.readFileSync(path.join(dir,name),'utf8');
  for (const m of body.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const link=m[1];
    if (!/^(https?:|#)/.test(link)) assert(fs.existsSync(path.resolve(dir,link.split('#')[0])), name+': '+link);
  }
}
console.log(JSON.stringify({result:'PASS',sources:sources.length,
 readable_sources:sources.filter(s=>s.access_status==='public_readable').length,
 shell_only:sources.filter(s=>s.access_status==='shell_only').length,
 skills:skills.length,foundations:foundations.length,roadmaps:roadmaps.length,
 stages:stages.length,resources:resources.length},null,2));
```

Sau đó chạy:

```powershell
node harness/verify.mjs
git diff --check -- harness/PROGRESS.md harness/session-handoff.md
```

## Kiểm tra nguồn

Nguồn được đọc bằng công cụ web; `sources.json` lưu URL, ngày và kết quả truy cập. Không dùng HTTP 200 làm bằng chứng rằng bài học tương tác hoạt động. Không lưu bản sao đầy đủ của trang.

Chưa kiểm tra đăng nhập, thanh toán, phát audio, nộp bài hoặc độ chính xác chấm AI. Không chạy FE/BE lint, unit, build, browser hay database: không có thay đổi ở các stack này.

