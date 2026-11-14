import { BookOpen, GraduationCap, Headphones, Languages, Mic2, Music2, Radio, ScrollText } from "lucide-react";

// Labels and descriptions live in src/i18n/messages.ts. available:false sections are hidden from navigation.
export const learningSections = [
  { slug: "course", labelKey: "learningCourse", descriptionKey: "learningCourseDescription", icon: GraduationCap, available: false },
  { slug: "listening", labelKey: "learningListeningLabel", descriptionKey: "learningListeningDescription", icon: Headphones, available: true },
  { slug: "reading", labelKey: "learningReadingLabel", descriptionKey: "learningReadingDescription", icon: BookOpen, available: true },
  { slug: "songs", labelKey: "learningSongsLabel", descriptionKey: "learningSongsDescription", icon: Music2, available: false },
  { slug: "ipa", labelKey: "learningIpaLabel", descriptionKey: "learningIpaDescription", icon: Radio, available: true },
  { slug: "vocabulary", labelKey: "learningVocabularyLabel", descriptionKey: "learningVocabularyDescription", icon: Languages, available: true },
  { slug: "teleprompter", labelKey: "learningTeleprompterLabel", descriptionKey: "learningTeleprompterDescription", icon: ScrollText, available: true },
  { slug: "speaking", labelKey: "learningSpeakingLabel", descriptionKey: "learningSpeakingDescription", icon: Mic2, available: true },
  { slug: "japanese", labelKey: "learningJapaneseLabel", descriptionKey: "learningJapaneseDescription", icon: Languages, available: true },
] as const;

export const availableSections = learningSections.filter(item => item.available);

export const featureGroups = [
  { titleKey: "learningSkills", items: availableSections.filter(item => ["listening", "reading", "ipa"].includes(item.slug)) },
  { titleKey: "learningTools", items: availableSections.filter(item => ["vocabulary", "teleprompter", "speaking", "japanese"].includes(item.slug)) },
] as const;
