"use client";

import { useId, useState } from "react";
import { Search, Volume2, X } from "lucide-react";
import { AppCard } from "@/components/app-card";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale } from "@/i18n/messages";
import { irregularVerbsCopy } from "@/i18n/irregular-verbs";
import { useQuizSpeech } from "@/features/ipa/use-quiz-speech";
import { formatForms, irregularVerbs, searchIrregularVerbs, verbGroups, type IrregularVerb, type VerbGroup } from "./verbs";
import styles from "./irregular-verbs.module.css";

/** VOCAB-016: every listed irregular verb, grouped by how its forms change, with a search over any form or meaning. */
export function IrregularVerbs() {
  const { locale } = useLocale();
  const t = irregularVerbsCopy[locale];
  const language = learningContentLocale(locale);
  const speech = useQuizSpeech();
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<VerbGroup | null>(null);
  const searchId = useId();
  const found = searchIrregularVerbs(query, language).filter(verb => !group || verb.group === group);
  const shown = verbGroups.filter(item => !group || item === group).map(item => ({ group: item, verbs: found.filter(verb => verb.group === item) })).filter(item => item.verbs.length);

  return <section className={styles.page} aria-labelledby="irregular-verbs-title">
    <h1 id="irregular-verbs-title">{t.title}</h1>
    <p className={styles.intro}>{t.intro}</p>
    <div className={styles.tools}>
      <label className={styles.search} htmlFor={searchId}><span>{t.searchLabel}</span>
        <span className={styles.searchBox}><Search size={18} aria-hidden="true" />
          <input id={searchId} type="search" value={query} lang={query && /^[a-z\s/]+$/i.test(query) ? "en" : undefined} placeholder={t.searchPlaceholder} autoComplete="off" autoCapitalize="none" spellCheck={false} onChange={event => setQuery(event.target.value)} />
          {query && <button type="button" className={styles.clear} aria-label={t.clear} onClick={() => setQuery("")}><X size={18} aria-hidden="true" /></button>}
        </span>
      </label>
      <div className={styles.groups} role="group" aria-label={t.groupsLabel}>
        <button type="button" aria-pressed={group === null} onClick={() => setGroup(null)}>{t.all}</button>
        {verbGroups.map(item => <button key={item} type="button" aria-pressed={group === item} onClick={() => setGroup(group === item ? null : item)}>{t.groups[item].name}</button>)}
      </div>
    </div>
    <p className={styles.muted} role="status">{t.count(found.length, irregularVerbs.length)}</p>
    {speech.audioError && <p role="alert" className={styles.error}>{t.audioError}</p>}
    {!found.length && <p className={styles.empty}>{t.empty(query.trim())}</p>}
    {shown.map(({ group: item, verbs }) => <AppCard as="section" key={item} className={styles.group} aria-labelledby={`verb-group-${item}`}>
      <h2 id={`verb-group-${item}`}>{t.groups[item].name} <small>({verbs.length})</small></h2>
      <p className={styles.rule}>{t.groups[item].rule}</p>
      <table className={styles.table}>
        <thead><tr><th scope="col">{t.base}</th><th scope="col">{t.past}</th><th scope="col">{t.participle}</th><th scope="col"><span className={styles.srOnly}>{t.listen}</span></th></tr></thead>
        <tbody>{verbs.map(verb => <VerbRow key={verb.base} verb={verb} language={language} t={t} speech={speech} />)}</tbody>
      </table>
    </AppCard>)}
    <p className={styles.note}>{t.note}</p>
  </section>;
}

function VerbRow({ verb, language, t, speech }: { verb: IrregularVerb; language: "en" | "vi" | "es"; t: (typeof irregularVerbsCopy)["en"]; speech: ReturnType<typeof useQuizSpeech> }) {
  const spoken = `${verb.base}, ${verb.past[0]}, ${verb.participle[0]}`;
  return <tr>
    <th scope="row"><span lang="en" className={styles.form}>{verb.base}</span>
      <span className={styles.meaning} lang={language}>{verb.meaning[language]}</span>
      <span className={styles.level}><span className={styles.srOnly}>{t.level}: </span>{verb.cefr}</span></th>
    <td lang="en" className={styles.form}>{formatForms(verb.past)}</td>
    <td lang="en" className={styles.form}>{formatForms(verb.participle)}</td>
    <td><button type="button" className={styles.listen} aria-label={speech.playingWord === spoken ? t.playing : t.hear(`${verb.base} – ${verb.past[0]} – ${verb.participle[0]}`)} disabled={!!speech.playingWord} onClick={() => speech.speak(spoken)}><Volume2 size={18} aria-hidden="true" /></button></td>
  </tr>;
}
