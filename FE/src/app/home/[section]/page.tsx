import { EnglishHome } from "@/features/home/components/english-home";
import { JapaneseCatalog } from "@/features/japanese/japanese-catalog";
import { JapaneseGrammar } from "@/features/japanese/japanese-grammar";
import { JapanesePractice } from "@/features/japanese/japanese-practice";
import { JapaneseTranslate } from "@/features/japanese/japanese-translate";
import { JapaneseVocabulary } from "@/features/japanese/japanese-vocabulary";
import { SpeakingLab } from "@/features/speaking/speaking-lab";
import { Teleprompter } from "@/features/teleprompter/components/teleprompter";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { ReadingPractice } from "@/features/reading/components/reading-practice";
import { WritingPractice } from "@/features/writing/writing-practice";
import { notFound } from "next/navigation";
import { SectionUnavailable } from "@/features/home/components/section-unavailable";
import { learningSections } from "@/features/home/navigation";
import { IpaLab } from "@/features/ipa/components/ipa-lab";
import { getAdminProfile } from "@/features/auth/server";
import { ProfileForm } from "@/features/account/components/profile-form";
import { ProgressPanel } from "@/features/progress/components/progress-panel";
import { WordNotebook } from "@/features/vocabulary/components/word-notebook";
import { WordSets } from "@/features/word-sets/word-sets";
import { ToeicPath } from "@/features/toeic-path/toeic-path";

export function generateStaticParams() { return [...learningSections.map(item => ({ section: item.slug })), { section: "history" }, { section: "profile" }]; }

export default async function LearningSectionPage({ params, searchParams }: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ deletion?: string }>;
}) {
  const { section } = await params;
  if (section === "english") return <EnglishHome />;
  if (section === "japanese") return <JapaneseCatalog />;
  if (section === "japanese-vocabulary") return <JapaneseVocabulary />;
  if (section === "japanese-grammar") return <JapaneseGrammar />;
  if (section === "japanese-practice") return <JapanesePractice />;
  if (section === "japanese-translate") return <JapaneseTranslate />;
  if (section === "speaking") { const profile = await getAdminProfile(); if (!profile) notFound(); return <SpeakingLab key={profile.id} />; }
  if (section === "teleprompter") return <Teleprompter />;
  if (section === "word-sets") return <WordSets />;
  if (section === "toeic-path") return <ToeicPath />;
  if (section === "listening") return <ListeningPractice />;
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
