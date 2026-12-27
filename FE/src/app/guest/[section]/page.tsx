import { AiEngineeringGuide, type GuideSearch } from "@/features/ai-engineering/guide";
import type { Metadata } from "next";
import { guestSectionMetadata } from "@/features/seo/public-routes";
import { savedLocale } from "@/i18n/server-locale";
import { notFound } from "next/navigation";
import { IrregularVerbs, GrammarPractice, TestsPractice, UnitWords, GuestHome, GuestPersonalGate, IpaLab, JapaneseCatalog, JapaneseGrammar, JapaneseListening, JapanesePractice, JapaneseReading, JapaneseRiki, JapaneseTranslate, JapaneseVocabulary, JapaneseKana, ListeningPractice, ReadingPractice, SpeakingLab, Teleprompter, ToeicPath, CoursePath, WordSets, WritingPractice } from "@/features/home/section-components";
export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  return guestSectionMetadata((await params).section, (await savedLocale()) ?? undefined);
}
export default async function GuestSection({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<GuideSearch> }) {
  const { section } = await params;
  if (section === "ai-engineering") return <AiEngineeringGuide base="/guest" search={await searchParams} />;
  if (section === "english") return <GuestHome />;
  if (section === "japanese") return <JapaneseCatalog />;
  if (section === "japanese-kana") return <JapaneseKana />;
  if (section === "japanese-riki") return <JapaneseRiki />;
  if (section === "japanese-vocabulary") return <JapaneseVocabulary />;
  if (section === "japanese-grammar") return <JapaneseGrammar />;
  if (section === "japanese-practice") return <JapanesePractice />;
  if (section === "japanese-reading") return <JapaneseReading />;
  if (section === "japanese-listening") return <JapaneseListening />;
  if (section === "japanese-translate") return <JapaneseTranslate />;
  switch (section) {
    case "ipa": return <IpaLab />;
    case "reading": return <ReadingPractice />;
    case "listening": return <ListeningPractice />;
    case "grammar": return <GrammarPractice />;
    case "unit-words": return <UnitWords />;
    case "tests": return <TestsPractice />;
    case "writing": return <WritingPractice />;
    case "speaking": return <SpeakingLab />;
    case "teleprompter": return <Teleprompter />;
    case "word-sets": return <WordSets />;
    case "irregular-verbs": return <IrregularVerbs />;
    case "toeic-path": return <ToeicPath />;
    case "course": return <CoursePath />;
    case "vocabulary": return <GuestPersonalGate />;
    default: notFound();
  }
}
