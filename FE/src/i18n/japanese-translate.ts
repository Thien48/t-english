import type { Locale } from './messages';
import type { AdjectiveFormKey, VerbFormKey } from '@/features/japanese/japanese-forms';

// JPN-007 translator copy. Language names stay explicit so the swap control always says which way it translates.
type Copy = {
  title: string; intro: string; level: string; levelLater: (level: string) => string;
  japanese: string; vietnamese: string; swap: (from: string, to: string) => string; direction: (from: string, to: string) => string;
  source: (language: string) => string; placeholder: { ja: string; vi: string }; counter: (count: number, max: number) => string;
  translate: string; translating: string; clear: string; result: string; resultEmpty: string;
  copy: string; copied: string; copyFailed: string; listenSource: string; listenResult: string; shortcut: string;
  errors: { empty: string; tooLong: (max: number) => string; limited: string; unavailable: string; invalid: string; network: string };
  privacy: string; providerLink: string; machineNote: string;
  forms: {
    title: string; lesson: (n: number) => string; groups: Record<'1' | '2' | '3' | '3k', string>; kinds: { i: string; na: string };
    form: string; plain: string; polite: string; verb: Record<VerbFormKey, string>; adjective: Record<AdjectiveFormKey, string>;
    none: string; notJapanese: string; otherLevel: (level: string) => string; homographs: string;
  };
};

const vi: Copy = {
  title: 'Dịch tiếng Nhật', intro: 'Dịch câu giữa tiếng Nhật và tiếng Việt. Nếu bạn nhập một động từ hoặc tính từ tiếng Nhật, app hiện thêm các thể của từ đó.',
  level: 'Trình độ', levelLater: level => `${level} · sẽ có sau`,
  japanese: 'Tiếng Nhật', vietnamese: 'Tiếng Việt', swap: (from, to) => `Đổi chiều: dịch ${to} sang ${from}`, direction: (from, to) => `${from} → ${to}`,
  source: language => `Văn bản ${language}`, placeholder: { ja: 'Ví dụ: 食べます', vi: 'Ví dụ: Tôi ăn cơm' }, counter: (count, max) => `${count}/${max} ký tự`,
  translate: 'Dịch', translating: 'Đang dịch…', clear: 'Xóa', result: 'Bản dịch', resultEmpty: 'Bản dịch sẽ hiện ở đây.',
  copy: 'Sao chép bản dịch', copied: 'Đã sao chép bản dịch.', copyFailed: 'Không sao chép được. Hãy chọn và sao chép thủ công.',
  listenSource: 'Nghe văn bản tiếng Nhật', listenResult: 'Nghe bản dịch tiếng Nhật', shortcut: 'Nhấn Ctrl + Enter để dịch.',
  errors: { empty: 'Hãy nhập nội dung cần dịch.', tooLong: max => `Tối đa ${max} ký tự mỗi lần dịch.`, limited: 'Bạn dịch hơi nhanh hoặc đã hết lượt dịch hôm nay. Hãy thử lại sau ít phút.', unavailable: 'Dịch vụ dịch đang không phản hồi. Hãy thử lại sau.', invalid: 'Không dịch được nội dung này.', network: 'Mất kết nối. Hãy kiểm tra mạng rồi thử lại.' },
  privacy: 'Nội dung bạn nhập được gửi tới MyMemory để dịch. Đừng nhập thông tin cá nhân.', providerLink: 'Dịch bởi MyMemory', machineNote: 'Bản dịch máy, có thể chưa chính xác.',
  forms: {
    title: 'Các thể của từ', lesson: n => `Bài ${n}`, groups: { 1: 'Động từ nhóm I', 2: 'Động từ nhóm II', 3: 'Động từ nhóm III', '3k': 'Động từ nhóm III (bất quy tắc)' }, kinds: { i: 'Tính từ đuôi い', na: 'Tính từ đuôi な' },
    form: 'Thể', plain: 'Thông thường', polite: 'Lịch sự',
    verb: { dict: 'Thể từ điển', masu: 'Thể ます', masen: 'Phủ định lịch sự', mashita: 'Quá khứ lịch sự', masendeshita: 'Quá khứ phủ định lịch sự', te: 'Thể て', ta: 'Thể た', nai: 'Thể ない', nakatta: 'Quá khứ phủ định', potential: 'Thể khả năng', volitional: 'Thể ý chí', conditional: 'Thể điều kiện (ば)' },
    adjective: { present: 'Hiện tại', negative: 'Phủ định', past: 'Quá khứ', pastNegative: 'Quá khứ phủ định' },
    none: 'Chỉ hiện các thể khi bạn nhập đúng một động từ hoặc tính từ có trong danh sách N5.', notJapanese: 'Các thể chỉ có khi dịch từ tiếng Nhật.', otherLevel: level => `Danh sách từ ${level} chưa có. Hiện chỉ có N5.`, homographs: 'Từ này có nhiều nghĩa, xem từng bảng bên dưới.',
  },
};

