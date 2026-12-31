import { ArrowRight, ExternalLink } from "lucide-react";
import { TechnicalParagraphs, TechnicalText, getLessonTerms, segmentTechnicalText } from "./technical-text";
import type { ReactNode } from "react";
import theory from "./theory-lessons.json";
import { theoryReadingPages } from "./lesson-navigation";
import { LessonReadingPages } from "./lesson-sections";
import styles from "./guide.module.css";

type Lesson = { code:string; nature:string; why:string[]; mechanism:string[]; example:string; whenUse:string; whenAvoid:string; limits:string; misconceptions:{mistake:string;correction:string}[]; source?:{title:string;url:string} };
const lessons: Record<string,Lesson> = theory;

// Keep the teaching sequence in the existing three reading pages. Definitions,
// reasons, mechanism, use/avoid and limitations are distinct independent ideas.
export function TheoryLesson({moduleId,topic,terms,glossary,diagram,casePreview,exampleExtra,deepTheory}:{
  moduleId:string;topic:number;terms:ReactNode;glossary:ReactNode;diagram:ReactNode;casePreview:ReactNode;exampleExtra?:ReactNode;deepTheory:ReactNode;
}) {
  const lesson=lessons[`${moduleId}/${topic}`];
  // Allocate each sourced tooltip to its first occurrence in the teaching
  // page, rather than repeating it in every paragraph or mechanism step.
  const allTerms=getLessonTerms(moduleId,topic);
  function firstUse(passages:readonly string[]){
    const seen=new Set<string>();
    return passages.map(text=>{
      const terms=new Set(segmentTechnicalText(text,allTerms,seen).flatMap(segment=>segment.kind==="concept"?[segment.concept.term]:[]));
      return allTerms.filter(match=>terms.has(match.concept.term));
    });
  }
  const [natureTerms,whyTerms,...mechanismTerms]=firstUse([lesson.nature,lesson.why.join("\n"),...lesson.mechanism]);
  const [exampleTerms,useTerms,avoidTerms,limitsTerms,...misconceptionTerms]=firstUse([lesson.example,lesson.whenUse,lesson.whenAvoid,lesson.limits,...lesson.misconceptions.flatMap(item=>[item.mistake,item.correction])]);
  return <div className={styles.theoryLesson} data-theory-lesson={`${moduleId}/${topic}`}>
    <LessonReadingPages pages={[{...theoryReadingPages[0],body:<><section className={styles.theoryBlock} data-theory-part="nature">
      <h4>1. Khái niệm · Là gì?</h4>
      <TechnicalParagraphs termMatches={natureTerms} className={styles.prose} text={lesson.nature}/>
    </section>
    <section className={styles.theoryBlock} data-theory-part="why">
      <h4>2. Tại sao cần?</h4>
      <TechnicalParagraphs termMatches={whyTerms} className={styles.prose} text={lesson.why.join("\n")}/>
    </section>
    <section className={styles.theoryBlock} data-theory-part="mechanism">
      <h4>3. Cơ chế · Hoạt động như thế nào?</h4>
      <div className={styles.theoryMechanismLayout}>
        <div className={styles.theoryMechanismText}>
          <p className={styles.caseNote}>Đọc nguyên lý theo thứ tự bên dưới. Chạm hoặc rê chuột lên từng khối trong sơ đồ để xem chức năng, đầu vào, đầu ra và điều kiện chuyển bước.</p>
          <ol className={styles.answerSteps} aria-label="Các ý chính của cơ chế">{lesson.mechanism.map((step,index)=>
            <li key={index}><span aria-hidden="true" className={styles.answerStepNumber}>{index+1}</span><p><TechnicalText termMatches={mechanismTerms[index]} text={step}/></p></li>
          )}</ol>
        </div>
        <div data-theory-visual>{diagram}</div>
      </div>
    </section></>},{...theoryReadingPages[1],body:<><section className={styles.theoryBlock} data-theory-part="example">
      <h4>4. Ví dụ minh họa khái niệm</h4>
      <p className={styles.caseNote}>Minh họa ngắn một khái niệm. Xem tình huống đầy đủ trong phần Ví dụ thực tế.</p>
      <TechnicalParagraphs termMatches={exampleTerms} className={styles.prose} text={lesson.example}/>
      {exampleExtra}
      {casePreview}
    </section>
    <section className={styles.theoryBlock} data-theory-part="application">
      <h4>5. Khi nào nên và không nên áp dụng?</h4>
      <div className={styles.theoryDecisionGrid}>
        <div className={styles.theoryDecision} data-theory-part="when-use"><h5>Nên áp dụng</h5><TechnicalParagraphs termMatches={useTerms} text={lesson.whenUse}/></div>
        <div className={styles.theoryDecision} data-theory-part="when-avoid"><h5>Không nên hoặc cần cân nhắc</h5><TechnicalParagraphs termMatches={avoidTerms} text={lesson.whenAvoid}/></div>
      </div>
    </section>
    <section className={styles.theoryBlock} data-theory-part="limits">
      <h4>6. Giới hạn và rủi ro</h4>
      <TechnicalParagraphs termMatches={limitsTerms} className={styles.prose} text={lesson.limits}/>
    </section>
    <section className={styles.theoryBlock} data-theory-part="misconceptions">
      <h4>Điều dễ hiểu sai</h4>
      <ul className={styles.misconceptions}>{lesson.misconceptions.map((item,index)=>
        <li key={index}>
          <p><strong>Ngộ nhận: </strong><TechnicalText termMatches={misconceptionTerms[index*2]} text={item.mistake}/></p>
          <p><strong>Hiểu đúng: </strong><TechnicalText termMatches={misconceptionTerms[index*2+1]} text={item.correction}/></p>
        </li>
      )}</ul>
    </section>
    <div className={styles.theoryCheck} data-theory-part="check">
      <div><strong>Kiểm tra khả năng hiểu</strong><p className={styles.caseNote}>Luyện 10 câu tình huống hoặc thử áp dụng vào bài thiết kế.</p></div>
      <a href="#ai-deep-dive" className={styles.textLink}>Mở Hỏi sâu <ArrowRight size={16} aria-hidden/></a>
      <a href="#ai-challenge" className={styles.textLink}>Thử thách <ArrowRight size={16} aria-hidden/></a>
    </div>
    </>},{...theoryReadingPages[2],body:<><details className={styles.studyDetails} data-theory-part="terms">
      <summary>Tra cứu thuật ngữ chi tiết</summary>
      {terms}
    </details>
    {glossary}
    {deepTheory}
    {lesson.source && <a className={styles.textLink} href={lesson.source.url} target="_blank" rel="noreferrer">{lesson.source.title} <ExternalLink size={15} aria-hidden="true"/></a>}
    </>}]}/>
  </div>;
}
