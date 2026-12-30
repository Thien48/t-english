import Link from "next/link";
import { ArrowRight, ExternalLink, FlaskConical } from "lucide-react";
import data from "./production-labs.json";
import { TechnicalText, TechnicalParagraphs } from "./technical-text";
import { guideHref } from "./routes";
import styles from "./guide.module.css";

export const claudePracticePath = "/ai-engineering/claude-practice";
const tracks = [
  { id: "associate", label: "Associate", title: "Sử dụng AI có trách nhiệm", summary: "Xác định nhiệm vụ, kiểm chứng kết quả, quyền truy cập dữ liệu.", labs: ["L03", "L07", "L08", "L09"] },
  { id: "developer-foundations", label: "Developer · Foundations", title: "Xây integration có kiểm chứng", summary: "API, stream, retry, eval, tool và đóng gói workflow.", labs: ["L01", "L02", "L03", "L08", "L09", "L10"] },
  { id: "architect-foundations", label: "Architect · Foundations", title: "Thiết kế và bảo vệ lựa chọn", summary: "Control flow, isolation, source grounding và architecture decision.", labs: ["L02", "L03", "L06", "L07", "L09"] },
  { id: "developer-professional", label: "Developer · Professional", title: "Vận hành AI ở quy mô lớn", summary: "Observability, overload, incident, eval và quản lý worker.", labs: ["L01", "L02", "L03", "L04", "L05", "L06", "L08", "L09"] },
  { id: "architect-professional", label: "Architect · Professional", title: "Thiết kế enterprise end-to-end", summary: "SLO, budget, an toàn, ADR và vận hành bền vững.", labs: ["L04", "L05", "L06", "L07", "L08", "L09", "L10"] },
] as const;

export function hasProductionLab(module: string, topic: number) {
  return data.labs.some(lab => lab.module === module && lab.topic === topic);
}