const en: Copy = {
  title: 'Japanese translator', intro: 'Translate sentences between Japanese and Vietnamese. Type a single Japanese verb or adjective to also see its forms.',
  level: 'Level', levelLater: level => `${level} · coming later`,
  japanese: 'Japanese', vietnamese: 'Vietnamese', swap: (from, to) => `Swap: translate ${to} to ${from}`, direction: (from, to) => `${from} → ${to}`,
  source: language => `${language} text`, placeholder: { ja: 'For example: 食べます', vi: 'For example: Tôi ăn cơm' }, counter: (count, max) => `${count}/${max} characters`,
  translate: 'Translate', translating: 'Translating…', clear: 'Clear', result: 'Translation', resultEmpty: 'The translation appears here.',
  copy: 'Copy translation', copied: 'Translation copied.', copyFailed: 'Could not copy. Select the text and copy it yourself.',
  listenSource: 'Listen to the Japanese text', listenResult: 'Listen to the Japanese translation', shortcut: 'Press Ctrl + Enter to translate.',
  errors: { empty: 'Type something to translate.', tooLong: max => `Up to ${max} characters per translation.`, limited: 'Too many translations right now, or today\'s quota is used up. Try again in a few minutes.', unavailable: 'The translation service is not responding. Try again later.', invalid: 'This text could not be translated.', network: 'You are offline. Check the connection and try again.' },
  privacy: 'What you type is sent to MyMemory for translation. Do not type personal information.', providerLink: 'Translated by MyMemory', machineNote: 'Machine translation; it may be inaccurate.',
  forms: {
    title: 'Word forms', lesson: n => `Lesson ${n}`, groups: { 1: 'Group I verb', 2: 'Group II verb', 3: 'Group III verb', '3k': 'Group III verb (irregular)' }, kinds: { i: 'い-adjective', na: 'な-adjective' },
    form: 'Form', plain: 'Plain', polite: 'Polite',
    verb: { dict: 'Dictionary form', masu: 'ます form', masen: 'Polite negative', mashita: 'Polite past', masendeshita: 'Polite past negative', te: 'て form', ta: 'た form', nai: 'ない form', nakatta: 'Past negative', potential: 'Potential', volitional: 'Volitional', conditional: 'Conditional (ば)' },
    adjective: { present: 'Present', negative: 'Negative', past: 'Past', pastNegative: 'Past negative' },
    none: 'Forms appear when you type exactly one verb or adjective from the N5 list.', notJapanese: 'Forms are only shown when translating from Japanese.', otherLevel: level => `The ${level} word list is not available yet. Only N5 is available.`, homographs: 'This word has several meanings; see each table below.',
  },
};

