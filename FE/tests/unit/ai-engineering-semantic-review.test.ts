import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { findQuestionIssues, findLanguageIssues, semanticHash, verifySemanticReport, type SemanticItem, type SemanticReport } from "@/features/ai-engineering/semantic-review";
import bank from "@/features/ai-engineering/deep-quiz-bank.json";

describe("Vietnamese semantic-review harness",()=>{
  it("detects known learner-reported awkward phrases but accepts contextual corrections",()=>{
    for(const [bad,good,rule] of [
      ["Bác thay đổi, kiểm lại evidence.","Từ chối bản sửa, kiểm bằng chứng.","ambiguous-reject"],
      ["Worker thua đọc lại kết quả.","Worker gặp xung đột khi INSERT đọc lại bản ghi.","worker-race-role"],
      ["Agent lựa chọn hành động động.","Model quyết định bước tiếp theo dựa trên observation.","literal-dynamic-action"],
      ["Under-count số request thực tế.","Đếm thiếu số request thực tế.","mixed-language-fragment"],
      ["Parent nên?","Parent nên làm gì?","unfinished-question"],
    ]) {
      expect(findLanguageIssues(bad).map(x=>x.rule)).toContain(rule);
      expect(findLanguageIssues(good)).toEqual([]);
    }
    expect(findLanguageIssues("Bác bỏ luận điểm không có bằng chứng.")).toEqual([]);
    expect(findLanguageIssues("Worker thắng thua khi chơi game.".replace("Worker","Người chơi"))).toEqual([]);
    expect(findLanguageIssues("Giữ nguyên `Worker thua` trong fixture lỗi.")).toEqual([]);
  });
  it("rejects clipped questions without banning a period before a complete question",()=>{
    for(const stem of ["Tool báo thành công nhưng DB chưa ghi. Chấm?", "Provider lỗi 529. Nên?", "Tool timeout. Runtime nên?"]) {
      expect(findQuestionIssues(stem).map(issue=>issue.rule)).toContain("clipped-question-ending");
    }
    for(const stem of ["Tool báo thành công nhưng DB chưa ghi. Nên đánh giá kết quả thế nào?", "Worker A chưa trả kết quả. Parent nên làm gì?", "Mô hình trả sai dữ liệu. Vì sao?"]) {
      expect(findQuestionIssues(stem)).toEqual([]);
    }
    expect(bank["G4/8"][1].question).toContain("Theo tiêu chí hoàn thành tác vụ, nên đánh giá bản sửa như thế nào?");
    expect(Object.values(bank).flat().flatMap(q=>findQuestionIssues(q.question))).toEqual([]);
  });
  it("binds receipts to content hash, all dimensions and a blind answer",()=>{
    const item:SemanticItem={id:"G4/7/q2",kind:"quiz",hash:semanticHash({stem:"question",key:2}),answer:2};
    const valid:SemanticReport={reviewer:"fixture-reviewer",items:[{id:item.id,hash:item.hash,verdict:"pass",selectedAnswer:2,checks:{language:"pass",context:"pass",correctness:"pass",explanation:"pass",pedagogy:"pass"},notes:"The selected answer rejects an unauthorized write and verifies evidence."}]};
    expect(verifySemanticReport([item],valid)).toEqual([]);
    expect(verifySemanticReport([{...item,hash:semanticHash({stem:"changed",key:2})}],valid)).toContain(item.id+": stale content/source hash");
    expect(verifySemanticReport([item],{...valid,items:[]})).toContain(item.id+": not reviewed");
    expect(verifySemanticReport([item],{...valid,items:[{...valid.items[0],selectedAnswer:1}]})).toContain(item.id+": independent answer differs from key");
    expect(verifySemanticReport([item],{...valid,items:[{...valid.items[0],verdict:"fail",checks:{...valid.items[0].checks,correctness:"fail"}}]})).toContain(item.id+": failed or incomplete semantic dimension");
  });
  it("scans 627 items without presenting deterministic checks as semantic acceptance",()=>{
    const output=JSON.parse(execFileSync(process.execPath,["scripts/check-ai-handbook-semantic.mjs"],{encoding:"utf8",stdio:["ignore","pipe","pipe"]}));
    expect(output).toMatchObject({items:627,quizzes:570,theory:57,knownPatternIssues:[],semanticStatus:"review_required"});
    const quiz=bank["G4/7"][1];
    expect(quiz.options[quiz.answer]).toBe("Từ chối bản sửa, kiểm bằng chứng.");
    expect(quiz.question).toContain("Parent nên làm gì?");
  });
  it("exports a blind packet and only reveals gold in the second phase",()=>{
    const run=(flag:string)=>JSON.parse(execFileSync(process.execPath,["scripts/check-ai-handbook-semantic.mjs","--topic","G4/7",flag],{encoding:"utf8",stdio:["ignore","pipe","pipe"]}));
    const blind=run("--packet"),reveal=run("--reveal");
    expect(blind.items).toHaveLength(11);
    expect(blind.items.every((x:{gold?:unknown;answer?:unknown})=>!x.gold&&!Object.hasOwn(x,"answer"))).toBe(true);
    expect(reveal.items[2].gold.answer).toBe(bank["G4/7"][1].answer);
    expect(reveal.items.map((x:{hash:string})=>x.hash)).toEqual(blind.items.map((x:{hash:string})=>x.hash));
  });
});
