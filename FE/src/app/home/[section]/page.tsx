import { AiEngineeringGuide, type GuideSearch } from "@/features/ai-engineering/guide";
import { notFound } from "next/navigation";
import { IrregularVerbs, EnglishHome, GrammarPractice, TestsPractice, UnitWords, IpaLab, JapaneseCatalog, JapaneseGrammar, JapaneseListening, JapanesePractice, JapaneseReading, JapaneseRiki, JapaneseTranslate, JapaneseVocabulary, JapaneseKana, ListeningPractice, ProfileForm, ProgressPanel, ReadingPractice, SpeakingLab, Teleprompter, ToeicPath, CoursePath, WordNotebook, WordSets, WritingPractice } from "@/features/home/section-components";
import { SectionUnavailable } from "@/features/home/components/section-unavailable";
import { learningSections } from "@/features/home/navigation";
import { getAdminProfile } from "@/features/auth/server";

export function generateStaticParams() { return [...learningSections.map(item => ({ section: item.slug })), { section: "history" }, { section: "profile" }]; }

export default async function LearningSectionPage({ params, searchParams }: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ deletion?: string } & GuideSearch>;
}) {
  const { section } = await params;
  if (section === "ai-engineering") return <AiEngineeringGuide base="/home" search={await searchParams} />;
  if (section === "english") return <EnglishHome />;
  if (section === "japanese") return <JapaneseCatalog />;
  if (section === "japanese-kana") return <JapaneseKana />;
  if (section === "japanese-riki") return <JapaneseRiki />;
  if (section === "japanese-vocabulary") return <JapaneseVocabulary />;
  if (section === "japanese-grammar") return <JapaneseGrammar />;
  if (section === "japanese-practice") return <JapanesePractice />;
  if (section === "japanese-reading") return <JapaneseReading />;
  if (section === "japanese-listening") return <JapaneseListening />;
  if (section === "japanese-translate") return <JapaneseTranslate />;
  if (section === "speaking") { const profile = await getAdminProfile(); if (!profile) notFound(); return <SpeakingLab key={profile.id} />; }
  if (section === "teleprompter") return <Teleprompter />;
  if (section === "word-sets") return <WordSets />;
  if (section === "irregular-verbs") return <IrregularVerbs />;
  if (section === "toeic-path") return <ToeicPath />;
  if (section === "course") return <CoursePath />;
  if (section === "listening") return <ListeningPractice />;
  if (section === "grammar") return <GrammarPractice />;
  if (section === "unit-words") return <UnitWords />;
  if (section === "tests") return <TestsPractice />;
  if (section === "writing") return <WritingPractice />;
  if (section === "reading") { const profile = await getAdminProfile(); if (!profile) notFound(); return <ReadingPractice key={profile.id} />; }
  if (section === "history") return <ProgressPanel />;
  if (section === "profile") {
    const profile = await getAdminProfile();
    if (!profile) notFound();
    const search = await searchParams;
    return <ProfileForm profile={profile} deletionReauthComplete={search.deletion === "confirm"} />;
  }
  if (section === "vocabulary") { const profile = await getAdminProfile(); if (!profile) notFound(); return <WordNotebook key={profile.id} />; }
  const item = learningSections.find(candidate => candidate.slug === section); if (!item) notFound();
  if (item.slug === "ipa") {
    const profile = await getAdminProfile();
    if (!profile) notFound();
    return <IpaLab key={profile.id} />;
  }
  return <SectionUnavailable labelKey={item.labelKey} />;
}
