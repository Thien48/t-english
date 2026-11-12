import { BookOpen, GraduationCap, Headphones, Languages, Mic2, Music2, Radio, ScrollText } from "lucide-react";

export const learningSections = [
  { slug: "course", descriptionKey: "learningCourseDescription", label: "Khóa học", description: "Lộ trình tiếng Anh nền tảng", icon: GraduationCap, available: false },
  { slug: "listening", descriptionKey: "learningListeningDescription", label: "Listening", description: "Nghe và trả lời theo chủ đề", icon: Headphones, available: true },
  { slug: "reading", descriptionKey: "learningReadingDescription", label: "Reading", description: "Đọc hiểu theo ngữ cảnh", icon: BookOpen, available: true },
  { slug: "songs", descriptionKey: "learningSongsDescription", label: "Songs", description: "Học tiếng Anh qua bài hát", icon: Music2, available: false },
  { slug: "ipa", descriptionKey: "learningIpaDescription", label: "IPA Lab", description: "Luyện phát âm với 44 âm tiếng Anh", icon: Radio, available: true },
  { slug: "vocabulary", descriptionKey: "learningVocabularyDescription", label: "Vocabulary", description: "Từ vựng và ôn tập cách quãng", icon: Languages, available: true },
  { slug: "teleprompter", descriptionKey: "learningTeleprompterDescription", label: "Teleprompter", description: "Đọc theo văn bản thành tiếng", icon: ScrollText, available: true },
  { slug: "speaking", descriptionKey: "learningSpeakingDescription", label: "Speaking Lab", description: "Độc thoại và hội thoại", icon: Mic2, available: true },
  { slug: "japanese", descriptionKey: "learningJapaneseDescription", label: "Học tiếng Nhật", description: "Bộ kanji N5 tuyển chọn · Bản mẫu", icon: Languages, available: true },
] as const;

export const featureGroups = [
  { title: "Kỹ năng", items: learningSections.slice(1, 5) },
  { title: "Công cụ", items: learningSections.slice(5) },
];
