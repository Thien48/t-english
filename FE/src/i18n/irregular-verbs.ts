import type { Locale } from "./messages";
import type { VerbGroup } from "@/features/irregular-verbs/verbs";

// VOCAB-016: the irregular verb table and the quick-dictionary row.
type Copy = {
  title: string; intro: string; searchLabel: string; searchPlaceholder: string; groupsLabel: string; all: string;
  groups: Record<VerbGroup, { name: string; rule: string }>;
  base: string; past: string; participle: string; meaning: string; level: string;
  hear: (base: string) => string; listen: string; playing: string; audioError: string;
  count: (shown: number, total: number) => string; empty: (query: string) => string; clear: string;
  note: string;
  dictionaryTitle: string; dictionaryOpen: string;
};

export const irregularVerbsCopy: Record<Locale, Copy> = {
  en: {
    title: "Irregular verbs", intro: "The past simple (V2) and the past participle (V3) of these verbs don't end in -ed. Learn them in groups that change the same way.",
    searchLabel: "Find a verb", searchPlaceholder: "go, went, gone or a meaning", groupsLabel: "Groups", all: "All",
    groups: {
      aaa: { name: "No change", rule: "All three forms are the same: cut – cut – cut." },
      abb: { name: "V2 = V3", rule: "The past simple and the past participle are the same: buy – bought – bought." },
      aba: { name: "V3 = V1", rule: "The past participle is the same as the base: come – came – come." },
      aab: { name: "V2 = V1", rule: "The past simple is the same as the base: beat – beat – beaten." },
      abc: { name: "All different", rule: "All three forms are different: go – went – gone." },
    },
    base: "Base (V1)", past: "Past simple (V2)", participle: "Past participle (V3)", meaning: "Meaning", level: "Level",
    hear: base => `Listen: ${base}`, listen: "Listen", playing: "Playing…", audioError: "Your browser can't play speech.",
    count: (shown, total) => `${shown} of ${total} verbs`, empty: query => `No irregular verb matches “${query}”. Regular verbs just add -ed.`, clear: "Clear search",
    note: "Written for T-English. A slash shows two correct forms (learnt / learned: British and American). Levels are an estimate of when the verb is usually taught.",
    dictionaryTitle: "Irregular verb", dictionaryOpen: "Open the irregular verb table",
  },
  vi: {
    title: "Động từ bất quy tắc", intro: "Dạng quá khứ đơn (V2) và quá khứ phân từ (V3) của các động từ này không thêm -ed. Học theo nhóm có cùng cách biến đổi sẽ dễ nhớ hơn.",
    searchLabel: "Tìm động từ", searchPlaceholder: "go, went, gone hoặc nghĩa tiếng Việt", groupsLabel: "Nhóm", all: "Tất cả",
    groups: {
      aaa: { name: "Không đổi", rule: "Cả ba dạng giống nhau: cut – cut – cut." },
      abb: { name: "V2 = V3", rule: "Quá khứ đơn và quá khứ phân từ giống nhau: buy – bought – bought." },
      aba: { name: "V3 = V1", rule: "Quá khứ phân từ giống dạng nguyên mẫu: come – came – come." },
      aab: { name: "V2 = V1", rule: "Quá khứ đơn giống dạng nguyên mẫu: beat – beat – beaten." },
      abc: { name: "Khác nhau cả ba", rule: "Ba dạng đều khác nhau: go – went – gone." },
    },
    base: "Nguyên mẫu (V1)", past: "Quá khứ đơn (V2)", participle: "Quá khứ phân từ (V3)", meaning: "Nghĩa", level: "Cấp độ",
    hear: base => `Nghe: ${base}`, listen: "Nghe", playing: "Đang phát…", audioError: "Trình duyệt không phát được giọng đọc.",
    count: (shown, total) => `${shown}/${total} động từ`, empty: query => `Không có động từ bất quy tắc nào khớp “${query}”. Động từ có quy tắc chỉ cần thêm -ed.`, clear: "Xoá tìm kiếm",
    note: "Danh sách do T-English biên soạn. Dấu gạch chéo là hai dạng đều đúng (learnt / learned: Anh và Mỹ). Cấp độ là ước lượng thời điểm thường được học.",
    dictionaryTitle: "Động từ bất quy tắc", dictionaryOpen: "Mở bảng động từ bất quy tắc",
  },
  es: {
    title: "Verbos irregulares", intro: "El pasado simple (V2) y el participio (V3) de estos verbos no terminan en -ed. Apréndelos por grupos que cambian igual.",
    searchLabel: "Buscar un verbo", searchPlaceholder: "go, went, gone o un significado", groupsLabel: "Grupos", all: "Todos",
    groups: {
      aaa: { name: "Sin cambio", rule: "Las tres formas son iguales: cut – cut – cut." },
      abb: { name: "V2 = V3", rule: "El pasado y el participio son iguales: buy – bought – bought." },
      aba: { name: "V3 = V1", rule: "El participio es igual a la forma base: come – came – come." },
      aab: { name: "V2 = V1", rule: "El pasado es igual a la forma base: beat – beat – beaten." },
      abc: { name: "Todas distintas", rule: "Las tres formas son distintas: go – went – gone." },
    },
    base: "Base (V1)", past: "Pasado simple (V2)", participle: "Participio (V3)", meaning: "Significado", level: "Nivel",
    hear: base => `Escuchar: ${base}`, listen: "Escuchar", playing: "Reproduciendo…", audioError: "Tu navegador no puede reproducir la voz.",
    count: (shown, total) => `${shown} de ${total} verbos`, empty: query => `Ningún verbo irregular coincide con “${query}”. Los verbos regulares solo añaden -ed.`, clear: "Borrar búsqueda",
    note: "Lista escrita para T-English. La barra indica dos formas correctas (learnt / learned: británica y americana). Los niveles son una estimación de cuándo se suele enseñar el verbo.",
    dictionaryTitle: "Verbo irregular", dictionaryOpen: "Abrir la tabla de verbos irregulares",
  },
  ja: {
    title: "不規則動詞", intro: "これらの動詞の過去形（V2）と過去分詞（V3）は -ed で終わりません。同じ変化をするグループごとに覚えましょう。",
    searchLabel: "動詞を探す", searchPlaceholder: "go, went, gone または英語の意味", groupsLabel: "グループ", all: "すべて",
    groups: {
      aaa: { name: "変化なし", rule: "3つの形がすべて同じ：cut – cut – cut。" },
      abb: { name: "V2 = V3", rule: "過去形と過去分詞が同じ：buy – bought – bought。" },
      aba: { name: "V3 = V1", rule: "過去分詞が原形と同じ：come – came – come。" },
      aab: { name: "V2 = V1", rule: "過去形が原形と同じ：beat – beat – beaten。" },
      abc: { name: "すべて違う", rule: "3つの形がすべて違う：go – went – gone。" },
    },
    base: "原形（V1）", past: "過去形（V2）", participle: "過去分詞（V3）", meaning: "意味", level: "レベル",
    hear: base => `聞く：${base}`, listen: "聞く", playing: "再生中…", audioError: "このブラウザーでは音声を再生できません。",
    count: (shown, total) => `${total} 語中 ${shown} 語`, empty: query => `「${query}」に一致する不規則動詞はありません。規則動詞は -ed を付けるだけです。`, clear: "検索をクリア",
    note: "T-English のために作成したリストです。スラッシュは正しい形が2つあることを示します（learnt / learned：イギリス式とアメリカ式）。レベルはよく学ぶ時期の目安です。",
    dictionaryTitle: "不規則動詞", dictionaryOpen: "不規則動詞の表を開く",
  },
};
