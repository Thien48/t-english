import { useLocale } from "@/i18n/locale-provider";
import { listeningPhase2Copy } from "@/i18n/listening-phase2";
import type { Graphic, Plan, TableGraphic } from "../phase2-listening";
import styles from "./listening-practice.module.css";

// LISTENING-010: graphics for the B1–B2 sets. A table is a real <table>. A plan is an SVG whose text version (the
// notes and each area's position) sits right under it, so no learner has to rely on the picture alone. The plan uses
// fixed colours on its own pale background on purpose: a drawing does not change with the theme.
const AVG_CHAR = 2.4; // average glyph width at font-size 4.4 in a 100-unit-wide box

/** One or two lines for an area name that fits the box; very long names are squeezed to the box width. */
function nameLines(name: string, width: number): { lines: string[]; squeeze: number | undefined } {
  const room = width - 3;
  if (name.length * AVG_CHAR <= room) return { lines: [name], squeeze: undefined };
  const words = name.split(" ");
  if (words.length > 1) {
    let best = 1, gap = Infinity;
    for (let cut = 1; cut < words.length; cut++) { const a = words.slice(0, cut).join(" ").length, b = words.slice(cut).join(" ").length; if (Math.abs(a - b) < gap) { gap = Math.abs(a - b); best = cut; } }
    const lines = [words.slice(0, best).join(" "), words.slice(best).join(" ")];
    const widest = Math.max(...lines.map(line => line.length)) * AVG_CHAR;
    return { lines, squeeze: widest > room ? room : undefined };
  }
  return { lines: [name], squeeze: room };
}

export function PlanGraphic({ plan, label }: { plan: Plan; label: string }) {
  const { locale } = useLocale(); const t = listeningPhase2Copy[locale];
  return <figure className={styles.graphic}>
    <svg className={styles.planSvg} viewBox={`0 0 100 ${plan.height}`} role="img" aria-label={`${label}: ${plan.caption}`} preserveAspectRatio="xMidYMid meet">
      <rect x="0" y="0" width="100" height={plan.height} fill="#f6f4ee" />
      {plan.fixtures.map(fixture => <g key={fixture.label}>
        <rect x={fixture.x} y={fixture.y} width={fixture.w} height={fixture.h} fill={fixture.label === "Entrance" || fixture.label === "Main entrance" ? "#fff0c7" : "#e3e8eb"} stroke="#78848b" strokeWidth="0.4" strokeDasharray="1.4 1" />
        {fixture.h >= 5.5 && <text x={fixture.x + fixture.w / 2} y={fixture.y + fixture.h / 2 + 1.6} textAnchor="middle" fontSize="4.4" fill="#3e4a52">{fixture.label}</text>}
      </g>)}
      {plan.areas.map(area => {
        const { lines, squeeze } = nameLines(area.name, area.w);
        return <g key={area.key}>
          <rect x={area.x} y={area.y} width={area.w} height={area.h} rx="1.2" fill="#e5f0e8" stroke="#2f5d44" strokeWidth="0.5" />
          {plan.showNames ? <>
            <text x={area.x + 2} y={area.y + 5.4} fontSize="4.4" fontWeight="700" fill="#1f4a34">{area.key}</text>
            {lines.map((line, index) => <text key={index} x={area.x + area.w / 2} y={area.y + area.h / 2 + 2 + (index - (lines.length - 1) / 2) * 5.2} textAnchor="middle" fontSize="4.4" fill="#16241d" {...(squeeze ? { textLength: squeeze, lengthAdjust: "spacingAndGlyphs" as const } : {})}>{line}</text>)}
          </> : <text x={area.x + area.w / 2} y={area.y + area.h / 2 + 3.4} textAnchor="middle" fontSize="9" fontWeight="700" fill="#1f4a34">{area.key}</text>}
        </g>;
      })}
    </svg>
    <figcaption lang="en">{plan.caption}</figcaption>
    <details className={styles.graphicText}>
      <summary>{t.planText}</summary>
      {plan.notes.map((note, index) => <p key={index} lang="en">{note}</p>)}
      <ul>{plan.areas.map(area => <li key={area.key} lang="en"><strong>{area.key}</strong>{plan.showNames ? ` — ${area.name}` : ""}: {area.where}</li>)}</ul>
    </details>
  </figure>;
}

export function TableGraphicView({ graphic }: { graphic: TableGraphic }) {
  return <figure className={styles.graphic}>
    <div className={styles.tableScroll} tabIndex={0} role="region" aria-label={graphic.caption} lang="en">
      <table className={styles.graphicTable}>
        <caption>{graphic.caption}</caption>
        <thead><tr>{graphic.headers.map(header => <th scope="col" key={header}>{header}</th>)}</tr></thead>
        <tbody>{graphic.rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => cellIndex === 0 ? <th scope="row" key={cellIndex}>{cell}</th> : <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </figure>;
}

export function ListeningGraphic({ graphic }: { graphic: Graphic }) {
  const { locale } = useLocale(); const t = listeningPhase2Copy[locale];
  return graphic.kind === "plan" ? <PlanGraphic plan={graphic.plan} label={t.graphicLabel} /> : <TableGraphicView graphic={graphic} />;
}
