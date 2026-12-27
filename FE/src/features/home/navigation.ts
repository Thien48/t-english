import { BrainCircuit, ArrowLeftRight, AudioLines, CaseSensitive, BookA, ClipboardCheck, BookOpen, BookOpenText, BookText, GraduationCap, ListChecks, Headphones, Languages, Layers, Library, ListTree, Mic2, Music2, PenLine, Radio, Route, ScrollText, SpellCheck, WholeWord } from "lucide-react";

// Labels and descriptions live in src/i18n/messages.ts. available:false sections are hidden from navigation.
export const learningSections = [
  { slug: "course", labelKey: "learningCourse", descriptionKey: "learningCourseDescription", icon: GraduationCap, available: true },
  { slug: "toeic-path", labelKey: "learningToeicPathLabel", descriptionKey: "learningToeicPathDescription", icon: Route, available: true },
  { slug: "listening", labelKey: "learningListeningLabel", descriptionKey: "learningListeningDescription", icon: Headphones, available: true },
  { slug: "reading", labelKey: "learningReadingLabel", descriptionKey: "learningReadingDescription", icon: BookOpen, available: true },
  { slug: "tests", labelKey: "learningTestsLabel", descriptionKey: "learningTestsDescription", icon: ClipboardCheck, available: true },
  { slug: "grammar", labelKey: "learningGrammarLabel", descriptionKey: "learningGrammarDescription", icon: SpellCheck, available: true },
  { slug: "writing", labelKey: "learningWritingLabel", descriptionKey: "learningWritingDescription", icon: PenLine, available: true },
  { slug: "songs", labelKey: "learningSongsLabel", descriptionKey: "learningSongsDescription", icon: Music2, available: false },
  { slug: "ipa", labelKey: "learningIpaLabel", descriptionKey: "learningIpaDescription", icon: Radio, available: true },
  { slug: "unit-words", labelKey: "learningUnitWordsLabel", descriptionKey: "learningUnitWordsDescription", icon: WholeWord, available: true },
  { slug: "vocabulary", labelKey: "learningVocabularyLabel", descriptionKey: "learningVocabularyDescription", icon: Languages, available: true },
  { slug: "word-sets", labelKey: "learningWordSetsLabel", descriptionKey: "learningWordSetsDescription", icon: Layers, available: true },
  { slug: "irregular-verbs", labelKey: "learningIrregularVerbsLabel", descriptionKey: "learningIrregularVerbsDescription", icon: ListTree, available: true },
  { slug: "ai-engineering", labelKey: "learningAiEngineeringLabel", descriptionKey: "learningAiEngineeringDescription", icon: BrainCircuit, available: true },
  { slug: "teleprompter", labelKey: "learningTeleprompterLabel", descriptionKey: "learningTeleprompterDescription", icon: ScrollText, available: true },
  { slug: "speaking", labelKey: "learningSpeakingLabel", descriptionKey: "learningSpeakingDescription", icon: Mic2, available: true },
  { slug: "japanese-kana", labelKey: "learningJapaneseKanaLabel", descriptionKey: "learningJapaneseKanaDescription", icon: CaseSensitive, available: true },
  { slug: "japanese", labelKey: "learningJapaneseLabel", descriptionKey: "learningJapaneseDescription", icon: Languages, available: true },
  { slug: "japanese-riki", labelKey: "learningJapaneseRikiLabel", descriptionKey: "learningJapaneseRikiDescription", icon: Library, available: true },
  { slug: "japanese-vocabulary", labelKey: "learningJapaneseVocabularyLabel", descriptionKey: "learningJapaneseVocabularyDescription", icon: BookA, available: true },
  { slug: "japanese-grammar", labelKey: "learningJapaneseGrammarLabel", descriptionKey: "learningJapaneseGrammarDescription", icon: BookText, available: true },
  { slug: "japanese-practice", labelKey: "learningJapanesePracticeLabel", descriptionKey: "learningJapanesePracticeDescription", icon: ListChecks, available: true },
  { slug: "japanese-reading", labelKey: "learningJapaneseReadingLabel", descriptionKey: "learningJapaneseReadingDescription", icon: BookOpenText, available: true },
  { slug: "japanese-listening", labelKey: "learningJapaneseListeningLabel", descriptionKey: "learningJapaneseListeningDescription", icon: AudioLines, available: true },
  { slug: "japanese-translate", labelKey: "learningJapaneseTranslateLabel", descriptionKey: "learningJapaneseTranslateDescription", icon: ArrowLeftRight, available: true },
] as const;

export const availableSections = learningSections.filter(item => item.available);

/** Japanese course sections live under /japanese and /japanese-*; everything else belongs to English. */
export const isJapaneseSection = (slug: string) => slug === "japanese" || slug.startsWith("japanese-");

/**
 * Navigation groups shared by the sidebar and the Features menu (UX review 2026-11-20, proposal 4): the path first,
 * then skills, vocabulary and tools. Japanese sections form their own course group.
 */
const group = (slugs: readonly string[]) => slugs.flatMap(slug => availableSections.filter(item => item.slug === slug));
export const featureGroups = [
  { titleKey: "learningPathGroup", items: group(["course", "toeic-path", "tests"]) },
  { titleKey: "learningSkills", items: group(["grammar", "listening", "reading", "writing", "speaking", "ipa"]) },
  { titleKey: "learningVocabularyGroup", items: group(["unit-words", "word-sets", "irregular-verbs", "vocabulary"]) },
  { titleKey: "learningTools", items: group(["ai-engineering", "teleprompter", "japanese-kana", "japanese", "japanese-riki", "japanese-vocabulary", "japanese-grammar", "japanese-practice", "japanese-reading", "japanese-listening", "japanese-translate"]) },
] as const;
