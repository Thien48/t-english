import type { Locale } from "./messages";

/** Search/link-preview copy that has no on-screen equivalent. Section titles reuse the navigation labels. */
export const seoCopy: Record<Locale, { siteDescription: string; guestTitle: string; guestDescription: string }> = {
  vi: {
    siteDescription: "Không gian học tiếng Anh và tiếng Nhật: IPA, nghe, đọc, nói, viết, từ vựng và Kanji N5.",
    guestTitle: "Học thử không cần tài khoản",
    guestDescription: "Học tiếng Anh hoặc tiếng Nhật ngay, không cần đăng ký: phát âm IPA, nghe, đọc, nói, viết và Kanji N5.",
  },
  en: {
    siteDescription: "Learn English and Japanese: IPA pronunciation, listening, reading, speaking, writing, vocabulary and N5 kanji.",
    guestTitle: "Learn without an account",
    guestDescription: "Start learning English or Japanese right away, no sign-up: IPA pronunciation, listening, reading, speaking, writing and N5 kanji.",
  },
  es: {
    siteDescription: "Aprende inglés y japonés: pronunciación IPA, comprensión auditiva, lectura, expresión oral, escritura, vocabulario y kanji N5.",
    guestTitle: "Aprende sin una cuenta",
    guestDescription: "Empieza a aprender inglés o japonés ya, sin registrarte: pronunciación IPA, comprensión auditiva, lectura, expresión oral, escritura y kanji N5.",
  },
  ja: {
    siteDescription: "英語と日本語を学ぶ：IPA発音、リスニング、リーディング、スピーキング、ライティング、語彙、N5漢字。",
    guestTitle: "アカウントなしで学習",
    guestDescription: "登録なしで英語や日本語の学習をすぐに始められます：IPA発音、リスニング、リーディング、スピーキング、ライティング、N5漢字。",
  },
};
