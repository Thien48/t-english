import type { Locale } from "./messages";

export const readingAccessCopy: Record<Locale, { learnerRequired: string }> = {
  vi: { learnerRequired: "Bạn đã đăng nhập Google, nhưng tài khoản này không có quyền học viên. Chỉ tài khoản học viên mới lưu được từ cá nhân." },
  en: { learnerRequired: "You are signed in, but this account does not have learner access. Personal vocabulary saving is available to learner accounts." },
  es: { learnerRequired: "Has iniciado sesión, pero esta cuenta no tiene acceso de estudiante. Guardar vocabulario personal está disponible para cuentas de estudiantes." },
  ja: { learnerRequired: "ログインしていますが、このアカウントには学習者権限がありません。個人語彙の保存は学習者アカウントで利用できます。" },
};
