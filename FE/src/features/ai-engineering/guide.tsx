import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { notFound } from "next/navigation";
import content from "./content.json";
import styles from "./guide.module.css";

export type GuideSearch = { module?: string | string[]; topic?: string | string[] };

const sections = content.sections;
const total = sections.reduce((sum, section) => sum + section.cards.length, 0);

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
    <header className={styles.hero}>
      <p className={styles.tag}>AIM L2c → L3a</p>
      <h1>Cẩm nang AI Engineering</h1>
      <p>Lý thuyết, cách vận hành và ví dụ thực tế trong T-English. Học từ nền tảng đến hệ thống AI có thể kiểm thử.</p>
      <div className={styles.stats}><span>{sections.length} module</span><span>{total} chủ đề</span><span>{content.refs.length} nguồn đọc sâu</span></div>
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
  const previous = topic > 1 ? guideHref(base, section.n, topic - 1) : index > 0 ? guideHref(base, sections[index - 1].n, sections[index - 1].cards.length) : guideHref(base);
  const next = topic < section.cards.length ? guideHref(base, section.n, topic + 1) : index + 1 < sections.length ? guideHref(base, sections[index + 1].n) : guideHref(base);
  const sources = content.refs.filter(([id]) => section.src.split(" · ").includes(id));
  return <section className={styles.guide} lang="vi">
    <nav className={styles.breadcrumb} aria-label="Điều hướng cẩm nang"><Link href={guideHref(base)}><ArrowLeft size={18} aria-hidden /> Mục lục</Link><span>Module {index + 1}/{sections.length}</span></nav>
    <header className={styles.hero}>
      <p className={styles.tag}>{section.n} · {section.group}</p><h1>{section.title}</h1><p>{section.desc}</p>
      <div className={styles.progress} aria-label={`Chủ đề ${topic} trên ${section.cards.length}`}><span>Chủ đề {topic}/{section.cards.length}</span><progress value={topic} max={section.cards.length} /></div>
    </header>
    <nav className={styles.pagination} aria-label="Chọn chủ đề">{section.cards.map((card, i) => <Link href={guideHref(base, section.n, i + 1)} key={card[0]} aria-label={`Chủ đề ${i + 1}: ${card[1]}`} aria-current={i + 1 === topic ? "page" : undefined}>{i + 1}</Link>)}</nav>
    <AppCard className={styles.lesson}>
      <span className={styles.tag}>{code}</span><h2>{title}</h2>
      <div className={styles.block}><h3>Lý thuyết</h3><p>{theory}</p></div>
      <div className={styles.block}><h3>Cách vận hành</h3><p>{operation}</p></div>
      <div className={styles.example}><h3><BookOpen size={19} aria-hidden /> Ví dụ thực tế · T-English</h3><p>{example}</p></div>
    </AppCard>
    <nav aria-label="Bài trước và bài tiếp theo" className={styles.pager}>
      <Link href={previous}><ArrowLeft size={18} aria-hidden />{topic === 1 && index === 0 ? "Mục lục" : "Bài trước"}</Link>
      <Link className={styles.primary} href={next}>{topic === section.cards.length && index === sections.length - 1 ? "Về mục lục" : "Bài tiếp theo"}<ArrowRight size={18} aria-hidden /></Link>
    </nav>
    <details className={styles.panel}><summary>Luồng vận hành toàn module</summary><ol className={styles.flow}>{section.flow.map((step, i) => <li key={i}>{step}</li>)}</ol><h3>Checkpoint / tiêu chí đánh giá</h3><p>{section.gate}</p></details>
    <details className={styles.panel}><summary>Nguồn tham khảo ({sources.length})</summary><ul className={styles.sources}>{sources.map(([id, label, href]) => <li key={id}><a href={href} target="_blank" rel="noreferrer">[{id}] {label}<ExternalLink size={15} aria-hidden /></a></li>)}</ul></details>
  </section>;
}
