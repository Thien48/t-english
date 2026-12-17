"use client";

import dynamic from "next/dynamic";
import { useLocale } from "@/i18n/locale-provider";
import { sectionLoadingCopy } from "@/i18n/section-loading";

// PERF-001: the [section] pages pick one learning section, but importing every section statically put all of them
// (including the Japanese course data) into every route's JavaScript. Each section is its own chunk here; server
// rendering is unchanged, so the loading state only appears while a chunk downloads after client navigation.
function SectionLoading() {
  const { locale } = useLocale();
  return <p role="status" aria-live="polite" style={{ padding: "24px 0", color: "var(--muted)" }}>{sectionLoadingCopy[locale]}</p>;
}

export const EnglishHome = dynamic(() => import("@/features/home/components/english-home").then(m => m.EnglishHome), { loading: SectionLoading });
export const GuestHome = dynamic(() => import("@/features/guest/guest-pages").then(m => m.GuestHome), { loading: SectionLoading });
export const GuestPersonalGate = dynamic(() => import("@/features/guest/guest-pages").then(m => m.GuestPersonalGate), { loading: SectionLoading });
export const JapaneseCatalog = dynamic(() => import("@/features/japanese/japanese-catalog").then(m => m.JapaneseCatalog), { loading: SectionLoading });
export const JapaneseGrammar = dynamic(() => import("@/features/japanese/japanese-grammar").then(m => m.JapaneseGrammar), { loading: SectionLoading });
export const JapanesePractice = dynamic(() => import("@/features/japanese/japanese-practice").then(m => m.JapanesePractice), { loading: SectionLoading });
export const JapaneseListening = dynamic(() => import("@/features/japanese/japanese-listening").then(m => m.JapaneseListening), { loading: SectionLoading });
export const JapaneseReading = dynamic(() => import("@/features/japanese/japanese-reading").then(m => m.JapaneseReading), { loading: SectionLoading });
export const JapaneseTranslate = dynamic(() => import("@/features/japanese/japanese-translate").then(m => m.JapaneseTranslate), { loading: SectionLoading });
export const JapaneseKana = dynamic(() => import("@/features/japanese/japanese-kana").then(m => m.JapaneseKana), { loading: SectionLoading });
export const JapaneseRiki = dynamic(() => import("@/features/japanese/japanese-riki").then(m => m.JapaneseRiki), { loading: SectionLoading });
export const JapaneseVocabulary = dynamic(() => import("@/features/japanese/japanese-vocabulary").then(m => m.JapaneseVocabulary), { loading: SectionLoading });
export const SpeakingLab = dynamic(() => import("@/features/speaking/speaking-lab").then(m => m.SpeakingLab), { loading: SectionLoading });
export const Teleprompter = dynamic(() => import("@/features/teleprompter/components/teleprompter").then(m => m.Teleprompter), { loading: SectionLoading });
export const ListeningPractice = dynamic(() => import("@/features/listening/components/listening-practice").then(m => m.ListeningPractice), { loading: SectionLoading });
export const ReadingPractice = dynamic(() => import("@/features/reading/components/reading-practice").then(m => m.ReadingPractice), { loading: SectionLoading });
export const GrammarPractice = dynamic(() => import("@/features/grammar/grammar-practice").then(m => m.GrammarPractice), { loading: SectionLoading });
export const TestsPractice = dynamic(() => import("@/features/tests/tests-practice").then(m => m.TestsPractice), { loading: SectionLoading });
export const UnitWords = dynamic(() => import("@/features/unit-words/unit-words").then(m => m.UnitWords), { loading: SectionLoading });
export const WritingPractice = dynamic(() => import("@/features/writing/writing-practice").then(m => m.WritingPractice), { loading: SectionLoading });
export const IpaLab = dynamic(() => import("@/features/ipa/components/ipa-lab").then(m => m.IpaLab), { loading: SectionLoading });
export const ProfileForm = dynamic(() => import("@/features/account/components/profile-form").then(m => m.ProfileForm), { loading: SectionLoading });
export const ProgressPanel = dynamic(() => import("@/features/progress/components/progress-panel").then(m => m.ProgressPanel), { loading: SectionLoading });
export const WordNotebook = dynamic(() => import("@/features/vocabulary/components/word-notebook").then(m => m.WordNotebook), { loading: SectionLoading });
export const WordSets = dynamic(() => import("@/features/word-sets/word-sets").then(m => m.WordSets), { loading: SectionLoading });
export const IrregularVerbs = dynamic(() => import("@/features/irregular-verbs/irregular-verbs").then(m => m.IrregularVerbs), { loading: SectionLoading });
export const CoursePath = dynamic(() => import("@/features/course/course-path").then(m => m.CoursePath), { loading: SectionLoading });
export const ToeicPath = dynamic(() => import("@/features/toeic-path/toeic-path").then(m => m.ToeicPath), { loading: SectionLoading });
