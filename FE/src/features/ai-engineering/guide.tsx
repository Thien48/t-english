import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, Lightbulb, ListChecks } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { notFound } from "next/navigation";
import content from "./content.json";
import deepContent from "./deep-content.json";
import { ModuleDiagram } from "./module-diagram";
import { CopyExample } from "./copy-example";
import styles from "./guide.module.css";

export type GuideSearch = { module?: string | string[]; topic?: string | string[] };

const sections = content.sections;
const total = sections.reduce((sum, section) => sum + section.cards.length, 0);

function formatExample(text: string) {
  try { return JSON.stringify(JSON.parse(text), null, 2); } catch { return text; }
}
export function guideHref(base: string, module?: string, topic = 1) {
  return module ? `${base}/ai-engineering?module=${module}&topic=${topic}` : `${base}/ai-engineering`;
}

export function resolveGuide(search: GuideSearch) {
  if (search.module === undefined && search.topic === undefined) return null;
  const index = sections.findIndex(section => section.n === search.module);
  const raw = search.topic ?? "1";
  if (index < 0 || typeof raw !== "string" || !/^[1-9]\d*$/.test(raw)) return undefined;
  const section = sections[index], topic = Number(raw);
  if (!Number.isSafeInteger(topic) || topic > section.cards.length) return undefined;
  return { index, section, topic };
}

