import type { LearningContentLocale } from "@/i18n/messages";
export type ListeningWord = {
  word: string; ipa: string; meaning: Record<LearningContentLocale, string>;
  clip: string; start: number; end: number; reference: string;
};
// Authored contextual glosses; UK IPA references and audio preparation in harness/listening-authoring.md.
export const listeningVocabulary: Record<string, ListeningWord[]> = {
  "fox-grapes": [
    { word: "hungry", ipa: "/ˈhʌŋ.ɡri/", meaning: { en: "Wanting food", vi: "Đói; muốn ăn", es: "Hambriento; con ganas de comer" }, clip: "A hungry Fox", start: 0, end: 1.33, reference: "https://dictionary.cambridge.org/pronunciation/english/hungry" },
    { word: "Grapes", ipa: "/ɡreɪps/", meaning: { en: "Small fruits that grow together in bunches", vi: "Những quả nho, mọc thành chùm", es: "Uvas; frutas pequeñas que crecen en racimos" }, clip: "some fine bunches of Grapes", start: 1.3, end: 3.08, reference: "https://dictionary.cambridge.org/pronunciation/english/grape" },
    { word: "vine", ipa: "/vaɪn/", meaning: { en: "The climbing plant on which grapes grow", vi: "Cây nho; thân dây leo mang quả nho", es: "Vid; planta trepadora que produce uvas" }, clip: "hanging from a vine", start: 3, end: 4.15, reference: "https://dictionary.cambridge.org/pronunciation/english/vine" },
    { word: "trellis", ipa: "/ˈtrel.ɪs/", meaning: { en: "A frame that supports a climbing plant", vi: "Giàn đỡ cho cây leo", es: "Espaldera; estructura que sostiene plantas trepadoras" }, clip: "a high trellis", start: 5.3, end: 6.4, reference: "https://dictionary.cambridge.org/pronunciation/english/trellis" },
    { word: "dignity", ipa: "/ˈdɪɡ.nə.ti/", meaning: { en: "A calm manner that shows self-respect", vi: "Vẻ đàng hoàng, tự trọng; ở đây cáo cố giữ thể diện", es: "Dignidad; aquí, una apariencia de respeto por sí mismo" }, clip: "an air of dignity and unconcern", start: 17.2, end: 19.4, reference: "https://dictionary.cambridge.org/pronunciation/english/dignity" },
    { word: "sour", ipa: "/saʊə/", meaning: { en: "Having a sharp taste like a lemon", vi: "Chua, như vị chanh", es: "Agrio; con un sabor parecido al del limón" }, clip: "they are quite sour.", start: 23.2, end: 25, reference: "https://dictionary.cambridge.org/pronunciation/english/sour" },
  ],
  "wind-sun": [
    { word: "dispute", ipa: "/dɪˈspjuːt/", meaning: { en: "An argument or disagreement", vi: "Cuộc tranh cãi, sự bất đồng", es: "Disputa; discusión o desacuerdo" }, clip: "A dispute arose", start: 0, end: 1.65, reference: "https://dictionary.cambridge.org/pronunciation/english/dispute" },
    { word: "cloak", ipa: "/kləʊk/", meaning: { en: "A loose outer garment worn over the shoulders", vi: "Áo choàng khoác ngoài, phủ qua vai", es: "Capa; prenda que se lleva sobre los hombros" }, clip: "strip him of his cloak.", start: 11.4, end: 13.3, reference: "https://dictionary.cambridge.org/pronunciation/english/cloak" },
    { word: "force", ipa: "/fɔːs/", meaning: { en: "Strength or pressure used to make something happen", vi: "Sức mạnh hoặc sức ép để tác động lên việc gì", es: "Fuerza o presión para conseguir algo" }, clip: "all his force for the attack", start: 17.1, end: 18.65, reference: "https://dictionary.cambridge.org/pronunciation/english/force" },
    { word: "gently", ipa: "/ˈdʒent.li/", meaning: { en: "In a soft, calm way", vi: "Một cách nhẹ nhàng, dịu dàng", es: "Suavemente; de manera tranquila" }, clip: "he beamed gently upon the traveller", start: 35.2, end: 37.2, reference: "https://dictionary.cambridge.org/pronunciation/english/gently" },
    { word: "shoulders", ipa: "/ˈʃəʊl.dəz/", meaning: { en: "The two parts of the body where the arms join the neck", vi: "Hai vai, nơi cánh tay nối với phần thân gần cổ", es: "Hombros; partes del cuerpo entre el cuello y los brazos" }, clip: "about his shoulders", start: 40.95, end: 42.3, reference: "https://dictionary.cambridge.org/pronunciation/english/shoulder" },
    { word: "Persuasion", ipa: "/pəˈsweɪ.ʒən/", meaning: { en: "Getting someone to agree without forcing them", vi: "Sự thuyết phục, khiến người khác đồng ý mà không ép buộc", es: "Persuasión; lograr que alguien acepte sin obligarlo" }, clip: "Persuasion is better than force.", start: 53.25, end: 56, reference: "https://dictionary.cambridge.org/pronunciation/english/persuasion" },
  ],
};