export function ProductionLab({ module, topic }: { module: string; topic: number }) {
  const labs = data.labs.filter(lab => lab.module === module && lab.topic === topic);
  return <section className={styles.productionStudy} id="ai-practice">
    <p className={styles.kicker}>Production lab · Học qua failure mode</p>
    <h3>Thực hành &amp; kiểm chứng</h3>
    <p className={styles.caseNote}>Bài tập thiết kế riêng từ nguồn kỹ thuật công khai; fixture và số liệu giả định. Chưa chạy model thật hay chứng nhận đạt DoD.</p>
    {labs.map(lab => <div key={lab.id} className={styles.productionBlock}>
      <h4>{lab.id} · {lab.title}</h4>
      <TechnicalParagraphs moduleId={module} topic={topic} className={styles.prose} text={lab.why} />
      <div className={styles.deepScenario}><strong>Tình huống thực tế</strong><TechnicalParagraphs moduleId={module} topic={topic} className={styles.prose} text={lab.scenario} /></div>
      <h4>Luồng xử lý</h4>
      <ol className={styles.trace}>{lab.flow.map((step, index) => <li key={step}><span className={styles.stepNumber} aria-hidden="true">{String(index+1).padStart(2,"0")}</span><div className={styles.traceBody}><TechnicalParagraphs moduleId={module} topic={topic} className={styles.prose} text={step} /></div></li>)}</ol>
      <div className={styles.ioGrid}><div className={styles.io}><h4>Fixture giả lập</h4><pre>{lab.fixture}</pre></div><div className={styles.io}><h4>Kết quả mong đợi</h4><pre>{lab.result}</pre></div></div>
      <p className={styles.question}><TechnicalText moduleId={module} topic={topic} text={lab.question} /></p>
      <details className={styles.studyDetails}><summary>Tự suy nghĩ trước · Xem hướng giải</summary><TechnicalParagraphs moduleId={module} topic={topic} className={styles.prose} text={lab.answer} /></details>
      <div className={styles.checkpoint}><FlaskConical size={20} aria-hidden="true" /><div><strong>Python lab · Tiêu chí nghiệm thu</strong><TechnicalParagraphs moduleId={module} topic={topic} className={styles.prose} text={lab.lab} /></div></div>
      <ul className={styles.sources}>{lab.sources.map(([title, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{title}<ExternalLink size={15} aria-hidden="true"/></a></li>)}</ul>
      <p className={styles.caseNote}>Ngày rà nguồn: {data.verifiedOn}. Kiểm lại tài liệu SDK/API khi thực thi.</p>
    </div>)}
    <Link className={styles.textLink} href={claudePracticePath}>Về lộ trình luyện Claude <ArrowRight size={17} aria-hidden="true"/></Link>
  </section>;
}

export function ClaudePractice({ track }: { track?: string }) {
  const current = tracks.find(item => item.id === track) ?? tracks[1];
  const labs = data.labs.filter(lab => (current.labs as readonly string[]).includes(lab.id));
  return <section className={styles.guide} lang="vi">
    <nav className={styles.breadcrumb} aria-label="Điều hướng lộ trình"><Link href={guideHref()}>← Mục lục AI Engineering</Link></nav>
    <header className={styles.hero}><p className={styles.tag}>Lộ trình tự học · Không phải tài liệu thi chính thức</p><h1>Claude Certification · Thực chiến</h1><p>Chọn hướng năng lực rồi luyện qua các tình huống doanh nghiệp và bài Python trong cẩm nang. Mỗi bài chia cơ chế, luồng xử lý, input, kết quả kỳ vọng, câu hỏi và tiêu chí kiểm thử.</p><div className={styles.stats}><span>5 hướng ôn</span><span>{data.labs.length} production labs</span><span>Nguồn công khai</span></div></header>
    <section className={styles.panel}>
      <h2>Chọn hướng học</h2>
      <nav className={styles.practiceTracks} aria-label="Hướng năng lực Claude">{tracks.map(item => <Link key={item.id} href={claudePracticePath+"?track="+item.id} aria-current={current.id === item.id ? "page" : undefined}>{item.label}</Link>)}</nav>
      <h3>{current.title}</h3><p>{current.summary}</p>
      <div className={styles.catalog}>{labs.map(lab => <Link key={lab.id} className={styles.moduleLink} href={guideHref(lab.module,lab.topic)+"#ai-practice"}><span className={styles.number}>{lab.id}</span><span className={styles.moduleName}><strong>{lab.title}</strong><span>{lab.module} · Bài {lab.topic} · {lab.level}</span></span><ArrowRight size={20} aria-hidden="true"/></Link>)}</div>
    </section>
    <section className={styles.panel}><h2>Cách tự đánh giá</h2><p>Hiểu cơ chế → tự viết Python → tạo lỗi giả lập → chạy test → ghi trace và kết quả → giải thích trade-off. Bài đọc không thay cho năng lực thực hành, đề thi hoặc chứng nhận.</p><p>Bài tập được biên soạn độc lập, không sao chép câu hỏi thi, bài giảng hoặc tài liệu riêng của đối tác.</p><ul className={styles.sources}><li><a href="https://academy.claude.com/courses" target="_blank" rel="noreferrer">Claude Academy · khóa công khai <ExternalLink size={15} aria-hidden/></a></li><li><a href="https://anthropic-partners.skilljar.com/page/partner-certifications" target="_blank" rel="noreferrer">Partner Academy · xem hướng dẫn chứng chỉ hiện tại <ExternalLink size={15} aria-hidden/></a></li></ul><p className={styles.caseNote}>Khóa Building with the Claude API trên Claude Academy đang được thay thế bằng các khóa ngắn hơn (đối chiếu ngày {data.verifiedOn}). Xem thông báo trên trang khóa học <a href="https://academy.claude.com/courses/building-with-the-claude-api" target="_blank" rel="noreferrer">Building with the Claude API</a>.</p></section>
  </section>;
}
