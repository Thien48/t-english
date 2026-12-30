import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, Lightbulb, ListChecks } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { notFound } from "next/navigation";
import content from "./content.json";
import deepContent from "./deep-content.json";
import beginnerContent from "./beginner-content.json";
import agentPracticeContent from "./agent-practice.json";
import questionLadders from "./question-ladders.json";
import moduleIntros from "./module-intros.json";
import { ModuleDiagram } from "./module-diagram";
import { TopicDiagram } from "./topic-diagram";
import { BestPracticeLesson, hasBestPractice } from "./best-practices";
import topicDiagrams from "./topic-diagrams.json";
import sourceAudit from "./source-audit.json";
import capitalization from "./capitalization-study.json";
import { AnthropicLesson, AnthropicAudit, hasAnthropicAddition } from "./anthropic-review";
import { AnthropicComparison } from "./anthropic-comparison";
import { LessonSections, type LessonPart } from "./lesson-sections";
import { CopyExample } from "./copy-example";
import { getLessonTerms, TechnicalText, TechnicalParagraphs } from "./technical-text";
import { ConceptGlossary } from "./concept-glossary";
import { StopPolicyLesson } from "./stop-policy-lesson";
import { BankExamples } from "./bank-examples";
import { ProductionLab, hasProductionLab, claudePracticePath } from "./production-labs";
import { guideHref } from "./routes";
export { guideHref } from "./routes";
import styles from "./guide.module.css";

type AgentPractice = { title: string; intro: string; blocks: string[][]; artifactTitle: string; artifact: string; codeTitle?: string; snippet?: string; note?: string };

export type GuideSearch = { module?: string | string[]; topic?: string | string[] };

const sections = content.sections;
const total = sections.reduce((sum, section) => sum + section.cards.length, 0);

// Keep long explanations readable on narrow screens without removing any sentences.
function ReadingParagraphs(props: { text: string; moduleId?: string; topic?: number; attentionNote?: string }) {
  return <TechnicalParagraphs {...props} className={styles.prose} />;
}

