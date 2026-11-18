import { JapaneseCatalog } from "@/features/japanese/japanese-catalog";
import { JapaneseGrammar } from "@/features/japanese/japanese-grammar";
import { JapanesePractice } from "@/features/japanese/japanese-practice";
import { JapaneseVocabulary } from "@/features/japanese/japanese-vocabulary";
import { notFound } from "next/navigation";
import { IpaLab } from "@/features/ipa/components/ipa-lab";
import { ReadingPractice } from "@/features/reading/components/reading-practice";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { WritingPractice } from "@/features/writing/writing-practice";
import { SpeakingLab } from "@/features/speaking/speaking-lab";
import { Teleprompter } from "@/features/teleprompter/components/teleprompter";
import { GuestHome, GuestPersonalGate } from "@/features/guest/guest-pages";
export default async function GuestSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (section === "english") return <GuestHome />;
  if (section === "japanese") return <JapaneseCatalog />;
  if (section === "japanese-vocabulary") return <JapaneseVocabulary />;
  if (section === "japanese-grammar") return <JapaneseGrammar />;
  if (section === "japanese-practice") return <JapanesePractice />;
  switch (section) {
    case "ipa": return <IpaLab />;
    case "reading": return <ReadingPractice />;
    case "listening": return <ListeningPractice />;
    case "writing": return <WritingPractice />;
    case "speaking": return <SpeakingLab />;
    case "teleprompter": return <Teleprompter />;
    case "vocabulary": return <GuestPersonalGate />;
    default: notFound();
  }
}
