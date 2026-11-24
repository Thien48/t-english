import type { Metadata } from "next";
import { guestSectionMetadata } from "@/features/seo/public-routes";
import { savedLocale } from "@/i18n/server-locale";
import { JapaneseCatalog } from "@/features/japanese/japanese-catalog";
import { JapaneseGrammar } from "@/features/japanese/japanese-grammar";
import { JapanesePractice } from "@/features/japanese/japanese-practice";
import { JapaneseTranslate } from "@/features/japanese/japanese-translate";
import { JapaneseVocabulary } from "@/features/japanese/japanese-vocabulary";
import { notFound } from "next/navigation";
import { IpaLab } from "@/features/ipa/components/ipa-lab";
import { ReadingPractice } from "@/features/reading/components/reading-practice";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { WritingPractice } from "@/features/writing/writing-practice";
import { SpeakingLab } from "@/features/speaking/speaking-lab";
import { Teleprompter } from "@/features/teleprompter/components/teleprompter";
import { GuestHome, GuestPersonalGate } from "@/features/guest/guest-pages";
import { WordSets } from "@/features/word-sets/word-sets";
import { ToeicPath } from "@/features/toeic-path/toeic-path";
export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> {
  return guestSectionMetadata((await params).section, (await savedLocale()) ?? undefined);
}
export default async function GuestSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (section === "english") return <GuestHome />;
  if (section === "japanese") return <JapaneseCatalog />;
  if (section === "japanese-vocabulary") return <JapaneseVocabulary />;
  if (section === "japanese-grammar") return <JapaneseGrammar />;
  if (section === "japanese-practice") return <JapanesePractice />;
  if (section === "japanese-translate") return <JapaneseTranslate />;
  switch (section) {
    case "ipa": return <IpaLab />;
    case "reading": return <ReadingPractice />;
    case "listening": return <ListeningPractice />;
    case "writing": return <WritingPractice />;
    case "speaking": return <SpeakingLab />;
    case "teleprompter": return <Teleprompter />;
    case "word-sets": return <WordSets />;
    case "toeic-path": return <ToeicPath />;
    case "vocabulary": return <GuestPersonalGate />;
    default: notFound();
  }
}
