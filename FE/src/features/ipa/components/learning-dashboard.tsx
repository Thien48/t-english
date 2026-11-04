"use client";

import { useState } from "react";
import { ArrowDown, ArrowUpRight, AudioLines, BookOpen, Check, Circle, Compass, Headphones, Mic, PencilLine, Route, Sparkles } from "lucide-react";
import { Preferences } from "@/components/preferences";
import Link from "next/link";
import { useLocale } from "@/i18n/locale-provider";
import { learningContentLocale } from "@/i18n/messages";
import { useIpaSounds } from "../api";
import type { SoundCategory } from "../types";

export function LearningDashboard() {
  const { t, locale } = useLocale();
  const contentLocale = learningContentLocale(locale);
  const [category, setCategory] = useState<SoundCategory>();
  const [selectedId, setSelectedId] = useState<number>();
  const { data: sounds = [], isPending, isError, refetch } = useIpaSounds(category);
  const selected = sounds.find(sound => sound.id === selectedId) ?? sounds[0];
  const skills = [
    { icon: Headphones, title: t.listening, description: t.listeningBody },
    { icon: BookOpen, title: t.reading, description: t.readingBody },
    { icon: PencilLine, title: t.writing, description: t.writingBody },
    { icon: Mic, title: t.speaking, description: t.speakingBody },
  ];
  const filters: { value: SoundCategory | undefined; label: string }[] = [
    { value: undefined, label: t.all },
    { value: "VOWEL", label: t.vowels },
    { value: "CONSONANT", label: t.consonants },
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#overview" aria-label="T-English"><span className="brand-mark"><AudioLines size={24} /></span><span>T-English<span className="brand-dot">.</span></span></a>
      <div className="sidebar-caption">{t.workspace}</div>
      <nav className="nav-links" aria-label={t.workspace}>
        <a href="#overview" aria-label={t.overview}><Compass size={19} />{t.overview}</a>
        <a href="#ipa" aria-label={t.ipa} className="nav-highlight"><AudioLines size={19} />{t.ipa}<span className="tiny-dot" /></a>
        <a href="#roadmap" aria-label={t.roadmap}><Route size={19} />{t.roadmap}</a>
      </nav>
      <div className="sidebar-note"><Sparkles size={20} /><p>{t.subtitle}</p><div className="note-line" /></div>
      <div className="sidebar-bottom">LEARN AT YOUR OWN PACE</div>
    </aside>
    <div className="main-shell">
      <header className="topbar"><span className="breadcrumb">{t.workspace}<span>/</span><strong>{t.overview}</strong></span><div className="topbar-actions"><Link className="login-link" href="/login">{t.login}</Link><Preferences /></div></header>
      <main id="overview">
        <div className="page-intro">
          <div><p className="eyebrow">{t.version}</p><h1>{t.greeting}</h1></div>
          <span className={"api-status " + (isError ? "offline" : "")}><span />{isPending ? t.connecting : isError ? t.disconnected : t.connected}</span>
        </div>
        <section className="hero" aria-label={t.ipa}>
          <div className="hero-copy">
            <span className="hero-tag"><AudioLines size={15} /> IPA LAB</span>
            <h2>{t.heroTitle}<br /><em>{t.heroAccent}</em></h2>
            <p>{t.heroBody}</p>
            <a className="primary-button" href="#ipa">{t.start}<ArrowDown size={17} /></a>
          </div>
          <div className="sound-art" aria-hidden="true">
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <span className="floating-sound sound-one">/æ/</span>
            <span className="floating-sound sound-two">/θ/</span>
            <div className="sound-center">/iː/<span>see · green · tea</span></div>
            <span className="art-caption">SMALL STEPS. CLEAR SOUNDS.</span>
          </div>
        </section>
        <section className="skills-section">
          <div className="section-heading"><div><h2>{t.foundation}</h2><p>{t.foundationBody}</p></div><span className="section-index">01 — 04</span></div>
          <div className="skills-grid">{skills.map(({icon: Icon, title, description}, index) =>
            <article className="skill-card" key={title}>
              <div className="skill-top"><span className={"skill-icon skill-" + index}><Icon size={21} /></span><span className="planned-badge">{t.planned}</span></div>
              <h3>{title}</h3><p>{description}</p>
            </article>
          )}</div>
        </section>
        <section className="lab-section" id="ipa">
          <div className="section-heading">
            <div><p className="eyebrow">{t.labEyebrow}</p><h2>{t.labTitle}</h2><p>{t.labBody}</p></div>
            <span className="lab-label"><AudioLines size={18} /> IPA</span>
          </div>
          <div className="lab-card">
            <div className="filter-row" role="group" aria-label={t.ipa}>
              {filters.map(filter => <button key={filter.label} type="button"
                className={"filter-button " + (category === filter.value ? "active" : "")}
                aria-pressed={category === filter.value}
                onClick={() => {setCategory(filter.value); setSelectedId(undefined);}}>{filter.label}</button>)}
            </div>
            {isPending ? <div className="lab-message" role="status"><span className="loading-dot" />{t.loading}</div>
            : isError ? <div className="lab-message error-message" role="alert">
                <AudioLines size={30} /><h3>{t.error}</h3><p>{t.errorBody}</p>
                <button type="button" className="secondary-button" onClick={() => void refetch()}>{t.retry}</button>
              </div>
            : sounds.length === 0 ? <div className="lab-message">{t.empty}</div>
            : <div className="lab-content">
                <div className="sounds-grid">{sounds.map(sound =>
                  <button type="button" className={"sound-card " + (selected?.id === sound.id ? "selected" : "")}
                    key={sound.id} onClick={() => setSelectedId(sound.id)} aria-pressed={selected?.id === sound.id}>
                    <span className="sound-category">{sound.category === "VOWEL" ? t.vowels : t.consonants}</span>
                    <strong>{sound.symbol}</strong><span>{sound.examples[0]}</span>
                    {selected?.id === sound.id && <Check size={15} className="sound-check" />}
                  </button>
                )}</div>
                <div className="sound-detail" aria-live="polite">{selected && <>
                  <div className="detail-heading"><span className="detail-symbol">{selected.symbol}</span><div><span className="eyebrow">{t.guide}</span><h3>{selected.examples.join(" · ")}</h3></div></div>
                  <div className="instruction"><span>{t.englishGuide}</span><p lang="en">{selected.instructions.en}</p></div>
                  {locale !== "en" && <div className="instruction local-instruction"><span>{t.localGuide}</span><p lang={contentLocale}>{selected.instructions[contentLocale]}</p></div>}
                </>}</div>
              </div>
            }
          </div>
        </section>
        <section id="roadmap" className="roadmap-section">
          <div className="section-heading"><div><h2>{t.nextTitle}</h2><p>{t.nextBody}</p></div><ArrowUpRight size={21} /></div>
          <div className="roadmap-grid">{[{title:t.video,body:t.videoBody},{title:t.translate,body:t.translateBody},{title:t.progress,body:t.progressBody}].map((item,index) =>
            <article className="roadmap-item" key={item.title}><span className="roadmap-number">0{index+1}</span><div><h3>{item.title}</h3><p>{item.body}</p></div><Circle size={15} /></article>
          )}</div>
        </section>
        <footer>{t.footer}<span>MADE FOR EVERYDAY LEARNING</span></footer>
      </main>
    </div>
  </div>;
}
