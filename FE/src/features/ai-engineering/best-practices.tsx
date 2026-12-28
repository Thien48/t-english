import { ExternalLink, ListChecks, ShieldCheck } from "lucide-react";
import data from "./best-practices.json";
import { TechnicalParagraphs } from "./technical-text";
import styles from "./guide.module.css";

const byTopic = new Map(data.cards.map(card => [`${card.module}/${card.topic}`,card]));
const sourceById = new Map(data.sources.map(source=>[source.id,source]));

export function hasBestPractice(moduleId: string, topic: number) {
  return byTopic.has(`${moduleId}/${topic}`);
}

/** Per-topic production guidance. The test is a proposed evidence gate, not
 *  a claim that the student's implementation or real production system passed. */
export function BestPracticeLesson({ moduleId, topic }: { moduleId: string; topic: number }) {
  const card = byTopic.get(`${moduleId}/${topic}`);
  if (!card) return null;
  const context = {moduleId, topic};
  return <section id="ai-best-practice" className={styles.productionStudy} data-best-practice={`${moduleId}/${topic}`}>
    <p className={`${styles.kicker} ${styles.practiceKicker}`}><ShieldCheck size={17} aria-hidden /> Best practice · {card.code} · Production</p>
    <h3>{card.title}</h3>
    <p className={styles.caseNote}>Khuyến nghị thiết kế và tình huống giả lập; tiêu chí kiểm thử bên dưới cần được thực thi để có bằng chứng. Không phải benchmark hay kết quả đạt DoD.</p>
    <div className={styles.productionBlock} data-practice-kind="action">
      <h4>Cách triển khai nên dùng</h4>
      <TechnicalParagraphs {...context} className={styles.prose} text={card.action}/>
    </div>
    <div className={styles.productionBlock} data-practice-kind="mechanism">
      <h4>Vì sao · cơ chế và trade-off</h4>
      <TechnicalParagraphs {...context} className={styles.prose} text={card.why}/>
    </div>
    <div className={styles.deepScenario} data-practice-kind="failure">
      <strong>Lỗi thường gặp khi đưa vào hệ thống thực</strong>
      <TechnicalParagraphs {...context} className={styles.prose} text={card.example}/>
    </div>
    <div className={styles.checkpoint} data-practice-kind="check">
      <ListChecks size={20} aria-hidden />
      <div><strong>Tiêu chí kiểm thử · evidence cần có</strong>
        <TechnicalParagraphs {...context} className={styles.prose} text={card.check}/>
      </div>
    </div>
    <div className={styles.productionSources}>
      <strong>Nguồn kỹ thuật chính thức</strong>
      <ul className={styles.sources}>{card.refs.map(id=>{
        const source=sourceById.get(id);
        return source ? <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer">{source.title}<ExternalLink size={15} aria-hidden /></a></li> : null;
      })}</ul>
      <p className={styles.caseNote}>Đã đối chiếu nguồn ngày {data.verifiedOn}. Nguyên lý được áp dụng theo kiến trúc giả định; kiểm phiên bản API/SDK và dữ liệu thực tế trước khi triển khai.</p>
    </div>
  </section>;
}
