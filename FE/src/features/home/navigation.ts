import { BookOpen, GraduationCap, Headphones, Languages, Mic2, Music2, Radio, ScrollText } from "lucide-react";

export const learningSections = [
  { slug: "course", label: "Khóa học", description: "Lộ trình tiếng Anh nền tảng", icon: GraduationCap, available: false },
  { slug: "listening", label: "Listening", description: "Nghe và trả lời theo chủ đề", icon: Headphones, available: false },
  { slug: "reading", label: "Reading", description: "Đọc hiểu theo ngữ cảnh", icon: BookOpen, available: false },
  { slug: "songs", label: "Songs", description: "Học tiếng Anh qua bài hát", icon: Music2, available: false },
  { slug: "ipa", label: "IPA Lab", description: "Luyện phát âm với 44 âm tiếng Anh", icon: Radio, available: true },
  { slug: "vocabulary", label: "Vocabulary", description: "Từ vựng và ôn tập cách quãng", icon: Languages, available: false },
  { slug: "teleprompter", label: "Teleprompter", description: "Đọc theo văn bản thành tiếng", icon: ScrollText, available: false },
  { slug: "speaking", label: "Speaking Lab", description: "Độc thoại và hội thoại", icon: Mic2, available: false },
] as const;

export const featureGroups = [
  { title: "Kỹ năng", items: learningSections.slice(1, 5) },
  { title: "Công cụ", items: learningSections.slice(5) },
];