const es: Copy = {
  title: 'Traductor de japonés', intro: 'Traduce frases entre japonés y vietnamita. Escribe un solo verbo o adjetivo japonés para ver también sus formas.',
  level: 'Nivel', levelLater: level => `${level} · próximamente`,
  japanese: 'Japonés', vietnamese: 'Vietnamita', swap: (from, to) => `Invertir: traducir ${to} a ${from}`, direction: (from, to) => `${from} → ${to}`,
  source: language => `Texto en ${language.toLowerCase()}`, placeholder: { ja: 'Por ejemplo: 食べます', vi: 'Por ejemplo: Tôi ăn cơm' }, counter: (count, max) => `${count}/${max} caracteres`,
  translate: 'Traducir', translating: 'Traduciendo…', clear: 'Borrar', result: 'Traducción', resultEmpty: 'La traducción aparece aquí.',
  copy: 'Copiar traducción', copied: 'Traducción copiada.', copyFailed: 'No se pudo copiar. Selecciona el texto y cópialo tú.',
  listenSource: 'Escuchar el texto japonés', listenResult: 'Escuchar la traducción japonesa', shortcut: 'Pulsa Ctrl + Enter para traducir.',
  errors: { empty: 'Escribe algo para traducir.', tooLong: max => `Hasta ${max} caracteres por traducción.`, limited: 'Demasiadas traducciones ahora o se agotó la cuota de hoy. Inténtalo en unos minutos.', unavailable: 'El servicio de traducción no responde. Inténtalo más tarde.', invalid: 'No se pudo traducir este texto.', network: 'Sin conexión. Revisa la red e inténtalo de nuevo.' },
  privacy: 'Lo que escribes se envía a MyMemory para traducirlo. No escribas datos personales.', providerLink: 'Traducido por MyMemory', machineNote: 'Traducción automática; puede no ser exacta.',
  forms: {
    title: 'Formas de la palabra', lesson: n => `Lección ${n}`, groups: { 1: 'Verbo del grupo I', 2: 'Verbo del grupo II', 3: 'Verbo del grupo III', '3k': 'Verbo del grupo III (irregular)' }, kinds: { i: 'Adjetivo en い', na: 'Adjetivo en な' },
    form: 'Forma', plain: 'Llana', polite: 'Cortés',
    verb: { dict: 'Forma de diccionario', masu: 'Forma ます', masen: 'Negativa cortés', mashita: 'Pasado cortés', masendeshita: 'Pasado negativo cortés', te: 'Forma て', ta: 'Forma た', nai: 'Forma ない', nakatta: 'Pasado negativo', potential: 'Potencial', volitional: 'Volitiva', conditional: 'Condicional (ば)' },
    adjective: { present: 'Presente', negative: 'Negativo', past: 'Pasado', pastNegative: 'Pasado negativo' },
    none: 'Las formas aparecen si escribes un solo verbo o adjetivo de la lista N5.', notJapanese: 'Las formas solo aparecen al traducir desde el japonés.', otherLevel: level => `La lista de ${level} aún no está disponible. Solo hay N5.`, homographs: 'Esta palabra tiene varios significados; mira cada tabla.',
  },
};

const ja: Copy = {
  title: '日本語翻訳', intro: '日本語とベトナム語の文を翻訳します。日本語の動詞・形容詞を1語だけ入力すると、活用形も表示します。',
  level: 'レベル', levelLater: level => `${level}・準備中`,
  japanese: '日本語', vietnamese: 'ベトナム語', swap: (from, to) => `入れ替え：${to}を${from}に翻訳`, direction: (from, to) => `${from} → ${to}`,
  source: language => `${language}のテキスト`, placeholder: { ja: '例：食べます', vi: '例：Tôi ăn cơm' }, counter: (count, max) => `${count}/${max}文字`,
  translate: '翻訳', translating: '翻訳中…', clear: 'クリア', result: '翻訳結果', resultEmpty: 'ここに翻訳が表示されます。',
  copy: '翻訳をコピー', copied: '翻訳をコピーしました。', copyFailed: 'コピーできませんでした。テキストを選んでコピーしてください。',
  listenSource: '日本語のテキストを聞く', listenResult: '日本語の翻訳を聞く', shortcut: 'Ctrl + Enter で翻訳します。',
  errors: { empty: '翻訳する内容を入力してください。', tooLong: max => `1回に${max}文字までです。`, limited: '翻訳が多すぎるか、本日の上限に達しました。数分後にもう一度お試しください。', unavailable: '翻訳サービスが応答しません。後でもう一度お試しください。', invalid: 'この内容は翻訳できませんでした。', network: 'オフラインです。接続を確認してもう一度お試しください。' },
  privacy: '入力した内容は翻訳のため MyMemory に送信されます。個人情報は入力しないでください。', providerLink: 'MyMemory による翻訳', machineNote: '機械翻訳のため、正確でない場合があります。',
  forms: {
    title: '活用形', lesson: n => `第${n}課`, groups: { 1: 'I グループの動詞', 2: 'II グループの動詞', 3: 'III グループの動詞', '3k': 'III グループの動詞（不規則）' }, kinds: { i: 'い形容詞', na: 'な形容詞' },
    form: '形', plain: '普通形', polite: '丁寧形',
    verb: { dict: '辞書形', masu: 'ます形', masen: '否定（丁寧）', mashita: '過去（丁寧）', masendeshita: '過去否定（丁寧）', te: 'て形', ta: 'た形', nai: 'ない形', nakatta: '過去否定', potential: '可能形', volitional: '意向形', conditional: '条件形（ば）' },
    adjective: { present: '現在', negative: '否定', past: '過去', pastNegative: '過去否定' },
    none: 'N5 の動詞・形容詞を1語だけ入力すると活用形が表示されます。', notJapanese: '活用形は日本語から翻訳するときだけ表示されます。', otherLevel: level => `${level} の単語リストは準備中です。現在は N5 のみです。`, homographs: '複数の意味があります。下の表をそれぞれ見てください。',
  },
};

export const japaneseTranslateCopy: Record<Locale, Copy> = { vi, en, es, ja };
