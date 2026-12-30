import { ArrowRight, ExternalLink } from "lucide-react";
import { TechnicalParagraphs, TechnicalText } from "./technical-text";
import type { ReactNode } from "react";
import theory from "./theory-lessons.json";
import styles from "./guide.module.css";

type Lesson = { code:string; nature:string; mechanism:string[]; example:string; misconceptions:{mistake:string;correction:string}[]; source?:{title:string;url:string} };
const lessons: Record<string,Lesson> = theory;

// Four short, linked blocks. Deeper material and source-grounded term popovers
// remain separate; the first-pass reading never relies on the popover alone.
export function TheoryLesson({moduleId,topic,terms,glossary,diagram,casePreview,exampleExtra}:{
  moduleId:string;topic:number;terms:ReactNode;glossary:ReactNode;diagram:ReactNode;casePreview:ReactNode;exampleExtra?:ReactNode;
}) {
  const lesson=lessons[`${moduleId}/${topic}`];
  return <div className={styles.theoryLesson} data-theory-lesson={`${moduleId}/${topic}`}>
    <section className={styles.theoryBlock} data-theory-part="nature">
      <h4>Bản chất · Là gì và tại sao cần?</h4>
      <TechnicalParagraphs className={styles.prose} text={lesson.nature}/>
    </section>
    <section className={styles.theoryBlock} data-theory-part="mechanism">
      <h4>Cơ chế · Các thành phần phối hợp ra sao?</h4>
      <div className={styles.theoryMechanismLayout}>
        <div data-theory-visual>{diagram}</div>
        <div className={styles.theoryMechanismText}>
          <p className={styles.caseNote}>Đọc lần lượt các ý dưới đây và đối chiếu với sơ đồ. Có thể phóng to hoặc chạm vào node để xem chi tiết.</p>
          <ol className={styles.answerSteps} aria-label="Các ý chính của cơ chế">{lesson.mechanism.map((step,index)=>
            <li key={index}><span aria-hidden="true" className={styles.answerStepNumber}>{index+1}</span><p><TechnicalText text={step}/></p></li>
          )}</ol>
          <a className={styles.textLink} href="#ai-steps">Xem luồng vận hành chi tiết <ArrowRight size={17} aria-hidden /></a>
        </div>
      </div>
    </section>
    <section className={styles.theoryBlock} data-theory-part="example">
      <h4>Ví dụ minh họa khái niệm</h4>
      <p className={styles.caseNote}>Minh họa ngắn một khái niệm. Xem tình huống đầy đủ trong phần Ví dụ thực tế.</p>
      <TechnicalParagraphs className={styles.prose} text={lesson.example}/>
      {exampleExtra}
      {casePreview}
    </section>
    <section className={styles.theoryBlock} data-theory-part="misconceptions">
      <h4>Điều dễ hiểu sai</h4>
      <ul className={styles.misconceptions}>{lesson.misconceptions.map((item,index)=>
        <li key={index}>
          <p><strong>Ngộ nhận: </strong><TechnicalText text={item.mistake}/></p>
          <p><strong>Hiểu đúng: </strong><TechnicalText text={item.correction}/></p>
        </li>
      )}</ul>
    </section>
    <details className={styles.studyDetails} data-theory-part="terms">
      <summary>Tra cứu thuật ngữ chi tiết</summary>
      {terms}
    </details>
    {glossary}
    {lesson.source && <a className={styles.textLink} href={lesson.source.url} target="_blank" rel="noreferrer">{lesson.source.title} <ExternalLink size={15} aria-hidden="true"/></a>}
  </div>;
}