function formatExample(text: string) {
  try { return JSON.stringify(JSON.parse(text), null, 2); } catch { return text; }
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

export function AiEngineeringGuide({ search }: { search: GuideSearch }) {
  const selected = resolveGuide(search);
  if (selected === undefined) notFound();
  if (!selected) return <section className={styles.guide} lang="vi">
    <header className={styles.hero} id="lesson-top">
      <p className={styles.tag}>AIM L2c → L3a</p>
      <h1>Cẩm nang AI Engineering</h1>
      <p>Học từ một bài toán thật, hiểu từng khái niệm rồi đi sâu vào cách xây hệ thống AI. Mỗi bài có ví dụ T-English, sơ đồ, kỹ thuật chi tiết và chuỗi câu hỏi đào sâu qua tình huống doanh nghiệp.</p>
      <div className={styles.stats}><span>{sections.length} module</span><span>{total} chủ đề</span><span>{content.refs.length} nguồn đọc sâu</span><span>{total} sơ đồ chủ đề Archify</span><span>{total} best practices</span></div>
    </header>
    <Link className={styles.practiceEntry} href={claudePracticePath}><div><strong>Claude Certification · Thực chiến</strong><p>Lộ trình ôn riêng · 5 hướng năng lực · Bài mô phỏng và Python lab</p></div><ArrowRight size={22} aria-hidden="true"/></Link>
    <h2>Mục lục</h2>
    <div className={styles.catalog}>
      {sections.map(section => <Link className={styles.moduleLink} href={guideHref(section.n)} key={section.n}>
        <span className={styles.number}>{section.n}</span><span className={styles.moduleName}><strong>{section.title}</strong><span>{section.cards.length} chủ đề · {section.group}</span></span><ArrowRight size={20} aria-hidden />
      </Link>)}
    </div>
    <AppCard className={styles.panel}><h2>Phương pháp học</h2><ReadingParagraphs text={"Đọc tình huống và phần giải thích trước.\nỞ phần Hỏi sâu, tự giải thích vì sao và thử xử lý tình huống lỗi.\nĐối chiếu hướng giải. Mở gợi ý nếu bí."}/><p>Khi đã hiểu, mở phần kỹ thuật chuyên sâu và nguồn gốc để đọc thuật ngữ, tự làm thử và kiểm tra kết quả. Không cần học thuộc tất cả trong một lượt.</p><a href="#ai-sources" className={styles.textLink}>Xem toàn bộ nguồn tham khảo ↓</a></AppCard>
    <AnthropicAudit />
    <details className={styles.panel} id="ai-sources"><summary>Thư viện {content.refs.length} nguồn chính thức và chuyên sâu</summary><ul className={styles.sources}>{content.refs.map(([id, title, href]) => <li key={id}><a href={href} target="_blank" rel="noreferrer">[{id}] {title} <ExternalLink size={15} aria-hidden /></a></li>)}</ul></details>
  </section>;

  const { section, index, topic } = selected;
  const [code, title, theory, operation, example] = section.cards[topic - 1];
  const moduleId = section.n as keyof typeof deepContent;
  const termContext = { moduleId, topic };
  const detailed = deepContent[moduleId][topic - 1];
  const beginner = beginnerContent[moduleId][topic - 1];
  const ladder = questionLadders[moduleId][topic - 1];
  const practice: AgentPractice | undefined = section.n === "G4" ? agentPracticeContent[code as keyof typeof agentPracticeContent] : undefined;
  const previous = topic > 1 ? guideHref(section.n, topic - 1) : index > 0 ? guideHref(sections[index - 1].n, sections[index - 1].cards.length) : guideHref();
  const next = topic < section.cards.length ? guideHref(section.n, topic + 1) : index + 1 < sections.length ? guideHref(sections[index + 1].n) : guideHref();
  const sources = content.refs.filter(([id]) => section.src.split(" · ").includes(id));
  const comparisonId = section.n === "G1" && topic === 1 ? "prompt-order" : section.n === "G9" && topic === 5 ? "rag-citations" : undefined;
  const showSourceAudit = section.n === "G3" && topic >= 3 && topic <= 5;
  const showFreshness = (section.n === "G7" && topic === 4) || (section.n === "G8" && topic === 3) || (section.n === "G9" && topic === 5);
  const lessonParts: LessonPart[] = [
    { id: "ai-scenario", label: "Bài toán", body: (<section id="ai-scenario" className={styles.scenario}>
        <p className={styles.kicker}>01 · Bắt đầu từ một bài toán</p>
        <h3><TechnicalText {...termContext} text={beginner.scenario} /></h3>
      <p>Hãy đọc tình huống và thử nghĩ cách giải quyết trước khi chuyển sang Lý thuyết. Bạn có thể học lần lượt hoặc chọn bất kỳ phần nào trong menu.</p>
      </section>) },
    { id: "ai-theory", label: "Lý thuyết", body: (<section id="ai-theory" className={styles.chapter}>
        <p className={styles.kicker}>02 · Hiểu bản chất</p>
        <h3>Lý thuyết</h3>
        <ReadingParagraphs {...termContext} text={beginner.explanation} attentionNote={code === "F01" ? "Attention (cơ chế chú ý)" : undefined} />
        <ConceptGlossary moduleId={moduleId} topic={topic} />
        {code === "F01" && <BankExamples />}
        <details className={styles.studyDetails}><summary>Đọc thêm: Lý thuyết chuyên sâu</summary><ReadingParagraphs {...termContext} text={theory} /><ReadingParagraphs {...termContext} text={detailed.concept} attentionNote={code === "F01" ? "Attention giúp một token sử dụng ngữ cảnh" : undefined} /></details>
      </section>) },
    ...(moduleId === "G8" && topic === 1 ? [{ id: "ai-stop-policy", label: "Stop policy", body: <StopPolicyLesson terms={getLessonTerms(moduleId,topic)} /> }] : []),
    { id: "ai-steps", label: "Vận hành", body: (<section id="ai-steps" className={styles.chapter}>
        <p className={styles.kicker}>03 · Hình dung luồng chạy</p>
        <h3>Cách vận hành</h3>
        <ReadingParagraphs {...termContext} text={beginner.walkthrough} />
        <TopicDiagram data={topicDiagrams[moduleId][topic - 1]} moduleId={moduleId} topic={topic} />
        <ModuleDiagram id={moduleId} expanded={topic === 1 && moduleId !== "G4"} />
        <details className={styles.studyDetails}><summary>Đọc thêm: Luồng kỹ thuật từng bước</summary><ReadingParagraphs {...termContext} text={operation} /><ol className={styles.trace}>{detailed.steps.map((step, i) => <li key={i}><span className={styles.stepNumber} aria-hidden="true">{String(i+1).padStart(2,"0")}</span><div className={styles.traceBody}><ReadingParagraphs {...termContext} text={step} /></div></li>)}</ol></details>
      </section>) },
    ...(hasBestPractice(moduleId,topic) ? [{ id: "ai-best-practice", label: "Best practice", body: <BestPracticeLesson moduleId={moduleId} topic={topic} /> }] : []),
    ...(section.n === "G1" && topic === 1 ? [{ id: "ai-capitalization", label: "Viết hoa", body: (<section className={styles.productionStudy} id="ai-capitalization">
        <p className={styles.kicker}>03+ · Kỹ thuật viết prompt và kiểm chứng</p>
        <h3>{capitalization.title}</h3>
        <ReadingParagraphs {...termContext} text={capitalization.intro} />
        {capitalization.blocks.map(block => <div key={block.title} className={styles.productionBlock}><h4>{block.title}</h4><ReadingParagraphs {...termContext} text={block.text} /></div>)}
        <h4>Ví dụ: so sánh prompt về cách chọn tool</h4>
        <div className={styles.ioGrid}>{capitalization.variants.map(variant => <div className={styles.io} key={variant.label}><h4>{variant.label}</h4><pre>{variant.prompt}</pre></div>)}</div>
        <h4>Thiết kế A/B evaluation (chưa có số đo)</h4>
        <ol className={styles.flow}>{capitalization.experiment.map(step => <li key={step}><ReadingParagraphs {...termContext} text={step}/></li>)}</ol>
        <p className={styles.question}><TechnicalText {...termContext} text={capitalization.question} /></p>
        <details className={styles.studyDetails}><summary>Xem hướng giải về capitalization</summary><ReadingParagraphs {...termContext} text={capitalization.answer}/></details>
        <p className={styles.caseNote}>Đối chiếu nguồn ngày {capitalization.verifiedOn}; ảnh hưởng thực tế cần đo theo model/version.</p>
        <ul className={styles.sources}>{capitalization.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}<ExternalLink size={15} aria-hidden /></a></li>)}</ul>
      </section>) }] : []),
    ...(showSourceAudit ? [{ id: "ai-mcp-version", label: "Cập nhật MCP", body: (<section className={styles.productionStudy} id="ai-mcp-version">
        <p className={styles.kicker}>Bản cập nhật đặc tả · MCP {sourceAudit.mcp.revision}</p>
        <h3>Client features và vòng đời phiên bản</h3>
        <p>Đặc tả đã phát hành · kiểm chứng ngày {sourceAudit.mcp.auditedOn}. Phân biệt Deprecated (chưa bị xóa, không khuyến nghị cho code mới) với Removed (không còn trong revision hiện tại).</p>
        {sourceAudit.mcp.claims.map(claim => <div key={claim.feature} className={styles.productionBlock}>
          <h4>{claim.feature} · {claim.scope} · {claim.status === "deprecated" ? "Deprecated" : claim.status === "removed" ? "Removed" : "Active"}</h4><ReadingParagraphs {...termContext} text={claim.replacement} />
        </div>)}
        <p className={styles.caseNote}>Roots, Sampling, Logging sớm nhất có thể bị xóa trong revision phát hành từ {sourceAudit.mcp.earliestRemoval}; không phải tự động bị xóa đúng ngày đó. SDK/protocol legacy {sourceAudit.mcp.previousRevision} có hành vi khác.</p>
        <a className={styles.textLink} href="https://modelcontextprotocol.io/specification/2026-07-28/deprecated" target="_blank" rel="noreferrer">Danh sách deprecated chính thức <ExternalLink size={15} aria-hidden /></a>
      </section>) }] : []),
    ...(practice ? [{ id: "ai-production", label: "Production", body: (<section id="ai-production" className={styles.productionStudy}>
        <p className={styles.kicker}>03+ · Từ lý thuyết đến hệ thống thực</p>
        <h3>{practice.title}</h3>
        <p className={styles.caseNote}>Tình huống doanh nghiệp giả lập · Không phải chức năng của T-English</p>
        <ReadingParagraphs {...termContext} text={practice.intro} />
        {practice.blocks.map(([heading, body]) => <div className={styles.productionBlock} key={heading}><h4>{heading}</h4><ReadingParagraphs {...termContext} text={body} /></div>)}
        <div className={styles.io}><h4>{practice.artifactTitle}</h4><pre>{practice.artifact}</pre></div>
        {practice.snippet && <details className={styles.studyDetails}><summary>{practice.codeTitle}</summary><div className={styles.io}><pre>{practice.snippet}</pre></div>{practice.note && <ReadingParagraphs {...termContext} text={practice.note} />}</details>}
        <div className={styles.productionSources}>
          <strong>Đọc sâu từ tài liệu chính thức</strong>
          <ul className={styles.sources}>
            <li><a href="https://www.anthropic.com/research/building-effective-agents" target="_blank" rel="noreferrer">Anthropic · Agent vs workflow và stopping conditions <ExternalLink size={15} aria-hidden /></a></li>
            <li><a href="https://openai.github.io/openai-agents-python/running_agents/" target="_blank" rel="noreferrer">OpenAI Agents SDK · Agent loop và max_turns <ExternalLink size={15} aria-hidden /></a></li>
            <li><a href="https://openai.github.io/openai-agents-python/guardrails/" target="_blank" rel="noreferrer">OpenAI Agents SDK · Guardrails <ExternalLink size={15} aria-hidden /></a></li>
            <li><a href="https://openai.github.io/openai-agents-python/tracing/" target="_blank" rel="noreferrer">OpenAI Agents SDK · Tracing <ExternalLink size={15} aria-hidden /></a></li>
            <li><a href="https://www.anthropic.com/research/demystifying-evals-for-ai-agents" target="_blank" rel="noreferrer">Anthropic · Agent evaluation <ExternalLink size={15} aria-hidden /></a></li>
          </ul>
        </div>
      </section>) }] : []),
    { id: "ai-example", label: "Ví dụ", body: (<section className={styles.caseStudy} id="ai-example">
        <p className={styles.kicker}>04 · Đối chiếu dữ liệu</p><h3><BookOpen size={20} aria-hidden /> Ví dụ thực tế · T-English</h3><ReadingParagraphs {...termContext} text={example} /><p className={styles.caseNote}>Tình huống giả lập để học và kiểm thử, không khẳng định tính năng đã triển khai.</p>
        <CopyExample key={section.n + topic} input={formatExample(detailed.input)} output={formatExample(detailed.output)} />
        <div className={styles.ioGrid}><div className={styles.io}><h4>Đầu vào</h4><pre>{formatExample(detailed.input)}</pre></div><div className={styles.io}><h4>Kết quả mong đợi</h4><pre>{formatExample(detailed.output)}</pre></div></div>
      </section>) },
    { id: "ai-deep-dive", label: "Hỏi sâu", body: (<section id="ai-deep-dive" className={styles.deepDive}>
        <p className={styles.kicker}>04+ · Học bằng cách đặt câu hỏi tiếp nối</p>
        <h3>Hỏi sâu để hiểu bản chất</h3>
        <p className={styles.caseNote}>Tình huống doanh nghiệp giả lập, không giới hạn ở T-English. Câu thứ nhất tìm hiểu nguyên lý; câu thứ hai thử thách thiết kế và xử lý lỗi. Hãy tự suy nghĩ trước, rồi mở lời giải khi cần.</p>
        <div className={styles.deepScenario}><strong>Tình huống thực tế</strong><ReadingParagraphs {...termContext} text={ladder.scenario} /></div>
        {ladder.questions.map((item, i) => <div className={styles.deepQuestion} key={item.question}>
          <p className={styles.kicker}>{i === 0 ? "Câu 1 · Vì sao / cơ chế" : "Câu 2 · Nếu phát sinh lỗi / trade-off"}</p>
          <h4><TechnicalText {...termContext} text={item.question} /></h4>
          <details className={styles.studyDetails}>
            <summary>{i === 0 ? "Tự suy nghĩ trước · Xem giải thích nguyên lý" : "Tự suy nghĩ trước · Xem hướng giải"}</summary>
            <ReadingParagraphs {...termContext} text={item.answer} />
          </details>
        </div>)}
        <a className={styles.textLink} href="#ai-module-sources">Đọc thêm các nguồn chính thức của module ↓</a>
      </section>) },
    ...(hasAnthropicAddition(section.n, topic) ? [{ id: "ai-anthropic", label: "Bổ sung Anthropic", body: (<AnthropicLesson module={section.n} topic={topic} />) }] : []),
    ...(hasProductionLab(section.n, topic) ? [{ id: "ai-practice", label: "Thực chiến", body: (<ProductionLab module={section.n} topic={topic} />) }] : []),
    ...(comparisonId ? [{ id: "ai-compare", label: "So sánh 2 cách", body: (<AnthropicComparison id={comparisonId} terms={getLessonTerms(moduleId,topic,true)} />) }] : []),
    ...(showFreshness ? [{ id: "ai-source-freshness", label: "Kiểm chứng nguồn", body: (<section className={styles.productionStudy} id="ai-source-freshness">
        <p className={styles.kicker}>Bài học từ quá trình xây cẩm nang · Source freshness</p>
        <h3>{sourceAudit.freshnessCase.title}</h3>
        <ReadingParagraphs {...termContext} text={sourceAudit.freshnessCase.incident} />
        {sourceAudit.freshnessCase.lessons.map(lesson => <div className={styles.productionBlock} key={lesson.topic}><h4>{lesson.topic}</h4><ReadingParagraphs {...termContext} text={lesson.explanation} /></div>)}
        <h4>Gate trước khi xuất bản tài liệu</h4>
        <ol className={styles.flow}>{sourceAudit.freshnessCase.checklist.map(step => <li key={step}><ReadingParagraphs {...termContext} text={step}/></li>)}</ol>
        <p className={styles.caseNote}>Kiểm thử tự động xác minh tính nhất quán, không thể chứng minh thông tin trên web chưa thay đổi. Phải đối chiếu đặc tả mới khi cập nhật.</p>
        <Link className={styles.textLink} href={guideHref("G3",4)+"#ai-mcp-version"}>Xem case MCP đã sửa và nguồn đối chiếu <ArrowRight size={18} aria-hidden /></Link>
      </section>) }] : []),
    { id: "ai-check", label: "Tự kiểm tra", body: (<section id="ai-check" className={styles.check}>
        <p className={styles.kicker}>05 · Tự kiểm tra</p>
        <h3><Lightbulb size={20} aria-hidden /> Tự kiểm tra &amp; lỗi thường gặp</h3>
        <p className={styles.question}><TechnicalText {...termContext} text={beginner.question} /></p>
        <details className={styles.studyDetails}><summary>Xem đáp án cơ bản</summary><ReadingParagraphs {...termContext} text={beginner.answer} /></details>
        <ReadingParagraphs {...termContext} text={detailed.check} />
        <div className={styles.checkpoint}><ListChecks size={20} aria-hidden /><div><strong>Checkpoint toàn module</strong><ReadingParagraphs {...termContext} text={section.gate} /></div></div>
      </section>) },
    { id: "ai-challenge", label: "Thử thách", body: (<section id="ai-challenge" className={styles.challenge}>
        <p className={styles.kicker}>06 · Tư duy AI Engineer</p>
        <h3>Câu hỏi nâng cao</h3>
        <p className={styles.challengeQuestion}><TechnicalText {...termContext} text={beginner.challenge.question} /></p>
        <p className={styles.caseNote}>Thử tự giải thích hoặc phác thảo thiết kế trước khi mở gợi ý. Không cần thuộc đáp án mẫu.</p>
        <details className={styles.studyDetails}><summary>Xem gợi ý</summary><ReadingParagraphs {...termContext} text={beginner.challenge.hint} /></details>
        <details className={styles.studyDetails}><summary>Xem hướng giải và lý do</summary><ReadingParagraphs {...termContext} text={beginner.challenge.answer} /></details>
      </section>) },
    { id: "ai-module-sources", label: "Nguồn & checkpoint", body: (<>
      <details className={styles.panel}><summary>Luồng vận hành toàn module</summary><ReadingParagraphs {...termContext} text={section.desc} /><ol className={styles.flow}>{section.flow.map((step, i) => <li key={i}><ReadingParagraphs {...termContext} text={step} /></li>)}</ol><h3>Checkpoint / tiêu chí đánh giá</h3><ReadingParagraphs {...termContext} text={section.gate} /></details>
    <details className={styles.panel} id="ai-module-sources"><summary>Nguồn tham khảo ({sources.length})</summary><ul className={styles.sources}>{sources.map(([id, label, href]) => <li key={id}><a href={href} target="_blank" rel="noreferrer">[{id}] {label}<ExternalLink size={15} aria-hidden /></a></li>)}</ul></details>
      </>) }
  ];
  return <section className={styles.guide} lang="vi">
    <nav className={styles.breadcrumb} aria-label="Điều hướng cẩm nang"><Link href={guideHref()}><ArrowLeft size={18} aria-hidden /> Mục lục</Link><span>Module {index + 1}/{sections.length}</span></nav>
    <header className={styles.hero} id="lesson-top">
      <p className={styles.tag}>{section.n} · {section.group}</p><h1>{section.title}</h1><ReadingParagraphs {...termContext} text={moduleIntros[moduleId]} />
      <div className={styles.progress} aria-label={`Chủ đề ${topic} trên ${section.cards.length}`}><span>Chủ đề {topic}/{section.cards.length}</span><progress value={topic} max={section.cards.length} /></div>
    </header>
    <nav className={styles.pagination} aria-label="Chọn chủ đề">{section.cards.map((card, i) => <Link href={guideHref(section.n, i + 1)} key={i} aria-label={`Chủ đề ${i + 1}: ${card[1]}`} aria-current={i + 1 === topic ? "page" : undefined}>{i + 1}</Link>)}</nav>
    <article className={styles.reader} key={section.n + ":" + topic}>
      <header className={styles.topicHeader}><span className={styles.topicCode}>{code}</span><div><h2>{title}</h2><p>{beginner.plainTitle}</p></div></header>
      <LessonSections parts={lessonParts} />
    </article>
    <nav aria-label="Bài trước và bài tiếp theo" className={styles.pager}>
      <Link href={previous + "#lesson-top"}><ArrowLeft size={18} aria-hidden />{topic === 1 && index === 0 ? "Mục lục" : "Bài trước"}</Link>
      <Link href={next + "#lesson-top"}>{topic === section.cards.length && index === sections.length - 1 ? "Về mục lục" : "Bài tiếp theo"}<ArrowRight size={18} aria-hidden /></Link>
    </nav>
  </section>;
}