export function AiEngineeringGuide({ base, search }: { base: "/guest" | "/home"; search: GuideSearch }) {
  const selected = resolveGuide(search);
  if (selected === undefined) notFound();
  if (!selected) return <section className={styles.guide} lang="vi">
    <header className={styles.hero} id="lesson-top">
      <p className={styles.tag}>AIM L2c → L3a</p>
      <h1>Cẩm nang AI Engineering</h1>
      <p>Học sâu từng chủ đề: lý thuyết, sơ đồ, luồng chạy từng bước và ví dụ đầu vào/đầu ra. Từ nền tảng đến hệ thống AI có thể kiểm thử.</p>
      <div className={styles.stats}><span>{sections.length} module</span><span>{total} chủ đề</span><span>{content.refs.length} nguồn đọc sâu</span><span>{sections.length} sơ đồ Archify</span></div>
    </header>
    <h2>Mục lục</h2>
    <div className={styles.catalog}>
      {sections.map(section => <Link className={styles.moduleLink} href={guideHref(base, section.n)} key={section.n}>
        <span className={styles.number}>{section.n}</span><span className={styles.moduleName}><strong>{section.title}</strong><span>{section.cards.length} chủ đề · {section.group}</span></span><ArrowRight size={20} aria-hidden />
      </Link>)}
    </div>
    <AppCard className={styles.panel}><h2>Phương pháp học</h2><p>Đọc tài liệu → tự giải thích → implement tối thiểu → eval → trace/debug → ghi evidence.</p><p>Model đề xuất, code xác minh, quyền ở runtime, eval trước khi tăng độ phức tạp.</p><a href="#ai-sources" className={styles.textLink}>Xem toàn bộ nguồn tham khảo ↓</a></AppCard>
    <details className={styles.panel} id="ai-sources"><summary>Thư viện {content.refs.length} nguồn chính thức và chuyên sâu</summary><ul className={styles.sources}>{content.refs.map(([id, title, href]) => <li key={id}><a href={href} target="_blank" rel="noreferrer">[{id}] {title} <ExternalLink size={15} aria-hidden /></a></li>)}</ul></details>
  </section>;

  const { section, index, topic } = selected;
  const [code, title, theory, operation, example] = section.cards[topic - 1];
  const moduleId = section.n as keyof typeof deepContent;
  const detailed = deepContent[moduleId][topic - 1];
  const previous = topic > 1 ? guideHref(base, section.n, topic - 1) : index > 0 ? guideHref(base, sections[index - 1].n, sections[index - 1].cards.length) : guideHref(base);
  const next = topic < section.cards.length ? guideHref(base, section.n, topic + 1) : index + 1 < sections.length ? guideHref(base, sections[index + 1].n) : guideHref(base);
  const sources = content.refs.filter(([id]) => section.src.split(" · ").includes(id));
  return <section className={styles.guide} lang="vi">
    <nav className={styles.breadcrumb} aria-label="Điều hướng cẩm nang"><Link href={guideHref(base)}><ArrowLeft size={18} aria-hidden /> Mục lục</Link><span>Module {index + 1}/{sections.length}</span></nav>
    <header className={styles.hero} id="lesson-top">
      <p className={styles.tag}>{section.n} · {section.group}</p><h1>{section.title}</h1><p>{section.desc}</p>
      <div className={styles.progress} aria-label={`Chủ đề ${topic} trên ${section.cards.length}`}><span>Chủ đề {topic}/{section.cards.length}</span><progress value={topic} max={section.cards.length} /></div>
    </header>
    <nav className={styles.pagination} aria-label="Chọn chủ đề">{section.cards.map((card, i) => <Link href={guideHref(base, section.n, i + 1)} key={i} aria-label={`Chủ đề ${i + 1}: ${card[1]}`} aria-current={i + 1 === topic ? "page" : undefined}>{i + 1}</Link>)}</nav>
    <article className={styles.reader}>
      <header className={styles.topicHeader}><span className={styles.topicCode}>{code}</span><div><h2>{title}</h2><p>Bài học chi tiết · Ví dụ minh họa theo T-English</p></div></header>
      <nav className={styles.jumpLinks} aria-label="Trong bài học"><a href="#ai-theory">Lý thuyết</a><a href="#ai-steps">Vận hành</a><a href="#ai-example">Ví dụ</a><a href="#ai-check">Tự kiểm tra</a></nav>
      <section id="ai-theory" className={styles.chapter}><h3>Lý thuyết</h3><p className={styles.lead}>{theory}</p><p>{detailed.concept}</p></section>
      <ModuleDiagram id={moduleId} expanded={topic === 1} />
      <section id="ai-steps" className={styles.chapter}><h3>Cách vận hành</h3><p>{operation}</p><ol className={styles.trace}>{detailed.steps.map((step, i) => <li key={i}><span className={styles.stepNumber} aria-hidden="true">{String(i+1).padStart(2,"0")}</span><p>{step}</p></li>)}</ol></section>
      <section className={styles.caseStudy} id="ai-example">
        <h3><BookOpen size={20} aria-hidden /> Ví dụ thực tế · T-English</h3><p>{example}</p><p className={styles.caseNote}>Tình huống giả lập để học và kiểm thử, không khẳng định tính năng đã triển khai.</p>
        <CopyExample key={section.n + topic} input={formatExample(detailed.input)} output={formatExample(detailed.output)} />
        <div className={styles.ioGrid}><div className={styles.io}><h4>Đầu vào</h4><pre>{formatExample(detailed.input)}</pre></div><div className={styles.io}><h4>Kết quả mong đợi</h4><pre>{formatExample(detailed.output)}</pre></div></div>
      </section>
      <section id="ai-check" className={styles.check}><h3><Lightbulb size={20} aria-hidden /> Tự kiểm tra &amp; lỗi thường gặp</h3><p>{detailed.check}</p><div className={styles.checkpoint}><ListChecks size={20} aria-hidden /><div><strong>Checkpoint toàn module</strong><p>{section.gate}</p></div></div></section>
    </article>
    <nav aria-label="Bài trước và bài tiếp theo" className={styles.pager}>
      <Link href={previous + "#lesson-top"}><ArrowLeft size={18} aria-hidden />{topic === 1 && index === 0 ? "Mục lục" : "Bài trước"}</Link>
      <Link className={styles.primary} href={next + "#lesson-top"}>{topic === section.cards.length && index === sections.length - 1 ? "Về mục lục" : "Bài tiếp theo"}<ArrowRight size={18} aria-hidden /></Link>
    </nav>
    <details className={styles.panel}><summary>Luồng vận hành toàn module</summary><ol className={styles.flow}>{section.flow.map((step, i) => <li key={i}>{step}</li>)}</ol><h3>Checkpoint / tiêu chí đánh giá</h3><p>{section.gate}</p></details>
    <details className={styles.panel}><summary>Nguồn tham khảo ({sources.length})</summary><ul className={styles.sources}>{sources.map(([id, label, href]) => <li key={id}><a href={href} target="_blank" rel="noreferrer">[{id}] {label}<ExternalLink size={15} aria-hidden /></a></li>)}</ul></details>
  </section>;
}
