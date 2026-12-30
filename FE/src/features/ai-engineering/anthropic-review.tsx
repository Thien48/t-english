import Link from "next/link";
import { ArrowRight, ExternalLink, ChevronDown } from "lucide-react";
import { guideHref } from "./routes";
import review from "./anthropic-coverage.json";
import { TechnicalText, TechnicalParagraphs } from "./technical-text";
import styles from "./guide.module.css";

const sourceById = new Map(review.sources.map(source => [source.id, source]));
export const hasAnthropicAddition = (module: string, topic: number) =>
  review.cards.some(card => card.module === module && card.topic === topic);

const statuses: Record<string, string> = {
  mapped: "Đã đối chiếu",
  compared: "Đã đối chiếu hai cách",
  pending_scope: "Chờ đối chiếu khác biệt",
  reference: "Đọc thêm, không sửa bài",
  unverified: "Chưa xác minh",
};

export function AnthropicLesson({ module, topic }: { module: string; topic: number }) {
  const cards = review.cards.filter(card => card.module === module && card.topic === topic);
  if (!cards.length) return null;
  return (
    <section className={styles.productionStudy} id="ai-anthropic">
      <p className={styles.kicker}>Bổ sung từ source audit · Anthropic</p>
      <h3>Kiến thức mở rộng đã đối chiếu</h3>
      <p className={styles.caseNote}>Nguyên lý dùng chung và ví dụ riêng của Claude được phân biệt. Bài lab là đề xuất thực hành, chưa có số đo model thật.</p>
      {cards.map(card => (
        <div className={styles.productionBlock} key={card.title}>
          <h4>{card.title}</h4>
          <TechnicalParagraphs moduleId={module} topic={topic} claude className={styles.prose} text={card.what} />
          <p className={styles.kicker}>Luồng vận hành</p>
          <ol className={styles.flow}>{card.flow.map((step, i) => <li key={i}><TechnicalParagraphs moduleId={module} topic={topic} claude text={step} /></li>)}</ol>
          <div className={styles.deepScenario}><strong>Tình huống thực tế</strong><TechnicalParagraphs moduleId={module} topic={topic} claude className={styles.prose} text={card.example} /></div>
          <p className={styles.question}><TechnicalText moduleId={module} topic={topic} claude text={card.question} /></p>
          <details className={styles.studyDetails}><summary>Tự suy nghĩ trước · Xem hướng giải</summary><TechnicalParagraphs moduleId={module} topic={topic} claude className={styles.prose} text={card.answer} /></details>
          <div className={styles.io}><h4>Bài lab Python đề xuất</h4><TechnicalParagraphs moduleId={module} topic={topic} claude className={styles.prose} text={card.lab} /></div>
          <ul className={styles.sources}>{card.refs.map(id => {
            const source = sourceById.get(id);
            return source ? <li key={id}><a href={source.url} target="_blank" rel="noreferrer">{source.title} <ExternalLink size={15} aria-hidden /></a></li> : null;
          })}</ul>
        </div>
      ))}
      <Link className={styles.textLink} href={guideHref()+"#ai-anthropic-audit"}>Danh mục nguồn và trạng thái đối chiếu <ArrowRight size={17} aria-hidden /></Link>
    </section>
  );
}

export function AnthropicAudit() {
  return (
    <section className={styles.panel} id="ai-anthropic-audit">
      <p className={styles.kicker}>Kiểm chứng nguồn · {review.verifiedOn}</p>
      <h2>Knowledge Coverage Audit · Anthropic</h2>
      <p>{review.scope}</p>
      <div className={styles.stats}><span>{review.sources.length} bài nguồn</span><span>{review.cards.length} bài bổ sung</span><span>{review.sources.filter(s => s.status === "compared").length} khác biệt có so sánh</span></div>
      <p className={styles.caseNote}>Không dùng số lượng bài đọc làm bằng chứng đạt toàn bộ DoD. Chỉ thay phần thiếu đã đối chiếu, trình bày song song các kỹ thuật khác biệt đã review; bài lab chỉ được coi là đạt khi có kết quả thực hành.</p>
      <details className={styles.studyDetails}>
        <summary>Danh sách từng nguồn &amp; kết luận <ChevronDown size={16} aria-hidden /></summary>
        <ul className={styles.auditList}>
          {review.sources.map(source => <li key={source.id}>
            <strong><a href={source.url} target="_blank" rel="noreferrer">{source.title} <ExternalLink size={14} aria-hidden /></a></strong>
            <span className={styles.auditBadge}>{statuses[source.status] ?? source.status}</span>
            <TechnicalParagraphs claude text={source.note} />
            {source.topics.length > 0 && <div className={styles.auditTopics}>{source.topics.map(topic => {
              const [module, n] = topic.split("/");
              return <Link key={topic} href={guideHref(module, Number(n))+"#ai-anthropic"}>{module} · Bài {n}</Link>;
            })}</div>}
          </li>)}
        </ul>
      </details>
    </section>
  );
}
