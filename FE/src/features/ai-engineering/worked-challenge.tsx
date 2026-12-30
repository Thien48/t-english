import { ExternalLink } from "lucide-react";
import { ConceptGlossary } from "./concept-glossary";
import { TechnicalText, TechnicalParagraphs } from "./technical-text";
import data from "./worked-challenges.json";
import styles from "./guide.module.css";

type WorkedCase = {
  code: string;
  scenario: string;
  question: string;
  risk: string;
  steps: string[];
  check: string;
  advanced: string;
  hint: string;
  transfer: { question: string; answer: string };
  sources?: { title: string; url: string }[];
};
const cases: Record<string, WorkedCase> = data;

// Read the problem uninterrupted. Source-grounded definitions remain available
// in a separate glossary; answers stay concealed until the learner opens them.
export function WorkedChallenge({ moduleId, topic }: { moduleId: string; topic: number }) {
  const item = cases[`${moduleId}/${topic}`];
  return <div className={styles.workedChallenge} data-worked-challenge={`${moduleId}/${topic}`}>
    <div className={styles.questionContext} data-case-part="scenario">
      <h4>Tình huống giả lập</h4>
      <TechnicalParagraphs className={styles.prose} text={item.scenario}/>
    </div>
    <div className={styles.questionPrompt} data-case-part="question">
      <span>Yêu cầu</span>
      <p className={styles.challengeQuestion}><TechnicalText text={item.question}/></p>
    </div>
    <p className={styles.caseNote}>Thử tự phác thảo giải pháp. Mở từng phần theo nhu cầu, sau đó thử vận dụng vào tình huống mới.</p>
    <details className={styles.studyDetails}><summary>Xem gợi ý</summary><TechnicalParagraphs className={styles.prose} text={item.hint}/></details>
    <details className={styles.studyDetails} data-case-part="answer">
      <summary>A · Hướng giải cơ bản</summary>
      <div className={styles.workedAnswer}>
        <div className={styles.answerSection} data-case-part="risk">
          <h4>Vì sao cần xử lý?</h4>
          <TechnicalParagraphs className={styles.prose} text={item.risk}/>
        </div>
        <div className={styles.answerSection} data-case-part="steps">
          <h4>Kiến thức cốt lõi · Cách xử lý</h4>
          <ol className={styles.answerSteps}>{item.steps.map((step, index)=>
            <li key={index}><span aria-hidden="true" className={styles.answerStepNumber}>{index+1}</span><p><TechnicalText text={step}/></p></li>
          )}</ol>
        </div>
      </div>
    </details>
    <details className={styles.studyDetails} data-case-part="verification">
      <summary>B · Kiểm chứng thiết kế</summary>
      <div className={styles.workedAnswer}>
        <div className={styles.answerSection} data-case-part="check">
          <h4>Kiểm chứng kết quả</h4>
          <TechnicalParagraphs className={styles.prose} text={item.check}/>
        </div>
      </div>
    </details>
    <details className={styles.studyDetails} data-case-part="production">
      <summary>C · Kiến thức Production</summary>
      <div className={styles.workedAnswer}>
        <div className={styles.answerSection} data-case-part="advanced">
          <h4>Kiến thức nâng cao · Khi áp dụng production</h4>
          <TechnicalParagraphs className={styles.prose} text={item.advanced}/>
        </div>
        <ConceptGlossary moduleId={moduleId} topic={topic}/>
        {item.sources && <div className={styles.answerSection}><h4>Nguồn đọc thêm</h4><ul className={styles.sources}>{item.sources.map(source=><li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}<ExternalLink size={15} aria-hidden="true"/></a></li>)}</ul></div>}
      </div>
    </details>
    <details className={styles.studyDetails} data-case-part="transfer">
      <summary>Kiểm tra tư duy · Vận dụng</summary>
      <div className={styles.workedAnswer}>
        <p className={styles.caseNote}>Sau khi đối chiếu hướng giải, tự trả lời tình huống mới trước khi mở đáp án.</p>
        <div className={styles.questionPrompt} data-case-part="transfer-question"><p><TechnicalText text={item.transfer.question}/></p></div>
        <details className={styles.transferAnswer} data-case-part="transfer-answer">
          <summary>Đối chiếu câu trả lời</summary>
          <TechnicalParagraphs className={styles.prose} text={item.transfer.answer}/>
        </details>
      </div>
    </details>
  </div>;
}
