import type { Locale } from "./messages";

type Copy = { about: string; minutes: (count: number) => string; ieltsWordsTitle: string; ieltsWordsIntro: string; skillGroups: string };

/** Short labels of the shared page components (UI-02 to UI-05) that no single feature owns. */
export const pageUiCopy: Record<Locale, Copy> = {
  vi: { about: "Thông tin về phần này", minutes: count => `~${count} phút`, ieltsWordsTitle: "Từ vựng IELTS", ieltsWordsIntro: "Bộ từ theo chủ đề IELTS, có IPA, nghĩa, câu ví dụ và bài kiểm tra nhanh.", skillGroups: "Tất cả phần học" },
  en: { about: "About this section", minutes: count => `~${count} min`, ieltsWordsTitle: "IELTS words", ieltsWordsIntro: "Word sets by IELTS topic, with IPA, meanings, an example and a quick quiz.", skillGroups: "All sections" },
  es: { about: "Sobre esta sección", minutes: count => `~${count} min`, ieltsWordsTitle: "Vocabulario IELTS", ieltsWordsIntro: "Palabras por tema de IELTS, con AFI, significados, un ejemplo y un test rápido.", skillGroups: "Todas las secciones" },
  ja: { about: "このセクションについて", minutes: count => `約${count}分`, ieltsWordsTitle: "IELTS単語", ieltsWordsIntro: "IELTSのテーマ別単語セット。IPA、意味、例文、ミニクイズ付き。", skillGroups: "すべての学習セクション" },
};
