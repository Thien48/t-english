import { BookOpen, AlertTriangle, CheckCircle2, ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import examples from "./practical-examples.json";
import { TechnicalParagraphs, TechnicalText } from "./technical-text";
import { CopyExample } from "./copy-example";
import styles from "./guide.module.css";

type PracticalCase = {
  title: string;
  scenario: string;
  input: string;
  steps: string[];
  output: string;
  observation?: string;
  why: string;
  wrong: string;
};
const cases: Record<string, PracticalCase> = examples;

function formatPayload(text: string) {
  try { return { text: JSON.stringify(JSON.parse(text), null, 2), structured:true }; }
  catch { return { text, structured:false }; }
}

// An optional short path through the *same* case, not a second authored example.
export function PracticalExamplePreview({moduleId,topic}:{moduleId:string;topic:number}) {
  const lesson=cases[`${moduleId}/${topic}`];
  const termContext={moduleId,topic};
  return <details className={styles.studyDetails} data-theory-case-preview>
    <summary>Theo dõi cách xử lý qua ví dụ thực tế</summary>
    <div className={styles.theoryCaseBody}>
      <strong>{lesson.title}</strong>
      <p className={styles.caseNote}>Tình huống giả lập. Đây là luồng rút gọn, không phải kết quả chạy thật.</p>
      <TechnicalParagraphs {...termContext} className={styles.prose} text={lesson.scenario} />
      <ol className={styles.answerSteps} aria-label="Các bước xử lý trong ví dụ thực tế">{lesson.steps.map((step,index) =>
        <li key={index}><span className={styles.answerStepNumber} aria-hidden="true">{index+1}</span><p><TechnicalText {...termContext} text={step}/></p></li>
      )}</ol>
      <a className={styles.textLink} href="#ai-example">Xem đầu vào, kết quả và trường hợp sai <ArrowRight size={17} aria-hidden /></a>
    </div>
  </details>;
}

export function PracticalExample({ moduleId, topic, hasLab, priorNote }: {
  moduleId: string; topic: number; hasLab: boolean; priorNote?: string;
}) {
  const lesson = cases[`${moduleId}/${topic}`];
  const termContext = { moduleId, topic };
  const prose = (text: string): ReactNode => <TechnicalParagraphs {...termContext} className={styles.prose} text={text} />;
  const input = formatPayload(lesson.input);
  const output = formatPayload(lesson.output);
  return <section className={styles.caseStudy} id="ai-example" data-practical-case={`${moduleId}/${topic}`}>
    <p className={styles.kicker}>Case study · Áp dụng vào một tình huống</p>
    <h3><BookOpen size={20} aria-hidden /> Ví dụ thực tế</h3>
    <h4 className={styles.caseTitle}>{lesson.title}</h4>
    <p className={styles.caseNote}>Tình huống và kết quả giả lập để học thiết kế, không khẳng định tính năng đã triển khai hoặc số đo production.</p>
    <div className={styles.caseBlock} data-case-part="scenario">
      <h4>Tình huống</h4>
      {prose(lesson.scenario)}
    </div>
    <div className={styles.io} data-case-part="input"><h4>Đầu vào</h4><pre className={input.structured ? undefined : styles.casePayloadText}>{input.text}</pre></div>
    <div className={styles.caseBlock} data-case-part="processing">
      <h4>Cách hệ thống xử lý</h4>
      <ol className={styles.answerSteps}>{lesson.steps.map((step,index) =>
        <li key={index}><span className={styles.answerStepNumber} aria-hidden="true">{index+1}</span><p><TechnicalText {...termContext} text={step} /></p></li>
      )}</ol>
    </div>
    <div className={styles.io} data-case-part="output"><h4>Kết quả mong đợi</h4><pre className={output.structured ? undefined : styles.casePayloadText}>{output.text}</pre></div>
    {lesson.observation && <div className={styles.io} data-case-part="observation"><h4>Kết quả quan sát giả định</h4><pre className={styles.casePayloadText}>{lesson.observation}</pre></div>}
    <div className={styles.caseContrast}>
      <div className={styles.caseBlock} data-case-part="why">
        <h4><CheckCircle2 size={18} aria-hidden /> Vì sao đúng?</h4>
        {prose(lesson.why)}
      </div>
      <div className={styles.caseBlock} data-case-part="wrong">
        <h4><AlertTriangle size={18} aria-hidden /> Trường hợp sai</h4>
        {prose(lesson.wrong)}
      </div>
    </div>
    {priorNote && <details className={styles.studyDetails}>
      <summary>Đọc thêm: ghi chú kỹ thuật liên quan</summary>
      {prose(priorNote)}
    </details>}
    <CopyExample key={moduleId + topic} input={input.text} output={output.text} />
    <div className={styles.caseNext}>
      <div>
        <strong>{hasLab ? "Thực hành tiếp" : "Vận dụng tiếp"}</strong>
        <p>{hasLab ? "Chủ đề này có production lab riêng với fixture và tiêu chí nghiệm thu." : "Chủ đề này có bài Thử thách để kiểm tra tư duy thiết kế, chưa có production lab riêng."}</p>
      </div>
      <a className={styles.textLink} href={hasLab ? "#ai-practice" : "#ai-challenge"}>{hasLab ? "Mở Thực chiến" : "Mở Thử thách"} <ArrowRight size={17} aria-hidden /></a>
    </div>
  </section>;
}
